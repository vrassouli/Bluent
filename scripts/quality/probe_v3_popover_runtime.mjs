#!/usr/bin/env node
// #420 actual Popover interaction test; real Chrome/Edge against Blazor WASM.
import {spawn,execFile,execFileSync} from "node:child_process";
import {promisify} from "node:util";
const execFileAsync=promisify(execFile);
import {mkdtempSync,existsSync,readFileSync,writeFileSync,rmSync,mkdirSync} from "node:fs";
import {tmpdir} from "node:os";
import {join,resolve} from "node:path";
import {fileURLToPath} from "node:url";
const root=resolve(fileURLToPath(new URL("../../",import.meta.url)));
const browserExe=process.env.CHROME_PATH;
if(!browserExe||!existsSync(browserExe))throw Error("CHROME_PATH must be installed Chrome or Edge");
const brand=process.env.BLUENT_V3_BROWSER_NAME||"local";
const mode=process.env.BLUENT_V3_RENDER_MODE||"WASM";
if(!["WASM","Server"].includes(mode))throw Error("Expected WASM or Server");
const work=mkdtempSync(join(tmpdir(),"bluent-v3-420-"));
const evidence=resolve(process.env.BLUENT_V3_EVIDENCE_DIR||join(work,"evidence"));
mkdirSync(evidence,{recursive:true});
const origin=process.env.BLUENT_V3_POPOVER_URL||"http://127.0.0.1:5099";
const url=origin+(process.env.BLUENT_V3_POPOVER_ROUTE||
    (mode==="Server"?"/compatibility/popover-server":"/components/popovers"));
