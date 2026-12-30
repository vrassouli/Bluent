import { spawn } from "node:child_process";
import { mkdir, mkdtemp, readFile, writeFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { setTimeout as wait } from "node:timers/promises";

const base=(process.argv[2]||"http://localhost:5089").replace(/\/$/,"");
const dir=join(process.cwd(),"docs/v3/quality/evidence/issue-487/native-windows-high-contrast");
const profile=await mkdtemp(join(tmpdir(),process.env.BLUENT_GAUGE_PROFILE_PREFIX||"bui-gauge-server-"));
await mkdir(dir,{recursive:true});
const browserPath=process.env.BLUENT_GAUGE_BROWSER_PATH||"C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const checks=[],errors=[],pending=new Map();let sequence=0,ws,browser;
const check=(name,ok,detail)=>{checks.push({name,passed:!!ok,detail:detail??null});console.log((ok?"PASS ":"FAIL ")+name)};
async function poll(fn,timeout=60000){const end=Date.now()+timeout;while(Date.now()<end){try{const value=await fn();if(value)return value}catch{}await wait(250)}throw Error("poll timeout")}
function call(method,params={}){return new Promise((resolve,reject)=>{const id=++sequence,timer=setTimeout(()=>{pending.delete(id);reject(Error("CDP timeout: "+method))},15000);pending.set(id,{resolve:value=>{clearTimeout(timer);resolve(value)},reject});ws.send(JSON.stringify({id,method,params}))})}
async function ev(expression){const result=await call("Runtime.evaluate",{expression,returnByValue:true,awaitPromise:true});if(result.exceptionDetails)throw Error(result.exceptionDetails.text);return result.result?.value}
async function snap(name){const result=await call("Page.captureScreenshot",{format:"png",captureBeyondViewport:true});const path=join(dir,"edge-server-"+name+".png");await writeFile(path,Buffer.from(result.data,"base64"));return path}
const report={issue:487,browser:"Microsoft Edge headed Windows session · native High Contrast",mode:"Production InteractiveServer",url:base+"/compatibility/gauge-server",checks,errors,screenshots:[],startedAt:new Date().toISOString()};
try{
 browser=spawn(browserPath,["--no-sandbox","--disable-gpu","--no-first-run","--disable-extensions","--remote-debugging-port=0","--remote-allow-origins=*","--user-data-dir="+profile,"about:blank"],{stdio:"ignore",windowsHide:true});
 const port=await poll(async()=>Number((await readFile(join(profile,"DevToolsActivePort"),"utf8")).trim().split(/\r?\n/)[0]));
 const tabs=await(await fetch("http://127.0.0.1:"+port+"/json/list")).json();const target=tabs.find(x=>x.type==="page"&&x.webSocketDebuggerUrl);if(!target)throw Error("Edge page target missing");
 ws=new WebSocket(target.webSocketDebuggerUrl);await new Promise((resolve,reject)=>{ws.addEventListener("open",resolve,{once:true});ws.addEventListener("error",reject,{once:true})});
 ws.addEventListener("message",event=>{const message=JSON.parse(String(event.data));if(message.id){const waiter=pending.get(message.id);if(waiter){pending.delete(message.id);message.error?waiter.reject(Error(JSON.stringify(message.error))):waiter.resolve(message.result||{})}}if(message.method==="Runtime.exceptionThrown")errors.push({type:"exception",text:message.params?.exceptionDetails?.text});if(message.method==="Runtime.consoleAPICalled"&&message.params?.type==="error")errors.push({type:"console",text:message.params.args?.map(x=>x.value||x.description).join(" ")});if(message.method==="Network.responseReceived"&&message.params.response.status>=400&&!message.params.response.url.includes("hot-reload-settings"))errors.push({type:"http",status:message.params.response.status,url:message.params.response.url})});
 await call("Page.enable");await call("Runtime.enable");await call("Network.enable");await call("Emulation.setDeviceMetricsOverride",{width:1280,height:900,deviceScaleFactor:1,mobile:false});await call("Page.navigate",{url:report.url});
 await poll(()=>ev("document.readyState==='complete'"));
 await poll(()=>ev("document.querySelector('#gauge-server-ready')?.dataset.ready==='true'"),90000);
 await poll(()=>ev("(()=>{const g=document.querySelector('#gauge-server-meter');return !!g&&g.getAttribute('role')==='meter'&&!!g.querySelector('svg')})()"),30000);
 await poll(()=>ev("document.querySelector('#gauge-server-meter')?.getAttribute('aria-valuetext')==='42 percent'"),30000);
 const initial=await ev("(()=>{const g=document.querySelector('#gauge-server-meter');const s=g?.querySelector('svg');const p=s?.querySelectorAll('path')||[];const t=s?.querySelector('text');const sys=(name)=>{const n=document.createElementNS('http://www.w3.org/2000/svg','path');n.style.stroke=name;s?.append(n);const v=getComputedStyle(n).stroke;n.remove();return v};return {id:g?.id,role:g?.getAttribute('role'),label:g?.getAttribute('aria-label'),min:g?.getAttribute('aria-valuemin'),max:g?.getAttribute('aria-valuemax'),now:g?.getAttribute('aria-valuenow'),text:g?.getAttribute('aria-valuetext'),svg:!!s,hidden:s?.getAttribute('aria-hidden'),forcedColors:matchMedia('(forced-colors: active)').matches,trackAttr:p[0]?.getAttribute('stroke'),trackComputed:p[0]?getComputedStyle(p[0]).stroke:null,expectedCanvasText:s?sys('CanvasText'):null,valueAttr:p[1]?.getAttribute('stroke'),valueInline:p[1]?.style.stroke,valueComputed:p[1]?getComputedStyle(p[1]).stroke:null,expectedHighlight:s?sys('Highlight'):null,textFill:t?.getAttribute('fill'),textComputed:t?getComputedStyle(t).fill:null}})()");report.initial=initial;
 check("InteractiveServer hydrates decorative Gauge SVG",initial.svg&&initial.hidden==="true",initial);
 check("native Windows Forced Colors preference is active (not browser emulation)",initial.forcedColors===true,initial);check("meter exposes its name and initial value",initial.role==="meter"&&initial.label==="Server CPU utilization"&&initial.now==="42"&&initial.text==="42 percent",initial);check("native HC maps neutral track and SVG text to CanvasText",initial.trackAttr==="CanvasText"&&initial.textFill==="CanvasText"&&initial.trackComputed===initial.expectedCanvasText&&initial.textComputed===initial.expectedCanvasText,initial);check("native HC maps value arc to Highlight",initial.valueInline.toLowerCase()==="highlight"&&initial.valueComputed===initial.expectedHighlight,initial);
 report.screenshots.push(await snap("initial"));
 const button=await ev("(()=>{const b=[...document.querySelectorAll('button')].find(x=>x.innerText.trim()==='Increment server value');if(!b)return false;b.click();return true})()");
 await poll(()=>ev("document.querySelector('#gauge-server-meter')?.getAttribute('aria-valuenow')==='52'"),15000);
 const updated=await ev("(()=>{const g=document.querySelector('#gauge-server-meter');const s=g?.querySelector('svg');const p=s?.querySelectorAll('path')||[];return {id:g?.id,now:g?.getAttribute('aria-valuenow'),text:g?.getAttribute('aria-valuetext'),body:document.querySelector('#gauge-server-value')?.textContent?.trim(),svg:!!s,track:p[0]?.getAttribute('stroke'),value:p[1]?.style.stroke,forcedColors:matchMedia('(forced-colors: active)').matches}})()");check("InteractiveServer event updates meter value/text while preserving host",button&&updated.id==="gauge-server-meter"&&updated.now==="52"&&updated.text==="52 percent"&&updated.body==="52"&&updated.svg,updated);check("Highlight and CanvasText remain active after value update",updated.forcedColors===true&&updated.track==="CanvasText"&&updated.value.toLowerCase()==="highlight",updated);
 report.screenshots.push(await snap("updated"));
 await call("Page.navigate",{url:base+"/"});await poll(()=>ev("location.pathname==='/'"),30000);await wait(500);
 check("disposing Gauge by navigation produces no JS/console/network errors",errors.length===0,errors);
 report.afterNavigation={path:await ev("location.pathname"),errors:errors.length};
}catch(error){errors.push({type:"probe",text:error?.stack||String(error)});console.error(error)}
finally{
 report.finishedAt=new Date().toISOString();report.passed=checks.filter(x=>x.passed).length;report.failed=checks.filter(x=>!x.passed).length;report.errors=errors;
 await writeFile(join(dir,"edge-gauge-interactive-server.json"),JSON.stringify(report,null,2));
 try{if(browser?.pid)await new Promise(resolve=>{const killer=spawn("taskkill",["/PID",String(browser.pid),"/T","/F"],{stdio:"ignore",windowsHide:true});killer.on("exit",resolve);killer.on("error",resolve)})}catch{}
 try{ws?.close()}catch{}try{browser?.kill()}catch{}await wait(500);try{await rm(profile,{recursive:true,force:true,maxRetries:5,retryDelay:500})}catch{}
 console.log(JSON.stringify({passed:report.passed,failed:report.failed,errors:errors.length,evidence:join(dir,"edge-gauge-interactive-server.json")}));if(report.failed||errors.length)process.exitCode=1;
}
