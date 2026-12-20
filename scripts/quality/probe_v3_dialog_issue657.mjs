import { spawn } from "node:child_process";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { setTimeout as sleep } from "node:timers/promises";

const base=(process.argv[2]||"http://127.0.0.1:5188").replace(/\/$/,"");
const browserPath=process.argv[3]||process.env.CHROME_PATH||"C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const browserName=process.argv[4]||"Chrome";
const evidence=resolve(process.argv[5]||"docs/v3/quality/evidence/issue-657/browser-local");
const route=process.env.BLUENT_DIALOG_ROUTE||"";
const renderMode=process.env.BLUENT_DIALOG_RENDER_MODE||"Blazor WebAssembly Debug";
const profile=await mkdtemp(join(tmpdir(),"bluent-v3-657-"));
await mkdir(evidence,{recursive:true});
let browser,ws,sequence=0,stdout="",stderr="";
const pending=new Map(),checks=[],runtimeErrors=[];
const check=(name,pass,detail=null)=>{checks.push({name,pass:!!pass,detail});console.log((pass?"PASS ":"FAIL ")+name);};
const send=(method,params={})=>new Promise((resolvePromise,reject)=>{
  const id=++sequence,timer=setTimeout(()=>{pending.delete(id);reject(Error("CDP timeout "+method));},15000);
  pending.set(id,{resolve:value=>{clearTimeout(timer);resolvePromise(value);},reject:error=>{clearTimeout(timer);reject(error);}});
  if(!ws||ws.readyState!==WebSocket.OPEN){clearTimeout(timer);pending.delete(id);reject(Error("CDP WebSocket unavailable"));return;}
  ws.send(JSON.stringify({id,method,params}));
});
const js=async expression=>{const r=await send("Runtime.evaluate",{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(JSON.stringify(r.exceptionDetails));return r.result?.value;};
const poll=async(fn,label,max=120)=>{let last;for(let i=0;i<max;i++){try{const v=await fn();if(v)return v;}catch(e){last=e;}await sleep(250);}throw Error("Timed out: "+label+"; "+(last?.message||"condition false"));};
const clickAt=async(x,y)=>{await send("Input.dispatchMouseEvent",{type:"mouseMoved",x,y,button:"none",buttons:0});await send("Input.dispatchMouseEvent",{type:"mousePressed",x,y,button:"left",buttons:1,clickCount:1});await send("Input.dispatchMouseEvent",{type:"mouseReleased",x,y,button:"left",buttons:0,clickCount:1});};
const buttonPoint=async(label)=>poll(()=>js("(()=>{const b=[...document.querySelectorAll('button')].find(x=>x.textContent.trim()==="+JSON.stringify(label)+");if(!b)return null;b.scrollIntoView({block:'center',behavior:'instant'});const r=b.getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2}})()"),"button: "+label);
const clickButton=async(label)=>{const p=await buttonPoint(label);await clickAt(p.x,p.y);};
const overlayPoint=async()=>js("(()=>{const o=document.querySelector('.dialog-wrapper .bui-overlay'),d=document.querySelector('.dialog-wrapper .bui-dialog');if(!o||!d)return null;const a=o.getBoundingClientRect(),b=d.getBoundingClientRect();const candidates=[[a.left+12,a.top+12],[a.right-12,a.top+12],[a.left+12,a.bottom-12],[a.right-12,a.bottom-12],[a.left+a.width/2,a.top+12]];for(const [x,y] of candidates){if(x<a.left||x>a.right||y<a.top||y>a.bottom)continue;if(x>=b.left&&x<=b.right&&y>=b.top&&y<=b.bottom)continue;if(document.elementFromPoint(x,y)===o)return{x,y,overlayClass:o.className,dialog:{left:b.left,top:b.top,right:b.right,bottom:b.bottom}};}return null})()");
const dialogCount=()=>js("document.querySelectorAll('.dialog-wrapper .bui-dialog').length");
const surfacePoint=()=>js("(()=>{const d=document.querySelector('.dialog-wrapper .bui-dialog');if(!d)return null;const r=d.getBoundingClientRect();return{x:r.left+r.width/2,y:r.top+r.height/2}})()");
const closeDialog=async()=>{const p=await js("(()=>{const d=document.querySelector('.dialog-wrapper .bui-dialog');const b=d?.querySelector('.dialog-content > .header button[aria-label]')||d?.querySelector('button[aria-label]');if(!b)return null;b.scrollIntoView({block:'center',behavior:'instant'});const r=b.getBoundingClientRect();return{x:r.left+r.width/2,y:r.top+r.height/2}})()");if(!p)throw Error("Explicit Dialog close button not found");await clickAt(p.x,p.y);await poll(async()=>await dialogCount()===0,"explicit Dialog close");};
const screenshot=async(name)=>{const result=await send("Page.captureScreenshot",{format:"png",captureBeyondViewport:false,fromSurface:true});const path=join(evidence,name);await writeFile(path,Buffer.from(result.data,"base64"));return path;};

try{
  browser=spawn(browserPath,["--headless=new","--no-sandbox","--disable-gpu","--disable-extensions","--no-first-run","--no-default-browser-check","--remote-debugging-port=0","--remote-allow-origins=*","--user-data-dir="+profile,"about:blank"],{stdio:["ignore","pipe","pipe"],windowsHide:true});
  browser.stdout?.on("data",v=>stdout=(stdout+v.toString()).slice(-4000));
  browser.stderr?.on("data",v=>stderr=(stderr+v.toString()).slice(-4000));
  const port=await poll(async()=>{try{return(await readFile(join(profile,"DevToolsActivePort"),"utf8")).trim().split(/\r?\n/)[0];}catch{if(browser.exitCode!==null||browser.signalCode!==null)throw Error("Browser exited "+browser.exitCode+" "+browser.signalCode+" "+stderr);return null;}},"Chrome DevTools port",240);
  const pages=await(await fetch("http://127.0.0.1:"+port+"/json/list")).json();
  const target=pages.find(p=>p.type==="page"&&p.webSocketDebuggerUrl);if(!target)throw Error("CDP page not found");
  ws=new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((ok,no)=>{const t=setTimeout(()=>no(Error("CDP open timeout")),15000);ws.addEventListener("open",()=>{clearTimeout(t);ok();},{once:true});ws.addEventListener("error",e=>{clearTimeout(t);no(e);},{once:true});});
  ws.addEventListener("message",e=>{const m=JSON.parse(String(e.data));if(m.id&&pending.has(m.id)){const p=pending.get(m.id);pending.delete(m.id);m.error?p.reject(Error(JSON.stringify(m.error))):p.resolve(m.result||{});}if(m.method==="Runtime.exceptionThrown")runtimeErrors.push(m.params?.exceptionDetails?.text||"runtime exception");});
  await send("Page.enable");await send("Runtime.enable");await send("Network.enable");
  await send("Emulation.setDeviceMetricsOverride",{width:1440,height:1000,deviceScaleFactor:1,mobile:false});
  await send("Page.navigate",{url:base+(route||"/components/dialogs")});
  if(route)await poll(()=>js("document.querySelector('[data-testid=\"dialog-server-ready\"]')?.getAttribute('data-ready')==='true'"),"InteractiveServer circuit readiness",180);
  await poll(()=>js("[...document.querySelectorAll('button')].some(b=>b.textContent.trim()==='Close when overlay is clicked (default)')"),"Issue #657 demo hydration",180);
  check("shared Dialog demo is hydrated",true,{browser:browserName,renderMode,url:base+(route||"/components/dialogs")});

  await clickButton("Close when overlay is clicked (default)");
  await poll(async()=>await dialogCount()===1,"default Dialog opens");
  let point=await poll(()=>overlayPoint(),"uncovered modal overlay hit target");
  check("default modal exposes an independently hit-testable sibling Overlay",!!point,point);
  if(!point)throw Error("No uncovered backdrop point");
  const enabledShot=await screenshot(browserName.toLowerCase()+"-"+(route?"server":"wasm")+"-default-overlay-open.png");
  await clickAt(point.x,point.y);
  await poll(async()=>await dialogCount()===0,"default overlay click dismisses Dialog");
  check("default true closes the Dialog on a real overlay pointer click",true);

  await clickButton("Keep open when overlay is clicked");
  await poll(async()=>await dialogCount()===1,"opt-out Dialog opens");
  point=await poll(()=>overlayPoint(),"opt-out overlay hit target");
  check("opt-out overlay remains a real pointer target",!!point,point);
  if(!point)throw Error("No uncovered opt-out backdrop point");
  await clickAt(point.x,point.y);
  await sleep(250);
  check("false ignores real backdrop pointer clicks",await dialogCount()===1,{dialogCount:await dialogCount()});
  const disabledShot=await screenshot(browserName.toLowerCase()+"-"+(route?"server":"wasm")+"-overlay-dismissal-disabled.png");

  const inside=await surfacePoint();if(!inside)throw Error("Dialog surface point not found");
  await clickAt(inside.x,inside.y);
  await sleep(200);
  check("clicking inside Dialog surface does not trigger overlay dismissal",await dialogCount()===1,{dialogCount:await dialogCount()});
  // The disabled demo uses a standard title and keeps the configured close button visible.
  const close=await js("(()=>{const d=document.querySelector('.dialog-wrapper .bui-dialog');const b=d?.querySelector('.dialog-content > .header button[aria-label]')||d?.querySelector('button[aria-label]');if(!b)return null;b.scrollIntoView({block:'center',behavior:'instant'});const r=b.getBoundingClientRect();return{x:r.left+r.width/2,y:r.top+r.height/2}})()");
  if(!close)throw Error("Explicit Dialog close button not found");
  await clickAt(close.x,close.y);
  await poll(async()=>await dialogCount()===0,"explicit Dialog close");
  check("explicit close button remains available when backdrop dismissal is disabled",true);

  const version=await send("Browser.getVersion");
  const report={issue:657,browser:browserName,product:version.product||null,renderMode,sourceSha:process.env.BLUENT_DIALOG_SOURCE_SHA||null,route:route||"/components/dialogs",testedAt:new Date().toISOString(),passed:checks.filter(c=>c.pass).length,total:checks.length,checks,screenshots:[enabledShot,disabledShot],runtimeErrors,browserStdout:stdout.slice(-1000),browserStderr:stderr.slice(-1000)};
  await writeFile(join(evidence,browserName.toLowerCase()+"-"+(route?"server":"wasm")+"-issue657-report.json"),JSON.stringify(report,null,2)+"\n");
  console.log(JSON.stringify(report,null,2));
  if(checks.some(c=>!c.pass)||runtimeErrors.length)process.exitCode=1;
}catch(error){console.error(error?.stack||String(error));process.exitCode=1;}
finally{try{ws?.close()}catch{}try{browser?.kill("SIGTERM")}catch{}await sleep(350);try{await rm(profile,{recursive:true,force:true,maxRetries:5,retryDelay:250})}catch{}}
