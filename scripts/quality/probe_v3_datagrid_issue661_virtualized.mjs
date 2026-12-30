import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { mkdir, writeFile } from "node:fs/promises";

const require = createRequire(import.meta.url);
const WebSocket = require("ws");
const [baseUrl, outputDirectory = "docs/v3/quality/evidence/issue-661/browser-local"] = process.argv.slice(2);
const pageUrl = baseUrl.replace(/\/$/, "") + "/components/data-grids-server";
const browserWs = process.env.BLUENT_CDP_WS;
if (!baseUrl || !browserWs) throw new Error("Set BLUENT_CDP_WS and pass the base URL.");
await mkdir(outputDirectory, { recursive: true });

let nextId = 0, sessionId, targetId;
const pending = new Map();
const ws = new WebSocket(browserWs);
ws.on("message", raw => {
    const message = JSON.parse(raw.toString());
    if (!message.id || !pending.has(message.id)) return;
    const item = pending.get(message.id); pending.delete(message.id);
    message.error ? item.reject(new Error(message.error.message)) : item.resolve(message.result);
});
function send(method, params = {}, root = false) {
    const id = ++nextId;
    return new Promise((resolve, reject) => {
        pending.set(id, { resolve, reject });
        ws.send(JSON.stringify({ id, method, params, ...(!root && sessionId ? { sessionId } : {}) }));
        setTimeout(() => { if (pending.has(id)) { pending.delete(id); reject(new Error(`CDP timeout: ${method}`)); } }, 15000);
    });
}
async function evaluate(expression) {
    const result = await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true, userGesture: true });
    if (result.exceptionDetails) throw new Error(result.exceptionDetails.exception?.description ?? result.exceptionDetails.text);
    return result.result?.value;
}
async function waitFor(predicate, timeoutMs = 30000) {
    const started = Date.now();
    while (Date.now() - started < timeoutMs) {
        if (await predicate()) return;
        await new Promise(resolve => setTimeout(resolve, 200));
    }
    throw new Error("Timed out waiting for expected virtualized row.");
}
async function click(x, y) {
    await send("Input.dispatchMouseEvent", { type: "mouseMoved", x, y, button: "none" });
    await send("Input.dispatchMouseEvent", { type: "mousePressed", x, y, button: "left", clickCount: 1 });
    await send("Input.dispatchMouseEvent", { type: "mouseReleased", x, y, button: "left", clickCount: 1 });
}

