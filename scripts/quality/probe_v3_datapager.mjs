import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { mkdtemp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { setTimeout as delay } from "node:timers/promises";

const [baseUrl, browserPath, browserName = "Browser", outputDirectory = "docs/v3/quality/evidence/issue-476/browser-local"] = process.argv.slice(2);
const runtimeMode = process.env.BLUENT_DATAPAGER_RUNTIME_MODE ?? "WebAssembly";
const interactionTimeoutMs = runtimeMode === "InteractiveServer" ? 60000 : 15000;
const runtimeSlug = runtimeMode.toLowerCase().replace(/[^a-z0-9]+/g, "-");
const routePath = process.env.BLUENT_DATAPAGER_ROUTE ?? "/components/data-pagers";
const pageUrl = baseUrl.replace(/\/$/, "") + (routePath.startsWith("/") ? routePath : "/" + routePath);
if (!baseUrl || !browserPath) {
    throw new Error("Usage: node probe_v3_datapager.mjs <baseUrl> <browserPath> <browserName> [outputDirectory]");
}
await mkdir(outputDirectory, { recursive: true });

const profilePrefix = process.env.BLUENT_DATAPAGER_PROFILE_PREFIX ?? "bluent-v3-476-datapager-";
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
        PageDown: [34, "PageDown"], PageUp: [33, "PageUp"]
    };
    const [windowsVirtualKeyCode, code] = keys[key];
    await send("Input.dispatchKeyEvent", { type:"keyDown", key, code, windowsVirtualKeyCode });
    await send("Input.dispatchKeyEvent", { type:"keyUp", key, code, windowsVirtualKeyCode });
}

