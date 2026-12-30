import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { mkdtemp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { setTimeout as delay } from "node:timers/promises";
import { createRequire } from "node:module";

const [baseUrl, browserPath, browserName = "Chrome", outputDirectory = "docs/v3/quality/evidence/issue-661/browser-local"] = process.argv.slice(2);
const routePath = process.env.BLUENT_DATAGRID_ROUTE ?? "/components/data-grids-server";
const pageUrl = baseUrl.replace(/\/$/, "") + routePath;
if (!baseUrl || !browserPath)
    throw new Error("Usage: node probe_v3_datagrid_issue661.mjs <baseUrl> <browserPath> [browserName] [outputDirectory]");
await mkdir(outputDirectory, { recursive: true });

const externalWsUrl = process.env.BLUENT_CDP_WS;
const require = createRequire(import.meta.url);
// An existing managed Chrome may enforce a different Origin policy than a browser
// launched for this probe. In that case use the optional local `ws` client.
const WebSocketCtor = externalWsUrl ? require("ws") : globalThis.WebSocket;
const profile = externalWsUrl ? null : await mkdtemp(path.join(os.tmpdir(), "bluent-v3-661-datagrid-"));
const browser = externalWsUrl ? null : spawn(browserPath, [
    "--headless=new", "--no-first-run", "--no-default-browser-check", "--disable-gpu",
    "--remote-debugging-port=0", "--remote-allow-origins=*", "--no-sandbox",
    "--window-size=1440,1100", "--force-device-scale-factor=1",
    `--user-data-dir=${profile}`, "about:blank"
], { stdio: "ignore" });

let ws;
let browserProduct = "Chrome";
let targetId;
let sessionId;
let nextId = 0;
const pending = new Map();
const checks = [];
const consoleErrors = [];
const pageExceptions = [];

function record(name, passed, details = {}) {
    checks.push({ name, passed: Boolean(passed), details });
    assert.ok(passed, `FAIL: ${name} — ${JSON.stringify(details)}`);
}

async function waitFor(predicate, timeoutMs = 30000, intervalMs = 200) {
    const started = Date.now();
    let last;
    while (Date.now() - started < timeoutMs) {
        try {
            last = await predicate();
            if (last)
                return last;
        } catch { }
        await delay(intervalMs);
    }
    throw new Error(`Timed out waiting for browser state. Last: ${JSON.stringify(last)}`);
}

async function connect() {
    let targetUrl = externalWsUrl;
    let port;

    if (externalWsUrl) {
        port = Number(new URL(externalWsUrl).port);
        if (!Number.isInteger(port) || port <= 0)
            throw new Error("BLUENT_CDP_WS must include an explicit DevTools port.");
    } else {
        const activePortPath = path.join(profile, "DevToolsActivePort");
        await waitFor(async () => {
            try {
                port = Number((await readFile(activePortPath, "utf8")).split(/\r?\n/)[0]);
                return Number.isInteger(port) && port > 0;
            } catch {
                return false;
            }
        }, 20000);

        const target = await waitFor(async () => {
            const response = await fetch(`http://127.0.0.1:${port}/json/list`);
            if (!response.ok)
                return false;
            return (await response.json()).find(item => item.type === "page" && item.webSocketDebuggerUrl);
        }, 15000);
        targetUrl = target.webSocketDebuggerUrl;
    }

    const versionResponse = await fetch(`http://127.0.0.1:${port}/json/version`);
    if (versionResponse.ok) {
        const version = await versionResponse.json();
        browserProduct = version.Browser ?? browserProduct;
    }

    ws = new WebSocketCtor(targetUrl);
    await new Promise((resolve, reject) => {
        ws.addEventListener("open", resolve, { once: true });
        ws.addEventListener("error", reject, { once: true });
    });

    ws.addEventListener("close", () => {
        for (const { reject } of pending.values())
            reject(new Error("Chrome DevTools WebSocket closed unexpectedly"));
        pending.clear();
    });
    ws.addEventListener("message", event => {
        const rawData = event.data?.toString?.() ?? event.data;
        const message = JSON.parse(typeof rawData === "string" ? rawData : Buffer.from(rawData).toString("utf8"));
        if (message.id && pending.has(message.id)) {
            const { resolve, reject } = pending.get(message.id);
            pending.delete(message.id);
            if (message.error)
                reject(new Error(message.error.message));
            else
                resolve(message.result);
        } else if (message.method === "Runtime.exceptionThrown") {
            pageExceptions.push(JSON.stringify(message.params.exceptionDetails ?? { text: "Runtime exception" }));
        } else if (message.method === "Runtime.consoleAPICalled" && message.params.type === "error") {
            consoleErrors.push((message.params.args ?? []).map(item => item.value ?? item.description ?? "").join(" "));
        }
    });

    if (externalWsUrl) {
        const created = await send("Target.createTarget", { url: "about:blank" }, null);
        targetId = created.targetId;
        const attached = await send("Target.attachToTarget", { targetId, flatten: true }, null);
        sessionId = attached.sessionId;
    }
}

function send(method, params = {}, useSession = true) {
    const id = ++nextId;
    return new Promise((resolve, reject) => {
        pending.set(id, { resolve, reject });
        ws.send(JSON.stringify({ id, method, params, ...(useSession && sessionId ? { sessionId } : {}) }));
        const timeout = setTimeout(() => {
            if (pending.has(id)) {
                pending.delete(id);
                reject(new Error(`CDP command timed out: ${method}`));
            }
        }, 15000);
        // Keep the timeout referenced so a dropped CDP response fails loudly instead of
        // leaving an unsettled top-level await (Node exits with code 13 in that case).
    });
}

async function evaluate(expression) {
    const result = await send("Runtime.evaluate", {
        expression, awaitPromise: true, returnByValue: true, userGesture: true
    });
    if (result.exceptionDetails)
        throw new Error(result.exceptionDetails.exception?.description ?? result.exceptionDetails.text);
    return result.result?.value;
}

async function clickAt(x, y) {
    await send("Input.dispatchMouseEvent", { type: "mouseMoved", x, y, button: "none" });
    await send("Input.dispatchMouseEvent", { type: "mousePressed", x, y, button: "left", clickCount: 1 });
    await send("Input.dispatchMouseEvent", { type: "mouseReleased", x, y, button: "left", clickCount: 1 });
}

async function clickCell(gridLabel, rowIndex, columnIndex) {
    const location = await evaluate(`(async () => {
        const grid = Array.from(document.querySelectorAll('[role="grid"]')).find(item => item.getAttribute('aria-label') === ${JSON.stringify(gridLabel)});
        const rows = Array.from(grid?.querySelectorAll('.content [role="row"]') ?? []).filter(row => row.querySelector('[role="gridcell"]'));
        const cell = rows[${rowIndex}]?.querySelectorAll('[role="gridcell"]')[${columnIndex}];
        if (!grid || !cell) return null;
        cell.scrollIntoView({ block: 'center', inline: 'center' });
        await new Promise(requestAnimationFrame);
        const rect = cell.getBoundingClientRect();
        const direction = getComputedStyle(grid).direction;
        const frozenRects = cell.classList.contains('is-frozen') ? [] : Array.from(
            grid.querySelectorAll('.content .cell.is-frozen'), item => item.getBoundingClientRect());
        const frozenRight = frozenRects.length ? Math.max(...frozenRects.map(item => item.right)) : null;
        const frozenLeft = frozenRects.length ? Math.min(...frozenRects.map(item => item.left)) : null;
        const preferredX = direction === 'rtl' && frozenLeft !== null
            ? Math.min(rect.x + rect.width / 2, frozenLeft - 2)
            : Math.max(rect.x + rect.width / 2, (frozenRight ?? 0) + 2);
        const x = Math.min(rect.right - 2, Math.max(rect.left + 2, preferredX));
        const y = rect.y + rect.height / 2;
        const hit = document.elementFromPoint(x, y);
        return { gridIndex: Array.from(document.querySelectorAll('[role="grid"]')).indexOf(grid), cellId: cell.id,
            x, y, direction, frozenRight, frozenLeft, hitCell: hit === cell || cell.contains(hit), hit: hit?.outerHTML?.slice(0, 240) ?? null,
            visible: rect.width > 0 && rect.height > 0 && rect.top >= 0 && rect.bottom <= innerHeight };
    })()`);
    assert.ok(location?.visible && location.hitCell, `Target cell is not the topmost visible hit target: ${JSON.stringify({ gridLabel, rowIndex, columnIndex, location })}`);
    await clickAt(location.x, location.y);
    await waitFor(async () => evaluate(`(() => {
        const grid = document.querySelectorAll('[role="grid"]')[${location.gridIndex}];
        return grid?.getAttribute('aria-activedescendant') === ${JSON.stringify(location.cellId)};
    })()`), 10000);
    return { ...location, state: await evaluate(`(() => {
        const grid = document.querySelectorAll('[role="grid"]')[${location.gridIndex}];
        const active = grid.querySelectorAll('.content .cell.is-active');
        return { activeCount: active.length, activeId: active[0]?.id ?? null,
            focusedOnRoot: document.activeElement === grid, ariaActive: grid.getAttribute('aria-activedescendant') };
    })()`) };
}

let summary;
try {
    await connect();
    await send("Page.enable");
    await send("Runtime.enable");
    await send("Log.enable");
    await send("Network.enable");
    await send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 1100, deviceScaleFactor: 1, mobile: false });

    const version = { product: browserProduct };
    await send("Page.navigate", { url: pageUrl });
    await waitFor(() => evaluate(`location.href === ${JSON.stringify(pageUrl)} && document.readyState === 'complete'`), 60000);
    await waitFor(() => evaluate("document.querySelectorAll('[role=grid]').length === 3"), 60000);
    await waitFor(() => evaluate("document.querySelector('#data-grid-server-ready')?.dataset.ready === 'true'"), 60000);
    await waitFor(() => evaluate(`Array.from(document.querySelectorAll('[role="grid"]')).every(grid =>
        grid.getAttribute('aria-busy') !== 'true' && Number(grid.getAttribute('aria-rowcount')) > 1 &&
        grid.querySelectorAll('.content [role="gridcell"]').length > 0)`), 60000);

    const initial = await evaluate(`(() => Array.from(document.querySelectorAll('[role="grid"]')).map(grid => ({
        label: grid.getAttribute('aria-label'), activeDescendant: grid.getAttribute('aria-activedescendant'),
        activeCells: grid.querySelectorAll('.content .cell.is-active').length,
        rows: grid.querySelectorAll('.content [role="row"]').length,
        cells: grid.querySelectorAll('.content [role="gridcell"]').length
    })))()`);
    record("initial render has no default active data cell", initial.every(grid => grid.activeDescendant === null && grid.activeCells === 0), initial);

    const plainFirst = await clickCell("People records", 1, 2);
    record("pointer click on a scrollable cell updates active descendant and focuses grid root",
        plainFirst.state.activeCount === 1 && plainFirst.state.focusedOnRoot && plainFirst.state.activeId === plainFirst.cellId, plainFirst);

    const plainSecond = await clickCell("People records", 3, 3);
    record("pointer click moves the single active marker to a different row and column",
        plainSecond.state.activeCount === 1 && plainSecond.state.focusedOnRoot && plainSecond.state.activeId === plainSecond.cellId && plainSecond.cellId !== plainFirst.cellId,
        { previous: plainFirst, current: plainSecond });

    const sortButton = await evaluate(`(() => {
        const grid = Array.from(document.querySelectorAll('[role="grid"]')).find(item => item.getAttribute('aria-label') === 'People records');
        const button = grid?.querySelector('.header .bui-data-grid-sort-button');
        if (!grid || !button) return null;
        const rect = button.getBoundingClientRect();
        return { gridIndex: Array.from(document.querySelectorAll('[role="grid"]')).indexOf(grid),
            x: rect.x + rect.width / 2, y: rect.y + rect.height / 2,
            previousActive: grid.getAttribute('aria-activedescendant'), label: button.getAttribute('aria-label') };
    })()`);
    assert.ok(sortButton, 'Could not find the default grid sort button for RefreshAsync verification.');
    await clickAt(sortButton.x, sortButton.y);
    await waitFor(() => evaluate(`(() => {
        const grid = document.querySelectorAll('[role="grid"]')[${sortButton.gridIndex}];
        return grid?.getAttribute('aria-busy') === 'false' && grid.getAttribute('aria-activedescendant') === ${JSON.stringify(sortButton.previousActive)} &&
            document.getElementById(${JSON.stringify(sortButton.previousActive)}) !== null;
    })()`), 15000);
    const afterRefresh = await evaluate(`(() => {
        const grid = document.querySelectorAll('[role="grid"]')[${sortButton.gridIndex}];
        const active = grid.querySelectorAll('.content .cell.is-active');
        return { activeId: active[0]?.id ?? null, activeCount: active.length,
            ariaActive: grid.getAttribute('aria-activedescendant'), focusedOnGrid: document.activeElement === grid };
    })()`);
    record("sorting refresh preserves the active cell and a single is-active marker", afterRefresh.activeId === sortButton.previousActive &&
        afterRefresh.activeCount === 1 && afterRefresh.ariaActive === sortButton.previousActive,
        { sortButton, afterRefresh });

    const frozenScrollable = await clickCell("People records with frozen name columns", 1, 4);
    record("pointer click in scrollable region of frozen-column grid activates the intended cell",
        frozenScrollable.state.activeCount === 1 && frozenScrollable.state.activeId === frozenScrollable.cellId && frozenScrollable.state.focusedOnRoot,
        frozenScrollable);

    const frozenCell = await clickCell("People records with frozen name columns", 2, 0);
    record("pointer click on frozen cell moves active state without duplicating it",
        frozenCell.state.activeCount === 1 && frozenCell.state.activeId === frozenCell.cellId && frozenCell.state.focusedOnRoot,
        frozenCell);

    const rtlGridIndex = await evaluate(`(() => {
        const grid = Array.from(document.querySelectorAll('[role="grid"]')).find(item => item.getAttribute('aria-label') === 'People records with frozen name columns');
        if (!grid) return null;
        grid.setAttribute('dir', 'rtl');
        return Array.from(document.querySelectorAll('[role="grid"]')).indexOf(grid);
    })()`);
    assert.ok(rtlGridIndex !== null, 'Could not locate the frozen-column grid for RTL verification.');
    const rtlCell = await clickCell("People records with frozen name columns", 1, 4);
    record("RTL pointer activation uses the unobscured scrollable cell and preserves the single active descendant",
        rtlCell.direction === 'rtl' && rtlCell.state.activeCount === 1 && rtlCell.state.activeId === rtlCell.cellId &&
        rtlCell.state.ariaActive === rtlCell.cellId && rtlCell.state.focusedOnRoot,
        rtlCell);

    const nestedTarget = await evaluate(`(() => {
        const grid = Array.from(document.querySelectorAll('[role="grid"]')).find(item => item.getAttribute('aria-label') === 'People records with custom cell content');
        const cell = grid?.querySelector('.content [role="row"] [role="gridcell"]');
        if (!grid || !cell) return null;
        const button = document.createElement('button');
        button.type = 'button'; button.textContent = 'Cell action'; button.id = 'issue-661-nested-action';
        cell.appendChild(button);
        const rect = button.getBoundingClientRect();
        return { gridIndex: Array.from(document.querySelectorAll('[role="grid"]')).indexOf(grid), cellId: cell.id,
            buttonId: button.id, x: rect.x + rect.width / 2, y: rect.y + rect.height / 2,
            visible: rect.width > 0 && rect.height > 0 };
    })()`);
    assert.ok(nestedTarget?.visible, `Could not create visible nested interactive test target: ${JSON.stringify(nestedTarget)}`);
    await clickAt(nestedTarget.x, nestedTarget.y);
    await waitFor(() => evaluate(`document.querySelectorAll('[role="grid"]')[${nestedTarget.gridIndex}]?.getAttribute('aria-activedescendant') === ${JSON.stringify(nestedTarget.cellId)}`), 10000);
    const nestedState = await evaluate(`(() => {
        const grid = document.querySelectorAll('[role="grid"]')[${nestedTarget.gridIndex}];
        const button = document.getElementById(${JSON.stringify(nestedTarget.buttonId)});
        const active = grid.querySelectorAll('.content .cell.is-active');
        return { focusedOnButton: document.activeElement === button, focusedOnRoot: document.activeElement === grid,
            activeCount: active.length, activeId: active[0]?.id ?? null, ariaActive: grid.getAttribute('aria-activedescendant') };
    })()`);
    record("nested interactive descendant keeps focus while its containing cell becomes active",
        nestedState.focusedOnButton && !nestedState.focusedOnRoot && nestedState.activeCount === 1 &&
        nestedState.activeId === nestedTarget.cellId && nestedState.ariaActive === nestedTarget.cellId,
        { target: nestedTarget, state: nestedState });

    const screenshot = await send("Page.captureScreenshot", { format: "png", fromSurface: true });
    await writeFile(path.join(outputDirectory, `${browserName.toLowerCase()}-interactiveserver-issue661-pointer-active-cell.png`), Buffer.from(screenshot.data, "base64"));

    record("browser console and uncaught exception streams remain clean", consoleErrors.length === 0 && pageExceptions.length === 0,
        { consoleErrors, pageExceptions });

    summary = {
        status: "passed", issue: 661, browserName, browserVersion: version.product,
        runtime: "Production InteractiveServer", url: pageUrl, initial, checks,
        consoleErrors, pageExceptions, evidenceDirectory: outputDirectory
    };
    await writeFile(path.join(outputDirectory, `${browserName.toLowerCase()}-interactiveserver-issue661-pointer-active-cell.json`), JSON.stringify(summary, null, 2));
    console.log(JSON.stringify(summary, null, 2));
} catch (error) {
    let diagnostics = null;
    if (ws?.readyState === WebSocket.OPEN) {
        try {
            diagnostics = await evaluate(`({ href: location.href, readyState: document.readyState,
                gridCount: document.querySelectorAll('[role="grid"]').length,
                serverReady: document.querySelector('#data-grid-server-ready')?.outerHTML ?? null,
                gridStates: Array.from(document.querySelectorAll('[role="grid"]')).map(grid => ({
                    label: grid.getAttribute('aria-label'), busy: grid.getAttribute('aria-busy'),
                    rowCount: grid.getAttribute('aria-rowcount'), cells: grid.querySelectorAll('.content [role="gridcell"]').length
                })) })`);
        } catch { }
    }
    summary = { status: "failed", issue: 661, browserName, error: String(error), diagnostics, checks, consoleErrors, pageExceptions,
        browserProfile: profile };
    await writeFile(path.join(outputDirectory, `${browserName.toLowerCase()}-interactiveserver-issue661-pointer-active-cell.json`), JSON.stringify(summary, null, 2));
    console.error(JSON.stringify(summary, null, 2));
    process.exitCode = 1;
} finally {
    try {
        if (externalWsUrl && ws?.readyState === WebSocketCtor.OPEN && targetId)
            await send("Target.closeTarget", { targetId }, false);
    } catch { }
    try { ws?.close(); } catch { }
    try { browser?.kill(); } catch { }
    await delay(500);
    if (profile && summary?.status === "passed")
        await rm(profile, { recursive: true, force: true }).catch(() => { });
}
