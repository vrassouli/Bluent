#!/usr/bin/env node
// #507 source-owned Chromium/CDP smoke for the real Bluent Accordion showcase.
// Runs against the current Debug WebAssembly host or a published Production InteractiveServer host.
import {spawn} from "node:child_process";
import {mkdtemp, mkdir, readFile, writeFile} from "node:fs/promises";
import {tmpdir} from "node:os";
import {join} from "node:path";
import {setTimeout as wait} from "node:timers/promises";

const base=(process.argv[2]||"http://127.0.0.1:5279").replace(/\/$/,"");
const mode=process.env.BLUENT_V3_ACCORDION_PANEL_MODE==="Server"?"Server":"WebAssembly";
const route=mode==="Server"?"/compatibility/accordions-server":"/components/accordions";
const browserPath=process.env.CHROME_PATH||"C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const browserName=/msedge/i.test(browserPath)?"Edge":"Chrome";
const profilePrefix=process.env.BLUENT_V3_ACCORDION_PANEL_PROFILE_PREFIX||"bluent-v3-507-accordion-panel-";
if(!/^bluent-v3-507-accordion-panel-(?:[a-f0-9]{32}-)?$/.test(profilePrefix))
  throw Error("Unsafe QA-owned Chromium profile prefix");
const evidenceDir=process.env.BLUENT_V3_ACCORDION_PANEL_EVIDENCE_DIR||"docs/v3/quality/evidence/issue-507/browser";
const profile=await mkdtemp(join(tmpdir(),profilePrefix));
const checks=[],errors=[],runtimeSignals=[],pending=new Map();
let browser,ws,sequence=0,report;
const check=(name,pass,detail)=>{console.log("QA CHECK "+(pass?"PASS ":"FAIL ")+name);checks.push({name,pass:!!pass,detail});if(!pass)errors.push(name);};
const poll=async(fn,timeout=16000)=>{
  const deadline=Date.now()+timeout;
  while(Date.now()<deadline){
    try{const value=await fn();if(value)return value;}catch{}
    await wait(180);
  }
  return false;
};
const send=(method,params={})=>new Promise((resolve,reject)=>{
  const id=++sequence;
  const timer=setTimeout(()=>{pending.delete(id);reject(Error("CDP "+method+" timed out"));},15000);
  pending.set(id,{resolve:value=>{clearTimeout(timer);resolve(value);},reject:error=>{clearTimeout(timer);reject(error);}});
  ws.send(JSON.stringify({id,method,params}));
});
const js=async expression=>{
  const result=await send("Runtime.evaluate",{expression,returnByValue:true,awaitPromise:true});
  if(result.exceptionDetails)throw Error("Chromium JS exception: "+result.exceptionDetails.text);
  return result.result?.value;
};
const key=async(name,code,vk,text)=>{
  const common={key:name,code,windowsVirtualKeyCode:vk,nativeVirtualKeyCode:vk};
  if(text!==undefined){common.text=text;common.unmodifiedText=text;}
  await send("Input.dispatchKeyEvent",{type:"keyDown",...common});
  await send("Input.dispatchKeyEvent",{type:"keyUp",...common});
};
const enter=()=>key("Enter","Enter",13,"\r");
const space=()=>key(" ","Space",32," ");
const tab=()=>key("Tab","Tab",9);
const clickSelector=async selector=>{
  const target=await js("(()=>{const e=document.querySelector("+JSON.stringify(selector)+");if(!e)return null;e.scrollIntoView({block:'center',inline:'center',behavior:'instant'});const r=e.getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2,visible:r.width>0&&r.height>0,disabled:!!e.disabled}})()");
  if(!target?.visible||target.disabled)throw Error("Target is not an enabled visible element: "+selector);
  await send("Input.dispatchMouseEvent",{type:"mouseMoved",x:target.x,y:target.y});
  await send("Input.dispatchMouseEvent",{type:"mousePressed",x:target.x,y:target.y,button:"left",clickCount:1});
  await send("Input.dispatchMouseEvent",{type:"mouseReleased",x:target.x,y:target.y,button:"left",clickCount:1});
};
const clickButtonByText=async text=>{
  const target=await js("(() => {const b=[...document.querySelectorAll('button')].find(x=>x.textContent.trim().includes("+JSON.stringify(text)+"));if(!b)return {found:false,buttons:[...document.querySelectorAll('button')].filter(x=>x.textContent.trim()).map(x=>x.textContent.trim()).slice(-20)};b.scrollIntoView({block:'center',inline:'center',behavior:'instant'});const r=b.getBoundingClientRect();return {found:true,x:r.left+r.width/2,y:r.top+r.height/2,disabled:!!b.disabled,visible:r.width>0&&r.height>0,text:b.textContent.trim(),outer:b.outerHTML}})()");
  if(!target?.found||!target.visible||target.disabled)throw Error("Target button is unavailable: "+text+"; "+JSON.stringify(target));
  await send("Input.dispatchMouseEvent",{type:"mouseMoved",x:target.x,y:target.y});
  await send("Input.dispatchMouseEvent",{type:"mousePressed",x:target.x,y:target.y,button:"left",clickCount:1});
  await send("Input.dispatchMouseEvent",{type:"mouseReleased",x:target.x,y:target.y,button:"left",clickCount:1});
};
const buttonSelector=label=>"button.header-button[data-accordion-label="+JSON.stringify(label)+"]";
const installLabels=async()=>js("(()=>{for(const b of document.querySelectorAll('button.header-button')){const title=b.querySelector('.title')?.textContent?.trim()||'';b.dataset.accordionLabel=title;}return true})()");
const clickHeader=label=>clickSelector(buttonSelector(label));
const headerState=label=>js("(()=>{const b=document.querySelector("+JSON.stringify(buttonSelector(label))+");if(!b)return null;const p=document.getElementById(b.getAttribute('aria-controls'));return {expanded:b.getAttribute('aria-expanded'),disabled:b.getAttribute('aria-disabled'),nativeDisabled:!!b.disabled,hidden:!!p?.hidden,role:p?.getAttribute('role'),headerId:b.id,panelId:p?.id}})()");
const statusText=selector=>js("document.querySelector("+JSON.stringify(selector)+")?.textContent?.trim()||''");
const screenshot=async name=>{
  const result=await send("Page.captureScreenshot",{format:"png",captureBeyondViewport:false});
  await writeFile(join(evidenceDir,name+".png"),Buffer.from(result.data,"base64"));
};
try{
  await mkdir(evidenceDir,{recursive:true});
  browser=spawn(browserPath,[
    "--headless=new","--no-sandbox","--disable-gpu","--no-first-run",
    "--disable-extensions","--remote-debugging-port=0","--remote-allow-origins=*",
    "--user-data-dir="+profile,"about:blank"
  ],{stdio:"ignore",windowsHide:true});
  const port=await poll(async()=>{
    const active=await readFile(join(profile,"DevToolsActivePort"),"utf8");
    return active.trim().split(/\r?\n/)[0];
  },60000);
  if(!port)throw Error("Temporary Chromium DevToolsActivePort was not created");
  const tabs=await(await fetch("http://127.0.0.1:"+port+"/json/list")).json();
  const target=tabs.find(item=>item.type==="page"&&item.webSocketDebuggerUrl);
  if(!target)throw Error("Temporary Chromium page was not created");
  ws=new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((resolve,reject)=>{ws.addEventListener("open",resolve,{once:true});ws.addEventListener("error",reject,{once:true});});
  const socketUrls=new Map();
  ws.addEventListener("message",event=>{
    const message=JSON.parse(event.data),request=pending.get(message.id);
    if(request){pending.delete(message.id);message.error?request.reject(Error(JSON.stringify(message.error))):request.resolve(message.result||{});}
    if(message.method==="Runtime.exceptionThrown")
      runtimeSignals.push({type:"Exception",text:message.params?.exceptionDetails?.text||""});
    if(message.method==="Network.responseReceived"&&message.params?.response?.status>=400){
      const response=message.params.response,path=new URL(response.url).pathname;
      const optionalHotReload=response.status===404&&path==="/_framework/dotnet-browser-tools/hot-reload-settings.json";
      if(!optionalHotReload)runtimeSignals.push({type:"HTTP",status:response.status,url:response.url});
    }
    if(message.method==="Network.loadingFailed")
      runtimeSignals.push({type:"Network",detail:message.params?.errorText});
    if(message.method==="Network.webSocketCreated")
      socketUrls.set(message.params.requestId,message.params.url);
    if(message.method==="Network.webSocketHandshakeResponseReceived")
      runtimeSignals.push({type:"WebSocket",url:socketUrls.get(message.params.requestId)||"",status:message.params.response?.status});
  });
  await send("Page.enable");await send("Runtime.enable");await send("Network.enable");
  await send("Emulation.setDeviceMetricsOverride",{width:1280,height:1000,deviceScaleFactor:1,mobile:false});
  await send("Page.navigate",{url:base+route});
  const pageReady=await poll(()=>js(
    "(()=>{const heading=[...document.querySelectorAll('h1')].find(x=>x.textContent.replace(/\\s+/g,' ').trim()==='Accordion');"+
    "const buttons=[...document.querySelectorAll('button.header-button')];"+
    "const serverReady=document.querySelector('#accordion-server-ready')?.getAttribute('data-ready')==='true';"+
    "return !!heading&&buttons.length>=14&&("+JSON.stringify(mode!=="Server")+"||serverReady)})()"
  ),mode==="Server"?60000:30000);
  check("real "+mode+" Accordion showcase rendered and hydrated",!!pageReady);
  if(!pageReady)throw Error("Accordion showcase did not hydrate");
  if(mode==="Server"){
    const liveHandshake=await poll(()=>runtimeSignals.some(x=>x.type==="WebSocket"&&x.url.includes("/_blazor")&&x.status===101),30000);
    check("published InteractiveServer established a live SignalR WebSocket 101",!!liveHandshake,
      runtimeSignals.filter(x=>x.type==="WebSocket"&&x.url.includes("/_blazor")));
  }
  await installLabels();
  const initial=await js("(()=>{const items=[...document.querySelectorAll('.bui-accordion .accordion-panel')];return {items:items.length,buttons:items.map(x=>x.querySelector('button.header-button')).filter(Boolean).length,broken:items.filter(x=>{const b=x.querySelector('button.header-button');const p=b&&document.getElementById(b.getAttribute('aria-controls'));return !b||b.type!=='button'||!p||p.getAttribute('aria-labelledby')!==b.id||!b.hasAttribute('aria-expanded')}).length,headings:items.every(x=>{const b=x.querySelector('button.header-button');const h=b?.parentElement;return h?.getAttribute('role')==='heading'&&h.contains(b)&&h.children.length===1})}})()");
  check("every Accordion item has a native heading button and reciprocal stable IDREF",initial.items>=14&&initial.buttons===initial.items&&initial.broken===0&&initial.headings,initial);
  const defaultExpanded=await headerState("Order summary");
  check("default Expand begins collapsed with an active native button",defaultExpanded?.expanded==="false"&&defaultExpanded.hidden&&defaultExpanded.disabled===null,defaultExpanded);

  // Native keyboard: Enter opens the first section; second Enter is inert in Expand mode.
  await js("document.querySelector("+JSON.stringify(buttonSelector("Order summary"))+")?.focus()");
  await enter();
  const firstOpened=await poll(async()=>{const s=await headerState("Order summary");return s?.expanded==="true"&&!s.hidden?s:false;});
  check("native Enter expands an Accordion header",!!firstOpened,firstOpened);
  await enter();
  const firstStillOpen=await headerState("Order summary");
  check("default Expand mode stays open after a second Enter and announces aria-disabled",firstStillOpen?.expanded==="true"&&!firstStillOpen.hidden&&firstStillOpen.disabled==="true",firstStillOpen);

  await clickHeader("Shipping address");
  const singleOpen=await poll(async()=>{
    const first=await headerState("Order summary"),second=await headerState("Shipping address");
    return first?.expanded==="false"&&first.hidden&&second?.expanded==="true"&&!second.hidden?{first,second}:false;
  });
  check("single-open mode closes the previous item when another header is activated",!!singleOpen,singleOpen);

  // The action is the next native Tab stop after the disclosure and does not toggle the panel.
  await clickHeader("Billing contact");
  await poll(async()=>{const s=await headerState("Billing contact");return s?.expanded==="true"?s:false;});
  await js("document.querySelector("+JSON.stringify(buttonSelector("Billing contact"))+")?.focus()");
  await tab();
  const tabTarget=await js("(()=>({text:document.activeElement?.textContent?.trim(),insideAction:!!document.activeElement?.closest('.action'),focusVisible:document.activeElement?.matches(':focus-visible')}))()");
  check("native Tab reaches the independent HeaderAction immediately after its disclosure",tabTarget.insideAction&&tabTarget.text==="Edit contact"&&tabTarget.focusVisible,tabTarget);
  await enter();
  const actionResult=await poll(async()=>{
    const actionAfter=await headerState("Billing contact");
    const actionStatus=await statusText("p[role=status]");
    return actionAfter?.expanded==="true"&&!actionAfter.hidden&&actionStatus.includes("Independent action activated: Billing contact")
      ? {actionAfter,actionStatus}
      : false;
  });
  const actionAfter=await headerState("Billing contact");
  const actionStatus=await statusText("p[role=status]");
  check("native Enter activates HeaderAction without toggling its expanded panel",
    !!actionResult&&actionAfter?.expanded==="true"&&!actionAfter.hidden&&actionStatus.includes("Independent action activated: Billing contact"),{actionAfter,actionStatus});

  // Toggle mode supports native Space to collapse.
  await js("document.querySelector("+JSON.stringify(buttonSelector("Account details"))+")?.focus()");
  await space();
  const toggleOpened=await poll(async()=>{const s=await headerState("Account details");return s?.expanded==="true"&&!s.hidden?s:false;});
  check("native Space expands Toggle-mode header",!!toggleOpened,toggleOpened);
  await space();
  const toggleClosed=await poll(async()=>{const s=await headerState("Account details");return s?.expanded==="false"&&s.hidden?s:false;});
  check("native Space collapses Toggle-mode header",!!toggleClosed,toggleClosed);

  const multipleActivations=[];
  for(const name of ["Profile","Notifications","Privacy"]){
    await clickHeader(name);
    const activated=await poll(async()=>{
      const state=await headerState(name);
      return state?.expanded==="true"&&!state.hidden?state:false;
    });
    multipleActivations.push({name,pass:!!activated});
  }
  const multiple=await js("(()=>{const names=['Profile','Notifications','Privacy'];return names.map(name=>{const b=[...document.querySelectorAll('button.header-button')].find(x=>x.textContent.includes(name));const p=b&&document.getElementById(b.getAttribute('aria-controls'));return {name,expanded:b?.getAttribute('aria-expanded'),hidden:!!p?.hidden,region:p?.getAttribute('role')}})})()");
  check("Multiple=true allows three simultaneous expanded panels without region landmark proliferation",
    multipleActivations.every(x=>x.pass)&&multiple.length===3&&multiple.every(x=>x.expanded==="true"&&!x.hidden&&x.region===null),{multipleActivations,multiple});

  await clickHeader("Load account activity");
  const deferredOpen=await poll(()=>js("(()=>{const e=document.querySelector("+JSON.stringify(buttonSelector("Load account activity"))+");const p=e&&document.getElementById(e.getAttribute('aria-controls'));return !!p&&!p.hidden&&p.textContent.includes('The deferred child subtree is now mounted.')})()"));
  await clickHeader("Load account activity");
  const deferredClosed=await poll(()=>js("(()=>{const e=document.querySelector("+JSON.stringify(buttonSelector("Load account activity"))+");const p=e&&document.getElementById(e.getAttribute('aria-controls'));return !!p&&p.hidden&&!p.textContent.includes('The deferred child subtree is now mounted.')})()"));
  check("DeferredLoading mounts child content on expand and removes it on collapse",!!deferredOpen&&!!deferredClosed,{deferredOpen,deferredClosed});

  // #507 native Disabled applies to the disclosure only; the sibling action remains usable.
  const disabledCollapsed=await headerState("Unavailable configuration");
  const disabledExpanded=await headerState("Read-only service snapshot");
  const disabledNodes=await js("(() => {const find=t=>[...document.querySelectorAll('button.header-button')].find(b=>b.textContent.includes(t));const a=find('Unavailable configuration'),b=find('Read-only service snapshot');return {collapsedNativeDisabled:!!a?.disabled,expandedNativeDisabled:!!b?.disabled,collapsedExpanded:a?.getAttribute('aria-expanded'),expandedExpanded:b?.getAttribute('aria-expanded'),expandedPanelHidden:!!document.getElementById(b?.getAttribute('aria-controls'))?.hidden,collapsedRect:(()=>{const r=a?.getBoundingClientRect();return r?{x:r.left+r.width/2,y:r.top+r.height/2}:null})()}})() ");
  check("Disabled panels render native disabled disclosure buttons while preserving their actual expanded state",
    disabledNodes.collapsedNativeDisabled&&disabledNodes.expandedNativeDisabled&&disabledNodes.collapsedExpanded==="false"&&disabledNodes.expandedExpanded==="true"&&!disabledNodes.expandedPanelHidden,
    {disabledCollapsed,disabledExpanded,disabledNodes});
  if(disabledNodes.collapsedRect){
    await send("Input.dispatchMouseEvent",{type:"mousePressed",x:disabledNodes.collapsedRect.x,y:disabledNodes.collapsedRect.y,button:"left",clickCount:1});
    await send("Input.dispatchMouseEvent",{type:"mouseReleased",x:disabledNodes.collapsedRect.x,y:disabledNodes.collapsedRect.y,button:"left",clickCount:1});
  }
  const disabledAfterPointer=await headerState("Unavailable configuration");
  check("pointer activation cannot expand a disabled disclosure",disabledAfterPointer?.expanded==="false"&&disabledAfterPointer.hidden,disabledAfterPointer);
  const focusDisabled=await js("(() => {const b=[...document.querySelectorAll('button.header-button')].find(x=>x.textContent.includes('Unavailable configuration'));b?.focus();return {activeDisabled:document.activeElement===b,disabled:!!b?.disabled}})()");
  check("a disabled disclosure cannot receive programmatic focus",!focusDisabled.activeDisabled&&focusDisabled.disabled,focusDisabled);

  const actionTarget=await js("(() => {const b=[...document.querySelectorAll('.action button')].find(x=>x.textContent.includes('Refresh snapshot'));if(!b)return null;const r=b.getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2,disabled:!!b.disabled}})()");
  if(actionTarget&&!actionTarget.disabled){
    await send("Input.dispatchMouseEvent",{type:"mousePressed",x:actionTarget.x,y:actionTarget.y,button:"left",clickCount:1});
    await send("Input.dispatchMouseEvent",{type:"mouseReleased",x:actionTarget.x,y:actionTarget.y,button:"left",clickCount:1});
  }
  const disabledAction=await poll(async()=>js("(() => {const b=[...document.querySelectorAll('button.header-button')].find(x=>x.textContent.includes('Read-only service snapshot'));const s=document.querySelector('p[role=status]');return {expanded:b?.getAttribute('aria-expanded'),disabled:!!b?.disabled,status:s?.textContent?.trim()}})()"));
  check("independent HeaderAction remains enabled and does not toggle its disabled panel",
    !!disabledAction&&disabledAction.disabled&&disabledAction.expanded==="true"&&disabledAction.status.includes("Independent action activated"),disabledAction);

  // #507 focus restoration from removed deferred content.
  await js("(() => {const b=[...document.querySelectorAll('button.header-button')].find(x=>x.textContent.includes('Keyboard-safe deferred details'));b?.click();return true})()");
  await poll(async()=>js("(() => {const b=[...document.querySelectorAll('button.header-button')].find(x=>x.textContent.includes('Keyboard-safe deferred details'));return b?.getAttribute('aria-expanded')==='true'})()"));
  await js("document.getElementById('accordion-focus-demo-input')?.focus()");
  const inputFocused=await js("document.activeElement?.id==='accordion-focus-demo-input'");
  await clickButtonByText("Collapse and return focus");
  const focusReturned=await poll(async()=>{const value=await js("(() => {const b=[...document.querySelectorAll('button.header-button')].find(x=>x.textContent.includes('Keyboard-safe deferred details'));const p=b&&document.getElementById(b.getAttribute('aria-controls'));return {expanded:b?.getAttribute('aria-expanded'),hidden:!!p?.hidden,activeId:document.activeElement?.id,headerId:b?.id,status:[...document.querySelectorAll('p[role=status]')].find(x=>x.textContent.includes('Collapse action invoked'))?.textContent?.trim()}})()");return value?.expanded==="false"?value:false;},10000);
  check("collapse of focused deferred content restores focus to its disclosure trigger after render",
    inputFocused&&focusReturned?.expanded==="false"&&focusReturned.hidden&&focusReturned.activeId===focusReturned.headerId,{inputFocused,focusReturned});

  // A separately focused HeaderAction is outside the panel subtree and must retain focus.
  await js("(() => {const b=[...document.querySelectorAll('button.header-button')].find(x=>x.textContent.includes('Keyboard-safe deferred details'));b?.click();return true})()");
  await poll(async()=>js("(() => {const b=[...document.querySelectorAll('button.header-button')].find(x=>x.textContent.includes('Keyboard-safe deferred details'));return b?.getAttribute('aria-expanded')==='true'})()"));
  await clickButtonByText("Collapse from header action");
  const actionFocusKept=await poll(async()=>{const value=await js("(() => {const b=[...document.querySelectorAll('button.header-button')].find(x=>x.textContent.includes('Keyboard-safe deferred details'));const p=b&&document.getElementById(b.getAttribute('aria-controls'));return {expanded:b?.getAttribute('aria-expanded'),activeText:document.activeElement?.textContent?.trim(),isConnected:document.activeElement?.isConnected,action:document.activeElement?.closest('.action')!==null,hidden:!!p?.hidden,status:[...document.querySelectorAll('p[role=status]')].find(x=>x.textContent.includes('Collapse action invoked'))?.textContent?.trim()}})()");return value?.expanded==="false"?value:false;},10000);
  check("collapse from the sibling HeaderAction does not steal focus from that action",actionFocusKept?.expanded==="false"&&actionFocusKept.hidden&&actionFocusKept.action&&actionFocusKept.isConnected&&actionFocusKept.activeText==="Collapse from header action",actionFocusKept);

  const consumerId=await js("(()=>{const root=document.getElementById('profile-preferences');const b=document.getElementById('profile-preferences-header');const p=document.getElementById('profile-preferences-panel');return {root:!!root,trigger:!!b,panel:!!p,controls:b?.getAttribute('aria-controls'),labelled:p?.getAttribute('aria-labelledby'),level:b?.parentElement?.getAttribute('aria-level')}})()");
  check("caller ID anchors stable trigger/panel IDs and consumer heading level",consumerId.root&&consumerId.trigger&&consumerId.panel&&consumerId.controls==="profile-preferences-panel"&&consumerId.labelled==="profile-preferences-header"&&consumerId.level==="4",consumerId);

  const methodCases=[
    {label:"Expand()", expected:"Parent state: Expanded · ExpandedChanged calls: 1"},
    {label:"Collapse()",expected:"Parent state: Collapsed · ExpandedChanged calls: 2"},
    {label:"Toggle()",expected:"Parent state: Expanded · ExpandedChanged calls: 3"}
  ];
  const methodResults=[];
  for(const item of methodCases){
    const target=await js("(()=>{const b=[...document.querySelectorAll('button.bui-button')].find(x=>x.textContent.includes("+JSON.stringify(item.label)+"));if(!b)return null;b.scrollIntoView({block:'center',inline:'center',behavior:'instant'});const r=b.getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2,visible:r.width>0&&r.height>0,disabled:!!b.disabled}})()");
    if(!target?.visible||target.disabled)throw Error("Programmatic method button is unavailable: "+item.label+" "+JSON.stringify(target));
    await send("Input.dispatchMouseEvent",{type:"mouseMoved",x:target.x,y:target.y});
    await send("Input.dispatchMouseEvent",{type:"mousePressed",x:target.x,y:target.y,button:"left",clickCount:1});
    await send("Input.dispatchMouseEvent",{type:"mouseReleased",x:target.x,y:target.y,button:"left",clickCount:1});
    const result=await poll(()=>js("document.querySelectorAll('p[role=status]') && [...document.querySelectorAll('p[role=status]')].some(x=>x.textContent.replace(/\\s+/g,' ').trim()==="+JSON.stringify(item.expected)+")"));
    methodResults.push({label:item.label,pass:!!result});
  }
  check("programmatic Expand/Collapse/Toggle controls raise exactly one callback per transition",methodResults.every(x=>x.pass),methodResults);

  const rtl=await js("(()=>{const s=document.querySelector('section[dir=rtl]');const b=s?.querySelector('button.header-button');return {section:!!s,direction:b&&getComputedStyle(b).direction,headingLevel:b?.parentElement?.getAttribute('aria-level')}})()");
  check("Persian specimen keeps the native disclosure in RTL document direction",rtl.section&&rtl.direction==="rtl"&&rtl.headingLevel==="3",rtl);

  await send("Emulation.setDeviceMetricsOverride",{width:320,height:820,deviceScaleFactor:1,mobile:false});
  const mobile=await js("(()=>{const content=document.querySelector('.w-100.w-md-75');const r=content?.getBoundingClientRect();const panels=[...document.querySelectorAll('.bui-accordion .accordion-panel')].map(x=>x.getBoundingClientRect());return {viewport:innerWidth,content:r&&{left:r.left,right:r.right,width:r.width},panelsWithin:panels.every(x=>x.left>=-1&&x.right<=innerWidth+1),contentWithin:!!r&&r.left>=-1&&r.right<=innerWidth+1}})()");
  check("Accordion content and item rows remain within 320px viewport",mobile.contentWithin&&mobile.panelsWithin,mobile);
  await screenshot("accordion-"+mode.toLowerCase()+"-"+browserName.toLowerCase()+"-320");

  await send("Emulation.setDeviceMetricsOverride",{width:768,height:920,deviceScaleFactor:1,mobile:false});
  const tablet=await js("(()=>{const content=document.querySelector('.w-100.w-md-75');const r=content?.getBoundingClientRect();const panels=[...document.querySelectorAll('.bui-accordion .accordion-panel')].map(x=>x.getBoundingClientRect());return {viewport:innerWidth,content:r&&{left:r.left,right:r.right,width:r.width},panelsWithin:panels.every(x=>x.left>=-1&&x.right<=innerWidth+1),contentWithin:!!r&&r.left>=-1&&r.right<=innerWidth+1}})()");
  check("Accordion content and item rows remain within 768px viewport",tablet.contentWithin&&tablet.panelsWithin,tablet);
  await screenshot("accordion-"+mode.toLowerCase()+"-"+browserName.toLowerCase()+"-768");

  await send("Emulation.setEmulatedMedia",{features:[{name:"prefers-reduced-motion",value:"reduce"}]});
  const reduced=await js("(()=>{const b=document.querySelector('button.header-button');return b&&getComputedStyle(b).transitionDuration})()");
  check("reduced-motion media preference disables accordion transitions",reduced==="0s"||reduced==="0ms",reduced);
  await send("Emulation.setEmulatedMedia",{features:[{name:"forced-colors",value:"active"}]});
  await js("document.querySelector("+JSON.stringify(buttonSelector("Order summary"))+")?.focus()");
  await tab();
  const forced=await js("(()=>{const b=document.activeElement;const s=b&&getComputedStyle(b);return {isButton:b?.matches('button.header-button'),focusVisible:b?.matches(':focus-visible'),outline:s?.outlineStyle,color:s?.outlineColor,width:s?.outlineWidth}})()");
  check("browser-emulated forced-colors preserves visible keyboard focus",forced.isButton&&forced.focusVisible&&forced.outlineStyle!=="none"&&forced.outlineWidth!=="0px",forced);
  await send("Emulation.setEmulatedMedia",{features:[]});
  await send("Emulation.clearDeviceMetricsOverride");

  const requiredHttpErrors=runtimeSignals.filter(x=>x.type==="HTTP"&&x.status>=400&&(/\/_framework\/|\/_content\/|\.(css|js)(\?|$)/i.test(x.url||"")));
  const exceptions=runtimeSignals.filter(x=>x.type==="Exception");
  check("no failed framework, static-web-asset, CSS or JS requests",requiredHttpErrors.length===0,requiredHttpErrors);
  check("no uncaught browser JavaScript exceptions",exceptions.length===0,exceptions);
  if(mode==="Server"){
    const socket=runtimeSignals.find(x=>x.type==="WebSocket"&&x.url.includes("/_blazor")&&x.status===101);
    check("InteractiveServer browser run retained a live SignalR circuit (101)",!!socket,socket);
  }
}catch(error){
  console.log("QA ERROR "+String(error?.stack||error));
  try{
    const page=await js("(()=>({url:location.href,title:document.title,ready:document.readyState,h1:[...document.querySelectorAll('h1')].map(x=>x.textContent),body:document.body?.innerText?.slice(0,700)}))()");
    console.log("QA FAILURE DOM "+JSON.stringify(page));
  }catch{}
  errors.push("runtime: "+String(error?.message||error));
}finally{
  try{ws?.close();}catch{}
  try{browser?.kill();}catch{}
}
report={issue:507,environment:"actual "+browserName+"/Blazor "+mode,url:base,passed:checks.filter(x=>x.pass).length,total:checks.length,checks,errors,runtimeSignals};
const reportPath=join(evidenceDir,"accordion-"+mode.toLowerCase()+"-"+browserName.toLowerCase()+".json");
await writeFile(reportPath,JSON.stringify(report,null,2)+"\n","utf8");
console.log(JSON.stringify(report,null,2));
process.exit(errors.length?1:0);
