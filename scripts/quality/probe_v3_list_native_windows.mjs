#!/usr/bin/env node
// #468 native Windows High Contrast + NVDA acceptance probe.
// This uses a visible Edge window and Windows UI Automation/physical key injection.
// Chromium forced-colors emulation and AX-tree inspection are deliberately not used here.
import {spawn,execFileSync} from "node:child_process";
import {existsSync,mkdtempSync,readFileSync,rmSync,writeFileSync,mkdirSync} from "node:fs";
import {tmpdir} from "node:os";
import {join,resolve} from "node:path";
import {setTimeout as wait} from "node:timers/promises";
import {fileURLToPath} from "node:url";

const root = resolve(fileURLToPath(new URL("../../", import.meta.url)));
const base = (process.argv[2] || "").replace(/\/+$/, "");
if (!base) throw new Error("A production InteractiveServer host URL is required.");
const browserExe = process.env.CHROME_PATH || "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe";
const nvdaPid = Number(process.env.BLUENT_NVDA_PID || 0);
const nvdaLog = process.env.BLUENT_NVDA_LOG;
if (!existsSync(browserExe)) throw new Error("Edge executable missing: " + browserExe);
if (!(nvdaPid > 0) || !nvdaLog || !existsSync(nvdaLog)) throw new Error("An isolated live NVDA process and its debug log are required.");

const profilePrefix = "bluent-v3-468-native-" + process.pid + "-" + Date.now() + "-";
const profile = mkdtempSync(join(tmpdir(),profilePrefix));
const evidence = resolve(join(root,"docs/v3/quality/evidence/issue-468/native-windows-high-contrast"));
mkdirSync(evidence,{recursive:true});
const checks = [];
const errors = [];
let browser, ws, sequence = 0;
const pending = new Map();

function record(name,pass,detail=null) {
  checks.push({name,pass:!!pass,detail});
  console.log("NATIVE_QA " + (pass ? "PASS " : "FAIL ") + name);
}
async function until(fn,label,timeout=90000) {
  const end = Date.now()+timeout;
  let last = "";
  while (Date.now()<end) {
    try { const result=await fn(); if(result) return result; } catch(e) { last=String(e); }
    await wait(250);
  }
  throw new Error("Timeout " + label + ": " + last);
}
function cdp(method,params={}) {
  return new Promise((resolve,reject) => {
    const id=++sequence;
    const timer=setTimeout(()=>{pending.delete(id);reject(new Error("CDP timeout "+method));},20000);
    pending.set(id,{resolve,reject,timer});
    ws.send(JSON.stringify({id,method,params}));
  });
}
async function js(expression) {
  const response=await cdp("Runtime.evaluate",{expression,returnByValue:true,awaitPromise:true});
  if(response.exceptionDetails) throw new Error(response.exceptionDetails.text || JSON.stringify(response.exceptionDetails));
  return response.result?.value;
}
async function screenshot(name) {
  const png=await cdp("Page.captureScreenshot",{format:"png",fromSurface:true,captureBeyondViewport:false});
  const path=join(evidence,"edge-server-native-hc-white-"+name+".png");
  writeFileSync(path,Buffer.from(png.data,"base64"));
  return path;
}
function launch(exe,args) {
  const child=spawn(exe,args,{windowsHide:false,stdio:["ignore","ignore","pipe"]});
  let tail="";
  child.stderr.on("data",chunk=>{tail=(tail+String(chunk)).slice(-6000);});
  child.tail=()=>tail;
  return child;
}

