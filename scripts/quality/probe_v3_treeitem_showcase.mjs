import { spawn } from "node:child_process";
import { mkdtemp, readFile, writeFile, rm, mkdir } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { setTimeout as wait } from "node:timers/promises";

const base = (process.argv[2] || "http://127.0.0.1:5279").replace(/\/$/, "");
const route = process.argv[3] || "/components/tree-items";
const browserName = process.env.BLUENT_V3_TREEITEM_BROWSER || "Edge";
const renderer = process.env.BLUENT_V3_TREEITEM_RENDERER || "WebAssembly";
const profilePrefix = process.env.BLUENT_V3_TREEITEM_PROFILE_PREFIX || "bluent-v3-520-treeitem-";
const executable = process.env.BLUENT_V3_TREEITEM_BROWSER_PATH || "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const evidence = join(process.cwd(), "docs", "v3", "quality", "evidence", "issue-520", "runtime");
await mkdir(evidence, { recursive: true });
const profile = await mkdtemp(join(tmpdir(), profilePrefix));
const checks = [];
const errors = [];
const signals = [];
const pending = new Map();
let browser;
let socket;
let sequence = 0;
let clickDiagnostic = null;

function check(name, pass, detail) {
  checks.push({ name, pass: !!pass, detail });
  console.log((pass ? "PASS " : "FAIL ") + name);
  if (!pass) errors.push(name);
}
const poll = async (fn, timeout = 30000) => {
  const end = Date.now() + timeout;
  while (Date.now() < end) {
    try { const value = await fn(); if (value) return value; } catch {}
    await wait(200);
  }
  throw new Error("Timed out waiting for browser state.");
};
const send = (method, params = {}) => new Promise((resolve, reject) => {
  const id = ++sequence;
  const timeout = setTimeout(() => { pending.delete(id); reject(new Error("CDP timeout: " + method)); }, 15000);
  pending.set(id, {
    resolve: value => { clearTimeout(timeout); resolve(value); },
    reject: error => { clearTimeout(timeout); reject(error); }
  });
  socket.send(JSON.stringify({ id, method, params }));
});
const evaluate = async expression => {
  const result = await send("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true });
  if (result.exceptionDetails) throw new Error(JSON.stringify(result.exceptionDetails));
  return result.result?.value;
};
const press = async key => {
  const keys = { Space:[32,"Space"], ArrowDown:[40,"ArrowDown"], ArrowUp:[38,"ArrowUp"], ArrowRight:[39,"ArrowRight"], ArrowLeft:[37,"ArrowLeft"], Home:[36,"Home"], End:[35,"End"] };
  const [vk, code] = keys[key];
  const item = { key:key==="Space"?" ":key, code, windowsVirtualKeyCode:vk, nativeVirtualKeyCode:vk };
  await send("Input.dispatchKeyEvent", { ...item, type:"keyDown" });
  await send("Input.dispatchKeyEvent", { ...item, type:"keyUp" });
};

try {
  browser = spawn(executable, ["--headless=new","--no-sandbox","--disable-gpu","--no-first-run","--disable-extensions","--remote-debugging-port=0","--remote-allow-origins=*","--user-data-dir="+profile,"about:blank"], { stdio:"ignore", windowsHide:true });
  const port = await poll(async () => {
    try { return (await readFile(join(profile,"DevToolsActivePort"),"utf8")).trim().split(/\r?\n/)[0]; } catch {}
  }, 60000);
  const tabs = await (await fetch("http://127.0.0.1:"+port+"/json/list")).json();
  const tab = tabs.find(item => item.type==="page" && item.webSocketDebuggerUrl);
  if (!tab) throw new Error("No Chrome DevTools page is available.");
  socket = new WebSocket(tab.webSocketDebuggerUrl);
  await new Promise((resolve,reject)=>{socket.addEventListener("open",resolve,{once:true});socket.addEventListener("error",reject,{once:true});});
  socket.addEventListener("message", event => {
    const message = JSON.parse(event.data);
    const waiting = pending.get(message.id);
    if (waiting) {
      pending.delete(message.id);
      message.error ? waiting.reject(new Error(JSON.stringify(message.error))) : waiting.resolve(message.result||{});
    }
    if (message.method==="Runtime.exceptionThrown") signals.push({type:"exception",message:message.params?.exceptionDetails?.text});
    if (message.method==="Runtime.consoleAPICalled" && message.params?.type==="error") signals.push({type:"console-error",message:(message.params.args||[]).map(arg=>arg.value||arg.description).join(" ")});
    if (message.method==="Network.responseReceived" && message.params.response?.status>=400 && !message.params.response.url.endsWith("/_framework/dotnet-browser-tools/hot-reload-settings.json")) signals.push({type:"http",status:message.params.response.status,url:message.params.response.url});
    if (message.method==="Network.webSocketHandshakeResponseReceived") signals.push({type:"websocket",status:message.params.response?.status});
  });
  await send("Page.enable"); await send("Runtime.enable"); await send("Network.enable");
  await send("Page.navigate",{url:base+route});
  await poll(async()=>{
    if (renderer==="Server") return await evaluate("document.querySelector('#treeitem-server-ready')?.dataset.ready==='true'");
    return await evaluate("document.readyState==='complete' && document.querySelectorAll('[role=tree]').length===5");
  },70000);

  const labels=["TreeItem branch and leaf examples","Independent TreeItem checkboxes","Cascading TreeItem checkboxes","TreeItem native link examples","درخت نمونه برای زبان فارسی"];
  const treeInfo=await evaluate("(()=>[...document.querySelectorAll('[role=tree]')].map(tree=>({label:tree.getAttribute('aria-label'),dir:tree.getAttribute('dir'),items:[...tree.querySelectorAll('[role=treeitem]')].map(item=>({name:item.querySelector(':scope > .layout .item-content')?.textContent?.trim(),tab:item.tabIndex,level:item.getAttribute('aria-level'),pos:item.getAttribute('aria-posinset'),size:item.getAttribute('aria-setsize'),expanded:item.getAttribute('aria-expanded'),checked:item.getAttribute('aria-checked')})),groups:tree.querySelectorAll('[role=group]').length})))()");
  check("five uniquely named Tree roots render",treeInfo.length===5 && labels.every(label=>treeInfo.some(tree=>tree.label===label)),treeInfo.map(tree=>tree.label));
  check("each Tree has one roving Tab stop",treeInfo.every(tree=>tree.items.filter(item=>item.tab===0).length===1),treeInfo.map(tree=>tree.items.filter(item=>item.tab===0).length));
  check("TreeItems expose hierarchy metadata",treeInfo.every(tree=>tree.items.length>0 && tree.items.every(item=>item.level&&item.pos&&item.size)),treeInfo.map(tree=>tree.items.length));
  check("nested TreeItem groups are present",treeInfo[0].groups>=2 && treeInfo[2].groups>=1);
  check("branch and leaf expansion semantics differ",treeInfo[0].items.some(item=>item.expanded!==null) && treeInfo[0].items.some(item=>item.expanded===null));
  check("checkbox state exists only in checkbox trees",treeInfo[1].items.some(item=>item.checked!==null) && treeInfo[0].items.every(item=>item.checked===null));
  check("no synthetic aria-selected is introduced",await evaluate("!document.querySelector('[role=treeitem][aria-selected]')"));
  check("ItemTemplate is rendered as presentational content",await evaluate("[...document.querySelectorAll('[role=treeitem] .item-content')].some(node=>node.textContent.includes('Build artifacts')&&node.querySelector('span'))"));
  check("native Href/Target are preserved",await evaluate("[...document.querySelectorAll('[role=treeitem] a.item-content')].some(a=>a.href.startsWith('https://learn.microsoft.com/')&&a.target==='_blank')"));
  check("RTL root is marked directionally",await evaluate("[...document.querySelectorAll('[role=tree]')].some(tree=>tree.getAttribute('dir')==='rtl')"));

  clickDiagnostic = await evaluate("(() => { const item=[...document.querySelectorAll('[role=tree] [role=treeitem]')].find(node=>node.querySelector(':scope > .layout .item-content')?.textContent.trim()==='Release notes'); const target=item?.querySelector(':scope > .layout .item-content'); if(!target)return {found:false}; target.scrollIntoView({block:'center',inline:'nearest'}); const rect=target.getBoundingClientRect(); const x=rect.left+rect.width/2,y=rect.top+rect.height/2; const hit=document.elementFromPoint(x,y); return {found:true,x,y,rect:{left:rect.left,top:rect.top,width:rect.width,height:rect.height},hit:hit?.outerHTML?.slice(0,180),hitTest:!!hit&&(target===hit||target.contains(hit)||hit.closest('.item-content')===target),status:document.querySelector('#treeitem-last-activated')?.textContent}; })()");
  check("Release notes click target is in the viewport", clickDiagnostic.found && clickDiagnostic.hitTest, clickDiagnostic);
  if (!clickDiagnostic.found || !clickDiagnostic.hitTest) throw new Error("Release notes hit-test failed: " + JSON.stringify(clickDiagnostic));
  await send("Input.dispatchMouseEvent", {type:"mouseMoved",x:clickDiagnostic.x,y:clickDiagnostic.y});
  await send("Input.dispatchMouseEvent", {type:"mousePressed",x:clickDiagnostic.x,y:clickDiagnostic.y,button:"left",clickCount:1});
  await send("Input.dispatchMouseEvent", {type:"mouseReleased",x:clickDiagnostic.x,y:clickDiagnostic.y,button:"left",clickCount:1});  const activation=await poll(async()=>await evaluate("document.querySelector('#treeitem-last-activated')?.textContent.includes('TreeItem.OnClick: Release notes')"),15000);
  check("TreeItem OnClick callback updates the live status",activation);

  const before=await evaluate("(()=>[...document.querySelectorAll('[role=tree]')].find(tree=>tree.getAttribute('aria-label')==='Independent TreeItem checkboxes')?.querySelector('[role=treeitem]')?.getAttribute('aria-checked'))()");
  await evaluate("(()=>{const tree=[...document.querySelectorAll('[role=tree]')].find(x=>x.getAttribute('aria-label')==='Independent TreeItem checkboxes');const item=[...(tree?.querySelectorAll('[role=treeitem]')||[])].find(x=>x.querySelector(':scope > .layout .item-content')?.textContent.trim()==='Review source');item?.focus();return !!item;})()");
  await press("Space");
  const after=await poll(async()=>{const value=await evaluate("(()=>[...document.querySelectorAll('[role=tree]')].find(tree=>tree.getAttribute('aria-label')==='Independent TreeItem checkboxes')?.querySelector('[role=treeitem]')?.getAttribute('aria-checked'))()");return value&&value!==before?value:null;},15000);
  check("Tree-owned Space toggles TreeItem checkbox state",!!after,{before,after});

  await send("Emulation.setDeviceMetricsOverride",{width:320,height:800,deviceScaleFactor:1,mobile:true});
  const narrow=await evaluate("({width:document.documentElement.clientWidth,scrollWidth:document.documentElement.scrollWidth,trees:[...document.querySelectorAll('[role=tree]')].map(tree=>tree.scrollWidth-tree.clientWidth)})");
  check("320px layout has no document-level horizontal overflow",narrow.scrollWidth<=narrow.width,narrow);
  await send("Emulation.setDeviceMetricsOverride",{width:1280,height:900,deviceScaleFactor:1,mobile:false});
  await send("Emulation.setEmulatedMedia",{features:[{name:"forced-colors",value:"active"},{name:"prefers-reduced-motion",value:"reduce"}]});
  const media=await evaluate("({forced:matchMedia('(forced-colors: active)').matches,reduced:matchMedia('(prefers-reduced-motion: reduce)').matches})");
  check("forced-colors and reduced-motion media queries activate",media.forced&&media.reduced,media);
  await send("Emulation.setEmulatedMedia",{features:[]});
  const ax=await send("Accessibility.getFullAXTree");
  const roles=(ax.nodes||[]).map(node=>node.role?.value);
  check("Chromium accessibility tree exposes tree/treeitem roles",roles.includes("tree")&&roles.includes("treeitem"));
  if(renderer==="Server") check("InteractiveServer completed SignalR websocket handshake",signals.some(signal=>signal.type==="websocket"&&signal.status===101),signals.filter(signal=>signal.type==="websocket"));
  const failures=signals.filter(signal=>["exception","console-error","http"].includes(signal.type));
  check("no JavaScript exceptions, console errors or application HTTP errors",failures.length===0,failures);

  const screenshot=await send("Page.captureScreenshot",{format:"png",captureBeyondViewport:true});
  const prefix="treeitem-"+renderer.toLowerCase()+"-"+browserName.toLowerCase();
  const pngPath=join(evidence,prefix+".png"),jsonPath=join(evidence,prefix+".json");
  await writeFile(pngPath,Buffer.from(screenshot.data,"base64"));
  const report={issue:520,renderer,browser:browserName,url:base+route,checks,passed:checks.filter(item=>item.pass).length,failed:errors.length,errors,signals,screenshot:pngPath,note:"Browser-emulated forced-colors is not native Windows Contrast Themes. Accessibility-tree roles are not spoken screen-reader acceptance."};
  await writeFile(jsonPath,JSON.stringify(report,null,2));
  console.log(JSON.stringify({renderer,browser:browserName,passed:report.passed,failed:report.failed,errors,jsonPath,pngPath},null,2));
  if(errors.length) process.exitCode=1;
} catch(error) {
  console.error(error);
  try {
    const prefix="treeitem-"+renderer.toLowerCase()+"-"+browserName.toLowerCase();
    const screenshot = socket && socket.readyState===1 ? await send("Page.captureScreenshot",{format:"png",captureBeyondViewport:true}) : null;
    if (screenshot) await writeFile(join(evidence,prefix+"-failure.png"),Buffer.from(screenshot.data,"base64"));
    await writeFile(join(evidence,prefix+"-failure.json"),JSON.stringify({issue:520,renderer,browser:browserName,url:base+route,error:String(error),clickDiagnostic,checks,signals},null,2));
  } catch {}
  process.exitCode=1;
}
finally { try{socket?.close();}catch{} try{browser?.kill();}catch{} await wait(300); try{await rm(profile,{recursive:true,force:true});}catch{} }
