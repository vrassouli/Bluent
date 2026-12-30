#!/usr/bin/env node
// #425 real mounted Blazor smoke; screenshots are evidence, not accepted visual parity.
import {spawn,execFileSync} from "node:child_process";
import {mkdtempSync,existsSync,readFileSync,writeFileSync,mkdirSync,rmSync,createReadStream,statSync} from "node:fs";
import {tmpdir} from "node:os";
import {join,resolve,extname,sep} from "node:path";
import {fileURLToPath} from "node:url";
import {createServer} from "node:net";
import {createServer as createHttpServer} from "node:http";
import {inspectV3Png} from "./inspect_v3_png_evidence.mjs";
const root=resolve(fileURLToPath(new URL("../../",import.meta.url)));
const mode=process.env.BLUENT_V3_RENDER_MODE||"Server";
if(!["Server","WASM"].includes(mode))throw Error("Expected Server or WASM");
const browserName=process.env.BLUENT_V3_BROWSER_NAME||"local";
const browserPath=process.env.CHROME_PATH;
if(!browserPath||!existsSync(browserPath))throw Error("Missing installed CHROME_PATH browser");
const work=mkdtempSync(join(tmpdir(),"bluent-v3-425-"));
const dest=resolve(process.env.BLUENT_V3_EVIDENCE_DIR||join(root,"artifacts/v3-browser-evidence"));
mkdirSync(dest,{recursive:true});
async function allocateHostOrigin(){
 return new Promise((resolve,reject)=>{
  const socket=createServer();
  socket.once("error",reject);
  socket.listen(0,"127.0.0.1",()=>{
   const addr=socket.address();
   const port=addr&&typeof addr==="object"?addr.port:0;
   if(!port){socket.close();reject(Error("Could not allocate QA loopback port"));return;}
   socket.close(e=>e?reject(e):resolve("http://127.0.0.1:"+port));
  });
 });
}
let host,url;

let app,browser,cdp,wasmDemoServer=null,wasmDemoOrigin=null;const checks=[],errors=[],browserStartupAttempts=[],cleanupAttempts=[],imageEvidence=[];
let tileLayoutEvidence=null;
const wait=ms=>new Promise(r=>setTimeout(r,ms));
// CSS-computed text vs opaque host surface, narrow scoped test of contrast
// in THIS sample host; not universal WCAG or native OS/AT certification.
function headingHostContrast(foreground,background){
 const rgb=x=>{
  const n=String(x).match(/\d+(?:\.\d+)?/g)?.map(Number)||[];
  return n.length===3||n.length===4&&n[3]===1?n.slice(0,3):null;
 };
 const a=rgb(foreground),b=rgb(background);
 if(!a||!b)return 0;
 const lum=v=>v.map(n=>n/255).map(n=>n<=.04045?n/12.92:((n+.055)/1.055)**2.4)
  .reduce((x,y,i)=>x+y*[.2126,.7152,.0722][i],0);
 const l1=lum(a),l2=lum(b);
 return (Math.max(l1,l2)+.05)/(Math.min(l1,l2)+.05);
}

function assert(label,value,notes){checks.push({label,pass:!!value,notes});if(!value)errors.push(label+" "+JSON.stringify(notes));}
function spawnTracked(cmd,args,cwd=root,env=process.env) {
 const p=spawn(cmd,args,{cwd,env,windowsHide:true,stdio:["ignore","pipe","pipe"]});
 let tail="";for(const stream of [p.stdout,p.stderr])stream.on("data",b=>tail=(tail+String(b)).slice(-6500));
 p.tail=()=>tail;
 // A missing executable or a rejected Windows process launch emits an async
 // "error" event. Preserve it as evidence instead of crashing before JSON.
 p.spawnError=null;
 p.on("error",e=>{p.spawnError=String(e);tail=(tail+" launch error: "+String(e)).slice(-6500);});
 return p;
}
// Chrome/Edge can relaunch or detach its Windows browser process while the
// original spawn() launcher exits with code 0. A child.kill() is insufficient:
// old headless processes then consume resources and block later DevTools ports.
// Clean ONLY this test invocation's generated temporary browser profiles.
function cleanupOwnedBrowserProcesses(profileRoot){
 if(process.platform!=="win32")return {supported:false};
 if(!profileRoot.includes("bluent-v3-425-"))
  throw Error("Refusing browser cleanup outside unique v3 #425 test profile");
 const ps=[
  "$root=$env:BLUENT_V3_425_OWNED_PROFILE",
  "if(-not $root -or $root.IndexOf('bluent-v3-425-') -lt 0){throw 'Unsafe browser cleanup scope'}",
  "$items=@(Get-CimInstance Win32_Process -Filter \"Name='chrome.exe' OR Name='msedge.exe'\" |",
  "Where-Object { $_.CommandLine -and $_.CommandLine.IndexOf($root,[StringComparison]::OrdinalIgnoreCase) -ge 0 })",
  "$killed=0",
  "foreach($item in $items){try{Stop-Process -Id $item.ProcessId -Force -ErrorAction Stop;$killed++}catch{}}",
  "Start-Sleep -Milliseconds 250",
  "$remaining=@(Get-CimInstance Win32_Process -Filter \"Name='chrome.exe' OR Name='msedge.exe'\" |",
  "Where-Object { $_.CommandLine -and $_.CommandLine.IndexOf($root,[StringComparison]::OrdinalIgnoreCase) -ge 0 })",
  "Write-Output \"killed=$killed remaining=$($remaining.Count)\"",
  "if($remaining.Count -gt 0){exit 17}"
 ].join("\n");
 try{
  return {supported:true,output:execFileSync("powershell.exe",
   ["-NoProfile","-NonInteractive","-Command",ps],
   {env:{...process.env,BLUENT_V3_425_OWNED_PROFILE:profileRoot},
    windowsHide:true,encoding:"utf8",timeout:22000}).trim()};
 }catch(e){return {supported:true,error:String(e.stderr||e.message).slice(-2200)};}
}

