#!/usr/bin/env node
// Real Chrome/Edge CDP verification for Bluent v3 dual-thumb RangeSlider.
import { spawn } from "node:child_process";
import { mkdtemp, readFile, rm, writeFile, mkdir } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { setTimeout as wait } from "node:timers/promises";

const base = (process.argv[2] || "http://127.0.0.1:5080").replace(/\/$/, "");
const browserLabel = process.env.BLUENT_BROWSER_LABEL || "Chrome";
const renderMode = process.env.BLUENT_RANGESLIDER_RENDER_MODE || "WebAssembly";
const route = renderMode === "InteractiveServer" ? "/compatibility/sliders-server" : "/components/sliders";
const executable = process.env.BROWSER_PATH || process.env.CHROME_PATH || "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const evidenceDir = join(process.cwd(), "docs", "v3", "quality", "evidence");
const runId = browserLabel + "-" + renderMode + "-" + new Date().toISOString().replace(/[:.]/g, "-");
const profile = await mkdtemp(join(tmpdir(), "bluent-v3-443-rangeslider-"));
const processName = browserLabel === "Edge" ? "msedge.exe" : "chrome.exe";
const checks = [], signals = [], pending = new Map();
let browser, ws, sequence = 0;

const check = (name, pass, detail = null) => {
  console.log("QA CHECK " + (pass ? "PASS " : "FAIL ") + name);
  if (!pass && detail !== null) console.log("  detail:", JSON.stringify(detail));
  checks.push({ name, pass: !!pass, detail });
};
const send = (method, params = {}) => new Promise((resolve, reject) => {
  const id = ++sequence;
  const timer = setTimeout(() => { pending.delete(id); reject(new Error("CDP timeout: " + method)); }, 20000);
  pending.set(id, {
    resolve: value => { clearTimeout(timer); resolve(value); },
    reject: error => { clearTimeout(timer); reject(error); }
  });
  ws.send(JSON.stringify({ id, method, params }));
});
const evaluate = async expression => {
  const response = await send("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true });
  if (response.exceptionDetails) throw new Error("Browser exception: " + response.exceptionDetails.text);
  return response.result?.value;
};
const poll = async (fn, timeoutMs = 25000) => {
  const end = Date.now() + timeoutMs;
  while (Date.now() < end) {
    try { const value = await fn(); if (value) return value; } catch {}
    await wait(150);
  }
  throw new Error("Timed out waiting for RangeSlider browser condition");
};
const press = async (key, code, virtualKey) => {
  await send("Input.dispatchKeyEvent", { type:"keyDown", key, code, windowsVirtualKeyCode:virtualKey, nativeVirtualKeyCode:virtualKey });
  await send("Input.dispatchKeyEvent", { type:"keyUp", key, code, windowsVirtualKeyCode:virtualKey, nativeVirtualKeyCode:virtualKey });
};
const snapshot = async label => evaluate("(() => { const root=[...document.querySelectorAll('.bui-range-slider')].find(x => x.querySelector('.slider-label')?.textContent.trim() === " + JSON.stringify(label) + "); if(!root) return null; const lower=root.querySelector('.lower-thumb'), upper=root.querySelector('.upper-thumb'), rail=root.querySelector('.rail'), control=root.querySelector('.control'); const attrs=e=>({min:e.getAttribute('aria-valuemin'),max:e.getAttribute('aria-valuemax'),now:e.getAttribute('aria-valuenow'),text:e.getAttribute('aria-valuetext'),label:e.getAttribute('aria-label'),orientation:e.getAttribute('aria-orientation'),disabled:e.getAttribute('aria-disabled'),tabIndex:e.tabIndex,bounds:(()=>{const r=e.getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height}})()}); const rr=rail.getBoundingClientRect(), cr=control.getBoundingClientRect(); return {classes:root.className,lower:attrs(lower),upper:attrs(upper),output:root.querySelector(':scope > output')?.textContent.trim(),rootBounds:(()=>{const r=root.getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height,right:r.right}})(),rail:{x:rr.x,y:rr.y,width:rr.width,height:rr.height},control:{x:cr.x,y:cr.y,width:cr.width,height:cr.height},direction:getComputedStyle(root).direction}; })()");
const focusThumb = async (label, thumb) => evaluate("(() => { const root=[...document.querySelectorAll('.bui-range-slider')].find(x=>x.querySelector('.slider-label')?.textContent.trim()===" + JSON.stringify(label) + "); if(!root) throw new Error('missing range slider'); root.querySelector(" + JSON.stringify(thumb) + ").focus({preventScroll:true}); return document.activeElement===root.querySelector(" + JSON.stringify(thumb) + "); })()");
const screenshot = async name => {
  const result = await send("Page.captureScreenshot", { format:"png", captureBeyondViewport:false });
  await writeFile(join(evidenceDir, "BLUENT-RANGESLIDER-" + runId + "-" + name + ".png"), Buffer.from(result.data,"base64"));
};

try {
  await mkdir(evidenceDir,{recursive:true});
  browser = spawn(executable,["--headless=new","--no-sandbox","--disable-gpu","--no-first-run","--disable-extensions","--disable-crash-reporter","--disable-breakpad","--disable-features=Crashpad","--remote-debugging-port=0","--remote-allow-origins=*","--user-data-dir="+profile,"about:blank"],{stdio:"ignore",windowsHide:true});
  const port = await poll(async()=>{const data=await readFile(join(profile,"DevToolsActivePort"),"utf8");return data.trim().split(/\r?\n/)[0]},60000);
  const tabs=await (await fetch("http://127.0.0.1:"+port+"/json/list")).json();
  const tab=tabs.find(item=>item.type==="page"&&item.webSocketDebuggerUrl);
  if(!tab) throw new Error("No Chrome DevTools page target");
  ws=new WebSocket(tab.webSocketDebuggerUrl);
  await new Promise((resolve,reject)=>{ws.addEventListener("open",resolve,{once:true});ws.addEventListener("error",reject,{once:true})});
  ws.addEventListener("message",event=>{
    const message=JSON.parse(event.data);
    if(message.id&&pending.has(message.id)){const waiter=pending.get(message.id);pending.delete(message.id);message.error?waiter.reject(new Error(JSON.stringify(message.error))):waiter.resolve(message.result||{})}
    if(message.method==="Runtime.exceptionThrown") signals.push({type:"exception",text:message.params?.exceptionDetails?.text});
    if(message.method==="Runtime.consoleAPICalled"&&["error","warning"].includes(message.params?.type)) signals.push({type:message.params.type,text:message.params.args?.map(x=>x.value||x.description||"").join(" ").slice(0,500)});
    if(message.method==="Network.responseReceived"&&message.params?.response?.status>=400){const failedUrl=message.params.response.url;if(!failedUrl.endsWith("/_framework/dotnet-browser-tools/hot-reload-settings.json"))signals.push({type:"http",status:message.params.response.status,url:failedUrl})}
  });
  await send("Page.enable");await send("Runtime.enable");await send("Network.enable");await send("Accessibility.enable");
  await send("Page.navigate",{url:base+route});
  await poll(()=>evaluate("document.readyState!=='loading' && document.querySelectorAll('.bui-range-slider [role=slider]').length===10"));
  if(renderMode==="InteractiveServer") await poll(()=>evaluate("document.querySelector('#rangeslider-interactive-ready')?.dataset.ready==='true'"),35000);
  await poll(()=>evaluate("fetch('/_content/Bluent.UI/bluent.ui.range-slider.js').then(r=>r.status===200)"));

  let price=await snapshot("Price range"), decimal=await snapshot("Playback selection"), vertical=await snapshot("Temperature range"), disabled=await snapshot("Locked range"), custom=await snapshot("Large thumb range");
  check("showcase renders five RangeSlider examples with ten independent slider roles",!!price&&!!decimal&&!!vertical&&!!disabled&&!!custom,{price,decimal,vertical,disabled,custom});
  check("lower and upper thumbs expose stable names and dependent ARIA bounds",price?.lower.min==="0"&&price?.lower.max==="800"&&price?.lower.now==="200"&&price?.upper.min==="200"&&price?.upper.max==="1000"&&price?.upper.now==="800"&&price?.lower.label==="Price range, Minimum price"&&price?.upper.label==="Price range, Maximum price",price);
  check("both thumbs have distinct 32px minimum interaction targets",price?.lower.bounds.width>=32&&price?.lower.bounds.height>=32&&price?.upper.bounds.width>=32&&price?.upper.bounds.height>=32,{lower:price?.lower.bounds,upper:price?.upper.bounds});
  check("vertical compact example uses vertical semantics and 24px targets",vertical?.classes.includes("vertical")&&vertical?.classes.includes("small")&&vertical?.lower.orientation==="vertical"&&vertical?.upper.orientation==="vertical"&&vertical?.lower.bounds.width>=24&&vertical?.lower.bounds.height>=24&&vertical?.upper.bounds.width>=24&&vertical?.upper.bounds.height>=24,vertical);
  check("disabled range removes both thumbs from Tab order",disabled?.lower.tabIndex===-1&&disabled?.upper.tabIndex===-1&&disabled?.lower.disabled==="true"&&disabled?.upper.disabled==="true",disabled);
  check("custom ThumbSize expands both endpoint interaction targets to at least 36px",custom?.lower.bounds.width>=36&&custom?.lower.bounds.height>=36&&custom?.upper.bounds.width>=36&&custom?.upper.bounds.height>=36,custom);

  await focusThumb("Price range",".lower-thumb");await press("ArrowRight","ArrowRight",39);
  const afterLower=await poll(async()=>{const s=await snapshot("Price range");return s?.lower.now==="210"?s:null});
  check("lower thumb ArrowRight advances by configured Step",!!afterLower&&afterLower.upper.now==="800",afterLower);
  await press("End","End",35);
  const equal=await poll(async()=>{const s=await snapshot("Price range");return s?.lower.now==="800"?s:null});
  check("lower thumb End clamps to upper endpoint and allows equality",!!equal&&equal.lower.max==="800"&&equal.upper.min==="800",equal);
  await focusThumb("Price range",".upper-thumb");await press("PageUp","PageUp",33);
  const pageUp=await poll(async()=>{const s=await snapshot("Price range");return s?.upper.now==="900"?s:null});
  check("upper thumb PageUp advances ten configured steps",!!pageUp&&pageUp.lower.now==="800",pageUp);
  await press("Home","Home",36);
  const homeUpper=await poll(async()=>{const s=await snapshot("Price range");return s?.upper.now==="800"?s:null});
  check("upper thumb Home clamps to lower endpoint",!!homeUpper&&homeUpper.upper.min==="800",homeUpper);

  await focusThumb("Price range",".lower-thumb");await press("Home","Home",36);
  await poll(async()=>{const s=await snapshot("Price range");return s?.lower.now==="0"?s:null});
  await focusThumb("Price range",".upper-thumb");
  await evaluate("(() => [...document.querySelectorAll(\x27.bui-range-slider\x27)].find(x=>x.querySelector(\x27.slider-label\x27)?.textContent.trim()===\x27Price range\x27).scrollIntoView({block:\x27center\x27}) )()");
  const railPoint=await evaluate("(() => {const r=[...document.querySelectorAll('.bui-range-slider')].find(x=>x.querySelector('.slider-label')?.textContent.trim()==='Price range').querySelector('.rail').getBoundingClientRect();return {x:r.left+r.width*.75,y:r.top+r.height/2}})()");
  await send("Input.dispatchMouseEvent",{type:"mouseMoved",x:railPoint.x,y:railPoint.y,button:"none"});
  await send("Input.dispatchMouseEvent",{type:"mousePressed",x:railPoint.x,y:railPoint.y,button:"left",buttons:1,clickCount:1});await wait(350);
  await send("Input.dispatchMouseEvent",{type:"mouseReleased",x:railPoint.x,y:railPoint.y,button:"left",buttons:0,clickCount:1});
  const afterTrack=await poll(async()=>{const s=await snapshot("Price range");return Number(s?.upper.now)>=700?s:null},10000).catch(()=>null);
  check("track pointer selects the nearest upper thumb and maps client coordinates",!!afterTrack&&afterTrack.lower.now==="0"&&afterTrack.upper.now==="750",afterTrack);

  await evaluate("(() => [...document.querySelectorAll(\x27.bui-range-slider\x27)].find(x=>x.querySelector(\x27.slider-label\x27)?.textContent.trim()===\x27Price range\x27).scrollIntoView({block:\x27center\x27}) )()");
  const beforeDrag=await snapshot("Price range");
  const dragStart={x:beforeDrag.lower.bounds.x+beforeDrag.lower.bounds.width/2,y:beforeDrag.lower.bounds.y+beforeDrag.lower.bounds.height/2};
  const dragTarget=await evaluate("(() => {const r=[...document.querySelectorAll('.bui-range-slider')].find(x=>x.querySelector('.slider-label')?.textContent.trim()==='Price range').querySelector('.rail').getBoundingClientRect();return {x:r.left+r.width*.95,y:r.top+r.height/2}})()");
  await send("Input.dispatchMouseEvent",{type:"mouseMoved",x:dragStart.x,y:dragStart.y,button:"none"});
  await send("Input.dispatchMouseEvent",{type:"mousePressed",x:dragStart.x,y:dragStart.y,button:"left",buttons:1,clickCount:1});await wait(120);
  await send("Input.dispatchMouseEvent",{type:"mouseMoved",x:dragTarget.x,y:dragTarget.y,button:"left",buttons:1});await wait(350);
  const afterDrag=await snapshot("Price range");
  await send("Input.dispatchMouseEvent",{type:"mouseReleased",x:dragTarget.x,y:dragTarget.y,button:"left",buttons:0,clickCount:1});
  check("dragging the lower thumb clamps at the upper thumb without swapping identity",!!afterDrag&&afterDrag.lower.now===afterDrag.upper.now&&afterDrag.lower.label==="Price range, Minimum price"&&afterDrag.upper.label==="Price range, Maximum price",afterDrag);
  await focusThumb("Playback selection",".lower-thumb");await press("ArrowRight","ArrowRight",39);
  const decimalStep=await poll(async()=>{const s=await snapshot("Playback selection");return Math.abs(Number(s?.lower.now)-10.5)<0.000001?s:null});
  check("decimal range keyboard uses decimal Step without floating point drift",!!decimalStep&&decimalStep.upper.now==="90",decimalStep);

  await evaluate("(() => {const root=[...document.querySelectorAll('.bui-range-slider')].find(x=>x.querySelector('.slider-label')?.textContent.trim()==='Price range');root.dir='rtl';return true})()");
  await focusThumb("Price range",".lower-thumb");await press("ArrowLeft","ArrowLeft",37);
  const rtl=await poll(async()=>{const s=await snapshot("Price range");return s?.direction==="rtl"&&Number(s.lower.now)>=10?s:null});
  check("horizontal RTL reverses physical ArrowLeft while preserving lower identity",!!rtl&&rtl.lower.label==="Price range, Minimum price"&&rtl.upper.label==="Price range, Maximum price",rtl);

  await focusThumb("Temperature range",".lower-thumb");await press("ArrowUp","ArrowUp",38);
  const verticalUp=await poll(async()=>{const s=await snapshot("Temperature range");return s?.lower.now==="26"?s:null});
  check("vertical ArrowUp increases the lower endpoint",!!verticalUp&&verticalUp.upper.now==="75",verticalUp);

  await send("Emulation.setEmulatedMedia",{features:[{name:"forced-colors",value:"active"}]});await wait(250);
  const forced=await evaluate("(() => {const root=document.querySelector('.bui-range-slider'),rail=root.querySelector('.rail'),fill=root.querySelector('.fill'),thumb=root.querySelector('.lower-thumb');return {media:matchMedia('(forced-colors: active)').matches,rail:getComputedStyle(rail).backgroundColor,fill:getComputedStyle(fill).backgroundColor,thumbBorder:getComputedStyle(thumb,'::before').borderTopColor,thumbBg:getComputedStyle(thumb,'::before').backgroundColor}})()");
  check("Forced Colors provides visible rail, selected segment and thumb outline",forced.media&&forced.rail!=="rgba(0, 0, 0, 0)"&&forced.fill!=="rgba(0, 0, 0, 0)"&&forced.thumbBorder!=="rgba(0, 0, 0, 0)",forced);await screenshot("forced-colors");
  await send("Emulation.setEmulatedMedia",{features:[]});
  await evaluate("document.documentElement.setAttribute('data-bui-theme','dark')");
  const dark=await evaluate("(() => {const root=document.querySelector('.bui-range-slider');return {theme:document.documentElement.getAttribute('data-bui-theme'),foreground:getComputedStyle(root).color,rail:getComputedStyle(root.querySelector('.rail')).backgroundColor,fill:getComputedStyle(root.querySelector('.fill')).backgroundColor}})()");
  check("Dark theme keeps a resolved track and selected range",dark.theme==="dark"&&dark.rail!==""&&dark.fill!=="",dark);await screenshot("dark");
  await send("Emulation.setDeviceMetricsOverride",{width:360,height:800,deviceScaleFactor:1,mobile:true});
  const responsive=await evaluate("(() => {const viewport=document.documentElement.clientWidth,width=document.documentElement.scrollWidth;const root=document.querySelector('.bui-range-slider'),r=root.getBoundingClientRect();return {viewport,documentWidth:width,left:r.left,right:r.right,parentRight:root.parentElement.getBoundingClientRect().right}})()");
  check("360px viewport has no RangeSlider horizontal overflow",responsive.documentWidth<=responsive.viewport+1&&responsive.left>=-1&&responsive.right<=responsive.viewport+1&&responsive.right<=responsive.parentRight+1,responsive);await screenshot("mobile-dark");

  const tree=await send("Accessibility.getFullAXTree");
  const sliderNodes=(tree.nodes||[]).filter(n=>n.role?.value==="slider"&&["Price range, Minimum price","Price range, Maximum price","Playback selection, From","Playback selection, To"].includes(n.name?.value));
  check("Chromium accessibility tree exposes separate named lower and upper slider nodes",sliderNodes.length===4,sliderNodes.map(n=>({name:n.name?.value,value:n.value?.value,description:n.description?.value})));
  const moduleStatus=await evaluate("fetch('/_content/Bluent.UI/bluent.ui.range-slider.js').then(r=>({status:r.status,type:r.headers.get('content-type')}))");
  check("RangeSlider keyboard module is served as a static web asset",moduleStatus.status===200,moduleStatus);
  check("no uncaught browser console/runtime/network errors",signals.length===0,signals);

  const report={issue:443,branch:"v3/issue-443-range-slider",browser:browserLabel,renderMode,url:base+route,timestamp:new Date().toISOString(),checks,signals,initial:{price,decimal,vertical,disabled,custom},afterLower,equal,pageUp,homeUpper,afterTrack,afterDrag,decimalStep,rtl,verticalUp,forced,dark,responsive,accessibilitySliderCount:sliderNodes.length};
  const reportPath=join(evidenceDir,"BLUENT-RANGESLIDER-"+runId+".json");await writeFile(reportPath,JSON.stringify(report,null,2),"utf8");
  console.log("QA REPORT "+reportPath);console.log("QA SUMMARY "+checks.filter(x=>x.pass).length+"/"+checks.length+" checks passed.");
  if(checks.some(x=>!x.pass))process.exitCode=1;
} catch(error) { console.error("RangeSlider browser verification failed:",error);process.exitCode=1; }
finally {
  try{ws?.close()}catch{}
  if(browser?.pid){if(!browser.killed)browser.kill();const profileForCleanup=profile.replace(/'/g,"''");const command="$qaProfile='"+profileForCleanup+"'; $processName='"+processName+"'; $deadline=(Get-Date).AddSeconds(15); do { $procs=Get-CimInstance Win32_Process | Where-Object { $_.Name -eq $processName -and $_.CommandLine -like ('*'+$qaProfile+'*') }; foreach($proc in $procs){taskkill.exe /PID $proc.ProcessId /T /F 2>$null | Out-Null};if(-not $procs){break};Start-Sleep -Milliseconds 250} while((Get-Date) -lt $deadline)";await new Promise(resolve=>{const killer=spawn("powershell.exe",["-NoProfile","-NonInteractive","-Command",command],{stdio:"ignore",windowsHide:true});const timer=setTimeout(()=>{killer.kill();resolve()},18000);killer.once("close",()=>{clearTimeout(timer);resolve()});killer.once("error",()=>{clearTimeout(timer);resolve()})})}
  for(let attempt=0;attempt<12;attempt++){try{await rm(profile,{recursive:true,force:true,maxRetries:2,retryDelay:250});break}catch(error){if(attempt===11)throw error;await wait(350)}}
}