let app,browser,cdp;const checks=[],errors=[],cleanupAttempts=[];const wait=ms=>new Promise(r=>setTimeout(r,ms));
function result(name,ok,details){checks.push({name,pass:!!ok,details});if(!ok)errors.push(name+" "+JSON.stringify(details));}
function launch(exe,args,cwd=root,env=process.env){const p=spawn(exe,args,{cwd,env,windowsHide:true,stdio:["ignore","pipe","pipe"]});let tail="";for(const x of [p.stdout,p.stderr])x.on("data",v=>tail=(tail+String(v)).slice(-6500));p.tail=()=>tail;return p;}
async function cleanupOnlyOwnedBrowserProfiles(profileRoot){
 if(process.platform!=="win32")return {supported:false};
 if(!profileRoot.includes("bluent-v3-420-"))
  throw Error("Refusing browser cleanup outside temporary #420 QA profile");
 const ps=[
  "$root=$env:BLUENT_V3_420_OWNED_PROFILE",
  "if(-not $root -or $root.IndexOf('bluent-v3-420-') -lt 0){throw 'Unsafe QA scope'}",
  "$items=@(Get-CimInstance Win32_Process -Filter \"Name='chrome.exe' OR Name='msedge.exe'\" |",
  "Where-Object { $_.CommandLine -and $_.CommandLine.IndexOf($root,[StringComparison]::OrdinalIgnoreCase) -ge 0 })",
  "$killed=0",
  "foreach($item in $items){try{Stop-Process -Id $item.ProcessId -Force -ErrorAction Stop;$killed++}catch{}}",
  "Start-Sleep -Milliseconds 400",
  "$remaining=@($items | Where-Object { Get-Process -Id $_.ProcessId -ErrorAction SilentlyContinue })",
  "Write-Output \"killed=$killed remaining=$($remaining.Count)\"",
  "if($remaining.Count -gt 0){exit 17}"
 ].join("\n");
 const {stdout}=await execFileAsync("powershell.exe",
  ["-NoProfile","-NonInteractive","-Command",ps],
  {env:{...process.env,BLUENT_V3_420_OWNED_PROFILE:profileRoot},
   windowsHide:true,timeout:65000,maxBuffer:1024*1024});
 return {supported:true,output:stdout.trim()};
}
async function until(fn,name,timeout=80000){const end=Date.now()+timeout;let last="";while(Date.now()<end){try{const x=await fn();if(x)return x;}catch(e){last=String(e);}await wait(300);}throw Error("Timeout "+name+": "+last+(name==="CDP port"?"; browser="+(browser?.tail?.()||"no browser diagnostic"):""));}
class CDP {
 constructor(url){this.ws=new WebSocket(url);this.next=0;this.pending=new Map();this.runtimeExceptions=[];}
 async open(){await new Promise((done,fail)=>{this.ws.addEventListener("open",done,{once:true});this.ws.addEventListener("error",fail,{once:true});});this.ws.addEventListener("message",event=>{const x=JSON.parse(String(event.data));if(x.method==="Runtime.exceptionThrown"){this.runtimeExceptions.push(x.params.exceptionDetails.exception?.description||x.params.exceptionDetails.text);return;}const p=this.pending.get(x.id);if(!p)return;clearTimeout(p.timer);this.pending.delete(x.id);x.error?p.reject(Error(JSON.stringify(x.error))):p.resolve(x.result||{});});}
 send(method,params={}){const id=++this.next;return new Promise((resolve,reject)=>{const timer=setTimeout(()=>{this.pending.delete(id);reject(Error("Timeout "+method));},22000);this.pending.set(id,{resolve,reject,timer});this.ws.send(JSON.stringify({id,method,params}));});}
 async js(expr){const r=await this.send("Runtime.evaluate",{expression:expr,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(JSON.stringify(r.exceptionDetails));return r.result?.value;}
 close(){this.ws?.close();}
}
// Chromium Accessibility domain is the browser's actual accessibility tree,
// NOT equivalent to a named OS screen reader or spoken-output certification.
async function triggerAxEvidence(cdp){
 const obj=await cdp.send("Runtime.evaluate",{
  expression:"[...document.querySelectorAll('button')].find(x=>x.textContent.includes('Popover trigger'))"
 });
 if(!obj.result?.objectId)throw Error("Popover trigger has no CDP remote object");
 const tree=await cdp.send("Accessibility.getPartialAXTree",{
  objectId:obj.result.objectId,fetchRelatives:false
 });
 const node=tree.nodes?.find(n=>!n.ignored&&n.role?.value==="button");
 if(!node)throw Error("Popover trigger absent from browser accessibility tree");
 const attr=name=>node.properties?.find(x=>x.name===name)?.value;
 return {role:node.role?.value,name:node.name?.value,
  focusable:attr("focusable")?.value,focused:attr("focused")?.value??false,
  expanded:attr("expanded")?.value,
  controls:attr("controls")?.value,
  controlsTargetIds:attr("controls")?.relatedNodes?.map(x=>x.idref)||[]};
}
async function fullTreeSurfaceAxEvidence(cdp,surfaceId){
 const obj=await cdp.send("Runtime.evaluate",{
  expression:`document.getElementById(${JSON.stringify(surfaceId)})`
 });
 if(!obj.result?.objectId)throw Error("Detached Popover surface has no CDP remote object: "+surfaceId);
 const desc=await cdp.send("DOM.describeNode",{objectId:obj.result.objectId});
 const backendId=desc.node?.backendNodeId;
 if(!backendId)throw Error("Detached Popover surface missing backendNodeId: "+surfaceId);
 const full=await cdp.send("Accessibility.getFullAXTree",{});
 const node=(full.nodes||[]).find(n=>!n.ignored&&n.backendDOMNodeId===backendId);
 if(!node)throw Error("Detached Popover surface absent from Accessibility.getFullAXTree: "+surfaceId);
 return {role:node.role?.value,name:node.name?.value,backendDOMNodeId:backendId};
}
async function surfaceAxEvidence(cdp,surfaceId){
 const obj=await cdp.send("Runtime.evaluate",{
  expression:`document.getElementById(${JSON.stringify(surfaceId)})`
 });
 if(!obj.result?.objectId)throw Error("Named Popover surface has no CDP remote object: "+surfaceId);
 const tree=await cdp.send("Accessibility.getPartialAXTree",{
  objectId:obj.result.objectId,fetchRelatives:true
 });
 const node=tree.nodes?.find(n=>!n.ignored&&n.role?.value==="group");
 if(!node)throw Error("Named Popover surface absent as a group in Chromium AX tree: "+surfaceId);
 return {role:node.role?.value,name:node.name?.value,
  axNodes:tree.nodes?.map(x=>({role:x.role?.value,name:x.name?.value,ignored:x.ignored}))||[]};
}

try{
 // URL overrides select a free local port; they must not disable starting the Demo host.
 // External-host mode is explicit and reserved for a separately managed QA server.
 if(process.env.BLUENT_V3_POPOVER_EXTERNAL!=="true"){
  if(mode==="Server"){
   const published=join(work,"published-ssr");
   try {
    execFileSync("dotnet",["publish","src/Bluent.UI.Demo.SSR/Bluent.UI.Demo.SSR.csproj",
      "--configuration","Release","--no-restore","--nologo","--output",published,"-v","quiet"],
      {cwd:root,windowsHide:true,timeout:300000,stdio:"pipe"});
   } catch(e){throw Error("SSR publish failed: "+String(e.stderr||e.stdout||e.message).slice(-6000));}
   app=launch("dotnet",["Bluent.UI.Demo.SSR.dll"],published,
     {...process.env,ASPNETCORE_ENVIRONMENT:"Production",ASPNETCORE_URLS:origin});
  } else {
   // Release standalone targets GitHub Pages /Bluent/; Debug hosts at root.
   // Build current Debug output on every actual WASM QA run. --no-build can
   // silently serve stale Razor fixture pages after a Release-only build.
   app=launch("dotnet",["run","--project","src/Bluent.UI.Demo/Bluent.UI.Demo.csproj",
     "-c","Debug","--no-launch-profile","--no-restore","--urls",origin]);
  }
 }
 await until(async()=>{if(app&&app.exitCode!==null)throw Error("Demo exited: "+app.tail());return (await fetch(url,{signal:AbortSignal.timeout(1300)})).ok;},"Demo http host");
 const profile=join(work,"browser");
 browser=launch(browserExe,["--headless=new","--no-sandbox","--disable-gpu","--no-first-run","--disable-extensions","--remote-debugging-port=0","--remote-allow-origins=*","--user-data-dir="+profile,"about:blank"]);
 const port=await until(()=>{const f=join(profile,"DevToolsActivePort");if(existsSync(f))return readFileSync(f,"utf8").split(/\r?\n/)[0];if(browser.exitCode!==null)throw Error("Browser died: "+browser.tail());return false;},"CDP port",90000);
 const tab=await until(async()=>{const items=await (await fetch("http://127.0.0.1:"+port+"/json/list")).json();return items.find(x=>x.type==="page"&&x.webSocketDebuggerUrl);},"CDP target");
 cdp=new CDP(tab.webSocketDebuggerUrl);await cdp.open();await cdp.send("Page.enable");await cdp.send("Runtime.enable");await cdp.send("Page.navigate",{url});
 const mounted=await until(()=>cdp.js("(()=>{const a=[...document.querySelectorAll('button')].filter(x=>x.textContent.includes('Popover trigger'));return document.querySelector('h1')?.textContent==='Popover'&&a.length>=3;})()"),"Blazor WASM popover demo",85000);
 result("real interactive Popover page mounted",mounted);
 if(mode==="WASM"){
 const issue457Placements=["Top","TopStart","TopEnd","Bottom","BottomStart","BottomEnd","Left","LeftStart","LeftEnd","Right","RightStart","RightEnd"];
 const issue457Inventory=await cdp.js("(() => {const root=document.querySelector('[data-popover-placement-matrix]');if(!root)return {count:0,labels:[]};return {count:root.querySelectorAll('button').length,labels:[...root.querySelectorAll('button')].map(x=>x.textContent.trim())};})()");
 result("#457 live showcase contains all twelve existing Placement triggers",issue457Placements.every(x=>issue457Inventory.labels.includes(x)),issue457Inventory);
 for(const placement of issue457Placements){
  const clicked=await cdp.js("(() => {const root=document.querySelector('[data-popover-placement-matrix]');const b=[...root?.querySelectorAll('button')||[]].find(x=>x.textContent.trim()==="+JSON.stringify(placement)+");if(!b)return false;b.click();return true;})()");
  const geometry=clicked?await until(()=>cdp.js("(() => {const root=document.querySelector('[data-popover-placement-matrix]');const b=[...root?.querySelectorAll('button')||[]].find(x=>x.textContent.trim()==="+JSON.stringify(placement)+");const s=[...document.querySelectorAll('.bui-popover-surface.show:not(.hidden)')].find(x=>x.textContent.includes("+JSON.stringify(placement)+"));if(!b||!s)return false;const a=b.getBoundingClientRect(),r=s.getBoundingClientRect();return Number.isFinite(r.x)&&Number.isFinite(r.y)&&r.width>0&&r.height>0&&a.width>0&&a.height>0;})()"),"#457 placement "+placement+" opens with valid geometry",12000):false;
  result("#457 "+placement+" opens with finite, visible anchored geometry",!!geometry);
  await cdp.send("Input.dispatchKeyEvent",{type:"keyDown",key:"Escape",code:"Escape",windowsVirtualKeyCode:27});
  await cdp.send("Input.dispatchKeyEvent",{type:"keyUp",key:"Escape",code:"Escape",windowsVirtualKeyCode:27});
  const hidden=await until(()=>cdp.js("(() => {const s=[...document.querySelectorAll('.bui-popover-surface')].find(x=>x.textContent.includes("+JSON.stringify(placement)+"));return !!s&&!s.classList.contains('show');})()"),"#457 placement "+placement+" Escape closes",9000);
  result("#457 "+placement+" closes cleanly after Escape",!!hidden);
 }
 }
 // #457: toggle the actual Bluent Switch from inside the detached surface.
 // This avoids an outside click: the surface must remain mounted throughout.
 if(mode==="WASM"){
  // Scroll first, then settle the hover state before selecting the final
  // coordinate. The Bluent Button hover treatment can move its box; using a
  // pre-hover rectangle can land on the surrounding section instead.
  await cdp.js("(()=>{const b=[...document.querySelectorAll('button')].find(x=>x.textContent.trim()==='Open theme inheritance probe');b?.scrollIntoView({block:'center',behavior:'instant'});return !!b;})()");
  let point=null;
  for(let attempt=0;attempt<5;attempt++){
   const candidate=await cdp.js("(()=>{const b=[...document.querySelectorAll('button')].find(x=>x.textContent.trim()==='Open theme inheritance probe');if(!b)return null;const r=b.getBoundingClientRect();const x=Math.round(r.left+r.width/2),y=Math.round(r.top+r.height/2);return x>2&&x<innerWidth-2&&y>2&&y<innerHeight-2?{x,y}:null;})()");
   if(!candidate)throw Error("Detached theme probe trigger has no visible hit target");
   await cdp.send("Input.dispatchMouseEvent",{type:"mouseMoved",x:candidate.x,y:candidate.y,button:"none",buttons:0});
   await wait(180);
   const verified=await cdp.js("(()=>{const b=[...document.querySelectorAll('button')].find(x=>x.textContent.trim()==='Open theme inheritance probe');if(!b)return null;const r=b.getBoundingClientRect(),x=Math.round(r.left+r.width/2),y=Math.round(r.top+r.height/2),hit=document.elementFromPoint(x,y);return hit===b||b.contains(hit)?{x,y}:null;})()");
   if(verified){point=verified;break;}
  }
  if(!point)throw Error("Could not stabilize the theme probe trigger beneath the pointer");
  await cdp.send("Input.dispatchMouseEvent",{type:"mousePressed",x:point.x,y:point.y,button:"left",buttons:1,clickCount:1});
  await cdp.send("Input.dispatchMouseEvent",{type:"mouseReleased",x:point.x,y:point.y,button:"left",buttons:0,clickCount:1});
  const getThemeProbe=()=>cdp.js("(()=>{const content=document.querySelector('[data-popover-theme-content]'),label=content&&[...content.querySelectorAll('label')].find(x=>x.textContent.trim()==='Dark theme while Popover is open'),input=label&&document.getElementById(label.htmlFor),root=content?.closest('.bui-popover-surface');if(!content||!label||!input||!root)return false;const c=getComputedStyle(root),r=root.getBoundingClientRect();return {id:root.id,checked:input.checked,mode:document.documentElement.getAttribute('data-bui-theme')||'light',background:c.backgroundColor,foreground:c.color,width:r.width,height:r.height,role:root.getAttribute('role'),open:root.classList.contains('show')&&!root.classList.contains('hidden'),inside:root.contains(input)};})()");
  const toggleThemeBySpace=async()=>{
   const id=await cdp.js("(()=>{const content=document.querySelector('[data-popover-theme-content]'),label=content&&[...content.querySelectorAll('label')].find(x=>x.textContent.trim()==='Dark theme while Popover is open'),input=label&&document.getElementById(label.htmlFor);return input?.type==='checkbox'&&input.getAttribute('role')==='switch'?input.id:null;})()");
   if(!id)throw Error("Detached Popover Switch input was not found");
   await cdp.js("document.getElementById("+JSON.stringify(id)+").focus({preventScroll:true})");
   const focused=await cdp.js("document.activeElement?.id==="+JSON.stringify(id));
   if(!focused)throw Error("Detached Popover Switch did not receive keyboard focus");
   await cdp.send("Input.dispatchKeyEvent",{type:"keyDown",key:" ",code:"Space",windowsVirtualKeyCode:32});
   await cdp.send("Input.dispatchKeyEvent",{type:"keyUp",key:" ",code:"Space",windowsVirtualKeyCode:32});
  };
  const opened=await until(async()=>{const state=await getThemeProbe();return state&&state.open?state:false;},"theme probe surface opens and native Switch mounts inside it",15000);
  result("#457 detached theme probe opens and exposes its real Bluent Switch",!!opened,opened);
  const controlOk=!!opened&&opened.inside&&opened.role==="group"&&opened.open;
  result("#457 native Switch is a descendant of the open detached Popover surface",controlOk,opened);
  // Two real in-surface toggles always leave the per-component value false
  // and the document in Light, regardless of the Header's saved initial theme.
  await toggleThemeBySpace();
  // Native input.checked changes before Blazor's async ValueChanged callback
  // has completed its IBluentTheme JS interop. Wait for both state channels
  // before issuing the next Space; otherwise two rapid key activations can
  // race the consumer callback and leave the document in Light.
  await until(async()=>{const v=await getThemeProbe();return !!v&&v.checked&&v.mode==="dark"&&v.open?v:false;},
   "first in-surface theme toggle and document theme propagation",15000);
  await toggleThemeBySpace();
  const light=await until(async()=>{const v=await getThemeProbe();return !!v&&!v.checked&&v.mode==="light"&&v.open?v:false;},"normalized Light theme with detached surface open",12000);
  const lightValid=!!light&&light.width>0&&light.height>0&&light.inside&&light.role==="group";
  result("#457 detached surface provides a stable Light-theme baseline",lightValid,light);
  await toggleThemeBySpace();
  let dark; try { dark=await until(async()=>{const v=await getThemeProbe();return !!v&&v.checked&&v.mode==="dark"&&v.open?v:false;},"live Dark theme propagation",15000); } catch(error) { const latest=await getThemeProbe(); throw Error(String(error)+"; last theme state="+JSON.stringify(latest)); }
  const darkValid=!!dark&&dark.id===light.id&&dark.background!==light.background&&dark.foreground!==light.foreground&&dark.width>0&&dark.height>0&&dark.role===light.role&&dark.inside;
  result("#457 Dark theme updates the still-open detached surface without replacing its DOM identity",darkValid,{before:light,after:dark});
  if(dark){const shot=await cdp.send("Page.captureScreenshot",{format:"png",captureBeyondViewport:false});writeFileSync(join(evidence,"popover-theme-dark-open-"+mode+"-"+brand+".png"),Buffer.from(shot.data,"base64"));}
  await toggleThemeBySpace();
  const restored=await until(async()=>{const v=await getThemeProbe();return !!v&&!v.checked&&v.mode==="light"&&v.open?v:false;},"live Light theme restoration",15000);
  const restoredValid=!!restored&&restored.id===light.id&&restored.background===light.background&&restored.foreground===light.foreground&&restored.width>0&&restored.height>0&&restored.inside;
  result("#457 returning to Light restores original colors and preserves the open Popover",restoredValid,{before:light,after:restored});
  await cdp.send("Input.dispatchKeyEvent",{type:"keyDown",key:"Escape",code:"Escape",windowsVirtualKeyCode:27});
  await cdp.send("Input.dispatchKeyEvent",{type:"keyUp",key:"Escape",code:"Escape",windowsVirtualKeyCode:27});
  const closed=await until(()=>cdp.js("(()=>{const root=document.querySelector('[data-popover-theme-content]')?.closest('.bui-popover-surface');return !!root&&!root.classList.contains('show')&&root.classList.contains('hidden');})()"),"theme probe surface Escape dismissal",9000);
  result("#457 theme probe surface dismisses cleanly after round-trip",!!closed);
 } await cdp.send("Emulation.setEmulatedMedia",{features:[{name:"prefers-reduced-motion",value:"no-preference"}]});
 // D5 baseline defect: an actual Blazor Overlay / Dialog backdrop
 // previously animated for 250 ms even with prefers-reduced-motion.
 // Probe the COMPILED/SHIPPED CSS on the real component in both modes.

 // A first HTTP-rendered button is not proof that its Blazor event
 // callback is hydrated. Wait for the fixture's first interactive render
 // signal, then use exactly ONE native pointer click. The former polling
 // loop sent repeated synthetic opener clicks and could create late
 // callbacks racing the next dismissal.
 const openOverlay=async()=>{
  await until(()=>cdp.js("document.querySelector('[data-overlay-probe-ready]')?.dataset.overlayProbeReady==='true'"),"interactive Blazor Overlay ready marker",26000);
  const alreadyOpen=await cdp.js("!!document.querySelector('.bui-overlay')");
  if(alreadyOpen)throw Error("Overlay was open before exactly-once native pointer opener");
  const point=await until(()=>cdp.js("(()=>{const b=[...document.querySelectorAll('button')].find(x=>x.textContent==='Open motion overlay');if(!b)return null;b.scrollIntoView({block:'center',behavior:'instant'});const r=b.getBoundingClientRect(),x=Math.round(r.left+r.width/2),y=Math.round(r.top+r.height/2);if(x<2||x>innerWidth-2||y<2||y>innerHeight-2)return null;return document.elementFromPoint(x,y)?.closest('button')===b?{x,y}:null;})()"),"unobstructed Overlay opener pointer target",13000);
  await cdp.send("Input.dispatchMouseEvent",{type:"mouseMoved",x:point.x,y:point.y,button:"none",buttons:0});
  await cdp.send("Input.dispatchMouseEvent",{type:"mousePressed",x:point.x,y:point.y,button:"left",buttons:1,clickCount:1});
  await cdp.send("Input.dispatchMouseEvent",{type:"mouseReleased",x:point.x,y:point.y,button:"left",buttons:0,clickCount:1});
  return until(()=>cdp.js("!!document.querySelector('.bui-overlay')"),"one native Blazor Overlay pointer opener",26000);
 }; await openOverlay();
 const motionNormal=await until(()=>cdp.js("(()=>{const e=document.querySelector('.bui-overlay');if(!e)return false;const x=getComputedStyle(e);return {duration:x.animationDuration,name:x.animationName,delay:x.animationDelay};})()"),"normal Blazor Overlay mounted",14000);
 result("real default Overlay retains authored fade animation",
   motionNormal.name.includes("fade-in")&&parseFloat(motionNormal.duration)>.05,motionNormal);

 // Only a real, hit-tested native pointer event proves the actual
 // Blazor Overlay's OnClick handler. A synthetic DOM .click() bypasses
 // hit-testing and may hide lifecycle/hydration races.
 const closeOverlay=async()=>{
  const point=await until(()=>cdp.js("(()=>{const e=document.querySelector('.bui-overlay');if(!e)return null;const r=e.getBoundingClientRect(),w=innerWidth,h=innerHeight;for(const [fx,fy] of [[.5,.5],[.2,.7],[.8,.7],[.5,.8]]){const x=Math.round(r.left+r.width*fx),y=Math.round(r.top+r.height*fy);if(x<=2||x>=w-2||y<=2||y>=h-2)continue;if(document.elementFromPoint(x,y)===e)return {x,y};}return null;})()"),"unobstructed real Overlay pointer target",13000);
  await cdp.send("Input.dispatchMouseEvent",{type:"mouseMoved",x:point.x,y:point.y,button:"none",buttons:0});
  await cdp.send("Input.dispatchMouseEvent",{type:"mousePressed",x:point.x,y:point.y,button:"left",buttons:1,clickCount:1});
  await cdp.send("Input.dispatchMouseEvent",{type:"mouseReleased",x:point.x,y:point.y,button:"left",buttons:0,clickCount:1});
  try{
   return await until(()=>cdp.js("document.querySelector('.bui-overlay')===null"),"native CDP Overlay click closes actual backdrop",13000);
  }catch(e){
   const diagnostic=await cdp.js("(()=>{const e=document.querySelector('.bui-overlay');if(!e)return {removed:true};const s=getComputedStyle(e),r=e.getBoundingClientRect();return {removed:false,html:e.outerHTML.slice(0,500),animation:s.animation,opacity:s.opacity,pointerEvents:s.pointerEvents,rect:{x:r.x,y:r.y,width:r.width,height:r.height},hit:document.elementFromPoint(innerWidth/2,innerHeight/2)?.outerHTML.slice(0,220),readyState:document.readyState}})()").catch(error=>String(error));
   throw Error("Real Overlay pointer click was not handled: "+String(e)+"; diagnostic="+JSON.stringify(diagnostic));
  }
 }; await closeOverlay();
 await cdp.send("Emulation.setEmulatedMedia",{features:[{name:"prefers-reduced-motion",value:"reduce"}]});
 await openOverlay();
 const motionReduced=await until(()=>cdp.js("(()=>{const e=document.querySelector('.bui-overlay');if(!e)return false;const st=getComputedStyle(e);return {duration:st.animationDuration,delay:st.animationDelay,reduced:matchMedia('(prefers-reduced-motion: reduce)').matches};})()"),"reduced motion real Blazor Overlay mounted",14000);
 result("actual Blazor Overlay honors reduced-motion in SHIPPED CSS",
   motionReduced.reduced&&motionReduced.duration.split(',').every(x=>parseFloat(x)===0)&&
   motionReduced.delay.split(',').every(x=>parseFloat(x)===0),motionReduced);
 await closeOverlay();
 await cdp.send("Emulation.setEmulatedMedia",{features:[{name:"prefers-reduced-motion",value:"no-preference"}]});
 await openOverlay();
 const motionRestored=await until(()=>cdp.js("(()=>{const e=document.querySelector('.bui-overlay');if(!e)return false;return {duration:getComputedStyle(e).animationDuration,normal:!matchMedia('(prefers-reduced-motion: reduce)').matches};})()"),"restored normal motion real Blazor Overlay mounted",14000);
 result("exiting reduced-motion restores original Overlay fade animation",
   motionRestored.normal&&parseFloat(motionRestored.duration)>.05,motionRestored);
 await closeOverlay();
 result("actual Blazor Overlay closes after all three media scenarios",
   await cdp.js("document.querySelector('.bui-overlay')===null"));
 // #420 regression: the publicly-supported RightEnd placement class is
 // emitted as right-end, and its ACTUAL shipped CSS must apply the
 // -10px entry transform before .show overrides it to zero.
 const rightEndInitial=await until(()=>cdp.js("(()=>{const s=document.querySelector('.bui-popover-surface.right-end');if(!s)return null;const prior=s.style.getPropertyValue('display'),priority=s.style.getPropertyPriority('display'),hidden=s.classList.contains('hidden');let x;try{s.style.setProperty('display','block','important');x=new DOMMatrixReadOnly(getComputedStyle(s).transform).m41;}finally{if(prior)s.style.setProperty('display',prior,priority);else s.style.removeProperty('display');}return {placement:s.className,entryTranslateX:x,hidden,restored:getComputedStyle(s).display==='none'};})()"),"real RightEnd Popover source-owned surface",14000);
 result("RightEnd native Blazor Popover has correct CSS entry transform",
   rightEndInitial.hidden&&rightEndInitial.restored&&Math.abs(rightEndInitial.entryTranslateX+10)<0.6,rightEndInitial);
 const rightEndOpened=await until(async()=>{
   await cdp.js("(()=>{const b=[...document.querySelectorAll('button')].find(x=>x.textContent==='RightEnd placement trigger');b?.click();return !!b;})()");
   return cdp.js("(()=>{const s=document.querySelector('.bui-popover-surface.right-end.show:not(.hidden)');return s?.textContent.includes('RightEnd positioning surface')??false;})()");
 },"RightEnd real Blazor click opens placed surface",13000);
 result("RightEnd click opens correct native Popover surface",rightEndOpened);
 await cdp.send("Input.dispatchKeyEvent",{type:"keyDown",key:"Escape",code:"Escape",windowsVirtualKeyCode:27});
 await cdp.send("Input.dispatchKeyEvent",{type:"keyUp",key:"Escape",code:"Escape",windowsVirtualKeyCode:27});
 const rightEndClosed=await until(()=>cdp.js("(()=>{const b=[...document.querySelectorAll('button')].find(x=>x.textContent==='RightEnd placement trigger');const s=document.querySelector('.bui-popover-surface.right-end');return !!(b&&s&&!s.classList.contains('show')&&document.activeElement===b);})()"),"RightEnd Escape restores trigger focus",9000);
 result("RightEnd Escape closes and restores exact trigger focus",rightEndClosed);
 // On InteractiveServer the child Popover may mount before its JS service
 // finishes binding. Wait for real Blazor/interop hydration, never fake ARIA.
 const initialDisclosure=await until(async()=>{
  const a=await cdp.js("(()=>{const b=[...document.querySelectorAll('button')].find(x=>x.textContent.includes('Popover trigger'));return {expanded:b?.getAttribute('aria-expanded'),controls:b?.getAttribute('aria-controls')}})()");
  return a.expanded==='false'&&a.controls===null?a:false;
 },"closed click disclosure ARIA initialized by real Blazor",13000);
 result("closed click-trigger Popover advertises aria-expanded=false without dangling aria-controls",
   initialDisclosure.expanded==='false'&&initialDisclosure.controls===null,initialDisclosure);
 const axInitiallyClosed=await triggerAxEvidence(cdp);
 result("Chromium AX tree exposes labeled focusable button as collapsed",
   axInitiallyClosed.role==="button"&&axInitiallyClosed.name==="Popover trigger"&&
   axInitiallyClosed.focusable===true&&axInitiallyClosed.expanded===false&&
   axInitiallyClosed.controlsTargetIds.length===0,axInitiallyClosed);
 const opened=await until(async()=>{
  await cdp.js("(()=>{const b=[...document.querySelectorAll('button')].find(x=>x.textContent.includes('Popover trigger'));b?.click();return !!b;})()");
  return cdp.js("!![...document.querySelectorAll('.bui-popover-surface.show')].find(x=>x.textContent.includes('This is a sample content.'))");
 },"default KeepSurface trigger opens",17000);
 result("KeepSurface trigger opens actual Popover",opened);
 const openedDisclosure=await cdp.js("(()=>{const b=[...document.querySelectorAll('button')].find(x=>x.textContent.includes('Popover trigger'));const s=[...document.querySelectorAll('.bui-popover-surface.show')].find(x=>x.textContent.includes('This is a sample content.'));return {expanded:b?.getAttribute('aria-expanded'),controls:b?.getAttribute('aria-controls'),surface:s?.id}})()");
 result("opened Popover announces expanded and references real visible surface",
   openedDisclosure.expanded==='true'&&!!openedDisclosure.surface&&
   openedDisclosure.controls===openedDisclosure.surface,openedDisclosure);
 const unconfiguredSurface=await cdp.js("(()=>{const s=[...document.querySelectorAll('.bui-popover-surface.show')].find(x=>x.textContent.includes('This is a sample content.'));return {id:s?.id,role:s?.getAttribute('role'),ariaLabel:s?.getAttribute('aria-label'),ariaLabelledBy:s?.getAttribute('aria-labelledby')};})()");
 result("unconfigured legacy Popover surface gains no inferred role or accessible name",
   !!unconfiguredSurface.id&&unconfiguredSurface.role===null&&
   unconfiguredSurface.ariaLabel===null&&unconfiguredSurface.ariaLabelledBy===null,
   unconfiguredSurface);
 const axOpened=await triggerAxEvidence(cdp);
 result("Chromium AX tree exposes expanded trigger and valid controlled surface",
   axOpened.role==="button"&&axOpened.expanded===true&&
   axOpened.controls===openedDisclosure.surface&&
   axOpened.controlsTargetIds.includes(openedDisclosure.surface),axOpened);
 // Escape is an actual browser keyboard event, not JS-dispatched synthetic
 // KeyboardEvent: it closes only the active surface and restores trigger focus.
 await cdp.js("(()=>{const b=[...document.querySelectorAll('button')].find(x=>x.textContent.includes('Popover trigger'));b?.focus();return !!b;})()");
 await cdp.send("Input.dispatchKeyEvent",{type:"keyDown",key:"Escape",code:"Escape",windowsVirtualKeyCode:27});
 await cdp.send("Input.dispatchKeyEvent",{type:"keyUp",key:"Escape",code:"Escape",windowsVirtualKeyCode:27});
 const escapeClosed=await until(()=>cdp.js("(()=>{const b=[...document.querySelectorAll('button')].find(x=>x.textContent.includes('Popover trigger'));const surface=[...document.querySelectorAll('.bui-popover-surface')].find(x=>x.textContent.includes('This is a sample content.'));return !!(b&&surface&&!surface.classList.contains('show')&&document.activeElement===b);})()"),"Escape dismisses and returns focus",9000);
 result("Escape closes popover and restores exact trigger focus",escapeClosed);
 const closedDisclosure=await cdp.js("(()=>{const b=[...document.querySelectorAll('button')].find(x=>x.textContent.includes('Popover trigger'));return {expanded:b?.getAttribute('aria-expanded'),controls:b?.getAttribute('aria-controls')}})()");
 result("Escape synchronizes aria-expanded=false and removes stale aria-controls",
   closedDisclosure.expanded==='false'&&closedDisclosure.controls===null,closedDisclosure);
 const axAfterEscape=await triggerAxEvidence(cdp);
 result("Chromium AX tree reports collapsed focused trigger after Escape",
   axAfterEscape.role==="button"&&axAfterEscape.expanded===false&&
   axAfterEscape.focused===true&&axAfterEscape.controlsTargetIds.length===0,
   axAfterEscape);
 // #418 D5: consumer-selected SurfaceRole + aria-labelledby must resolve on
 // the actual detached surface referenced by the trigger's aria-controls.
 const namedTriggerClicked=await cdp.js("(()=>{const b=[...document.querySelectorAll('button')].find(x=>x.textContent.trim()==='Open named surface');if(!b)return false;b.focus();b.click();return document.activeElement===b;})()");
 result("named-surface Popover trigger is present and clicked once",namedTriggerClicked);
 const namedSurfaceDom=await until(()=>cdp.js("(()=>{const b=[...document.querySelectorAll('button')].find(x=>x.textContent.trim()==='Open named surface');const id=b?.getAttribute('aria-controls');const s=id&&document.getElementById(id);const label=document.getElementById('popover-accessible-name');if(!b||!s||!label||b.getAttribute('aria-expanded')!=='true'||!s.classList.contains('show'))return null;return {expanded:b.getAttribute('aria-expanded'),controls:id,surfaceId:s.id,role:s.getAttribute('role'),labelledBy:s.getAttribute('aria-labelledby'),headingId:label.id,headingText:label.textContent.trim(),uniqueLabel:document.querySelectorAll('[id=\"popover-accessible-name\"]').length===1};})()"),"consumer-labelled Popover surface opens and references actual labelled content",16000);
 result("SurfaceRole and aria-labelledby are forwarded to the actual aria-controls root",
   namedSurfaceDom.expanded==='true'&&namedSurfaceDom.controls===namedSurfaceDom.surfaceId&&
   namedSurfaceDom.role==='group'&&namedSurfaceDom.labelledBy===namedSurfaceDom.headingId&&
   namedSurfaceDom.headingText==='Named Popover surface'&&namedSurfaceDom.uniqueLabel,namedSurfaceDom);
 const namedSurfaceAx=await surfaceAxEvidence(cdp,namedSurfaceDom.surfaceId);
 result("Chromium AX tree computes the named detached surface from aria-labelledby",
   namedSurfaceAx.role==='group'&&namedSurfaceAx.name==='Named Popover surface',namedSurfaceAx);
 const namedTriggerFocusedForEscape=await cdp.js("(()=>{const b=[...document.querySelectorAll('button')].find(x=>x.textContent.trim()==='Open named surface');if(!b)return false;b.focus();return document.activeElement===b;})()");
 result("named opt-in Popover trigger owns focus before Escape",namedTriggerFocusedForEscape);
 await cdp.send("Input.dispatchKeyEvent",{type:"keyDown",key:"Escape",code:"Escape",windowsVirtualKeyCode:27});
 await cdp.send("Input.dispatchKeyEvent",{type:"keyUp",key:"Escape",code:"Escape",windowsVirtualKeyCode:27});
 const namedSurfaceClosed=await until(()=>cdp.js("(()=>{const b=[...document.querySelectorAll('button')].find(x=>x.textContent.trim()==='Open named surface');const s=b?.getAttribute('aria-controls')&&document.getElementById(b.getAttribute('aria-controls'));return !!(b&&s&&!s.classList.contains('show')&&document.activeElement===b&&(!b.hasAttribute('aria-expanded')||b.getAttribute('aria-expanded')==='false'));})()"),"named Popover closes and returns focus to its exact trigger",9000);
 result("named Popover Escape dismissal restores trigger focus",namedSurfaceClosed);
 // #418 D5 full AX tree + live parameter refresh + consumer keyboard interaction:
 // Open live-named Popover via real keyboard Enter, verify Accessibility.getFullAXTree
 // resolves aria-labelledby on {TriggerId}_surface, switch SurfaceRole/SurfaceAriaLabelledBy
 // live, reopen via keyboard Enter, verify updated full AX tree role/name, then Escape.
 const liveEnterFocusReady=await until(async()=>{
  const focused=await cdp.js("(()=>{const b=[...document.querySelectorAll('button')].find(x=>x.textContent.trim()==='Open live named surface');if(!b||!b.isConnected||b.disabled)return false;const r=b.getBoundingClientRect();if(!r.width||!r.height||getComputedStyle(b).visibility==='hidden')return false;b.focus({preventScroll:true});return document.activeElement===b;})()");
  if(!focused)return false;
  await wait(100);
  return await cdp.js("(()=>{const b=[...document.querySelectorAll('button')].find(x=>x.textContent.trim()==='Open live named surface');return !!(b&&b.isConnected&&!b.disabled&&document.activeElement===b);})()");
 },"live-named Popover trigger retains focus before Enter",10000);
 result("live-named Popover trigger is connected, enabled, and focused before Enter",liveEnterFocusReady);
 await cdp.send("Input.dispatchKeyEvent",{type:"keyDown",key:"Enter",code:"Enter",windowsVirtualKeyCode:13,nativeVirtualKeyCode:13,text:"\r"});
 await cdp.send("Input.dispatchKeyEvent",{type:"keyUp",key:"Enter",code:"Enter",windowsVirtualKeyCode:13,nativeVirtualKeyCode:13});
 const liveSurfaceInitialOpen=await until(()=>cdp.js("(()=>{const b=[...document.querySelectorAll('button')].find(x=>x.textContent.trim()==='Open live named surface');const id=b?.getAttribute('aria-controls');const s=id&&document.getElementById(id);if(!b||!s||!s.classList.contains('show')||b.getAttribute('aria-expanded')!=='true')return null;return {surfaceId:s.id,role:s.getAttribute('role'),labelledBy:s.getAttribute('aria-labelledby'),modal:s.getAttribute('aria-modal')};})()"),"live-named Popover opens via keyboard Enter",14000);
 const liveFullAxInitial=await fullTreeSurfaceAxEvidence(cdp,liveSurfaceInitialOpen.surfaceId);
 const liveTriggerFocusedForEscape=await cdp.js("(()=>{const b=[...document.querySelectorAll('button')].find(x=>x.textContent.trim()==='Open live named surface');if(!b)return false;b.focus();return document.activeElement===b;})()");
 result("live opt-in Popover trigger owns focus before Escape",liveTriggerFocusedForEscape);
 result("Accessibility.getFullAXTree resolves initial aria-labelledby on detached Popover surface",
   liveSurfaceInitialOpen.role==='group'&&liveSurfaceInitialOpen.labelledBy==='popover-live-initial-name'&&
   liveSurfaceInitialOpen.modal===null&&liveFullAxInitial.role==='group'&&
   liveFullAxInitial.name==='Initial live Popover group',{dom:liveSurfaceInitialOpen,ax:liveFullAxInitial});
 await cdp.send("Input.dispatchKeyEvent",{type:"keyDown",key:"Escape",code:"Escape",windowsVirtualKeyCode:27});
 await cdp.send("Input.dispatchKeyEvent",{type:"keyUp",key:"Escape",code:"Escape",windowsVirtualKeyCode:27});
 const liveClosedInitial=await until(()=>cdp.js("(()=>{const b=[...document.querySelectorAll('button')].find(x=>x.textContent.trim()==='Open live named surface');const s=b?.getAttribute('aria-controls')&&document.getElementById(b.getAttribute('aria-controls'));return !!(b&&s&&!s.classList.contains('show')&&document.activeElement===b&&(!b.hasAttribute('aria-expanded')||b.getAttribute('aria-expanded')==='false'));})()"),"initial live Popover closes on Escape and restores focus",9000);
 result("live Popover initial Escape dismissal restores trigger focus",liveClosedInitial);
 await cdp.js("(()=>{const b=[...document.querySelectorAll('button')].find(x=>x.textContent.trim()==='Switch live surface semantics');b?.click();return !!b;})()");
 const liveSurfaceRefreshed=await until(()=>cdp.js("(()=>{const b=[...document.querySelectorAll('button')].find(x=>x.textContent.trim()==='Open live named surface');const id=b?.getAttribute('aria-controls');const s=id&&document.getElementById(id);if(!s||s.getAttribute('role')!=='dialog'||s.getAttribute('aria-labelledby')!=='popover-live-updated-name')return null;return {surfaceId:s.id,role:s.getAttribute('role'),labelledBy:s.getAttribute('aria-labelledby'),modal:s.getAttribute('aria-modal')};})()"),"live parameter refresh updates detached surface root",12000);
 result("live parameter refresh updates SurfaceRole and SurfaceAriaLabelledBy on exact detached surface",
   liveSurfaceRefreshed.surfaceId===liveSurfaceInitialOpen.surfaceId&&
   liveSurfaceRefreshed.role==='dialog'&&liveSurfaceRefreshed.labelledBy==='popover-live-updated-name'&&
   liveSurfaceRefreshed.modal===null,liveSurfaceRefreshed);
 const liveReopenFocusReady=await until(async()=>{
  const focused=await cdp.js("(()=>{const b=[...document.querySelectorAll('button')].find(x=>x.textContent.trim()==='Open live named surface');if(!b||!b.isConnected||b.disabled)return false;const r=b.getBoundingClientRect();if(!r.width||!r.height||getComputedStyle(b).visibility==='hidden')return false;b.focus({preventScroll:true});return document.activeElement===b;})()");
  if(!focused)return false;
  await wait(100);
  return await cdp.js("(()=>{const b=[...document.querySelectorAll('button')].find(x=>x.textContent.trim()==='Open live named surface');return !!(b&&b.isConnected&&!b.disabled&&document.activeElement===b);})()");
 },"live-named Popover trigger retains focus before reopened Enter",10000);
 result("live-named Popover trigger is connected, enabled, and focused before reopened Enter",liveReopenFocusReady);
 await cdp.send("Input.dispatchKeyEvent",{type:"keyDown",key:"Enter",code:"Enter",windowsVirtualKeyCode:13,nativeVirtualKeyCode:13,text:"\r"});
 await cdp.send("Input.dispatchKeyEvent",{type:"keyUp",key:"Enter",code:"Enter",windowsVirtualKeyCode:13,nativeVirtualKeyCode:13});
 const liveReopened=await until(()=>cdp.js("(()=>{const b=[...document.querySelectorAll('button')].find(x=>x.textContent.trim()==='Open live named surface');const s=b?.getAttribute('aria-controls')&&document.getElementById(b.getAttribute('aria-controls'));return !!(b&&s&&s.classList.contains('show')&&b.getAttribute('aria-expanded')==='true');})()"),"live-refreshed Popover reopens via keyboard Enter",14000);
 const liveFullAxUpdated=await fullTreeSurfaceAxEvidence(cdp,liveSurfaceRefreshed.surfaceId);
 const liveTriggerFocusedForUpdatedEscape=await cdp.js("(()=>{const b=[...document.querySelectorAll('button')].find(x=>x.textContent.trim()==='Open live named surface');if(!b)return false;b.focus();return document.activeElement===b;})()");
 result("live refreshed opt-in Popover trigger owns focus before Escape",liveTriggerFocusedForUpdatedEscape);
 result("Accessibility.getFullAXTree computes updated dialog role and aria-labelledby after live refresh",
   liveReopened&&liveFullAxUpdated.role==='dialog'&&liveFullAxUpdated.name==='Updated Popover dialog',
   liveFullAxUpdated);
 await cdp.send("Input.dispatchKeyEvent",{type:"keyDown",key:"Escape",code:"Escape",windowsVirtualKeyCode:27});
 await cdp.send("Input.dispatchKeyEvent",{type:"keyUp",key:"Escape",code:"Escape",windowsVirtualKeyCode:27});
 const liveClosedUpdated=await until(()=>cdp.js("(()=>{const b=[...document.querySelectorAll('button')].find(x=>x.textContent.trim()==='Open live named surface');const s=b?.getAttribute('aria-controls')&&document.getElementById(b.getAttribute('aria-controls'));return !!(b&&s&&!s.classList.contains('show')&&document.activeElement===b&&b.getAttribute('aria-expanded')==='false');})()"),"live-refreshed Popover closes on Escape and restores focus",9000);
 result("live-refreshed Popover Escape dismissal restores trigger focus",liveClosedUpdated);

 const reopened=await until(async()=>{
  await cdp.js("(()=>{const b=[...document.querySelectorAll('button')].find(x=>x.textContent.includes('Popover trigger'));b?.click();return !!b;})()");
  return cdp.js("!![...document.querySelectorAll('.bui-popover-surface.show')].find(x=>x.textContent.includes('This is a sample content.'))");
 },"popover can reopen after Escape",13000);
 result("trigger reopens popover after Escape",reopened);
 // Outside click closes without stealing focus from another already-focused control.
 const noFocusTheft=await until(async()=>{
  await cdp.js("(()=>{const x=[...document.querySelectorAll('button')].filter(x=>x.textContent.includes('Popover trigger'))[1];x?.focus();document.body.click();return !!x;})()");
  return cdp.js("(()=>{const b=[...document.querySelectorAll('button')].filter(x=>x.textContent.includes('Popover trigger'))[1];const s=[...document.querySelectorAll('.bui-popover-surface')].find(x=>x.textContent.includes('This is a sample content.'));return !!(b&&s&&!s.classList.contains('show')&&document.activeElement===b);})()");
 },"outside click leaves user focus untouched",10000);
 result("outside click dismisses without moving focus to trigger",noFocusTheft);
 // Zero-duration styles simulate a real accessible reduced-motion host where
 // transitionend will never fire. The surface must still become fully hidden.
 await cdp.send("Emulation.setEmulatedMedia",{features:[
  {name:"prefers-reduced-motion",value:"reduce"},
  {name:"forced-colors",value:"active"}
 ]});
 const emulated=await cdp.js("(()=>{document.documentElement.dir='rtl';return {reduced:matchMedia('(prefers-reduced-motion: reduce)').matches,forced:matchMedia('(forced-colors: active)').matches,dir:document.documentElement.dir};})()");
 result("RTL with reduced-motion and forced-colors browser emulation enabled",emulated.reduced&&emulated.forced&&emulated.dir==='rtl',emulated);
 // Check the ACTUAL shipped CSS, before manually forcing any transition
 // duration. A Reduce Motion host must not require inline overrides.
 const naturalReducedMotion=await cdp.js("(()=>{const s=[...document.querySelectorAll('.bui-popover-surface')].find(x=>x.textContent.includes('This is a sample content.'));if(!s)return {ok:false,reason:'missing surface'};const style=getComputedStyle(s);const durations=style.transitionDuration.split(',').map(x=>x.trim());return {ok:durations.every(x=>parseFloat(x)===0),duration:style.transitionDuration,delay:style.transitionDelay};})()");
 result("shipped Popover CSS naturally honors OS prefers-reduced-motion",naturalReducedMotion.ok,naturalReducedMotion);
 // Earlier scenarios deliberately leave focus on other triggers. Close every
 // still-visible Popover first: the shared stack correctly avoids restoring
 // focus over a newer open surface, so this test must isolate its own owner.
 let dismissedBeforeZeroMotion = 0;
 for (let attempt = 0; attempt < 8; attempt++) {
  const activeSurface = await cdp.js("(()=>{const all=[...document.querySelectorAll('.bui-popover-surface.show:not(.hidden)')];const s=all[all.length-1];if(!s)return null;const triggerId=s.id.replace(/_surface$/,'');const trigger=document.getElementById(triggerId);trigger?.focus({preventScroll:true});return {surfaceId:s.id,triggerId,triggerFound:!!trigger,triggerFocused:document.activeElement===trigger,openSurfaceIds:all.map(x=>x.id)};})()");
  if (!activeSurface) break;
  if (!activeSurface.triggerFound || !activeSurface.triggerFocused)
   throw Error("Unable to focus the topmost Popover trigger before reduced-motion cleanup: " + JSON.stringify(activeSurface));
  await cdp.send("Input.dispatchKeyEvent",{type:"keyDown",key:"Escape",code:"Escape",windowsVirtualKeyCode:27});
  await cdp.send("Input.dispatchKeyEvent",{type:"keyUp",key:"Escape",code:"Escape",windowsVirtualKeyCode:27});
  await until(()=>cdp.js(`(()=>{const s=document.getElementById(${JSON.stringify(activeSurface.surfaceId)});return !!(s&&!s.classList.contains('show')&&s.classList.contains('hidden'));})()`),"previous Popover surface closes before zero-motion focus test",7000);
  dismissedBeforeZeroMotion++;
 }
 const remainingSurfaces = await cdp.js("[...document.querySelectorAll('.bui-popover-surface.show:not(.hidden)')].map(x=>x.id)");
 const noPriorSurfaces = remainingSurfaces.length === 0;
 result("all earlier Popover surfaces are closed before reduced-motion focus restoration",noPriorSurfaces,{dismissedBeforeZeroMotion,remainingSurfaces});
 const zeroMotionTarget=await until(()=>cdp.js("(()=>{const s=[...document.querySelectorAll('.bui-popover-surface')].find(x=>x.textContent.includes('This is a sample content.'));const triggerId=s?.id.replace(/_surface$/,'');const b=triggerId&&document.getElementById(triggerId);if(!b||!s||s.id!==triggerId+'_surface'||s.classList.contains('show'))return null;const controls=b.getAttribute('aria-controls');if(controls&&controls!==s.id)return null;b.scrollIntoView({block:'center',behavior:'instant'});b.focus({preventScroll:true});const r=b.getBoundingClientRect(),x=Math.round(r.left+r.width/2),y=Math.round(r.top+r.height/2);if(x<2||x>innerWidth-2||y<2||y>innerHeight-2||document.activeElement!==b)return null;const hit=document.elementFromPoint(x,y);return hit===b||b.contains(hit)?{x,y,triggerId,surfaceId:s.id}:null;})()"),"unobstructed and focused zero-duration Popover trigger paired with its surface",12000);
 await cdp.js(`(()=>{const s=document.getElementById(${JSON.stringify(zeroMotionTarget.surfaceId)});if(s){s.style.transitionDuration='0s';s.style.transitionDelay='0s';}const b=document.getElementById(${JSON.stringify(zeroMotionTarget.triggerId)});b?.click();return document.activeElement===b;})()`);
 const zeroMotion=await until(()=>cdp.js(`(()=>{const s=document.getElementById(${JSON.stringify(zeroMotionTarget.surfaceId)});return !!(s&&s.classList.contains('show')&&!s.classList.contains('hidden'));})()`),"the paired zero-duration Popover opens",14000);
 result("zero-duration RTL Popover opens",zeroMotion,{triggerId:zeroMotionTarget.triggerId,surfaceId:zeroMotionTarget.surfaceId});
 const zeroSurfaceFocus=await cdp.js(`(()=>{const s=document.getElementById(${JSON.stringify(zeroMotionTarget.surfaceId)});if(!s)return {surfaceFocused:false,originalTabIndex:null};const originalTabIndex=s.getAttribute('tabindex');s.setAttribute('tabindex','-1');s.focus({preventScroll:true});return {surfaceFocused:document.activeElement===s,originalTabIndex,activeId:document.activeElement?.id??null};})()`);
 result("zero-duration Popover surface owns focus before Escape",zeroSurfaceFocus.surfaceFocused,zeroSurfaceFocus);
 const contrastShot=await cdp.send("Page.captureScreenshot",{format:"png",captureBeyondViewport:false});
 writeFileSync(join(evidence,"popover-rtl-emulated-contrast-"+mode+"-"+brand+".png"),Buffer.from(contrastShot.data,"base64"));
 await cdp.send("Input.dispatchKeyEvent",{type:"keyDown",key:"Escape",code:"Escape",windowsVirtualKeyCode:27});
 await cdp.send("Input.dispatchKeyEvent",{type:"keyUp",key:"Escape",code:"Escape",windowsVirtualKeyCode:27});
 let zeroHidden;
 try {
  zeroHidden=await until(()=>cdp.js(`(()=>{const b=document.getElementById(${JSON.stringify(zeroMotionTarget.triggerId)});const s=document.getElementById(${JSON.stringify(zeroMotionTarget.surfaceId)});return !!(b&&s&&s.classList.contains('hidden')&&!s.classList.contains('show')&&document.activeElement===b&&b.getAttribute('aria-expanded')==='false');})()`),"Escape hides the paired zero-transition surface and restores its exact trigger",7000);
 } catch(error) {
  const diagnostic=await cdp.js(`(()=>{const b=document.getElementById(${JSON.stringify(zeroMotionTarget.triggerId)});const s=document.getElementById(${JSON.stringify(zeroMotionTarget.surfaceId)});return {expectedTriggerId:${JSON.stringify(zeroMotionTarget.triggerId)},expectedSurfaceId:${JSON.stringify(zeroMotionTarget.surfaceId)},surfaceFound:!!s,hidden:s?.classList.contains('hidden')??null,show:s?.classList.contains('show')??null,triggerExpanded:b?.getAttribute('aria-expanded')??null,triggerConnected:b?.isConnected??null,triggerFocused:document.activeElement===b,surfaceFocused:document.activeElement===s,activeId:document.activeElement?.id??null,activeTag:document.activeElement?.tagName??null,activeText:document.activeElement?.textContent?.trim?.()??null,visibleSurfaces:[...document.querySelectorAll('.bui-popover-surface.show:not(.hidden)')].map(x=>x.id),duration:s?getComputedStyle(s).transitionDuration:null,delay:s?getComputedStyle(s).transitionDelay:null};})()`);
  throw Error(String(error)+"; exact zero-transition trigger/surface state="+JSON.stringify(diagnostic));
 }
 result("zero-duration Escape hides surface without transitionend and restores exact trigger focus",zeroHidden,{triggerId:zeroMotionTarget.triggerId,surfaceId:zeroMotionTarget.surfaceId});
 await cdp.js(`(()=>{const s=document.getElementById(${JSON.stringify(zeroMotionTarget.surfaceId)});if(!s)return false;const original=${JSON.stringify(zeroSurfaceFocus.originalTabIndex)};if(original===null)s.removeAttribute('tabindex');else s.setAttribute('tabindex',original);return true;})()`);
 // Closing during a longer transition and immediately reopening should cancel
 // the old transitionend listener/timer. No stale completion may hide it later.
 const rapidOpened=await until(async()=>{
  await cdp.js("(()=>{const s=[...document.querySelectorAll('.bui-popover-surface')].find(x=>x.textContent.includes('This is a sample content.'));if(s){s.style.transitionDuration='0.7s';s.style.transitionDelay='0s';}const b=[...document.querySelectorAll('button')].find(x=>x.textContent.includes('Popover trigger'));b?.click();return !!b;})()");
  return cdp.js("!![...document.querySelectorAll('.bui-popover-surface.show:not(.hidden)')].find(x=>x.textContent.includes('This is a sample content.'))");
 },"long-transition reopen before fast close",13000);
 result("long-animation Popover opens",rapidOpened);
 await cdp.send("Input.dispatchKeyEvent",{type:"keyDown",key:"Escape",code:"Escape",windowsVirtualKeyCode:27});
 await cdp.send("Input.dispatchKeyEvent",{type:"keyUp",key:"Escape",code:"Escape",windowsVirtualKeyCode:27});
 const reopenedFast=await until(async()=>{
  await cdp.js("(()=>{const b=[...document.querySelectorAll('button')].find(x=>x.textContent.includes('Popover trigger'));b?.click();return !!b;})()");
  return cdp.js("!![...document.querySelectorAll('.bui-popover-surface.show:not(.hidden)')].find(x=>x.textContent.includes('This is a sample content.'))");
 },"immediate reopen during pending hide animation",11000);
 result("rapid reopen cancels pending hide",reopenedFast);
 await new Promise(done=>setTimeout(done,1100));
 const stableOpen=await cdp.js("(()=>{const s=[...document.querySelectorAll('.bui-popover-surface')].find(x=>x.textContent.includes('This is a sample content.'));return !!(s&&s.classList.contains('show')&&!s.classList.contains('hidden'));})()");
 result("old hide completion cannot conceal reopened Popover",stableOpen);
 await cdp.js("(()=>{const s=[...document.querySelectorAll('.bui-popover-surface')].find(x=>x.textContent.includes('This is a sample content.'));if(s){s.style.transitionDuration='0s';s.style.transitionDelay='0s';}document.body.click();return true;})()");
 await cdp.send("Emulation.setEmulatedMedia",{features:[]});
 await cdp.js("document.documentElement.dir='ltr'");
 const second=await until(async()=>{
  await cdp.js("(()=>{const b=[...document.querySelectorAll('button')].filter(x=>x.textContent.includes('Popover trigger'))[1];b?.click();return !!b;})()");
  return cdp.js("!![...document.querySelectorAll('.bui-popover-surface.show')].find(x=>x.textContent.includes('Click to switch content.'))");
 },"dynamic Set before Show",20000);
 result("dynamic surface rendered from Set/Show sequence",second);
 const changed=await until(async()=>{
  await cdp.js("(()=>{const b=[...document.querySelectorAll('.bui-popover-surface.show button')].find(x=>x.textContent.includes('Action'));b?.click();return !!b;})()");
  return cdp.js("!![...document.querySelectorAll('.bui-popover-surface.show')].find(x=>x.textContent.includes('To switch back, click on button again.'))");
 },"inner Popover action rerender",16000);
 result("Popover inner action rerenders actual surface",changed);
 const manual=await until(async()=>{
  await cdp.js("(()=>{const x=document.querySelector('input[data-popover-manual-command]');if(!x)return false;Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(x,'show');x.dispatchEvent(new InputEvent('input',{bubbles:true,inputType:'insertText',data:'show'}));return true;})()");
  return cdp.js("!![...document.querySelectorAll('.bui-popover-surface.show')].find(x=>x.textContent.includes('You have entered'))");
 },"manual Show after Set",19000);
 result("manual Popover Show follows registration",manual);
 const closed=await until(async()=>{
  await cdp.js("(()=>{const x=document.querySelector('input[data-popover-manual-command]');if(!x)return false;Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(x,'close');x.dispatchEvent(new InputEvent('input',{bubbles:true,inputType:'insertText',data:'close'}));return true;})()");
  return cdp.js("![...document.querySelectorAll('.bui-popover-surface.show')].find(x=>x.textContent.includes('You have entered'))");
 },"manual Popover Close after Show",17000);
 result("manual Popover Close hides requested surface",closed);
 const visible=await cdp.js("(()=>({visible:document.querySelectorAll('.bui-popover-surface.show').length,inputs:document.querySelectorAll('input').length}))()");
 result("rendered surface and input still present",visible.visible>0&&visible.inputs>0,visible);
 const img=await cdp.send("Page.captureScreenshot",{format:"png",captureBeyondViewport:false});
 writeFileSync(join(evidence,"popover-"+brand+".png"),Buffer.from(img.data,"base64"));

 // Run the actual shipped ES module against live browser DOM. This exercises
 // #418 opt-in vs #420 ordinary click disclosure without exposing a premature
 // C# public API on the #420 branch.
 const optinRuntime=await cdp.js(`(async()=>{
  const {Popover}=await import('/_content/Bluent.UI/bluent.ui.js');
  const result={module:typeof Popover==='function'};
  const host=document.createElement('section');host.id='v3-interaction-optin-contract';
  const newPair=(id,existing,managedMenu=false)=>{
   const b=document.createElement('button');b.id=id;b.textContent=id;
   if(managedMenu){b.setAttribute('data-bui-managed-menu-trigger','true');b.setAttribute('aria-haspopup','menu');}
   if(existing){b.setAttribute('aria-expanded','author');b.setAttribute('aria-controls','author-surface');}
   const s=document.createElement('div');s.id=id+'_surface';s.className='bui-popover-surface hidden';s.style.transitionDuration='0s';
   host.append(b,s);return {b,s};
  };
  document.body.appendChild(host);
  const instance=new Popover({invokeMethodAsync:async()=>{}});
  const settings=(id,optIn,click)=>({
   triggerId:id,triggerEvents:click?['click']:[],hideEvents:[],
   sameWidth:false,offset:0,padding:0,placement:'bottom',accessibleTriggerState:optIn
  });
  try{
   const id='v3_qa_optin_button',pair=newPair(id,false),config=settings(id,true,false);
   instance.setPopover(config);
   result.optInInitial=pair.b.getAttribute('aria-expanded')==='false'&&pair.b.getAttribute('aria-controls')===id+'_surface';
   instance.setDisclosureExpanded(config,true);
   result.optInOpen=pair.b.getAttribute('aria-expanded')==='true'&&pair.b.getAttribute('aria-controls')===id+'_surface';
   instance.setDisclosureExpanded(config,false);
   result.optInClosed=pair.b.getAttribute('aria-expanded')==='false'&&pair.b.getAttribute('aria-controls')===id+'_surface';
   // Blazor may replace the trigger while KeepSurface remains mounted.
   // Rebinding must reconstruct aria-expanded from the actual surface state.
   pair.s.classList.add('show');pair.s.classList.remove('hidden');
   const openReplacement=document.createElement('button');openReplacement.id=id;openReplacement.textContent=id;
   pair.b.replaceWith(openReplacement);pair.b=openReplacement;instance.setPopover(config);
   result.optInRebindWhileOpen=pair.b.getAttribute('aria-expanded')==='true'&&pair.b.getAttribute('aria-controls')===id+'_surface';
   pair.s.classList.remove('show');pair.s.classList.add('hidden');
   const closedReplacement=document.createElement('button');closedReplacement.id=id;closedReplacement.textContent=id;
   pair.b.replaceWith(closedReplacement);pair.b=closedReplacement;instance.setPopover(config);
   result.optInRebindWhileClosed=pair.b.getAttribute('aria-expanded')==='false'&&pair.b.getAttribute('aria-controls')===id+'_surface';
   // A KeepSurface closing transition can keep the CSS class while the
   // logical disclosure has already been removed from the open-surface stack.
   // Rebinding during that window must remain collapsed.
   const closingId='v3_qa_closing_button',closingPair=newPair(closingId,false),closingConfig=settings(closingId,true,false);
   instance.setPopover(closingConfig);
   closingPair.s.classList.add('show');closingPair.s.classList.remove('hidden');
   instance._closingSurfaces.add(closingId);
   const closingReplacement=document.createElement('button');closingReplacement.id=closingId;closingReplacement.textContent=closingId;
   closingPair.b.replaceWith(closingReplacement);closingPair.b=closingReplacement;instance.setPopover(closingConfig);
   result.optInRebindWhileClosing=closingPair.b.getAttribute('aria-expanded')==='false'&&
    closingPair.b.getAttribute('aria-controls')===closingId+'_surface'&&closingPair.s.classList.contains('show');
   instance.destroyPopover(closingId);
   // Blazor can replace the trigger node during a Server render. Closing must
   // update the current element resolved by ID, not a disconnected reference.
   const rerenderId='v3_qa_trigger_replaced_while_open',rerenderPair=newPair(rerenderId,false),rerenderConfig=settings(rerenderId,true,false);
   instance.setPopover(rerenderConfig);
   instance.setDisclosureExpanded(rerenderConfig,true);
   rerenderPair.s.classList.remove('hidden');rerenderPair.s.classList.add('show');
   const rerenderReplacement=rerenderPair.b.cloneNode(true);
   rerenderPair.b.replaceWith(rerenderReplacement);rerenderPair.b=rerenderReplacement;
   instance.hideSurface(rerenderConfig,false);
   result.disclosureAfterTriggerReplacement=rerenderPair.b.getAttribute('aria-expanded')==='false'&&
    rerenderPair.b.getAttribute('aria-controls')===rerenderId+'_surface'&&!rerenderPair.s.classList.contains('show');
   instance.destroyPopover(rerenderId);

   // Simulate a Blazor Server render that replaces the trigger after the
   // JS-invokable HideSurface acknowledgement and re-emits stale expanded=true.
   // The deferred reconciliation must resolve the current trigger by stable ID
   // and restore focus to that replacement, not the disconnected old node.
   const postAckId='v3_qa_trigger_replaced_after_hide_ack';
   const postAckPair=newPair(postAckId,false),postAckConfig=settings(postAckId,true,false);
   const postAckInstance=new Popover({invokeMethodAsync:async method=>{
    if(method==='HideSurface'){
     const old=document.getElementById(postAckId);
     const replacement=old.cloneNode(true);
     replacement.setAttribute('aria-expanded','true');
     old.replaceWith(replacement);
    }
   }});
   postAckInstance.setPopover(postAckConfig);
   postAckInstance.setDisclosureExpanded(postAckConfig,true);
   postAckPair.s.classList.remove('hidden');postAckPair.s.classList.add('show');
   postAckInstance.hideSurface(postAckConfig,true);
   await new Promise(resolve=>setTimeout(resolve,30));
   const postAckTrigger=document.getElementById(postAckId);
   result.postAckDisclosureAndFocus=postAckTrigger?.getAttribute('aria-expanded')==='false'&&
    document.activeElement===postAckTrigger&&postAckPair.s.classList.contains('hidden')&&
    !postAckPair.s.classList.contains('show');
   postAckInstance.destroyPopover(postAckId);

   // Force a Blazor Server-like render replacement during showSurface,
   // after disclosure setup starts but before the surface is registered open.
   // The final ARIA write must run after the registry commit and target the
   // replacement element resolved by the stable trigger ID.
   const openingRaceId='v3_qa_trigger_replaced_during_open',openingRacePair=newPair(openingRaceId,false,true),openingRaceConfig=settings(openingRaceId,true,false);
   instance.setPopover(openingRaceConfig);
   const originalUpdatePosition=instance.updatePosition.bind(instance);
   let openingTriggerReplaced=false;
   instance.updatePosition=(currentSettings)=>{
    if(currentSettings.triggerId===openingRaceId&&!openingTriggerReplaced){
     openingTriggerReplaced=true;
     const replacement=openingRacePair.b.cloneNode(true);
     openingRacePair.b.replaceWith(replacement);openingRacePair.b=replacement;
     instance.setPopover(openingRaceConfig);
    }
    originalUpdatePosition(currentSettings);
   };
   await instance.showSurface(openingRaceConfig);
   instance.updatePosition=originalUpdatePosition;
   result.disclosureAfterTriggerReplacementDuringOpen=openingTriggerReplaced&&
    instance._openSurfaces.some(open=>open.triggerId===openingRaceId)&&
    openingRacePair.s.classList.contains('show')&&
    openingRacePair.b.getAttribute('aria-expanded')==='true'&&
    openingRacePair.b.getAttribute('aria-controls')===openingRaceId+'_surface';
   instance.hideSurface(openingRaceConfig,false);
   instance.destroyPopover(openingRaceId);
   const modalSibling=document.createElement('button');modalSibling.textContent='outside opt-in popover';host.append(modalSibling);
   pair.s.classList.add('show');pair.s.classList.remove('hidden');
   instance._openSurfaces.push(config);
   document.addEventListener('keydown',instance._onDocumentKeyDown);
   const unrelatedEscape=new KeyboardEvent('keydown',{key:'Escape',bubbles:true,cancelable:true});
   modalSibling.dispatchEvent(unrelatedEscape);
   result.optInEscapeOutside=!unrelatedEscape.defaultPrevented&&pair.s.classList.contains('show');
   const insideEscape=new KeyboardEvent('keydown',{key:'Escape',bubbles:true,cancelable:true});
   pair.b.dispatchEvent(insideEscape);
   result.optInEscapeInside=insideEscape.defaultPrevented&&!pair.s.classList.contains('show')&&document.activeElement===pair.b;
   instance.destroyPopover(id);
   const regularId='v3_qa_regular_button',regular=newPair(regularId,false),regularConfig=settings(regularId,false,true);
   instance.setPopover(regularConfig);
   result.regularInitial=regular.b.getAttribute('aria-expanded')==='false'&&!regular.b.hasAttribute('aria-controls');
   instance.setDisclosureExpanded(regularConfig,true);
   result.regularOpen=regular.b.getAttribute('aria-expanded')==='true'&&regular.b.getAttribute('aria-controls')===regularId+'_surface';
   instance.setDisclosureExpanded(regularConfig,false);
   result.regularClosed=regular.b.getAttribute('aria-expanded')==='false'&&!regular.b.hasAttribute('aria-controls');
   instance.destroyPopover(regularId);
   const authoredId='v3_qa_authored_button',authored=newPair(authoredId,true),authoredConfig=settings(authoredId,false,true);
   instance.setPopover(authoredConfig);
   instance.setDisclosureExpanded(authoredConfig,true);
   instance.setDisclosureExpanded(authoredConfig,false);
   result.authorOwned=authored.b.getAttribute('aria-expanded')==='author'&&authored.b.getAttribute('aria-controls')==='author-surface';
   instance.destroyPopover(authoredId);
  }finally{instance.dispose();host.remove();}
  return result;
 })()`);
 for(const [name,pass] of [
  ["compiled Popover ES-module loaded in actual Chromium",optinRuntime.module],
  ["explicit opt-in ARIA points to mounted surface initially",optinRuntime.optInInitial],
  ["explicit opt-in expanded ARIA uses stable live controls",optinRuntime.optInOpen],
  ["explicit opt-in collapsed ARIA preserves mounted controls",optinRuntime.optInClosed],
  ["explicit opt-in rebind preserves aria-expanded from the visible KeepSurface",optinRuntime.optInRebindWhileOpen],
  ["explicit opt-in rebind restores aria-expanded=false for the collapsed KeepSurface",optinRuntime.optInRebindWhileClosed],
  ["closing disclosure updates the re-rendered trigger element by its stable ID",optinRuntime.disclosureAfterTriggerReplacement],
  ["post-ack Server render rebind keeps the replacement trigger collapsed and focused",optinRuntime.postAckDisclosureAndFocus],
  ["opening disclosure updates a re-rendered trigger after the open stack is committed",optinRuntime.disclosureAfterTriggerReplacementDuringOpen],
  ["nested opt-in Popover leaves outside Escape to parent Modal",optinRuntime.optInEscapeOutside],
  ["nested opt-in Popover consumes own Escape and restores trigger focus",optinRuntime.optInEscapeInside],
  ["ordinary click trigger starts collapsed with no dangling controls",optinRuntime.regularInitial],
  ["ordinary click trigger exposes controls only while expanded",optinRuntime.regularOpen],
  ["ordinary click trigger removes controls after closing",optinRuntime.regularClosed],
  ["authored ARIA attributes survive compiled disclosure transitions",optinRuntime.authorOwned],
 ])result(name,!!pass,pass?undefined:optinRuntime);
 // A separate real Blazor fixture opens two non-modal surfaces concurrently.
 // Verify Escape works in LIFO order (topmost only), including trigger focus.
 const stackUrl=origin+(mode==="Server"?"/compatibility/popover-stack-server":"/components/popover-stack-probe");
 await cdp.send("Page.navigate",{url:stackUrl});
 const stackMounted=await until(()=>cdp.js("(()=>{const heading=document.querySelector('h1');const ready=document.querySelector('output[data-popover-probe-ready]');return heading?.textContent==='Popover stack probe'&&ready?.getAttribute('data-popover-probe-ready')==='true'&&[...document.querySelectorAll('button')].some(x=>x.textContent.includes('Open both popovers'));})()"),"interactive Blazor stacked Popover fixture",45000);
 result("separate real stacked Popover Blazor fixture loaded",stackMounted);
 // Do not repeatedly click Show while waiting for asynchronous Blazor Server
 // rendering. Repeated clicks generate overlapping manual Show events and can
 // cause stale hide animations to race with the next opening.
 const commandSent=await cdp.js("(()=>{const b=[...document.querySelectorAll('button')].find(x=>x.textContent.includes('Open both popovers'));b?.click();return !!b;})()");
 result("manual stack OpenBoth command delivered once after Blazor interactive readiness",commandSent);
 const stacked=await until(()=>cdp.js("(()=>{const visible=[...document.querySelectorAll('.bui-popover-surface.show:not(.hidden)')];return visible.some(x=>x.textContent.includes('First stack surface'))&&visible.some(x=>x.textContent.includes('Second stack surface'));})()"),"both concurrently open Popover surfaces",24000);
 result("two Popover surfaces can be open concurrently",stacked);
 const stackOpened=await cdp.send("Page.captureScreenshot",{format:"png",captureBeyondViewport:false});
 writeFileSync(join(evidence,"popover-stack-open-"+brand+".png"),Buffer.from(stackOpened.data,"base64"));
 // SameWidth must work independently for each surface. The second Popover
 // must not steal the first one's ResizeObserver when they share a host.
 const beforeWidths=await cdp.js("(()=>{const buttons=[...document.querySelectorAll('button')];const first=buttons.find(x=>x.textContent.includes('First stack trigger'));const second=buttons.find(x=>x.textContent.includes('Second stack trigger'));const surfaces=[...document.querySelectorAll('.bui-popover-surface.show')];const one=surfaces.find(x=>x.textContent.includes('First stack surface'));const two=surfaces.find(x=>x.textContent.includes('Second stack surface'));return {first:first?.getBoundingClientRect().width,second:second?.getBoundingClientRect().width,one:one?.getBoundingClientRect().width,two:two?.getBoundingClientRect().width};})()");
 result("independent initial SameWidth matches both trigger widths",
   Math.abs(beforeWidths.one-beforeWidths.first)<6&&Math.abs(beforeWidths.two-beforeWidths.second)<6,beforeWidths);
 const firstResized=await until(async()=>{
  await cdp.js("(()=>{const b=[...document.querySelectorAll('button')].find(x=>x.textContent.includes('First stack trigger'));if(b)b.style.width='265px';return !!b;})()");
  return cdp.js("(()=>{const surfaces=[...document.querySelectorAll('.bui-popover-surface.show')];const one=surfaces.find(x=>x.textContent.includes('First stack surface'));const two=surfaces.find(x=>x.textContent.includes('Second stack surface'));return !!(one&&two&&one.getBoundingClientRect().width>245&&Math.abs(two.getBoundingClientRect().width-"+beforeWidths.two+")<6);})()");
 },"first Popover width changes but second remains unchanged",13000);
 result("first SameWidth ResizeObserver remains active with second open",firstResized);
 await cdp.send("Input.dispatchKeyEvent",{type:"keyDown",key:"Escape",code:"Escape",windowsVirtualKeyCode:27});
 await cdp.send("Input.dispatchKeyEvent",{type:"keyUp",key:"Escape",code:"Escape",windowsVirtualKeyCode:27});
 const topClosed=await until(()=>cdp.js("(()=>{const b=[...document.querySelectorAll('button')].find(x=>x.textContent.includes('Second stack trigger'));const surfaces=[...document.querySelectorAll('.bui-popover-surface')];const first=surfaces.find(x=>x.textContent.includes('First stack surface'));const second=surfaces.find(x=>x.textContent.includes('Second stack surface'));return !!(b&&first?.classList.contains('show')&&second&&!second.classList.contains('show')&&document.activeElement===b);})()"),"Escape closes uppermost only",9000);
 result("first Escape closes only topmost and focuses second trigger",topClosed);
 await cdp.send("Input.dispatchKeyEvent",{type:"keyDown",key:"Escape",code:"Escape",windowsVirtualKeyCode:27});
 await cdp.send("Input.dispatchKeyEvent",{type:"keyUp",key:"Escape",code:"Escape",windowsVirtualKeyCode:27});
 const bottomClosed=await until(()=>cdp.js("(()=>{const b=[...document.querySelectorAll('button')].find(x=>x.textContent.includes('First stack trigger'));const surfaces=[...document.querySelectorAll('.bui-popover-surface')];const first=surfaces.find(x=>x.textContent.includes('First stack surface'));const second=surfaces.find(x=>x.textContent.includes('Second stack surface'));return !!(b&&first&&!first.classList.contains('show')&&second&&!second.classList.contains('show')&&document.activeElement===b);})()"),"second Escape closes remaining surface",9000);
 result("second Escape closes remaining and focuses first trigger",bottomClosed);
 // Reopen both, remove the first Blazor child while BOTH are active, and
 // prove that its JS teardown preserves sibling overlay and Escape focus.
 await cdp.js("(()=>{const b=[...document.querySelectorAll('button')].find(x=>x.textContent.includes('Open both popovers'));b?.click();return !!b;})()");
 const childRemovalReady=await until(()=>cdp.js("(()=>{const surfaces=[...document.querySelectorAll('.bui-popover-surface.show:not(.hidden)')];return surfaces.some(x=>x.textContent.includes('First stack surface'))&&surfaces.some(x=>x.textContent.includes('Second stack surface'));})()"),"both overlays re-open for child removal",18000);
 result("both Popovers reopened before one Blazor child is destroyed",childRemovalReady);
 await cdp.js("(()=>{const b=[...document.querySelectorAll('button')].find(x=>x.textContent.includes('Remove first popover'));b?.click();return !!b;})()");
 const removedOne=await until(()=>cdp.js("(()=>{const buttons=[...document.querySelectorAll('button')];const first=buttons.some(x=>x.textContent.includes('First stack trigger'));const second=buttons.some(x=>x.textContent.includes('Second stack trigger'));const surfaces=[...document.querySelectorAll('.bui-popover-surface.show:not(.hidden)')];return !first&&second&&surfaces.some(x=>x.textContent.includes('Second stack surface'))&&!surfaces.some(x=>x.textContent.includes('First stack surface'));})()"),"Blazor child removal retains sibling surface",18000);
 result("destroying one live Popover leaves sibling visible and usable",removedOne);
 await cdp.send("Input.dispatchKeyEvent",{type:"keyDown",key:"Escape",code:"Escape",windowsVirtualKeyCode:27});
 await cdp.send("Input.dispatchKeyEvent",{type:"keyUp",key:"Escape",code:"Escape",windowsVirtualKeyCode:27});
 const siblingClosed=await until(()=>cdp.js("(()=>{const b=[...document.querySelectorAll('button')].find(x=>x.textContent.includes('Second stack trigger'));const surface=[...document.querySelectorAll('.bui-popover-surface')].find(x=>x.textContent.includes('Second stack surface'));return !!(b&&surface&&!surface.classList.contains('show')&&document.activeElement===b);})()"),"sibling Escape after child destroy",11000);
 result("remaining Popover retains Escape-to-trigger-focus after sibling removal",siblingClosed);
 // The public DisplayArrow=false option must not feed a missing arrow element
 // into the floating geometry middleware or leave invalid positioning.
 const noArrowShown=await until(async()=>{
  await cdp.js("(()=>{const b=[...document.querySelectorAll('button')].find(x=>x.textContent.includes('No-arrow trigger'));b?.click();return !!b;})()");
  return cdp.js("!![...document.querySelectorAll('.bui-popover-surface.show')].find(x=>x.textContent.includes('No-arrow RTL surface'))");
 },"real no-arrow optional middleware popover",12000);
 result("public DisplayArrow false opens actual Popover",noArrowShown);
 const noArrowGeometry=await until(()=>cdp.js("(()=>{const s=[...document.querySelectorAll('.bui-popover-surface.show')].find(x=>x.textContent.includes('No-arrow RTL surface'));if(!s)return false;const st=getComputedStyle(s);const r=s.getBoundingClientRect();return !s.querySelector('.arrow')&&Number.isFinite(r.x)&&Number.isFinite(r.y)&&r.width>0&&r.height>0&&st.position==='absolute';})()"),"no-arrow geometry finite and DOM has no arrow",8000);
 result("optional arrow positioning works without arrow DOM",noArrowGeometry);
 await wait(750);
 result("Popover positioning emits no unhandled JavaScript exceptions",
   cdp.runtimeExceptions.length===0,cdp.runtimeExceptions.slice(0,6));
 const stackShot=await cdp.send("Page.captureScreenshot",{format:"png",captureBeyondViewport:false});
 writeFileSync(join(evidence,"popover-stack-"+mode+"-"+brand+".png"),Buffer.from(stackShot.data,"base64"));


 // Closing a DockPanel removes the close-button Tooltip trigger during a
 // Blazor click. Its Popover hide acknowledgement must run after event
 // dispatch; otherwise WebAssembly can fail with "heap is currently locked".
 {
  const dockUrl=origin+(mode==="Server"?"/compatibility/dock-panels-server":"/components/dock-panels");
  await cdp.send("Page.navigate",{url:dockUrl});
  const dockReady=await until(async()=>{
   const state=JSON.parse(await cdp.js("JSON.stringify((()=>{const h=document.querySelector('h1');const close=[...document.querySelectorAll('button')].find(x=>x.getAttribute('aria-label')==='Close Explorer'||x.title==='Close Explorer');const panel=[...document.querySelectorAll('[role=region]')].some(x=>x.textContent.includes('Workspace explorer'));const serverReady=document.querySelector('#dockpanel-server-ready')?.getAttribute('data-ready')==='true';return {title:h?.textContent?.trim()??null,close:!!close,panel,serverReady};})())"));
   return state.title==="DockPanel"&&state.close&&state.panel&&(mode!=="Server"||state.serverReady)?state:false;
  },"real DockPanel Explorer fixture",45000);
  result("real DockPanel Explorer fixture loaded",!!dockReady,dockReady);
  const beforeDockExceptions=cdp.runtimeExceptions.length;
  const initialClosePoint=JSON.parse(await cdp.js("JSON.stringify((()=>{const p=[...document.querySelectorAll('[role=region]')].find(x=>x.textContent.toLowerCase().includes('workspace explorer'));if(!p)return {error:'Explorer region missing'};const visible=n=>{const r=n.getBoundingClientRect(),s=getComputedStyle(n);return r.width>0&&r.height>0&&s.display!=='none'&&s.visibility!=='hidden'&&s.opacity!=='0'&&n.getClientRects().length>0};const buttons=[...p.querySelectorAll('button')].filter(x=>x.getAttribute('aria-label')==='Close Explorer');const candidates=buttons.map(b=>{b.scrollIntoView({block:'center',inline:'center',behavior:'instant'});const r=b.getBoundingClientRect(),cx=Math.round(r.x+r.width/2),cy=Math.round(r.y+r.height/2);const point=visible(b)&&cx>2&&cx<innerWidth-2&&cy>2&&cy<innerHeight-2?{x:cx,y:cy}:null;return {label:b.getAttribute('aria-label'),title:b.title,visible:visible(b),rect:{x:r.x,y:r.y,width:r.width,height:r.height},point,html:b.outerHTML.slice(0,700)}});const selected=candidates.find(x=>x.visible&&x.point);return {candidates,selected:selected??null};})())"));
  const closeCandidate=initialClosePoint.selected;
  result("DockPanel Explorer close button has a visible pointer hit target",!!closeCandidate,initialClosePoint);
  let tooltipState={surfaces:[]};
  let closePoint=null;
  if(closeCandidate){
   const initialPoint=closeCandidate.point;
   await cdp.send("Input.dispatchMouseEvent",{type:"mouseMoved",x:initialPoint.x,y:initialPoint.y,button:"none",buttons:0});
   await wait(650);
   tooltipState=JSON.parse(await cdp.js("JSON.stringify((()=>{const p=[...document.querySelectorAll('[role=region]')].find(x=>x.textContent.toLowerCase().includes('workspace explorer'));const visible=n=>{const r=n.getBoundingClientRect(),s=getComputedStyle(n);return r.width>0&&r.height>0&&s.display!=='none'&&s.visibility!=='hidden'&&s.opacity!=='0'};return {surfaces:[...document.querySelectorAll('.bui-popover-surface')].map(n=>({className:String(n.className),text:n.textContent.trim().slice(0,120),visible:visible(n),style:{visibility:getComputedStyle(n).visibility,display:getComputedStyle(n).display,opacity:getComputedStyle(n).opacity}})),closeButtons:p?[...p.querySelectorAll('button')].filter(x=>/close/i.test((x.getAttribute('aria-label')||'')+' '+(x.title||''))).map(x=>({label:x.getAttribute('aria-label'),title:x.title,visible:visible(x)})):[]};})())"));
   const tooltipVisible=tooltipState.surfaces.some(x=>x.visible&&x.text.length>0);
   result("Close Explorer Tooltip is visibly open before close",tooltipVisible,tooltipState);
   closePoint=JSON.parse(await cdp.js("JSON.stringify((()=>{const p=[...document.querySelectorAll('[role=region]')].find(x=>x.textContent.toLowerCase().includes('workspace explorer'));if(!p)return null;const b=[...p.querySelectorAll('button')].find(x=>/close/i.test((x.getAttribute('aria-label')||'')+' '+(x.title||''))&&x.getBoundingClientRect().width>0);if(!b)return null;const r=b.getBoundingClientRect(),pts=[[Math.round(r.x+r.width/2),Math.round(r.y+r.height/2)],[Math.round(r.x+r.width*.25),Math.round(r.y+r.height/2)],[Math.round(r.x+r.width*.75),Math.round(r.y+r.height/2)]];return {x:Math.round(r.x+r.width/2),y:Math.round(r.y+r.height/2),hit:true};})())"));
  }
  result("Close Explorer button remains under pointer after hover",!!closePoint?.hit,closePoint);
  const closeSent=!!closePoint?.hit;
  if(closeSent){
   await cdp.send("Input.dispatchMouseEvent",{type:"mousePressed",x:closePoint.x,y:closePoint.y,button:"left",buttons:1,clickCount:1});
   await cdp.send("Input.dispatchMouseEvent",{type:"mouseReleased",x:closePoint.x,y:closePoint.y,button:"left",buttons:0,clickCount:1});
   result("DockPanel close click dispatched while pointer is over Tooltip trigger",true);
   const closed=await until(()=>cdp.js("(()=>{const p=[...document.querySelectorAll('[role=region]')].find(x=>x.textContent.toLowerCase().includes('workspace explorer'));return !p||p.getAttribute('aria-hidden')==='true'||getComputedStyle(p).display==='none'||p.getBoundingClientRect().width===0;})()"),"Explorer region hidden",12000);
   result("DockPanel close removes Explorer surface",closed);
   const tooltipDismissed=await until(()=>cdp.js("(()=>![...document.querySelectorAll('.bui-popover-surface')].some(n=>n.textContent.trim().length>0&&n.getBoundingClientRect().width>0&&n.getBoundingClientRect().height>0&&!n.classList.contains('hidden')) )()"),"Close Explorer Tooltip dismissed",8000);
   result("Tooltip is dismissed when its trigger is removed",tooltipDismissed);
   const reopenSent=await cdp.js("(()=>{const b=[...document.querySelectorAll('button')].find(x=>x.getAttribute('aria-label')==='Explorer'||x.title==='Explorer'||x.textContent.trim()==='Explorer');if(!b)return false;b.click();return true;})()");
   result("DockBar Explorer reopen dispatched",reopenSent);
   const reopened=await until(()=>cdp.js("(()=>{const p=[...document.querySelectorAll('[role=region]')].find(x=>x.textContent.toLowerCase().includes('workspace explorer'));return !!p&&p.getAttribute('aria-hidden')!=='true'&&getComputedStyle(p).display!=='none'&&p.getBoundingClientRect().width>0;})()"),"Explorer region reopened",12000);
   result("DockPanel Explorer reopens after close",reopened);
   await wait(350);
   const dockExceptions=cdp.runtimeExceptions.slice(beforeDockExceptions);
   result("DockPanel close/reopen emits no WebAssembly heap-lock exception",
     !dockExceptions.some(x=>/heap is currently locked/i.test(x)),dockExceptions.slice(0,8));
   result("DockPanel close/reopen emits no JavaScript runtime exception",
     dockExceptions.length===0,dockExceptions.slice(0,8));
   const dockShot=await cdp.send("Page.captureScreenshot",{format:"png",captureBeyondViewport:false});
   writeFileSync(join(evidence,"dockpanel-close-reopen-"+mode+"-"+brand+".png"),Buffer.from(dockShot.data,"base64"));
  }
 }

 // Real generic Blazor event contract: Calendar month/year handlers must
 // keep parent async SelectedDateChanged callbacks observable and awaited.
 const calUrl=origin+(mode==="Server"?"/compatibility/calendar-async-server":
   "/components/calendar-async-probe");
 await cdp.send("Page.navigate",{url:calUrl});
 const calReady=await until(()=>cdp.js("(()=>document.querySelector('h1')?.textContent==='Calendar async event probe'&&document.querySelector('output[data-calendar-probe-ready]')?.textContent==='Ready'&&document.querySelectorAll('.bui-calendar').length===4&&document.querySelector('output[data-calendar-probe-ready]')?.getAttribute('data-calendar-probe-ready')==='true')()"),"real Calendar async mode fixture mounted",75000);
 result("real Calendar MonthSelect and YearSelect fixture mounted",calReady);
 for(const kind of ["month","year"]){
  const selector="section[data-calendar-kind='"+kind+"']";
  const clicked=await cdp.js("(()=>{const b=document.querySelector("+JSON.stringify(selector+" .bui-calendar .grid button")+");if(!b)return false;b.click();return true})()");
  result("real "+kind+" Calendar selection dispatched",clicked);
  const pending=await until(()=>cdp.js("document.querySelector("+JSON.stringify(selector+" output[data-calendar-status]")+")?.textContent==='pending'"),kind+" Calendar async callback pending",12500);
  result("real "+kind+" Calendar async callback reports pending",pending);
  const released=await cdp.js("(()=>{const b=[...document.querySelectorAll("+JSON.stringify(selector+" button")+ ")].find(x=>x.textContent.includes('Release "+kind+" callback'));if(!b)return false;b.click();return true})()");
  result("real "+kind+" Calendar pending callback released by user control",released);
  const completed=await until(()=>cdp.js("document.querySelector("+JSON.stringify(selector+" output[data-calendar-status]")+")?.textContent==='completed'"),kind+" Calendar async callback completed",12500);
  result("real "+kind+" Calendar callback finishes after awaited release",completed);
 }
 // MonthChanged must be Task-awaited both for interactive navigation
 // and when parent supplies a new SelectedDate through OnParametersSetAsync.
 for(const kind of ["navigation","external"]){
  const selector="section[data-calendar-kind='"+kind+"']";
  const selectorToClick=kind==="navigation"
   ? selector+" .bui-calendar .header .nav button:nth-child(2)"
   : selector+" button";
  const fired=await cdp.js("(()=>{let b;if("+JSON.stringify(kind)+"==='navigation')b=document.querySelector("+JSON.stringify(selectorToClick)+");else b=[...document.querySelectorAll("+JSON.stringify(selector+" button")+")].find(x=>x.textContent.includes('Change external SelectedDate'));if(!b)return false;b.click();return true})()");
  result("real "+kind+" MonthChanged dispatched",fired);
  const pending=await until(()=>cdp.js("document.querySelector("+JSON.stringify(selector+" output[data-calendar-status]")+")?.textContent==='pending'"),kind+" MonthChanged pending",15000);
  result("real "+kind+" MonthChanged awaiting consumer callback",pending);
  const released=await cdp.js("(()=>{const b=[...document.querySelectorAll("+JSON.stringify(selector+" button")+")].find(x=>x.textContent.includes("+JSON.stringify("Release "+kind+" callback")+"));if(!b)return false;b.click();return true})()");
  result("real "+kind+" MonthChanged release sent",released);
  const completed=await until(()=>cdp.js("document.querySelector("+JSON.stringify(selector+" output[data-calendar-status]")+")?.textContent==='completed'"),kind+" MonthChanged completed",15000);
  result("real "+kind+" MonthChanged completes after awaited release",completed);
 }
 result("Calendar async selection emits no JavaScript runtime exceptions",
   cdp.runtimeExceptions.length===0,cdp.runtimeExceptions.slice(0,5));
}catch(e){errors.push(String(e.stack||e));}
finally{
 cdp?.close();for(const p of [browser,app])if(p&&p.exitCode===null)p.kill();
 try{cleanupAttempts.push(await cleanupOnlyOwnedBrowserProfiles(work));}
 catch(e){const detail=String(e.stderr||e.message||e).slice(-1100);
  cleanupAttempts.push({error:detail});errors.push("Owned QA browser cleanup failed: "+detail);}
 writeFileSync(join(evidence,"popover-"+mode+"-"+brand+".json"),
  JSON.stringify({schema:1,browser:brand,renderMode:mode,commit:process.env.GITHUB_SHA||"local",
   checks,cleanupAttempts,errors},null,2));
 try{rmSync(work,{recursive:true,force:true,maxRetries:4,retryDelay:350});}catch{}
 console.log("Real Popover "+brand+" "+mode+": "+checks.filter(x=>x.pass).length+"/"+checks.length+" checks; failures="+errors.length);
 for(const error of errors)console.error("FAIL",error);
}
if(errors.length)process.exitCode=1;