async function clickPagerControl(navigationName, tagName, label) {
    const box = await evaluate(`(() => {
        const nav = [...document.querySelectorAll("nav")].find(item => item.getAttribute("aria-label") === ${JSON.stringify(navigationName)});
        const control = [...(nav?.querySelectorAll(${JSON.stringify(tagName)}) ?? [])]
            .find(item => item.textContent.trim() === ${JSON.stringify(label)});
        control?.scrollIntoView({ block: "center", inline: "nearest" });
        const rect = control?.getBoundingClientRect();
        if (!rect || rect.width <= 0 || rect.height <= 0) return null;
        return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2,
            width: rect.width, height: rect.height, tag: control.tagName.toLowerCase(),
            href: control.getAttribute("href"), disabled: control.disabled === true };
    })()`);
    if (!box || box.disabled) throw new Error(`Cannot hit-test ${navigationName} / ${label}: ${JSON.stringify(box)}`);
    await send("Input.dispatchMouseEvent", { type: "mouseMoved", x: box.x, y: box.y });
    await send("Input.dispatchMouseEvent", { type: "mousePressed", x: box.x, y: box.y, button: "left", clickCount: 1 });
    await send("Input.dispatchMouseEvent", { type: "mouseReleased", x: box.x, y: box.y, button: "left", clickCount: 1 });
    return box;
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
    await send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 1100, deviceScaleFactor: 1, mobile: false });
    const version = await send("Browser.getVersion");
    await send("Page.navigate", { url: pageUrl });
    await waitFor(() => evaluate("document.readyState === 'complete'"));
    if (runtimeMode === "InteractiveServer") {
        await waitFor(() => evaluate("document.querySelector('#datapagers-interactive-ready')?.dataset.ready === 'true'"), 90000);
    }
    await waitFor(() => evaluate(`Array.from(document.querySelectorAll("nav")).some(n => n.getAttribute("aria-label") === "Orders pages") && document.body.innerText.includes("Current page: 10 of 200")`), 90000);
    const initial = await evaluate(`(() => {
        const navs = [...document.querySelectorAll('nav[aria-label]')];
        const orders = document.querySelector('nav[aria-label="Orders pages"]');
        const url = document.querySelector('nav[aria-label="URL page navigation"]');
        const rtl = document.querySelector('nav[aria-label="RTL page navigation"]');
        return {
            title: document.title,
            url: location.href,
            namedNavCount: navs.length,
            ordersText: orders?.innerText.trim(),
            urlText: url?.innerText.trim(),
            currentPageCount: orders?.querySelectorAll('[aria-current="page"]').length,
            currentPageText: orders?.querySelector('[aria-current="page"]')?.textContent.trim(),
            rtlDirection: rtl ? getComputedStyle(rtl).direction : null,
            ordersRect: (() => { const r=orders?.getBoundingClientRect(); return r ? {left:r.left,right:r.right,width:r.width} : null; })()
        };
    })()`);
    record("controlled pager and named landmarks render", !!initial.ordersText && initial.ordersText.includes("10") && initial.currentPageCount === 1, initial);
    record("active page control has one aria-current marker", initial.currentPageCount === 1, initial);
    record("RTL specimen uses RTL direction", initial.rtlDirection === "rtl", initial.rtlDirection);
    await screenshot(`${browserName.toLowerCase()}-${runtimeSlug}-datapager-initial.png`);

    const nextMarkup = await evaluate(`(() => { const n=document.querySelector('nav[aria-label="Orders pages"]'); return [...n.querySelectorAll('button')].find(b=>b.textContent.trim()==='Next')?.outerHTML ?? null; })()`);
    record("callback Next action is a native button", !!nextMarkup && nextMarkup.startsWith("<button"), nextMarkup);
    const nextHit = await clickPagerControl("Orders pages", "button", "Next");
    record("Next control is hit-tested with real pointer coordinates", nextHit.tag === "button", nextHit);
    const afterClick = await waitFor(async () => {
        const text = await evaluate("document.body.innerText.includes('Current page: 11 of 200') ? 'Current page: 11 of 200' : ''");
        return text.includes('Current page: 11 of 200') ? text : null;
    }, interactionTimeoutMs);
    record("DOM click advances parent-owned page", afterClick.includes("11 of 200"), afterClick);

    const focusNext = await evaluate(`(() => { const n=document.querySelector('nav[aria-label="Orders pages"]'); const b=[...n.querySelectorAll('button')].find(x=>x.textContent.trim()==='Next'); b.focus(); return document.activeElement===b; })()`);
    record("native pager button receives keyboard focus", focusNext);
    await send("Input.dispatchKeyEvent", { type:"keyDown", key:"Enter", code:"Enter", text:"\r", unmodifiedText:"\r", windowsVirtualKeyCode:13, nativeVirtualKeyCode:13 });
    await send("Input.dispatchKeyEvent", { type:"keyUp", key:"Enter", code:"Enter", windowsVirtualKeyCode:13, nativeVirtualKeyCode:13 });
    const afterEnter = await waitFor(async () => {
        const text = await evaluate("document.body.innerText.includes('Current page: 12 of 200') ? 'Current page: 12 of 200' : ''");
        return text.includes("Current page: 12 of 200") ? text : null;
    }, interactionTimeoutMs);
    record("Enter activates focused pager action", afterEnter.includes("12 of 200"), afterEnter);

    const initialUrl = new URL(pageUrl);
    initialUrl.search = "?filter=active&filter=waiting";
    initialUrl.hash = "section";
    await send("Page.navigate", { url: initialUrl.toString() });
    await waitFor(() => evaluate("document.readyState === 'complete'"));
    if (runtimeMode === "InteractiveServer") {
        await waitFor(() => evaluate("document.querySelector('#datapagers-interactive-ready')?.dataset.ready === 'true'"), 90000);
    }
    await waitFor(() => evaluate(`Array.from(document.querySelectorAll("nav")).some(n => n.getAttribute("aria-label") === "URL page navigation" && n.querySelectorAll("a").length > 0)`), 90000);
    const urlBoundary = await evaluate(`(() => {
        const nav=document.querySelector('nav[aria-label="URL page navigation"]');
        const buttons=[...nav.querySelectorAll('button')];
        const anchors=[...nav.querySelectorAll('a')];
        return {
            disabled:buttons.map(b=>({text:b.textContent.trim(),disabled:b.disabled,href:b.getAttribute('href')})),
            anchors:anchors.slice(0,6).map(a=>({text:a.textContent.trim(),href:a.getAttribute('href'),current:a.getAttribute('aria-current')})),
            current:nav.querySelectorAll('[aria-current="page"]').length
        };
    })()`);
    record("URL boundary controls are native disabled buttons", urlBoundary.disabled.length >= 2 && urlBoundary.disabled.every(x=>x.disabled && !x.href), urlBoundary);
    record("URL page choices remain native anchors", urlBoundary.anchors.some(x=>x.href?.includes("pageIndex=2")), urlBoundary.anchors);
    const pageTwoHit = await clickPagerControl("URL page navigation", "a", "2");
    record("page 2 anchor is activated through native pointer input", pageTwoHit.tag === "a", pageTwoHit);
    const afterUrl = await waitFor(() => evaluate(`(() => {
        const u=new URL(location.href);
        return u.searchParams.get('pageIndex')==='2' && u.searchParams.getAll('filter').join('|')==='active|waiting' && u.hash==='#section' ? u.href : null;
    })()`), interactionTimeoutMs);
    record("URL navigation preserves duplicate unrelated values and fragment", !!afterUrl, afterUrl);
    await waitFor(() => evaluate(`Array.from(document.querySelectorAll('nav')).some(n => n.getAttribute('aria-label') === 'Orders pages') && Array.from(document.querySelectorAll('nav')).some(n => n.getAttribute('aria-label') === 'URL page navigation' && n.querySelectorAll('a').length > 0)`), 90000);
    const urlCurrentPage = await waitFor(async () => {
        const value = await evaluate(`(() => { const n=[...document.querySelectorAll('nav')].find(x=>x.getAttribute('aria-label')==='URL page navigation'); return n?.querySelector('[aria-current="page"]')?.textContent.trim() ?? null; })()`);
        return value === "2" ? value : null;
    }, interactionTimeoutMs);
    record("URL query binding selects the current page after navigation", urlCurrentPage === "2", urlCurrentPage);
    if (runtimeMode === "InteractiveServer") {
        await waitFor(() => evaluate("document.querySelector('#datapagers-interactive-ready')?.dataset.ready === 'true'"), 90000);
    }

    const responsive = [];
    for (const width of [320, 390, 768, 1440]) {
        await send("Emulation.setDeviceMetricsOverride", { width, height: 900, deviceScaleFactor: 1, mobile: false });
        await delay(150);
        const layout = await evaluate(`(() => {
            const pagerLabels = new Set(["Orders pages", "URL page navigation", "RTL page navigation"]);
            const navs=[...document.querySelectorAll('nav[aria-label]')].filter(nav=>pagerLabels.has(nav.getAttribute('aria-label')));
            const bounds=navs.map(nav=>{const r=nav.getBoundingClientRect(),cs=getComputedStyle(nav);return {name:nav.getAttribute('aria-label'),left:r.left,right:r.right,width:r.width,display:cs.display,flexDirection:cs.flexDirection,flexWrap:cs.flexWrap,gap:cs.gap,computedWidth:cs.width,clientWidth:nav.clientWidth,children:[...nav.children].map(child=>{const cr=child.getBoundingClientRect(),cc=getComputedStyle(child);return {class:child.className,left:cr.left,right:cr.right,width:cr.width,display:cc.display,flex:cc.flex,flexBasis:cc.flexBasis,flexShrink:cc.flexShrink,flexWrap:cc.flexWrap,minWidth:cc.minWidth,clientWidth:child.clientWidth};})};});
            return {viewport:innerWidth,documentWidth:document.documentElement.scrollWidth,bounds};
        })()`);
        const passed = layout.viewport === width && layout.documentWidth <= width + 1 && layout.bounds.length === 3 && layout.bounds.every(x=>x.left >= -1 && x.right <= width + 1);
        responsive.push({width,passed,...layout});
        record(`${width}px viewport has no document or pager overflow`, passed, layout);
        if (width === 320) await screenshot(`${browserName.toLowerCase()}-${runtimeSlug}-datapager-320px.png`);
    }
    await send("Emulation.setDeviceMetricsOverride", {width:1440,height:1100,deviceScaleFactor:1,mobile:false});
    const lightTokens = await evaluate(`(() => { const n=[...document.querySelectorAll('nav')].find(x=>x.getAttribute('aria-label')==='Orders pages'); const style=getComputedStyle(n); return {foreground:style.getPropertyValue('--colorNeutralForeground1').trim(),background:style.getPropertyValue('--colorNeutralBackground1').trim(),color:style.color}; })()`);
    await evaluate("document.documentElement.setAttribute('data-bui-theme','dark')");
    const dark = await evaluate(`(() => { const n=[...document.querySelectorAll('nav')].find(x=>x.getAttribute('aria-label')==='Orders pages'); const style=getComputedStyle(n); return {theme:document.documentElement.getAttribute('data-bui-theme'),foreground:style.getPropertyValue('--colorNeutralForeground1').trim(),background:style.getPropertyValue('--colorNeutralBackground1').trim(),color:style.color}; })()`);
    record("dark theme selects a distinct token palette", dark.theme === "dark" && (dark.foreground !== lightTokens.foreground || dark.background !== lightTokens.background || dark.color !== lightTokens.color), {light:lightTokens,dark});
    await screenshot(`${browserName.toLowerCase()}-${runtimeSlug}-datapager-dark.png`);
    await send("Emulation.setEmulatedMedia", {features:[{name:"forced-colors",value:"active"},{name:"prefers-reduced-motion",value:"reduce"}]});
    const media = await evaluate("({forced:matchMedia('(forced-colors: active)').matches,reduced:matchMedia('(prefers-reduced-motion: reduce)').matches})");
    record("forced-colors and reduced-motion media emulation activate", media.forced && media.reduced, media);
    await screenshot(`${browserName.toLowerCase()}-${runtimeSlug}-datapager-forced-colors.png`);

    const axTree = await send("Accessibility.getFullAXTree");
    const navigationNodes = (axTree.nodes ?? []).filter(node=>node.role?.value==="navigation").map(node=>node.name?.value ?? "");
    record("accessibility tree exposes named navigation landmarks", navigationNodes.includes("Orders pages") && navigationNodes.includes("URL page navigation"), navigationNodes);
    record("no uncaught runtime exception was emitted", pageExceptions.length === 0, pageExceptions);
    record("no browser console errors were emitted", consoleErrors.length === 0, consoleErrors);
    const failedNetwork = await evaluate("performance.getEntriesByType('resource').filter(x=>x.responseStatus>=400).map(x=>({url:x.name,status:x.responseStatus})).slice(-15)");
    record("pager route has no failed resource requests", failedNetwork.length === 0, failedNetwork);

    summary = {
        status:"passed", schema:1, issue:476, browserName, browserVersion:version.product,
        runtimeMode, commit:process.env.GITHUB_SHA ?? "local", url:pageUrl,
        checks, initial, afterClick, afterEnter, urlBoundary, afterUrl, responsive, dark, media,
        navigationNodes, consoleErrors, pageExceptions, failedNetwork,
        accessibilityEvidence:"Chromium full accessibility tree names for the two primary navigation landmarks; not spoken screen-reader output or native OS acceptance.",
        evidenceDirectory:outputDirectory
    };
    await writeFile(path.join(outputDirectory, `${browserName.toLowerCase()}-${runtimeSlug}-datapager.json`), JSON.stringify(summary,null,2));
    console.log(JSON.stringify(summary,null,2));
} catch (error) {
    let pageDiagnostics = null;
    try { pageDiagnostics = await evaluate(`JSON.stringify({title:document.title,href:location.href,body:document.body.innerText.slice(0,2500),errorUi:document.querySelector('#blazor-error-ui')?.outerHTML,viewport:innerWidth,documentWidth:document.documentElement.scrollWidth,overflowElements:[...document.querySelectorAll('body *')].map(e=>{const r=e.getBoundingClientRect(),s=getComputedStyle(e);return {tag:e.tagName.toLowerCase(),id:e.id,cls:typeof e.className==='string'?e.className:'',text:(e.innerText||e.textContent||'').trim().slice(0,100),left:r.left,right:r.right,width:r.width,scrollWidth:e.scrollWidth,minWidth:s.minWidth,whiteSpace:s.whiteSpace};}).filter(e=>e.right>innerWidth+1||e.left < -1).sort((a,b)=>b.right-a.right).slice(0,30),resources:performance.getEntriesByType('resource').filter(x=>x.responseStatus>=400).map(x=>({url:x.name,status:x.responseStatus})).slice(-20)})`); } catch { }
    summary={status:"failed",schema:1,issue:476,browserName,runtimeMode,commit:process.env.GITHUB_SHA??"local",error:String(error),checks,consoleErrors,pageExceptions,pageDiagnostics};
    await writeFile(path.join(outputDirectory, `${browserName.toLowerCase()}-${runtimeSlug}-datapager.json`),JSON.stringify(summary,null,2));
    console.error(JSON.stringify(summary,null,2));
    process.exitCode=1;
} finally {
    try { ws?.close(); } catch { }
    try { browser.kill(); } catch { }
    await delay(500);
    await rm(profile,{recursive:true,force:true}).catch(()=>{});
}