async function until(fn,label,ms=110000) {
 const end=Date.now()+ms;let last="";
 while(Date.now()<end){try{const r=await fn();if(r)return r;}catch(e){last=String(e);}await wait(300);}
 throw Error("Timeout "+label+" "+last);
}
class CDP {
 constructor(url){this.ws=new WebSocket(url);this.id=0;this.pending=new Map();}
 async open(){
  await new Promise((resolve,reject)=>{
   this.ws.addEventListener("open",resolve,{once:true});this.ws.addEventListener("error",reject,{once:true});
  });
  this.ws.addEventListener("message",event=>{
   const msg=JSON.parse(String(event.data)),p=this.pending.get(msg.id);
   if(!p)return;clearTimeout(p.timer);this.pending.delete(msg.id);
   msg.error?p.reject(Error(JSON.stringify(msg.error))):p.resolve(msg.result||{});
  });
 }
 send(method,params={}){
  const id=++this.id;
  return new Promise((resolve,reject)=>{
   const timer=setTimeout(()=>{this.pending.delete(id);reject(Error("CDP timeout "+method));},20000);
   this.pending.set(id,{resolve,reject,timer});this.ws.send(JSON.stringify({id,method,params}));
  });
 }
 async js(expr){const x=await this.send("Runtime.evaluate",{expression:expr,returnByValue:true,awaitPromise:true});
  if(x.exceptionDetails)throw Error(JSON.stringify(x.exceptionDetails));
  return x.result?.value;
 }
 close(){this.ws?.close();}
}
try {
 host=await allocateHostOrigin();
 url=host+"/compatibility/"+(mode==="Server"?"server":"webassembly");
 console.log("v3 isolated compatibility host origin: "+host);
 const publish=join(work,"app");
 try {
  execFileSync("dotnet",["publish","src/Bluent.UI.Demo.SSR/Bluent.UI.Demo.SSR.csproj","-c","Release","--no-restore","--nologo","-v","quiet","--output",publish],
    {cwd:root,windowsHide:true,timeout:300000,stdio:"pipe"});
 } catch(e){throw Error("Publish failed "+String(e.stderr||e.message).slice(-4500));}
 app=spawnTracked("dotnet",["Bluent.UI.Demo.SSR.dll"],publish,
  {...process.env,ASPNETCORE_ENVIRONMENT:"Production",ASPNETCORE_URLS:host});
 await until(async()=>{
  if(app.spawnError)return "HOST_SPAWN_FAILED";
  if(app.exitCode!==null)return "HOST_EXITED";
  return (await fetch(url,{signal:AbortSignal.timeout(1400)})).ok;
 },"published Blazor app");
 if(app.spawnError||app.exitCode!==null)
  throw Error("Published Blazor host did not start: "+app.tail());
 // A Windows hosted runner can intermittently fail to start a Chromium
 // DevTools port on its first launch. Retry ONLY browser startup (never test
 // assertions) with isolated profiles and retain every failure reason in JSON.
 // If all attempts fail the job still fails, closed and with diagnostics.
 let target=null;
 for(let attempt=1;attempt<=3;attempt++){
  const userData=join(work,"browser-"+attempt);
  const candidate=spawnTracked(browserPath,["--headless=new","--no-sandbox","--disable-gpu","--disable-extensions","--no-first-run",
   "--disable-background-networking","--remote-debugging-port=0","--remote-allow-origins=*",
   "--user-data-dir="+userData,"about:blank"]);
  try{
   const port=await until(()=>{
    const f=join(userData,"DevToolsActivePort");
    if(existsSync(f))return readFileSync(f,"utf8").split(/\r?\n/)[0];
    if(candidate.spawnError)return "FAILED_TO_SPAWN";
    // Chrome on Windows can exit launcher 0 before its detached browser
    // writes DevToolsActivePort seconds later. Keep waiting on exit 0.
    if(candidate.exitCode!==null&&candidate.exitCode!==0)return "FAILED_NONZERO_EXIT";

    return null;
   },"CDP startup attempt "+attempt,33000);
   if(port==="FAILED_TO_SPAWN"||port==="FAILED_NONZERO_EXIT")
    throw Error("Browser launcher failed: "+candidate.tail());
   target=await until(async()=>{
    const list=await (await fetch("http://127.0.0.1:"+port+"/json/list",{signal:AbortSignal.timeout(1800)})).json();
    return list.find(x=>x.type==="page"&&x.webSocketDebuggerUrl);
   },"live CDP target attempt "+attempt,18000);
   browser=candidate;
   browserStartupAttempts.push({attempt,result:"connected"});
   break;
  }catch(e){
   browserStartupAttempts.push({
    attempt,result:"failed",reason:String(e),browserTail:candidate.tail(),
    spawnError:candidate.spawnError,exitCode:candidate.exitCode,
    hadDevToolsPort:existsSync(join(userData,"DevToolsActivePort"))
   });
   if(candidate.exitCode===null)candidate.kill();
   cleanupAttempts.push({phase:"failed-launch",attempt,...cleanupOwnedBrowserProcesses(userData)});
   await wait(700);
  }
 }
 if(!target)throw Error("All 3 actual Chromium DevTools startup attempts failed: "+
   JSON.stringify(browserStartupAttempts).slice(-6500));
 cdp=new CDP(target.webSocketDebuggerUrl);
 await cdp.open();await cdp.send("Page.enable");await cdp.send("Runtime.enable");
 // Hosted Windows images can report a system-level reduced-motion preference.
 // Establish a deterministic normal-motion baseline before the first document
 // navigation; the #667 acceptance block explicitly switches to reduce later.
 await cdp.send("Emulation.setEmulatedMedia",{features:[{name:"prefers-reduced-motion",value:"no-preference"}]});
 // #667: capture real CSS animation events before first paint.
 await cdp.send("Page.addScriptToEvaluateOnNewDocument",{source:`(() => {
  window.__v3DemoDocumentId = String(performance.timeOrigin) + ":" + Math.random();
  window.__v3DemoEntranceEvents = [];
  document.addEventListener("animationstart", event => {
   const target = event.target;
   const targetClass = target instanceof Element
    ? (typeof target.className === "string" ? target.className : target.className?.baseVal ?? "")
    : "";
   window.__v3DemoEntranceEvents.push({ name: event.animationName, targetClass });
  }, true);
 })();`});
 await cdp.send("Page.navigate",{url});
 await until(()=>cdp.js("(()=>{const p=document.querySelector('[data-testid=observed-renderer]');return !!(p&&p.textContent.includes('"+(mode==="Server"?"Server":"WebAssembly")+"')&&document.querySelector('#compatibility-input'));})()"),"Blazor prerender mounted",90000);
 // Static prerender markup is visible before an InteractiveServer circuit or
 // WebAssembly renderer has attached its delegated event handlers. Never send
 // input until the fixture's first interactive OnAfterRender has completed.
 await until(()=>cdp.js("document.documentElement.getAttribute('data-bluent-compatibility-interactive')==='true'"),
  "interactive Blazor renderer ready",90000);

 const initial=await cdp.js("(()=>({mode:document.querySelector('[data-testid=observed-renderer]')?.textContent,button:[...document.querySelectorAll('button')].some(x=>x.textContent.includes('Increment')),hasLabel:!!document.querySelector('label[for=compatibility-input]')}))()");
 assert("real renderer and Button",initial.mode?.includes(mode==="WASM"?"WebAssembly":mode)&&initial.button,initial);
 await cdp.js("(()=>{const b=[...document.querySelectorAll('button')].find(x=>x.textContent?.trim()==='Increment');b?.scrollIntoView({block:'center',behavior:'instant'});return !!b;})()");
 await wait(120);
 const initialPointer=await cdp.js("(()=>{const b=[...document.querySelectorAll('button')].find(x=>x.textContent?.trim()==='Increment');if(!b)return null;const r=b.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;window.__v3InitialButtonClicks=[];b.addEventListener('click',e=>window.__v3InitialButtonClicks.push({trusted:e.isTrusted,detail:e.detail,button:e.button}),{capture:true});const target=document.elementFromPoint(x,y);return {x,y,hit:target?.closest('button')===b,disabled:b.disabled,connected:b.isConnected,viewport:{width:innerWidth,height:innerHeight},target:target?.tagName||null};})()");
 assert("initial real pointer hit test targets Increment",initialPointer?.hit===true&&!initialPointer?.disabled&&initialPointer?.connected===true,initialPointer);
 if(!initialPointer?.hit||initialPointer.disabled||!initialPointer.connected)throw Error("Unsafe initial Button pointer target");
 await cdp.send("Input.dispatchMouseEvent",{type:"mouseMoved",x:initialPointer.x,y:initialPointer.y});
 await cdp.send("Input.dispatchMouseEvent",{type:"mousePressed",button:"left",buttons:1,x:initialPointer.x,y:initialPointer.y,clickCount:1});
 await cdp.send("Input.dispatchMouseEvent",{type:"mouseReleased",button:"left",buttons:0,x:initialPointer.x,y:initialPointer.y,clickCount:1});
 const clicked=await until(async()=>{
  const evidence=await cdp.js("(()=>({count:Number(document.querySelector('[data-testid=event-count]')?.textContent?.match(/\\d+/)?.[0]??-1),clicks:window.__v3InitialButtonClicks||[]}))()");
  return evidence.count===1&&evidence.clicks.length===1&&evidence.clicks[0].trusted===true?evidence:null;
 },"initial real pointer Blazor callback",30000);
 assert("trusted pointer click updates real Blazor component state exactly once",
  clicked?.count===1&&clicked?.clicks?.length===1&&clicked?.clicks?.[0]?.trusted===true,clicked);
 const inputSetup=await cdp.js("(()=>{const x=document.querySelector('#compatibility-input');x.focus();x.setSelectionRange(0,x.value.length);window.__v3InputEvents=[];x.addEventListener('input',e=>window.__v3InputEvents.push({trusted:e.isTrusted,inputType:e.inputType,bubbles:e.bubbles,composed:e.composed,cancelable:e.cancelable,data:e.data,value:x.value}),{capture:true});return {focused:document.activeElement===x,initial:x.value}})()");
 const nativeTextKeys=[
  {key:"v",code:"KeyV",vk:86,text:"v"},
  {key:"3",code:"Digit3",vk:51,text:"3"},
  {key:"-",code:"Minus",vk:189,text:"-"},
  {key:"q",code:"KeyQ",vk:81,text:"q"},
  {key:"a",code:"KeyA",vk:65,text:"a"},
 ];
 for(const key of nativeTextKeys){
  await cdp.send("Input.dispatchKeyEvent",{type:"keyDown",key:key.key,code:key.code,text:key.text,unmodifiedText:key.text,windowsVirtualKeyCode:key.vk,nativeVirtualKeyCode:key.vk});
  await cdp.send("Input.dispatchKeyEvent",{type:"keyUp",key:key.key,code:key.code,windowsVirtualKeyCode:key.vk,nativeVirtualKeyCode:key.vk});
 }
 const value=await cdp.js("document.querySelector('#compatibility-input')?.value");
 const bound=await until(()=>cdp.js("document.querySelector('[data-testid=bound-value]')?.textContent.includes('v3-qa')"),"live bound field",30000).catch(()=>false);
 const inputEvidence=await cdp.js("(()=>({events:window.__v3InputEvents||[],bound:document.querySelector('[data-testid=bound-value]')?.textContent,focused:document.activeElement?.id}))()");
 assert("two-way TextField binding receives trusted native text input",inputSetup.focused&&value==="v3-qa"&&bound&&inputEvidence.events.some(e=>e.trusted&&e.inputType==="insertText"),{inputSetup,value,bound,inputEvidence});
 assert("two-way TextField binding",initial.hasLabel&&value==="v3-qa"&&bound);
 // #667 shared Demo page entrance acceptance. Older task branches may predate
 // this feature; they keep the generic compatibility smoke but skip this block.
 const hasSharedEntrance=await cdp.js("!!document.querySelector('.demo-page-transition-content')");
 const transitionRoute=mode==='Server'?'/compatibility/issue-667-server-route':'/compatibility/issue-667-wasm-route';
 const originalRoute=mode==='WASM'?'/compatibility/issue-667-wasm-entry':url.replace(host,'');
 if(hasSharedEntrance){
  if(mode==='WASM'){
   // The compatibility host's root Routes component is static SSR. Its
   // InteractiveWebAssembly page is an isolated island, not a client-side
   // Router. Keep the generic #425 checks above on that host, but verify #667
   // against the real standalone Demo WASM app and its root WebAssembly Router.
   const wasmPublish=join(work,'demo-wasm');
   try{
    execFileSync('dotnet',['publish','src/Bluent.UI.Demo/Bluent.UI.Demo.csproj','-c','Release','--no-restore','--nologo','-v','quiet','--output',wasmPublish],
     {cwd:root,windowsHide:true,timeout:300000,stdio:'pipe'});
   }catch(e){throw Error('Standalone Demo WASM publish failed '+String(e.stderr||e.message).slice(-4500));}
   const staticRoot=resolve(join(wasmPublish,'wwwroot'));
   const indexFile=join(staticRoot,'index.html');
   if(!existsSync(indexFile))throw Error('Standalone Demo WASM publish has no wwwroot/index.html');
   const indexHtml=readFileSync(indexFile,'utf8');
   if(!indexHtml.includes('<base href="/Bluent/"'))throw Error('Unexpected published Demo WASM base href');
   // The public deployment uses /Bluent/ (GitHub Pages). The isolated loopback
   // acceptance host uses / so browser route assertions exercise app paths.
   writeFileSync(indexFile,indexHtml.replace('<base href="/Bluent/"','<base href="/"'));
   // Do not serve compressed pre-rewrite copies of index.html.
   rmSync(indexFile+'.br',{force:true});rmSync(indexFile+'.gz',{force:true});
   wasmDemoOrigin=await allocateHostOrigin();
   const contentTypes={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.mjs':'text/javascript; charset=utf-8',
    '.css':'text/css; charset=utf-8','.json':'application/json; charset=utf-8','.wasm':'application/wasm',
    '.webmanifest':'application/manifest+json','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg',
    '.jpeg':'image/jpeg','.ico':'image/x-icon','.woff':'font/woff','.woff2':'font/woff2'};
   wasmDemoServer=createHttpServer((request,response)=>{
    try{
     const requestPath=decodeURIComponent(new URL(request.url||'/',wasmDemoOrigin).pathname);
     let file=resolve(staticRoot,requestPath.replace(/^\/+/,''));
     if(file!==staticRoot&&!file.startsWith(staticRoot+sep)){response.writeHead(403);response.end();return;}
     if(!existsSync(file)||!statSync(file).isFile()){
      if(!extname(requestPath))file=indexFile;
      else{response.writeHead(404);response.end();return;}
     }
     const accepted=String(request.headers['accept-encoding']||'');
     let servedFile=file,contentEncoding=null;
     if(accepted.includes('br')&&existsSync(file+'.br')){servedFile=file+'.br';contentEncoding='br';}
     else if(accepted.includes('gzip')&&existsSync(file+'.gz')){servedFile=file+'.gz';contentEncoding='gzip';}
     const sourcePath=contentEncoding?file:servedFile;
     response.writeHead(200,{'content-type':contentTypes[extname(sourcePath)]||'application/octet-stream',
      'cache-control':'no-cache','vary':'Accept-Encoding',...(contentEncoding?{'content-encoding':contentEncoding}:{})});
     const stream=createReadStream(servedFile);
     stream.on('error',()=>{if(!response.headersSent)response.writeHead(500);response.end();});
     stream.pipe(response);
    }catch(error){response.writeHead(400);response.end(String(error));}
   });
   const endpoint=new URL(wasmDemoOrigin);
   await new Promise((resolve,reject)=>{wasmDemoServer.once('error',reject);wasmDemoServer.listen(Number(endpoint.port),endpoint.hostname,resolve);});
   const demoEntryUrl=wasmDemoOrigin+originalRoute;
   const response=await fetch(demoEntryUrl,{signal:AbortSignal.timeout(10000)});
   if(!response.ok||!(await response.text()).includes('<base href="/"'))throw Error('Standalone Demo WASM static host did not serve its SPA entry point');
   await cdp.send('Network.setBypassServiceWorker',{bypass:true});
   await cdp.send('Page.navigate',{url:demoEntryUrl});
   await until(()=>cdp.js("!!document.querySelector('[data-testid=issue667-route-entry-ready]')&&!!document.querySelector('.demo-page-transition-content')"),
    'real standalone Demo WASM Router entry route ready',90000);
  }
  const readEntrance=()=>cdp.js(`(() => {
   const wrapper=document.querySelector('.demo-page-transition');
   const content=document.querySelector('.demo-page-transition-content');
   const style=content?getComputedStyle(content):null;
   const events=(window.__v3DemoEntranceEvents||[]).filter(e=>
    e.targetClass.includes('demo-page-transition-content'));
   return {wrapperCount:document.querySelectorAll('.demo-page-transition').length,
    wrapper:!!wrapper,content:!!content,classes:content?.className||'',
    direction:style?.direction||null,animationName:style?.animationName||'none',
    animationDuration:style?.animationDuration||'0s',reducedMotion:matchMedia('(prefers-reduced-motion: reduce)').matches,events};
  })()`);
  const waitForEntrance=async label=>{
   try{
    return await until(async()=>{
     const state=await readEntrance();
     return state.events.length>=2?state:null;
    },label,15000);
   }catch(error){
    const diagnostic=await cdp.js(`(() => ({state:(() => {const e=document.querySelector('.demo-page-transition-content');const s=e?getComputedStyle(e):null;return {className:e?.className||null,animationName:s?.animationName||null,animationDuration:s?.animationDuration||null,direction:s?.direction||null,visible:!!(e&&e.getClientRects().length)};})(),
     stylesheets:[...document.styleSheets].map(x=>x.href).filter(Boolean),durationToken:getComputedStyle(document.documentElement).getPropertyValue('--durationFast'),
     events:window.__v3DemoEntranceEvents||[]}))()`);
    throw new Error(`${error.message}; animation diagnostics=${JSON.stringify(diagnostic)}`);
   }
  };
  const assertEntrancePair=(label,state,slideName)=>{
   const names=state.events.map(e=>e.name).sort();
   assert(label,state.wrapperCount===1&&state.wrapper&&state.content&&
    state.classes.split(/\s+/).includes('anim-slide-in-end')&&
    state.classes.split(/\s+/).includes('anim-fade-in')&&
    names.length===2&&names.includes('fade-in')&&names.includes(slideName)&&
    state.animationDuration.split(',').every(x=>parseFloat(x)>0),state);
  };

  const directEntrance=await waitForEntrance('Issue #667 direct-load entrance');
  assertEntrancePair('Issue #667 direct load plays exactly fade + logical slide',directEntrance,'slide-in-right');

  // A full browser refresh must create a new document and replay one entrance.
  const previousDocumentId=await cdp.js('window.__v3DemoDocumentId');
  await cdp.send('Page.reload',{ignoreCache:true});
  await until(async()=>{
   try{const id=await cdp.js('window.__v3DemoDocumentId');return id&&id!==previousDocumentId?id:null;}
   catch{return null;}
  },'Issue #667 browser refresh document replaced',30000);
  await until(()=>mode==='WASM'
   ?cdp.js("!!document.querySelector('[data-testid=issue667-route-entry-ready]')&&!!document.querySelector('.demo-page-transition-content')")
   :cdp.js("document.documentElement.getAttribute('data-bluent-compatibility-interactive')==='true'"),
   'Issue #667 refresh renderer ready',90000);
  const refreshEntrance=await waitForEntrance('Issue #667 refresh entrance');
  assertEntrancePair('Issue #667 browser refresh replays exactly one entrance pair',refreshEntrance,'slide-in-right');

  // Query-only changes preserve the routed page and stable transition wrapper; no entrance animation is replayed.
  await cdp.js(`window.__v3DemoPreviousContent=document.querySelector('.demo-page-transition-content');
   window.__v3DemoEntranceEvents=[];
   window.Blazor.navigateTo(location.pathname+'?issue667Query=1');`);
  await until(()=>cdp.js("location.search.includes('issue667Query=1')"),'Issue #667 query-only navigation',15000);
  await wait(250);
  const queryState=await cdp.js(`(() => ({sameNode:document.querySelector('.demo-page-transition-content')===window.__v3DemoPreviousContent,
   events:(window.__v3DemoEntranceEvents||[]).filter(e=>e.targetClass.includes('demo-page-transition-content'))}))()`);
  assert('Issue #667 query-only navigation keeps the same page node and does not replay',
   queryState.sameNode&&queryState.events.length===0,queryState);

  // Fragment-only changes also preserve the routed page and stable transition wrapper.
  await cdp.js(`window.__v3DemoPreviousContent=document.querySelector('.demo-page-transition-content');
   window.__v3DemoEntranceEvents=[];
   window.Blazor.navigateTo(location.pathname+location.search+'#issue667Hash=1');`);
  await until(()=>cdp.js("location.hash==='#issue667Hash=1'"),'Issue #667 fragment-only navigation',15000);
  await wait(250);
  const hashState=await cdp.js(`(() => ({sameNode:document.querySelector('.demo-page-transition-content')===window.__v3DemoPreviousContent,
   events:(window.__v3DemoEntranceEvents||[]).filter(e=>e.targetClass.includes('demo-page-transition-content'))}))()`);
  assert('Issue #667 fragment-only navigation keeps the same page node and does not replay',
   hashState.sameNode&&hashState.events.length===0,hashState);

  // The SSR host's Routes root is static SSR, so an InteractiveServer page
  // changes route with a full document navigation. The WASM host owns an
  // interactive client router and must replace only the keyed page subtree.
  const navigateServerDocument=async(targetRoute,label)=>{
   const previousDocumentId=await cdp.js('window.__v3DemoDocumentId');
   const routeMarker=targetRoute===transitionRoute?'[data-testid=issue667-route-ready]':'#compatibility-input';
   const requiresInteractive=targetRoute===originalRoute;
   await cdp.send('Page.navigate',{url:new URL(targetRoute,url).href});
   return await until(async()=>{
    try{
     const state=await cdp.js(`(() => ({documentId:window.__v3DemoDocumentId,path:location.pathname,
      routeReady:!!document.querySelector(${JSON.stringify(routeMarker)}),
      interactive:document.documentElement.getAttribute('data-bluent-compatibility-interactive')==='true'}))()`);
     return state.documentId&&state.documentId!==previousDocumentId&&state.path===targetRoute&&
      state.routeReady&&(!requiresInteractive||state.interactive)?{...state,documentChanged:true}:null;
    }catch{return null;}
   },label,90000);
  };

  if(mode==='Server'){
   const serverRoute=await navigateServerDocument(transitionRoute,'Issue #667 Server full-document route navigation');
   const serverRouteEntrance=await waitForEntrance('Issue #667 Server route entrance');
   assertEntrancePair('Issue #667 Server navigation renders one shared entrance pair',serverRouteEntrance,'slide-in-right');
   assert('Issue #667 Server path change replaces the browser document',serverRoute.documentChanged===true,serverRoute);
  }else{
   await cdp.js(`window.__v3DemoPreviousTransition=document.querySelector('.demo-page-transition-content');
    window.__v3DemoPreviousRouteContent=document.querySelector('#compatibility-input');
    window.__v3DemoEntranceEvents=[];
    setTimeout(() => window.Blazor.navigateTo(${JSON.stringify(transitionRoute)}), 0);`);
   await until(()=>cdp.js(`location.pathname===${JSON.stringify(transitionRoute)}&&
    !!document.querySelector('#compatibility-input')&&!!document.querySelector('[data-testid=observed-renderer]')&&
    !!document.querySelector('[data-testid=issue667-route-ready]')&&
    document.querySelector('.demo-page-transition-content')===window.__v3DemoPreviousTransition&&
    window.__v3DemoPreviousRouteContent&&!window.__v3DemoPreviousRouteContent.isConnected&&
    document.querySelector('#compatibility-input')!==window.__v3DemoPreviousRouteContent`),
    'Issue #667 Router replaces page content and preserves the stable transition wrapper',90000);
   const internalReplacement=await cdp.js(`(() => ({
    wrapperStable:document.querySelector('.demo-page-transition-content')===window.__v3DemoPreviousTransition,
    previousPageDetached:!!window.__v3DemoPreviousRouteContent&&!window.__v3DemoPreviousRouteContent.isConnected,
    nextPageRendered:!!document.querySelector('#compatibility-input')&&document.querySelector('#compatibility-input')!==window.__v3DemoPreviousRouteContent
   }))()`);
   assert('Issue #667 route change replaces only the page content, not the transition wrapper',
    internalReplacement.wrapperStable&&internalReplacement.previousPageDetached&&internalReplacement.nextPageRendered,internalReplacement);
   const internalEntrance=await waitForEntrance('Issue #667 internal route entrance');
   assertEntrancePair('Issue #667 internal route plays exactly one entrance pair on the stable wrapper',internalEntrance,'slide-in-right');
  }

  // RTL must switch the logical end slide from right to left. WASM can verify
  // an actual client-side entrance; the SSR host verifies the live CSS cascade
  // because its route transitions are full document navigations.
  if(mode==='Server'){
   const rtlState=await cdp.js(`(() => {document.documentElement.dir='rtl';const e=document.querySelector('.demo-page-transition-content');const s=e?getComputedStyle(e):null;return {direction:s?.direction||null,animationName:s?.animationName||'none',animationDuration:s?.animationDuration||'0s'};})()`);
   const rtlNames=rtlState.animationName.split(',').map(x=>x.trim());
   assert('Issue #667 Server RTL cascade selects the logical leftward slide',
    rtlState.direction==='rtl'&&rtlNames.includes('fade-in')&&rtlNames.includes('slide-in-left')&&
    rtlState.animationDuration.split(',').every(x=>parseFloat(x)>0),rtlState);
  }else{
   await cdp.js(`document.documentElement.dir='rtl';
    window.__v3DemoPreviousTransition=document.querySelector('.demo-page-transition-content');
    window.__v3DemoPreviousRouteContent=document.querySelector('#compatibility-input');
    window.__v3DemoEntranceEvents=[];setTimeout(() => window.Blazor.navigateTo(${JSON.stringify(originalRoute)}), 0);`);
   await until(()=>cdp.js(`location.pathname===${JSON.stringify(originalRoute)}&&!!document.querySelector('#compatibility-input')&&
    !!document.querySelector('[data-testid=issue667-route-entry-ready]')&&
    document.querySelector('.demo-page-transition-content')===window.__v3DemoPreviousTransition&&
    window.__v3DemoPreviousRouteContent&&!window.__v3DemoPreviousRouteContent.isConnected&&
    document.querySelector('#compatibility-input')!==window.__v3DemoPreviousRouteContent`),
    'Issue #667 RTL route replaces page content and preserves the stable wrapper',90000);
   const rtlReplacement=await cdp.js(`(() => ({wrapperStable:document.querySelector('.demo-page-transition-content')===window.__v3DemoPreviousTransition,
    previousPageDetached:!!window.__v3DemoPreviousRouteContent&&!window.__v3DemoPreviousRouteContent.isConnected,
    nextPageRendered:!!document.querySelector('#compatibility-input')&&document.querySelector('#compatibility-input')!==window.__v3DemoPreviousRouteContent}))()`);
   assert('Issue #667 RTL route change replaces page content without remounting the transition wrapper',
    rtlReplacement.wrapperStable&&rtlReplacement.previousPageDetached&&rtlReplacement.nextPageRendered,rtlReplacement);
   const rtlEntrance=await waitForEntrance('Issue #667 RTL entrance');
   assertEntrancePair('Issue #667 RTL entrance uses the logical leftward slide',rtlEntrance,'slide-in-left');
   assert('Issue #667 RTL host direction reaches animated content',rtlEntrance.direction==='rtl',rtlEntrance);
  }

  // Reduced motion removes CSS animation entirely, including the slide.
  await cdp.send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
  if(mode==='Server'){
   await navigateServerDocument(originalRoute,'Issue #667 Server reduced-motion full-document navigation');
  }else{
   await cdp.js(`window.__v3DemoPreviousTransition=document.querySelector('.demo-page-transition-content');
    window.__v3DemoPreviousRouteContent=document.querySelector('#compatibility-input');
    window.__v3DemoEntranceEvents=[];setTimeout(() => window.Blazor.navigateTo(${JSON.stringify(transitionRoute)}), 0);`);
   await until(()=>cdp.js(`location.pathname===${JSON.stringify(transitionRoute)}&&
    !!document.querySelector('#compatibility-input')&&!!document.querySelector('[data-testid=observed-renderer]')&&
    !!document.querySelector('[data-testid=issue667-route-ready]')&&
    document.querySelector('.demo-page-transition-content')===window.__v3DemoPreviousTransition&&
    window.__v3DemoPreviousRouteContent&&!window.__v3DemoPreviousRouteContent.isConnected&&
    document.querySelector('#compatibility-input')!==window.__v3DemoPreviousRouteContent`),
    'Issue #667 reduced-motion route replaces page content and preserves the stable wrapper',90000);
   const reducedRouteReplacement=await cdp.js(`(() => ({wrapperStable:document.querySelector('.demo-page-transition-content')===window.__v3DemoPreviousTransition,
    previousPageDetached:!!window.__v3DemoPreviousRouteContent&&!window.__v3DemoPreviousRouteContent.isConnected,
    nextPageRendered:!!document.querySelector('#compatibility-input')&&document.querySelector('#compatibility-input')!==window.__v3DemoPreviousRouteContent}))()`);
   assert('Issue #667 reduced-motion route replaces only page content',
    reducedRouteReplacement.wrapperStable&&reducedRouteReplacement.previousPageDetached&&reducedRouteReplacement.nextPageRendered,reducedRouteReplacement);
  }
  await wait(300);
  const reducedEntrance=await readEntrance();
  assert('Issue #667 reduced motion disables all page entrance animation',
   reducedEntrance.wrapperCount===1&&reducedEntrance.animationName==='none'&&
   reducedEntrance.reducedMotion===true&&reducedEntrance.events.length===0,reducedEntrance);

  // Restore normal motion and the original LTR compatibility fixture before
  // continuing the established shared compatibility, AX and viewport probes.
  await cdp.send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'no-preference'}]});
  if(mode==='Server'){
   const previousDocumentId=await cdp.js('window.__v3DemoDocumentId');
   await cdp.send('Page.reload',{ignoreCache:true});
   await until(async()=>{
    try{
     const state=await cdp.js(`(() => ({documentId:window.__v3DemoDocumentId,
      interactive:document.documentElement.getAttribute('data-bluent-compatibility-interactive')==='true'}))()`);
     return state.documentId&&state.documentId!==previousDocumentId&&state.interactive?state:null;
    }catch{return null;}
   },'Issue #667 restored Server compatibility document',90000);
  }else{
   await cdp.js(`document.documentElement.dir='ltr';window.__v3DemoPreviousTransition=document.querySelector('.demo-page-transition-content');
    window.__v3DemoPreviousRouteContent=document.querySelector('#compatibility-input');
    window.__v3DemoEntranceEvents=[];setTimeout(() => window.Blazor.navigateTo(${JSON.stringify(originalRoute)}), 0);`);
   await until(()=>cdp.js(`location.pathname===${JSON.stringify(originalRoute)}&&!!document.querySelector('#compatibility-input')&&
    !!document.querySelector('[data-testid=issue667-route-entry-ready]')&&
    document.querySelector('.demo-page-transition-content')===window.__v3DemoPreviousTransition&&
    window.__v3DemoPreviousRouteContent&&!window.__v3DemoPreviousRouteContent.isConnected&&
    document.querySelector('#compatibility-input')!==window.__v3DemoPreviousRouteContent`),
    'Issue #667 restore original route without remounting the transition wrapper',90000);
  }
  const restoredEntrance=await waitForEntrance('Issue #667 restored LTR entrance');
  assertEntrancePair('Issue #667 restored compatibility host uses its normal LTR entrance',restoredEntrance,'slide-in-right');
  if(mode==='WASM'){
   // Return to the original InteractiveWebAssembly compatibility fixture so
   // the remainder of the shared #425 keyboard/AX/viewport suite stays intact.
   await cdp.send('Page.navigate',{url});
   await until(()=>cdp.js("document.documentElement.getAttribute('data-bluent-compatibility-interactive')==='true'"),
    'Issue #667 restored generic WebAssembly compatibility fixture',90000);
  }
  console.log('Issue #667 real-browser transition acceptance: direct, refresh, query, route, RTL, reduced-motion passed.');
 }else{
  console.log('Issue #667 transition checks skipped: this task branch predates the shared Demo page entrance.');
 }

 const focus=await cdp.js("(()=>{const x=document.querySelector('#compatibility-input');x.focus();return document.activeElement===x&&x.getBoundingClientRect().width>0;})()");
 assert("native input focus",focus);
 await cdp.send("Input.dispatchKeyEvent",{type:"keyDown",key:"Tab",code:"Tab",windowsVirtualKeyCode:9});
 await cdp.send("Input.dispatchKeyEvent",{type:"keyUp",key:"Tab",code:"Tab",windowsVirtualKeyCode:9});
 const tab=await cdp.js("(()=>{const b=[...document.querySelectorAll('button')].find(x=>x.textContent?.trim()==='Increment');return {left:document.activeElement?.id!=='compatibility-input',visible:document.activeElement?.getBoundingClientRect().width>0,incrementFocused:document.activeElement===b,focusVisible:b?.matches(':focus-visible')};})()");
 assert("keyboard Tab leaves input",tab.left&&tab.visible,tab);
 assert("keyboard Tab focuses actual Bluent Increment button",tab.incrementFocused,tab);
 assert("keyboard Tab enables native Button focus-visible modality",tab.focusVisible===true,tab);
 // Use genuine CDP keyboard events: keyDown must include text for Chromium's
 // native button Enter activation; JS .click() would conceal broken behavior.
 const enterBefore=await cdp.js("Number(document.querySelector('[data-testid=event-count]')?.textContent?.match(/\\d+/)?.[0]||-1)");
 const enterSetup=await cdp.js("(()=>{const b=[...document.querySelectorAll('button')].find(x=>x.textContent?.trim()==='Increment');window.__v3EnterEvents={keydown:[],keyup:[],clicks:[]};for(const type of ['keydown','keyup'])b.addEventListener(type,e=>window.__v3EnterEvents[type].push({key:e.key,trusted:e.isTrusted,defaultPrevented:e.defaultPrevented}),{capture:true});b.addEventListener('click',e=>window.__v3EnterEvents.clicks.push({trusted:e.isTrusted,detail:e.detail,defaultPrevented:e.defaultPrevented}),{capture:true});return {id:b.id,focused:document.activeElement===b,disabled:b.disabled,connected:b.isConnected}})()");
 await cdp.send("Input.dispatchKeyEvent",{type:"keyDown",key:"Enter",code:"Enter",text:"\r",unmodifiedText:"\r",windowsVirtualKeyCode:13,nativeVirtualKeyCode:13});
 await cdp.send("Input.dispatchKeyEvent",{type:"keyUp",key:"Enter",code:"Enter",windowsVirtualKeyCode:13,nativeVirtualKeyCode:13});
 const observed=await until(async()=>{const n=await cdp.js("Number(document.querySelector('[data-testid=event-count]')?.textContent?.match(/\\d+/)?.[0]||-1)");return n!==enterBefore?n:null;},"real native Enter callback response",15000).catch(()=>null);
 const enterEvidence=await cdp.js("(()=>({count:Number(document.querySelector('[data-testid=event-count]')?.textContent?.match(/\\d+/)?.[0]||-1),activeId:document.activeElement?.id,buttonConnected:[...document.querySelectorAll('button')].some(x=>x.textContent?.trim()==='Increment'),events:window.__v3EnterEvents}))()");
 assert("Enter invokes actual Bluent Button callback exactly once",enterSetup.focused&&observed===enterBefore+1&&enterEvidence.count===enterBefore+1&&enterEvidence.events?.clicks?.length===1&&enterEvidence.events.clicks[0].trusted,{enterBefore,observed,enterSetup,enterEvidence});
 // Pointer modality must first leave the keyboard-focused Button. A
 // mouse click on the *same already-keyboard-focused Button* may legitimately
 // retain focus-visible per browser heuristics; that is not a defect.
 await cdp.js("document.querySelector('label[for=compatibility-input]').scrollIntoView({block:'center',behavior:'instant'})");
 await wait(150);
 const labelHit=await cdp.js("(()=>{const l=document.querySelector('label[for=compatibility-input]'),r=l.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;return {x,y,hit:document.elementFromPoint(x,y)?.closest('label')===l}})()");
 assert("real pointer targets editable field label before Button",labelHit.hit===true,labelHit);
 if(!labelHit.hit)throw Error("Unsafe pointer target on field label");
 await cdp.send("Input.dispatchMouseEvent",{type:"mousePressed",button:"left",buttons:1,x:labelHit.x,y:labelHit.y,clickCount:1});
 await cdp.send("Input.dispatchMouseEvent",{type:"mouseReleased",button:"left",buttons:0,x:labelHit.x,y:labelHit.y,clickCount:1});
 const fieldPointerFocus=await cdp.js("document.activeElement?.id==='compatibility-input'");
 assert("pointer click transfers native focus to TextField",fieldPointerFocus);
 // A real pointer click must not inherit the old keyboard-only state.
 // Use hit testing to avoid navigating elsewhere after a scroll.
 await cdp.js("(()=>{const b=[...document.querySelectorAll('button')].find(x=>x.textContent?.trim()==='Increment');b.scrollIntoView({block:'center',behavior:'instant'})})()");
 await wait(200);
 const pointer=await cdp.js("(()=>{const b=[...document.querySelectorAll('button')].find(x=>x.textContent?.trim()==='Increment'),r=b.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;return {x,y,hit:document.elementFromPoint(x,y)?.closest('button')===b}})()");
 assert("real pointer hit test targets Increment button",pointer.hit===true,pointer);
 if(!pointer.hit)throw Error("Unsafe pointer target in live keyboard QA");
 const pointerBefore=await cdp.js("Number(document.querySelector('[data-testid=event-count]')?.textContent?.match(/\\d+/)?.[0]||-1)");
 const pointerSetup=await cdp.js("(()=>{const b=[...document.querySelectorAll('button')].find(x=>x.textContent?.trim()==='Increment');window.__v3PointerEvents=[];for(const type of ['pointerdown','mousedown','pointerup','mouseup','click'])b.addEventListener(type,e=>window.__v3PointerEvents.push({type,trusted:e.isTrusted,button:e.button,buttons:e.buttons,detail:e.detail,defaultPrevented:e.defaultPrevented}),{capture:true});return {focused:document.activeElement===b,disabled:b.disabled,connected:b.isConnected}})()");
 await cdp.send("Input.dispatchMouseEvent",{type:"mousePressed",button:"left",buttons:1,x:pointer.x,y:pointer.y,clickCount:1});
 await cdp.send("Input.dispatchMouseEvent",{type:"mouseReleased",button:"left",buttons:0,x:pointer.x,y:pointer.y,clickCount:1});
 const pointerAfter=await until(async()=>{const n=await cdp.js("Number(document.querySelector('[data-testid=event-count]')?.textContent?.match(/\\d+/)?.[0]||-1)");return n===enterBefore+2?n:null;},"real pointer Blazor callback",9000);
 const pointerEventEvidence=await cdp.js("window.__v3PointerEvents||[]");
 const pointerModality=await cdp.js("(()=>{const b=[...document.querySelectorAll('button')].find(x=>x.textContent?.trim()==='Increment');return {active:document.activeElement===b,focusVisible:b?.matches(':focus-visible')}})()");
 assert("real pointer activates Bluent Button exactly once",pointerSetup.connected&&!pointerSetup.disabled&&pointerBefore===enterBefore+1&&pointerAfter===enterBefore+2&&pointerEventEvidence.filter(e=>e.type==="click").length===1&&pointerEventEvidence.find(e=>e.type==="click")?.trusted,{enterBefore,pointerBefore,pointerAfter,pointerSetup,pointerEventEvidence});
 assert("real pointer does not masquerade as keyboard Button focus-visible",pointerModality.active&&pointerModality.focusVisible===false,pointerModality);
 // Keep the later viewport/contrast screenshot grid independent of
 // scroll introduced by the keyboard/pointer fixture.
 await cdp.js("window.scrollTo({top:0,left:0,behavior:'instant'})");
 await wait(180);
 // Inspect the ACTUAL Chromium accessibility tree, not DOM attributes alone.
 // This baseline does not substitute for named screen-reader/OS AT testing.
 await cdp.send("Accessibility.enable");
 const ax=await cdp.send("Accessibility.getFullAXTree");
 const exposed=ax.nodes.filter(n=>!n.ignored).map(n=>({
  role:n.role?.value||"",name:n.name?.value||""
 }));
 const axButton=exposed.find(n=>n.role==="button"&&n.name==="Increment");
 const axField=exposed.find(n=>(n.role==="textbox"||n.role==="text field")&&n.name==="Bound value");
 // Connect the AX role to the exact counter DOM node by backendNodeId;
 // AX status nodes are allowed an empty computed name with text children.
 const documentNode=await cdp.send("DOM.getDocument",{depth:1});
 const counterDom=await cdp.send("DOM.querySelector",{nodeId:documentNode.root.nodeId,selector:"[data-testid=event-count]"});
 const counterDescription=await cdp.send("DOM.describeNode",{nodeId:counterDom.nodeId});
 const axStatus=ax.nodes.find(n=>!n.ignored&&n.backendDOMNodeId===counterDescription.node.backendNodeId&&n.role?.value==="status");
 assert("AX tree names real Increment button",!!axButton,
   {match:axButton||null,buttons:exposed.filter(n=>n.role==="button").slice(0,7)});
 assert("AX tree exposes TextField with Bound value accessible name",!!axField,
   {match:axField||null,textboxes:exposed.filter(n=>n.role.includes("text")).slice(0,8)});
 assert("AX tree maps live counter DOM node to status role",!!axStatus,
   {statusId:counterDescription.node.backendNodeId,matchedRole:axStatus?.role?.value||null});
 const screenshots=[[320,"light","ltr"],[320,"dark","rtl"],[768,"light","rtl"],[768,"dark","ltr"],[1280,"light","ltr"],[1280,"dark","rtl"]];
 for(const [width,theme,direction] of screenshots){
  await cdp.send("Emulation.setDeviceMetricsOverride",{width,height:820,deviceScaleFactor:1,mobile:false});
  const result=await cdp.js("(()=>{const h=document.documentElement;h.dataset.buiTheme='"+theme+"';h.dir='"+direction+"';"+
   "const title=document.querySelector('h1'),main=document.querySelector('main'),box=title?.getBoundingClientRect(),"+
   "link=document.querySelector('[data-testid=\"compatibility-link\"]'),range=document.createRange();"+
   "if(title)range.selectNodeContents(title);"+
   "const rows=title?[...range.getClientRects()].map(r=>({top:r.top,bottom:r.bottom})):[];"+
   "return {w:innerWidth,dir:h.dir,theme:h.dataset.buiTheme,heading:!!title,main:!!main,"+
   "color:title?getComputedStyle(title).color:null,surface:main?getComputedStyle(main).backgroundColor:null,"+
   "linkColor:link?getComputedStyle(link).color:null,titleRows:rows,"+
   "headingBox:box?{x:box.x,y:box.y,w:box.width,h:box.height}:null};})()");
  assert("responsive "+width+" "+theme+" "+direction,result.w===width&&result.main&&result.heading&&result.dir===direction&&result.theme===theme,result);
  const ratio=headingHostContrast(result.color,result.surface),r=result.headingBox;
  assert("compatibility host foreground-to-surface contrast "+width+" "+theme+" "+direction,
    ratio>=4.5&&r&&r.x>=-1&&r.y>=-1&&r.x+r.w<=width+1&&r.y<820,
    {ratio,foreground:result.color,background:result.surface,rect:r});
  const linkRatio=headingHostContrast(result.linkColor,result.surface);
  assert("compatibility link text to host contrast "+width+" "+theme+" "+direction,
    linkRatio>=4.5,
    {ratio:linkRatio,foreground:result.linkColor,background:result.surface});
  const rows=(result.titleRows||[]).filter((row,i,list)=>list.findIndex(item=>Math.abs(item.top-row.top)<.5)===i);
  assert("multiline mobile heading does not overlap "+width+" "+theme+" "+direction,
    rows.length>=1&&rows.every((row,i)=>i===0||row.top>=rows[i-1].bottom-.8),
    {rows});
  await wait(150);
  const shot=await cdp.send("Page.captureScreenshot",{format:"png",captureBeyondViewport:false});
  const filename=mode.toLowerCase()+"-"+browserName+"-"+width+"-"+theme+"-"+direction+".png";
  const bytes=Buffer.from(shot.data,"base64");
  writeFileSync(join(dest,filename),bytes);
  // Validate actual PNG pixels, not just a screenshot name or CDP success.
  // This is artifact integrity only; not human accepted Penpot/pixel parity.
  const inspection=inspectV3Png(bytes,{width,height:820});
  imageEvidence.push({filename,theme,direction,...inspection});
  assert("PNG evidence integrity "+width+" "+theme+" "+direction,
    inspection.uniqueSampleColors>=4,inspection);
 }
 // #425 REAL CSS text-scaling reflow. This is NOT browser zoom or
 // system text scaling; the test never changes global Windows settings.
 const originalRootSize=await cdp.js("document.documentElement.style.fontSize");
 try{
  for(const percent of [200,400]){
   await cdp.send("Emulation.setDeviceMetricsOverride",
     {width:320,height:820,deviceScaleFactor:1,mobile:false});
   const result=await cdp.js("(()=>{document.documentElement.style.fontSize='"+percent+"%';"+
     "const sel=['h1','#compatibility-input','[data-testid=event-count]',"+
     "'a','[data-testid=popover-trigger]','[data-testid=tooltip-trigger]'];"+
     "const elements=sel.map(name=>{const e=document.querySelector(name),r=e?.getBoundingClientRect();"+
     "return {name,exists:!!e,x:r?.x,right:r?.right,width:r?.width};});"+
     "const canvases=[...document.querySelectorAll('canvas')].map(e=>{const r=e.getBoundingClientRect(),p=e.parentElement,pr=p?.getBoundingClientRect();return {x:r.x,right:r.right,width:r.width,parentWidth:pr?.width};});"+
     "return {viewport:innerWidth,scrollWidth:document.documentElement.scrollWidth,"+
     "rootFontSize:getComputedStyle(document.documentElement).fontSize,elements,canvases};})()");
   const chartFits=result.canvases.length>0&&result.canvases.every(canvas=>
     canvas.width>0&&canvas.parentWidth>0&&canvas.width<=canvas.parentWidth+1&&
     canvas.x>=-1&&canvas.right<=321);
   const reflow=result.viewport===320&&result.scrollWidth<=321&&
     result.elements.every(e=>e.exists&&e.width>0&&e.x>=-1&&e.right<=321)&&chartFits;
   assert("CSS 200/400 percent text scaling no horizontal clipping "+percent,reflow,result);
  }
 }finally{
  await cdp.js("document.documentElement.style.fontSize="+JSON.stringify(originalRootSize));
  await cdp.send("Emulation.setDeviceMetricsOverride",
    {width:1280,height:820,deviceScaleFactor:1,mobile:false});
 }
 await cdp.send("Emulation.setEmulatedMedia",{features:[{name:"forced-colors",value:"active"},{name:"prefers-reduced-motion",value:"reduce"}]});
 const media=await cdp.js("(()=>({forced:matchMedia('(forced-colors: active)').matches,reduced:matchMedia('(prefers-reduced-motion: reduce)').matches}))()");
 assert("forced-colors/reduced-motion emulation",media.forced&&media.reduced,media);
 const contrastShot=await cdp.send("Page.captureScreenshot",{format:"png",captureBeyondViewport:false});
 const contrastFilename=mode.toLowerCase()+"-"+browserName+"-rtl-emulated-contrast.png";
 const contrastBytes=Buffer.from(contrastShot.data,"base64");
 writeFileSync(join(dest,contrastFilename),contrastBytes);
 const contrastEvidence=inspectV3Png(contrastBytes,{width:1280,height:820});
 imageEvidence.push({filename:contrastFilename,theme:"dark",direction:"rtl",
   emulatedForcedColors:true,emulatedReducedMotion:true,...contrastEvidence});
 assert("browser-emulated contrast PNG evidence integrity",contrastEvidence.uniqueSampleColors>=4,contrastEvidence);
 assert("7 distinct screenshots captured for intended scenarios",
   imageEvidence.length===7&&new Set(imageEvidence.map(x=>x.sha256)).size===7,
   {count:imageEvidence.length,unique:new Set(imageEvidence.map(x=>x.sha256)).size});

 // Issue #481 component-specific smoke. The shared public showcase is exercised
 // in InteractiveServer; a lightweight fixture using the same TileLayout
 // component/API is exercised in InteractiveWebAssembly. This is deliberately
 // separate from the generic Button/TextField compatibility smoke above.
 try{
  const tileRoute=host+(mode==="Server"
   ? "/compatibility/tile-layouts-server"
   : "/compatibility/tile-layouts-wasm");
  await cdp.send("Page.navigate",{url:tileRoute});
  const ready=await until(async()=>await cdp.js(
   "document.querySelector('[data-testid=\\\"tile-layout-interactive-ready\\\"]')?.dataset.ready==='true'"),
   "TileLayout "+mode+" page hydrated",110000);
  assert("TileLayout interactive readiness marker",ready===true,{route:tileRoute,ready});

  const tileSelect=async(id,value)=>{
   const changed=await cdp.js("(()=>{const e=document.getElementById("+JSON.stringify(id)+");if(!e)return false;"+
    "const setter=Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype,'value').set;"+
    "setter.call(e,"+JSON.stringify(value)+");e.dispatchEvent(new Event('change',{bubbles:true}));return true;})()");
   assert("TileLayout control exists: "+id,changed===true,{id,value});
  };
  const initial=await cdp.js("(()=>{const r=document.querySelector('[data-testid=\\\"tile-layout-playground\\\"]');"+
   "const f=document.querySelector('.tile-layout-playground-frame,.tile-layout-wasm-frame');"+
   "return {count:r?.children.length,min:document.getElementById('tile-min-width')?.value,"+
   "gap:document.getElementById('tile-gap')?.value,direction:document.getElementById('tile-direction')?.value,"+
   "frameDirection:f?.dir,rootClass:r?.className,rootRole:r?.getAttribute('role'),tabIndex:r?.getAttribute('tabindex')};})()");
  assert("TileLayout starts with 18 caller-owned children",initial.count===18,initial);
  assert("TileLayout default min width and gap",initial.min==="300px"&&initial.gap==="1rem",initial);
  assert("TileLayout remains a non-interactive generic layout wrapper",initial.rootRole===null&&initial.tabIndex===null,initial);

  await tileSelect("tile-count","48");
  await until(async()=>await cdp.js("document.querySelector('[data-testid=\\\"tile-layout-playground\\\"]')?.children.length===48"),
    "TileLayout 48 live children",25000);
  assert("TileLayout selection re-renders 48 children",await cdp.js("document.querySelector('[data-testid=\\\"tile-layout-playground\\\"]')?.children.length===48"),
    {expected:48});

  await tileSelect("tile-min-width","360px");
  await until(async()=>await cdp.js("getComputedStyle(document.querySelector('[data-testid=\\\"tile-layout-playground\\\"]')).getPropertyValue('--tile-cell-width').trim()==='360px'"),
    "TileLayout min-width callback",25000);
  await tileSelect("tile-gap","24px");
  await until(async()=>await cdp.js("getComputedStyle(document.querySelector('[data-testid=\\\"tile-layout-playground\\\"]')).gap==='24px'"),
    "TileLayout gap callback",25000);
  const configured=await cdp.js("(()=>{const r=document.querySelector('[data-testid=\\\"tile-layout-playground\\\"]');"+
   "return {width:getComputedStyle(r).getPropertyValue('--tile-cell-width').trim(),gap:getComputedStyle(r).gap,"+
   "columns:getComputedStyle(r).gridTemplateColumns,children:r.children.length};})()");
  assert("TileLayout live CSS length parameters update the grid",configured.width==="360px"&&configured.gap==="24px"&&configured.children===48,configured);

  await tileSelect("tile-direction","rtl");
  await until(async()=>await cdp.js("document.querySelector('.tile-layout-playground-frame,.tile-layout-wasm-frame')?.dir==='rtl'"),
    "TileLayout RTL host direction",25000);
  const rtl=await cdp.js("(()=>{const r=document.querySelector('[data-testid=\\\"tile-layout-playground\\\"]'),f=document.querySelector('.tile-layout-playground-frame,.tile-layout-wasm-frame');"+
   "const title=e=>e.querySelector('h2,h3')?.textContent.trim();return {dir:f?.dir,computed:getComputedStyle(r).direction,"+
   "first:[...r.children].slice(0,2).map(title),count:r.children.length};})()");
  assert("TileLayout RTL follows the host without reordering children",rtl.dir==="rtl"&&rtl.computed==="rtl"&&rtl.first[0]==="Workspace 1"&&rtl.first[1]==="Workspace 2",rtl);

  const firstTileFocus=await cdp.js("(()=>{const b=[...document.querySelectorAll('.tile-layout-demo-action,.tile-layout-wasm-action')];if(b.length<2)return false;b[0].focus();return document.activeElement===b[0];})()");
  assert("TileLayout first native child action receives focus",firstTileFocus===true,{firstTileFocus});
  await cdp.send("Input.dispatchKeyEvent",{type:"keyDown",key:"Tab",code:"Tab",windowsVirtualKeyCode:9});
  await cdp.send("Input.dispatchKeyEvent",{type:"keyUp",key:"Tab",code:"Tab",windowsVirtualKeyCode:9});
  const nextTileFocus=await cdp.js("(()=>{const b=[...document.querySelectorAll('.tile-layout-demo-action,.tile-layout-wasm-action')];return b.length>1&&document.activeElement===b[1];})()");
  assert("TileLayout native Tab order follows child DOM order",nextTileFocus===true,{nextTileFocus});

  const actionClick=await cdp.js("(()=>{const b=[...document.querySelectorAll('.tile-layout-demo-action,.tile-layout-wasm-action')].find(x=>x.textContent.trim()==='Open workspace 12');"+
   "if(!b)return false;b.scrollIntoView({block:'center',inline:'center'});b.click();return true;})()");
  assert("TileLayout child action exists",actionClick===true,{workspace:12});
  const selection=await until(async()=>await cdp.js("document.querySelector('[data-testid=\\\"tile-layout-selection\\\"]')?.textContent.trim()==='Selected workspace 12.'"),
    "TileLayout child click callback",20000);
  assert("TileLayout child event reaches its consumer callback",selection===true,{selected:await cdp.js("document.querySelector('[data-testid=\\\"tile-layout-selection\\\"]')?.textContent.trim()")});

  const desktop=await cdp.js("(()=>{const r=document.querySelector('[data-testid=\\\"tile-layout-playground\\\"]'),f=document.querySelector('.tile-layout-playground-frame,.tile-layout-wasm-frame');return {viewport:innerWidth,documentScroll:document.documentElement.scrollWidth,frame:{width:f.getBoundingClientRect().width,scroll:f.scrollWidth,client:f.clientWidth},root:{width:r.getBoundingClientRect().width,scroll:r.scrollWidth,client:r.clientWidth,count:r.children.length,columns:getComputedStyle(r).gridTemplateColumns,gap:getComputedStyle(r).gap}};})()");
  assert("TileLayout desktop has no own horizontal overflow",desktop.documentScroll<=desktop.viewport+1&&desktop.frame.scroll<=desktop.frame.client+1&&desktop.root.scroll<=desktop.root.client+1,desktop);

  await cdp.send("Emulation.setDeviceMetricsOverride",{width:320,height:820,deviceScaleFactor:1,mobile:false});
  await wait(180);
  const mobile=await cdp.js("(()=>{const r=document.querySelector('[data-testid=\\\"tile-layout-playground\\\"]'),n=document.querySelector('[data-testid=\\\"tile-layout-narrow\\\"]'),f=document.querySelector('.tile-layout-playground-frame,.tile-layout-wasm-frame');const b=e=>({width:e.getBoundingClientRect().width,client:e.clientWidth,scroll:e.scrollWidth,columns:getComputedStyle(e).gridTemplateColumns});return {viewport:innerWidth,documentScroll:document.documentElement.scrollWidth,frame:b(f),root:b(r),narrowParent:b(n.parentElement),narrow:b(n),count:r.children.length,direction:f.dir,tableResponsive:(()=>{const e=document.querySelector('.tile-layout-page .table-responsive');if(!e)return null;const rect=e.getBoundingClientRect();return {x:Math.round(rect.x*10)/10,right:Math.round(rect.right*10)/10,width:Math.round(rect.width*10)/10,client:e.clientWidth,scroll:e.scrollWidth,overflowX:getComputedStyle(e).overflowX};})(),selection:document.querySelector('[data-testid=\\\"tile-layout-selection\\\"]')?.textContent.trim()};})()");
  assert("TileLayout 320px layout does not create document or container overflow",mobile.documentScroll<=321&&mobile.frame.scroll<=mobile.frame.client+1&&mobile.root.scroll<=mobile.root.client+1&&mobile.narrow.scroll<=mobile.narrow.client+1,mobile);
  assert("TileLayout configured 360px minimum clamps within narrow parent",parseFloat(mobile.narrow.columns)<=mobile.narrow.client+1&&mobile.narrow.width<=mobile.narrowParent.client+1,mobile);
  assert("TileLayout RTL child order remains source order on mobile",mobile.direction==="rtl"&&mobile.count===48,mobile);

  const ax=await cdp.send("Accessibility.getFullAXTree");
  const namedAction=ax.nodes.filter(n=>!n.ignored&&n.role?.value==="button"&&n.name?.value==="Open workspace 12");
  const hasGridRole=ax.nodes.some(n=>!n.ignored&&["grid","listbox"].includes(n.role?.value));
  assert("TileLayout exposes native child button name in AX tree",namedAction.length>0,{count:namedAction.length});
  assert("TileLayout does not invent an interactive grid/listbox AX role",!hasGridRole,{hasGridRole});

  await tileSelect("tile-direction","ltr");
  await until(async()=>await cdp.js("document.querySelector('.tile-layout-playground-frame,.tile-layout-wasm-frame')?.dir==='ltr'"),"TileLayout LTR host direction",25000);
  await tileSelect("tile-count","18");
  await until(async()=>await cdp.js("document.querySelector('[data-testid=\\\"tile-layout-playground\\\"]')?.children.length===18"),"TileLayout reset child count",25000);
  await tileSelect("tile-min-width","300px");
  await tileSelect("tile-gap","1rem");
  await until(async()=>await cdp.js("getComputedStyle(document.querySelector('[data-testid=\\\"tile-layout-playground\\\"]')).gap==='16px'"),"TileLayout reset CSS dimensions",25000);
  const tileLayoutImages=[];
  for(const item of [{width:1280,height:820,name:"desktop"},{width:320,height:820,name:"mobile"}]){
   await cdp.send("Emulation.setDeviceMetricsOverride",{width:item.width,height:item.height,deviceScaleFactor:1,mobile:false});
   await wait(120);
   const screenshot=await cdp.send("Page.captureScreenshot",{format:"png",captureBeyondViewport:false});
   const bytes=Buffer.from(screenshot.data,"base64");
   const filename="tile-layout-"+mode.toLowerCase()+"-"+browserName.toLowerCase()+"-"+item.name+".png";
   writeFileSync(join(dest,filename),bytes);
   const inspection=inspectV3Png(bytes,{width:item.width,height:item.height});
   tileLayoutImages.push({filename,...inspection});
   assert("TileLayout "+item.name+" PNG integrity",inspection.uniqueSampleColors>=4,inspection);
  }
  assert("TileLayout desktop/mobile screenshots are distinct",new Set(tileLayoutImages.map(x=>x.sha256)).size===2,tileLayoutImages);
  tileLayoutEvidence={route:tileRoute,mode,browser:browserName,initial,configured,rtl,selection:await cdp.js("document.querySelector('[data-testid=\\\"tile-layout-selection\\\"]')?.textContent.trim()"),desktop,mobile,accessibility:{namedActionCount:namedAction.length,hasGridRole},screenshots:tileLayoutImages};
  writeFileSync(join(dest,"tile-layout-"+mode.toLowerCase()+"-"+browserName.toLowerCase()+".json"),JSON.stringify({schema:1,...tileLayoutEvidence},null,2));
 }catch(e){errors.push("TileLayout component browser probe failed: "+String(e.stack||e).slice(-5000));}
 // #425 NATIVE browser site zoom, not CSS root font scaling or CDP emulated
 // viewport. Launch two dedicated Chromium profiles with persisted per-host
 // zoom preferences and run the same actual published Blazor component page.
 // Any settled horizontal document overflow (including a Chart.js canvas)
 // remains a HARD failure. Two extra PNGs and JSON per real browser mode.
 try{
  const nativeZoomLog=execFileSync(process.execPath,
   ["scripts/quality/probe_v3_native_site_zoom.mjs"],
   {cwd:root,env:{...process.env,
     BLUENT_V3_ZOOM_APP_URL:url,
     BLUENT_V3_ZOOM_EVIDENCE_DIR:dest,
     BLUENT_V3_BROWSER_NAME:browserName},
    // The full browser matrix includes two native zoom profiles and scoped
     // Windows process-tree cleanup; allow that bounded cleanup to finish.
     windowsHide:true,encoding:"utf8",timeout:240000,maxBuffer:1024*1024});
  console.log(nativeZoomLog.trim());
  const zoom=JSON.parse(readFileSync(join(dest,"native-site-zoom-"+browserName+"-"+mode+".json"),"utf8"));
  for(const entry of zoom.results||[]){
   for(const test of entry.checks||[]){
    assert("native site zoom "+entry.factor+"00%: "+test.name,test.pass,test.detail);
   }
  }
  assert("actual Chromium 200/400 native zoom has two PNGs and no settled overflow",
    zoom.results?.length===2&&zoom.results.every(x=>x.screenshot?.png&&x.screenshot?.bytes>1000&&x.documentOverflowPx<=1&&(x.cleanup?.supported===false||x.cleanup?.includes("remaining=0"))),
    {results:zoom.results?.map(x=>({factor:x.factor,screenshot:x.screenshot,overflow:x.documentOverflowPx,cleanup:x.cleanup})),errors:zoom.errors});
 }catch(e){
  errors.push("Native site zoom runner failed: "+String(e.stderr||e.message).slice(-3800));
 }

} catch(e){errors.push(String(e.stack||e));}
finally{
 writeFileSync(join(dest,mode.toLowerCase()+"-"+browserName+".json"),
  JSON.stringify({schema:1,mode,browser:browserName,hostOrigin:host||null,wasmDemoOrigin:wasmDemoOrigin||null,commit:process.env.GITHUB_SHA||"local",browserStartupAttempts,imageEvidence,checks,errors,tileLayoutEvidence},null,2));
 cdp?.close();
 if(wasmDemoServer)await new Promise(resolve=>wasmDemoServer.close(()=>resolve()));
 for(const p of [browser,app])if(p&&p.exitCode===null)p.kill();
 cleanupAttempts.push({phase:"final",...cleanupOwnedBrowserProcesses(work)});
 const cleanupError=cleanupAttempts.find(x=>x.error);
 if(cleanupError)errors.push("Owned browser cleanup failed: "+JSON.stringify(cleanupError));
 // Write again to preserve actual cleanup evidence, not just test assertions.
 writeFileSync(join(dest,mode.toLowerCase()+"-"+browserName+".json"),
  JSON.stringify({schema:1,mode,browser:browserName,hostOrigin:host||null,wasmDemoOrigin:wasmDemoOrigin||null,commit:process.env.GITHUB_SHA||"local",
   browserStartupAttempts,cleanupAttempts,imageEvidence,checks,errors,tileLayoutEvidence},null,2));
 try{rmSync(work,{recursive:true,force:true,maxRetries:4,retryDelay:300});}catch{}
 console.log("Blazor "+mode+" "+browserName+": "+checks.filter(x=>x.pass).length+"/"+checks.length+" checks, "+errors.length+" errors");
 for(const error of errors)console.error("FAIL",error);
}
// Issue #544: reuse this existing, base-branch PR-triggered Chrome/Edge x Server/WASM matrix.
// GITHUB_HEAD_REF is populated only for pull_request runs; keep every other PR unchanged.
const issue544Run = process.env.GITHUB_HEAD_REF === "v3/issue-544-containers" || process.env.GITHUB_REF_NAME === "v3/issue-544-containers";
if(issue544Run) {
 try {
  const containersOutput=execFileSync(process.execPath,
   ["scripts/quality/probe_v3_containers_host.mjs"],
   {cwd:root,env:{...process.env,
     BLUENT_CONTAINERS_EVIDENCE_DIR:join(dest,"containers-host")},
    windowsHide:true,encoding:"utf8",timeout:420000,maxBuffer:4*1024*1024});
  console.log(containersOutput.trim());
 }catch(e){
  const detail=(String(e.stdout||"")+"\\n"+String(e.stderr||e.message)).slice(-8000);
  errors.push("Containers host dedicated browser acceptance failed: "+detail);
  console.error("FAIL Containers host dedicated browser acceptance:",detail);
 }
}
if(errors.length)process.exitCode=1;
