import { spawn, spawnSync } from "node:child_process";
import { mkdtemp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { setTimeout as delay } from "node:timers/promises";

const [baseArg, browserPath, browserName = "Chrome", outputDirectory = "docs/v3/quality/evidence/issue-480/browser-production"] = process.argv.slice(2);
const base = (baseArg || "").replace(/\/$/, "");
const route = "/compatibility/split-panels-server";
if (!base || !browserPath) throw new Error("Usage: probe_v3_splitpanel_server.mjs <baseUrl> <browserPath> <browserName> [outputDirectory]");
await mkdir(outputDirectory, { recursive: true });

const profile = await mkdtemp(join(tmpdir(), "bluent-v3-480-splitpanel-"));
const checks = [], errors = [], runtimeErrors = [], httpFailures = [];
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
        try { const value = await fn(); if (value) return value; } catch { }
        await delay(150);
    }
    throw new Error("Timed out waiting for SplitPanel browser condition");
}
function send(method, params = {}) {
    const id = ++sequence;
    return new Promise((resolve, reject) => {
        const timer = setTimeout(() => { pending.delete(id); reject(new Error("CDP timeout: " + method)); }, 15000);
        pending.set(id, {
            resolve: value => { clearTimeout(timer); resolve(value); },
            reject: error => { clearTimeout(timer); reject(error); }
        });
        ws.send(JSON.stringify({ id, method, params }));
    });
}
async function evaluate(expression) {
    const result = await send("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true, userGesture: true });
    if (result.exceptionDetails) throw new Error("Browser exception: " + result.exceptionDetails.text);
    return result.result?.value;
}
async function press(key, code, vk, shift = false) {
    const modifiers = shift ? 8 : 0;
    await send("Input.dispatchKeyEvent", { type: "keyDown", key, code, windowsVirtualKeyCode: vk, nativeVirtualKeyCode: vk, modifiers });
    await send("Input.dispatchKeyEvent", { type: "keyUp", key, code, windowsVirtualKeyCode: vk, nativeVirtualKeyCode: vk, modifiers });
}
async function screenshot(name) {
    const result = await send("Page.captureScreenshot", { format: "png", fromSurface: true, captureBeyondViewport: true });
    await writeFile(join(outputDirectory, name), Buffer.from(result.data, "base64"));
}
async function measure(selector) {
    return evaluate(`(() => { const e=document.querySelector(${JSON.stringify(selector)}); if(!e)return null; const r=e.getBoundingClientRect(); const s=getComputedStyle(e); const h=e.querySelector('.panel-resizer-handle')?.getBoundingClientRect(); return {x:r.x,y:r.y,width:r.width,height:r.height,tabindex:e.tabIndex,orientation:e.getAttribute('aria-orientation'),label:e.getAttribute('aria-label'),value:e.getAttribute('aria-valuenow'),min:e.getAttribute('aria-valuemin'),max:e.getAttribute('aria-valuemax'),direction:s.direction,outline:s.outlineStyle,handle:h?{width:h.width,height:h.height}:null}; })()`);
}
try {
    browser = spawn(browserPath, ["--headless=new", "--no-sandbox", "--disable-gpu", "--no-first-run", "--disable-extensions", "--disable-crash-reporter", "--disable-breakpad", "--remote-debugging-port=0", "--remote-allow-origins=*", "--window-size=1440,1200", "--force-device-scale-factor=1", "--user-data-dir=" + profile, "about:blank"], { stdio: "ignore", windowsHide: true });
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
    ws.addEventListener("message", event => {
        const message = JSON.parse(event.data);
        if (message.id && pending.has(message.id)) {
            const waiter = pending.get(message.id); pending.delete(message.id);
            message.error ? waiter.reject(new Error(JSON.stringify(message.error))) : waiter.resolve(message.result || {});
        }
        if (message.method === "Runtime.exceptionThrown") runtimeErrors.push(message.params?.exceptionDetails?.text || "Runtime exception");
        if (message.method === "Runtime.consoleAPICalled" && message.params?.type === "error") runtimeErrors.push(message.params?.args?.map(x => x.value || x.description || "").join(" ").slice(0, 500));
        if (message.method === "Network.responseReceived" && message.params?.response?.status >= 400) httpFailures.push({ status: message.params.response.status, url: message.params.response.url });
    });
    await send("Page.enable"); await send("Runtime.enable"); await send("Network.enable"); await send("DOM.enable"); await send("Accessibility.enable");
    await send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 1200, deviceScaleFactor: 1, mobile: false });
    version = await send("Browser.getVersion");
    await send("Page.navigate", { url: base + route });
    await waitFor(() => evaluate("document.readyState !== 'loading' && !!document.querySelector('#splitpanel-interactive-ready')"));
    await waitFor(() => evaluate("document.querySelector('#splitpanel-interactive-ready')?.dataset.ready === 'true'"), 60000);
    await waitFor(() => evaluate("document.querySelectorAll('#splitpanel-main .panel-resizer').length === 8 && [...document.querySelectorAll('#splitpanel-main .panel-resizer')].every(e => e.hasAttribute('aria-valuenow'))"), 60000);

    const initial = await evaluate(`(() => {
        const root=document.querySelector('#splitpanel-main');
        const separators=[...root.querySelectorAll('.panel-resizer')].map(e=>{const r=e.getBoundingClientRect(),h=e.querySelector('.panel-resizer-handle')?.getBoundingClientRect();return {label:e.getAttribute('aria-label'),orientation:e.getAttribute('aria-orientation'),tabindex:e.tabIndex,value:e.getAttribute('aria-valuenow'),min:e.getAttribute('aria-valuemin'),max:e.getAttribute('aria-valuemax'),width:r.width,height:r.height,handleWidth:h?.width,handleHeight:h?.height,dir:getComputedStyle(e).direction};});
        const rect=id=>{const r=document.querySelector('#'+id)?.getBoundingClientRect();return r?{left:r.left,right:r.right,width:r.width}:null};
        return {ready:document.querySelector('#splitpanel-interactive-ready')?.dataset.ready,separators,rtl:{start:rect('splitpanel-rtl-start-panel'),center:rect('splitpanel-rtl-center-panel'),end:rect('splitpanel-rtl-end-panel')},fixedCount:document.querySelectorAll('#splitpanel-fixed .panel-resizer').length,viewport:{width:innerWidth,height:innerHeight},overflow:document.documentElement.scrollWidth-innerWidth};
    })()`);
    check("InteractiveServer route hydrates", initial.ready === "true", initial.ready);
    check("Eight non-center named separator controls render", initial.separators.length === 8 && initial.separators.every(s=>s.label && s.tabindex === 0 && s.value !== null), initial.separators);
    check("Four block and four inline separators expose matching orientations", initial.separators.filter(s=>s.orientation==="horizontal").length === 4 && initial.separators.filter(s=>s.orientation==="vertical").length === 4, initial.separators);
    check("24px hit targets retain a 2px visual handle", initial.separators.every(s=>(s.orientation==="vertical" ? Math.abs(s.width-24)<1 && Math.abs(s.handleWidth-2)<1 : Math.abs(s.height-24)<1 && Math.abs(s.handleHeight-2)<1)), initial.separators.map(s=>({label:s.label,width:s.width,height:s.height,handleWidth:s.handleWidth,handleHeight:s.handleHeight})));
    check("Fixed mode renders no splitter controls", initial.fixedCount === 0, initial.fixedCount);
    check("RTL mirrors logical Start and End around Center", initial.rtl.start?.left > initial.rtl.center?.left && initial.rtl.end?.right < initial.rtl.center?.right, initial.rtl);
    await screenshot(browserName.toLowerCase()+"-initial.png");

    await evaluate(`(() => {const e=document.querySelector('#splitpanel-main .start-resizer');e.dataset.probeDefaultPrevented='';e.addEventListener('keydown',event=>{e.dataset.probeDefaultPrevented=String(event.defaultPrevented)});e.focus();})()`);
    let start=await measure('#splitpanel-main .start-resizer');
    check("Start separator begins within declared pixel bounds", Number(start?.value)>=120 && Number(start?.value)<=280 && start?.tabindex===0, start);
    await press("Home","Home",36);
    start=await waitFor(async()=>{const v=await measure('#splitpanel-main .start-resizer');return Number(v?.value)===120?v:null;});
    check("Home clamps Start exactly to MinSize", Number(start.value)===120, start);
    await press("ArrowRight","ArrowRight",39);
    start=await waitFor(async()=>{const v=await measure('#splitpanel-main .start-resizer');return Number(v?.value)===121?v:null;});
    check("ArrowRight grows an LTR Start region by one pixel", Number(start.value)===121, start);
    const prevented=await evaluate("document.querySelector('#splitpanel-main .start-resizer')?.dataset.probeDefaultPrevented");
    check("Splitter navigation key prevents browser default scroll", prevented==="true", prevented);
    await press("ArrowRight","ArrowRight",39,true);
    start=await waitFor(async()=>{const v=await measure('#splitpanel-main .start-resizer');return Number(v?.value)===131?v:null;});
    check("Shift+ArrowRight uses a ten-pixel step", Number(start.value)===131, start);
    await press("End","End",35);
    start=await waitFor(async()=>{const v=await measure('#splitpanel-main .start-resizer');return Number(v?.value)===280?v:null;});
    check("End clamps Start exactly to MaxSize", Number(start.value)===280, start);
    await screenshot(browserName.toLowerCase()+"-keyboard.png");

    await evaluate("document.querySelector('#splitpanel-main .start-resizer')?.blur()");
    const dragStart=await evaluate(`(() => {const e=document.querySelector('#splitpanel-main .start-resizer');const r=e.getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2};})()`);
    await send("Input.dispatchMouseEvent",{type:"mouseMoved",x:dragStart.x,y:dragStart.y});
    await send("Input.dispatchMouseEvent",{type:"mousePressed",x:dragStart.x,y:dragStart.y,button:"left",buttons:1,clickCount:1});
    await send("Input.dispatchMouseEvent",{type:"mouseMoved",x:dragStart.x+40,y:dragStart.y,button:"left",buttons:1});
    await send("Input.dispatchMouseEvent",{type:"mouseReleased",x:dragStart.x+40,y:dragStart.y,button:"left",buttons:0,clickCount:1});
    const dragged=await waitFor(async()=>{const v=await measure('#splitpanel-main .start-resizer');return Number(v?.value)>=120&&Number(v?.value)<=280?v:null;});
    check("Pointer drag keeps Start within min/max interval",Number(dragged.value)>=120&&Number(dragged.value)<=280,dragged);

    await evaluate("document.querySelector('#splitpanel-rtl .start-resizer')?.focus()");
    let rtl=await measure('#splitpanel-rtl .start-resizer');
    const rtlInitial=Number(rtl?.value);
    await press("Home","Home",36);
    rtl=await waitFor(async()=>{const v=await measure('#splitpanel-rtl .start-resizer');return Number(v?.value)===100?v:null;});
    await press("ArrowLeft","ArrowLeft",37);
    rtl=await waitFor(async()=>{const v=await measure('#splitpanel-rtl .start-resizer');return Number(v?.value)===101?v:null;});
    check("RTL ArrowLeft grows logical Start and respects MinSize",rtlInitial>=100&&Number(rtl?.value)===101,rtl);
    await press("End","End",35);
    rtl=await waitFor(async()=>{const v=await measure('#splitpanel-rtl .start-resizer');return Number(v?.value)===240?v:null;});
    check("RTL End clamps logical Start to MaxSize",Number(rtl?.value)===240,rtl);
    await press("Home","Home",36);
    rtl=await waitFor(async()=>{const v=await measure('#splitpanel-rtl .start-resizer');return Number(v?.value)===100?v:null;});
    check("Responsive probe resets RTL Start to its MinSize before viewport measurement",Number(rtl?.value)===100,rtl);

    await send("Emulation.setDeviceMetricsOverride",{width:390,height:844,deviceScaleFactor:1,mobile:false});
    await delay(300);
    const mobile=await evaluate("({width:innerWidth,scrollWidth:document.documentElement.scrollWidth,overflow:document.documentElement.scrollWidth-innerWidth,center:document.querySelector('#splitpanel-rtl-center-panel')?.getBoundingClientRect().width})");
    check("390px viewport has no page-level horizontal overflow",mobile.overflow<=1,mobile);
    await screenshot(browserName.toLowerCase()+"-mobile.png");
    await send("Emulation.setDeviceMetricsOverride",{width:320,height:720,deviceScaleFactor:1,mobile:false});
    await delay(300);
    const narrow=await evaluate("({width:innerWidth,scrollWidth:document.documentElement.scrollWidth,overflow:document.documentElement.scrollWidth-innerWidth,center:document.querySelector('#splitpanel-rtl-center-panel')?.getBoundingClientRect().width})");
    check("320px viewport preserves a visible center without page overflow",narrow.overflow<=1 && narrow.center>0,narrow);
    await screenshot(browserName.toLowerCase()+"-narrow-320.png");
    await send("Emulation.setDeviceMetricsOverride",{width:1440,height:1200,deviceScaleFactor:1,mobile:false});
    await send("Emulation.setEmulatedMedia",{features:[{name:"prefers-color-scheme",value:"dark"}]});
    const dark=await evaluate("({background:getComputedStyle(document.querySelector('#splitpanel-main')).backgroundColor})");
    check("Dark color-scheme emulation does not throw",!!dark && dark.background!==undefined,dark);
    await send("Emulation.setEmulatedMedia",{features:[{name:"prefers-reduced-motion",value:"reduce"}]});
    const reduced=await evaluate("({active:matchMedia('(prefers-reduced-motion: reduce)').matches,transition:getComputedStyle(document.querySelector('#splitpanel-main .start-resizer .panel-resizer-handle')).transitionDuration})");
    check("Reduced-motion preference disables splitter transition",reduced.active===true && reduced.transition.split(',').every(value=>Number.parseFloat(value)===0),reduced);
    await send("Emulation.setEmulatedMedia",{features:[{name:"forced-colors",value:"active"}]});
    const forced=await evaluate("({active:matchMedia('(forced-colors: active)').matches,focusOutline:getComputedStyle(document.querySelector('#splitpanel-rtl .start-resizer')).outlineColor})");
    check("Browser-emulated forced-colors activates",forced.active===true,forced);
    await screenshot(browserName.toLowerCase()+"-forced-colors.png");
    await send("Emulation.setEmulatedMedia",{features:[]});

    await send("Page.navigate",{url:base+"/compatibility/split-panels-virtualized-server"});
    await waitFor(() => evaluate("document.readyState !== 'loading' && !!document.querySelector('#splitpanel-virtualized-demo')"), 60000);
    const virtualInitial = await waitFor(async () => {
        const state = await evaluate(`(() => {
            const host=document.querySelector('#splitpanel-virtualized-demo');
            const scroller=document.querySelector('#splitpanel-virtualized-scroll');
            const rows=[...document.querySelectorAll('#splitpanel-virtualized-scroll [data-record-id]')];
            return {host:!!host,label:document.querySelector('#splitpanel-virtualized-count')?.textContent?.trim(),
                viewportHeight:scroller?.clientHeight||0,scrollHeight:scroller?.scrollHeight||0,
                rendered:rows.length,firstId:Number(rows[0]?.dataset.recordId),lastId:Number(rows.at(-1)?.dataset.recordId)};
        })()`);
        return state?.host && state.rendered>0 && state.viewportHeight>0 ? state : null;
    }, 60000);
    check("InteractiveServer demo renders a 10,000-record virtualized list inside a SplitPanel region",
        virtualInitial.label==="10,000 records" && virtualInitial.rendered>0 && virtualInitial.rendered<100 &&
        virtualInitial.viewportHeight>0 && virtualInitial.scrollHeight>virtualInitial.viewportHeight, virtualInitial);
    await screenshot(browserName.toLowerCase()+"-virtualized-demo.png");
    await evaluate("(() => {const e=document.querySelector('#splitpanel-virtualized-scroll');e.scrollTop=e.scrollHeight;e.dispatchEvent(new Event('scroll',{bubbles:true}));})()");
    const virtualEnd = await waitFor(async () => {
        const state=await evaluate(`(() => {const e=document.querySelector('#splitpanel-virtualized-scroll');
            const rows=[...document.querySelectorAll('#splitpanel-virtualized-scroll [data-record-id]')];
            return {scrollTop:e?.scrollTop||0,scrollHeight:e?.scrollHeight||0,rendered:rows.length,
                firstId:Number(rows[0]?.dataset.recordId),lastId:Number(rows.at(-1)?.dataset.recordId)};})()`);
        return state?.lastId>=9950 ? state : null;
    }, 30000);
    check("Virtualize advances its bounded DOM window to the final records on scroll",
        virtualEnd.lastId>=9950 && virtualEnd.rendered>0 && virtualEnd.rendered<100 && virtualEnd.firstId>9800, virtualEnd);

    const diagnostics={browser:browserName,version,route,base,initial,virtualInitial,virtualEnd,checks:checks.length,passed:checks.filter(x=>x.pass).length,failed:errors,runtimeErrors,httpFailures,limitations:["Forced-colors and dark color scheme are browser-emulated, not native Windows contrast theme.","No spoken Narrator/NVDA/VoiceOver output was captured in this probe."]};
    await writeFile(join(outputDirectory,browserName.toLowerCase()+"-report.json"),JSON.stringify({...diagnostics,checks},null,2));
    console.log(JSON.stringify(diagnostics,null,2));
    if(errors.length||runtimeErrors.length||httpFailures.length)process.exitCode=1;
} catch(error) {
    console.error(error);
    process.exitCode=1;
} finally {
    for(const waiter of pending.values()) waiter.reject(new Error("probe cleanup"));
    try{ws?.close()}catch{}
    if (browser && process.platform === "win32") {
        spawnSync("taskkill.exe", ["/PID", String(browser.pid), "/T", "/F"], { stdio: "ignore" });
        await delay(300);
    } else if (browser && !browser.killed) {
        browser.kill();
        await delay(300);
    }
    await rm(profile,{recursive:true,force:true}).catch(()=>{});
}
