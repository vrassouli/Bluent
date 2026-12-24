import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { mkdtemp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { setTimeout as delay } from "node:timers/promises";

const [baseUrl, browserPath, browserName = "Browser", outputDirectory = "docs/v3/quality/evidence/issue-474/browser-local"] = process.argv.slice(2);
const runtimeMode = process.env.BLUENT_DATAGRID_RUNTIME_MODE ?? "WebAssembly";
const runtimeSlug = runtimeMode.toLowerCase().replace(/[^a-z0-9]+/g, "-");
const routePath = process.env.BLUENT_DATAGRID_ROUTE ?? "/components/data-grids";
const pageUrl = baseUrl.replace(/\/$/, "") + (routePath.startsWith("/") ? routePath : "/" + routePath);
if (!baseUrl || !browserPath) {
    throw new Error("Usage: node probe_v3_datagrid.mjs <baseUrl> <browserPath> <browserName> [outputDirectory]");
}
await mkdir(outputDirectory, { recursive: true });

const profilePrefix = process.env.BLUENT_DATAGRID_PROFILE_PREFIX ?? "bluent-v3-datagrid-";
const profile = await mkdtemp(path.join(os.tmpdir(), profilePrefix));
const browserArgs = [
    "--headless=new",
    "--no-first-run",
    "--no-default-browser-check",
    "--disable-gpu",
    "--remote-debugging-port=0",
    "--remote-allow-origins=*",
    "--no-sandbox",
    "--window-size=1440,1100",
    "--force-device-scale-factor=1",
    `--user-data-dir=${profile}`,
    pageUrl
];

const browser = spawn(browserPath, browserArgs, { windowsHide: true, stdio: "ignore" });
let ws;
const checks = [];
const consoleErrors = [];
const pageExceptions = [];
let requestId = 0;
const pending = new Map();

function record(name, passed, details = {}) {
    checks.push({ name, passed: Boolean(passed), details });
    assert.ok(passed, `FAIL: ${name} — ${JSON.stringify(details)}`);
}

async function waitFor(predicate, timeoutMs = 30000, intervalMs = 250) {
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
    throw new Error(`Timed out waiting for browser condition. Last result: ${JSON.stringify(last)}`);
}

async function connect() {
    const activePortPath = path.join(profile, "DevToolsActivePort");
    let port;
    await waitFor(async () => {
        try {
            const value = (await readFile(activePortPath, "utf8")).split(/\r?\n/)[0];
            port = Number(value);
            return Number.isInteger(port) && port > 0;
        } catch {
            return false;
        }
    }, 20000);

    const target = await waitFor(async () => {
        const response = await fetch(`http://127.0.0.1:${port}/json/list`);
        if (!response.ok)
            return false;
        const values = await response.json();
        return values.find(value => value.type === "page" && value.webSocketDebuggerUrl);
    }, 15000);

    ws = new WebSocket(target.webSocketDebuggerUrl);
    await new Promise((resolve, reject) => {
        ws.addEventListener("open", resolve, { once: true });
        ws.addEventListener("error", reject, { once: true });
    });

    ws.addEventListener("message", event => {
        const message = JSON.parse(typeof event.data === "string" ? event.data : Buffer.from(event.data).toString("utf8"));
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
    return port;
}

function send(method, params = {}) {
    const id = ++requestId;
    return new Promise((resolve, reject) => {
        pending.set(id, { resolve, reject });
        ws.send(JSON.stringify({ id, method, params }));
        const timeout = setTimeout(() => {
            if (pending.has(id)) {
                pending.delete(id);
                reject(new Error(`CDP command timed out: ${method}`));
            }
        }, 15000);
        timeout.unref?.();
    });
}

async function evaluate(expression) {
    const result = await send("Runtime.evaluate", {
        expression,
        awaitPromise: true,
        returnByValue: true,
        userGesture: true
    });
    if (result.exceptionDetails)
        throw new Error(result.exceptionDetails.exception?.description ?? result.exceptionDetails.text);
    return result.result?.value;
}

async function press(key) {
    const keys = {
        ArrowDown: [40, "ArrowDown"], ArrowUp: [38, "ArrowUp"],
        ArrowLeft: [37, "ArrowLeft"], ArrowRight: [39, "ArrowRight"],
        Home: [36, "Home"], End: [35, "End"],
        PageDown: [34, "PageDown"], PageUp: [33, "PageUp"],
        Enter: [13, "Enter", "Enter"], Space: [32, "Space", " "]
    };
    const [windowsVirtualKeyCode, code, keyValue] = keys[key];
    const dispatchKey = keyValue ?? key;
    const text = key === "Enter" ? "\\r" : (key === "Space" ? " " : undefined);
    const keyText = key === "Enter" ? "\r" : (key === "Space" ? " " : undefined);
    await send("Input.dispatchKeyEvent", {
        type:"keyDown", key:dispatchKey, code, windowsVirtualKeyCode,
        nativeVirtualKeyCode:windowsVirtualKeyCode, text:keyText, unmodifiedText:keyText
    });
    await send("Input.dispatchKeyEvent", {
        type:"keyUp", key:dispatchKey, code, windowsVirtualKeyCode,
        nativeVirtualKeyCode:windowsVirtualKeyCode
    });
}

async function screenshot(fileName) {
    const result = await send("Page.captureScreenshot", { format:"png", fromSurface:true });
    await writeFile(path.join(outputDirectory, fileName), Buffer.from(result.data, "base64"));
}

let summary;
try {
    const port = await connect();
    await send("Page.enable");
    await send("Runtime.enable");
    await send("Log.enable");
    await send("Network.enable");
    await send("Page.navigate", { url: pageUrl });
    await send("Emulation.setDeviceMetricsOverride", {
        width:1440, height:1100, deviceScaleFactor:1, mobile:false
    });

    const version = await send("Browser.getVersion");
    await waitFor(() => evaluate("document.readyState === 'complete'"));
    await waitFor(() => evaluate("document.querySelectorAll('[role=grid]').length >= 3"), 60000);
    await waitFor(() => evaluate("Array.from(document.querySelectorAll('[role=grid]')).every(g => g.getAttribute('aria-busy') !== 'true' && Number(g.getAttribute('aria-rowcount')) > 1 && g.querySelectorAll('.content [role=gridcell]').length > 0)"), 60000);

    const initial = await evaluate(`(() => {
        const grids = Array.from(document.querySelectorAll('[role="grid"]'));
        return {
            title:document.title,
            gridCount:grids.length,
            grids:grids.map(grid => {
                const header=grid.querySelector(':scope > .header > .rowgroups');
                const body=grid.querySelector(':scope > .content > .rowgroups');
                const frozen=grid.querySelector('.content .cell.is-frozen');
                return {
                    label:grid.getAttribute('aria-label')||grid.getAttribute('aria-labelledby'),
                    rowCount:grid.getAttribute('aria-rowcount'),
                    columnCount:grid.getAttribute('aria-colcount'),
                    busy:grid.getAttribute('aria-busy'),
                    headerCells:grid.querySelectorAll('.header [role="columnheader"]').length,
                    dataRows:grid.querySelectorAll('.content [role="row"]').length,
                    dataCells:grid.querySelectorAll('.content [role="gridcell"]').length,
                    frozenCells:grid.querySelectorAll('.content .cell.is-frozen').length,
                    bodyRowGroups:grid.querySelectorAll(':scope > .content > .rowgroups').length,
                    headerRowGroups:grid.querySelectorAll(':scope > .header > .rowgroups').length,
                    bodyScrollWidth:body?.scrollWidth??0,
                    bodyClientWidth:body?.clientWidth??0,
                    headerScrollWidth:header?.scrollWidth??0,
                    frozenPosition:frozen?getComputedStyle(frozen).position:null
                };
            }),
            fontFamily:getComputedStyle(grids[0]).fontFamily,
            theme:document.documentElement.getAttribute('data-bui-theme')
        };
    })()`);

    record("three named grid instances are rendered", initial.gridCount === 3, initial);
    record("each grid has exactly one body virtualization row group",
        initial.grids.every(grid => grid.bodyRowGroups === 1), initial.grids);
    record("header and cells expose column semantics",
        initial.grids.every(grid => grid.headerCells > 0 && grid.columnCount === String(grid.headerCells)), initial.grids);
    record("all grid roots expose accessible names",
        initial.grids.every(grid => typeof grid.label === "string" && grid.label.length > 0), initial.grids);
    record("frozen specimen renders sticky cells",
        initial.grids.some(grid => grid.frozenCells > 0 && grid.frozenPosition === "sticky"), initial.grids);
    record("provider reaches a non-busy rendered state",
        initial.grids.every(grid => grid.busy !== "true" && grid.dataRows >= 0), initial.grids);
    await screenshot(`${browserName.toLowerCase()}-${runtimeSlug}-data-grid-initial.png`);

    const sortInitial = await evaluate(`(() => {
        const grid = Array.from(document.querySelectorAll('[role="grid"]'))
            .find(item => item.getAttribute('aria-label') === 'People records');
        const header = Array.from(grid?.querySelectorAll('.header [role="columnheader"]') ?? [])
            .find(item => item.querySelector('.bui-data-grid-sort-button'));
        const button = header?.querySelector('.bui-data-grid-sort-button');
        const firstRow = Array.from(grid?.querySelectorAll('.content [role="row"]') ?? [])
            .find(row => row.querySelector('[role="gridcell"]'));
        return {
            gridFound:!!grid,
            headerFound:!!header,
            nativeButton:button?.tagName === 'BUTTON',
            label:button?.getAttribute('aria-label'),
            initialSort:header?.getAttribute('aria-sort'),
            initialBirthdate:firstRow?.querySelectorAll('[role="gridcell"]')[2]?.textContent?.trim()
        };
    })()`);
    record("sortable column renders a native header button with localized action name",
        sortInitial.gridFound && sortInitial.headerFound && sortInitial.nativeButton &&
        sortInitial.label?.includes("Birth date") && sortInitial.label?.includes("ascending"),
        sortInitial);
    record("sortable column starts in neutral aria-sort state", sortInitial.initialSort === null, sortInitial);

    await evaluate(`(() => {
        const grid = Array.from(document.querySelectorAll('[role="grid"]'))
            .find(item => item.getAttribute('aria-label') === 'People records');
        grid.querySelector('.header .bui-data-grid-sort-button').click();
    })()`);
    await waitFor(() => evaluate(`(() => {
        const grid = Array.from(document.querySelectorAll('[role="grid"]'))
            .find(item => item.getAttribute('aria-label') === 'People records');
        return Array.from(grid?.querySelectorAll('.header [role="columnheader"]') ?? []).find(item => item.querySelector('.bui-data-grid-sort-button'))?.getAttribute('aria-sort') === 'ascending';
    })()`), 10000);
    const sortAscending = await evaluate(`(() => {
        const grid = Array.from(document.querySelectorAll('[role="grid"]'))
            .find(item => item.getAttribute('aria-label') === 'People records');
        const header = Array.from(grid.querySelectorAll('.header [role="columnheader"]')).find(item => item.querySelector('.bui-data-grid-sort-button'));
        const button = header.querySelector('.bui-data-grid-sort-button');
        const firstRow = Array.from(grid.querySelectorAll('.content [role="row"]'))
            .find(row => row.querySelector('[role="gridcell"]'));
        return {
            direction:header.getAttribute('aria-sort'),
            label:button.getAttribute('aria-label'),
            firstBirthdate:firstRow?.querySelectorAll('[role="gridcell"]')[2]?.textContent?.trim()
        };
    })()`);
    record("sort click requests ascending and provider returns reordered data",
        sortAscending.direction === "ascending" && sortAscending.firstBirthdate !== sortInitial.initialBirthdate,
        { sortInitial, sortAscending });

    const enterFocus = await evaluate(`(() => {
        const grid = Array.from(document.querySelectorAll('[role="grid"]'))
            .find(item => item.getAttribute('aria-label') === 'People records');
        const button = grid.querySelector('.header .bui-data-grid-sort-button');
        window.__bluentSortKeyEvents = [];
        for (const name of ['keydown', 'keypress', 'keyup', 'click']) {
            button.addEventListener(name, event => window.__bluentSortKeyEvents.push({
                type:name, key:event.key, code:event.code, trusted:event.isTrusted,
                active:document.activeElement === button
            }));
        }
        button.focus();
        return { focused:document.activeElement === button, label:button.getAttribute('aria-label') };
    })()`);
    record("sortable header button can receive keyboard focus", enterFocus.focused, enterFocus);
    await press("Enter");
    await delay(500);
    const enterDebug = await evaluate(`(() => {
        const grid = Array.from(document.querySelectorAll('[role="grid"]'))
            .find(item => item.getAttribute('aria-label') === 'People records');
        const header = Array.from(grid.querySelectorAll('.header [role="columnheader"]'))
            .find(item => item.querySelector('.bui-data-grid-sort-button'));
        const button = header.querySelector('.bui-data-grid-sort-button');
        return {
            direction:header.getAttribute('aria-sort'),
            label:button.getAttribute('aria-label'),
            focused:document.activeElement === button,
            events:window.__bluentSortKeyEvents
        };
    })()`);
    record("Enter keyboard activation requests descending",
        enterDebug.direction === "descending", enterDebug);
    if (enterDebug.direction !== "descending")
        throw new Error("Native Enter activation did not request descending sort: " + JSON.stringify(enterDebug));
    const sortDescending = await evaluate(`(() => {
        const grid = Array.from(document.querySelectorAll('[role="grid"]'))
            .find(item => item.getAttribute('aria-label') === 'People records');
        const header = Array.from(grid.querySelectorAll('.header [role="columnheader"]')).find(item => item.querySelector('.bui-data-grid-sort-button'));
        const button = header.querySelector('.bui-data-grid-sort-button');
        const firstRow = Array.from(grid.querySelectorAll('.content [role="row"]'))
            .find(row => row.querySelector('[role="gridcell"]'));
        return {
            direction:header.getAttribute('aria-sort'),
            label:button.getAttribute('aria-label'),
            firstBirthdate:firstRow?.querySelectorAll('[role="gridcell"]')[2]?.textContent?.trim(),
            focused:document.activeElement === button
        };
    })()`);
    record("Enter requests descending and keeps focus on the native button",
        sortDescending.direction === "descending" && sortDescending.focused &&
        sortDescending.firstBirthdate !== sortAscending.firstBirthdate &&
        sortDescending.label?.includes("Clear sorting"),
        sortDescending);

    await press("Space");
    await waitFor(() => evaluate(`(() => {
        const grid = Array.from(document.querySelectorAll('[role="grid"]'))
            .find(item => item.getAttribute('aria-label') === 'People records');
        const header = Array.from(grid?.querySelectorAll('.header [role="columnheader"]') ?? []).find(item => item.querySelector('.bui-data-grid-sort-button'));
        return header && !header.hasAttribute('aria-sort');
    })()`), 10000);
    const sortCleared = await evaluate(`(() => {
        const grid = Array.from(document.querySelectorAll('[role="grid"]'))
            .find(item => item.getAttribute('aria-label') === 'People records');
        const header = Array.from(grid.querySelectorAll('.header [role="columnheader"]')).find(item => item.querySelector('.bui-data-grid-sort-button'));
        const button = header.querySelector('.bui-data-grid-sort-button');
        const firstRow = Array.from(grid.querySelectorAll('.content [role="row"]'))
            .find(row => row.querySelector('[role="gridcell"]'));
        return {
            direction:header.getAttribute('aria-sort'),
            label:button.getAttribute('aria-label'),
            firstBirthdate:firstRow?.querySelectorAll('[role="gridcell"]')[2]?.textContent?.trim(),
            focused:document.activeElement === button
        };
    })()`);
    record("Space clears sorting and restores provider original order",
        sortCleared.direction === null && sortCleared.focused &&
        sortCleared.firstBirthdate === sortInitial.initialBirthdate &&
        sortCleared.label?.includes("ascending"),
        sortCleared);

    const gridIndex = Math.max(0, initial.grids.findIndex(grid => grid.label?.includes("custom cell")));
    await evaluate(`(() => { const g=document.querySelectorAll('[role="grid"]')[${gridIndex}]; g.focus(); return document.activeElement===g; })()`);
    const beforeRight = await evaluate(`document.querySelectorAll('[role="grid"]')[${gridIndex}].getAttribute('aria-activedescendant')`);
    await press("ArrowRight");
    await waitFor(async () => {
        const value = await evaluate(`document.querySelectorAll('[role="grid"]')[${gridIndex}].getAttribute('aria-activedescendant')`);
        return value && value !== beforeRight;
    }, 7000);
    const afterRight = await evaluate(`(() => {const g=document.querySelectorAll('[role="grid"]')[${gridIndex}];const id=g.getAttribute('aria-activedescendant');return {id,exists:!!document.getElementById(id),focusOnRoot:document.activeElement===g};})()`);
    record("ArrowRight moves active cell and retains root focus",
        afterRight.exists && afterRight.focusOnRoot && afterRight.id !== beforeRight, { beforeRight, afterRight });

    const beforeDown = afterRight.id;
    await press("ArrowDown");
    await waitFor(async () => {
        const value = await evaluate(`document.querySelectorAll('[role="grid"]')[${gridIndex}].getAttribute('aria-activedescendant')`);
        return value && value !== beforeDown;
    }, 7000);
    const afterDown = await evaluate(`(() => {const g=document.querySelectorAll('[role="grid"]')[${gridIndex}];const id=g.getAttribute('aria-activedescendant');return {id,exists:!!document.getElementById(id)};})()`);
    record("ArrowDown moves to a rendered gridcell", afterDown.exists && afterDown.id !== beforeDown, { beforeDown, afterDown });

    await evaluate(`document.querySelectorAll('[role="grid"]')[${gridIndex}].style.direction='rtl'`);
    const beforeRtlLeft = afterDown.id;
    await press("ArrowLeft");
    await waitFor(async () => {
        const value = await evaluate(`document.querySelectorAll('[role="grid"]')[${gridIndex}].getAttribute('aria-activedescendant')`);
        return value && value !== beforeRtlLeft;
    }, 7000);
    const afterRtlLeft = await evaluate(`document.querySelectorAll('[role="grid"]')[${gridIndex}].getAttribute('aria-activedescendant')`);
    record("RTL ArrowLeft moves toward next logical column", afterRtlLeft !== beforeRtlLeft, { beforeRtlLeft, afterRtlLeft });

    const scrollBefore = await evaluate(`(() => {
        const g=Array.from(document.querySelectorAll('[role="grid"]')).find(x=>x.querySelector('.content .cell.is-frozen'));
        const body=g?.querySelector(':scope > .content > .rowgroups');
        const header=g?.querySelector(':scope > .header > .rowgroups');
        const frozen=g?.querySelector('.content .cell.is-frozen');
        if(!body||!header||!frozen)return null;
        body.scrollLeft=Math.min(260,Math.max(120,body.scrollWidth-body.clientWidth));
        body.dispatchEvent(new Event('scroll'));
        return {position:getComputedStyle(frozen).position,inlineStart:getComputedStyle(frozen).insetInlineStart,
            body:body.scrollLeft,header:header.scrollLeft,overflow:body.scrollWidth>body.clientWidth};
    })()`);
    await waitFor(async () => {
        const value=await evaluate(`(() => {const g=Array.from(document.querySelectorAll('[role="grid"]')).find(x=>x.querySelector('.content .cell.is-frozen'));const b=g?.querySelector(':scope > .content > .rowgroups');const h=g?.querySelector(':scope > .header > .rowgroups');return !!b&&!!h&&Math.abs(b.scrollLeft-h.scrollLeft)<1;})()`);
        return value;
    },5000);
    const scrollAfter=await evaluate(`(() => {const g=Array.from(document.querySelectorAll('[role="grid"]')).find(x=>x.querySelector('.content .cell.is-frozen'));const b=g?.querySelector(':scope > .content > .rowgroups');const h=g?.querySelector(':scope > .header > .rowgroups');return {body:b?.scrollLeft,header:h?.scrollLeft};})()`);
    record("frozen cells stay sticky and header scroll follows body",
        scrollBefore?.position==="sticky" && scrollBefore.overflow && Math.abs(scrollAfter.body-scrollAfter.header)<1,
        {scrollBefore,scrollAfter});

    async function verifyFrozenHeaderAlignment(viewportWidth, viewportHeight, dir, label) {
        await send("Emulation.setDeviceMetricsOverride", {
            width: viewportWidth, height: viewportHeight, deviceScaleFactor: 1, mobile: false
        });
        await evaluate(`(() => {
            const g = Array.from(document.querySelectorAll('[role="grid"]')).find(x => x.querySelectorAll('.header .cell.is-frozen').length >= 2);
            if (!g) return false;
            g.scrollIntoView({ block: 'center', inline: 'nearest' });
            g.style.direction = '${dir}';
            const b = g.querySelector(':scope > .content > .rowgroups');
            const h = g.querySelector(':scope > .header > .rowgroups');
            b.scrollLeft = 0;
            h.scrollLeft = 0;
            b.dispatchEvent(new Event('scroll'));
            return true;
        })()`);
        await delay(200);
        const before = await evaluate(`(() => {
            const g = Array.from(document.querySelectorAll('[role="grid"]')).find(x => x.querySelectorAll('.header .cell.is-frozen').length >= 2);
            const b = g.querySelector(':scope > .content > .rowgroups');
            const h = g.querySelector(':scope > .header > .rowgroups');
            const maxScroll = Math.max(0, b.scrollWidth - b.clientWidth);
            const target = maxScroll > 0 ? Math.min(260, Math.max(120, Math.floor(maxScroll * 0.6))) : 0;
            b.scrollLeft = '${dir}' === 'rtl' ? -target : target;
            b.dispatchEvent(new Event('scroll'));
            return { maxScroll, target, bodyScrollLeft: b.scrollLeft, headerScrollLeft: h.scrollLeft };
        })()`);
        await waitFor(async () => {
            return await evaluate(`(() => {
                const g = Array.from(document.querySelectorAll('[role="grid"]')).find(x => x.querySelectorAll('.header .cell.is-frozen').length >= 2);
                const b = g.querySelector(':scope > .content > .rowgroups');
                const h = g.querySelector(':scope > .header > .rowgroups');
                return Math.abs(b.scrollLeft - h.scrollLeft) < 1;
            })()`);
        }, 5000);
        await delay(150);
        const metrics = await evaluate(`(() => {
            const g = Array.from(document.querySelectorAll('[role="grid"]')).find(x => x.querySelectorAll('.header .cell.is-frozen').length >= 2);
            const b = g.querySelector(':scope > .content > .rowgroups');
            const h = g.querySelector(':scope > .header > .rowgroups');
            const hRow = h.querySelector('.data-row');
            const bRow = b.querySelector('.data-row');
            const hCells = Array.from(hRow.querySelectorAll(':scope > .cell'));
            const bCells = Array.from(bRow.querySelectorAll(':scope > .cell'));
            const pairs = hCells.map((hc, idx) => {
                const bc = bCells[idx];
                const hr = hc.getBoundingClientRect();
                const br = bc.getBoundingClientRect();
                return {
                    index: idx,
                    frozen: hc.classList.contains('is-frozen'),
                    text: hc.textContent?.trim(),
                    headerX: hr.x,
                    bodyX: br.x,
                    deltaX: Math.abs(hr.x - br.x),
                    headerWidth: hr.width,
                    bodyWidth: br.width
                };
            });
            return {
                dir: getComputedStyle(g).direction,
                headerRowWidth: hRow.getBoundingClientRect().width,
                bodyRowWidth: bRow.getBoundingClientRect().width,
                bodyScrollLeft: b.scrollLeft,
                headerScrollLeft: h.scrollLeft,
                bodyScrollWidth: b.scrollWidth,
                bodyClientWidth: b.clientWidth,
                frozenPairs: pairs.filter(p => p.frozen),
                allPairs: pairs
            };
        })()`);
        const scrolled = Math.abs(metrics.bodyScrollLeft) > 0;
        const headerRowMatchesBody = Math.abs(metrics.headerRowWidth - metrics.bodyRowWidth) <= 1;
        const frozenAligned = metrics.frozenPairs.length >= 2 && metrics.frozenPairs.every(p => p.deltaX <= 1);
        const allAligned = metrics.allPairs.every(p => p.deltaX <= 1);
        record(`frozen header and body stay aligned after horizontal scroll (${label})`,
            scrolled && headerRowMatchesBody && frozenAligned && allAligned,
            { before, metrics });
        await screenshot(`${browserName.toLowerCase()}-${runtimeSlug}-data-grid-frozen-${label}.png`);
    }

    await verifyFrozenHeaderAlignment(1440, 1100, "ltr", "desktop-ltr");
    await verifyFrozenHeaderAlignment(1440, 1100, "rtl", "desktop-rtl");
    await verifyFrozenHeaderAlignment(390, 844, "ltr", "narrow-ltr");
    await verifyFrozenHeaderAlignment(390, 844, "rtl", "narrow-rtl");
    await evaluate(`(() => {
        const g = Array.from(document.querySelectorAll('[role="grid"]')).find(x => x.querySelectorAll('.header .cell.is-frozen').length >= 2);
        if (g) g.style.direction = '';
    })()`);

    await send("Emulation.setDeviceMetricsOverride",{width:320,height:800,deviceScaleFactor:1,mobile:false});
    await delay(500);
    const narrow=await evaluate(`(() => {const g=document.querySelector('[role="grid"]');const b=g?.querySelector(':scope > .content > .rowgroups');return {viewport:innerWidth,documentWidth:document.documentElement.scrollWidth,gridWidth:g?.getBoundingClientRect().width,bodyWidth:b?.clientWidth,bodyScrollWidth:b?.scrollWidth};})()`);
    record("320px viewport avoids document-level horizontal overflow",
        narrow.viewport===320 && narrow.documentWidth<=320 && narrow.bodyScrollWidth>=narrow.bodyWidth,narrow);
    await screenshot(`${browserName.toLowerCase()}-${runtimeSlug}-data-grid-320px.png`);

    await send("Emulation.setDeviceMetricsOverride",{width:1440,height:1100,deviceScaleFactor:1,mobile:false});
    await evaluate("document.documentElement.setAttribute('data-bui-theme','dark')");
    const dark=await evaluate(`(() => {const g=document.querySelector('[role="grid"]');return {theme:document.documentElement.getAttribute('data-bui-theme'),color:getComputedStyle(g).color};})()`);
    record("dark theme mode is applied to page",dark.theme==="dark",dark);
    await screenshot(`${browserName.toLowerCase()}-${runtimeSlug}-data-grid-dark.png`);

    await send("Emulation.setEmulatedMedia",{features:[{name:"forced-colors",value:"active"}]});
    const forced=await evaluate("matchMedia('(forced-colors: active)').matches");
    record("forced-colors browser emulation activated (not native OS acceptance)",forced,{active:forced});
    await screenshot(`${browserName.toLowerCase()}-${runtimeSlug}-data-grid-forced-colors.png`);

    summary={
        status:"passed",
        browserName,
        browserVersion:version.product,
        runtimeMode,
        url:`${baseUrl.replace(/\/$/,"")}/components/data-grids`,
        checks,
        initial,
        narrow,
        dark,
        forcedColorsEmulated:forced,
        consoleErrors,
        pageExceptions,
        evidenceDirectory:outputDirectory
    };
    await writeFile(path.join(outputDirectory,`${browserName.toLowerCase()}-${runtimeSlug}-data-grid.json`),JSON.stringify(summary,null,2));
    console.log(JSON.stringify(summary,null,2));
} catch(error) {
    let pageDiagnostics = null;
    try { pageDiagnostics = await evaluate("JSON.stringify({title:document.title,href:location.href,body:document.body.innerText,grids:document.querySelectorAll(\"[role=grid]\").length,errorUi:document.querySelector(\"#blazor-error-ui\")?.outerHTML,resources:performance.getEntriesByType(\"resource\").filter(x=>x.transferSize===0||x.responseStatus>=400).map(x=>({name:x.name,status:x.responseStatus,duration:x.duration})).slice(-30)})"); } catch { }
    summary={status:"failed",browserName,error:String(error),checks,consoleErrors,pageExceptions,pageDiagnostics};
    await writeFile(path.join(outputDirectory,`${browserName.toLowerCase()}-${runtimeSlug}-data-grid.json`),JSON.stringify(summary,null,2));
    console.error(JSON.stringify(summary,null,2));
    process.exitCode=1;
} finally {
    try{ws?.close();}catch{}
    try{browser.kill();}catch{}
    await delay(500);
    await rm(profile,{recursive:true,force:true}).catch(()=>{});
}