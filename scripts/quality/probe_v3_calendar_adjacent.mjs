import { spawn } from "node:child_process";
import { mkdtemp, readFile, mkdir, writeFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { setTimeout as delay } from "node:timers/promises";
const origin=process.env.BLUENT_478_ORIGIN||"http://127.0.0.1:51247";
const browserName=process.env.BLUENT_478_BROWSER||"Chrome";
const mode=process.env.BLUENT_478_MODE||"WebAssembly";
const route=mode==="Server"?"/compatibility/calendar-adjacent-selection-server":"/components/calendar-adjacent-selection-probe";
const evidenceDir=process.env.BLUENT_478_EVIDENCE_DIR||"docs/v3/quality/evidence/issue-478/runtime";
const prefix=process.env.BLUENT_478_PROFILE_PREFIX||("bluent-v3-478-calendar-"+Date.now()+"-");
const browserPath=process.env.BLUENT_478_BROWSER_PATH||(browserName==="Edge"?"C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe":"C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe");
const checks=[],exceptions=[],failures=[],protocolEvents=[];
const check=(name,pass,details=null)=>{checks.push({name,pass:!!pass,details});if(!pass)failures.push(name);process.stdout.write((pass?"PASS ":"FAIL ")+name+"\n");};
const waitFor=async(fn,label,timeout=30000)=>{const end=Date.now()+timeout;while(Date.now()<end){try{const v=await fn();if(v)return v;}catch{}await delay(100);}throw new Error("Timed out waiting for "+label);};
let browser,ws,seq=0;const pending=new Map();const profile=await mkdtemp(join(tmpdir(),prefix));
const send=(method,params={})=>new Promise((resolve,reject)=>{
 const id=++seq;
 const timer=setTimeout(()=>{ws.removeEventListener("message",listener);reject(new Error("CDP timeout: "+method));},10000);
 const listener=event=>{
  const message=JSON.parse(String(event.data));
  if(message.id!==id)return;
  ws.removeEventListener("message",listener);
  clearTimeout(timer);
  message.error?reject(new Error(JSON.stringify(message.error))):resolve(message.result||{});
 };
 ws.addEventListener("message",listener);
 ws.send(JSON.stringify({id,method,params}));
});
const evaluate=async expression=>{const response=await send("Runtime.evaluate",{expression,returnByValue:true,awaitPromise:true});if(response.exceptionDetails)throw new Error(response.exceptionDetails.text||"Runtime.evaluate failed");return response.result?.value;};
const click=async selector=>{
 await waitFor(()=>evaluate("document.getAnimations().every(animation=>animation.playState==='finished'||animation.playState==='idle')"),"calendar animations to settle",10000);
 await evaluate("(()=>{if(window.__bluent478ClickAudit)return;window.__bluent478ClickAudit=[];for(const type of ['pointerdown','mousedown','pointerup','mouseup','click'])document.addEventListener(type,event=>window.__bluent478ClickAudit.push({type,trusted:event.isTrusted,target:event.target?.id||event.target?.tagName,path:event.composedPath().slice(0,5).map(node=>node?.id||node?.tagName||String(node)),x:event.clientX,y:event.clientY}),true);})()");
 const locate=async()=>evaluate("(()=>{const e=document.querySelector("+JSON.stringify(selector)+");if(!e||e.disabled)return null;e.scrollIntoView({block:'center',inline:'center',behavior:'instant'});const r=e.getBoundingClientRect();if(!r.width||!r.height)return null;const x=r.x+r.width/2,y=r.y+r.height/2,hit=document.elementFromPoint(x,y);if(hit!==e&&!e.contains(hit))return null;return{x,y,target:e.id||selector,hit:hit?.id||hit?.tagName,rect:{x:r.x,y:r.y,w:r.width,h:r.height}};})()");
 let point=await waitFor(locate,"hit-testable "+selector,10000);
 await send("Input.dispatchMouseEvent",{type:"mouseMoved",x:point.x,y:point.y,button:"none",buttons:0});
 await delay(80);
 const moved=await waitFor(async()=>{const current=await locate();return current&&current.hit===point.hit?current:null;},"stable post-hover target "+selector,10000);
 point=moved;
 console.log("QA: click target after hover",JSON.stringify(point));
 await send("Input.dispatchMouseEvent",{type:"mousePressed",x:point.x,y:point.y,button:"left",buttons:1,clickCount:1});
 await send("Input.dispatchMouseEvent",{type:"mouseReleased",x:point.x,y:point.y,button:"left",buttons:0,clickCount:1});
 await delay(150);
 console.log("QA: native pointer/mouse audit",JSON.stringify(await evaluate("window.__bluent478ClickAudit||[]")));
};
try{
 let port=Number(process.env.BLUENT_478_CDP_PORT||0);
 if(!port){
  browser=spawn(browserPath,["--headless=new","--no-sandbox","--disable-gpu","--no-first-run","--disable-extensions","--remote-debugging-port=0","--remote-allow-origins=*","--user-data-dir="+profile,"about:blank"],{stdio:"ignore",windowsHide:true});
  browser.on("error",error=>{exceptions.push("Browser spawn: "+error.message);});
  console.log("QA: waiting DevToolsActivePort",profile);
  port=Number(await waitFor(async()=>{try{return(await readFile(join(profile,"DevToolsActivePort"),"utf8")).trim().split(/\\r?\\n/)[0];}catch{return null;}},"DevTools endpoint",60000));
 } else {
  browser=spawn(browserPath,["--headless=new","--no-sandbox","--disable-gpu","--no-first-run","--disable-extensions","--remote-debugging-port="+port,"--remote-allow-origins=*","--user-data-dir="+profile,"about:blank"],{stdio:"ignore",windowsHide:true});
  browser.on("error",error=>{exceptions.push("Browser spawn: "+error.message);});
  console.log("QA: fixed DevTools port",port);
 }
 const tabs=await waitFor(async()=>{try{const response=await fetch("http://127.0.0.1:"+port+"/json/list");if(!response.ok)return null;const result=await response.json();return result.some(x=>x.type==="page"&&x.webSocketDebuggerUrl)?result:null;}catch{return null;}},"DevTools page target",30000);
 console.log("QA: CDP tabs",tabs.length);
 const tab=tabs.find(x=>x.type==="page"&&x.webSocketDebuggerUrl);
 if(!tab)throw new Error("No browser page target");
 ws=new WebSocket(tab.webSocketDebuggerUrl);
 await new Promise((resolve,reject)=>{ws.addEventListener("open",resolve,{once:true});ws.addEventListener("error",reject,{once:true});});
 ws.addEventListener("message",event=>{const m=JSON.parse(String(event.data));if(m.method?.startsWith("Network.webSocket"))protocolEvents.push({method:m.method,...m.params});if(m.method==="Runtime.exceptionThrown")exceptions.push(m.params.exceptionDetails?.text||"JavaScript exception");if(m.method==="Runtime.consoleAPICalled"&&m.params?.type==="error")exceptions.push((m.params.args||[]).map(a=>a.value||a.description||"").join(" "));});
 await send("Network.enable");
 console.log("QA: Network enabled");
 await send("Runtime.enable");
 console.log("QA: Runtime enabled");
 await send("Page.enable");
 console.log("QA: Page enabled");
 await send("Page.navigate",{url:origin+route});
 console.log("QA: navigated",origin+route);
 const ready=await waitFor(()=>evaluate("(()=>document.querySelector('[data-calendar-probe-ready]')?.getAttribute('data-calendar-probe-ready')==='true'&&document.querySelectorAll('#calendar-adjacent-probe.bui-calendar').length===1)()"),"interactive Calendar fixture",75000);
 check("Interactive Calendar probe mounted",!!ready);
 if(mode==="Server"){
  const circuit=await waitFor(()=>{const created=protocolEvents.find(e=>e.method==="Network.webSocketCreated"&&e.url?.includes("/_blazor"));const handshake=created&&protocolEvents.find(e=>e.method==="Network.webSocketHandshakeResponseReceived"&&e.requestId===created.requestId&&e.response?.status===101);return created&&handshake?{url:created.url,status:handshake.response.status}:null;},"InteractiveServer SignalR WebSocket handshake",30000);
  check("InteractiveServer SignalR circuit connected",circuit?.status===101,circuit);
 }
 const initial=await evaluate("(()=>({selected:document.querySelector('[data-calendar-selected-date]')?.textContent.trim(),month:document.querySelector('#calendar-adjacent-probe table[role=grid]')?.getAttribute('aria-label')}))()");
 check("Fixture starts on December 13, 2026",initial.selected==="2026-12-13",initial);check("December calendar grid is visible",initial.month==="December 2026",initial);
 await click('#calendar-adjacent-probe button[aria-label="Sunday, November 29, 2026"]');
 const monthPending=await waitFor(()=>evaluate("(()=>{const month=document.querySelector('[data-calendar-status=month]')?.textContent.trim(),selection=document.querySelector('[data-calendar-status=selection]')?.textContent.trim(),selected=document.querySelector('[data-calendar-selected-date]')?.textContent.trim(),heading=document.querySelector('#calendar-adjacent-probe table[role=grid]')?.getAttribute('aria-label');return month==='pending'&&selection==='idle'&&selected==='2026-12-13'?{month,selection,selected,heading}:null;})()"),"MonthChanged awaiting before selection callback",15000);
 check("MonthChanged starts and is awaited before SelectedDateChanged",!!monthPending,monthPending);check("View moves to November before value commits",monthPending?.heading==="November 2026",monthPending);
 await delay(500);const stable=await evaluate("(()=>({month:document.querySelector('[data-calendar-status=month]')?.textContent.trim(),selection:document.querySelector('[data-calendar-status=selection]')?.textContent.trim(),selected:document.querySelector('[data-calendar-selected-date]')?.textContent.trim()}))()");
 check("Selection remains uncommitted while MonthChanged is blocked",stable.month==="pending"&&stable.selection==="idle"&&stable.selected==="2026-12-13",stable);
 await click('#release-adjacent-month');
 const selectionPending=await waitFor(()=>evaluate("(()=>{const month=document.querySelector('[data-calendar-status=month]')?.textContent.trim(),selection=document.querySelector('[data-calendar-status=selection]')?.textContent.trim(),selected=document.querySelector('[data-calendar-selected-date]')?.textContent.trim();return month==='completed'&&selection==='pending'&&selected==='2026-12-13'?{month,selection,selected}:null;})()"),"SelectedDateChanged after MonthChanged completion",15000);
 check("SelectedDateChanged begins only after MonthChanged completes",!!selectionPending,selectionPending);
 await click('#release-adjacent-selection');
 const completed=await waitFor(()=>evaluate("(()=>{const month=document.querySelector('[data-calendar-status=month]')?.textContent.trim(),selection=document.querySelector('[data-calendar-status=selection]')?.textContent.trim(),selected=document.querySelector('[data-calendar-selected-date]')?.textContent.trim(),heading=document.querySelector('#calendar-adjacent-probe table[role=grid]')?.getAttribute('aria-label'),cell=document.querySelector('#calendar-adjacent-probe td[aria-selected=true]')?.textContent.trim();return month==='completed'&&selection==='completed'&&selected==='2026-11-29'?{month,selection,selected,heading,cell}:null;})()"),"SelectedDateChanged completion",15000);
 check("Adjacent day commits November 29 after both callbacks",!!completed,completed);check("Selected gridcell remains in November view",completed?.heading==="November 2026"&&completed?.cell==="29",completed);
 const focusState=await evaluate("(()=>({activeLabel:document.activeElement?.getAttribute('aria-label'),activeId:document.activeElement?.id,tabStops:document.querySelectorAll('#calendar-adjacent-probe table[role=grid] button[tabindex=\"0\"]:not(:disabled)').length,selected:document.querySelector('[data-calendar-selected-date]')?.textContent.trim()}))()");
 check("Selected date receives actual keyboard focus",focusState.activeLabel==="Sunday, November 29, 2026",focusState);
 check("Day grid exposes exactly one enabled Tab stop",focusState.tabStops===1,focusState);
 await send("Input.dispatchKeyEvent",{type:"keyDown",key:"ArrowLeft",code:"ArrowLeft",windowsVirtualKeyCode:37,nativeVirtualKeyCode:37});
 await send("Input.dispatchKeyEvent",{type:"keyUp",key:"ArrowLeft",code:"ArrowLeft",windowsVirtualKeyCode:37,nativeVirtualKeyCode:37});
 const keyboard=await waitFor(()=>evaluate("(()=>{const target=document.querySelector('#calendar-adjacent-probe button[aria-label=\"Saturday, November 28, 2026\"][tabindex=\"0\"]');return target&&document.activeElement===target&&document.querySelector('[data-calendar-selected-date]')?.textContent.trim()==='2026-11-29'?{active:document.activeElement.getAttribute('aria-label'),selected:document.querySelector('[data-calendar-selected-date]')?.textContent.trim(),tabStops:document.querySelectorAll('#calendar-adjacent-probe table[role=grid] button[tabindex=\"0\"]:not(:disabled)').length}:null;})()"),"ArrowLeft roving focus navigation",10000);
 check("ArrowLeft moves actual focus one day without changing selection",!!keyboard,keyboard);
 await delay(400);check("No uncaught browser JavaScript exceptions",exceptions.length===0,exceptions.slice(0,5));
 await mkdir(evidenceDir,{recursive:true});const shot=await send("Page.captureScreenshot",{format:"png",captureBeyondViewport:false});const stem=browserName.toLowerCase()+"-"+mode.toLowerCase();const report={schema:1,issue:478,browser:browserName,mode,route,profile,checks,exceptions,failures,capturedAt:new Date().toISOString()};
 await writeFile(join(evidenceDir,"calendar-adjacent-"+stem+".png"),Buffer.from(shot.data,"base64"));await writeFile(join(evidenceDir,"calendar-adjacent-"+stem+".json"),JSON.stringify(report,null,2));console.log(browserName+" "+mode+": "+checks.filter(c=>c.pass).length+"/"+checks.length+" passed");
}catch(error){
 failures.push(String(error.stack||error));
 console.error(error.stack||error);
 console.error("Browser exceptions:",JSON.stringify(exceptions));
 try {
  const diagnostic=await evaluate("JSON.stringify({url:location.href,month:document.querySelector('[data-calendar-status=month]')?.textContent.trim(),selection:document.querySelector('[data-calendar-status=selection]')?.textContent.trim(),selected:document.querySelector('[data-calendar-selected-date]')?.textContent.trim(),heading:document.querySelector('#calendar-adjacent-probe table[role=grid]')?.getAttribute('aria-label'),targetDisabled:document.querySelector('#calendar-adjacent-probe button[aria-label=\"Sunday, November 29, 2026\"]')?.disabled,ready:document.querySelector('#calendar-adjacent-server-ready')?.outerHTML,blazor:!!window.Blazor})");
  console.error("Browser diagnostic:",diagnostic);
  await mkdir(evidenceDir,{recursive:true});
  await writeFile(join(evidenceDir,"calendar-adjacent-"+browserName.toLowerCase()+"-"+mode.toLowerCase()+"-failure.json"),JSON.stringify({issue:478,browser:browserName,mode,route,checks,exceptions,failures,diagnostic},null,2));
  const shot=await send("Page.captureScreenshot",{format:"png",captureBeyondViewport:false});
  await writeFile(join(evidenceDir,"calendar-adjacent-"+browserName.toLowerCase()+"-"+mode.toLowerCase()+"-failure.png"),Buffer.from(shot.data,"base64"));
 } catch(diagnosticError) { console.error("Failed collecting browser diagnostics:",diagnosticError.message); }
}
finally{try{ws?.close();}catch{}try{browser?.kill();}catch{}await delay(400);try{await rm(profile,{recursive:true,force:true,maxRetries:4,retryDelay:250});}catch{}}
if(failures.length)process.exitCode=1;
