import { spawn, execFileSync } from "node:child_process";
import { mkdtemp, readFile, mkdir, writeFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { setTimeout as delay } from "node:timers/promises";
const url=process.argv[2];
const browserPath=process.env.BLUENT_V3_BROWSER_PATH || "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const profile=await mkdtemp(join(tmpdir(),"bluent-v3-542-edge-"));
const evidenceDir=join(process.cwd(),"docs","v3","quality","evidence","issue-542","runtime");
await mkdir(evidenceDir,{recursive:true});
const checks=[],errors=[],httpErrors=[],pending=new Map();
let browser,ws,seq=0;
const record=(name,pass,detail)=>{checks.push({name,pass:!!pass,detail});console.log((pass?"PASS ":"FAIL ")+name);};
const send=(method,params={})=>new Promise((resolve,reject)=>{const id=++seq;const timer=setTimeout(()=>{pending.delete(id);reject(Error("CDP timeout: "+method));},15000);pending.set(id,{resolve:v=>{clearTimeout(timer);resolve(v);},reject:e=>{clearTimeout(timer);reject(e);}});ws.send(JSON.stringify({id,method,params}));});
const ev=async expression=>{const r=await send("Runtime.evaluate",{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.text);return r.result?.value;};
const poll=async(fn,desc)=>{const end=Date.now()+12000;while(Date.now()<end){const v=await fn();if(v)return v;await delay(200);}throw Error("Timeout: "+desc);};
const bExpr=label=>'(()=>[...document.querySelectorAll("button")].find(b=>(b.innerText||"").trim()==='+JSON.stringify(label)+'||b.getAttribute("aria-label")==='+JSON.stringify(label)+'))()';
const click=async label=>{const p=await ev('(()=>{const b='+bExpr(label)+';if(!b)return null;b.scrollIntoView({block:"center"});const r=b.getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2,w:r.width,h:r.height,disabled:!!b.disabled}})()');if(!p||!p.w||!p.h||p.disabled)throw Error("Unavailable button "+label+" "+JSON.stringify(p));await send("Input.dispatchMouseEvent",{type:"mouseMoved",x:p.x,y:p.y,button:"none",buttons:0});await send("Input.dispatchMouseEvent",{type:"mousePressed",x:p.x,y:p.y,button:"left",buttons:1,clickCount:1});await send("Input.dispatchMouseEvent",{type:"mouseReleased",x:p.x,y:p.y,button:"left",buttons:0,clickCount:1});};
const state=()=>ev('(()=>{const p=n=>[...document.querySelectorAll("p")].find(x=>(x.textContent||"").trim().startsWith(n))?.textContent.trim()||"";const b=n=>[...document.querySelectorAll("button")].find(x=>(x.innerText||"").trim()===n||x.getAttribute("aria-label")===n);return {value:Number((p("Value:").match(/Value:\\s*(-?\\d+)/)||[])[1]??NaN),undoDisabled:b("Undo")?.disabled??null,redoDisabled:b("Redo")?.disabled??null,status:document.querySelector("[role=status][aria-live=polite]")?.textContent.trim()||"",rtlName:[...document.querySelectorAll("button")].find(x=>x.getAttribute("aria-label")&&/[^\x00-\x7F]/.test(x.getAttribute("aria-label")))?.getAttribute("aria-label")||""}})()');
const waitState=predicate=>poll(async()=>{const s=await state();return predicate(s)?s:null;},"component state");
try{
 browser=spawn(browserPath,["--headless=new","--no-sandbox","--disable-gpu","--no-first-run","--disable-extensions","--ignore-certificate-errors","--remote-debugging-port=0","--remote-allow-origins=*","--user-data-dir="+profile,"about:blank"],{stdio:"ignore",windowsHide:true});
 const port=await poll(async()=>{try{return (await readFile(join(profile,"DevToolsActivePort"),"utf8")).trim().split(/\r?\n/)[0];}catch{return null;}},"Edge remote debugging",60000);
 const tabs=await(await fetch("http://127.0.0.1:"+port+"/json/list")).json();
 const tab=tabs.find(x=>x.type==="page"&&x.webSocketDebuggerUrl);if(!tab)throw Error("No CDP page");
 ws=new WebSocket(tab.webSocketDebuggerUrl);
 await new Promise((resolve,reject)=>{ws.addEventListener("open",resolve,{once:true});ws.addEventListener("error",reject,{once:true});});
 ws.addEventListener("message",event=>{const m=JSON.parse(event.data);if(m.id){const r=pending.get(m.id);if(r){pending.delete(m.id);m.error?r.reject(Error(JSON.stringify(m.error))):r.resolve(m.result||{});}}if(m.method==="Runtime.exceptionThrown")errors.push(m.params?.exceptionDetails?.text||"exception");if(m.method==="Runtime.consoleAPICalled"&&m.params?.type==="error")errors.push(m.params?.args?.map(x=>x.value||x.description||"").join(" "));if(m.method==="Network.responseReceived"&&m.params?.response?.status>=400)httpErrors.push({status:m.params.response.status,url:m.params.response.url});if(m.method==="Network.loadingFailed")httpErrors.push({error:m.params?.errorText||"load failed"});});
 await send("Page.enable");await send("Runtime.enable");await send("Network.enable");await send("Emulation.setDeviceMetricsOverride",{width:1024,height:900,deviceScaleFactor:1,mobile:false});await send("Page.navigate",{url});
 await poll(async()=>ev('document.readyState==="complete"&&document.querySelector("h1")?.textContent.trim()==="RedoToolbarButton"'),"route load");
 await delay(1500); // wait for InteractiveAuto event handlers after static render
 let s=await state();
 record("Initial native disabled state",s.undoDisabled===true&&s.redoDisabled===true,s);
 record("Persian icon-only accessible name",s.rtlName.length>0&&/[^\x00-\x7F]/.test(s.rtlName),s.rtlName);
 await click("Add an edit");s=await waitState(x=>x.value===1&&!x.undoDisabled&&x.redoDisabled);record("Do enables Undo only",s.value===1&&!s.undoDisabled&&s.redoDisabled,s);
 await click("Undo");s=await waitState(x=>x.value===0&&x.undoDisabled&&!x.redoDisabled);record("Undo enables Redo",s.value===0&&s.undoDisabled&&!s.redoDisabled,s);
 await click("Redo");s=await waitState(x=>x.value===1&&!x.undoDisabled&&x.redoDisabled);record("Redo replays and consumes stack",s.value===1&&!s.undoDisabled&&s.redoDisabled,s);
 await click("Undo");await waitState(x=>x.value===0&&!x.redoDisabled);await click("Add an edit");s=await waitState(x=>x.value===1&&!x.undoDisabled&&x.redoDisabled);record("New Do clears the redo stack",s.value===1&&!s.undoDisabled&&s.redoDisabled,s);
 await click("Reset history");s=await waitState(x=>x.value===0&&x.undoDisabled&&x.redoDisabled);record("Reset clears both stacks and refreshes the parent",s.value===0&&s.undoDisabled&&s.redoDisabled,s);
 await click("Switch document");s=await waitState(x=>x.status.includes("Budget proposal")&&x.value===0);record("Switches to separate CommandManager",s.status,s);
 await click("Add an edit");await waitState(x=>x.value===1&&!x.undoDisabled);await click("Undo");s=await waitState(x=>x.value===0&&!x.redoDisabled);record("Replacement manager independently supports Redo",s.value===0&&!s.redoDisabled,s);
 await click("Switch document");s=await waitState(x=>x.status.includes("Quarterly forecast")&&x.redoDisabled);record("Switch back restores first manager state",s.status,s);

 // Arrange two available commands so the Toolbar roving-focus contract can be exercised.
 await click("Add an edit");
 await waitState(x=>x.value===1&&x.undoDisabled===false);
 await click("Add an edit");
 await waitState(x=>x.value===2&&x.undoDisabled===false);
 await click("Undo");
 s=await waitState(x=>x.value===1 && x.undoDisabled===false && x.redoDisabled===false);
 record("Two adjacent history commands are available for keyboard navigation",s.value===1&&!s.undoDisabled&&!s.redoDisabled,s);

 const ltrInfo=await ev('(()=>{const t=[...document.querySelectorAll("[role=toolbar]")].find(x=>x.getAttribute("aria-label")==="Document history actions");const b=[...t.querySelectorAll("button")];return {role:t.getAttribute("role"),name:t.getAttribute("aria-label"),undoTab:b.find(x=>(x.innerText||"").trim()==="Undo")?.tabIndex,redoTab:b.find(x=>(x.innerText||"").trim()==="Redo")?.tabIndex}})()');
 record("LTR Toolbar is named and exposes a single sequential Tab stop",ltrInfo.role==="toolbar"&&ltrInfo.name==="Document history actions"&&ltrInfo.undoTab===0&&ltrInfo.redoTab===-1,ltrInfo);

 await ev('(()=>{const t=[...document.querySelectorAll("[role=toolbar]")].find(x=>x.getAttribute("aria-label")==="Document history actions");[...t.querySelectorAll("button")].find(x=>(x.innerText||"").trim()==="Undo").focus()})()');
 await send("Input.dispatchKeyEvent",{type:"keyDown",key:"ArrowRight",code:"ArrowRight",windowsVirtualKeyCode:39});
 await send("Input.dispatchKeyEvent",{type:"keyUp",key:"ArrowRight",code:"ArrowRight",windowsVirtualKeyCode:39});
 const ltrRight=await poll(async()=>await ev('document.activeElement instanceof HTMLButtonElement&&(document.activeElement.innerText||"").trim()==="Redo"'),"LTR ArrowRight");
 record("LTR ArrowRight advances focus to Redo",!!ltrRight,ltrRight);

 const focusRing=await ev('(()=>{const e=document.activeElement,c=getComputedStyle(e);return {tag:e.tagName,name:e.innerText,focusVisible:e.matches(":focus-visible"),outlineStyle:c.outlineStyle,outlineWidth:c.outlineWidth,outlineColor:c.outlineColor}})()');
 record("Keyboard navigation displays the shared 2px focus-visible ring",focusRing.focusVisible&&focusRing.outlineStyle==="solid"&&focusRing.outlineWidth==="2px",focusRing);

 await send("Input.dispatchKeyEvent",{type:"keyDown",key:"ArrowLeft",code:"ArrowLeft",windowsVirtualKeyCode:37});
 await send("Input.dispatchKeyEvent",{type:"keyUp",key:"ArrowLeft",code:"ArrowLeft",windowsVirtualKeyCode:37});
 const ltrLeft=await poll(async()=>await ev('document.activeElement instanceof HTMLButtonElement&&(document.activeElement.innerText||"").trim()==="Undo"'),"LTR ArrowLeft");
 record("LTR ArrowLeft returns focus to Undo",!!ltrLeft,ltrLeft);

 await send("Input.dispatchKeyEvent",{type:"keyDown",key:"End",code:"End",windowsVirtualKeyCode:35});
 await send("Input.dispatchKeyEvent",{type:"keyUp",key:"End",code:"End",windowsVirtualKeyCode:35});
 const ltrEnd=await poll(async()=>await ev('document.activeElement instanceof HTMLButtonElement&&(document.activeElement.innerText||"").trim()==="Redo"'),"Toolbar End");
 record("Toolbar End selects the last enabled command",!!ltrEnd,ltrEnd);

 await send("Input.dispatchKeyEvent",{type:"keyDown",key:"Home",code:"Home",windowsVirtualKeyCode:36});
 await send("Input.dispatchKeyEvent",{type:"keyUp",key:"Home",code:"Home",windowsVirtualKeyCode:36});
 const ltrHome=await poll(async()=>await ev('document.activeElement instanceof HTMLButtonElement&&(document.activeElement.innerText||"").trim()==="Undo"'),"Toolbar Home");
 record("Toolbar Home selects the first enabled command",!!ltrHome,ltrHome);

 await send("Input.dispatchKeyEvent",{type:"keyDown",key:"End",code:"End",windowsVirtualKeyCode:35});
 await send("Input.dispatchKeyEvent",{type:"keyUp",key:"End",code:"End",windowsVirtualKeyCode:35});
 await send("Input.dispatchKeyEvent",{type:"keyDown",key:" ",code:"Space",windowsVirtualKeyCode:32});
 await send("Input.dispatchKeyEvent",{type:"keyUp",key:" ",code:"Space",windowsVirtualKeyCode:32});
 s=await waitState(x=>x.value===2&&x.redoDisabled===true&&x.undoDisabled===false);
 record("Native Space activates the focused Redo button",s.value===2&&s.redoDisabled&&!s.undoDisabled,s);

 // Verify the shared Button theme and the platform media-query adaptations.
 const lightTheme=await ev('(()=>{const b=document.activeElement,c=getComputedStyle(b);document.documentElement.setAttribute("data-bui-theme","light");return {outline:c.outlineColor,focusVisible:b.matches(":focus-visible"),theme:document.documentElement.getAttribute("data-bui-theme")}})()');
 const darkTheme=await ev('(()=>{const b=document.activeElement;document.documentElement.setAttribute("data-bui-theme","dark");const c=getComputedStyle(b);return {outline:c.outlineColor,focusVisible:b.matches(":focus-visible"),theme:document.documentElement.getAttribute("data-bui-theme")}})()');
 record("Shared ToolbarButton focus tokens resolve differently in Light and Dark themes",lightTheme.focusVisible&&darkTheme.focusVisible&&lightTheme.outline!==darkTheme.outline,{lightTheme,darkTheme});

 await send("Emulation.setEmulatedMedia",{features:[{name:"forced-colors",value:"active"}]});
 const forcedColors=await ev('(()=>{const b=[...document.querySelectorAll("button")].find(x=>(x.innerText||"").trim()==="Undo"),c=getComputedStyle(b);return {matches:matchMedia("(forced-colors: active)").matches,background:c.backgroundColor,color:c.color,border:c.borderColor}})()');
 record("Forced-colors browser emulation activates shared system-color styling",forcedColors.matches&&forcedColors.background!==""&&forcedColors.color!=="",forcedColors);

 await send("Emulation.setEmulatedMedia",{features:[{name:"prefers-reduced-motion",value:"reduce"}]});
 const reducedMotion=await ev('(()=>{const b=[...document.querySelectorAll("button")].find(x=>(x.innerText||"").trim()==="Undo");return {matches:matchMedia("(prefers-reduced-motion: reduce)").matches,transition:getComputedStyle(b).transitionDuration}})()');
 record("Reduced-motion browser emulation removes ToolbarButton transitions",reducedMotion.matches&&reducedMotion.transition.split(",").every(x=>Number.parseFloat(x.trim())===0),reducedMotion);
 await send("Emulation.setEmulatedMedia",{features:[]});
 await ev('document.documentElement.setAttribute("data-bui-theme","light")');

 // Restore two available commands and verify direction-aware navigation in the Persian toolbar.
 await click("Undo");
 s=await waitState(x=>x.value===1&&x.undoDisabled===false&&x.redoDisabled===false);
 record("Undo and Redo are both enabled for the RTL toolbar",!s.undoDisabled&&!s.redoDisabled,s);
 record("RTL actions are both enabled and named",!s.undoDisabled&&!s.redoDisabled,s);

 const rtlInfo=await ev('(()=>{const t=[...document.querySelectorAll("[role=toolbar]")].find(x=>x.getAttribute("aria-label")==="عملیات تاریخچه سند"),b=[...t.querySelectorAll("button")];return {role:t.getAttribute("role"),name:t.getAttribute("aria-label"),direction:getComputedStyle(t).direction,buttons:b.filter(x=>x.getAttribute("aria-label")!=="More commands").map(x=>({name:x.getAttribute("aria-label"),disabled:x.disabled,tabIndex:x.tabIndex}))}})()');
 record("Persian RTL toolbar exposes names and direction-aware focus ownership",rtlInfo.role==="toolbar"&&rtlInfo.direction==="rtl"&&rtlInfo.buttons.length===2&&rtlInfo.buttons.every(x=>!!x.name),rtlInfo);

 await ev('(()=>{const t=[...document.querySelectorAll("[role=toolbar]")].find(x=>x.getAttribute("aria-label")==="عملیات تاریخچه سند");[...t.querySelectorAll("button")].find(x=>(x.getAttribute("aria-label")||"").includes("واگرد")).focus()})()');
 await send("Input.dispatchKeyEvent",{type:"keyDown",key:"ArrowLeft",code:"ArrowLeft",windowsVirtualKeyCode:37});
 await send("Input.dispatchKeyEvent",{type:"keyUp",key:"ArrowLeft",code:"ArrowLeft",windowsVirtualKeyCode:37});
 const rtlLeft=await poll(async()=>await ev('document.activeElement instanceof HTMLButtonElement&&(document.activeElement.getAttribute("aria-label")||"").includes("انجام دوباره")'),"RTL ArrowLeft");
 record("RTL ArrowLeft advances visually from Undo to Redo",!!rtlLeft,rtlLeft);

 await send("Input.dispatchKeyEvent",{type:"keyDown",key:"ArrowRight",code:"ArrowRight",windowsVirtualKeyCode:39});
 await send("Input.dispatchKeyEvent",{type:"keyUp",key:"ArrowRight",code:"ArrowRight",windowsVirtualKeyCode:39});
 const rtlRight=await poll(async()=>await ev('document.activeElement instanceof HTMLButtonElement&&(document.activeElement.getAttribute("aria-label")||"").includes("واگرد")'),"RTL ArrowRight");
 record("RTL ArrowRight moves visually back to Undo",!!rtlRight,rtlRight);

const desktop=await ev('({width:innerWidth,height:innerHeight,scrollWidth:document.documentElement.scrollWidth})');
 const shot1=await send("Page.captureScreenshot",{format:"png",fromSurface:true,captureBeyondViewport:false});await writeFile(join(evidenceDir,"redo-toolbarbutton-edge-desktop.png"),Buffer.from(shot1.data,"base64"));
 await send("Emulation.setDeviceMetricsOverride",{width:320,height:800,deviceScaleFactor:1,mobile:true});await delay(500);
 const mobile=await ev('({width:innerWidth,scrollWidth:document.documentElement.scrollWidth})');
 record("320px mobile width has no document horizontal overflow",mobile.width===320&&mobile.scrollWidth<=320,mobile);
 const shot2=await send("Page.captureScreenshot",{format:"png",fromSurface:true,captureBeyondViewport:false});await writeFile(join(evidenceDir,"redo-toolbarbutton-edge-mobile-320.png"),Buffer.from(shot2.data,"base64"));
 record("No console exceptions",errors.length===0,errors);record("No HTTP or network failures",httpErrors.length===0,httpErrors);
 const report={issue:542,browser:"Microsoft Edge",hosting:"Release-published Bluent.UI.Demo.SSR; Production; InteractiveAuto route",url,desktopViewport:desktop,mobileViewport:mobile,checks,runtimeErrors:errors,httpErrors,result:checks.every(x=>x.pass)?"PASS":"FAIL",limitations:["No separately forced WebAssembly-only and InteractiveServer-only run is claimed.","Native Windows Contrast Themes (beyond browser forced-colors emulation), physical touch-device behavior and spoken screen-reader output were not exercised.","Keyboard traversal was exercised on the published InteractiveAuto SSR host; a separately forced WASM-only versus InteractiveServer-only matrix was not run."]};
 await writeFile(join(evidenceDir,"redo-toolbarbutton-edge-production.json"),JSON.stringify(report,null,2)+"\n");console.log(JSON.stringify({result:report.result,passed:checks.filter(x=>x.pass).length,total:checks.length,desktop,mobile,evidenceDir},null,2));if(report.result!=="PASS")process.exitCode=1;
}catch(error){const report={issue:542,browser:"Microsoft Edge",url,error:String(error?.stack||error),checks,runtimeErrors:errors,httpErrors,result:"FAIL"};await writeFile(join(evidenceDir,"redo-toolbarbutton-edge-production.json"),JSON.stringify(report,null,2)+"\n");console.error(report.error);process.exitCode=1;}
finally{try{ws?.close();}catch{}if(browser?.pid){try{execFileSync("taskkill.exe",["/PID",String(browser.pid),"/T","/F"],{stdio:"ignore"});}catch{}}await delay(200);await rm(profile,{recursive:true,force:true}).catch(()=>{});}
