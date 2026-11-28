#!/usr/bin/env node
import {spawn} from "node:child_process";
import {mkdtemp,readFile,rm,mkdir,writeFile} from "node:fs/promises";
import {tmpdir} from "node:os";
import {join} from "node:path";
import {setTimeout as delay} from "node:timers/promises";
const origin=(process.argv[2]||"http://127.0.0.1:5185").replace(/\/$/,"");
const mode=process.env.BLUENT_TIMEFIELD_RENDER_MODE||"WebAssembly";
const name=process.env.BLUENT_TIMEFIELD_BROWSER||"Chrome";
const route=process.env.BLUENT_TIMEFIELD_ROUTE||(mode==="InteractiveServer"?"/compatibility/timefield-server":"/compatibility/timefield-probe");
const exe=process.env.BROWSER_PATH||(name==="Edge"?"C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe":"C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe");
const dir=process.env.BLUENT_TIMEFIELD_EVIDENCE_DIR||join(process.cwd(),"docs/v3/quality/evidence","BLUENT-TIMEFIELD-"+name+"-"+mode+"-2026-11-28");
const profile=await mkdtemp(join(tmpdir(),"bluent-v3-439-timefield-"));
const checks=[],failures=[],errors=[],network=[];
let proc,ws,seq=0; const pending=new Map();
const check=(n,p,d=null)=>{checks.push({name:n,pass:!!p,details:d});if(!p)failures.push(n);console.log((p?"PASS ":"FAIL ")+n);};
const poll=async(fn,label,ms=20000)=>{const end=Date.now()+ms;while(Date.now()<end){try{const v=await fn();if(v)return v;}catch{}await delay(150);}throw Error("Timed out: "+label);};
const send=(method,params={})=>new Promise((resolve,reject)=>{const id=++seq,t=setTimeout(()=>{pending.delete(id);reject(Error("CDP "+method));},12000);pending.set(id,{resolve:v=>{clearTimeout(t);resolve(v);},reject:e=>{clearTimeout(t);reject(e);}});ws.send(JSON.stringify({id,method,params}));});
const ev=async expression=>{const r=await send("Runtime.evaluate",{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.text);return r.result?.value;};
const out=id=>ev("document.querySelector("+JSON.stringify(id)+")?.textContent?.trim() ?? null");
const val=id=>ev("document.querySelector("+JSON.stringify(id)+")?.value ?? null");
const blur=id=>ev("document.querySelector("+JSON.stringify(id)+")?.blur()");
const key=async(k,code,vk,mods=0)=>{await send("Input.dispatchKeyEvent",{type:"keyDown",key:k,code,modifiers:mods,windowsVirtualKeyCode:vk,nativeVirtualKeyCode:vk});await send("Input.dispatchKeyEvent",{type:"keyUp",key:k,code,modifiers:mods,windowsVirtualKeyCode:vk,nativeVirtualKeyCode:vk});};
const type=async(id,text)=>{const ok=await ev("(()=>{const e=document.querySelector("+JSON.stringify(id)+");if(!e||e.disabled)return false;e.scrollIntoView({block:'center'});e.focus();return document.activeElement===e;})()");if(!ok)throw Error("Cannot focus "+id);await key("Control","ControlLeft",17);await key("a","KeyA",65,2);await key("Control","ControlLeft",17);await key("Backspace","Backspace",8);await send("Input.insertText",{text});};
try{
 proc=spawn(exe,["--headless=new","--no-sandbox","--disable-gpu","--no-first-run","--disable-extensions","--disable-background-networking","--disable-crash-reporter","--remote-debugging-port=0","--remote-allow-origins=*","--user-data-dir="+profile,"about:blank"],{stdio: "ignore",windowsHide:true});
 const port=await poll(async()=>{const t=await readFile(join(profile,"DevToolsActivePort"),"utf8");return t.trim().split(/\r?\n/)[0];},"DevTools port",60000);
 const tabs=await(await fetch("http://127.0.0.1:"+port+"/json/list")).json(),tab=tabs.find(x=>x.type==="page"&&x.webSocketDebuggerUrl);if(!tab)throw Error("No page target");
 ws=new WebSocket(tab.webSocketDebuggerUrl);await new Promise((res,rej)=>{ws.addEventListener("open",res,{once:true});ws.addEventListener("error",rej,{once:true});});
 ws.addEventListener("message",e=>{const m=JSON.parse(String(e.data));if(m.method==="Runtime.exceptionThrown")errors.push(JSON.stringify({text:m.params.exceptionDetails?.text,description:m.params.exceptionDetails?.exception?.description,stack:m.params.exceptionDetails?.stackTrace}));if(m.method==="Runtime.consoleAPICalled"&&m.params.type==="error")errors.push((m.params.args||[]).map(x=>x.value||x.description||"").join(" "));if(m.method==="Network.loadingFailed"&&!String(m.params.errorText||"").includes("ERR_ABORTED"))network.push(m.params.errorText);const w=pending.get(m.id);if(w){pending.delete(m.id);m.error?w.reject(Error(JSON.stringify(m.error))):w.resolve(m.result||{});}});
 await send("Page.enable");
 await send("Runtime.enable");
 await send("Network.enable");
 await send("Page.navigate",{url:origin+route});
 await poll(()=>ev("(()=>{const m=document.querySelector('#timefield-probe-ready')||document.querySelector('#timefield-interactive-ready');return m?.dataset.ready==='true'&&!!document.querySelector('#timefield-probe-clock')})()"),"interactive fixture",30000); check(name+"/"+mode+" route loads",true,{url:origin+route});
 const initial=await ev("(()=>{const ids=['clock','seconds','oninput','datetime','duration','negative-duration','culture','addons','large','disabled','rtl'];const f=Object.fromEntries(ids.map(i=>{const e=document.querySelector('#timefield-probe-'+i);return[i,e?{value:e.value,type:e.type,dir:e.dir,disabled:e.disabled,parent:e.parentElement?.className}:null]}));return{f,addon:document.querySelector('#timefield-probe-addons')?.parentElement?.textContent,rtl:document.querySelector('#timefield-probe-rtl-value')?.textContent?.trim()}})()");
 check("TimeOnly/seconds/DateTime/TimeSpan initial format",initial.f.clock?.value==="09:30"&&initial.f.seconds?.value==="09:30:45"&&initial.f.datetime?.value==="09:30:15"&&initial.f.duration?.value==="1.03:05"&&initial.f["negative-duration"]?.value==="-1.03:05:09",initial.f);
 check("native textbox, disabled, size/addons, RTL",initial.f.clock?.type==="text"&&initial.f.clock.dir==="ltr"&&initial.f.disabled?.disabled&&String(initial.f.addons?.parent).includes("small")&&String(initial.f.large?.parent).includes("large")&&String(initial.addon).includes("UTC")&&initial.f.rtl?.dir==="ltr"&&String(initial.rtl).includes("10:30:15"),initial);
 check("Culture TimeSeparator rendered",initial.f.culture?.value==="09.05",initial.f.culture);
 await type("#timefield-probe-clock","21:45");const before=await out("#timefield-probe-clock-value");check("onchange defers model update before blur",before==="09:30",before);await blur("#timefield-probe-clock");
 const after=await poll(async()=>{const x=await out("#timefield-probe-clock-value");return x==="21:45"?x:false;},"onchange model commit");check("onchange commits on blur",after==="21:45",after);
 await type("#timefield-probe-oninput","18:20");const live=await poll(async()=>{const x=await out("#timefield-probe-oninput-value");return x==="18:20"?x:false;},"oninput model update");check("BindValueEvent=oninput updates immediately",live==="18:20",live);await blur("#timefield-probe-oninput");
 await type("#timefield-probe-seconds","21:45:30");await blur("#timefield-probe-seconds");const sec=await poll(async()=>{const x=await out("#timefield-probe-seconds-value");return x==="21:45:30"?x:false;},"seconds edit");check("seconds round-trip",sec==="21:45:30",sec);
 await type("#timefield-probe-datetime","21:45:30");await blur("#timefield-probe-datetime");const dt=await poll(async()=>{const x=await out("#timefield-probe-datetime-value");return x==="2026-04-09 21:45:30|Utc"?x:false;},"DateTime date and Kind");check("DateTime retains existing calendar date and Utc Kind",dt==="2026-04-09 21:45:30|Utc",dt);
 await type("#timefield-probe-duration","1.01:05");await blur("#timefield-probe-duration");const dur=await poll(async()=>{const x=await out("#timefield-probe-duration-value");return x==="1.01:05:00"?x:false;},"duration edit");check("duration above 24h round-trips",dur==="1.01:05:00",dur);
 await type("#timefield-probe-negative-duration","-00:30:09");await blur("#timefield-probe-negative-duration");const neg=await poll(async()=>{const x=await out("#timefield-probe-negative-duration-value");return x==="-00:30:09"?x:false;},"negative duration adit");check("negative duration sign and seconds retained",neg==="-00:30:09",neg);
 await type("#timefield-probe-culture","21.45");await blur("#timefield-probe-culture");const cult=await poll(async()=>{const x=await out("#timefield-probe-culture-value");return x==="21:45"?x:false;},"culture parse");check("custom clock separator parsed",cult==="21:45",cult);
 const prev=await out("#timefield-probe-clock-value");await type("#timefield-probe-clock","25:61");await blur("#timefield-probe-clock");await delay(200);const invalid=await out("#timefield-probe-clock-value");check("invalid clock text cannot overwrite typed model",prev===invalid,{previous:prev,after:invalid,input:await val("#timefield-probe-clock")});
 await type("#timefield-probe-required","");await blur("#timefield-probe-required");const empty=await val("#timefield-probe-required");await ev("document.querySelector('#timefield-probe-submit')?.click()");await delay(200);const vtext=await ev("document.querySelector('#timefield-probe-required')?.parentElement?.parentElement?.textContent??''");check("EditForm required validation",empty===""&&vtext.includes("Choose a clock time."),vtext.trim());
 await send("Emulation.setDeviceMetricsOverride",{width:320,height:900,deviceScaleFactor:1,mobile:true});await delay(150);const responsive=await ev("(()=>{const r=document.documentElement,e=document.querySelector('#timefield-probe-clock')?.getBoundingClientRect();return{width:r.clientWidth,scroll:r.scrollWidth,left:e?.left,right:e?.right,overflow:r.scrollWidth>r.clientWidth+1}})()");check("320px viewport no horizontal overflow",responsive.width===320&&!responsive.overflow&&responsive.left>=0&&responsive.right<=320,responsive);await send("Emulation.clearDeviceMetricsOverride");
 const visualRoute="/components/time-fields";await send("Page.navigate",{url:origin+visualRoute});await poll(()=>ev("!!document.querySelector(\u0027#timefield-clock\u0027)&&document.querySelector(\u0027h1\u0027)?.textContent?.trim()===\"TimeField\""),"public TimeField showcase visual route",30000);await send("Emulation.setDeviceMetricsOverride",{width:1440,height:1000,deviceScaleFactor:1,mobile:false});await ev("document.activeElement?.blur();window.scrollTo(0,0)");await delay(300);const metrics=await send("Page.getLayoutMetrics");const content=metrics.cssContentSize||metrics.contentSize;const shot=await send("Page.captureScreenshot",{format:"png",captureBeyondViewport:true,clip:{x:0,y:0,width:Math.min(1440,content.width),height:Math.min(5000,content.height),scale:1}});await mkdir(dir,{recursive:true});const png=join(dir,"timefield-showcase.png");await writeFile(png,Buffer.from(shot.data,"base64"));
 check("no browser JavaScript/console errors",errors.length===0,errors);check("no application network failures",network.length===0,network);
 const report={issue:439,browser:name,renderMode:mode,origin,route,visualRoute:"/components/time-fields",date:"2026-11-28",checksPassed:checks.filter(x=>x.pass).length,checksTotal:checks.length,failures,errors,network,screenshot:png,checks};await writeFile(join(dir,"timefield-probe.json"),JSON.stringify(report,null,2));console.log(JSON.stringify(report,null,2));if(failures.length)process.exitCode=1;
}catch(e){console.error(e?.stack||e);process.exitCode=1;}finally{
 try{if(ws?.readyState===WebSocket.OPEN){try{await send("Browser.close");}catch{}ws.close();}}catch{}
 if(proc&&proc.exitCode===null){try{proc.kill();}catch{}await Promise.race([new Promise(r=>proc.once("exit",r)),delay(4000)]);}
 await rm(profile,{recursive:true,force:true}).catch(()=>{});
}
