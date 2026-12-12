import { spawn } from "node:child_process";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { setTimeout as sleep } from "node:timers/promises";

const base=(process.argv[2]||"http://127.0.0.1:5081").replace(/\/$/,"");
const route=process.env.BLUENT_DIALOG_ROUTE||"";
const renderMode=process.env.BLUENT_DIALOG_RENDER_MODE||"Blazor WebAssembly";
const browserName=process.env.BLUENT_DIALOG_BROWSER||"Chrome";
const evidenceKey=process.env.BLUENT_DIALOG_EVIDENCE_KEY||"chrome-wasm";
const dir=await mkdtemp(join(tmpdir(),"bluent-v3-459-"));
const out=resolve("docs/v3/quality/evidence/issue-459");
await mkdir(out,{recursive:true});
const chrome=process.env.CHROME_PATH||(process.platform==="darwin"?"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome":"C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe");
let browser,ws,seq=0,browserStdout="",browserStderr="";
const pending=new Map(),checks=[],errors=[];
const check=(name,pass,detail=null)=>{checks.push({name,pass:!!pass,detail});console.log((pass?"PASS ":"FAIL ")+name);};
const poll=async(fn,label,max=100)=>{
 let lastPollError=null;
 for(let i=0;i<max;i++){
  try{const v=await fn();if(v)return v;}
  catch(error){lastPollError=error;if(browser&&((browser.exitCode!==null&&browser.exitCode!==0)||browser.signalCode!==null))break;}
  await sleep(200);
 }
 const diagnostic={
  browserExitCode:browser?.exitCode??null,
  browserSignalCode:browser?.signalCode??null,
  devToolsActivePort:null,
  lastPollError:lastPollError?.message??null,
  browserStdout:browserStdout.slice(-3000),
  browserStderr:browserStderr.slice(-3000)
 };
 try{diagnostic.devToolsActivePort=(await readFile(join(dir,"DevToolsActivePort"),"utf8")).trim();}
 catch(error){diagnostic.devToolsActivePortError=error?.code||error?.message||String(error);}
 // Only inspect the page after the CDP WebSocket is genuinely open. In
 // particular, DevToolsActivePort startup diagnostics must never call js().
 if(ws&&ws.readyState===WebSocket.OPEN){
  try{diagnostic.page=await js("({url:location.href,title:document.title,body:(document.body?.innerText||'').slice(0,600),buttons:[...document.querySelectorAll('button')].map(b=>b.textContent.trim()).slice(0,20),failedResources:performance.getEntriesByType('resource').filter(x=>x.responseStatus>=400).map(x=>[x.name,x.responseStatus]).slice(-10)})");}
  catch(error){diagnostic.pageDiagnosticError=error?.message||String(error);}
 }
 throw Error("Timeout: "+label+"; "+JSON.stringify(diagnostic));
};
const send=(method,params={})=>new Promise((resolvePromise,reject)=>{
 const id=++seq;
 const timer=setTimeout(()=>{pending.delete(id);reject(Error("CDP timeout "+method));},15000);
 pending.set(id,{resolve:v=>{clearTimeout(timer);resolvePromise(v);},reject:error=>{clearTimeout(timer);reject(error);}});
 if(!ws||ws.readyState!==WebSocket.OPEN){clearTimeout(timer);pending.delete(id);reject(Error("CDP WebSocket is not open for "+method+" (state="+(ws?.readyState??"missing")+")"));return;}
 try{ws.send(JSON.stringify({id,method,params}));}
 catch(error){clearTimeout(timer);pending.delete(id);reject(error);}
});
const js=async expression=>{const r=await send("Runtime.evaluate",{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(JSON.stringify(r.exceptionDetails));return r.result?.value;};
const click=label=>js("(()=>{const b=[...document.querySelectorAll('button')].find(x=>x.textContent.trim()==="+JSON.stringify(label)+");if(!b)return false;b.focus();b.click();return true})()");
const key=async(name,code,vk,mods=0)=>{await send("Input.dispatchKeyEvent",{type:"keyDown",key:name,code,windowsVirtualKeyCode:vk,nativeVirtualKeyCode:vk,modifiers:mods});await send("Input.dispatchKeyEvent",{type:"keyUp",key:name,code,windowsVirtualKeyCode:vk,nativeVirtualKeyCode:vk,modifiers:mods});};
const shot=async(name)=>{const r=await send("Page.captureScreenshot",{format:"png",captureBeyondViewport:false,fromSurface:true});const path=join(out,name);await writeFile(path,Buffer.from(r.data,"base64"));return path;};

try{
 browser=spawn(chrome,["--headless=new","--no-sandbox","--disable-gpu","--disable-extensions","--no-first-run","--no-default-browser-check","--remote-debugging-port=0","--remote-allow-origins=*","--user-data-dir="+dir,"about:blank"],{stdio:["ignore","pipe","pipe"],windowsHide:true});
 browser.stdout?.on("data",chunk=>{browserStdout=(browserStdout+chunk.toString()).slice(-6000);});
 browser.stderr?.on("data",chunk=>{browserStderr=(browserStderr+chunk.toString()).slice(-6000);});
 // Cold/shared Windows CI runners can take more than 15 seconds to create
 // DevToolsActivePort. Wait up to 60 seconds and report launch diagnostics
 // without trying to send CDP commands before a WebSocket exists.
 const port=await poll(async()=>{try{const s=await readFile(join(dir,"DevToolsActivePort"),"utf8");return s.trim().split(/\r?\n/)[0];}catch(error){if((browser.exitCode!==null&&browser.exitCode!==0)||browser.signalCode!==null)throw Error("Chrome exited before DevToolsActivePort (exit="+browser.exitCode+", signal="+browser.signalCode+", fileError="+(error?.code||error?.message)+")");return null;}},"Chrome DevTools port",300);
 const pages=await(await fetch("http://127.0.0.1:"+port+"/json/list")).json();
 const page=pages.find(p=>p.type==="page"&&p.webSocketDebuggerUrl);if(!page)throw Error("No CDP page");
 ws=new WebSocket(page.webSocketDebuggerUrl);
 await new Promise((ok,no)=>{
  const timer=setTimeout(()=>no(Error("Chrome CDP WebSocket did not open within 15 seconds")),15000);
  ws.addEventListener("open",()=>{clearTimeout(timer);ok();},{once:true});
  ws.addEventListener("error",event=>{clearTimeout(timer);no(Error("Chrome CDP WebSocket error: "+(event?.message||"unknown")));},{once:true});
  ws.addEventListener("close",event=>{if(ws.readyState!==WebSocket.OPEN){clearTimeout(timer);no(Error("Chrome CDP WebSocket closed before opening (code="+event.code+")"));}},{once:true});
 });
 ws.addEventListener("message",e=>{const m=JSON.parse(e.data);if(m.id&&pending.has(m.id)){const p=pending.get(m.id);pending.delete(m.id);if(m.error)p.reject(Error(JSON.stringify(m.error)));else p.resolve(m.result||{});}});
 await send("Page.enable");await send("Runtime.enable");await send("Accessibility.enable");
 await send("Page.setDeviceMetricsOverride",{width:1280,height:900,deviceScaleFactor:1,mobile:false});
 await send("Page.navigate",{url:base+(route||"/")});
 if(route){
  await poll(()=>js("document.querySelector('[data-testid=\"dialog-server-ready\"]')?.getAttribute('data-ready')==='true'"),"Dialog InteractiveServer circuit readiness",180);
  await poll(()=>js("[...document.querySelectorAll('button')].some(b=>b.textContent.trim()==='Show default dialog')"),"Dialog InteractiveServer showcase hydration",150);
 }else{
  await poll(()=>js("[...document.querySelectorAll('a')].some(a=>a.textContent.trim()==='Dialogs')"),"Home navigation hydration",150);
  const dialogRoute=await js("(()=>{const a=[...document.querySelectorAll('a')].find(a=>a.textContent.trim()==='Dialogs');if(!a)return null;const href=a.href;a.click();return href})()");
  if(!dialogRoute)throw Error("Dialog route link not found from the application navigation");
  await poll(()=>js("[...document.querySelectorAll('button')].some(b=>b.textContent.trim()==='Show default dialog')"),"Dialog route hydration",150);
 }
 await js("(()=>{window.__issue459Errors=[];addEventListener('error',e=>window.__issue459Errors.push(e.message));addEventListener('unhandledrejection',e=>window.__issue459Errors.push(String(e.reason)))})()");

 check("structured dialog launcher exists",await click("Show dialog with actions"));
 await poll(()=>js("!!document.querySelector('.dialog-wrapper .bui-dialog')"),"structured modal open");
 let snap=await js("(()=>{const d=document.querySelector('.bui-dialog');return {role:d?.getAttribute('role'),label:d?.getAttribute('aria-label')||d?.getAttribute('aria-labelledby'),modal:d?.getAttribute('aria-modal'),overlays:d?.closest('.dialog-wrapper')?.querySelectorAll(':scope > .bui-overlay').length||0}})()");
 check("legacy default remains unnamed and without implicit modal ARIA",!!snap&&!snap.role&&!snap.label&&!snap.modal,snap);
 check("modal Dialog has one separate Overlay sibling",snap?.overlays===1,snap);

 await js("(()=>{const b=document.querySelector('.bui-dialog .dialog-content > .content');if(!b)return {found:false,dialog:document.querySelector('.bui-dialog')?.innerHTML?.slice(0,1200)};b.replaceChildren(...Array.from({length:60},(_,i)=>{const p=document.createElement('p');p.textContent='Long content row '+(i+1)+' — this Dialog body must scroll independently.';p.style.margin='0 0 12px';return p}));return true})()");
 await send("Emulation.setDeviceMetricsOverride",{width:390,height:480,deviceScaleFactor:1,mobile:false});
 await sleep(500);
 const layout=await js("(()=>{const d=document.querySelector('.bui-dialog'),c=d?.querySelector('.dialog-content'),h=c?.querySelector(':scope > .header'),b=c?.querySelector(':scope > .content'),a=c?.querySelector(':scope > .actions');if(!d||!c||!h||!b||!a)return null;const dr=d.getBoundingClientRect(),hr=h.getBoundingClientRect(),br=b.getBoundingClientRect(),ar=a.getBoundingClientRect();return {vw:innerWidth,vh:innerHeight,scrollWidth:document.documentElement.scrollWidth,d:{x:dr.x,y:dr.y,right:dr.right,bottom:dr.bottom,width:dr.width,height:dr.height,maxHeight:getComputedStyle(d).maxHeight,overflow:getComputedStyle(d).overflow,display:getComputedStyle(d).display},c:{top:c.getBoundingClientRect().top,bottom:c.getBoundingClientRect().bottom,height:c.getBoundingClientRect().height,client:c.clientHeight,scroll:c.scrollHeight,maxHeight:getComputedStyle(c).maxHeight,heightStyle:getComputedStyle(c).height,minHeight:getComputedStyle(c).minHeight,overflow:getComputedStyle(c).overflow,display:getComputedStyle(c).display},h:{bottom:hr.bottom},b:{top:br.top,bottom:br.bottom,client:b.clientHeight,scroll:b.scrollHeight,overflow:getComputedStyle(b).overflowY,minHeight:getComputedStyle(b).minHeight,flex:getComputedStyle(b).flex},a:{top:ar.top,bottom:ar.bottom}}})()");
 const layoutPass=!!layout&&layout.d.x>=0&&layout.d.y>=0&&layout.d.right<=390.5&&layout.d.bottom<=480.5&&layout.scrollWidth<=391&&layout.b.overflow==="auto"&&layout.b.scroll>layout.b.client+20&&layout.h.bottom<=layout.b.top+1&&layout.b.bottom<=layout.a.top+1&&layout.a.bottom<=layout.d.bottom+1;
 check("390x480 clamps Dialog and scrolls only its body",layoutPass,layout);
 const mobileShot=await shot(`${evidenceKey}-dialog-390x480-long-content.png`);

 await js("(()=>{const p=document.querySelector('.bui-dialog-animation-boundary');const s=document.createElement('style');s.textContent='@keyframes issue459Child{from{opacity:1}to{opacity:.4}}';document.head.append(s);const c=document.createElement('span');c.style.animation='issue459Child 90ms linear 1';c.textContent='animated child';p.append(c)})()");
 await sleep(350);
 check("nested content animation does not dismiss the parent Dialog",!!(await js("!!document.querySelector('.bui-dialog')")));
 await send("Page.setDeviceMetricsOverride",{width:1280,height:900,deviceScaleFactor:1,mobile:false});
 await js("document.querySelector('.bui-dialog button')?.click()");
 await poll(()=>js("!document.querySelector('.bui-dialog')"),"close default dialog");

 const sizeCases=[["Small",300],["Medium",600],["Large",900],["Full width",null]];
 for(const [label,fixedExpectedWidth] of sizeCases){
  check(`${label} size launcher exists`,await click(label));
  await poll(()=>js("!!document.querySelector('.bui-dialog')"),`${label} dialog open`);
  await poll(()=>js("(()=>{const d=document.querySelector('.bui-dialog');return !!d&&Math.abs(d.getBoundingClientRect().width-parseFloat(getComputedStyle(d).width))<2})()"),`${label} dialog entrance animation complete`);
  const geometry=await js("(()=>({actual:Math.round(document.querySelector('.bui-dialog').getBoundingClientRect().width),layoutViewport:document.documentElement.clientWidth}))()");
  const expectedWidth=fixedExpectedWidth??geometry.layoutViewport-32;
  const actualWidth=geometry.actual;
  check(`${label} Dialog width matches the documented size`,Math.abs(actualWidth-expectedWidth)<=2,{expected:expectedWidth,actual:actualWidth,layoutViewport:geometry.layoutViewport});
  await js("document.querySelector('.bui-dialog button')?.click()");
  await poll(()=>js("!document.querySelector('.bui-dialog')"),`close ${label} dialog`);
 }

 check("named modal launcher exists",await click("Open named accessible modal"));
 await poll(()=>js("!!document.querySelector('.bui-dialog[role=dialog]')"),"named modal open");
 await poll(()=>js("document.activeElement?.id==='dialog-initial-focus-field'"),"initial focus");
 const named=await js("(()=>{const d=document.querySelector('.bui-dialog'),id=d?.getAttribute('aria-describedby');return d?{role:d.getAttribute('role'),name:d.getAttribute('aria-label')||document.getElementById(d.getAttribute('aria-labelledby')||'')?.textContent?.trim(),description:id?document.getElementById(id)?.textContent?.trim():null,modal:d.getAttribute('aria-modal'),focus:document.activeElement?.id,inside:d.contains(document.activeElement)}:null})()");
 check("named Dialog exposes role, accessible name, description and aria-modal",named?.role==="dialog"&&named.name==="Review details"&&named.description?.includes("Review the information")&&named.modal==="true",named);
 const ax=await send("Accessibility.getFullAXTree");
 const axDialog=(ax.nodes||[]).find(n=>n.role?.value==="dialog"&&n.name?.value==="Review details");
 check("Chromium AX tree exposes a named dialog",!!axDialog,axDialog?{role:axDialog.role.value,name:axDialog.name?.value}:null);
 check("initial focus targets the requested input",named?.focus==="dialog-initial-focus-field"&&named.inside,named);
 await key("Tab","Tab",9);
 const tabInside=await js("!!document.querySelector('.bui-dialog')?.contains(document.activeElement)");
 check("Tab remains inside the active modal",tabInside,await js("document.activeElement?.outerHTML?.slice(0,200)||null"));
 await key("Tab","Tab",9,8);
 const reverseInside=await js("!!document.querySelector('.bui-dialog')?.contains(document.activeElement)");
 check("Shift+Tab remains inside the active modal",reverseInside,await js("document.activeElement?.outerHTML?.slice(0,200)||null"));
 const namedShot=await shot(`${evidenceKey}-dialog-named-desktop.png`);
 await key("Escape","Escape",27);
 await poll(()=>js("!document.querySelector('.bui-dialog')"),"Escape closes named modal");
 await poll(()=>js("document.activeElement?.id==='dialog-accessible-launcher'"),"return focus");
 const restored=await js("document.activeElement?.id||null");
 check("Escape closes active modal",!(await js("!!document.querySelector('.bui-dialog')")));
 check("final close restores focus to explicit launcher",restored==="dialog-accessible-launcher",restored);

 const boxes=await js("(()=>[...document.querySelectorAll('input[type=checkbox]')].map(e=>({checked:e.checked,label:e.closest('label')?.textContent?.trim()||e.parentElement?.textContent?.trim()||''})))()");
 const modalBox=boxes.find(b=>b.label.includes("Modal dialog"));
 check("modal configuration checkbox exists",!!modalBox,boxes);
 if(modalBox?.checked)await js("(()=>{const e=[...document.querySelectorAll('input[type=checkbox]')].find(x=>(x.closest('label')?.textContent||x.parentElement?.textContent||'').includes('Modal dialog'));e?.click()})()");
 await click("Show configured dialog");
 await poll(()=>js("!!document.querySelector('.bui-dialog')"),"non-modal open");
 const nonModal=await js("(()=>{const d=document.querySelector('.bui-dialog');return d?{overlay:document.querySelectorAll('.dialog-wrapper > .bui-overlay').length,role:d.getAttribute('role'),ariaModal:d.getAttribute('aria-modal')}:null})()");
 check("non-modal Dialog has no Overlay and no modal ARIA",nonModal?.overlay===0&&!nonModal.role&&!nonModal.ariaModal,nonModal);
 await js("document.querySelector('.bui-dialog button')?.click()");
 await poll(()=>js("!document.querySelector('.bui-dialog')"),"close non-modal");

 await send("Emulation.setEmulatedMedia",{features:[{name:"prefers-reduced-motion",value:"reduce"}]});
 await click("Show dialog with actions");
 await poll(()=>js("!!document.querySelector('.bui-dialog')"),"reduced motion dialog open");
 const motion=await js("(()=>{const d=document.querySelector('.bui-dialog');return {matches:matchMedia('(prefers-reduced-motion: reduce)').matches,duration:getComputedStyle(d).animationDuration,delay:getComputedStyle(d).animationDelay}})()");
 const durations=(motion.duration||"").split(",").map(s=>s.trim());
 check("Dialog honors reduced motion",motion.matches&&durations.every(x=>["1e-05s","0.001s","1ms"].includes(x)),motion);
 const motionShot=await shot(`${evidenceKey}-dialog-reduced-motion.png`);
 await js("document.querySelector('.bui-dialog button')?.click()");
 await poll(()=>js("!document.querySelector('.bui-dialog')"),"close reduced motion");
 await send("Emulation.setEmulatedMedia",{features:[]});

 // RTL is exercised at the document root so the portal inherits real page direction.
 await js("document.documentElement.setAttribute('dir','rtl')");
 await click("Show dialog with actions");
 await poll(()=>js("!!document.querySelector('.bui-dialog')"),"RTL Dialog open");
 const rtl=await js("(()=>{const d=document.querySelector('.bui-dialog'),a=d?.querySelector('.actions'),r=d?.getBoundingClientRect(),ar=a?.getBoundingClientRect();return d&&a&&r&&ar?{documentDirection:getComputedStyle(document.documentElement).direction,dialogDirection:getComputedStyle(d).direction,actionsDirection:getComputedStyle(a).direction,dialog:{left:r.left,right:r.right},actions:{left:ar.left,right:ar.right},scrollWidth:document.documentElement.scrollWidth,clientWidth:document.documentElement.clientWidth}:null})()");
 check("RTL direction reaches the portal Dialog and action row",rtl?.documentDirection==="rtl"&&rtl.dialogDirection==="rtl"&&rtl.actionsDirection==="rtl",rtl);
 check("RTL Dialog and actions remain inside the layout viewport",!!rtl&&rtl.dialog.left>=-0.5&&rtl.dialog.right<=rtl.clientWidth+0.5&&rtl.actions.left>=rtl.dialog.left&&rtl.actions.right<=rtl.dialog.right&&rtl.scrollWidth<=rtl.clientWidth+1,rtl);
 const rtlShot=await shot(`${evidenceKey}-dialog-rtl.png`);
 await js("document.querySelector('.bui-dialog button')?.click()");
 await poll(()=>js("!document.querySelector('.bui-dialog')"),"close RTL Dialog");
 await js("document.documentElement.setAttribute('dir','ltr')");

 // The demo's packaged theme stylesheet provides both official default modes.
 await click("Show dialog with actions");
 await poll(()=>js("!!document.querySelector('.bui-dialog')"),"themed Dialog open");
 const light=await js("(()=>{const d=document.querySelector('.bui-dialog');document.documentElement.setAttribute('data-bui-theme','light');return {token:getComputedStyle(document.documentElement).getPropertyValue('--colorNeutralBackground1').trim(),surface:getComputedStyle(d).backgroundColor,foreground:getComputedStyle(d).color}})()");
 const lightPass=!!light&&!!light.token&&light.surface!=="rgba(0, 0, 0, 0)";
 check("Light theme token is applied to the Dialog surface",lightPass&&light.surface===await js("getComputedStyle(document.querySelector('.bui-dialog')).backgroundColor"),light);
 const lightShot=await shot(`${evidenceKey}-dialog-light.png`);
 const dark=await js("(()=>{document.documentElement.setAttribute('data-bui-theme','dark');const d=document.querySelector('.bui-dialog');return {token:getComputedStyle(document.documentElement).getPropertyValue('--colorNeutralBackground1').trim(),surface:getComputedStyle(d).backgroundColor,foreground:getComputedStyle(d).color}})()");
 check("Dark theme token changes and is applied to the Dialog surface",!!dark&&!!dark.token&&dark.token!==light.token&&dark.surface!==light.surface&&dark.surface!=="rgba(0, 0, 0, 0)",dark);
 const darkShot=await shot(`${evidenceKey}-dialog-dark.png`);
 await js("document.documentElement.setAttribute('data-bui-theme','light')");
 await js("document.querySelector('.bui-dialog button')?.click()");
 await poll(()=>js("!document.querySelector('.bui-dialog')"),"close themed Dialog");

 // Chromium forced-colors emulation verifies CSS/system-color mapping, not native OS acceptance.
 await send("Emulation.setEmulatedMedia",{features:[{name:"forced-colors",value:"active"}]});
 await click("Show dialog with actions");
 await poll(()=>js("matchMedia('(forced-colors: active)').matches&&!!document.querySelector('.bui-dialog')"),"forced-colors Dialog open");
 const forced=await js("(()=>{const d=document.querySelector('.bui-dialog'),s=getComputedStyle(d),b=d.getBoundingClientRect();return {matches:matchMedia('(forced-colors: active)').matches,background:s.backgroundColor,foreground:s.color,borderColor:s.borderTopColor,borderWidth:s.borderTopWidth,shadow:s.boxShadow,visible:b.width>0&&b.height>0}})()");
 const rgb=v=>{const m=String(v||'').match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);return m?m.slice(1,4).map(Number):null};
 const luminance=v=>{const c=rgb(v);if(!c)return null;const a=c.map(n=>n/255).map(n=>n<=.04045?n/12.92:((n+.055)/1.055)**2.4);return .2126*a[0]+.7152*a[1]+.0722*a[2]};
 const bg=luminance(forced?.background),fg=luminance(forced?.foreground),contrast=bg===null||fg===null?0:(Math.max(bg,fg)+.05)/(Math.min(bg,fg)+.05);
 check("Forced Colors exposes system surface, text and a visible edge",forced?.matches&&forced.visible&&forced.background!=="rgba(0, 0, 0, 0)"&&forced.foreground!=="rgba(0, 0, 0, 0)"&&forced.borderWidth!=="0px"&&forced.borderColor!=="rgba(0, 0, 0, 0)",forced);
 check("Forced Colors Dialog text contrast is at least 4.5:1",contrast>=4.5,{contrast,background:forced?.background,foreground:forced?.foreground});
 const forcedShot=await shot(`${evidenceKey}-dialog-forced-colors.png`);
 await js("document.querySelector('.bui-dialog button')?.click()");
 await poll(()=>js("!document.querySelector('.bui-dialog')"),"close forced-colors Dialog");
 await send("Emulation.setEmulatedMedia",{features:[]});

 const errors=await js("window.__issue459Errors||[]");
 check("no uncaught browser runtime errors",errors.length===0,errors);
 const browserInfo=await send("Browser.getVersion");
 const report={issue:459,browser:browserName,browserProduct:browserInfo.product||null,browserProtocolVersion:browserInfo.protocolVersion||null,renderMode,runtime:process.version,sourceCommit:process.env.BLUENT_DIALOG_SOURCE_SHA||null,testedAt:new Date().toISOString(),url:base+(route||"/components/dialogs"),passed:checks.filter(c=>c.pass).length,total:checks.length,checks,layout,screenshots:[mobileShot,namedShot,motionShot,rtlShot,lightShot,darkShot,forcedShot],runtimeErrors:errors};
 const reportPath=join(out,`${evidenceKey}-issue459-dialog-report.json`);
 await writeFile(reportPath,JSON.stringify(report,null,2)+"\n");
 console.log(JSON.stringify(report,null,2));
 process.exitCode=checks.every(c=>c.pass)?0:1;
}catch(error){console.error(error?.stack||String(error));process.exitCode=1;}
finally{try{await send("Browser.close")}catch{}try{ws?.close()}catch{}try{browser?.kill("SIGTERM")}catch{}await sleep(400);try{await rm(dir,{recursive:true,force:true,maxRetries:5,retryDelay:250})}catch{}}
