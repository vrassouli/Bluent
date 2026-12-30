import { spawn, execFileSync } from "node:child_process";
import { mkdtemp, readFile, mkdir, writeFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { setTimeout as delay } from "node:timers/promises";

const baseUrl = process.argv[2];
if (!baseUrl) throw new Error("Usage: node probe_v3_undotoolbarbutton.mjs <baseUrl>");
const browserPath = process.env.BLUENT_V3_BROWSER_PATH || "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const browserLabel = process.env.BLUENT_V3_BROWSER_LABEL || "Edge";
const profilePrefix = process.env.BLUENT_V3_PROFILE_PREFIX || "bluent-v3-543-undo-";
const profile = await mkdtemp(join(tmpdir(), profilePrefix));
const evidenceDir = join(process.cwd(), "docs", "v3", "quality", "evidence", "issue-543", "runtime");
await mkdir(evidenceDir, { recursive: true });
const checks = [], errors = [], httpErrors = [], pending = new Map();
let browser, ws, seq = 0;
const record = (name, pass, detail) => {
  checks.push({ name, pass: !!pass, detail });
  console.log((pass ? "PASS " : "FAIL ") + name);
};
const send = (method, params = {}) => new Promise((resolve, reject) => {
  const id = ++seq;
  const timer = setTimeout(() => { pending.delete(id); reject(Error("CDP timeout: " + method)); }, 15000);
  pending.set(id, {
    resolve: value => { clearTimeout(timer); resolve(value); },
    reject: error => { clearTimeout(timer); reject(error); }
  });
  ws.send(JSON.stringify({ id, method, params }));
});
const evaluate = async expression => {
  const result = await send("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true });
  if (result.exceptionDetails) throw Error(result.exceptionDetails.text);
  return result.result?.value;
};
const poll = async (fn, description, timeout = 15000) => {
  const end = Date.now() + timeout;
  while (Date.now() < end) {
    const value = await fn();
    if (value) return value;
    await delay(200);
  }
  throw Error("Timeout: " + description);
};
const buttonExpression = (label, mode = "text") => {
  const predicate = mode === "aria"
    ? 'b.getAttribute("aria-label")===' + JSON.stringify(label)
    : '(b.innerText||"").trim()===' + JSON.stringify(label);
  return '(() => [...document.querySelectorAll("button")].find(b => ' + predicate + '))()';
};
const click = async (label, mode = "text") => {
  const target = await evaluate('(() => { const b=' + buttonExpression(label, mode) + '; if(!b)return null; b.scrollIntoView({block:"center",inline:"center"}); const r=b.getBoundingClientRect(); return {x:r.left+r.width/2,y:r.top+r.height/2,w:r.width,h:r.height,disabled:!!b.disabled}; })()');
  if (!target || !target.w || !target.h || target.disabled)
    throw Error("Unavailable button " + label + ": " + JSON.stringify(target));
  await send("Input.dispatchMouseEvent", {type:"mouseMoved",x:target.x,y:target.y,button:"none",buttons:0});
  await send("Input.dispatchMouseEvent", {type:"mousePressed",x:target.x,y:target.y,button:"left",buttons:1,clickCount:1});
  await send("Input.dispatchMouseEvent", {type:"mouseReleased",x:target.x,y:target.y,button:"left",buttons:0,clickCount:1});
};
const state = () => evaluate('(() => { const undo=' + buttonExpression("Undo") + '; const ps=[...document.querySelectorAll("p")]; const v=ps.find(p=>(p.textContent||"").trim().startsWith("Value:"))?.textContent||""; const h=ps.find(p=>(p.textContent||"").includes("History:"))?.textContent||""; const status=document.querySelector(\'[role="status"][aria-live="polite"]\')?.textContent.trim()||""; const title=[...document.querySelectorAll("h3")].find(x=>["Quarterly forecast","Budget proposal"].includes(x.textContent.trim()))?.textContent.trim()||""; return {value:Number((v.match(/Value:\\s*(-?\\d+)/)||[])[1]??NaN),history:Number((h.match(/History:\\s*(\\d+)/)||[])[1]??NaN),undoDisabled:undo?.disabled??null,status,title}; })()');
const waitState = predicate => poll(async () => {
  const current = await state();
  return predicate(current) ? current : null;
}, "expected UndoToolbarButton state");
const key = async (keyName, code, keyCode) => {
  await send("Input.dispatchKeyEvent", {type:"keyDown",key:keyName,text:(keyName === "Enter" ? "\r" : undefined),unmodifiedText:(keyName === "Enter" ? "\r" : undefined),code,windowsVirtualKeyCode:keyCode});
  await send("Input.dispatchKeyEvent", {type:"keyUp",key:keyName,code,windowsVirtualKeyCode:keyCode});
};

try {
  browser = spawn(browserPath, [
    "--headless=new","--no-sandbox","--disable-gpu","--no-first-run","--disable-extensions",
    "--ignore-certificate-errors","--remote-debugging-port=0","--remote-allow-origins=*",
    "--user-data-dir="+profile,"about:blank"
  ], {stdio:"ignore",windowsHide:true});
  const port = await poll(async () => {
    try { return (await readFile(join(profile,"DevToolsActivePort"),"utf8")).trim().split(/\r?\n/)[0]; }
    catch { return null; }
  }, "browser remote debugging port", 60000);
  const tabs = await (await fetch("http://127.0.0.1:"+port+"/json/list")).json();
  const tab = tabs.find(item => item.type==="page" && item.webSocketDebuggerUrl);
  if (!tab) throw Error("No CDP page found");
  ws = new WebSocket(tab.webSocketDebuggerUrl);
  await new Promise((resolve,reject) => {
    ws.addEventListener("open",resolve,{once:true});
    ws.addEventListener("error",reject,{once:true});
  });
  ws.addEventListener("message",event => {
    const message=JSON.parse(event.data);
    if(message.id) {
      const handler=pending.get(message.id);
      if(handler) {
        pending.delete(message.id);
        message.error ? handler.reject(Error(JSON.stringify(message.error))) : handler.resolve(message.result||{});
      }
    }
    if(message.method==="Runtime.exceptionThrown") errors.push(message.params?.exceptionDetails?.text||"runtime exception");
    if(message.method==="Runtime.consoleAPICalled" && message.params?.type==="error")
      errors.push(message.params?.args?.map(arg=>arg.value||arg.description||"").join(" "));
    if(message.method==="Network.responseReceived" && message.params?.response?.status>=400)
      httpErrors.push({status:message.params.response.status,url:message.params.response.url});
    if(message.method==="Network.loadingFailed") httpErrors.push({error:message.params?.errorText||"network loading failed"});
  });

  await send("Page.enable"); await send("Runtime.enable"); await send("Network.enable");
  await send("Emulation.setDeviceMetricsOverride",{width:1024,height:900,deviceScaleFactor:1,mobile:false});
  await send("Page.navigate",{url:baseUrl+"/components/undo-toolbar-buttons"});
  await poll(() => evaluate('document.readyState==="complete" && document.querySelector("h1")?.textContent.trim()==="UndoToolbarButton"'), "showcase route");
  await delay(1200);

  const version=await evaluate("navigator.userAgent");
  const initial=await state();
  const rtlName=await evaluate('(() => [...document.querySelectorAll("button")].find(b=>b.getAttribute("aria-label")==="واگرد آخرین تغییر")?.getAttribute("aria-label")||"")()');
  const toolbarInfo=await evaluate('(() => [...document.querySelectorAll(\'[role="toolbar"]\')].map(t=>({name:t.getAttribute("aria-label"),direction:getComputedStyle(t).direction,buttons:[...t.querySelectorAll("button")].map(b=>({label:b.innerText.trim(),name:b.getAttribute("aria-label"),disabled:b.disabled,tabIndex:b.tabIndex}))})))()');
  record("Initial empty history renders native disabled Undo",initial.value===0 && initial.undoDisabled===true,initial);
  record("Icon-only Persian Undo has a localized accessible name",rtlName==="واگرد آخرین تغییر",rtlName);
  record("LTR and RTL toolbars keep accessible names and RTL direction",toolbarInfo.some(t=>t.name==="Document edit actions") && toolbarInfo.some(t=>t.name==="عملیات ویرایش سند" && t.direction==="rtl"),toolbarInfo);

  await click("Add an edit");
  let current=await waitState(s=>s.value===1 && s.undoDisabled===false);
  record("Do(command) enables Undo",current.value===1 && !current.undoDisabled,current);
  await click("Set save point");
  current=await waitState(s=>s.value===1 && s.undoDisabled===false && s.status.includes("save point"));
  record("SetSavePoint preserves undo availability",current.value===1 && !current.undoDisabled,current);
  await click("Undo");
  current=await waitState(s=>s.value===0 && s.undoDisabled===true);
  record("Undo restores previous value and disables the final history item",current.value===0 && current.undoDisabled,current);

  await click("Add an edit"); await waitState(s=>s.value===1 && !s.undoDisabled);
  await click("Add an edit"); await waitState(s=>s.value===2 && !s.undoDisabled);
  await click("Undo");
  current=await waitState(s=>s.value===1 && !s.undoDisabled);
  record("Undo stays enabled while an older completed command remains",current.value===1 && !current.undoDisabled,current);

  await click("Reset history");
  current=await waitState(s=>s.value===0 && s.undoDisabled===true && s.status.includes("Cleared"));
  record("Reset clears history and refreshes native disabled state",current.value===0 && current.undoDisabled,current);
  await click("Switch document");
  current=await waitState(s=>s.title==="Budget proposal" && s.value===0);
  record("Switch document changes active manager",current.title==="Budget proposal" && current.value===0,current);
  await click("Add an edit"); await waitState(s=>s.value===1 && !s.undoDisabled);
  await click("Undo");
  current=await waitState(s=>s.value===0 && s.undoDisabled===true);
  record("Second document has independent undo history",current.title==="Budget proposal" && current.value===0 && current.undoDisabled,current);
  await click("Switch document");
  current=await waitState(s=>s.title==="Quarterly forecast" && s.value===0);
  record("Switching back restores the first document's history",current.title==="Quarterly forecast" && current.value===0,current);

  await click("Add an edit"); await waitState(s=>s.value===1 && !s.undoDisabled);
  const keyboardBefore=await evaluate('(() => { const b='+buttonExpression("Undo")+'; b.focus(); return {focused:document.activeElement===b,disabled:b.disabled,tabIndex:b.tabIndex}; })()');
  record("Toolbar owns a sequential Tab stop for Undo",keyboardBefore.focused && keyboardBefore.tabIndex===0 && !keyboardBefore.disabled,keyboardBefore);
  await key(" ","Space",32);
  current=await waitState(s=>s.value===0 && s.undoDisabled===true);
  record("Native Space activation invokes Undo",current.value===0 && current.undoDisabled,current);
  await click("Add an edit"); await waitState(s=>s.value===1 && !s.undoDisabled);
  await evaluate('window.__undoKeyTrace=[]; document.addEventListener("keydown",e=>window.__undoKeyTrace.push({type:"keydown",key:e.key,code:e.code,target:e.target.tagName}),true); document.addEventListener("keyup",e=>window.__undoKeyTrace.push({type:"keyup",key:e.key,code:e.code,target:e.target.tagName}),true); document.addEventListener("click",e=>window.__undoKeyTrace.push({type:"click",target:e.target.closest("button")?.innerText.trim()||""}),true); ('+buttonExpression("Undo")+').focus()');
  await key("Enter","Enter",13);
  await delay(500);
  current=await state();
  const enterTrace=await evaluate("window.__undoKeyTrace");
  record("Native Enter activation invokes Undo",current.value===0 && current.undoDisabled===true,{state:current,events:enterTrace});

  const theme=await evaluate('(() => { const b='+buttonExpression("Add an edit")+'; b.focus(); document.documentElement.setAttribute("data-bui-theme","light"); const light=getComputedStyle(b).outlineColor; document.documentElement.setAttribute("data-bui-theme","dark"); const dark=getComputedStyle(b).outlineColor; document.documentElement.setAttribute("data-bui-theme","light"); return {light,dark}; })()');
  record("Light and Dark themes resolve shared button focus tokens",!!theme.light && !!theme.dark,theme);

  await send("Emulation.setEmulatedMedia",{features:[{name:"forced-colors",value:"active"}]});
  const forced=await evaluate('(() => ({matches:matchMedia("(forced-colors: active)").matches,background:getComputedStyle('+buttonExpression("Undo")+').backgroundColor,color:getComputedStyle('+buttonExpression("Undo")+').color}))()');
  record("Browser forced-colors emulation is active",forced.matches,forced);
  await send("Emulation.setEmulatedMedia",{features:[{name:"prefers-reduced-motion",value:"reduce"}]});
  const reduced=await evaluate('(() => ({matches:matchMedia("(prefers-reduced-motion: reduce)").matches,transition:getComputedStyle('+buttonExpression("Undo")+').transitionDuration}))()');
  record("Browser reduced-motion emulation is active",reduced.matches,reduced);
  await send("Emulation.setEmulatedMedia",{features:[]});

  const desktop=await evaluate("({width:innerWidth,height:innerHeight,scrollWidth:document.documentElement.scrollWidth})");
  const desktopShot=await send("Page.captureScreenshot",{format:"png",fromSurface:true,captureBeyondViewport:false});
  await writeFile(join(evidenceDir,browserLabel.toLowerCase()+"-undo-desktop.png"),Buffer.from(desktopShot.data,"base64"));
  await send("Emulation.setDeviceMetricsOverride",{width:320,height:800,deviceScaleFactor:1,mobile:true});
  await delay(500);
  const mobile=await evaluate("({width:innerWidth,height:innerHeight,scrollWidth:document.documentElement.scrollWidth})");
  record("320px viewport has no document horizontal overflow",mobile.width===320 && mobile.scrollWidth<=320,mobile);
  const mobileShot=await send("Page.captureScreenshot",{format:"png",fromSurface:true,captureBeyondViewport:false});
  await writeFile(join(evidenceDir,browserLabel.toLowerCase()+"-undo-mobile-320.png"),Buffer.from(mobileShot.data,"base64"));
  record("No browser console exceptions",errors.length===0,errors);
  record("No HTTP or network failures",httpErrors.length===0,httpErrors);

  const report={
    issue:543,browser:browserLabel,userAgent:version,hosting:"Production-published Bluent.UI.Demo.SSR; InteractiveAuto page",
    url:baseUrl+"/components/undo-toolbar-buttons",desktopViewport:desktop,mobileViewport:mobile,
    checks,runtimeErrors:errors,httpErrors,result:checks.every(check=>check.pass)?"PASS":"FAIL",
    limitations:[
      "InteractiveAuto was exercised on the Production-published SSR host; separately forced WebAssembly-only and InteractiveServer-only runs are not claimed.",
      "Forced-colors and reduced-motion were browser media emulations; native Windows Contrast Themes were not tested.",
      "Keyboard events and DOM semantics were exercised in Chromium; spoken screen-reader output and physical touch-device behavior were not independently tested."
    ]
  };
  const reportPath=join(evidenceDir,browserLabel.toLowerCase()+"-undo-production.json");
  await writeFile(reportPath,JSON.stringify(report,null,2)+"\n");
  console.log(JSON.stringify({result:report.result,passed:checks.filter(check=>check.pass).length,total:checks.length,desktop,mobile,reportPath},null,2));
  if(report.result!=="PASS") process.exitCode=1;
} catch(error) {
  const report={issue:543,browser:browserLabel,error:String(error?.stack||error),checks,runtimeErrors:errors,httpErrors,result:"FAIL"};
  await writeFile(join(evidenceDir,browserLabel.toLowerCase()+"-undo-production.json"),JSON.stringify(report,null,2)+"\n");
  console.error(report.error);
  process.exitCode=1;
} finally {
  try { ws?.close(); } catch {}
  if(browser?.pid) {
    try { execFileSync("taskkill.exe",["/PID",String(browser.pid),"/T","/F"],{stdio:"ignore"}); } catch {}
  }
  await delay(250);
  await rm(profile,{recursive:true,force:true}).catch(()=>{});
}
