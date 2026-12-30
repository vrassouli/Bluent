import {spawn} from "node:child_process";
import {mkdtemp,readFile,mkdir,writeFile} from "node:fs/promises";
import {tmpdir} from "node:os";
import {join} from "node:path";
import {setTimeout as wait} from "node:timers/promises";

const base=(process.argv[2]||"http://127.0.0.1:5279").replace(/\/$/,"");
const route=process.argv[3]||"/components/trees";
const browserName=process.env.BLUENT_V3_TREE_BROWSER||"Edge";
const renderer=process.env.BLUENT_V3_TREE_RENDERER||"WebAssembly";
const prefix=process.env.BLUENT_V3_TREE_PROFILE_PREFIX||"bluent-v3-477-tree-";
const exe=process.env.BLUENT_V3_TREE_CHROME_PATH||"C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const evidence=join(process.cwd(),"docs","v3","quality","evidence","issue-477","runtime");
await mkdir(evidence,{recursive:true});
const profile=await mkdtemp(join(tmpdir(),prefix));
const checks=[],errors=[],signals=[],pending=new Map(),sockets=new Map(),requests=new Map();
let browser,ws,seq=0;
const check=(name,ok,detail)=>{checks.push({name,pass:!!ok,detail});console.log("QA "+(ok?"PASS ":"FAIL ")+name);if(!ok)errors.push(name);};
const poll=async(fn,ms=25000)=>{const until=Date.now()+ms;while(Date.now()<until){try{const v=await fn();if(v)return v;}catch{}await wait(200);}throw new Error("Timeout waiting for page");};
const q=s=>JSON.stringify(s);
const send=(method,params={})=>new Promise((resolve,reject)=>{const id=++seq,t=setTimeout(()=>{pending.delete(id);reject(new Error("CDP timeout "+method));},12000);pending.set(id,{resolve:v=>{clearTimeout(t);resolve(v);},reject:e=>{clearTimeout(t);reject(e);}});ws.send(JSON.stringify({id,method,params}));});
const ev=async expr=>{const r=await send("Runtime.evaluate",{expression:expr,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw new Error(JSON.stringify(r.exceptionDetails));return r.result?.value;};
const codes={ArrowDown:[40,"ArrowDown"],ArrowUp:[38,"ArrowUp"],ArrowRight:[39,"ArrowRight"],ArrowLeft:[37,"ArrowLeft"],Home:[36,"Home"],End:[35,"End"],Enter:[13,"Enter"]," ":[32,"Space"],p:[80,"KeyP"]};
const press=async key=>{const [vk,code]=codes[key];const o={key,code,windowsVirtualKeyCode:vk,nativeVirtualKeyCode:vk};if(key.length===1){o.text=key;o.unmodifiedText=key;}await send("Input.dispatchKeyEvent",{...o,type:"keyDown"});await send("Input.dispatchKeyEvent",{...o,type:"keyUp"});};
const focus=async(label,title)=>ev("(()=>{const t=[...document.querySelectorAll('[role=tree]')].find(x=>x.getAttribute('aria-label')==="+q(label)+");const n=[...(t?.querySelectorAll('[role=treeitem]')||[])].find(x=>x.querySelector(':scope > .layout .item-content')?.textContent?.trim()==="+q(title)+");n?.focus();return !!n&&document.activeElement===n})()");
const name=async()=>ev("document.activeElement?.querySelector(':scope > .layout .item-content')?.textContent?.trim()");
const waitName=async expected=>poll(async()=>{const current=await name();return current===expected?current:null;},15000);
const tree=async(label)=>ev("(()=>{const t=[...document.querySelectorAll('[role=tree]')].find(x=>x.getAttribute('aria-label')==="+q(label)+");if(!t)return null;return {nodes:[...t.querySelectorAll('[role=treeitem]')].map(n=>({name:n.querySelector(':scope > .layout .item-content')?.textContent?.trim(),tab:n.tabIndex,level:n.getAttribute('aria-level'),pos:n.getAttribute('aria-posinset'),size:n.getAttribute('aria-setsize'),expanded:n.getAttribute('aria-expanded'),checked:n.getAttribute('aria-checked')})),groups:t.querySelectorAll('[role=group]').length}})()");
try{
 browser=spawn(exe,["--headless=new","--no-sandbox","--disable-gpu","--no-first-run","--disable-extensions","--remote-debugging-port=0","--remote-allow-origins=*","--user-data-dir="+profile,"about:blank"],{stdio:"ignore",windowsHide:true});
 const port=await poll(async()=>{try{return (await readFile(join(profile,"DevToolsActivePort"),"utf8")).trim().split(/\r?\n/)[0];}catch{}},60000);
 const tabs=await (await fetch("http://127.0.0.1:"+port+"/json/list")).json();
 const tab=tabs.find(x=>x.type==="page"&&x.webSocketDebuggerUrl);if(!tab)throw new Error("No DevTools tab");
 ws=new WebSocket(tab.webSocketDebuggerUrl);
 await new Promise((resolve,reject)=>{ws.addEventListener("open",resolve,{once:true});ws.addEventListener("error",reject,{once:true});});
 ws.addEventListener("message",e=>{const m=JSON.parse(e.data),p=pending.get(m.id);if(p){pending.delete(m.id);m.error?p.reject(new Error(JSON.stringify(m.error))):p.resolve(m.result||{});}
 if(m.method==="Runtime.exceptionThrown")signals.push({type:"exception",message:m.params?.exceptionDetails?.text});
 if(m.method==="Runtime.consoleAPICalled"&&m.params?.type==="error")signals.push({type:"console",message:(m.params.args||[]).map(x=>x.value||x.description).join(" ")});
 if(m.method==="Network.responseReceived"&&m.params.response?.status>=400&&!m.params.response.url.endsWith("/_framework/dotnet-browser-tools/hot-reload-settings.json"))signals.push({type:"http",status:m.params.response.status,url:m.params.response.url});
 if(m.method==="Network.requestWillBeSent")requests.set(m.params.requestId,m.params.request.url);
 if(m.method==="Network.loadingFailed"){const url=requests.get(m.params.requestId)||"";if(url.endsWith("/_framework/dotnet-browser-tools/hot-reload-settings.json")){}else if(!url&&m.params.type==="Other"&&m.params.errorText==="net::ERR_CACHE_MISS")signals.push({type:"unattributed-browser-cache",message:m.params.errorText,details:m.params});else signals.push({type:"network",message:m.params.errorText,url,details:m.params});}
 if(m.method==="Network.webSocketCreated")sockets.set(m.params.requestId,m.params.url);
 if(m.method==="Network.webSocketHandshakeResponseReceived")signals.push({type:"websocket",status:m.params.response?.status,url:sockets.get(m.params.requestId)});
 });
 await send("Page.enable");await send("Runtime.enable");await send("Network.enable");await send("Page.navigate",{url:base+route});
 await poll(()=>ev("(()=>{const t=document.querySelector('[role=tree]');return !!t&&t.querySelectorAll('[role=treeitem]').length>0&&document.readyState==='complete'})()"),renderer==="Server"?50000:70000);
 check("live "+renderer+" route renders Tree nodes",true);
 if(renderer==="Server")check("InteractiveServer after-render marker",await poll(()=>ev("document.querySelector('#tree-server-ready')?.dataset.ready==='true'"),50000));
 const names=await ev("[...document.querySelectorAll('[role=tree]')].map(x=>x.getAttribute('aria-label'))");
 const label=renderer==="Server"?"Server keyboard tree":"Project workspace keyboard example";
 if(renderer==="WebAssembly")check("every demo tree has a unique accessible name",names.length>=16&&names.every(Boolean)&&new Set(names).size===names.length,names);
 else check("server Tree has its accessible name",names.length===1&&names[0]===label,names);
 let t=await tree(label);
 check("tree/treeitem/group roles and hierarchy metadata",!!t&&t.nodes.length>=4&&t.groups>=2&&t.nodes.every(n=>n.level&&n.pos&&n.size),t);
 check("single roving tab stop",!!t&&t.nodes.filter(n=>n.tab===0).length===1);
 check("branches and leaves expose distinct expansion semantics",!!t&&t.nodes.some(n=>n.expanded!==null)&&t.nodes.some(n=>n.expanded===null));
 check("no false aria-selected semantics",await ev("!document.querySelector('[role=tree] [aria-selected]')"));
 if(renderer==="WebAssembly"){
  const c=await tree("Cascade checkbox tree");
  check("checkbox mode exposes tri-state values",!!c&&c.nodes.some(n=>["true","false","mixed"].includes(n.checked)),c?.nodes.map(n=>n.checked));
  const inputs=await ev("(()=>{const t=[...document.querySelectorAll('[role=tree]')].find(x=>x.getAttribute('aria-label')==='Cascade checkbox tree');return [...(t?.querySelectorAll('input[type=checkbox]')||[])].map(x=>[x.tabIndex,x.getAttribute('aria-hidden')])})()");
  check("checkbox inputs do not create extra accessible tab stops",inputs.length>0&&inputs.every(x=>x[0]===-1&&x[1]==="true"),inputs);
 }
 const firstChild=renderer==="Server"?"Tree":"Tree.razor";
const lastVisible=renderer==="Server"?"PuyaStudio":"Release notes";
check("focus starts on a real treeitem",await focus(label,"Workspace"));
 await press("ArrowDown");check("ArrowDown next item",await waitName("Bluent"),await name());
 await press("ArrowDown");check("ArrowDown nested item",await waitName("Components"),await name());
 await press("ArrowRight");check("ArrowRight enters first child",await waitName(firstChild),await name());
 await press("ArrowLeft");check("ArrowLeft returns to parent",await waitName("Components"),await name());
 await press("ArrowLeft");check("ArrowLeft collapses branch",await poll(()=>ev("document.activeElement?.getAttribute('aria-expanded')==='false'"),15000));
 await press("ArrowRight");
  await press("ArrowRight");check("ArrowRight reopens and enters first child",await waitName(firstChild),await name());
 await press("Home");check("Home first visible item",await waitName("Workspace"),await name());
 await press("End");check("End last visible item",await waitName(lastVisible),await name());
 await press("p");check("typeahead searches visible labels",await waitName("PuyaStudio"),await name());
 if(renderer==="WebAssembly"){
  check("RTL Persian root focus",await focus("درخت پوشه‌های پروژه","فضای کاری"));
  await press("ArrowRight");check("RTL ArrowRight collapses parent",await poll(()=>ev("document.activeElement?.getAttribute('aria-expanded')==='false'"),15000));
  await press("ArrowLeft");check("RTL ArrowLeft opens and enters first child",await waitName("بلونت"),await name());
 }
 await press("ArrowDown");
 await send("Emulation.setDeviceMetricsOverride",{width:320,height:800,deviceScaleFactor:1,mobile:true});
 const responsive=await ev("({w:document.documentElement.clientWidth,s:document.documentElement.scrollWidth,t:[...document.querySelectorAll('[role=tree]')].map(x=>x.scrollWidth-x.clientWidth)})");
 check("320px has no horizontal overflow",responsive.s<=responsive.w&&responsive.t.every(x=>x<=0),responsive);
 await send("Emulation.setDeviceMetricsOverride",{width:1280,height:900,deviceScaleFactor:1,mobile:false});
 await send("Emulation.setEmulatedMedia",{features:[{name:"forced-colors",value:"active"},{name:"prefers-reduced-motion",value:"reduce"}]});
 await send("DOM.enable");
 await send("CSS.enable");
 const documentNode=await send("DOM.getDocument",{depth:1});
 const focusedNode=await send("DOM.querySelector",{nodeId:documentNode.root.nodeId,selector:'[role="treeitem"][tabindex="0"]'});
 if(focusedNode.nodeId) await send("CSS.forcePseudoState",{nodeId:focusedNode.nodeId,forcedPseudoClasses:["focus-visible"]});
 const media=await ev("(()=>{const active=document.querySelector('[role=treeitem][tabindex=\"0\"]');const expander=document.querySelector('.bui-tree .expander');return {f:matchMedia('(forced-colors: active)').matches,r:matchMedia('(prefers-reduced-motion: reduce)').matches,o:active?getComputedStyle(active).outlineStyle:'none',c:active?getComputedStyle(active).outlineColor:'unset',d:expander?getComputedStyle(expander).transitionDuration:null,hasExpander:!!expander}})()");
 check("forced-colors/reduced-motion/focus-visible CSS behavior",media.f&&media.r&&media.o!=="none"&&["0s","0ms"].includes(media.d),media);
 await send("CSS.forcePseudoState",{nodeId:focusedNode.nodeId,forcedPseudoClasses:[]});
 await send("Emulation.setEmulatedMedia",{features:[]});
 const ax=await send("Accessibility.getFullAXTree");const roles=(ax.nodes||[]).map(x=>x.role?.value);
 check("Chromium AX tree has tree/treeitem roles",roles.includes("tree")&&roles.includes("treeitem"));
 const failures=signals.filter(x=>["exception","console","http","network"].includes(x.type));
 check("no unhandled JS errors or attributable application network failures",failures.length===0,failures);
if(renderer==="Server"){
  const removalFocus=await focus(label,"Tree");
  check("dynamic-removal fixture focuses the target child",removalFocus);
  await ev("document.querySelector('#remove-active-tree-node')?.click()");
  const repaired=await poll(()=>ev("(()=>{const t=[...document.querySelectorAll('[role=tree]')].find(x=>x.getAttribute('aria-label')==='Server keyboard tree');const active=document.activeElement;const name=active?.querySelector(':scope > .layout .item-content')?.textContent?.trim();return ![...(t?.querySelectorAll('[role=treeitem]')||[])].some(n=>n.querySelector(':scope > .layout .item-content')?.textContent?.trim()==='Tree')&&name==='Components'&&[...(t?.querySelectorAll('[role=treeitem]')||[])].filter(n=>n.tabIndex===0).length===1})()"),15000);
  check("removing the active TreeItem restores focus to its surviving parent",!!repaired);
 }
 if(renderer==="Server")check("SignalR WebSocket handshake 101",signals.some(x=>x.type==="websocket"&&x.status===101),signals.filter(x=>x.type==="websocket"));
 const shot=await send("Page.captureScreenshot",{format:"png",captureBeyondViewport:true});
 const prefixName="tree-"+renderer.toLowerCase()+"-"+browserName.toLowerCase();
 const png=join(evidence,prefixName+".png"),json=join(evidence,prefixName+".json");
 await writeFile(png,Buffer.from(shot.data,"base64"));
 const report={issue:477,renderer,browser:browserName,base:base+route,checks,passed:checks.filter(x=>x.pass).length,failed:errors.length,errors,signals,screenshot:png};
 await writeFile(json,JSON.stringify(report,null,2));
 console.log(JSON.stringify({renderer,browser:browserName,passed:report.passed,failed:report.failed,errors,json,png},null,2));
 if(errors.length)process.exitCode=1;
}catch(e){console.error(e);process.exitCode=1;}
finally{try{ws?.close();}catch{}try{browser?.kill();}catch{}}
