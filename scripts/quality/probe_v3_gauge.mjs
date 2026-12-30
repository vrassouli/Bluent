import { spawn } from "node:child_process";
import { mkdir, mkdtemp, readFile, writeFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { setTimeout as wait } from "node:timers/promises";

const base=(process.argv[2]||"http://127.0.0.1:5089").replace(/\/$/,"");
const dir=join(process.cwd(),"docs/v3/quality/evidence/issue-487/runtime");
const profile=await mkdtemp(join(tmpdir(),"bui-gauge-"));
await mkdir(dir,{recursive:true});
const browserPath=process.env.BLUENT_GAUGE_BROWSER_PATH||"C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const checks=[], errors=[], pending=new Map();let seq=0,ws,browser;
const check=(name,ok,detail)=>{checks.push({name,passed:!!ok,detail:detail??null});console.log((ok?"PASS ":"FAIL ")+name)};
async function poll(fn,timeout=60000){const end=Date.now()+timeout;while(Date.now()<end){try{const x=await fn();if(x)return x}catch{}await wait(250)}throw new Error("poll timeout")}
function call(method,params={}){return new Promise((resolve,reject)=>{const id=++seq,t=setTimeout(()=>{pending.delete(id);reject(Error("CDP timeout "+method))},15000);pending.set(id,{resolve:x=>{clearTimeout(t);resolve(x)},reject});ws.send(JSON.stringify({id,method,params}))})}
async function ev(expression){const r=await call("Runtime.evaluate",{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.text);return r.result?.value}
async function snap(name){const r=await call("Page.captureScreenshot",{format:"png",captureBeyondViewport:true});const path=join(dir,"edge-"+name+".png");await writeFile(path,Buffer.from(r.data,"base64"));return path}
async function setValue(id,value){return ev("(()=>{const e=document.getElementById("+JSON.stringify(id)+");if(!e)return false;Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(e,"+JSON.stringify(String(value))+");e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}));return true})()")}
async function click(label){return ev("(()=>{const e=[...document.querySelectorAll('button')].find(x=>x.innerText.trim()==="+JSON.stringify(label)+");if(!e)return false;e.click();return true})()")}
const report={issue:487,browser:"Edge headless CDP",base,checks,errors,screenshots:[],startedAt:new Date().toISOString()};
try{
 browser=spawn(browserPath,["--headless=new","--no-sandbox","--disable-gpu","--no-first-run","--disable-extensions","--remote-debugging-port=0","--remote-allow-origins=*","--user-data-dir="+profile,"about:blank"],{stdio:"ignore",windowsHide:true});
 const port=await poll(async()=>Number((await readFile(join(profile,"DevToolsActivePort"),"utf8")).trim().split(/\r?\n/)[0]));
 const tabs=await(await fetch("http://127.0.0.1:"+port+"/json/list")).json(),target=tabs.find(x=>x.type==="page"&&x.webSocketDebuggerUrl);
 ws=new WebSocket(target.webSocketDebuggerUrl);
 await new Promise((ok,no)=>{ws.addEventListener("open",ok,{once:true});ws.addEventListener("error",no,{once:true})});
 ws.addEventListener("message",e=>{const m=JSON.parse(String(e.data));if(m.id){const p=pending.get(m.id);if(p){pending.delete(m.id);m.error?p.reject(Error(JSON.stringify(m.error))):p.resolve(m.result||{})}}if(m.method==="Runtime.exceptionThrown")errors.push({type:"exception",text:m.params.exceptionDetails?.text});if(m.method==="Runtime.consoleAPICalled"&&m.params.type==="error")errors.push({type:"console",text:m.params.args?.map(a=>a.value||a.description).join(" ")});if(m.method==="Network.responseReceived"&&m.params.response.status>=400&&!m.params.response.url.includes("hot-reload-settings"))errors.push({type:"http",status:m.params.response.status,url:m.params.response.url})});
 await call("Page.enable");await call("Runtime.enable");await call("Network.enable");await call("Emulation.setDeviceMetricsOverride",{width:1440,height:1100,deviceScaleFactor:1,mobile:false});
 await call("Page.navigate",{url:base+"/components/charts"});
 await poll(()=>ev("document.readyState==='complete'"));
  await poll(()=>ev("!!document.querySelector('h1')&&!!document.querySelector('[aria-label=\"Service availability\"] svg')"),90000);
 const initial=await ev("(()=>{const g=document.querySelector('[aria-label=\"Service availability\"]'),s=g?.querySelector('svg');return {id:g?.id,role:g?.getAttribute('role'),label:g?.getAttribute('aria-label'),min:g?.getAttribute('aria-valuemin'),max:g?.getAttribute('aria-valuemax'),now:g?.getAttribute('aria-valuenow'),valuetext:g?.getAttribute('aria-valuetext'),svg:!!s,hidden:s?.getAttribute('aria-hidden'),focusable:s?.getAttribute('focusable'),paths:s?.querySelectorAll('path').length,trackWidth:s?.querySelectorAll('path')[0]?.getAttribute('stroke-width'),valueWidth:s?.querySelectorAll('path')[1]?.getAttribute('stroke-width'),valueCap:s?.querySelectorAll('path')[1]?.getAttribute('stroke-linecap'),inputs:[...document.querySelectorAll('input')].map(e=>({id:e.id,type:e.type,value:e.value,checked:e.checked}))}})()");
 report.initial=initial;
 check("named meter host",initial.role==="meter"&&initial.label==="Service availability",initial);
 check("finite range and initial value",initial.min==="0"&&initial.max==="100"&&initial.now==="64",initial);
 check("decorative, non-focusable SVG",initial.svg&&initial.hidden==="true"&&initial.focusable==="false",initial);
 check("SVG geometry exists",initial.paths>=2,initial);
 check("Fluent arc weight and round value cap",initial.trackWidth==="9"&&initial.valueWidth==="9"&&initial.valueCap==="round",initial);
 report.screenshots.push(await snap("initial"));
 const id=initial.id;
 const setVal=await setValue("gauge-value",83);
 await poll(()=>ev("document.querySelector('[aria-label=\"Service availability\"]')?.getAttribute('aria-valuenow')==='83'"),12000);
 const v=await ev("(()=>{const g=document.querySelector('[aria-label=\"Service availability\"]');return {id:g.id,now:g.getAttribute('aria-valuenow'),text:g.getAttribute('aria-valuetext')}})()");
 check("Value update preserves host and updates ARIA",setVal&&v.id===id&&v.now==="83",v);
 check("async formatter supplies aria-valuetext",typeof v.text==="string"&&v.text.length>0,v);
 const fmt=await click("Range");await poll(()=>ev("document.querySelector('[aria-label=\"Service availability\"]')?.getAttribute('aria-valuetext')?.includes('/')"),10000);check("formatter changes update accessible value text",fmt,await ev("document.querySelector('[aria-label=\"Service availability\"]')?.getAttribute('aria-valuetext')"));
 const before=await ev("document.querySelector('[aria-label=\"Service availability\"] svg path:nth-of-type(2)')?.getAttribute('d')");
 const setMax=await setValue("gauge-max",120);await poll(()=>ev("document.querySelector('[aria-label=\"Service availability\"]')?.getAttribute('aria-valuemax')==='120'"),12000);
 const after=await ev("(()=>{const g=document.querySelector('[aria-label=\"Service availability\"]');return {id:g.id,max:g.getAttribute('aria-valuemax'),now:g.getAttribute('aria-valuenow'),d:g.querySelector('svg path:nth-of-type(2)')?.getAttribute('d')}})()");
 check("configuration update rebuilds SVG, preserves host",setMax&&after.id===id&&!!after.d&&before!==after.d,after);
 check("new range keeps aria value in bounds",Number(after.now)<=120,after);
  const minSet=await setValue("gauge-min",10); await poll(()=>ev("document.querySelector('[aria-label=\"Service availability\"]')?.getAttribute('aria-valuemin')==='10'"),12000); check("minimum range updates live",minSet,await ev("document.querySelector('[aria-label=\"Service availability\"]')?.getAttribute('aria-valuemin')"));
  const outOfRange=await setValue("gauge-max",50); await poll(()=>ev("document.querySelector('[aria-label=\"Service availability\"]')?.getAttribute('aria-valuenow')==='50'"),12000); const clamped=await ev("(()=>{const g=document.querySelector('[aria-label=\"Service availability\"]');return {min:g?.getAttribute('aria-valuemin'),max:g?.getAttribute('aria-valuemax'),now:g?.getAttribute('aria-valuenow'),text:g?.getAttribute('aria-valuetext'),svgText:g?.querySelector('svg text')?.textContent}})()"); check("lowering Max clamps the existing SVG value and formatter consistently",outOfRange&&clamped.min==='10'&&clamped.now==='50'&&clamped.text?.includes('50.0')&&clamped.svgText?.includes('50.0'),clamped); await setValue("gauge-max",120); await poll(()=>ev("document.querySelector('[aria-label=\"Service availability\"]')?.getAttribute('aria-valuemax')==='120'"),12000); await setValue("gauge-value",83); await poll(()=>ev("document.querySelector('[aria-label=\"Service availability\"]')?.getAttribute('aria-valuenow')==='83'"),12000);
  const pathBefore=await ev("document.querySelector('[aria-label=\"Service availability\"] svg path:nth-of-type(2)')?.getAttribute('d')"); await setValue("gauge-start-angle",210); await wait(400); await setValue("gauge-end-angle",30); await wait(400); await setValue("gauge-radius",44); await poll(()=>ev("document.querySelector('[aria-label=\"Service availability\"] svg path:nth-of-type(2)')?.getAttribute('d')!=="+JSON.stringify(pathBefore)),12000); const geometry=await ev("(()=>{const s=document.querySelector('[aria-label=\"Service availability\"] svg');return {viewBox:s?.getAttribute('viewBox'),path:s?.querySelector('path:nth-of-type(2)')?.getAttribute('d')}})()"); check("angles and radius dynamically rebuild SVG geometry",!!geometry.path&&geometry.path!==pathBefore,geometry);
  await setValue("gauge-svg-class","probe-gauge"); await wait(300); await setValue("gauge-dial-class","probe-dial"); await wait(300); await setValue("gauge-value-dial-class","probe-value-dial"); await wait(300); await setValue("gauge-value-class","probe-value-text"); await wait(300); await setValue("gauge-view-box","0 0 120 120"); await poll(()=>ev("document.querySelector('[aria-label=\"Service availability\"] svg')?.getAttribute('viewBox')==='0 0 120 120'"),12000); const styling=await ev("(()=>{const s=document.querySelector('[aria-label=\"Service availability\"] svg');return {gauge:s?.getAttribute('class'),dial:s?.querySelector('path')?.getAttribute('class'),valueDial:s?.querySelectorAll('path')[1]?.getAttribute('class'),valueText:s?.querySelector('text')?.getAttribute('class'),viewBox:s?.getAttribute('viewBox')}})()"); check("all public SVG styling and ViewBox parameters apply dynamically",styling.gauge?.includes('probe-gauge')&&styling.dial==='probe-dial'&&styling.valueDial==='probe-value-dial'&&styling.valueText==='probe-value-text'&&styling.viewBox==='0 0 120 120',styling);
 const colors=await click("Availability");await wait(500);check("threshold preset control works",colors,await ev("document.querySelector('[aria-label=\"Service availability\"] svg path:nth-of-type(2)')?.getAttribute('stroke')"));
  const hidden=await click("Hide value text");
  await poll(()=>ev("(()=>{const t=document.querySelector('[aria-label=\"Service availability\"] svg text');return !!t && t.textContent.trim().length===0;})()"),10000);
  const hiddenState=await ev("(()=>{const g=document.querySelector('[aria-label=\"Service availability\"]');const t=g?.querySelector('svg text');const b=[...document.querySelectorAll('button')].find(x=>x.innerText.trim()==='Show value text');return {button:!!b,textExists:!!t,text:t?.textContent,role:g?.getAttribute('role')}})()"); check("HideValue clears visible SVG label but retains meter host",hidden&&hiddenState.button&&hiddenState.textExists&&hiddenState.text.length===0&&hiddenState.role==="meter",hiddenState);
 const rtl=await ev("(()=>{const g=[...document.querySelectorAll('[role=meter]')].find(e=>e.getAttribute('aria-label')?.startsWith('System capacity'));const p=g?.closest('[dir=rtl]');return {found:!!g,direction:p?getComputedStyle(p).direction:null,theme:p?.getAttribute('data-bui-theme'),svg:!!g?.querySelector('svg')}})()");
 check("Dark RTL specimen has meter and SVG",rtl.found&&rtl.direction==="rtl"&&rtl.theme==="dark"&&rtl.svg,rtl);
 await call("Emulation.setDeviceMetricsOverride",{width:320,height:844,deviceScaleFactor:1,mobile:true});await wait(500);
 const narrow=await ev("(()=>{const r=document.querySelector('[aria-label=\"Service availability\"]').getBoundingClientRect();return {viewport:innerWidth,scroll:document.documentElement.scrollWidth,client:document.documentElement.clientWidth,host:r.width}})()");
 check("320px viewport avoids horizontal overflow",narrow.scroll<=narrow.client&&narrow.host>0,narrow);report.screenshots.push(await snap("narrow-320"));
 await call("Emulation.setEmulatedMedia",{features:[{name:"prefers-reduced-motion",value:"reduce"}]});await wait(300);const reduced=await ev("matchMedia('(prefers-reduced-motion: reduce)').matches");check("reduced motion preference emulation",reduced===true,reduced);
  const reducedValue=await setValue("gauge-value",77); await poll(()=>ev("document.querySelector('[aria-label=\"Service availability\"]')?.getAttribute('aria-valuenow')==='77'"),12000); const reducedTransition=await ev("(()=>{const p=document.querySelector('[aria-label=\"Service availability\"] svg path:nth-of-type(2)');const c=p?getComputedStyle(p):null;return {inline:p?.style.transition,duration:c?.transitionDuration,property:c?.transitionProperty}})()"); const reducedDurationZero=!reducedTransition.duration||reducedTransition.duration.split(',').every(x=>Number.parseFloat(x)===0); check("reduced motion applies value without a timed transition",reducedValue&&reducedDurationZero,reducedTransition);
  await call("Emulation.setEmulatedMedia",{features:[{name:"forced-colors",value:"active"}]}); await wait(500); const forcedState=await ev("(()=>{const s=document.querySelector('[aria-label=\"Service availability\"] svg');return {matches:matchMedia('(forced-colors: active)').matches,track:s?.querySelector('path')?.getAttribute('stroke'),valueDial:s?.querySelectorAll('path')[1]?.style.stroke,text:s?.querySelector('text')?.getAttribute('fill')}})()"); check("Forced Colors uses system track, highlight arc and text",forcedState.matches&&forcedState.track==='CanvasText'&&forcedState.valueDial?.toLowerCase()==='highlight'&&forcedState.text==='CanvasText',forcedState); report.screenshots.push(await snap("forced-colors-reduced-motion"));
  const forcedValue=await setValue("gauge-value",86); await poll(()=>ev("document.querySelector('[aria-label=\"Service availability\"] svg path:nth-of-type(2)')?.style.stroke?.toLowerCase()==='highlight'"),12000); const forcedValueState=await ev("(()=>{const g=document.querySelector('[aria-label=\"Service availability\"]');return {now:g?.getAttribute('aria-valuenow'),stroke:g?.querySelectorAll('svg path')[1]?.style.stroke}})()"); check("forced-colors remains applied during value updates",forcedValue&&forcedValueState.now==='86'&&forcedValueState.stroke?.toLowerCase()==='highlight',forcedValueState);
  await call("Emulation.setEmulatedMedia",{features:[]}); await wait(800); const restoredColors=await ev("(()=>{const s=document.querySelector('[aria-label=\"Service availability\"] svg');return {forced:matchMedia('(forced-colors: active)').matches,stroke:s?.querySelectorAll('path')[1]?.style.stroke,track:s?.querySelector('path')?.getAttribute('stroke')}})()"); check("leaving Forced Colors restores the caller threshold color",!restoredColors.forced&&restoredColors.stroke?.toLowerCase()!=='highlight'&&!!restoredColors.stroke,restoredColors);
 await call("Emulation.setEmulatedMedia",{features:[]});await call("Emulation.setDeviceMetricsOverride",{width:1440,height:1100,deviceScaleFactor:1,mobile:false});await wait(500);
 check("no browser runtime/network errors",errors.length===0,errors);report.final=await ev("(()=>{const g=document.querySelector('[aria-label=\"Service availability\"]');return {role:g?.getAttribute('role'),min:g?.getAttribute('aria-valuemin'),max:g?.getAttribute('aria-valuemax'),now:g?.getAttribute('aria-valuenow'),valuetext:g?.getAttribute('aria-valuetext')}})()");
}catch(e){errors.push({type:"probe",text:e?.stack||String(e)});console.error(e)}
finally {
  report.finishedAt=new Date().toISOString();
  report.passed=checks.filter(x=>x.passed).length;
  report.failed=checks.filter(x=>!x.passed).length;
  report.errors=errors;
  await writeFile(join(dir,"edge-gauge-runtime.json"),JSON.stringify(report,null,2));
  try { if (browser?.pid) await new Promise(resolve => { const killer = spawn("taskkill", ["/PID", String(browser.pid), "/T", "/F"], { stdio: "ignore", windowsHide: true }); killer.on("exit", resolve); killer.on("error", resolve); }); } catch { }
  try { ws?.close(); } catch { }
  try { browser?.kill(); } catch { }
  await wait(600);
  try { await rm(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 500 }); } catch { }
  console.log(JSON.stringify({passed:report.passed,failed:report.failed,errors:errors.length,evidence:join(dir,"edge-gauge-runtime.json")}));
  if(report.failed||errors.length) process.exitCode=1;
}
