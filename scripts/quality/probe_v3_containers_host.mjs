#!/usr/bin/env node
// Issue #544: production-published Containers host behavior in real browsers.
import { spawn, execFileSync } from "node:child_process";
import { mkdtempSync, existsSync, readFileSync, writeFileSync, mkdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { createServer } from "node:net";

const root = resolve(fileURLToPath(new URL("../../", import.meta.url)));
const mode = process.env.BLUENT_V3_RENDER_MODE || "Server";
const browserName = process.env.BLUENT_V3_BROWSER_NAME || "local";
const browserPath = process.env.CHROME_PATH || process.env.BLUENT_BROWSER_PATH;
if (!["Server", "WASM"].includes(mode)) throw new Error("Expected Server or WASM render mode.");
if (!browserPath || !existsSync(browserPath)) throw new Error("Missing installed Chrome/Edge executable.");

const route = mode === "Server" ? "/compatibility/containers-server" : "/compatibility/containers-webassembly";
const expectedMessage = "The shared Toast host rendered this " +
  (mode === "Server" ? "Interactive Server" : "Interactive WebAssembly") + " notification.";
const work = mkdtempSync(join(tmpdir(), "bluent-v3-containers-544-"));
const evidenceDir = resolve(process.env.BLUENT_CONTAINERS_EVIDENCE_DIR || join(root, "artifacts/containers-host-evidence"));
mkdirSync(evidenceDir, { recursive: true });

const report = { issue:544, commit:process.env.GITHUB_SHA||"local", headRef:process.env.GITHUB_HEAD_REF||process.env.GITHUB_REF_NAME||null, browser:browserName, renderMode:mode, route, startedAt:new Date().toISOString(), checks:[], exceptions:[], result:"running" };
const errors = [];
let host, browser, cdp;

function assert(name, pass, details) {
  report.checks.push({ name, pass:!!pass, details:details ?? null });
  if (!pass) errors.push(name + ": " + JSON.stringify(details));
}
function tailText(oldText, chunk) { return (oldText + String(chunk)).slice(-12000); }
function start(command, args, cwd, env) {
  const child = spawn(command,args,{cwd,env,windowsHide:true,stdio:["ignore","pipe","pipe"]});
  child.tail = "";
  child.spawnError = null;
  for (const stream of [child.stdout,child.stderr]) stream.on("data",data=>{child.tail=tailText(child.tail,data);});
  child.on("error",error=>{child.spawnError=String(error);child.tail=tailText(child.tail,"SPAWN ERROR: "+String(error));});
  return child;
}
function cleanupOwnedProcesses() {
  if(process.platform!=="win32") {
    for(const child of [browser,host]) {
      if(child&&child.exitCode===null) { try { child.kill("SIGTERM"); } catch {} }
    }
    return {supported:false,platform:process.platform};
  }
  if(host?.pid&&host.exitCode===null) {
    try { execFileSync("taskkill.exe",["/PID",String(host.pid),"/T","/F"],{windowsHide:true,stdio:"ignore",timeout:15000}); } catch {}
  }
  const script=[
    "$root=$env:BLUENT_V3_CONTAINERS_544_OWNED_ROOT",
    "if(-not $root -or $root.IndexOf('bluent-v3-containers-544-') -lt 0){throw 'Refusing cleanup outside the unique Containers #544 test directory'}",
    "$names=@('chrome.exe','msedge.exe')",
    "$owned=@(Get-CimInstance Win32_Process | Where-Object { $names -contains $_.Name -and $_.CommandLine -and $_.CommandLine.IndexOf($root,[StringComparison]::OrdinalIgnoreCase) -ge 0 })",
    "$terminated=0",
    "foreach($item in $owned){try{Stop-Process -Id $item.ProcessId -Force -ErrorAction Stop;$terminated++}catch{}}",
    "Start-Sleep -Milliseconds 300",
    "$remaining=@(Get-CimInstance Win32_Process | Where-Object { $names -contains $_.Name -and $_.CommandLine -and $_.CommandLine.IndexOf($root,[StringComparison]::OrdinalIgnoreCase) -ge 0 })",
    "Write-Output ('terminated=' + $terminated + ' remaining=' + $remaining.Count)",
    "if($remaining.Count -gt 0){exit 17}"
  ].join("\n");
  const output=execFileSync("powershell.exe",["-NoProfile","-NonInteractive","-Command",script],{
    env:{...process.env,BLUENT_V3_CONTAINERS_544_OWNED_ROOT:work},
    windowsHide:true,encoding:"utf8",timeout:25000
  });
  return {supported:true,output:output.trim()};
}

async function waitFor(action,label,timeoutMs=90000) {
  const deadline=Date.now()+timeoutMs;
  let last="";
  while(Date.now()<deadline) {
    try { const value=await action(); if(value) return value; }
    catch(error) { last=String(error); }
    await new Promise(resolve=>setTimeout(resolve,250));
  }
  throw new Error("Timed out waiting for "+label+(last?": "+last:""));
}
async function getOrigin() {
  return await new Promise((resolve,reject)=>{
    const listener=createServer();
    listener.once("error",reject);
    listener.listen(0,"127.0.0.1",()=>{
      const address=listener.address();
      const port=address&&typeof address==="object"?address.port:0;
      listener.close(error=>error?reject(error):resolve("http://127.0.0.1:"+port));
    });
  });
}
class Cdp {
  constructor(url) { this.ws=new WebSocket(url); this.nextId=0; this.pending=new Map(); this.onException=null; }
  async open() {
    await new Promise((resolve,reject)=>{
      this.ws.addEventListener("open",resolve,{once:true});
      this.ws.addEventListener("error",reject,{once:true});
    });
    this.ws.addEventListener("message",event=>{
      const msg=JSON.parse(String(event.data));
      if(msg.method==="Runtime.exceptionThrown") this.onException?.(msg.params?.exceptionDetails||msg.params);
      const pending=this.pending.get(msg.id);
      if(!pending) return;
      clearTimeout(pending.timer);
      this.pending.delete(msg.id);
      msg.error?pending.reject(new Error(JSON.stringify(msg.error))):pending.resolve(msg.result||{});
    });
  }
  async send(method,params={}) {
    const id=++this.nextId;
    return await new Promise((resolve,reject)=>{
      const timer=setTimeout(()=>{this.pending.delete(id);reject(new Error("CDP timeout: "+method));},20000);
      this.pending.set(id,{resolve,reject,timer});
      this.ws.send(JSON.stringify({id,method,params}));
    });
  }
  async evaluate(expression) {
    const response=await this.send("Runtime.evaluate",{expression,returnByValue:true,awaitPromise:true});
    if(response.exceptionDetails) throw new Error(JSON.stringify(response.exceptionDetails));
    return response.result?.value;
  }
  close() { try { this.ws.close(); } catch {} }
}
async function screenshot(name) {
  const data=await cdp.send("Page.captureScreenshot",{format:"png",captureBeyondViewport:true});
  const path=join(evidenceDir,name+".png");
  writeFileSync(path,Buffer.from(data.data,"base64"));
  return path;
}

try {
  const origin=await getOrigin();
  const publishDir=join(work,"published");
  execFileSync("dotnet",[
    "publish","src/Bluent.UI.Demo.SSR/Bluent.UI.Demo.SSR.csproj",
    "--configuration","Release","--no-restore","--nologo","--verbosity","quiet","--output",publishDir
  ],{cwd:root,windowsHide:true,timeout:360000,stdio:"pipe"});
  assert("Production publish contains Blazor runtime",existsSync(join(publishDir,"wwwroot","_framework","blazor.web.js")));
  const appPath=join(publishDir,"Bluent.UI.Demo.SSR.dll");
  if(!existsSync(appPath)) throw new Error("Published SSR DLL not found.");

  host=start("dotnet",[appPath],publishDir,{...process.env,ASPNETCORE_ENVIRONMENT:"Production",ASPNETCORE_URLS:origin});
  const url=origin+route;
  await waitFor(async()=>{
    if(host.spawnError) throw new Error(host.spawnError);
    if(host.exitCode!==null) throw new Error("Host exited early: "+host.tail);
    const response=await fetch(url,{signal:AbortSignal.timeout(1600)});
    return response.status===200;
  },"published route returns HTTP 200");
  assert("Production route returns HTTP 200",true,url);

  const profile=join(work,"browser-profile");
  mkdirSync(profile,{recursive:true});
  browser=start(browserPath,[
    "--headless=new","--no-sandbox","--disable-gpu","--disable-extensions","--no-first-run",
    "--disable-background-networking","--remote-debugging-port=0","--remote-allow-origins=*",
    "--user-data-dir="+profile,"about:blank"
  ],work,process.env);
  const activePortFile=join(profile,"DevToolsActivePort");
  const devtoolsPort=await waitFor(async()=>{
    if(browser.spawnError) throw new Error(browser.spawnError);
    if(browser.exitCode!==null&&browser.exitCode!==0) throw new Error("Browser exited: "+browser.tail);
    if(!existsSync(activePortFile)) return null;
    const portText=readFileSync(activePortFile,"utf8").split(/\r?\n/)[0];
    return /^\d+$/.test(portText)?Number(portText):null;
  },"browser DevTools port",45000);

  const target=await waitFor(async()=>{
    const response=await fetch("http://127.0.0.1:"+devtoolsPort+"/json/list",{signal:AbortSignal.timeout(1500)});
    return (await response.json()).find(item=>item.type==="page"&&item.webSocketDebuggerUrl);
  },"DevTools page target",20000);
  cdp=new Cdp(target.webSocketDebuggerUrl);
  cdp.onException=details=>report.exceptions.push(details);
  await cdp.open();
  await cdp.send("Page.enable");
  await cdp.send("Runtime.enable");
  await cdp.send("Network.enable");
  await cdp.send("Page.navigate",{url});

  await waitFor(
    ()=>cdp.evaluate("document.documentElement.getAttribute('data-bluent-containers-interactive') === 'true'"),
    "interactive Blazor renderer marker",90000
  );
  assert("Interactive renderer attached",true,{mode,route});

  const initial=await cdp.evaluate('(() => {'+
    'const button=[...document.querySelectorAll("button")].find(x=>(x.innerText||"").includes("Show a success Toast"));'+
    'const counter=document.querySelector("[data-testid=containers-probe-click-count]");'+
    'if(!button)return {found:false,counter:counter?.innerText||""};'+
    'button.scrollIntoView({block:"center",behavior:"instant"});'+
    'const rect=button.getBoundingClientRect();'+
    'return {found:true,disabled:button.disabled,counter:counter?.innerText||"",'+
    'x:rect.left+rect.width/2,y:rect.top+rect.height/2,width:rect.width,height:rect.height,'+
    'hit:document.elementFromPoint(rect.left+rect.width/2,rect.top+rect.height/2)?.closest("button")===button};'+
  '})()');
  assert("Toast trigger is present and enabled",initial.found&&initial.disabled===false,initial);
  assert("Initial click count is zero",/Clicks:\s*0/.test(initial.counter),initial.counter);
  assert("Pointer target is the actual Toast trigger",initial.hit===true&&initial.width>0&&initial.height>0,initial);
  if(!initial.hit||initial.disabled) throw new Error("Refusing to click an invalid pointer target.");

  await cdp.send("Input.dispatchMouseEvent",{type:"mouseMoved",x:initial.x,y:initial.y});
  await cdp.send("Input.dispatchMouseEvent",{type:"mousePressed",button:"left",buttons:1,x:initial.x,y:initial.y,clickCount:1});
  await cdp.send("Input.dispatchMouseEvent",{type:"mouseReleased",button:"left",buttons:0,x:initial.x,y:initial.y,clickCount:1});

  const toastExpression='(() => {'+
    'const counter=document.querySelector("[data-testid=containers-probe-click-count]");'+
    'const bodyText=document.body.innerText||"";'+
    'const liveRegions=[...document.querySelectorAll("[role=status],[role=alert],[aria-live]")];'+
    'const titleElements=[...document.querySelectorAll("body *")].filter(node=>node.children.length===0&&(node.textContent||"").includes("Containers host is active"));'+
    'const visibleTitle=titleElements.some(node=>{const rect=node.getBoundingClientRect();const style=getComputedStyle(node);return rect.width>0&&rect.height>0&&style.display!=="none"&&style.visibility!=="hidden";});'+
    'const liveText=liveRegions.map(node=>node.innerText||node.textContent||"").join(" | ");'+
    'return {counter:counter?.innerText||"",title:bodyText.includes("Containers host is active"),'+
    'message:bodyText.includes('+JSON.stringify(expectedMessage)+'),visibleTitle,'+
    'liveText,liveHasTitle:liveRegions.some(node=>(node.innerText||node.textContent||"").includes("Containers host is active"))};'+
  '})()';
  const toast=await waitFor(async()=>{
    const state=await cdp.evaluate(toastExpression);
    const count=Number(state.counter.match(/Clicks:\s*(\d+)/)?.[1]??-1);
    return count===1&&state.title&&state.message&&state.visibleTitle&&state.liveHasTitle?{...state,count}:null;
  },"real click updates component and shows accessible Toast",20000);
  assert("Blazor click callback fires exactly once",toast.count===1,toast.counter);
  assert("Success Toast title and message are visible",toast.visibleTitle&&toast.message,toast);
  assert("Toast is announced through a live region",toast.liveHasTitle,toast.liveText);

  const keyboardTarget=await cdp.evaluate('(() => {'+
    'const button=[...document.querySelectorAll("button")].find(x=>(x.innerText||"").includes("Show a success Toast"));'+
    'window.__containersKeyboardClicks=[];'+
    'button?.addEventListener("click",event=>window.__containersKeyboardClicks.push({trusted:event.isTrusted,detail:event.detail}),{capture:true});'+
    'button?.focus({preventScroll:true});'+
    'return {found:!!button,tag:button?.tagName||null,tabIndex:button?.tabIndex??-1,focused:document.activeElement===button};'+
  '})()');
  assert("Toast trigger is focusable as a native button",keyboardTarget.found&&keyboardTarget.tag==="BUTTON"&&keyboardTarget.tabIndex>=0&&keyboardTarget.focused,keyboardTarget);
  if(!keyboardTarget.focused) throw new Error("Toast trigger did not receive native keyboard focus.");

  await cdp.send("Input.dispatchKeyEvent",{type:"keyDown",key:"Enter",code:"Enter",text:"\r",unmodifiedText:"\r",windowsVirtualKeyCode:13,nativeVirtualKeyCode:13});
  await cdp.send("Input.dispatchKeyEvent",{type:"keyUp",key:"Enter",code:"Enter",windowsVirtualKeyCode:13,nativeVirtualKeyCode:13});
  const enterActivation=await waitFor(async()=>{
    const state=await cdp.evaluate(toastExpression);
    const count=Number(state.counter.match(/Clicks:\s*(\d+)/)?.[1]??-1);
    const clicks=await cdp.evaluate("window.__containersKeyboardClicks||[]");
    return count===2&&clicks.length===1&&clicks[0].trusted===true?{...state,count,clicks}:null;
  },"native Enter key activates Toast trigger",20000);
  assert("Keyboard Enter invokes the Toast callback exactly once",enterActivation.count===2&&enterActivation.clicks.length===1&&enterActivation.clicks[0].trusted===true,enterActivation);

  await cdp.send("Input.dispatchKeyEvent",{type:"keyDown",key:" ",code:"Space",text:" ",unmodifiedText:" ",windowsVirtualKeyCode:32,nativeVirtualKeyCode:32});
  await cdp.send("Input.dispatchKeyEvent",{type:"keyUp",key:" ",code:"Space",windowsVirtualKeyCode:32,nativeVirtualKeyCode:32});
  const spaceActivation=await waitFor(async()=>{
    const state=await cdp.evaluate(toastExpression);
    const count=Number(state.counter.match(/Clicks:\s*(\d+)/)?.[1]??-1);
    const clicks=await cdp.evaluate("window.__containersKeyboardClicks||[]");
    return count===3&&clicks.length===2&&clicks.every(click=>click.trusted===true)?{...state,count,clicks}:null;
  },"native Space key activates Toast trigger",20000);
  assert("Keyboard Space invokes the Toast callback exactly once",spaceActivation.count===3&&spaceActivation.clicks.length===2&&spaceActivation.clicks.every(click=>click.trusted===true),spaceActivation);

  const extendedScreenshots=[];
  const evidenceBase="containers-"+browserName.toLowerCase()+"-"+mode.toLowerCase();

  // Let the 200ms entry animation settle before measuring its final logical edge.
  await new Promise(resolve=>setTimeout(resolve,450));
  const rtlState=await cdp.evaluate('(async () => {'+
    'const html=document.documentElement,body=document.body;'+
    'const stack=[...document.querySelectorAll(".bui-toast-stack")].find(node=>node.querySelector(".bui-toast"));'+
    'const toast=stack?.querySelector(".bui-toast");'+
    'if(!stack||!toast)return {found:false};'+
    'const previous={html:html.getAttribute("dir"),body:body.getAttribute("dir")};'+
    'const snapshot=async direction=>{html.setAttribute("dir",direction);body.setAttribute("dir",direction);'+
    'await Promise.all(toast.getAnimations().map(animation=>animation.finished.catch(()=>undefined)));'+
    'const rect=toast.getBoundingClientRect(),viewport=innerWidth;'+
    'const placement=[...stack.classList].find(name=>/^(top|bottom)-(start|end|center)$/.test(name))||"unknown";'+
    'const animation=getComputedStyle(toast).animationName;'+
    'const expected=placement.endsWith("-end")?(direction==="rtl"?"slide-in-left":"slide-in-right"):'+
      'placement.endsWith("-start")?(direction==="rtl"?"slide-in-right":"slide-in-left"):null;'+
    'const edgeOffset=placement.endsWith("-end")?(direction==="rtl"?rect.left:viewport-rect.right):'+
      'placement.endsWith("-start")?(direction==="rtl"?viewport-rect.right:rect.left):Math.abs((rect.left+rect.right)/2-viewport/2);'+
    'return {direction,placement,edgeOffset,animation,expected,animationPass:expected?animation.includes(expected):!animation.includes("slide-in-"),rect:{left:rect.left,right:rect.right},viewport};};'+
    'return {found:true,previous,ltr:await snapshot("ltr"),rtl:await snapshot("rtl")};'+
  '})()');
  assert("Toast stack mirrors logical placement and slide direction in RTL",rtlState.found&&rtlState.ltr.edgeOffset>=12&&rtlState.ltr.edgeOffset<=36&&rtlState.rtl.edgeOffset>=12&&rtlState.rtl.edgeOffset<=36&&(rtlState.ltr.rect.left+rtlState.ltr.rect.right)/2>rtlState.ltr.viewport/2&&(rtlState.rtl.rect.left+rtlState.rtl.rect.right)/2<rtlState.rtl.viewport/2&&rtlState.ltr.animationPass&&rtlState.rtl.animationPass,rtlState);
  extendedScreenshots.push(await screenshot(evidenceBase+"-rtl"));
  await cdp.evaluate('(()=>{const h='+JSON.stringify(rtlState.previous?.html??null)+',b='+JSON.stringify(rtlState.previous?.body??null)+';'+
    'if(h===null)document.documentElement.removeAttribute("dir");else document.documentElement.setAttribute("dir",h);'+
    'if(b===null)document.body.removeAttribute("dir");else document.body.setAttribute("dir",b);})()');

  await cdp.send("Emulation.setEmulatedMedia",{features:[{name:"prefers-reduced-motion",value:"reduce"}]});
  const reducedMotion=await cdp.evaluate('(()=>{const toast=document.querySelector(".bui-toast");const raw=getComputedStyle(toast).animationDuration.split(",")[0].trim();const value=parseFloat(raw);const milliseconds=raw.endsWith("ms")?value:value*1000;return {matches:matchMedia("(prefers-reduced-motion: reduce)").matches,raw,milliseconds};})()');
  assert("Reduced-motion media query limits Toast animation to at most 1ms",reducedMotion.matches&&reducedMotion.milliseconds<=1.1,reducedMotion);
  extendedScreenshots.push(await screenshot(evidenceBase+"-reduced-motion"));

  await cdp.send("Emulation.setEmulatedMedia",{features:[{name:"forced-colors",value:"active"}]});
  const forcedColors=await cdp.evaluate('(()=>{const toast=document.querySelector(".bui-toast"),content=toast?.querySelector(".content");if(!toast||!content)return {found:false};const toastStyle=getComputedStyle(toast),style=getComputedStyle(content);const opaque=value=>value!=="transparent"&&!/^rgba\\(.+,\\s*0\\)$/.test(value);return {found:true,matches:matchMedia("(forced-colors: active)").matches,shadow:toastStyle.boxShadow,color:style.color,background:style.backgroundColor,border:style.borderColor,opaqueBackground:opaque(style.backgroundColor),opaqueBorder:opaque(style.borderColor)};})()');
  assert("Forced-colors media query applies system-color Toast surface without shadow",forcedColors.found&&forcedColors.matches&&forcedColors.shadow==="none"&&forcedColors.opaqueBackground&&forcedColors.opaqueBorder&&forcedColors.color!=="transparent",forcedColors);
  extendedScreenshots.push(await screenshot(evidenceBase+"-forced-colors"));
  await cdp.send("Emulation.setEmulatedMedia",{features:[]});

  const base="containers-"+browserName.toLowerCase()+"-"+mode.toLowerCase();
  report.screenshots=[...extendedScreenshots];
  report.screenshots.push(await screenshot(base+"-desktop"));
  await cdp.send("Emulation.setDeviceMetricsOverride",{width:320,height:800,deviceScaleFactor:1,mobile:true});
  const mobile=await cdp.evaluate('(()=>({viewport:document.documentElement.clientWidth,'+
    'document:document.documentElement.scrollWidth,body:document.body.scrollWidth,'+
    'toastVisible:(document.body.innerText||"").includes("Containers host is active")}))()');
  assert("320px viewport has no horizontal overflow",mobile.document<=mobile.viewport+1&&mobile.body<=mobile.viewport+1,mobile);
  report.screenshots.push(await screenshot(base+"-320px"));
  await cdp.send("Emulation.clearDeviceMetricsOverride");
  assert("No uncaught browser runtime exceptions",report.exceptions.length===0,report.exceptions);
  report.result=errors.length===0?"pass":"fail";
} catch(error) {
  errors.push(String(error?.stack||error));
  report.result="fail";
} finally {
  report.completedAt=new Date().toISOString();
  report.errors=errors;
  if(host) report.hostLog=host.tail;
  if(browser) report.browserLog=browser.tail;
  cdp?.close();
  try {
    report.cleanup=cleanupOwnedProcesses();
  } catch(error) {
    report.cleanup={supported:process.platform==="win32",error:String(error?.stack||error).slice(-2200)};
    errors.push("Owned test process cleanup failed: "+String(error?.message||error));
    report.result="fail";
  }
  report.errors=errors;
  const filename="containers-"+browserName.toLowerCase()+"-"+mode.toLowerCase()+".json";
  const evidencePath=join(evidenceDir,filename);
  writeFileSync(evidencePath,JSON.stringify(report,null,2)+"\n");
  try { rmSync(work,{recursive:true,force:true}); } catch {}
  console.log(JSON.stringify({issue:report.issue,browser:browserName,renderMode:mode,result:report.result,
    checks:report.checks,errors:report.errors,evidence:evidencePath,screenshots:report.screenshots||[]},null,2));
}
if(report.result!=="pass") process.exitCode=1;
