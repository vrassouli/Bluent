#!/usr/bin/env node
import {spawn} from "node:child_process";
import {mkdtemp,readFile,mkdir,writeFile} from "node:fs/promises";
import {tmpdir} from "node:os";
import {join} from "node:path";
import {setTimeout as wait} from "node:timers/promises";

const base=(process.argv[2]||"http://127.0.0.1:5279").replace(/\/$/,"");
const mode=process.env.BLUENT_V3_TOOLBAR_MODE==="Server"?"Server":"WebAssembly";
const route=mode==="Server"?"/compatibility/toolbars-server":"/components/toolbars";
const browserPath=process.env.CHROME_PATH||"C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const browserName=/msedge/i.test(browserPath)?"Edge":"Chrome";
const profilePrefix=process.env.BLUENT_V3_TOOLBAR_PROFILE_PREFIX||"bluent-v3-522-toolbar-";
if(!/^bluent-v3-522-toolbar-(?:[a-f0-9]{32}-)?$/.test(profilePrefix)) throw Error("Unsafe QA-owned Toolbar profile prefix");
const profile=await mkdtemp(join(tmpdir(),profilePrefix));
const checks=[],errors=[],pending=new Map(),runtimeSignals=[];
let browser,ws,sequence=0;
const reportPath=process.env.BLUENT_V3_TOOLBAR_REPORT;
const check=(name,pass,detail)=>{console.log("QA CHECK "+(pass?"PASS ":"FAIL ")+name);checks.push({name,pass:!!pass,detail});if(!pass)errors.push(name);};
const poll=async(fn,timeout=20000)=>{
 const deadline=Date.now()+timeout;
 while(Date.now()<deadline){try{const value=await fn();if(value)return value;}catch{}await wait(250);}
 throw Error("Timed out waiting for "+mode+" Toolbar runtime state");
};
const send=(method,params={})=>new Promise((resolve,reject)=>{
 const id=++sequence,timer=setTimeout(()=>{pending.delete(id);reject(Error("CDP "+method+" timed out"));},15000);
 pending.set(id,{resolve:value=>{clearTimeout(timer);resolve(value)},reject:error=>{clearTimeout(timer);reject(error)}});
 ws.send(JSON.stringify({id,method,params}));
});
const js=async expression=>{
 const result=await send("Runtime.evaluate",{expression,returnByValue:true,awaitPromise:true});
 if(result.exceptionDetails)throw Error("Chromium JS exception: "+result.exceptionDetails.text);
 return result.result?.value;
};
const key=async(name,code,vk)=>{
 await send("Input.dispatchKeyEvent",{type:"keyDown",key:name,code,text:name==="Enter"?"\r":undefined,unmodifiedText:name==="Enter"?"\r":undefined,windowsVirtualKeyCode:vk,nativeVirtualKeyCode:vk});
 await send("Input.dispatchKeyEvent",{type:"keyUp",key:name,code,windowsVirtualKeyCode:vk,nativeVirtualKeyCode:vk});
};
const click=async expression=>{
 const point=await js(`(()=>{const e=${expression};if(!e)return null;e.scrollIntoView({block:"center",inline:"center"});const r=e.getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2,width:r.width,height:r.height,disabled:!!e.disabled,tag:e.tagName,text:e.textContent?.trim()||""}})()`);
 if(!point||!point.width||!point.height||point.disabled)throw Error("Toolbar click target is missing, hidden or disabled: "+JSON.stringify(point));
 await send("Input.dispatchMouseEvent",{type:"mouseMoved",x:point.x,y:point.y,button:"none",buttons:0});
 await send("Input.dispatchMouseEvent",{type:"mousePressed",x:point.x,y:point.y,button:"left",buttons:1,clickCount:1});
 await send("Input.dispatchMouseEvent",{type:"mouseReleased",x:point.x,y:point.y,button:"left",buttons:0,clickCount:1});
 return point;
};
try {
 browser=spawn(browserPath,["--headless=new","--no-sandbox","--disable-gpu","--no-first-run",
  "--disable-extensions","--remote-debugging-port=0","--remote-allow-origins=*",
  "--user-data-dir="+profile,"about:blank"],{stdio:"ignore",windowsHide:true});
 console.log("QA: waiting for "+browserName+" CDP port");
 const port=await poll(async()=>{
  const text=await readFile(join(profile,"DevToolsActivePort"),"utf8");
  return text.trim().split(/\r?\n/)[0];
 },60000);
 const tabs=await(await fetch("http://127.0.0.1:"+port+"/json/list")).json();
 const tab=tabs.find(item=>item.type==="page"&&item.webSocketDebuggerUrl);
 if(!tab)throw Error("No temporary Chromium page found");
 ws=new WebSocket(tab.webSocketDebuggerUrl);
 await new Promise((resolve,reject)=>{ws.addEventListener("open",resolve,{once:true});ws.addEventListener("error",reject,{once:true});});
 const wsUrls=new Map();
 ws.addEventListener("message",event=>{
  const message=JSON.parse(event.data),request=pending.get(message.id);
  if(request){pending.delete(message.id);message.error?request.reject(Error(JSON.stringify(message.error))):request.resolve(message.result||{});}
  if(message.method==="Runtime.exceptionThrown") runtimeSignals.push({type:"exception",text:message.params?.exceptionDetails?.text||""});
  if(message.method==="Runtime.consoleAPICalled"&&message.params?.type==="error")
   runtimeSignals.push({type:"console",text:message.params?.args?.map(x=>x.value||x.description||"").join(" ")||""});
  if(message.method==="Network.responseReceived"&&message.params?.response?.status>=400){
   const response=message.params.response,pathname=new URL(response.url).pathname;
   if(!(response.status===404&&pathname==="/_framework/dotnet-browser-tools/hot-reload-settings.json"))
    runtimeSignals.push({type:"http",status:response.status,url:response.url});
  }
  if(message.method==="Network.loadingFailed") runtimeSignals.push({type:"network",text:message.params?.errorText||""});
  if(message.method==="Network.webSocketCreated") wsUrls.set(message.params.requestId,message.params.url);
  if(message.method==="Network.webSocketHandshakeResponseReceived")
   runtimeSignals.push({type:"websocket",url:wsUrls.get(message.params.requestId)||"",status:message.params.response?.status});
 });
 await send("Page.enable");await send("Runtime.enable");await send("Network.enable");
 await send("Emulation.setDeviceMetricsOverride",{width:2560,height:1440,deviceScaleFactor:1,mobile:false});
 await send("Page.navigate",{url:base+route});
 console.log("QA: navigated "+route);
 if(mode==="Server"){
  const circuit=await poll(()=>runtimeSignals.find(x=>x.type==="websocket"&&x.status===101&&x.url.includes("/_blazor")),55000);
  check("production-published InteractiveServer route opens SignalR circuit",!!circuit,circuit);
  await click("[...document.querySelectorAll('.bui-toolbar-button')].find(e=>e.textContent.trim()==='Save'&&e.getClientRects().length>0)");
  const actionResult=await poll(()=>js("[...document.querySelectorAll('[role=status]')].some(e=>e.textContent.includes('Save clicked.'))"),10000);
  check("InteractiveServer ToolbarButton click invokes its callback and updates live status",!!actionResult,{statusUpdated:actionResult});
 }else{
   await poll(()=>js("document.querySelector('h1')?.textContent==='Toolbars'&&[...document.querySelectorAll('.bui-toolbar[role=toolbar]')].filter(root=>root.getClientRects().length>0).length===6"),55000);
 }
 const firstSelector=".bui-toolbar[aria-label='Document actions']";
 const roots=await js("(()=>[...document.querySelectorAll('.bui-toolbar[role=toolbar]')].filter(root=>root.getClientRects().length>0).map(root=>({name:root.getAttribute('aria-label'),orientation:root.getAttribute('aria-orientation'),direction:getComputedStyle(root).direction,controls:[...root.querySelectorAll('button,a[href]')].filter(e=>e.closest('.bui-toolbar')===root).length})))()");
 check("parent Toolbars expose horizontal, vertical and RTL orientations",
  roots.length===6&&roots.some(x=>x.name==="Document actions"&&x.orientation==="horizontal")&&
  roots.some(x=>x.name==="Document tools"&&x.orientation==="vertical")&&
  roots.some(x=>x.direction==="rtl"&&x.orientation==="horizontal"),roots);

 const sizeMatrix=await js(`(() => {
  const configs=[
   {name:'Small toolbar button examples',size:'small',height:24},
   {name:'Medium toolbar button examples',size:'medium',height:32},
   {name:'Large toolbar button examples',size:'large',height:40}
  ];
  return configs.map(c=>{
   const root=[...document.querySelectorAll('.bui-toolbar[role=toolbar]')].find(x=>x.getAttribute('aria-label')===c.name);
   const buttons=[...(root?.querySelectorAll('.bui-toolbar-button')||[])].filter(e=>e.getClientRects().length>0&&getComputedStyle(e).display!=='none');
   return {name:c.name,size:c.size,expectedHeight:c.height,found:!!root,count:buttons.length,buttons:buttons.map(e=>({text:e.textContent.trim(),classes:[...e.classList],height:e.getBoundingClientRect().height,primary:e.classList.contains('primary'),subtle:e.classList.contains('subtle')}))};
  });
})()`);
 for(const sample of sizeMatrix){
  const classesOk=sample.size==='small'?sample.buttons.every(x=>x.classes.includes('small')):sample.size==='large'?sample.buttons.every(x=>x.classes.includes('large')):sample.buttons.every(x=>!x.classes.includes('small')&&!x.classes.includes('large'));
  const heightsOk=sample.buttons.every(x=>Math.abs(x.height-sample.expectedHeight)<=1);
  const appearanceOk=sample.buttons.length===3&&sample.buttons[0].text==='Default'&&!sample.buttons[0].primary&&!sample.buttons[0].subtle&&sample.buttons[1].primary&&sample.buttons[2].subtle;
  check('ToolbarButton '+sample.size+' size renders all three appearances at '+sample.expectedHeight+'px',sample.found&&sample.count===3&&classesOk&&heightsOk&&appearanceOk,sample);
 }

 const verticalSizing=await js("(() => {const r=document.querySelector('.bui-toolbar[aria-label=\"Document tools\"]');const overflow=r?.querySelector(':scope > .bui-overflow');const buttons=[...(overflow?.querySelectorAll(':scope > .bui-toolbar-button')||[])].filter(e=>e.getClientRects().length>0&&getComputedStyle(e).display!=='none');return {overflowWidth:overflow?.getBoundingClientRect().width,buttons:buttons.map(e=>({text:e.textContent.trim(),width:e.getBoundingClientRect().width,computedWidth:getComputedStyle(e).width,alignSelf:getComputedStyle(e).alignSelf}))}})()");
 check("vertical ToolbarButtons share the available column width",verticalSizing.buttons.length>=2&&verticalSizing.buttons.every(e=>Math.abs(e.width-verticalSizing.buttons[0].width)<=1),verticalSizing);

 const nestedTriggerHtml=await js("(()=>[...document.querySelectorAll('button')].find(e=>e.textContent.trim()==='Open selection tools')?.outerHTML||null)()");
 await click("[...document.querySelectorAll('button')].find(e=>e.textContent.trim()==='Open selection tools')");
 const nestedReady=await poll(()=>js("(()=>{const root=[...document.querySelectorAll('.bui-toolbar')].find(x=>x.getAttribute('aria-label')==='Selection formatting');const trigger=[...document.querySelectorAll('button')].find(e=>e.textContent.trim()==='Open selection tools');const buttons=[...root?.querySelectorAll('button')||[]].filter(e=>!e.classList.contains('overflow-button')&&e.getClientRects().length>0);return root&&root.getClientRects().length>0&&trigger?.getAttribute('aria-expanded')==='true'?{buttons:buttons.map(e=>e.textContent.trim())}:null})()"),8000);
 check("Toolbar can be rendered inside a parent Popover surface",!!nestedReady&&nestedReady.buttons.length>=2,{trigger:nestedTriggerHtml,buttons:nestedReady?.buttons});
 const nestedRoving=await js("(()=>{const root=[...document.querySelectorAll('.bui-toolbar')].find(x=>x.getAttribute('aria-label')==='Selection formatting');const buttons=[...root.querySelectorAll('button')].filter(e=>!e.classList.contains('overflow-button')&&e.getClientRects().length>0);return {buttons:buttons.length,zero:buttons.filter(e=>e.tabIndex===0).length,first:buttons[0]?.tabIndex}})()");
 check("opening an ancestor Popover restores exactly one Toolbar Tab stop",nestedRoving.buttons>=2&&nestedRoving.zero===1&&nestedRoving.first===0,nestedRoving);
 await js("(()=>[...document.querySelectorAll('button')].find(e=>e.textContent.trim()==='Open selection tools')?.focus())()");
 const nestedTabEntry=await js("(()=>{const root=[...document.querySelectorAll('.bui-toolbar')].find(x=>x.getAttribute('aria-label')==='Selection formatting');const buttons=[...root.querySelectorAll('button')].filter(e=>!e.classList.contains('overflow-button')&&e.getClientRects().length>0);return {activeWithin:root.contains(document.activeElement),activeLabel:document.activeElement?.textContent.trim().slice(0,40),firstTabIndex:buttons[0]?.tabIndex,zero:buttons.filter(e=>e.tabIndex===0).length}})()");
 check("ancestor Popover preserves native Tab order and the Toolbar keeps one roving entry point",nestedTabEntry.zero===1&&nestedTabEntry.firstTabIndex===0,nestedTabEntry);
 const nestedStart=await js("(()=>{const root=[...document.querySelectorAll('.bui-toolbar')].find(x=>x.getAttribute('aria-label')==='Selection formatting');const buttons=[...root.querySelectorAll('button')].filter(e=>!e.classList.contains('overflow-button')&&e.getClientRects().length>0);buttons[0]?.focus();return {focused:document.activeElement===buttons[0],count:buttons.length}})()");
 await key("ArrowRight","ArrowRight",39);
 const nestedMove=await js("(()=>{const root=[...document.querySelectorAll('.bui-toolbar')].find(x=>x.getAttribute('aria-label')==='Selection formatting');const buttons=[...root.querySelectorAll('button')].filter(e=>!e.classList.contains('overflow-button')&&e.getClientRects().length>0);return {index:buttons.indexOf(document.activeElement),zero:buttons.filter(x=>x.tabIndex===0).length}})()");
 check("Toolbar arrow navigation remains active inside an ancestor Popover",nestedStart.focused&&nestedMove.index===1&&nestedMove.zero===1,{nestedStart,nestedMove});

 const names=await js("(()=>['Cut','Copy','Paste'].map(name=>!![...document.querySelectorAll(\""+firstSelector+" button\")].find(e=>e.getAttribute('aria-label')===name)))()");
 check("icon-only primary actions use MenuLabel fallback as accessible names",names.length===3&&names.every(Boolean),names);

 const setup=await js("(()=>{const r=document.querySelector(\""+firstSelector+"\");const b=[...r.querySelectorAll('button,a[href]')].filter(e=>e.closest('.bui-toolbar')===r&&!e.disabled&&getComputedStyle(e).display!=='none'&&getComputedStyle(e).visibility!=='hidden');b[0]?.focus();return {count:b.length,focused:document.activeElement===b[0],tabs:b.map(e=>e.tabIndex),label:b[0]?.getAttribute('aria-label')||b[0]?.textContent.trim()}})()");
 check("one roving Tab stop is assigned to an enabled visible command",setup.count>2&&setup.focused&&setup.tabs.filter(x=>x===0).length===1,setup);
 await key("ArrowRight","ArrowRight",39);
 const right=await js("(()=>{const r=document.querySelector(\""+firstSelector+"\");const b=[...r.querySelectorAll('button,a[href]')].filter(e=>e.closest('.bui-toolbar')===r&&!e.disabled&&getComputedStyle(e).display!=='none');return {index:b.indexOf(document.activeElement),zero:b.filter(e=>e.tabIndex===0).length}})()");
 check("horizontal ArrowRight moves focus to the next visible command",right.index===1&&right.zero===1,right);
 await key("End","End",35);
 const end=await js("(()=>{const r=document.querySelector(\""+firstSelector+"\");const b=[...r.querySelectorAll('button,a[href]')].filter(e=>e.closest('.bui-toolbar')===r&&!e.disabled&&getComputedStyle(e).display!=='none');return {last:b.length-1,active:b.indexOf(document.activeElement)}})()");
 check("End focuses the final enabled visible horizontal action",end.active===end.last,end);
 await key("Home","Home",36);
 const home=await js("(()=>{const r=document.querySelector(\""+firstSelector+"\");const b=[...r.querySelectorAll('button,a[href]')].filter(e=>e.closest('.bui-toolbar')===r&&!e.disabled&&getComputedStyle(e).display!=='none');return {active:b.indexOf(document.activeElement),first:0}})()");
 check("Home focuses the first enabled visible horizontal action",home.active===home.first,home);

 const verticalStart=await js("(()=>{const r=document.querySelector('.bui-toolbar[aria-label=\"Document tools\"]');const b=[...r.querySelectorAll('button,a[href]')].filter(e=>e.closest('.bui-toolbar')===r&&!e.disabled&&getComputedStyle(e).display!=='none');b[0]?.focus();return b.length>1&&document.activeElement===b[0]})()");
 await key("ArrowDown","ArrowDown",40);
 const vertical=await js("(()=>{const r=document.querySelector('.bui-toolbar[aria-label=\"Document tools\"]');const b=[...r.querySelectorAll('button,a[href]')].filter(e=>e.closest('.bui-toolbar')===r&&!e.disabled&&getComputedStyle(e).display!=='none');return {active:b.indexOf(document.activeElement),zero:b.filter(e=>e.tabIndex===0).length}})()");
 check("vertical ArrowDown moves to the next enabled command",verticalStart&&vertical.active===1&&vertical.zero===1,vertical);

 const rtlStart=await js("(()=>{const r=document.querySelector('.bui-toolbar[aria-label=\"اقدام‌های سند\"]');const b=[...r.querySelectorAll('button,a[href]')].filter(e=>e.closest('.bui-toolbar')===r&&!e.disabled);b[0]?.focus();return {focused:document.activeElement===b[0],direction:getComputedStyle(r).direction}})()");
 await key("ArrowLeft","ArrowLeft",37);
 const rtl=await js("(()=>{const r=document.querySelector('.bui-toolbar[aria-label=\"اقدام‌های سند\"]');const b=[...r.querySelectorAll('button,a[href]')].filter(e=>e.closest('.bui-toolbar')===r&&!e.disabled);return {active:b.indexOf(document.activeElement),zero:b.filter(e=>e.tabIndex===0).length}})()");
 check("RTL ArrowLeft moves to the next visual command",rtlStart.focused&&rtlStart.direction==="rtl"&&rtl.active===1&&rtl.zero===1,{rtlStart,rtl});

 const disableSetup=await js("(()=>{const r=[...document.querySelectorAll('.bui-toolbar')].find(x=>x.getAttribute('aria-label')==='Document actions');const b=[...r.querySelectorAll('button')].find(e=>e.textContent.trim()==='Save');b?.focus();return {focused:document.activeElement===b}})()");
 await js("(()=>{const r=[...document.querySelectorAll('.bui-toolbar')].find(x=>x.getAttribute('aria-label')==='Document actions');[...r.querySelectorAll('button')].find(e=>e.textContent.trim()==='Save').disabled=true})()");
 const disabledRepair=await poll(()=>js("(()=>{const r=[...document.querySelectorAll('.bui-toolbar')].find(x=>x.getAttribute('aria-label')==='Document actions');const active=document.activeElement;return active&&r.contains(active)&&active.textContent.trim()==='Save All'&&active.tabIndex===0?{label:active.textContent.trim(),zero:[...r.querySelectorAll('button,a[href]')].filter(e=>e.tabIndex===0).length}:null})()"),5000);
 check("focus repairs to the next command when the previously focused action becomes disabled",disableSetup.focused&&disabledRepair?.zero===1,disabledRepair);
 await js("(()=>{const r=[...document.querySelectorAll('.bui-toolbar')].find(x=>x.getAttribute('aria-label')==='Document actions');[...r.querySelectorAll('button')].find(e=>e.textContent.trim()==='Save').disabled=false})()");

 const openHtml=await js("(()=>{const r=document.querySelector(\""+firstSelector+"\");const b=[...r.querySelectorAll('button')].find(e=>e.textContent.trim()==='Open');return b?.outerHTML||null})()");
 await click("[...document.querySelector(\""+firstSelector+"\").querySelectorAll('button')].find(e=>e.textContent.trim()==='Open')");
 let clickResult;
 try {
  clickResult=await poll(()=>js("[...document.querySelectorAll('[role=status][aria-live=polite]')].some(e=>e.textContent.trim()==='Open clicked.')"));
 } catch(error) {
  const diagnostic=await js("(()=>{const root=document.querySelector(\""+firstSelector+"\");const button=[...root.querySelectorAll('button')].find(e=>e.textContent.trim()==='Open');const statusCandidates=[...document.querySelectorAll('p,div,span')].filter(e=>e.textContent.trim()==='Open clicked.'||e.textContent.trim()==='Choose a command to see its action result.').map(e=>({tag:e.tagName,text:e.textContent.trim(),role:e.getAttribute('role'),ariaLive:e.getAttribute('aria-live'),outerHTML:e.outerHTML.slice(0,500)}));return {status:statusCandidates.find(e=>e.text==='Open clicked.')?.text||null,statusSelectorCount:document.querySelectorAll('[role=status][aria-live=polite]').length,statusCandidates,button:button?.outerHTML||null,active:{tag:document.activeElement?.tagName,text:document.activeElement?.textContent?.trim()||'',id:document.activeElement?.id||''},readyState:document.readyState,bodyAroundMessage:document.body.innerHTML.slice(Math.max(0,document.body.innerHTML.indexOf('Open clicked.')-500),document.body.innerHTML.indexOf('Open clicked.')+300),signals:"+JSON.stringify(runtimeSignals)+"}})()");
  throw Error(error.message+"; Open callback diagnostic="+JSON.stringify(diagnostic));
 }
 check("primary ToolbarButton invokes its real Blazor callback",!!clickResult,openHtml);

 const toggleBefore=await js("(()=>{const r=document.querySelector(\""+firstSelector+"\");const b=[...r.querySelectorAll('button')].find(e=>e.textContent.trim()==='Format');return {found:!!b,pressed:b?.getAttribute('aria-pressed')}})()");
 await click("[...document.querySelector(\""+firstSelector+"\").querySelectorAll('button')].find(e=>e.textContent.trim()==='Format')");
 const toggleResult=await poll(()=>js("[...document.querySelectorAll('[role=status][aria-live=polite]')].some(e=>e.textContent.trim()==='Format enabled clicked.')"));
 const toggleAfter=await js("(()=>{const r=document.querySelector(\""+firstSelector+"\");const b=[...r.querySelectorAll('button')].find(e=>e.textContent.trim()==='Format');return {pressed:b?.getAttribute('aria-pressed')}})()");
 check("ToolbarButton ToggledChanged updates parent state and aria-pressed",!!toggleResult&&toggleBefore.pressed!==undefined&&toggleAfter.pressed==="true",{toggleBefore,toggleAfter});

 await js("(()=>{const r=document.querySelector(\""+firstSelector+"\");const b=[...r.querySelectorAll('button')].find(e=>e.getAttribute('aria-label')==='Open menu');b?.focus()})()");
 await key("Enter","Enter",13);
 const dropdown=await poll(()=>js("!![...document.querySelectorAll('.bui-popover-surface.show:not(.hidden)')].find(e=>e.textContent.includes('Document 1'))"));
 check("keyboard Enter opens the actual Dropdown Popover/MenuList",!!dropdown);
 const menuFocus=await js("(()=>{const s=[...document.querySelectorAll('.bui-popover-surface.show:not(.hidden)')].find(e=>e.textContent.includes('Document 1'));const items=[...s?.querySelectorAll('[role=menuitem]')||[]];items[0]?.focus();return {surface:!!s,items:items.length,focus:document.activeElement===items[0]}})()");
 await key("ArrowDown","ArrowDown",40);
 const menuAfter=await js("(()=>{const s=[...document.querySelectorAll('.bui-popover-surface.show:not(.hidden)')].find(e=>e.textContent.includes('Document 1'));return {inside:!!s?.contains(document.activeElement),role:document.activeElement?.getAttribute('role'),inToolbar:document.querySelector(\""+firstSelector+"\")?.contains(document.activeElement)}})()");
 check("Dropdown MenuList retains ArrowDown; Toolbar does not steal focus",menuFocus.surface&&menuFocus.items>1&&menuFocus.focus&&menuAfter.inside&&!menuAfter.inToolbar,{menuFocus,menuAfter});
 await key("Escape","Escape",27);
 await poll(()=>js("(()=>{const r=[...document.querySelectorAll('.bui-toolbar')].find(x=>x.getAttribute('aria-label')==='Document actions');const t=[...r.querySelectorAll('button')].find(x=>x.getAttribute('aria-label')==='Open menu');const s=[...document.querySelectorAll('.bui-popover-surface')].find(e=>e.textContent.includes('Document 1'));return s?.classList.contains('hidden')===true&&!s?.classList.contains('show')&&document.activeElement===t})()"));

 await js("(()=>{const r=[...document.querySelectorAll('.bui-toolbar')].find(x=>x.getAttribute('aria-label')==='Document actions');r.style.width='1700px';r.style.maxWidth='1700px'})()");
 await poll(()=>js("(()=>{const r=[...document.querySelectorAll('.bui-toolbar')].find(x=>x.getAttribute('aria-label')==='Document actions');const a=[...r.querySelectorAll('a[href]')].find(e=>e.textContent.trim()==='Learn');return !!a&&getComputedStyle(a).display!=='none'&&!a.classList.contains('overflowing')})()"),18000);
 const learn=await js("(()=>{const r=document.querySelector(\""+firstSelector+"\");const a=[...r.querySelectorAll('a[href]')].find(e=>e.textContent.trim()==='Learn');a?.focus();return {found:!!a,focused:document.activeElement===a}})()");
 await js("(()=>{const r=document.querySelector(\""+firstSelector+"\");r.style.width='190px';r.style.maxWidth='190px'})()");
 const overflow=await poll(()=>js("(()=>{const r=document.querySelector(\""+firstSelector+"\");const items=[...r.querySelectorAll('.overflowing')];const trigger=r.querySelector('.overflow-button');return items.length&&trigger&&getComputedStyle(trigger).display!=='none'?{count:items.length,visible:true}:null})()"),18000);
 check("narrow width triggers real Overflow reclassification and More commands button",!!overflow,{learn,overflow});
 const repair=await poll(()=>js("(()=>{const r=document.querySelector(\""+firstSelector+"\");const active=document.activeElement,trigger=r.querySelector('.overflow-button');return trigger&&active===trigger?{focus:'More commands'}:active instanceof HTMLElement&&r.contains(active)&&getComputedStyle(active).display!=='none'?{focus:active.getAttribute('aria-label')||active.textContent.trim()}:null})()"),12000);
 check("focus is repaired to a visible Toolbar control after its action overflows",learn.focused&&!!repair,repair);

 await js("(()=>document.querySelector(\""+firstSelector+" .overflow-button\")?.focus())()");
 await key("Enter","Enter",13);
 const overflowMenu=await poll(()=>js("(()=>{const s=[...document.querySelectorAll('.bui-popover-surface.show:not(.hidden)')].find(e=>e.querySelector('.overflow-menu'));return s?{role:s.querySelector('.overflow-menu')?.getAttribute('role'),items:[...s.querySelectorAll('[role=menuitem]')].map(e=>e.textContent.trim())}:null})()"));
 check("More commands exposes actual overflow menu items",overflowMenu.role==="menu"&&overflowMenu.items.length>0,overflowMenu);
  const overflowOpenFocus=await poll(()=>js("(()=>{const s=[...document.querySelectorAll('.bui-popover-surface.show:not(.hidden)')].find(e=>e.querySelector('.overflow-menu'));const m=s?.querySelector('.overflow-menu');const items=[...m?.querySelectorAll(':scope > [role=menuitem]')||[]].filter(e=>getComputedStyle(e).display!=='none'&&getComputedStyle(e).visibility!=='hidden'&&!e.closest('[hidden],[inert]'));const index=items.indexOf(document.activeElement);return index>=0?{inside:true,index,count:items.length,label:document.activeElement.textContent.trim()}:null})()"),5000);
  check("More commands transfers focus to its first menu item",overflowOpenFocus.index===0,overflowOpenFocus);
  await key("ArrowDown","ArrowDown",40);
  const overflowKey=await poll(()=>js("(()=>{const s=[...document.querySelectorAll('.bui-popover-surface.show:not(.hidden)')].find(e=>e.querySelector('.overflow-menu'));const m=s?.querySelector('.overflow-menu');const items=[...m?.querySelectorAll(':scope > [role=menuitem]')||[]].filter(e=>getComputedStyle(e).display!=='none'&&getComputedStyle(e).visibility!=='hidden'&&!e.closest('[hidden],[inert]'));const index=items.indexOf(document.activeElement);return index===1?{inside:true,index,label:document.activeElement.textContent.trim()}:null})()"),5000);
  check("Overflow MenuList owns ArrowDown traversal among visible menu items",overflowOpenFocus.index===0&&overflowKey.index===1,overflowKey);
 await key("Escape","Escape",27);
 await poll(()=>js("(()=>{const r=[...document.querySelectorAll('.bui-toolbar')].find(x=>x.getAttribute('aria-label')==='Document actions');const t=r.querySelector('.overflow-button');const s=[...document.querySelectorAll('.bui-popover-surface')].find(e=>e.querySelector('.overflow-menu'));return s?.classList.contains('hidden')===true&&!s?.classList.contains('show')&&document.activeElement===t})()"));

 const fatal=runtimeSignals.filter(x=>x.type==="exception"||x.type==="http"||x.type==="network");
 check("no unhandled JS exceptions, application HTTP failures or network errors",fatal.length===0,fatal);
} catch(error) {
 console.log("QA ERROR "+String(error?.stack||error));
 errors.push(String(error?.message||error));
 try{
  const snapshot=await js("(()=>({url:location.href,title:document.title,ready:document.readyState,headings:[...document.querySelectorAll('h1')].map(x=>x.textContent),toolbars:[...document.querySelectorAll('[role=toolbar]')].map(x=>x.outerHTML.slice(0,600)),status:document.querySelector('[role=status]')?.textContent?.trim(),body:document.body?.innerText?.slice(0,1200)}))()");
  console.log("QA FAILURE DOM "+JSON.stringify(snapshot));
 }catch(readError){console.log("QA DOM readback unavailable "+String(readError))}
} finally {
 try{ws?.close()}catch{}
 if(browser?.pid)browser.kill();
}
const result={issue:522,browser:browserName,renderMode:mode,url:base+route,passed:checks.filter(x=>x.pass).length,total:checks.length,checks,errors,runtimeSignals};
const json=JSON.stringify(result,null,2);
console.log(json);
if(reportPath){
 await mkdir(join(process.cwd(),"docs/v3/quality/evidence/issue-522/runtime"),{recursive:true});
 await writeFile(reportPath,json+"\n","utf8");
}
process.exit(errors.length?1:0);