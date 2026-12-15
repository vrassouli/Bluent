import { spawn, execFileSync } from "node:child_process";
import { mkdtemp, mkdir, readFile, writeFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { setTimeout as wait } from "node:timers/promises";
const base=(process.argv[2]||"http://127.0.0.1:5089").replace(/\/$/,"");
const browserPath=process.env.BLUENT_NVDA_BROWSER;
const evidenceDir=resolve("docs/v3/quality/evidence/issue-487/native-nvda");
const profile=await mkdtemp(join(tmpdir(),"bluent-v3-487-edge-nvda-"));
const checks=[];let browser,ws,seq=0;const pending=new Map();
const record=(name,pass,detail=null)=>{checks.push({name,passed:!!pass,detail});console.log((pass?"PASS ":"FAIL ")+name);};
const poll=async(fn,timeout=60000)=>{const end=Date.now()+timeout;let last="";while(Date.now()<end){try{const x=await fn();if(x)return x;}catch(e){last=String(e);}await wait(250);}throw new Error("Timed out: "+last);};
const call=(method,params={})=>new Promise((resolve,reject)=>{const id=++seq;const timer=setTimeout(()=>{pending.delete(id);reject(new Error("CDP timeout: "+method));},20000);pending.set(id,{resolve:v=>{clearTimeout(timer);resolve(v);},reject});ws.send(JSON.stringify({id,method,params}));});
const ev=async expression=>{const r=await call("Runtime.evaluate",{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw new Error(r.exceptionDetails.text);return r.result?.value;};
try{
 await mkdir(evidenceDir,{recursive:true});
 if(!browserPath)throw new Error("NVDA headed Edge path missing.");
 browser=spawn(browserPath,["--start-maximized","--no-first-run","--disable-extensions","--remote-debugging-port=0","--remote-allow-origins=*","--user-data-dir="+profile,"about:blank"],{stdio:"ignore",windowsHide:false});
 const port=await poll(async()=>Number((await readFile(join(profile,"DevToolsActivePort"),"utf8")).trim().split(/\r?\n/)[0]),35000);
 const tabs=await(await fetch("http://127.0.0.1:"+port+"/json/list")).json();
 const target=tabs.find(x=>x.type==="page"&&x.webSocketDebuggerUrl);
 if(!target)throw new Error("No Edge CDP page target.");
 ws=new WebSocket(target.webSocketDebuggerUrl);
 await new Promise((resolve,reject)=>{ws.addEventListener("open",resolve,{once:true});ws.addEventListener("error",reject,{once:true});});
 ws.addEventListener("message",e=>{const m=JSON.parse(String(e.data));if(m.id){const p=pending.get(m.id);if(p){pending.delete(m.id);m.error?p.reject(new Error(JSON.stringify(m.error))):p.resolve(m.result||{});}}});
 await call("Page.enable");await call("Runtime.enable");await call("Page.bringToFront");
 await call("Page.navigate",{url:base+"/compatibility/gauge-server"});
 await poll(()=>ev("document.readyState==='complete'"));
 await poll(()=>ev("document.querySelector('#gauge-server-ready')?.dataset.ready==='true'"),90000);
 await poll(()=>ev("(()=>{const g=document.querySelector('#gauge-server-meter');return !!g&&g.getAttribute('role')==='meter'&&!!g.querySelector('svg')&&g.getAttribute('aria-valuetext')==='42 percent'})()"),30000);
 const before=await ev("(()=>{const g=document.querySelector('#gauge-server-meter');return {name:g.getAttribute('aria-label'),role:g.getAttribute('role'),min:g.getAttribute('aria-valuemin'),max:g.getAttribute('aria-valuemax'),value:g.getAttribute('aria-valuenow'),text:g.getAttribute('aria-valuetext'),svgHidden:g.querySelector('svg')?.getAttribute('aria-hidden')}})()");
 record("production InteractiveServer exposes named Gauge meter before NVDA",before.role==="meter"&&before.name==="Server CPU utilization"&&before.value==="42"&&before.text==="42 percent",before);
 process.env.BLUENT_EDGE_PROFILE=profile;
 const output=join(evidenceDir,"edge-nvda-gauge-uia.json");
 const speech=join(evidenceDir,"edge-nvda-gauge-speech.txt");
 execFileSync("powershell.exe",["-NoProfile","-NonInteractive","-ExecutionPolicy","Bypass","-File",resolve("scripts/quality/probe_v3_gauge_nvda_uia.ps1")],{cwd:process.cwd(),env:{...process.env,BLUENT_NVDA_OUTPUT:output,BLUENT_NVDA_SPEECH:speech},encoding:"utf8",windowsHide:true});
 const uia=JSON.parse(await readFile(output,"utf8"));
 record("actual NVDA Speech Viewer and debug speech channel produced utterances",uia.nvdaProcessId===Number(process.env.BLUENT_NVDA_PID)&&uia.speechViewerWindow?.includes("Speech Viewer")&&uia.initialSpeech?.length>0,{pid:uia.nvdaProcessId,version:uia.nvdaVersion,viewerLength:uia.initialSpeech?.length});
 record("browser accessibility tree exposes Gauge as named non-focusable meter",uia.meter?.Name==="Server CPU utilization"&&uia.nativeKeyboardFocusable===false,uia.meter);
 record("NVDA Browse Mode speaks Gauge accessible name and current value",uia.initialAnnouncedName&&uia.initialAnnouncedValue,{name:uia.initialAnnouncedName,value:uia.initialAnnouncedValue,role:uia.initialAnnouncedMeterRole,transcript:uia.initialSpeech});
 const after=await poll(()=>ev("(()=>{const g=document.querySelector('#gauge-server-meter');return {value:g?.getAttribute('aria-valuenow'),text:g?.getAttribute('aria-valuetext'),body:document.querySelector('#gauge-server-value')?.textContent?.trim(),svgHidden:g?.querySelector('svg')?.getAttribute('aria-hidden')}})()"),15000);
 record("native Enter on Increment button updates live Gauge and ARIA to 52",after.value==="52"&&after.text==="52 percent"&&after.body==="52"&&after.svgHidden==="true",after);
 record("NVDA speaks updated Gauge value after rereading page",uia.updatedSpeech?.includes("52 percent"),uia.updatedSpeech);
 const screenshot=await call("Page.captureScreenshot",{format:"png",captureBeyondViewport:true});
 await writeFile(join(evidenceDir,"edge-nvda-gauge.png"),Buffer.from(screenshot.data,"base64"));
 const report={issue:487,browser:"Microsoft Edge headed Windows",renderMode:"Production-published InteractiveServer",nvdaVersion:uia.nvdaVersion,nvdaProcessId:uia.nvdaProcessId,route:base+"/compatibility/gauge-server",before,after,uiAutomation:uia,checks,passed:checks.filter(x=>x.passed).length,failed:checks.filter(x=>!x.passed).length,createdAt:new Date().toISOString()};
 await writeFile(join(evidenceDir,"report.json"),JSON.stringify(report,null,2));
 console.log(JSON.stringify({passed:report.passed,failed:report.failed,evidenceDir},null,2));
 if(report.failed)process.exitCode=1;
}catch(e){
 console.error(e);await mkdir(evidenceDir,{recursive:true});
 await writeFile(join(evidenceDir,"probe-error.txt"),String(e.stack||e));
 process.exitCode=1;
}finally{
 try{ws?.close();}catch{}
 if(browser&&browser.exitCode===null)browser.kill();
 await wait(300);
 try{
  const cleanup="$p=$env:BLUENT_EDGE_PROFILE;if(-not $p -or -not $p.Contains('bluent-v3-487-edge-nvda-')){throw 'Unsafe QA Edge cleanup scope.'};$xs=@(Get-CimInstance Win32_Process|Where-Object {$_.Name -eq 'msedge.exe' -and $_.CommandLine -and $_.CommandLine.Contains($p)});foreach($x in $xs){Stop-Process -Id ([int]$x.ProcessId) -Force -ErrorAction SilentlyContinue};Start-Sleep -Milliseconds 400;$left=@(Get-CimInstance Win32_Process|Where-Object {$_.Name -eq 'msedge.exe' -and $_.CommandLine -and $_.CommandLine.Contains($p)});if($left.Count){throw 'Owned Edge processes remain.'};'Owned Edge processes stopped: '+$xs.Count | Write-Output";
  execFileSync("powershell.exe",["-NoProfile","-NonInteractive","-Command",cleanup],{env:{...process.env,BLUENT_EDGE_PROFILE:profile},encoding:"utf8",windowsHide:true});
 }catch(e){console.error("Edge cleanup:",e.message);process.exitCode=1;}
 await rm(profile,{recursive:true,force:true,maxRetries:5,retryDelay:400});
}
