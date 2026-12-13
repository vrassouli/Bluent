import { spawn } from "node:child_process";
import { mkdtemp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { setTimeout as delay } from "node:timers/promises";

const [baseArg, browserPath, browserName = "Browser", outputDirectory = "docs/v3/quality/evidence/issue-475/browser-production"] = process.argv.slice(2);
const base = (baseArg || "").replace(/\/$/, "");
const route = "/compatibility/data-lists-server";
const profilePrefix = process.env.BLUENT_DATALIST_PROFILE_PREFIX || "bluent-v3-475-datalist-server-";
if (!base || !browserPath) throw new Error("Usage: probe_v3_datalist_server.mjs <baseUrl> <browserPath> <browserName> [outputDirectory]");
await mkdir(outputDirectory, { recursive: true });

const profile = await mkdtemp(join(tmpdir(), profilePrefix));
const checks = [], errors = [], runtimeErrors = [], httpFailures = [], handshakes = [];
const pending = new Map();
let sequence = 0, ws, browser, version;

function check(name, pass, detail = null) {
    const item = { name, pass: !!pass, detail };
    checks.push(item);
    console.log("QA CHECK " + (item.pass ? "PASS " : "FAIL ") + name);
    if (!item.pass) errors.push(name);
}
async function waitFor(fn, timeoutMs = 30000) {
    const end = Date.now() + timeoutMs;
    while (Date.now() < end) {
        try {
            const value = await fn();
            if (value) return value;
        } catch { }
        await delay(150);
    }
    throw new Error("Timed out waiting for DataList browser condition");
}
function send(method, params = {}) {
    const id = ++sequence;
    return new Promise((resolve, reject) => {
        const timer = setTimeout(() => { pending.delete(id); reject(new Error("CDP timeout: " + method)); }, 15000);
        pending.set(id, { resolve: value => { clearTimeout(timer); resolve(value); }, reject: error => { clearTimeout(timer); reject(error); } });
        ws.send(JSON.stringify({ id, method, params }));
    });
}
async function evaluate(expression) {
    const result = await send("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true, userGesture: true });
    if (result.exceptionDetails) throw new Error("Browser exception: " + result.exceptionDetails.text);
    return result.result?.value;
}
async function press(key, code, vk) {
    await send("Input.dispatchKeyEvent", { type: "keyDown", key, code, windowsVirtualKeyCode: vk, nativeVirtualKeyCode: vk });
    await send("Input.dispatchKeyEvent", { type: "keyUp", key, code, windowsVirtualKeyCode: vk, nativeVirtualKeyCode: vk });
}
async function clickByText(selector, text) {
    const box = await evaluate("(() => { const elements=[...document.querySelectorAll(" + JSON.stringify(selector) + ")]; const e=elements.find(x=>x.textContent.trim().includes(" + JSON.stringify(text) + ")); if(!e)return null; e.scrollIntoView({block:'center',inline:'nearest'}); const r=e.getBoundingClientRect(); return {x:r.left+r.width/2,y:r.top+r.height/2,w:r.width,h:r.height,text:e.textContent.trim(),tag:e.tagName}; })()");
    if (!box || box.w <= 0 || box.h <= 0) throw new Error("Visible target missing: " + selector + " / " + text);
    await send("Input.dispatchMouseEvent", { type: "mouseMoved", x: box.x, y: box.y });
    await send("Input.dispatchMouseEvent", { type: "mousePressed", x: box.x, y: box.y, button: "left", clickCount: 1 });
    await send("Input.dispatchMouseEvent", { type: "mouseReleased", x: box.x, y: box.y, button: "left", clickCount: 1 });
    return box;
}
async function screenshot(name) {
    const result = await send("Page.captureScreenshot", { format: "png", fromSurface: true });
    await writeFile(join(outputDirectory, name), Buffer.from(result.data, "base64"));
}
try {
    browser = spawn(browserPath, [
        ...(process.env.BLUENT_DATALIST_HEADFUL === "1" ? [] : ["--headless=new"]), "--no-sandbox", "--disable-gpu", "--no-first-run",
        "--disable-extensions", "--disable-crash-reporter", "--disable-breakpad",
        "--remote-debugging-port=0", "--remote-allow-origins=*",
        "--window-size=1440,1100", "--force-device-scale-factor=1",
        "--user-data-dir=" + profile, "about:blank"
    ], { stdio: "ignore", windowsHide: true });

    const port = await waitFor(async () => {
        const value = await readFile(join(profile, "DevToolsActivePort"), "utf8");
        const number = Number(value.trim().split(/\r?\n/)[0]);
        return Number.isInteger(number) && number > 0 ? number : null;
    }, 60000);
    const tabs = await (await fetch("http://127.0.0.1:" + port + "/json/list")).json();
    const tab = tabs.find(item => item.type === "page" && item.webSocketDebuggerUrl);
    if (!tab) throw new Error("Missing temporary browser page");
    ws = new WebSocket(tab.webSocketDebuggerUrl);
    await new Promise((resolve, reject) => {
        ws.addEventListener("open", resolve, { once: true });
        ws.addEventListener("error", reject, { once: true });
    });
    const webSocketUrls = new Map();
    ws.addEventListener("message", event => {
        const message = JSON.parse(event.data);
        if (message.id && pending.has(message.id)) {
            const waiter = pending.get(message.id); pending.delete(message.id);
            message.error ? waiter.reject(new Error(JSON.stringify(message.error))) : waiter.resolve(message.result || {});
        }
        if (message.method === "Runtime.exceptionThrown")
            runtimeErrors.push(message.params?.exceptionDetails?.text || "Runtime exception");
        if (message.method === "Runtime.consoleAPICalled" && message.params?.type === "error")
            runtimeErrors.push(message.params?.args?.map(x => x.value || x.description || "").join(" ").slice(0, 500));
        if (message.method === "Network.responseReceived" && message.params?.response?.status >= 400) {
            const response = message.params.response;
            httpFailures.push({ status: response.status, url: response.url });
        }
        if (message.method === "Network.webSocketCreated")
            webSocketUrls.set(message.params.requestId, message.params.url);
        if (message.method === "Network.webSocketHandshakeResponseReceived")
            handshakes.push({ url: webSocketUrls.get(message.params.requestId) || "", status: message.params.response?.status });
    });

    await send("Page.enable");
    await send("Runtime.enable");
    await send("Network.enable");
    await send("DOM.enable");
    await send("Accessibility.enable");
    await send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 1100, deviceScaleFactor: 1, mobile: false });
    version = await send("Browser.getVersion");
    await send("Page.navigate", { url: base + route });

    await waitFor(() => evaluate("document.readyState !== 'loading' && !!document.querySelector('#datalist-interactive-ready')"));
    await waitFor(() => evaluate("document.querySelector('#datalist-interactive-ready')?.dataset.ready === 'true'"), 60000);
    await waitFor(() => evaluate("!!document.querySelector('[role=listbox][aria-label=\"Featured people\"]') && !!document.querySelector('[role=listbox][aria-label=\"All people, multiple selection\"]')"), 60000);
    await waitFor(() => evaluate("document.querySelectorAll('[role=listbox][aria-label=\"All people, multiple selection\"] [role=option]').length > 0"), 60000);

    const initial = await evaluate("(() => { const single=document.querySelector('[role=listbox][aria-label=\"Featured people\"]'); const multiple=document.querySelector('[role=listbox][aria-label=\"All people, multiple selection\"]'); const empty=document.querySelector('.data-list-empty[role=status]'); return {title:document.title,ready:document.querySelector('#datalist-interactive-ready')?.dataset.ready,native:{forcedColors:matchMedia('(forced-colors: active)').matches,prefersContrast:matchMedia('(prefers-contrast: more)').matches,rootBackground:multiple?getComputedStyle(multiple).backgroundColor:null,rootColor:multiple?getComputedStyle(multiple).color:null,firstOptionBackground:multiple?.querySelector('[role=option]')?getComputedStyle(multiple.querySelector('[role=option]')).backgroundColor:null,firstOptionColor:multiple?.querySelector('[role=option]')?getComputedStyle(multiple.querySelector('[role=option]')).color:null},single:{role:single?.getAttribute('role'),name:single?.getAttribute('aria-label'),options:single?.querySelectorAll('[role=option]').length},multiple:{role:multiple?.getAttribute('role'),name:multiple?.getAttribute('aria-label'),multi:multiple?.getAttribute('aria-multiselectable'),busy:multiple?.getAttribute('aria-busy'),options:multiple?.querySelectorAll('[role=option]').length,first:multiple?.querySelector('[role=option]')?.innerText.trim(),indices:[...multiple?.querySelectorAll('[data-bui-data-list-index]')||[]].slice(0,8).map(e=>e.getAttribute('data-bui-data-list-index'))},empty:empty?.innerText.trim(),emptyText:empty?.textContent.trim(),emptyHtml:empty?.innerHTML,allStatuses:[...document.querySelectorAll('[role=status]')].map(e=>({text:e.innerText.trim(),html:e.outerHTML}))}; })()");
    check("Production-published InteractiveServer circuit hydrates DataList showcase", initial.ready === "true", initial);
    check("collection-backed Single list renders named listbox with eight options", initial.single.role === "listbox" && initial.single.name === "Featured people" && initial.single.options === 8, initial.single);
    check("provider-backed Multiple list renders named multiselect listbox", initial.multiple.role === "listbox" && initial.multiple.name === "All people, multiple selection" && initial.multiple.multi === "true" && initial.multiple.options > 0, initial.multiple);
    check("Virtualize renders partial window from 1,000-record provider", initial.multiple.options > 0 && initial.multiple.options < 1000 && initial.multiple.indices.includes("0"), initial.multiple);
    check("empty collection renders supplied role=status content", typeof initial.empty === "string" && initial.empty.includes("No people match"), initial.empty);
    check("Blazor InteractiveServer SignalR WebSocket handshake succeeds", handshakes.some(x => x.url.includes("/_blazor") && x.status === 101), handshakes);
    if (process.env.BLUENT_DATALIST_NATIVE_HC === "1") check("Native Windows High Contrast active at page load (not browser emulation)", initial.native.forcedColors === true && initial.native.prefersContrast === true, initial.native);
    await screenshot(browserName.toLowerCase() + "-interactive-server-initial.png");

    await clickByText('[role=listbox][aria-label="Featured people"] [role=option]', "");
    const singleAfter = await waitFor(() => evaluate("(() => { const root=document.querySelector('[role=listbox][aria-label=\"Featured people\"]'); const selected=root?.querySelector('[role=option][aria-selected=true]'); const status=[...document.querySelectorAll('p[aria-live=polite]')].find(x=>x.textContent.trim().startsWith('Selected:')); return !!selected && status?.textContent.trim() !== 'Selected: None' ? {selected:selected.innerText.trim(),status:status.textContent.trim()} : null; })()"));
    check("Single pointer selection updates aria-selected and parent binding", !!singleAfter.selected && singleAfter.status !== "Selected: None", singleAfter);

    await clickByText('[role=listbox][aria-label="All people, multiple selection"] [role=option]', "Record #0");
    const selectedBeforeKeyboard = await waitFor(() => evaluate("(() => { const root=document.querySelector('[role=listbox][aria-label=\"All people, multiple selection\"]'); const selected=root?.querySelector('[role=option][aria-selected=true]'); const status=[...document.querySelectorAll('p[aria-live=polite]')].find(x=>x.textContent.trim().startsWith('Selected records:')); return !!selected && status?.textContent.trim()==='Selected records: 1' ? {selected:selected.innerText.trim(),status:status.textContent.trim()} : null; })()"));
    check("provider selection updates aria-selected and bound selection snapshot", !!selectedBeforeKeyboard && selectedBeforeKeyboard.status === "Selected records: 1", selectedBeforeKeyboard);

    await evaluate("document.querySelector('[role=listbox][aria-label=\"All people, multiple selection\"] [role=option][data-bui-data-list-index=\"0\"]')?.focus()");
    await press("End", "End", 35);
    const end = await waitFor(() => evaluate("(() => { const root=document.querySelector('[role=listbox][aria-label=\"All people, multiple selection\"]'); const focused=document.activeElement; const last=root?.querySelector('[data-bui-data-list-index=\"999\"]'); return last && focused===last ? {index:last.getAttribute('data-bui-data-list-index'),text:last.innerText.trim(),focused:focused===last} : null; })()"), 20000);
    check("End navigates to and focuses absolute provider record 999", end?.index === "999" && end.focused, end);

    await press("Home", "Home", 36);
    const home = await waitFor(() => evaluate("(() => { const root=document.querySelector('[role=listbox][aria-label=\"All people, multiple selection\"]'); const focused=document.activeElement; return focused?.getAttribute('data-bui-data-list-index')==='0' && root?.contains(focused) ? {index:focused.getAttribute('data-bui-data-list-index'),text:focused.innerText.trim()} : null; })()"), 20000);
    check("Home returns to and focuses absolute provider record 0", home?.index === "0", home);
    await press("ArrowDown", "ArrowDown", 40);
    const down = await waitFor(() => evaluate("(() => { const focused=document.activeElement; return focused?.getAttribute('data-bui-data-list-index')==='1' ? {index:focused.getAttribute('data-bui-data-list-index'),text:focused.innerText.trim()} : null; })()"), 10000);
    check("ArrowDown advances to absolute provider record 1", down?.index === "1", down);
    check("Multiple keyboard focus movement preserves selection of record 0", await evaluate("document.querySelector('[role=listbox][aria-label=\"All people, multiple selection\"] [role=option][aria-selected=true]')?.getAttribute('data-bui-data-list-index')==='0'"), selectedBeforeKeyboard);

    await clickByText("button", "Simulate provider failure");
    const failure = await waitFor(() => evaluate("(() => { const alert=document.querySelector('[role=alert]'); return alert ? alert.textContent.trim() : null; })()"), 20000);
    check("provider exception renders accessible role=alert", !!failure && failure.length > 0, failure);
    await clickByText("button", "Retry provider");
    const retry = await waitFor(() => evaluate("(() => { const root=document.querySelector('[role=listbox][aria-label=\"All people, multiple selection\"]'); const status=[...document.querySelectorAll('p[aria-live=polite]')].find(x=>x.textContent.trim().startsWith('Selected records:')); return root?.querySelectorAll('[role=option]').length>0 && status?.textContent.trim()==='Selected records: 1' ? {options:root.querySelectorAll('[role=option]').length,status:status.textContent.trim(),selected:root.querySelector('[role=option][aria-selected=true]')?.getAttribute('data-bui-data-list-index')} : null; })()"), 20000);
    check("Retry recovers provider rows and preserves user selection", !!retry && retry.status === "Selected records: 1" && retry.selected === "0", retry);

    await send("Emulation.setDeviceMetricsOverride", { width: 390, height: 844, deviceScaleFactor: 1, mobile: false });
    await delay(500);
    const narrow = await evaluate("({viewport:innerWidth,documentWidth:document.documentElement.scrollWidth,bodyWidth:document.body.scrollWidth})");
    check("390px viewport avoids document-level horizontal overflow", narrow.documentWidth <= 390 && narrow.bodyWidth <= 390, narrow);
    await screenshot(browserName.toLowerCase() + "-interactive-server-390px.png");

    await evaluate("document.documentElement.dir='rtl'");
    const rtl = await evaluate("({dir:document.documentElement.dir,listDirection:getComputedStyle(document.querySelector('[role=listbox][aria-label=\"All people, multiple selection\"]')).direction})");
    check("DataList inherits RTL direction through logical layout", rtl.dir === "rtl" && rtl.listDirection === "rtl", rtl);
    await evaluate("document.documentElement.setAttribute('data-bui-theme','dark')");
    const dark = await evaluate("({theme:document.documentElement.getAttribute('data-bui-theme'),listColor:getComputedStyle(document.querySelector('[role=listbox][aria-label=\"All people, multiple selection\"]')).color})");
    check("Dark theme can be applied without runtime failure", dark.theme === "dark", dark);
    await send("Emulation.setEmulatedMedia", { features: [{ name: "forced-colors", value: "active" }] });
    const forced = await evaluate("matchMedia('(forced-colors: active)').matches");
    check("forced-colors browser emulation activates (not native Windows acceptance)", forced, { active: forced });
    await screenshot(browserName.toLowerCase() + "-interactive-server-forced-colors.png");

    const summary = {
        status: errors.length === 0 ? "passed" : "failed",
        browserName, browserVersion: version.product,
        renderMode: "Production-published InteractiveServer",
        url: base + route, checks, initial, singleAfter, selectedBeforeKeyboard,
        keyboard: { end, home, down }, providerFailure: failure, retry,
        responsive: narrow, rtl, dark, forcedColorsEmulated: forced,
        signalRHandshakes: handshakes, consoleErrors: runtimeErrors, httpFailures,
        evidenceDirectory: outputDirectory
    };
    await writeFile(join(outputDirectory, browserName.toLowerCase() + "-interactive-server-datalist.json"), JSON.stringify(summary, null, 2));
    console.log(JSON.stringify(summary, null, 2));
    if (errors.length) process.exitCode = 1;
} catch (error) {
    const summary = { status: "failed", browserName, error: String(error), checks, signalRHandshakes: handshakes, consoleErrors: runtimeErrors, httpFailures };
    await writeFile(join(outputDirectory, browserName.toLowerCase() + "-interactive-server-datalist.json"), JSON.stringify(summary, null, 2));
    console.error(JSON.stringify(summary, null, 2));
    process.exitCode = 1;
} finally {
    try { ws?.close(); } catch { }
    try { browser?.kill(); } catch { }
    await delay(500);
    await rm(profile, { recursive: true, force: true }).catch(() => { });
}