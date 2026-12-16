import { spawn } from "node:child_process";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { setTimeout as wait } from "node:timers/promises";

const origin = process.argv[2];
if (!origin) throw new Error("Usage: node probe_v3_drawingcanvas.mjs <baseUrl>");
const browserPath = process.env.BLUENT_V3_DRAWINGCANVAS_BROWSER;
const profilePrefix = process.env.BLUENT_V3_DRAWINGCANVAS_PROFILE_PREFIX || "bluent-v3-510-";
const reportPath = process.env.BLUENT_V3_DRAWINGCANVAS_REPORT;
const profile = await mkdtemp(join(tmpdir(), profilePrefix));
const checks = [];
const errors = [];
let browser, socket, browserLog = "", requestId = 0;
const pending = new Map();

function record(name, passed, detail = null) {
  checks.push({ name, passed: !!passed, detail });
  console.log((passed ? "PASS " : "FAIL ") + name);
}
function send(method, params = {}) {
  return new Promise((resolve, reject) => {
    const id = ++requestId;
    const timer = setTimeout(() => { pending.delete(id); reject(new Error("CDP timeout: " + method)); }, 15000);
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
async function until(fn, label, timeout = 90000) {
  const end = Date.now() + timeout;
  let last;
  while (Date.now() < end) {
    try { const value = await fn(); if (value) return value; }
    catch (error) { last = String(error); }
    await wait(250);
  }
  throw new Error("Timed out waiting for " + label + (last ? ": " + last : ""));
}
async function setViewport(width, height) {
  await send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1, mobile: false });
  await wait(900);
}
async function snapshot() {
  return evaluate(`(() => {
    const root = document.querySelector('[aria-label="Freeform drawing canvas"]');
    const svg = root?.querySelector('svg');
    const group = svg?.querySelector('g[transform]');
    const layout = document.querySelector('.drawing-canvas-layout');
    const inspector = document.querySelector('.drawing-canvas-inspector');
    if (!root || !svg || !group) return null;
    const sr = svg.getBoundingClientRect(), rr = root.getBoundingClientRect(), box = group.getBBox();
    const matrix = group.getScreenCTM();
    const corners = [[box.x,box.y],[box.x+box.width,box.y],[box.x,box.y+box.height],[box.x+box.width,box.y+box.height]]
      .map(([x,y]) => new DOMPoint(x,y).matrixTransform(matrix));
    const graph = {left:Math.min(...corners.map(p=>p.x)),top:Math.min(...corners.map(p=>p.y)),
      right:Math.max(...corners.map(p=>p.x)),bottom:Math.max(...corners.map(p=>p.y))};
    return {
      root:{width:rr.width,height:rr.height,scrollWidth:root.scrollWidth,clientWidth:root.clientWidth},
      svg:{left:sr.left,top:sr.top,right:sr.right,bottom:sr.bottom,width:sr.width,height:sr.height,tabIndex:svg.tabIndex,role:svg.getAttribute('role'),label:svg.getAttribute('aria-label')},
      graph,localBox:{x:box.x,y:box.y,width:box.width,height:box.height},transform:group.getAttribute('transform'),
      groupChildren:group.children.length,layoutDirection:layout?getComputedStyle(layout).flexDirection:null,
      inspectorDirection:inspector?getComputedStyle(inspector).flexDirection:null,
      documentWidth:document.documentElement.scrollWidth,viewportWidth:window.innerWidth,
      fitButton:!!document.querySelector('button[aria-label="Fit drawing to viewport"]'),
      status:document.querySelector('#drawing-canvas-fit-status')?.textContent.trim() ?? null
    };
  })()`);
}
function fitsInset(value, inset = 32, tolerance = 4) {
  return !!value && value.graph.left >= value.svg.left + inset - tolerance &&
    value.graph.top >= value.svg.top + inset - tolerance &&
    value.graph.right <= value.svg.right - inset + tolerance &&
    value.graph.bottom <= value.svg.bottom - inset + tolerance;
}
async function click(selector) {
  const ok = await evaluate(`(() => {const e=document.querySelector(${JSON.stringify(selector)}); if(!e)return false; e.click(); return true;})()`);
  if (!ok) throw new Error("Unable to click " + selector);
}
async function drawRectangle() {
  const point = await evaluate(`(() => {const r=document.querySelector('[aria-label="Freeform drawing canvas"] svg')?.getBoundingClientRect(); return r?{x:r.left,y:r.top,width:r.width,height:r.height}:null;})()`);
  if (!point || point.width < 120 || point.height < 120) throw new Error("Drawing SVG viewport unavailable or too small: " + JSON.stringify(point));
  const x1 = point.x + point.width * 0.20, y1 = point.y + point.height * 0.24;
  const x2 = point.x + point.width * 0.65, y2 = point.y + point.height * 0.68;
  await send("Input.dispatchMouseEvent", {type:"mouseMoved",x:x1,y:y1});
  await send("Input.dispatchMouseEvent", {type:"mousePressed",x:x1,y:y1,button:"left",buttons:1});
  await send("Input.dispatchMouseEvent", {type:"mouseMoved",x:x1+5,y:y1+4,button:"left",buttons:1});
  await send("Input.dispatchMouseEvent", {type:"mouseMoved",x:x2,y:y2,button:"left",buttons:1});
  await send("Input.dispatchMouseEvent", {type:"mouseReleased",x:x2,y:y2,button:"left",buttons:0});
}
try {
  browser = spawn(browserPath, [
    "--headless=new","--no-sandbox","--disable-gpu","--no-first-run","--no-default-browser-check",
    "--disable-extensions","--remote-debugging-port=0","--remote-allow-origins=*",
    "--user-data-dir=" + profile,"about:blank"
  ], { windowsHide:true, stdio:["ignore","pipe","pipe"] });
  for (const stream of [browser.stdout,browser.stderr]) stream.on("data",chunk => browserLog=(browserLog+String(chunk)).slice(-5000));
  const portFile = join(profile,"DevToolsActivePort");
  const port = await until(async () => {
    try { return Number((await readFile(portFile,"utf8")).trim().split(/\r?\n/)[0]); } catch { return false; }
  }, "Edge CDP port", 45000);
  const tabs = await (await fetch("http://127.0.0.1:"+port+"/json/list")).json();
  const target = tabs.find(item => item.type === "page" && item.webSocketDebuggerUrl);
  if (!target) throw new Error("Edge CDP page is missing.");
  socket = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((resolve,reject) => {
    socket.addEventListener("open",resolve,{once:true});
    socket.addEventListener("error",reject,{once:true});
  });
  socket.addEventListener("message",event => {
    const message=JSON.parse(String(event.data));
    if (message.method === "Runtime.exceptionThrown") errors.push(message.params?.exceptionDetails?.text || "runtime exception");
    if (!message.id) return;
    const waiter=pending.get(message.id);
    if (!waiter) return;
    pending.delete(message.id);
    message.error ? waiter.reject(new Error(JSON.stringify(message.error))) : waiter.resolve(message.result || {});
  });
  await send("Page.enable"); await send("Runtime.enable"); await send("Network.enable");
  await send("Page.navigate",{url:origin+"/components/drawing-canvases"});
  await until(()=>evaluate("document.readyState==='complete'"),"document ready");
  await until(()=>evaluate("document.querySelector('svg')!==null"),"DrawingCanvas SVG",120000);
  await until(()=>evaluate("Array.from(document.querySelectorAll('button')).some(b=>b.getAttribute('aria-label')==='Fit drawing to viewport')"),"Fit toolbar action");
  await until(()=>evaluate("document.querySelector('#drawing-canvas-fit-status')!==null"),"polite fit status");

  let state=await snapshot();
  record("Standalone route renders a named, focusable SVG group and external Fit action",
    !!state && state.svg.role==="group" && state.svg.tabIndex===0 && state.fitButton,
    {svg:state?.svg,fitButton:state?.fitButton});
  await click('button[aria-label="Fit drawing to viewport"]');
  await until(()=>evaluate("document.querySelector('#drawing-canvas-fit-status')?.textContent.includes('nothing measurable')"),"empty-canvas fit result");
  state=await snapshot();
  record("Empty canvas Fit returns its explicit non-measurable status",state.status?.includes("nothing measurable"),state.status);

  await click('button[aria-label="Rectangle tool"]');
  await drawRectangle();
  await until(()=>evaluate("document.querySelector('svg g[transform]')?.children.length>0"),"drawn rectangle",30000);
  state=await snapshot();
  record("Rectangle drawing tool creates a model-backed SVG element",state.groupChildren>0,state);

  await click('button[aria-label="Fit drawing to viewport"]');
  await until(()=>evaluate("document.querySelector('#drawing-canvas-fit-status')?.textContent.includes('fitted to the available viewport')"),"successful Fit result",30000);
  await setViewport(1440,900);
  state=await snapshot();
  record("Fit places drawn geometry inside the desktop SVG viewport",fitsInset(state),state);
  const desktopBox=state.localBox;

  await setViewport(768,900);
  const tablet=await snapshot();
  record("Tablet 768 remains measurable and auto-fits after ResizeObserver",tablet.svg.width>0 && fitsInset(tablet),tablet);

  await setViewport(390,844);
  const mobile=await snapshot();
  record("Mobile 390 reflows inspector and keeps canvas inside viewport",
    mobile.layoutDirection==="column" && mobile.svg.width>0 && mobile.root.scrollWidth<=mobile.root.clientWidth+2,mobile);

  await setViewport(320,844);
  const compact=await snapshot();
  record("Compact 320 reflows controls and has no DrawingCanvas host overflow",
    compact.layoutDirection==="column" && compact.inspectorDirection==="row" &&
    compact.root.scrollWidth<=compact.root.clientWidth+2 && compact.documentWidth<=compact.viewportWidth+2,compact);

  await setViewport(1440,900);
  const beforeRtl=await evaluate("(()=>{const g=document.querySelector('svg g[transform]');const b=g.getBBox();return {x:b.x,y:b.y,width:b.width,height:b.height,children:g.children.length}})()");
  await evaluate("document.body.dir='rtl'");
  const afterRtl=await evaluate("(()=>{const g=document.querySelector('svg g[transform]');const b=g.getBBox();return {x:b.x,y:b.y,width:b.width,height:b.height,children:g.children.length}})()");
  record("RTL changes page direction without mirroring drawing-space geometry",
    JSON.stringify(beforeRtl)===JSON.stringify(afterRtl),{beforeRtl,afterRtl});

  await send("Emulation.setEmulatedMedia",{features:[{name:"forced-colors",value:"active"},{name:"prefers-reduced-motion",value:"reduce"}]});
  const media=await evaluate("({forced:matchMedia('(forced-colors: active)').matches,reduced:matchMedia('(prefers-reduced-motion: reduce)').matches})");
  record("Browser emulation can activate forced-colors and reduced-motion media queries",media.forced&&media.reduced,media);
  await send("Emulation.setEmulatedMedia",{features:[]});
  await evaluate("document.body.dir='ltr'");

  const screenshot=await send("Page.captureScreenshot",{format:"png",captureBeyondViewport:false,fromSurface:true});
  const report={
    issue:510,branch:"v3/issue-510-drawing-canvas",browser:"Microsoft Edge headless CDP",
    renderMode:"Blazor WebAssembly Debug demo host",url:origin+"/components/drawing-canvases",
    capturedAt:new Date().toISOString(),checks,passed:checks.filter(x=>x.passed).length,
    failed:checks.filter(x=>!x.passed).length,runtimeExceptions:errors,
    limits:"Edge WebAssembly only. Forced-colors, reduced-motion and viewport tests are browser emulation, not native Windows Contrast Themes, spoken screen-reader acceptance or physical-device touch certification. No pixel-diff sign-off is claimed."
  };
  await writeFile(reportPath,JSON.stringify(report,null,2));
  await writeFile(reportPath.replace(/\.json$/,".png"),Buffer.from(screenshot.data,"base64"));
  console.log(JSON.stringify({reportPath,passed:report.passed,failed:report.failed,checks,runtimeExceptions:errors},null,2));
  if(report.failed||errors.length)process.exitCode=1;
} catch(error) {
  console.error(error);
  console.error("Browser log:",browserLog);
  process.exitCode=1;
} finally {
  socket?.close();
  if(browser&&browser.exitCode===null)browser.kill();
  await wait(500);
  await rm(profile,{recursive:true,force:true}).catch(()=>{});
}