let result;
try {
    await new Promise((resolve, reject) => { ws.once("open", resolve); ws.once("error", reject); });
    const created = await send("Target.createTarget", { url: "about:blank" }, true);
    targetId = created.targetId;
    sessionId = (await send("Target.attachToTarget", { targetId, flatten: true }, true)).sessionId;
    await send("Page.enable"); await send("Runtime.enable");
    await send("Page.navigate", { url: pageUrl });
    await waitFor(() => evaluate("document.querySelector('#data-grid-server-ready')?.dataset.ready === 'true'"), 60000);
    await waitFor(() => evaluate("document.querySelectorAll('[role=grid]').length === 3"), 60000);

    const scroll = await evaluate(`(() => {
        const grid = Array.from(document.querySelectorAll('[role="grid"]')).find(item => item.getAttribute('aria-label') === 'People records');
        const scrollport = grid?.querySelector('.content > .rowgroups');
        if (!grid || !scrollport) return null;
        scrollport.scrollTop = 500 * 32;
        scrollport.dispatchEvent(new Event('scroll', { bubbles: true }));
        return { gridIndex: Array.from(document.querySelectorAll('[role="grid"]')).indexOf(grid),
            scrollTop: scrollport.scrollTop, clientHeight: scrollport.clientHeight, scrollHeight: scrollport.scrollHeight };
    })()`);
    assert.ok(scroll, "DataGrid virtualized scrollport was not found.");
    await new Promise(resolve => setTimeout(resolve, 1600));
    const virtualizedRows = await evaluate(`(() => {
        const grid = document.querySelectorAll('[role="grid"]')[${scroll.gridIndex}];
        const scrollport = grid.querySelector('.content > .rowgroups');
        const ids = Array.from(grid.querySelectorAll('.content [role="gridcell"]')).map(cell => cell.id);
        return { busy: grid.getAttribute('aria-busy'), scrollTop: scrollport.scrollTop,
            clientHeight: scrollport.clientHeight, scrollHeight: scrollport.scrollHeight,
            firstIds: ids.slice(0, 6), lastIds: ids.slice(-6),
            maxRow: Math.max(-1, ...ids.map(id => Number(id.split('-cell-')[1]?.split('-')[0] ?? -1))) };
    })()`);
    assert.ok(virtualizedRows.maxRow >= 450, `Virtualized provider did not render the requested range: ${JSON.stringify({ scroll, virtualizedRows })}`);

    const target = await evaluate(`(async () => {
        const grid = document.querySelectorAll('[role="grid"]')[${scroll.gridIndex}];
        const rows = Array.from(grid.querySelectorAll('.content [role="row"]')).filter(row => row.querySelector('[role="gridcell"]'));
        const cell = rows[Math.min(2, rows.length - 1)]?.querySelectorAll('[role="gridcell"]')[4];
        if (!cell) return null;
        cell.scrollIntoView({ block: 'center', inline: 'center' });
        await new Promise(requestAnimationFrame);
        const rect = cell.getBoundingClientRect();
        const frozenRight = Math.max(0, ...Array.from(grid.querySelectorAll('.content .cell.is-frozen'), item => item.getBoundingClientRect().right));
        const x = Math.min(rect.right - 2, Math.max(rect.left + 2, rect.x + rect.width / 2, frozenRight + 2));
        const y = rect.y + rect.height / 2;
        const hit = document.elementFromPoint(x, y);
        return { cellId: cell.id, x, y, hitCell: hit === cell || cell.contains(hit), frozenRight,
            scrollTop: grid.querySelector('.content > .rowgroups').scrollTop };
    })()`);
    assert.ok(target?.hitCell, `Virtualized cell is not the topmost target: ${JSON.stringify(target)}`);
    await click(target.x, target.y);
    await waitFor(() => evaluate(`document.querySelectorAll('[role="grid"]')[${scroll.gridIndex}]?.getAttribute('aria-activedescendant') === ${JSON.stringify(target.cellId)}`), 10000);

    const state = await evaluate(`(() => {
        const grid = document.querySelectorAll('[role="grid"]')[${scroll.gridIndex}];
        const active = grid.querySelectorAll('.content .cell.is-active');
        return { activeId: active[0]?.id ?? null, activeCount: active.length,
            ariaActive: grid.getAttribute('aria-activedescendant'), focusedOnGrid: document.activeElement === grid };
    })()`);
    const activeRowIndex = Number(target.cellId.split('-cell-')[1]?.split('-')[0] ?? -1);
    assert.ok(activeRowIndex >= 450 && state.activeId === target.cellId && state.activeCount === 1 &&
        state.ariaActive === target.cellId && state.focusedOnGrid,
        `Virtualized pointer activation did not update one active cell: ${JSON.stringify({ scroll, target, state, activeRowIndex })}`);

    const screenshot = await send("Page.captureScreenshot", { format: "png", fromSurface: true });
    await writeFile(`${outputDirectory}/chrome-interactiveserver-issue661-virtualized-row.png`, Buffer.from(screenshot.data, "base64"));
    result = { status: "passed", browser: "Chrome/159.0.8154.112", runtime: "Production InteractiveServer",
        url: pageUrl, scroll, virtualizedRows, target, activeRowIndex, state };
    await writeFile(`${outputDirectory}/chrome-interactiveserver-issue661-virtualized-row.json`, JSON.stringify(result, null, 2));
    console.log(JSON.stringify(result, null, 2));
} catch (error) {
    let diagnostics = null;
    try { diagnostics = await evaluate(`(() => { const grids = Array.from(document.querySelectorAll('[role="grid"]'));
        const grid = grids.find(item => item.getAttribute('aria-label') === 'People records');
        const port = grid?.querySelector('.content > .rowgroups');
        const ids = Array.from(grid?.querySelectorAll('.content [role="gridcell"]') ?? []).map(cell => cell.id);
        return { ready: document.querySelector('#data-grid-server-ready')?.dataset.ready,
            scrollTop: port?.scrollTop, clientHeight: port?.clientHeight, scrollHeight: port?.scrollHeight,
            firstIds: ids.slice(0, 6), lastIds: ids.slice(-6),
            maxRow: Math.max(-1, ...ids.map(id => Number(id.split('-cell-')[1]?.split('-')[0] ?? -1))) };
    })()`); } catch { }
    result = { status: "failed", error: String(error), diagnostics };
    await writeFile(`${outputDirectory}/chrome-interactiveserver-issue661-virtualized-row.json`, JSON.stringify(result, null, 2));
    console.error(JSON.stringify(result, null, 2));
    process.exitCode = 1;
} finally {
    try { if (targetId) await send("Target.closeTarget", { targetId }, true); } catch { }
    ws.close();
}