try {
  const url=base+"/compatibility/lists-server";
  const hostResponse=await fetch(url);
  if(!hostResponse.ok) throw new Error("List server host HTTP "+hostResponse.status);
  browser=launch(browserExe,[
    "--no-sandbox","--disable-gpu","--no-first-run","--disable-extensions",
    "--start-maximized","--remote-debugging-port=0","--remote-allow-origins=*",
    "--user-data-dir="+profile,"about:blank"
  ]);
  const portFile=join(profile,"DevToolsActivePort");
  const port=await until(()=>existsSync(portFile)?readFileSync(portFile,"utf8").split(/\r?\n/)[0]:false,"Edge DevTools port",35000);
  const tab=await until(async()=>(await(await fetch("http://127.0.0.1:"+port+"/json/list")).json()).find(x=>x.type==="page"&&x.webSocketDebuggerUrl),"Edge CDP page");
  ws=new WebSocket(tab.webSocketDebuggerUrl);
  await new Promise((resolve,reject)=>{ws.addEventListener("open",resolve,{once:true});ws.addEventListener("error",reject,{once:true});});
  ws.addEventListener("message",event=>{
    const m=JSON.parse(String(event.data));
    if(m.method==="Runtime.exceptionThrown") errors.push({kind:"exception",detail:m.params?.exceptionDetails?.text});
    if(m.method==="Runtime.consoleAPICalled" && m.params?.type==="error") errors.push({kind:"console",detail:(m.params.args||[]).map(x=>x.value||x.description||"").join(" ")});
    if(m.method==="Network.loadingFailed" && !String(m.params?.errorText||"").includes("ERR_ABORTED")) errors.push({kind:"network",detail:m.params?.errorText});
    const waiter=pending.get(m.id);
    if(!waiter) return;
    clearTimeout(waiter.timer); pending.delete(m.id);
    if(m.error) waiter.reject(new Error(JSON.stringify(m.error))); else waiter.resolve(m.result||{});
  });
  await cdp("Page.enable");
  await cdp("Runtime.enable");
  await cdp("Network.enable");
  await cdp("Page.navigate",{url});
  await until(()=>js("document.readyState === 'complete'"),"document ready");
  await until(()=>js("document.querySelector('#list-server-ready')?.dataset.ready === 'true'"),"InteractiveServer circuit readiness",60000);
  await until(()=>js("document.querySelector('h1')?.textContent?.trim() === 'Lists' && document.querySelectorAll('.bui-list[role=listbox]').length >= 5"),"List showcase hydration",60000);

  const state=await js("(() => { const root=document.querySelector('.bui-list[role=\"listbox\"][aria-label=\"Workspace sections\"]'); const options=[...(root?.querySelectorAll(':scope > [role=\"option\"]')||[])]; const style=root?getComputedStyle(root):null; const first=options[0]?getComputedStyle(options[0]):null; return {forcedColors:matchMedia('(forced-colors: active)').matches, rootName:root?.getAttribute('aria-label')||null, listboxCount:document.querySelectorAll('.bui-list[role=listbox]').length, optionNames:options.map(x=>x.textContent.trim()), selected:options.map(x=>x.getAttribute('aria-selected')), rootBackground:style?.backgroundColor||null, rootForeground:style?.color||null, optionBackground:first?.backgroundColor||null, optionForeground:first?.color||null}; })()");
  record("Edge reflects native Windows High Contrast White through forced-colors media",state.forcedColors===true,state);
  record("Production InteractiveServer exposes accessible Listbox and option names",state.listboxCount>=5 && state.rootName==="Workspace sections" && state.optionNames.length===4,state);
  const beforePath=await screenshot("before-native-uia");

  const uiaReport=join(evidence,"edge-server-native-hc-white-nvda-uia.json");
  const speechPath=join(evidence,"edge-server-native-hc-white-nvda-speech.txt");
  execFileSync("powershell.exe",["-NoProfile","-NonInteractive","-ExecutionPolicy","Bypass","-File",join(root,"scripts/quality/probe_v3_list_native_uia.ps1")],{
    cwd:root,encoding:"utf8",windowsHide:true,
    env:{...process.env,BLUENT_PROFILE:profile,BLUENT_NVDA_PID:String(nvdaPid),BLUENT_NVDA_LOG:nvdaLog,
      BLUENT_NVDA_VERSION:process.env.BLUENT_NVDA_VERSION||"",BLUENT_NVDA_OUTPUT:uiaReport,BLUENT_NVDA_SPEECH:speechPath}
  });
  const uia=JSON.parse(readFileSync(uiaReport,"utf8").replace(/^\uFEFF/,""));
  const after=await js("(() => { const single=document.querySelector('.bui-list[role=\"listbox\"][aria-label=\"Workspace sections\"]'); const multi=document.querySelector('.bui-list[role=\"listbox\"][aria-label=\"Choose categories\"]'); return {activeText:document.activeElement?.textContent?.trim()||null, single:[...(single?.querySelectorAll(':scope > [role=\"option\"]')||[])].map(x=>({name:x.textContent.trim(),selected:x.getAttribute('aria-selected'),tabIndex:x.tabIndex})), multi:[...(multi?.querySelectorAll(':scope > [role=\"option\"]')||[])].map(x=>({name:x.textContent.trim(),selected:x.getAttribute('aria-selected'),tabIndex:x.tabIndex})), forcedColors:matchMedia('(forced-colors: active)').matches}; })()");
  record("Windows UI Automation maps both semantic Listbox controls and their options",!!uia.singleListbox && !!uia.multiListbox && String(uia.singleFirstOption).includes("My files"),{single:uia.singleListbox,multi:uia.multiListbox,options:uia.multiOptions});
  record("Native ArrowDown moves focus to the next single-select option",uia.recentReceivedNativeFocus && String(uia.focusAfterArrow?.Name).includes("Recent"),{uia:uia.focusAfterArrow,domAfterSubsequentMultiFocus:after.activeText});
  record("Native Space selects the focused multiple-select option",after.multi.some(item=>item.name.includes("Books") && item.selected==="true"),{multi:after.multi,focusAfterSpace:uia.focusAfterSpace});
  record("NVDA speaks all four tested List option names",uia.matchedSpeechTokens.length===4,{matched:uia.matchedSpeechTokens,missing:uia.missingSpeechTokens,focusAfterComputers:uia.focusAfterComputers});
  record("Native Windows forced-colors remains active after native input",after.forcedColors===true,after);
  const afterPath=await screenshot("after-native-uia");
  const report={issue:468,capturedAt:new Date().toISOString(),browser:"Edge",host:"production InteractiveServer",
    route:"/compatibility/lists-server",windowsContrastScheme:"High Contrast White",nativeHighContrast:true,
    nvdaVersion:uia.nvdaVersion,mediaAndTheme:state,uiAutomation:uia,domAfterNativeInput:after,
    checks,errors,screenshots:[beforePath,afterPath]};
  const jsonPath=join(evidence,"edge-server-native-hc-white-nvda.json");
  writeFileSync(jsonPath,JSON.stringify(report,null,2)+"\n","utf8");
  console.log("NATIVE_LIST_EVIDENCE "+jsonPath);
  console.log("NATIVE_LIST_REPORT "+JSON.stringify(report));
  if(checks.some(x=>!x.pass)||errors.length) process.exitCode=1;
} catch(error) {
  console.error("NATIVE_LIST_FATAL",error?.stack||error);
  const report={issue:468,capturedAt:new Date().toISOString(),browser:"Edge",nativeHighContrast:true,checks,errors:[String(error)]};
  try { writeFileSync(join(evidence,"edge-server-native-hc-white-nvda.json"),JSON.stringify(report,null,2)+"\n"); } catch {}
  process.exitCode=1;
} finally {
  for(const waiter of pending.values()){clearTimeout(waiter.timer);waiter.reject(new Error("Native List probe closed"));}
  ws?.close();
  if(browser&&!browser.killed){try{execFileSync("taskkill.exe",["/PID",String(browser.pid),"/T","/F"],{encoding:"utf8",windowsHide:true,stdio:"ignore"});}catch{browser.kill();}}
  await wait(500);
  try{rmSync(profile,{recursive:true,force:true});}catch{}
}
