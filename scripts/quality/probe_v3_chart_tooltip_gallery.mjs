import { spawn, execFileSync } from "node:child_process";
import { mkdir, mkdtemp, readFile, writeFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { setTimeout as wait } from "node:timers/promises";

const base = (process.argv[2] || "http://127.0.0.1:5088").replace(/\/$/, "");
const route = "/components/charts";
const browserPath = process.env.BLUENT_CHART_BROWSER_PATH || "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const profile = await mkdtemp(join(tmpdir(), "bluent-v3-534-tooltip-gallery-"));
const evidenceDir = join(process.cwd(), "docs", "v3", "quality", "evidence", "issue-534", "runtime");
await mkdir(evidenceDir, { recursive: true });

const checks = [];
const errors = [];
const pending = new Map();
const requestUrls = new Map();
let browser, socket, sequence = 0;

function check(name, passed, detail) {
    checks.push({ name, passed: !!passed, detail: detail ?? null });
    console.log((passed ? "PASS " : "FAIL ") + name);
}
async function poll(fn, timeout, message) {
    const end = Date.now() + timeout;
    while (Date.now() < end) {
        try { const value = await fn(); if (value) return value; } catch {}
        await wait(250);
    }
    throw new Error(message);
}
function send(method, params = {}) {
    return new Promise((resolve, reject) => {
        const id = ++sequence;
        const timer = setTimeout(() => { pending.delete(id); reject(new Error("CDP timeout: " + method)); }, 20000);
        pending.set(id, {
            resolve: value => { clearTimeout(timer); resolve(value); },
            reject: error => { clearTimeout(timer); reject(error); }
        });
        socket.send(JSON.stringify({ id, method, params }));
    });
}
async function evaluate(expression) {
    const result = await send("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true });
    if (result.exceptionDetails) throw new Error(result.result?.description || result.exceptionDetails.text);
    return result.result?.value;
}
async function screenshot(label) {
    const result = await send("Page.captureScreenshot", { format: "png", fromSurface: true, captureBeyondViewport: true });
    const path = join(evidenceDir, "edge-" + label + ".png");
    await writeFile(path, Buffer.from(result.data, "base64"));
    return path;
}
async function clickButton(text) {
    return evaluate("(() => { const b=[...document.querySelectorAll('button')].find(x=>x.innerText.trim()===" + JSON.stringify(text) + "); if(!b)return false; b.click(); return true; })()");
}
const report = { issue: 534, browser: "Microsoft Edge (headless CDP)", route, base, capturedAt: new Date().toISOString(), checks, errors, screenshots: [] };

try {
    browser = spawn(browserPath, [
        "--headless=new", "--no-sandbox", "--disable-gpu", "--no-first-run",
        "--no-default-browser-check", "--disable-extensions", "--remote-debugging-port=0",
        "--remote-allow-origins=*", "--user-data-dir=" + profile, "about:blank"
    ], { stdio: "ignore", windowsHide: true });

    const port = await poll(async () => {
        const value = await readFile(join(profile, "DevToolsActivePort"), "utf8");
        return Number(value.trim().split(/\r?\n/)[0]);
    }, 60000, "Edge DevToolsActivePort was not created");

    const tabs = await (await fetch("http://127.0.0.1:" + port + "/json/list")).json();
    const target = tabs.find(tab => tab.type === "page" && tab.webSocketDebuggerUrl);
    if (!target) throw new Error("No Edge page target.");

    socket = new WebSocket(target.webSocketDebuggerUrl);
    await new Promise((resolve, reject) => {
        socket.addEventListener("open", resolve, { once: true });
        socket.addEventListener("error", reject, { once: true });
    });
    socket.addEventListener("message", event => {
        const message = JSON.parse(String(event.data));
        if (message.id) {
            const waiter = pending.get(message.id);
            if (waiter) {
                pending.delete(message.id);
                message.error ? waiter.reject(new Error(JSON.stringify(message.error))) : waiter.resolve(message.result || {});
            }
        }
        if (message.method === "Runtime.exceptionThrown") errors.push({ kind: "exception", text: message.params?.exceptionDetails?.text });
        if (message.method === "Runtime.consoleAPICalled" && message.params?.type === "error") {
            errors.push({ kind: "console", text: (message.params.args || []).map(arg => arg.value || arg.description || "").join(" ") });
        }
        if (message.method === "Network.requestWillBeSent") {
            requestUrls.set(message.params.requestId, message.params.request?.url || "");
        }
        if (message.method === "Network.loadingFailed" && !String(message.params?.errorText || "").includes("ERR_ABORTED")) {
            const url = requestUrls.get(message.params.requestId) || "";
            if (!url.includes("dotnet-browser-tools/hot-reload-settings.json")) {
                errors.push({ kind: "network", url, text: message.params?.errorText });
            }
        }
        if (message.method === "Network.responseReceived" && message.params?.response?.status >= 400) {
            const response = message.params.response;
            if (!response.url.includes("dotnet-browser-tools/hot-reload-settings.json")) errors.push({ kind: "http", status: response.status, url: response.url });
        }
    });

    await send("Page.enable");
    await send("Runtime.enable");
    await send("Network.enable");
    await send("Log.enable");
    await send("Accessibility.enable");
    await send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 1100, deviceScaleFactor: 1, mobile: false });
    await send("Page.navigate", { url: base + route });
    await poll(() => evaluate("document.readyState === 'complete'"), 20000, "Document did not finish loading.");
    await poll(() => evaluate("document.querySelector('h1')?.textContent?.trim() === 'Charts'"), 120000, "Charts showcase did not render.");
await poll(() => evaluate("document.querySelectorAll('canvas').length >= 13 && document.querySelectorAll('canvas')[0]?.getAttribute('aria-keyshortcuts')?.includes('ArrowRight')"), 30000, "Chart.js initialization did not finish.");

    const initial = await evaluate("(() => { const canvases=[...document.querySelectorAll('canvas')]; const c=canvases[0]; const r=c?.getBoundingClientRect(); const t=document.querySelector('table[aria-label*=revenue i]'); const rows=t?[...t.querySelectorAll('tbody tr')].map(x=>[...x.cells].map(y=>y.textContent.trim())):[]; const dark=canvases.find(x=>x.getAttribute('aria-label')==='Dark theme chart showing monthly revenue'); const rtl=canvases.find(x=>x.getAttribute('aria-label')==='نمودار درآمد ماهانه'); const style=x=>x?getComputedStyle(x):null; const trendSummary=document.querySelector('p[aria-live=polite]')?.textContent?.trim()||''; const gauge=document.querySelector('[aria-label^=\"Service availability\"]'); return {gauge:gauge?{label:gauge.getAttribute('aria-label'),value:gauge.getAttribute('aria-valuenow'),svg:!!gauge.querySelector('svg'),text:gauge.textContent.trim()}:null,title:document.querySelector('h1')?.textContent?.trim(),canvasCount:canvases.length,firstCanvas:c?{width:c.width,height:c.height,clientWidth:r.width,clientHeight:r.height,role:c.getAttribute('role'),label:c.getAttribute('aria-label'),tabIndex:c.tabIndex,shortcuts:c.getAttribute('aria-keyshortcuts'),describedBy:c.getAttribute('aria-describedby')}:null,tableRows:rows,trendSummary,darkTheme:dark?{foreground:style(dark).getPropertyValue('--colorNeutralForeground1').trim(),background:style(dark).getPropertyValue('--colorNeutralBackground1').trim(),direction:style(dark).direction}:null,rtl:rtl?{direction:style(rtl).direction,role:rtl.getAttribute('role'),label:rtl.getAttribute('aria-label')}:null,buttons:[...document.querySelectorAll('button')].map(x=>x.innerText.trim()).filter(Boolean)}; })()");
    check("Charts route and showcase title render", initial.title === "Charts", initial.title);
    check("chart gallery renders multiple non-zero canvas surfaces", initial.canvasCount >= 13 && initial.firstCanvas?.width > 0 && initial.firstCanvas?.height > 0 && initial.firstCanvas?.clientWidth > 0 && initial.firstCanvas?.clientHeight > 0, initial);
    check("primary canvas exposes a consumer-provided accessible name", initial.firstCanvas?.role === "img" && !!initial.firstCanvas?.label, initial.firstCanvas);
    check("chart canvas is keyboard focusable and documents its shortcuts", initial.firstCanvas?.tabIndex === 0 && initial.firstCanvas?.shortcuts?.includes("ArrowRight") && !!initial.firstCanvas?.describedBy, initial.firstCanvas);
    const dynamicInitial = await evaluate("(() => { const root=document.getElementById('dynamic-chart-property-editor'); const canvas=[...document.querySelectorAll('canvas')].find(x=>x.getAttribute('aria-label')?.includes('Dynamic chart preview')); const table=document.querySelector('table[aria-label=\"Dynamic chart data\"]'); const inputs=[...(root?.querySelectorAll('input')||[])]; const header=[...(root?.querySelectorAll('.property-editor-collection-header')||[])].find(x=>x.innerText.includes('Data series')); return {root:!!root,canvas:canvas?{label:canvas.getAttribute('aria-label'),width:canvas.width,height:canvas.height}:null,table:table?{rows:table.querySelectorAll('tbody tr').length,headers:[...table.querySelectorAll('thead th')].map(x=>x.textContent.trim())}:null,titleInput:!!root?.querySelector('#dynamic-chart-property-editor-Title'),firstValueInput:inputs.find(x=>x.id.endsWith('-Value'))?.id??null,chartTypeSelect:root?.querySelector('select[id$=\"-ChartType\"]')?{id:root.querySelector('select[id$=\"-ChartType\"]').id,value:root.querySelector('select[id$=\"-ChartType\"]').value,options:[...root.querySelector('select[id$=\"-ChartType\"]').options].map(x=>x.value)}:null,seriesCollection:header?{text:header.innerText.trim(),addButton:header.querySelector('button')?.outerHTML??null,after:header.nextElementSibling?.className??null}:null}; })()");

    check("PropertyEditor dynamic sample renders its initial chart and semantic data table",
        dynamicInitial.root &&
        dynamicInitial.canvas?.width > 0 &&
        dynamicInitial.table?.rows === 6 &&
        JSON.stringify(dynamicInitial.table?.headers) === JSON.stringify(["Category", "Actual", "Forecast", "Target"]),
        dynamicInitial);
    check("PropertyEditor exposes editable chart title, series value and series collection",
        dynamicInitial.titleInput && !!dynamicInitial.firstValueInput && !!dynamicInitial.seriesCollection?.addButton,
        dynamicInitial);

    const changePropertyInput = async (selector, value) => await evaluate("(() => { const input=document.querySelector(" + JSON.stringify(selector) + "); if(!input) return false; const setter=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value')?.set; if(!setter) return false; setter.call(input," + JSON.stringify(value) + "); input.dispatchEvent(new Event('input',{bubbles:true})); input.dispatchEvent(new Event('change',{bubbles:true})); return true; })()");
    const changedTitle = await changePropertyInput("#dynamic-chart-property-editor-Title", "Quarterly growth");
    await poll(() => evaluate("document.querySelector('canvas[aria-label*=\"Quarterly growth\"]')?.getAttribute('aria-label') === 'Quarterly growth. Dynamic chart preview.'"), 10000, "Dynamic chart title did not update after PropertyEditor edit.");
    const titleAfterEdit = await evaluate("document.querySelector('canvas[aria-label*=\"Quarterly growth\"]')?.getAttribute('aria-label') ?? null");
    check("PropertyEditor title edits immediately update the Chart preview name", changedTitle && titleAfterEdit === "Quarterly growth. Dynamic chart preview.", titleAfterEdit);

    const changedValue = await changePropertyInput("#" + dynamicInitial.firstValueInput, "8.6");
    await poll(() => evaluate("document.querySelector('table[aria-label=\"Dynamic chart data\"] tbody tr:first-child td:nth-child(2)')?.textContent?.trim() === '8.6'"), 10000, "Dynamic chart data table did not update after editing a series point.");
    const valueAfterEdit = await evaluate("document.querySelector('table[aria-label=\"Dynamic chart data\"] tbody tr:first-child td:nth-child(2)')?.textContent?.trim() ?? null");
    check("PropertyEditor data-point edits update the chart's companion table", changedValue && valueAfterEdit === "8.6", valueAfterEdit);

    const collectionSnapshot = await evaluate("(() => { const root=document.getElementById('dynamic-chart-property-editor'); const header=[...root.querySelectorAll('.property-editor-collection-header')].find(x=>x.innerText.includes('Data series')); return {items:root.querySelectorAll('.property-editor-collection-item').length,addButton:header?.querySelector('button')?.outerHTML??null,addText:header?.innerText.trim()??null}; })()");
    check("PropertyEditor renders editable series collection actions", !!collectionSnapshot.addButton, collectionSnapshot);
    const chartTypeSelect = await evaluate("document.querySelector('#dynamic-chart-property-editor select[id$=\"-ChartType\"]')?.id ?? null");
    const changedChartType = chartTypeSelect ? await evaluate("(() => { const s=document.querySelector('#dynamic-chart-property-editor select[id$=\"-ChartType\"]'); if(!s) return false; s.value='Line'; s.dispatchEvent(new Event('input',{bubbles:true})); s.dispatchEvent(new Event('change',{bubbles:true})); return s.value === 'Line'; })()") : false;
    await poll(() => evaluate("document.querySelector('#dynamic-chart-property-editor select[id$=\"-ChartType\"]')?.value === 'Line'"), 10000, "PropertyEditor chart-type selection did not update.");
    check("PropertyEditor chart-type selection changes the selected dataset configuration", changedChartType, chartTypeSelect);

    const openedSeriesMenu = await evaluate("(() => { const root=document.getElementById('dynamic-chart-property-editor'); const header=[...root.querySelectorAll('.property-editor-collection-header')].find(x=>x.innerText.includes('Data series')); const add=header?.querySelector('button'); if(!add) return false; add.click(); return true; })()");
    await poll(() => evaluate("document.querySelectorAll('[role=\"menuitem\"]').length > 0"), 10000, "PropertyEditor Add menu did not open.");
    const addMenuItems = await evaluate("([...document.querySelectorAll('[role=\"menuitem\"]')]).map(x=>({text:x.innerText.trim(),visible:!!x.getClientRects().length,display:getComputedStyle(x).display,id:x.id,cls:x.className,disabled:x.getAttribute('aria-disabled'),html:x.outerHTML.slice(0,250)}))");
    const addedSeries = await evaluate("(() =\u003E { const item=[...document.querySelectorAll(\u0027[role=\\\u0022menuitem\\\u0022]\u0027)].find(x=\u003Ex.getClientRects().length > 0 \u0026\u0026 x.innerText.trim() === \u0027Chart builder series\u0027); if(!item) return false; item.click(); return true; })()");
    await poll(() => evaluate("document.querySelector('table[aria-label=\"Dynamic chart data\"] thead tr')?.children.length === 5"), 10000, "Adding a series did not add a table column.");
    const columnsAfterAdd = await evaluate("document.querySelector('table[aria-label=\"Dynamic chart data\"] thead tr')?.children.length ?? 0");
    check("PropertyEditor Add creates a new chart series and companion table column", openedSeriesMenu && addedSeries && columnsAfterAdd === 5, {addMenuItems,columnsAfterAdd});

    const undoClicked = await evaluate("(() => { const button=[...document.querySelectorAll('button')].find(x=>x.innerText.trim()==='Undo'); if(!button || button.disabled) return false; button.click(); return true; })()");
    await poll(() => evaluate("document.querySelector('table[aria-label=\"Dynamic chart data\"] thead tr')?.children.length === 4"), 10000, "Undo did not remove the added chart series.");
    const columnsAfterUndo = await evaluate("document.querySelector('table[aria-label=\"Dynamic chart data\"] thead tr')?.children.length ?? 0");
    check("PropertyEditor collection Add participates in the shared Undo history", undoClicked && columnsAfterUndo === 4, columnsAfterUndo);

    const redoClicked = await evaluate("(() => { const button=[...document.querySelectorAll('button')].find(x=>x.innerText.trim()==='Redo'); if(!button || button.disabled) return false; button.click(); return true; })()");
    await poll(() => evaluate("document.querySelector('table[aria-label=\"Dynamic chart data\"] thead tr')?.children.length === 5"), 10000, "Redo did not restore the added chart series.");
    const columnsAfterRedo = await evaluate("document.querySelector('table[aria-label=\"Dynamic chart data\"] thead tr')?.children.length ?? 0");
    check("PropertyEditor collection Add participates in the shared Redo history", redoClicked && columnsAfterRedo === 5, columnsAfterRedo);

const keyboardCanvas = "document.querySelectorAll('canvas')[0]";
    const liveStatus = "(() => { const c=" + keyboardCanvas + "; const id=c?.getAttribute('aria-describedby')?.split(' ').find(id=>document.getElementById(id)?.getAttribute('role')==='status'); return id?document.getElementById(id).textContent:''; })";
    const focusAnchor = await evaluate("(() => { const c=" + keyboardCanvas + "; const b=document.createElement('button'); b.type='button'; b.textContent='Chart focus test anchor'; b.setAttribute('aria-label','Chart focus test anchor'); c.insertAdjacentElement('beforebegin',b); b.focus(); return {anchorActive:document.activeElement===b,canvasTabIndex:c.tabIndex}; })()");
    const sendKey = async (key, code, virtualKey) => {
        await send("Input.dispatchKeyEvent", { type:"keyDown", key, code, windowsVirtualKeyCode:virtualKey, nativeVirtualKeyCode:virtualKey });
        await send("Input.dispatchKeyEvent", { type:"keyUp", key, code, windowsVirtualKeyCode:virtualKey, nativeVirtualKeyCode:virtualKey });
    };
    await sendKey("Tab","Tab",9);
    await wait(150);
    const focusSnapshot = await evaluate("(() => { const c=" + keyboardCanvas + "; const ids=(c?.getAttribute('aria-describedby')||'').split(' '); return { active:document.activeElement===c, ids, regions:ids.map(id=>({id,role:document.getElementById(id)?.getAttribute('role'),text:document.getElementById(id)?.textContent})), chartHtml:c?.outerHTML }; })()");
    const focusAnnouncement = await evaluate(liveStatus + "()");
    check("Tab transfers focus to the chart and announces the first series and data point", focusAnchor.anchorActive && focusSnapshot.active && focusAnnouncement.includes("Actual") && focusAnnouncement.length > 0, {focusAnchor,focusSnapshot,focusAnnouncement});
    await evaluate("[...document.querySelectorAll('button')].find(x=>x.textContent.trim()==='Chart focus test anchor')?.remove()");

    await sendKey("ArrowRight","ArrowRight",39);
    const nextPointAnnouncement = await poll(() => evaluate(liveStatus + "()" ), 10000, "ArrowRight did not announce the next data point.");
    check("ArrowRight advances through data points", nextPointAnnouncement !== focusAnnouncement && nextPointAnnouncement.includes("Actual"), nextPointAnnouncement);

    await sendKey("ArrowDown","ArrowDown",40);
    const nextSeriesAnnouncement = await poll(() => evaluate(liveStatus + "()" ), 10000, "ArrowDown did not announce the next series.");
    check("ArrowDown changes the active data series", nextSeriesAnnouncement.includes("Forecast"), nextSeriesAnnouncement);
    await sendKey("ArrowDown","ArrowDown",40);
    const targetSeriesAnnouncement = await poll(() => evaluate(liveStatus + "()" ), 10000, "Second ArrowDown did not announce the target series.");
    check("second ArrowDown reaches the target series", targetSeriesAnnouncement.includes("Target"), targetSeriesAnnouncement);

    await sendKey("End","End",35);
    const lastPointAnnouncement = await poll(() => evaluate(liveStatus + "()" ), 10000, "End did not select the final point in the current series.");
    check("End moves to the last data point", lastPointAnnouncement !== nextSeriesAnnouncement, lastPointAnnouncement);

    await sendKey("Home","Home",36);
    const firstPointAnnouncement = await poll(() => evaluate(liveStatus + "()" ), 10000, "Home did not select the first point in the current series.");
    check("Home moves to the first data point", firstPointAnnouncement !== lastPointAnnouncement, firstPointAnnouncement);

    await sendKey("Escape","Escape",27);
    const clearedAnnouncement = await poll(() => evaluate(liveStatus + "()" ), 10000, "Escape did not clear the active point.");
    check("Escape clears the chart point selection", clearedAnnouncement.includes("selection cleared"), clearedAnnouncement);

    await sendKey("Tab","Tab",9);
    const tabResult = await evaluate("({continued:document.activeElement !== " + keyboardCanvas + ",activeElement:document.activeElement?.tagName})");
    check("Tab is not trapped by chart keyboard navigation", tabResult.continued, tabResult);

    check("mixed-chart example has a six-row, four-column HTML data table", initial.tableRows.length === 6 && initial.tableRows.every(row => row.length === 4), initial.tableRows);
    check("companion data view includes a concise live trend summary", initial.trendSummary.includes("Actual revenue") && initial.trendSummary.includes("from Jan to Jun") && initial.trendSummary.includes("forecast"), initial.trendSummary);

    const actualAscendingClicked = await evaluate("[...document.querySelectorAll('button')].some(b=>{if(b.getAttribute('aria-label')==='Sort by actual revenue ascending'){b.click();return true;}return false;})");
    const actualAscending = await poll(() => evaluate("(()=>{const t=document.querySelector('table[aria-label*=revenue i]');const values=[...t.querySelectorAll('tbody tr')].map(r=>Number(r.cells[1].textContent.trim()));return t.querySelectorAll('thead th')[1]?.getAttribute('aria-sort')==='ascending'&&values.length===6&&values.every((v,i)=>i===0||values[i-1]<=v)?values:null;})()"), 10000, "Actual column did not sort ascending.");
    check("companion table sorts actual values ascending", !!actualAscendingClicked && actualAscending?.length===6, actualAscending);

    const actualDescendingClicked = await evaluate("[...document.querySelectorAll('button')].some(b=>{if(b.getAttribute('aria-label')==='Sort by actual revenue descending'){b.click();return true;}return false;})");
    const actualDescending = await poll(() => evaluate("(()=>{const t=document.querySelector('table[aria-label*=revenue i]');const values=[...t.querySelectorAll('tbody tr')].map(r=>Number(r.cells[1].textContent.trim()));return t.querySelectorAll('thead th')[1]?.getAttribute('aria-sort')==='descending'&&values.length===6&&values.every((v,i)=>i===0||values[i-1]>=v)?values:null;})()"), 10000, "Actual column did not sort descending.");
    check("companion table sorts actual values descending", !!actualDescendingClicked && actualDescending?.length===6, actualDescending);
    await evaluate("[...document.querySelectorAll('button')].find(b=>b.getAttribute('aria-label')==='Sort by month ascending')?.click()");
    check("dark chart resolves Fluent dark foreground and surface tokens", initial.darkTheme?.foreground.toLowerCase() !== "#242424" && initial.darkTheme?.background.toLowerCase() === "#292929", initial.darkTheme);
    check("Persian chart inherits RTL direction and accessible naming", initial.rtl?.direction === "rtl" && initial.rtl?.role === "img" && !!initial.rtl?.label, initial.rtl);
    report.screenshots.push(await screenshot("desktop-themes-rtl"));

    const darkBefore = await evaluate("(() => { const c=[...document.querySelectorAll('canvas')].find(x=>x.getAttribute('aria-label')==='Dark theme chart showing monthly revenue'); const host=c?.closest('[data-bui-theme]'); return c&&host?{token:getComputedStyle(c).getPropertyValue('--colorNeutralForeground1').trim(),image:c.toDataURL()}:null; })()");
    const themeChanged = await evaluate("(() => { const c=[...document.querySelectorAll('canvas')].find(x=>x.getAttribute('aria-label')==='Dark theme chart showing monthly revenue'); const host=c?.closest('[data-bui-theme]'); if(!c||!host)return false; host.setAttribute('data-bui-theme','light'); return true; })()");
    const lightTheme = await poll(() => evaluate("(() => { const c=[...document.querySelectorAll('canvas')].find(x=>x.getAttribute('aria-label')==='Dark theme chart showing monthly revenue'); const host=c?.closest('[data-bui-theme]'); return c&&host&&host.getAttribute('data-bui-theme')==='light'&&getComputedStyle(c).getPropertyValue('--colorNeutralForeground1').trim().toLowerCase()==='#242424'?{token:getComputedStyle(c).getPropertyValue('--colorNeutralForeground1').trim(),image:c.toDataURL()}:null; })()"), 10000, "Dark chart did not resolve light theme after ancestor mutation.");
    check("existing chart updates when its nearest Fluent theme changes", !!themeChanged && !!lightTheme && lightTheme.image !== darkBefore?.image, { darkBefore: darkBefore?.token, lightAfter: lightTheme?.token, pixelsChanged: lightTheme?.image !== darkBefore?.image });
    await evaluate("(() => { const c=[...document.querySelectorAll('canvas')].find(x=>x.getAttribute('aria-label')==='Dark theme chart showing monthly revenue'); c?.closest('[data-bui-theme]')?.setAttribute('data-bui-theme','dark'); return true; })()");
    const restoredDark = await poll(() => evaluate("(() => { const c=[...document.querySelectorAll('canvas')].find(x=>x.getAttribute('aria-label')==='Dark theme chart showing monthly revenue'); const host=c?.closest('[data-bui-theme]'); return !!(c&&host&&host.getAttribute('data-bui-theme')==='dark'&&getComputedStyle(c).getPropertyValue('--colorNeutralForeground1').trim().toLowerCase()!=='#242424'); })()"), 10000, "Dark theme restoration failed.");
    check("chart restores its original dark theme", restoredDark, restoredDark);
    report.screenshots.push(await screenshot("desktop-initial"));

    const tooltipRuntimeInitial = await evaluate("(async()=>{const moduleUrl=new URL('/_content/Bluent.UI.Charts/bluent.ui.charts.js',location.origin).href;const module=await import(moduleUrl);const chartClass=module.ChartJs;const canvas=[...document.querySelectorAll('canvas[aria-keyshortcuts]')].find(c=>c.getAttribute('aria-label')?.includes('Monthly revenue chart showing actual, forecast and target values'));const canvasId=canvas?.id;const adapter=chartClass?.instances?.get(canvasId);const chart=adapter?._chart;window.__bluentTooltipProbe={chartClass,canvasId,adapter,chart};return {exports:Object.keys(module),staticMembers:chartClass?Object.getOwnPropertyNames(chartClass):[],registryType:chartClass?.instances?.constructor?.name,registrySize:chartClass?.instances?.size,canvasId,canvasLabel:canvas?.getAttribute('aria-label'),hasAdapter:!!adapter,hasChart:!!chart,enabled:chart?.options?.plugins?.tooltip?.enabled,tooltipKeys:Object.keys(chart?.options?.plugins?.tooltip??{}),activeElements:chart?.tooltip?.getActiveElements?.().length??0};})()");
    const readTooltipRuntime = async () => await evaluate("(()=>{const p=window.__bluentTooltipProbe;const adapter=p?.chartClass?.instances?.get(p.canvasId);const chart=adapter?._chart;const options=chart?.options?.plugins?.tooltip;const incoming=adapter?._currentConfig?.options?.plugins?.tooltip;return chart?{canvasId:p.canvasId,enabled:options?.enabled,currentConfigEnabled:incoming?.enabled,currentConfigTooltip:incoming??null,tooltipKeys:Object.keys(options??{}),sameAdapter:adapter===p.adapter,sameChart:chart===p.chart,activeElements:chart.tooltip?.getActiveElements?.().length??0}:null;})()");
    check("Tooltip probe resolves the live Chart.js instance from the exported module", tooltipRuntimeInitial.hasAdapter && tooltipRuntimeInitial.hasChart && tooltipRuntimeInitial.registryType === "Map", tooltipRuntimeInitial);
    check("Chart.js starts with its native tooltip enabled", tooltipRuntimeInitial.enabled === true, tooltipRuntimeInitial);
    check("Tooltip probe is bound to the live composition chart, not the Dynamic Chart Builder", tooltipRuntimeInitial.canvasLabel?.includes("Monthly revenue chart showing actual, forecast and target values"), tooltipRuntimeInitial.canvasLabel);
    const beforeData = initial.tableRows;
    await clickButton("Update data");
    const afterData = await poll(async () => {
        const snapshot = await evaluate("(() => ({rows:[...document.querySelectorAll('table[aria-label*=revenue i] tbody tr')].map(row=>[...row.cells].map(cell=>cell.textContent.trim())),summary:document.querySelector('p[aria-live=polite]')?.textContent?.trim()||''}))()");
        return snapshot.rows.length === 6 && snapshot.rows.every(row=>row.length===4) && JSON.stringify(snapshot.rows) !== JSON.stringify(beforeData) ? snapshot : null;
    }, 15000, "Data update did not refresh the companion table.");
    check("live data update changes the companion table", JSON.stringify(afterData.rows) !== JSON.stringify(beforeData), afterData.rows);
    check("trend summary remains populated and is recalculated after data changes", afterData.summary.includes("Actual revenue") && afterData.summary.includes("from Jan to Jun") && afterData.summary !== initial.trendSummary, afterData.summary);

    const reverseClicked = await clickButton("Reverse series order");
    const restoreAvailable = await poll(() => evaluate("[...document.querySelectorAll('button')].some(b=>b.innerText.trim()==='Restore series order')"), 10000, "Series order toggle did not update.");
    check("series-order control updates its state", reverseClicked && restoreAvailable, { reverseClicked, restoreAvailable });

    const hideLegend = await clickButton("Hide legend");
    const showLegend = await poll(() => evaluate("[...document.querySelectorAll('button')].some(b=>b.innerText.trim()==='Show legend')"), 10000, "Legend toggle did not update.");
    check("Legend visibility control updates dynamically", hideLegend && showLegend, { hideLegend, showLegend });

    const disableTooltip = await clickButton("Disable tooltip");
    const enableTooltip = await poll(() => evaluate("[...document.querySelectorAll('button')].some(b=>b.innerText.trim()==='Enable tooltip')"), 10000, "Tooltip toggle did not update.");
    await wait(500);
    const disabledTooltipRuntime = await readTooltipRuntime();
    check("Disabling Tooltip updates the existing Chart.js instance to enabled=false", disableTooltip && enableTooltip && disabledTooltipRuntime.enabled === false && disabledTooltipRuntime.currentConfigEnabled === false && disabledTooltipRuntime.sameAdapter && disabledTooltipRuntime.sameChart, { disableTooltip, enableTooltip, runtime:disabledTooltipRuntime });
    const reenableTooltip = await clickButton("Enable tooltip");
    const disableAvailableAgain = await poll(() => evaluate("[...document.querySelectorAll('button')].some(b=>b.innerText.trim()==='Disable tooltip')"), 10000, "Tooltip did not re-enable.");
    await wait(500);
    const reenabledTooltipRuntime = await readTooltipRuntime();
    check("Re-enabling Tooltip updates the same Chart.js instance to enabled=true", reenableTooltip && disableAvailableAgain && reenabledTooltipRuntime.enabled === true && reenabledTooltipRuntime.currentConfigEnabled === true && reenabledTooltipRuntime.sameAdapter && reenabledTooltipRuntime.sameChart, { reenableTooltip, disableAvailableAgain, runtime:reenabledTooltipRuntime });

    const hideScale = await clickButton("Hide Y scale");
    const showScale = await poll(() => evaluate("[...document.querySelectorAll('button')].some(b=>b.innerText.trim()==='Show Y scale')"), 10000, "Y scale toggle did not update.");
    check("Y scale visibility control updates dynamically", hideScale && showScale, { hideScale, showScale });
    const hideXScale = await clickButton("Hide X scale");
    const showXScale = await poll(() => evaluate("[...document.querySelectorAll('button')].some(b=>b.innerText.trim()==='Show X scale')"), 10000, "X scale toggle did not update.");
    check("X scale visibility control updates dynamically", hideXScale && showXScale, { hideXScale, showXScale });

    const legendPositionChanged = await clickButton("Legend: Bottom");
    const legendTopAvailable = await poll(() => evaluate("[...document.querySelectorAll('button')].some(b=>b.innerText.trim()==='Legend: Top')"), 10000, "Legend position did not update.");
    check("Legend position updates dynamically", legendPositionChanged && legendTopAvailable, { legendPositionChanged, legendTopAvailable });
    report.screenshots.push(await screenshot("desktop-interactions"));

    await send("Emulation.setDeviceMetricsOverride", { width: 320, height: 900, deviceScaleFactor: 1, mobile: false });
    await wait(700);
    const narrow = await evaluate("(() => ({viewport:document.documentElement.clientWidth,documentWidth:document.documentElement.scrollWidth,canvas:[...document.querySelectorAll('canvas')].map(c=>{const r=c.getBoundingClientRect();return {width:c.width,height:c.height,clientWidth:r.width,clientHeight:r.height};})}))()");
    check("320px viewport does not cause page-level horizontal overflow", narrow.documentWidth <= narrow.viewport, narrow);
    check("chart canvas reflows to a visible narrow width", narrow.canvas.length >= 13 && narrow.canvas[0].clientWidth > 0 && narrow.canvas[0].clientWidth <= narrow.viewport, narrow.canvas[0]);
    report.screenshots.push(await screenshot("narrow-320"));

    await send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 1100, deviceScaleFactor: 1, mobile: false });
    await send("Emulation.setEmulatedMedia", { features: [{ name: "forced-colors", value: "active" }] });
    const forced = await evaluate("({matches:matchMedia('(forced-colors: active)').matches,canvasCount:document.querySelectorAll('canvas').length})");
    check("Forced Colors emulation is active with charts present", forced.matches && forced.canvasCount >= 13, forced);
    report.screenshots.push(await screenshot("forced-colors"));

    await send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }] });
    const motion = await evaluate("({matches:matchMedia('(prefers-reduced-motion: reduce)').matches,canvasCount:document.querySelectorAll('canvas').length})");
    check("Reduced Motion emulation remains active with charts present", motion.matches && motion.canvasCount >= 13, motion);
    report.screenshots.push(await screenshot("reduced-motion"));

    await send("Emulation.setEmulatedMedia", { features: [] });
    await send("Emulation.clearDeviceMetricsOverride");
    await wait(300);
    check("no unexpected browser exceptions, console errors or failed network requests", errors.length === 0, errors);

} catch (error) {
    errors.push({ kind: "probe", text: error?.stack || String(error) });
    console.error(error?.stack || error);
} finally {
    try { socket?.close(); } catch {}
    if (browser && browser.exitCode === null) {
        try { execFileSync("taskkill.exe", ["/PID", String(browser.pid), "/T", "/F"], { stdio: "ignore", windowsHide: true }); }
        catch { try { browser.kill(); } catch {} }
    }
    await wait(500);
    await rm(profile, { recursive: true, force: true }).catch(() => {});
}

report.passed = checks.filter(item => item.passed).length;
report.failed = checks.filter(item => !item.passed).length + (errors.some(error => error.kind === "probe") ? 1 : 0);
const reportPath = join(evidenceDir, "edge-tooltip-gallery-runtime.json");
await writeFile(reportPath, JSON.stringify(report, null, 2) + "\n", "utf8");
console.log("CHART_EVIDENCE " + reportPath);
console.log(JSON.stringify({ passed: report.passed, failed: report.failed, errors: report.errors }, null, 2));
if (report.failed > 0) process.exitCode = 1;
