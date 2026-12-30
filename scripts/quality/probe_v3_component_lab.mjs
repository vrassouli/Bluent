#!/usr/bin/env node
// #421 actual Blazor WebAssembly browser smoke on a disposable Chrome profile.
// Example: node scripts/quality/probe_v3_component_lab.mjs http://127.0.0.1:5279
import {spawn} from 'node:child_process';
import {mkdtemp,readFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {setTimeout as wait} from 'node:timers/promises';
import {fileURLToPath} from 'node:url';

const base=(process.argv[2]||'http://127.0.0.1:5279').replace(/\/$/,'');
const renderMode=process.env.BLUENT_V3_LAB_MODE==='Server'?'Server':'WebAssembly';
const labRoute=renderMode==='Server'?'/compatibility/component-lab-server':'/component-lab';
const chrome=process.env.CHROME_PATH||'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const browserName=/msedge/i.test(chrome)?'Edge':'Chrome';
const profilePrefix=process.env.BLUENT_V3_LAB_PROFILE_PREFIX||'bluent-v3-421-lab-';
if(!/^bluent-v3-421-lab-(?:[a-f0-9]{32}-)?$/.test(profilePrefix))
 throw Error('Unsafe QA-owned Chromium profile prefix');
const profile=await mkdtemp(join(tmpdir(),profilePrefix));
const checks=[],errors=[],pending=new Map(),runtimeSignals=[]; let browser,ws,seq=0;
const check=(name,pass,detail)=>{console.log('QA CHECK '+(pass?'PASS ':'FAIL ')+name);checks.push({name,pass:!!pass,detail});if(!pass)errors.push(name);};
const poll=async(fn,timeoutMs=70000)=>{
 const end=Date.now()+timeoutMs;
 while(Date.now()<end){try{const x=await fn();if(x)return x;}catch{}await wait(300);}
 throw Error('Timed out waiting for actual Blazor WASM action');
};
const send=(method,params={})=>new Promise((resolve,reject)=>{
 const id=++seq,timer=setTimeout(()=>{pending.delete(id);reject(Error('CDP '+method+' timed out'));},15000);
 pending.set(id,{resolve:x=>{clearTimeout(timer);resolve(x)},reject:e=>{clearTimeout(timer);reject(e)}});
 ws.send(JSON.stringify({id,method,params}));
});
const js=async code=>{
 const r=await send('Runtime.evaluate',{expression:code,returnByValue:true,awaitPromise:true});
 if(r.exceptionDetails)throw Error('Chromium JS exception: '+r.exceptionDetails.text);
 return r.result?.value;
};
const pasteClipboard=async(id,text)=>{
 await send('Browser.grantPermissions',{origin:base,permissions:['clipboardReadWrite','clipboardSanitizedWrite']});
 await js("navigator.clipboard.writeText("+JSON.stringify(text)+")");
 await js("(()=>{const e=document.getElementById("+JSON.stringify(id)+");e.focus();e.setSelectionRange(0,e.value.length)})()");
 await send('Input.dispatchKeyEvent',{type:'keyDown',key:'Control',code:'ControlLeft',windowsVirtualKeyCode:17,nativeVirtualKeyCode:17});
 await send('Input.dispatchKeyEvent',{type:'keyDown',key:'v',code:'KeyV',modifiers:2,windowsVirtualKeyCode:86,nativeVirtualKeyCode:86});
 await send('Input.dispatchKeyEvent',{type:'keyUp',key:'v',code:'KeyV',modifiers:2,windowsVirtualKeyCode:86,nativeVirtualKeyCode:86});
 await send('Input.dispatchKeyEvent',{type:'keyUp',key:'Control',code:'ControlLeft',windowsVirtualKeyCode:17,nativeVirtualKeyCode:17});
};
try {
 browser=spawn(chrome,['--headless=new','--no-sandbox','--disable-gpu','--no-first-run',
 '--disable-extensions','--remote-debugging-port=0','--remote-allow-origins=*',
 '--user-data-dir='+profile,'about:blank'],{stdio:'ignore',windowsHide:true});
 console.log('QA: waiting CDP port');
 // Cold/shared Windows runners may need >20s to create DevToolsActivePort.
 // Keep the actual port/file connection mandatory; never treat a timeout
 // as a successful browser run or bypass independent CDP interaction checks.
 const port=await poll(async()=>{const p=await readFile(join(profile,'DevToolsActivePort'),'utf8');return p.trim().split(/\r?\n/)[0]},60000);
 console.log('QA: CDP port '+port);
 const tabs=await(await fetch('http://127.0.0.1:'+port+'/json/list')).json();
 const tab=tabs.find(x=>x.type==='page'&&x.webSocketDebuggerUrl);
 if(!tab)throw Error('Missing temporary Chrome page');
 ws=new WebSocket(tab.webSocketDebuggerUrl);
 await new Promise((res,rej)=>{ws.addEventListener('open',res,{once:true});ws.addEventListener('error',rej,{once:true})});
 const webSocketUrls=new Map();
 ws.addEventListener('message',e=>{
  const m=JSON.parse(e.data),p=pending.get(m.id);
  if(p){pending.delete(m.id);m.error?p.reject(Error(JSON.stringify(m.error))):p.resolve(m.result||{});}
  if(m.method==='Runtime.exceptionThrown'||m.method==='Runtime.consoleAPICalled'){
    const text=m.method==='Runtime.exceptionThrown' ? m.params?.exceptionDetails?.text:
      m.params?.args?.map(x=>x.value||x.description||'').join(' ');
    runtimeSignals.push({type:m.method,text:String(text).slice(0,320)});
  }
  if(m.method==='Network.responseReceived'&&m.params?.response?.status>=400) {
    const response=m.params.response;
    const responsePath=new URL(response.url).pathname;
    const optionalDevHotReloadSettings=response.status===404 &&
      responsePath==='/_framework/dotnet-browser-tools/hot-reload-settings.json';
    if(!optionalDevHotReloadSettings)
      runtimeSignals.push({type:'HTTP',status:response.status,url:response.url});
  }
  if(m.method==='Network.loadingFailed')runtimeSignals.push({type:'Network',detail:m.params?.errorText});
  if(m.method==='Network.webSocketCreated')
    webSocketUrls.set(m.params.requestId,m.params.url);
  if(m.method==='Network.webSocketHandshakeResponseReceived')
    runtimeSignals.push({type:'WebSocketHandshake',url:webSocketUrls.get(m.params.requestId)||'',status:m.params.response?.status});
 });
 await send('Page.enable');await send('Runtime.enable');await send('Network.enable');
 await send('Page.navigate',{url:base+labRoute});console.log('QA: page navigation initiated');
 const ready=await poll(async()=>js("document.querySelector('h1')?.textContent==='Component Lab' && [...document.querySelectorAll('button')].some(x=>x.textContent==='Continue') && !!document.querySelector('input#lab-search') && document.querySelector('main.component-lab')?.getAttribute('data-lab-interactive')==='true'"),renderMode==="Server"?55000:20000);
 check('real '+renderMode+' Component Lab hydrated with live Bluent Button',!!ready);
 console.log('QA: lab first DOM loaded');
 const initial=await js("(()=>({heading:document.querySelector('h1')?.textContent,catalog:[...document.querySelectorAll('button.lab-family')].map(x=>x.textContent.trim()),runnable:document.querySelectorAll('.lab-canvas .bui-button').length,controls:document.querySelectorAll('.lab-controls select').length}))()");
 check('eighteen pilot families and four functional controls rendered',initial.catalog.length===18&&initial.controls===4,initial);
 check('real library Button elements rendered, not image/mock',initial.runnable===13,initial);
 await js("(()=>{const x=[...document.querySelectorAll('.lab-canvas button')].find(x=>x.textContent.includes('Continue'));x?.click()})()");
 const clicked=await poll(()=>js("document.querySelector('.lab-canvas .lab-click-status')?.textContent?.includes('1')"));
 check('actual Blazor OnClick event increments visible count',clicked);
 // Existing-API Button variant explorer: prove real Appearance, Size and
 // Shape parameter rebinding, not merely select state in a static mock.
 const variantDefaults=await js("(()=>{const ids=['lab-button-appearance','lab-button-size','lab-button-shape'];return ids.map(id=>document.getElementById(id)?.value)})()");
 check('live Button explorer uses source-backed default enum values',
  JSON.stringify(variantDefaults)===JSON.stringify(['Outline','Medium','Rounded']),variantDefaults);
 await js("(()=>{for(const [id,value] of [['lab-button-appearance','Danger'],['lab-button-size','Large'],['lab-button-shape','Square']]){const x=document.getElementById(id);x.value=value;x.dispatchEvent(new Event('change',{bubbles:true}));}})()");
 const variantUpdated=await poll(()=>js("(()=>{const btn=[...document.querySelectorAll('.lab-canvas button.bui-button')].find(x=>x.textContent.includes('Secondary'));return !!btn&&['danger','large','square'].every(x=>btn.classList.contains(x))})()"),14000);
 check('real Bluent Button responds to dynamic Danger/Large/Square parameters',variantUpdated);
 const variantSource=await js("document.querySelector('.lab-source pre code')?.textContent");
 check('generated Razor example matches all three selected Button values',
   variantSource?.includes('ButtonAppearance.Danger')&&
   variantSource?.includes('ButtonSize.Large')&&variantSource?.includes('ButtonShape.Square'),variantSource);

 // Two missing existing public Button contracts: controlled Toggled/
 // ToggledChanged and Href. This is source-backed lab coverage, NOT a new
 // v3 implementation or proof of ARIA toggle parity.
 const toggleBefore=await js("(()=>{const b=[...document.querySelectorAll('.lab-canvas button.bui-button')].find(x=>x.textContent?.includes('Pin selection'));const status=document.querySelector('.lab-toggle-status');return {nativeButton:b?.tagName==='BUTTON',toggled:b?.classList.contains('toggled'),text:status?.textContent?.trim(),ariaPressed:b?.getAttribute('aria-pressed')}})()");
 check('public Toggled Button starts untoggled with zero EventCallback notifications',
  toggleBefore.nativeButton&&toggleBefore.toggled===false&&toggleBefore.text==='Pinned: no; change callbacks: 0',toggleBefore);
 // CDP Enter (not synthetic dispatchEvent) exercises Button ClickHandler
 // and the public ToggledChanged EventCallback<bool> in actual Blazor.
 await js("(()=>{const b=[...document.querySelectorAll('.lab-canvas button.bui-button')].find(x=>x.textContent?.includes('Pin selection'));b?.focus()})()");
 await send('Input.dispatchKeyEvent',{type:'keyDown',key:'Enter',code:'Enter',text:'\r',unmodifiedText:'\r',windowsVirtualKeyCode:13,nativeVirtualKeyCode:13});
 await send('Input.dispatchKeyEvent',{type:'keyUp',key:'Enter',code:'Enter',windowsVirtualKeyCode:13,nativeVirtualKeyCode:13});
 const toggleOn=await poll(()=>js("(()=>{const b=[...document.querySelectorAll('.lab-canvas button.bui-button')].find(x=>x.textContent?.includes('Pin selection'));const status=document.querySelector('.lab-toggle-status');return b?.classList.contains('toggled')&&status?.textContent?.trim()==='Pinned: yes; change callbacks: 1'})()"),14000);
 check('native keyboard Enter sets public Toggled state and invokes ToggledChanged once',toggleOn);
 await send('Input.dispatchKeyEvent',{type:'keyDown',key:'Enter',code:'Enter',text:'\r',unmodifiedText:'\r',windowsVirtualKeyCode:13,nativeVirtualKeyCode:13});
 await send('Input.dispatchKeyEvent',{type:'keyUp',key:'Enter',code:'Enter',windowsVirtualKeyCode:13,nativeVirtualKeyCode:13});
 const toggleOff=await poll(()=>js("(()=>{const b=[...document.querySelectorAll('.lab-canvas button.bui-button')].find(x=>x.textContent?.includes('Pin selection'));const status=document.querySelector('.lab-toggle-status');return !!b&&!b.classList.contains('toggled')&&status?.textContent?.trim()==='Pinned: no; change callbacks: 2'})()"),14000);
 check('native second Enter reverts Toggled state with exactly second callback',toggleOff);
 const navigation=await js("(()=>{const b=[...document.querySelectorAll('.lab-canvas .bui-button')].find(x=>x.textContent?.includes('Open guide'));return {tag:b?.tagName,href:b?.getAttribute('href'),appearance:b?.classList.contains('subtle'),role:b?.getAttribute('role')}})()");
 check('public Button Href renders native anchor with a real destination',
   navigation.tag==='A'&&navigation.href==='getting-started'&&navigation.appearance===true,navigation);
 const expandedSource=await js("document.querySelector('.lab-source pre code')?.textContent");
 check('copyable source reflects existing Button toggle callback and Href contracts',
   expandedSource?.includes('ToggledChanged="ButtonToggledAsync"')&&
   expandedSource?.includes('Toggled="@_buttonToggled"')&&
   expandedSource?.includes('private Task ButtonToggledAsync(bool toggled)')&&
   expandedSource?.includes('Href="getting-started"'),expandedSource);


 // Advanced existing-API Button fixtures are NOT final v3 component parity.
 const badge=await js("(()=>{const b=[...document.querySelectorAll('.lab-advanced-actions button.bui-button')].find(e=>e.textContent?.includes('Notifications'));const n=b?.querySelector('.badge-wrapper.bottom.end .bui-badge');return {exists:!!b,compound:b?.classList.contains('compound'),compact:b?.classList.contains('compact'),badged:b?.classList.contains('badged'),detail:b?.querySelector('.secondary-text')?.textContent?.trim(),number:n?.textContent?.trim()}})()");
 check('native Button Compact Compound Badge and end/bottom positions render',
  badge.exists&&badge.compound&&badge.compact&&badge.badged&&badge.detail==='Recent activity'&&badge.number==='3',badge);
 const trigger=await js("(()=>{const b=[...document.querySelectorAll('.lab-advanced-actions button.bui-button')].find(e=>e.textContent?.includes('More actions'));if(!b)return null;b.focus();return {tag:b.tagName,focused:document.activeElement===b,indicator:!!b.querySelector('.dropdown-icon')}})()");
 check('existing Dropdown Button exposes native focusable indicator trigger',
  trigger?.tag==='BUTTON'&&trigger.focused&&trigger.indicator,trigger);
 const pressEnter=async()=>{
  await send('Input.dispatchKeyEvent',{type:'keyDown',key:'Enter',code:'Enter',text:'\r',unmodifiedText:'\r',windowsVirtualKeyCode:13,nativeVirtualKeyCode:13});
  await send('Input.dispatchKeyEvent',{type:'keyUp',key:'Enter',code:'Enter',windowsVirtualKeyCode:13,nativeVirtualKeyCode:13});
 };
 await pressEnter();
 const opened=await poll(()=>js("!![...document.querySelectorAll('.bui-popover-surface.show:not(.hidden)')].find(e=>e.textContent?.includes('Export report')&&e.textContent?.includes('Share summary'))"),16000);
 check('native keyboard Enter opens actual Dropdown MenuList with two choices',opened);
 const selectMenu=async name=>{
  const lookup="(()=>{const s=[...document.querySelectorAll('.bui-popover-surface.show:not(.hidden)')].find(e=>e.textContent?.includes("+JSON.stringify(name)+"));return [...s?.querySelectorAll('.menu-item')||[]].find(e=>e.querySelector('.title')?.textContent?.trim()==="+JSON.stringify(name)+")})()";
  await js("(()=>{const e="+lookup+";e?.scrollIntoView({block:'center',behavior:'instant'})})()");
  await wait(250);
  const position=await js("(()=>{const e="+lookup+";if(!e)return {hit:false};const r=e.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;return {x,y,hit:document.elementFromPoint(x,y)?.closest('.menu-item')===e}})()");
  check('CDP pointer hit tests actual '+name+' menu action',position.hit===true,position);
  if(!position.hit)throw Error('Unsafe menu click target '+name);
  await send('Input.dispatchMouseEvent',{type:'mousePressed',button:'left',x:position.x,y:position.y,clickCount:1});
  await send('Input.dispatchMouseEvent',{type:'mouseReleased',button:'left',x:position.x,y:position.y,clickCount:1});
 };
 await selectMenu('Export report');
 const exportResult=await poll(()=>js("document.querySelector('.lab-menu-status')?.textContent?.trim()==='Menu choice: Export report; callbacks: 1'"),13000);
 check('real Export report menu click invokes exactly one Blazor callback',exportResult);
 await js("(()=>{const b=[...document.querySelectorAll('.lab-advanced-actions button.bui-button')].find(e=>e.textContent?.includes('More actions'));b?.focus()})()");
 await pressEnter();
 await poll(()=>js("!![...document.querySelectorAll('.bui-popover-surface.show:not(.hidden)')].find(e=>e.textContent?.includes('Share summary'))"),15000);
 await selectMenu('Share summary');
 const shareResult=await poll(()=>js("document.querySelector('.lab-menu-status')?.textContent?.trim()==='Menu choice: Share summary; callbacks: 2'"),13000);
 check('real Share summary menu click invokes exactly a second callback',shareResult);
 const sourceAdvanced=await js("document.querySelector('.lab-source pre code')?.textContent");
 check('copyable Razor includes badge/menu source and backing event handlers',
  sourceAdvanced?.includes('SecondaryText="Recent activity"')&&sourceAdvanced?.includes('BadgeHorizontalPosition="HorizontalSides.End"')&&
  sourceAdvanced?.includes('DropdownPlacement="Placement.BottomEnd"')&&
  sourceAdvanced?.includes('private Task ChooseExportAsync()')&&sourceAdvanced?.includes('private Task ChooseShareAsync()'),sourceAdvanced);

 // Existing public Split Button combines OnClick with Dropdown; two
 // independently focusable real buttons must never invoke each other.
 const split=await js("(()=>{const root=document.querySelector('.lab-split-action'),buttons=[...root?.querySelectorAll('button.bui-button')||[]];return {buttons:buttons.length,primary:buttons[0]?.textContent?.trim(),secondaryIcon:!!buttons[1]?.querySelector('.dropdown-icon')}})()");
 check('actual current public Split Button mounts independent primary and disclosure buttons',
  split.buttons===2&&split.primary==='Send now'&&split.secondaryIcon,split);
 await js("document.querySelector('.lab-split-action button.bui-button')?.focus()");
 await pressEnter();
 const splitPrimary=await poll(()=>js("document.querySelector('.lab-split-status')?.textContent?.trim()==='Sent: 1; scheduled: 0'"),12000);
 check('native Enter on Split primary invokes only primary callback once',splitPrimary);
 await js("document.querySelectorAll('.lab-split-action button.bui-button')[1]?.focus()");
 await pressEnter();
 const splitOpened=await poll(()=>js("!![...document.querySelectorAll('.bui-popover-surface.show:not(.hidden)')].find(x=>x.textContent?.includes('Schedule send'))"),15000);
 check('native Enter on Split secondary opens Dropdown without primary callback',splitOpened&&
  await js("document.querySelector('.lab-split-status')?.textContent?.trim()==='Sent: 1; scheduled: 0'"));
 await selectMenu('Schedule send');
 const splitScheduled=await poll(()=>js("document.querySelector('.lab-split-status')?.textContent?.trim()==='Sent: 1; scheduled: 1'"),14000);
 check('real Split menu pointer action invokes only scheduled callback once',splitScheduled);
 const splitSource=await js("document.querySelector('.lab-source pre code')?.textContent");
 check('copyable existing Split Button Razor includes both real event handlers',
  splitSource?.includes('OnClick="ChooseSplitPrimaryAsync"')&&
  splitSource?.includes('Title="Schedule send" OnClick="ChooseSplitScheduleAsync"')&&
  splitSource?.includes('private Task ChooseSplitPrimaryAsync()')&&
  splitSource?.includes('private Task ChooseSplitScheduleAsync()'),splitSource);
 // The same existing public Split API with HTML disabled must make
 // BOTH native actions inert. Start from a neutral, programmatically
 // focusable sentinel: calling focus() on a disabled button intentionally
 // leaves focus on the previously focused control, which otherwise makes
 // Enter accidentally activate the preceding enabled Split disclosure.
 const disabledSplit=await js("(()=>{const root=document.querySelector('.lab-split-disabled'),buttons=[...root?.querySelectorAll('button.bui-button')||[]];return {count:buttons.length,disabled:buttons.map(b=>b.disabled),text:buttons[0]?.textContent?.trim()}})()");
 check('existing disabled Split Button disables both native primary and disclosure',
   disabledSplit.count===2&&disabledSplit.disabled.every(Boolean)&&disabledSplit.text==='Send disabled',disabledSplit);
 const neutralFocus=await js("(()=>{let e=document.getElementById('lab-disabled-split-focus-sentinel');if(!e){e=document.createElement('span');e.id='lab-disabled-split-focus-sentinel';e.tabIndex=-1;e.setAttribute('aria-hidden','true');e.style.cssText='position:fixed;left:-10000px;top:0;width:1px;height:1px;overflow:hidden';document.body.appendChild(e)}e.focus();return document.activeElement===e})()");
 check('disabled Split keyboard probe starts from a neutral focus sentinel',neutralFocus);
 await js("document.querySelector('.lab-split-disabled button.bui-button')?.focus()");
 const disabledPrimaryFocus=await js("document.activeElement?.id==='lab-disabled-split-focus-sentinel'");
 await pressEnter();
 const disabledPrimaryInert=await js("document.querySelector('.lab-split-status')?.textContent?.trim()==='Sent: 1; scheduled: 1' && ![...document.querySelectorAll('.bui-popover-surface.show:not(.hidden)')].some(x=>x.textContent?.includes('Schedule disabled'))");
 check('native Enter cannot focus or activate disabled Split primary',disabledPrimaryFocus&&disabledPrimaryInert,{focusStayedOnSentinel:disabledPrimaryFocus,inert:disabledPrimaryInert});
 await js("document.querySelectorAll('.lab-split-disabled button.bui-button')[1]?.focus()");
 const disabledSecondaryFocus=await js("document.activeElement?.id==='lab-disabled-split-focus-sentinel'");
 await pressEnter();
 const disabledSecondaryInert=await js("document.querySelector('.lab-split-status')?.textContent?.trim()==='Sent: 1; scheduled: 1' && ![...document.querySelectorAll('.bui-popover-surface.show:not(.hidden)')].some(x=>x.textContent?.includes('Schedule disabled'))");
 check('native Enter cannot focus or open disabled Split disclosure',disabledSecondaryFocus&&disabledSecondaryInert,{focusStayedOnSentinel:disabledSecondaryFocus,inert:disabledSecondaryInert});
 const disabledNativeHits=[];
 for(const index of [0,1]){
  const target=await js("(()=>{const root=document.querySelector('.lab-split-disabled'),b=root?.querySelectorAll('button.bui-button')["+index+"];if(!b)return null;const r=b.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2,hit=document.elementFromPoint(x,y);return {x,y,width:r.width,height:r.height,insideBounds:r.width>0&&r.height>0&&x>=r.left&&x<=r.right&&y>=r.top&&y<=r.bottom,hitInsideDisabledGroup:!!hit&&root.contains(hit),hitTag:hit?.tagName||null,hitClass:typeof hit?.className==='string'?hit.className:null,hitIsEnabledInteractive:!!hit?.closest('button:not([disabled]),a,[role=button]')}})()");
  disabledNativeHits.push(target);
  if(!target?.insideBounds||!target.hitInsideDisabledGroup||target.hitIsEnabledInteractive)break;
  await send('Input.dispatchMouseEvent',{type:'mousePressed',x:target.x,y:target.y,button:'left',clickCount:1});
  await send('Input.dispatchMouseEvent',{type:'mouseReleased',x:target.x,y:target.y,button:'left',clickCount:1});
 }
 const disabledPointerInert=await js("document.querySelector('.lab-split-status')?.textContent?.trim()==='Sent: 1; scheduled: 1' && ![...document.querySelectorAll('.bui-popover-surface.show:not(.hidden)')].some(x=>x.textContent?.includes('Schedule disabled'))");
 check('pointer clicks within both disabled Split button bounds remain inert',
   disabledNativeHits.length===2&&disabledNativeHits.every(t=>t?.insideBounds&&t.hitInsideDisabledGroup&&!t.hitIsEnabledInteractive)&&disabledPointerInert,
   {targets:disabledNativeHits,inert:disabledPointerInert});
 await js("document.getElementById('lab-disabled-split-focus-sentinel')?.remove()");
 const disabledSplitSource=await js("document.querySelector('.lab-source pre code')?.textContent");
 check('copyable disabled Split Razor passes native disabled attribute to both actions',
   disabledSplitSource?.includes('Text="Send disabled"') &&
   disabledSplitSource?.includes('DropdownPlacement="Placement.BottomEnd" disabled>') &&
   disabledSplitSource?.includes('Title="Schedule disabled" OnClick="ChooseSplitScheduleAsync"'),disabledSplitSource);
 // Fail closed if advanced Button cards touch in real desktop layout.
 const gridDesktop=await js("(()=>{const g=document.querySelector('.lab-advanced-actions'),c=[...g.children],r=c.map(e=>e.getBoundingClientRect()),s=getComputedStyle(g);return {count:c.length,cols:s.gridTemplateColumns,declaredGap:parseFloat(s.rowGap),rowGap:r[2].top-Math.max(r[0].bottom,r[1].bottom),colGap:r[1].left-r[0].right}})()");
 check('desktop advanced Button cards have clear grid row and column spacing',gridDesktop.count===4&&gridDesktop.declaredGap>=10&&gridDesktop.rowGap>=10&&gridDesktop.colGap>=10,gridDesktop);
 await js("(()=>{for(const [id,v] of [['lab-direction','rtl'],['lab-viewport','narrow']]){const e=document.getElementById(id);e.value=v;e.dispatchEvent(new Event('change',{bubbles:true}))}})()");
 await poll(()=>js("document.querySelector('.lab-canvas')?.dir==='rtl'&&document.querySelector('.lab-canvas')?.classList.contains('narrow')"),12000);
 const gridMobile=await js("(()=>{const g=document.querySelector('.lab-advanced-actions'),c=[...g.children],r=c.map(e=>e.getBoundingClientRect()),outer=g.getBoundingClientRect(),s=getComputedStyle(g);return {count:c.length,declaredGap:parseFloat(s.rowGap),gaps:r.slice(1).map((x,i)=>x.top-r[i].bottom),within:r.every(x=>x.left>=outer.left-1&&x.right<=outer.right+1),width:outer.width}})()");
 check('RTL narrow preview advanced Button cards retain visible vertical spacing',gridMobile.count===4&&gridMobile.declaredGap>=10&&gridMobile.gaps.every(x=>x>=10)&&gridMobile.within&&gridMobile.width<=320,gridMobile);
 const orientationNarrow=await js("(()=>{const g=document.querySelector('.lab-orientation-examples'),cards=[...g.children],r=cards.map(e=>e.getBoundingClientRect()),outer=g.getBoundingClientRect(),s=getComputedStyle(g);return {count:cards.length,cols:s.gridTemplateColumns,gap:parseFloat(s.rowGap),vertical:r[1].top-r[0].bottom,inside:r.every(x=>x.left>=outer.left-1&&x.right<=outer.right+1),preview:document.querySelector('.lab-canvas')?.getBoundingClientRect().width}})()");
 check('RTL 320px preview Orientation and Rotated cards stack without overlap',
  orientationNarrow.count===2&&orientationNarrow.cols.trim().split(/\s+/).length===1&&orientationNarrow.gap>=10&&orientationNarrow.vertical>=10&&orientationNarrow.inside&&orientationNarrow.preview<=320,orientationNarrow);
 const englishRTL=await js("(()=>{const p=[...document.querySelectorAll('.lab-advanced-actions .lab-advanced-group > :is(.lab-advanced-label,.lab-menu-status,.lab-split-status,.lab-split-disabled-help)')];return p.map(e=>{const s=getComputedStyle(e),r=e.getBoundingClientRect(),a=e.parentElement.getBoundingClientRect();return {dir:s.direction,align:s.textAlign,lang:e.lang,margin:s.marginTop,inside:r.left>=a.left-1&&r.right<=a.right+1}})})()");
 check('RTL advanced specimen English captions retain LTR punctuation and right alignment',englishRTL.length===7&&englishRTL.every(x=>x.dir==='ltr'&&x.lang==='en'&&['end','right'].includes(x.align)&&x.margin==='0px'&&x.inside),englishRTL);
 // Compact density is a true canvas-wide layout variant, not only a
 // reduced gap between the two basic example buttons. Native computed
 // geometry protects the 8px minimum border separation in 320px RTL.
 await js("(()=>{const e=document.getElementById('lab-density');e.value='compact';e.dispatchEvent(new Event('change',{bubbles:true}))})()");
 await poll(()=>js("document.querySelector('.lab-canvas')?.classList.contains('compact')"),12000);
 const compactCards=await js("(()=>{const selectors=['.lab-advanced-actions','.lab-orientation-examples'],rows=selectors.map(sel=>{const g=document.querySelector(sel),c=[...g.children],r=c.map(x=>x.getBoundingClientRect()),style=getComputedStyle(g),card=getComputedStyle(c[0]);return {gap:parseFloat(style.rowGap),vertical:r.slice(1).map((x,i)=>x.top-r[i].bottom),padding:parseFloat(card.paddingTop),contained:r.every(x=>x.left>=g.getBoundingClientRect().left-1&&x.right<=g.getBoundingClientRect().right+1)}});return rows})()");
 check('RTL 320px compact density reduces advanced and Orientation card spacing without touching',
   compactCards.length===2&&compactCards.every(x=>x.gap>=7.5&&x.gap<gridMobile.declaredGap&&x.vertical.every(n=>n>=7.5)&&x.padding<=10.1&&x.contained),compactCards);
 await js("(()=>{const e=document.getElementById('lab-density');e.value='normal';e.dispatchEvent(new Event('change',{bubbles:true}))})()");
 await poll(()=>js("!document.querySelector('.lab-canvas')?.classList.contains('compact')"),12000);
 const restoredGaps=await js("(()=>['.lab-advanced-actions','.lab-orientation-examples'].map(sel=>parseFloat(getComputedStyle(document.querySelector(sel)).rowGap)))()");
 check('returning to default density restores full 12px advanced and Orientation gutters',
   restoredGaps.length===2&&restoredGaps.every(x=>x>=11.5&&x<=12.5),restoredGaps);
 await js("(()=>{for(const [id,v] of [['lab-direction','ltr'],['lab-viewport','wide']]){const e=document.getElementById(id);e.value=v;e.dispatchEvent(new Event('change',{bubbles:true}))}})()");
 await poll(()=>js("document.querySelector('.lab-canvas')?.dir==='ltr'&&!document.querySelector('.lab-canvas')?.classList.contains('narrow')"),12000); const englishLTR=await js("([...document.querySelectorAll('.lab-advanced-actions .lab-advanced-group > :is(.lab-advanced-label,.lab-menu-status,.lab-split-status,.lab-split-disabled-help)')].map(e=>({dir:getComputedStyle(e).direction,align:getComputedStyle(e).textAlign})))");
 check('LTR advanced specimen captions keep natural left text alignment',englishLTR.length===7&&englishLTR.every(x=>x.dir==='ltr'&&['start','left'].includes(x.align)),englishLTR); // Complete representative display of existing Button 20/20 [Parameter]
 // names: Icon, TextClass, Orientation, Rotated. NO final Fluent2 parity.
 const vertical=await js("(()=>{const b=document.querySelector('#lab-button-vertical'),s=b&&getComputedStyle(b),l=b?.querySelector('.lab-custom-button-text'),ls=l&&getComputedStyle(l),i=b?.querySelector('.bui-icon.icon');return {tag:b?.tagName,vertical:b?.classList.contains('vertical'),layout:s?.flexDirection,icon:!!i,iconClass:i?.className,labelClass:!!l,labelWeight:ls?.fontWeight,bounds:b?{button:b.getBoundingClientRect().width,container:b.parentElement.getBoundingClientRect().width}:null};})()");
 check('actual Button Icon TextClass and Vertical API render with native flex layout',
   vertical.tag==='BUTTON'&&vertical.vertical&&vertical.layout==='column'&&vertical.icon&&
   vertical.labelClass&&Number(vertical.labelWeight)>=700&&vertical.bounds.button<=vertical.bounds.container+2,
   vertical);
 const rotated=await js("(()=>{const b=document.querySelector('#lab-button-rotated'),s=b&&getComputedStyle(b),i=b?.querySelector('.bui-icon.icon'),r=b?.getBoundingClientRect(),p=b?.parentElement?.getBoundingClientRect();return {tag:b?.tagName,rotated:b?.classList.contains('rotated'),writing:s?.writingMode,icon:!!i,width:r?.width,parentWidth:p?.width}})()");
 check('existing Button Rotated API produces actual sideways writing mode and Icon',
   rotated.tag==='BUTTON'&&rotated.rotated&&rotated.writing?.startsWith('sideways-')&&
   rotated.icon&&rotated.width>0&&rotated.width<=rotated.parentWidth+2,rotated);
 await js("document.querySelector('#lab-button-vertical')?.focus()");
 await send('Input.dispatchKeyEvent',{type:'keyDown',key:'Tab',code:'Tab',windowsVirtualKeyCode:9,nativeVirtualKeyCode:9});
 await send('Input.dispatchKeyEvent',{type:'keyUp',key:'Tab',code:'Tab',windowsVirtualKeyCode:9,nativeVirtualKeyCode:9});
 const rotatedKeyboard=await js("(()=>{const b=document.querySelector('#lab-button-rotated');return {focused:document.activeElement===b,keyboard:b?.matches(':focus-visible'),disabled:b?.disabled}})()");
 check('native Tab traverses Vertical to Rotated Bluent Button with visible focus',
   rotatedKeyboard.focused&&rotatedKeyboard.keyboard&&!rotatedKeyboard.disabled,rotatedKeyboard);
 const orientationSource=await js("document.querySelector('.lab-source pre code')?.textContent");
 check('copyable current Button source includes Icon TextClass Orientation Rotated',
   orientationSource?.includes('Icon=\"@FluentIcons.Settings\"')&&
   orientationSource?.includes('TextClass=\"lab-custom-button-text\"')&&
   orientationSource?.includes('Orientation=\"Orientation.Vertical\"')&&
   orientationSource?.includes('Icon=\"@FluentIcons.Search\"')&&
   orientationSource?.includes('Rotated=\"true\"'),orientationSource);
 await js("(()=>{const el=document.querySelector('#lab-search');const setter=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set;setter.call(el,'Icon');el.dispatchEvent(new Event('input',{bubbles:true}));})()");
 const filtered=await poll(()=>js("document.querySelectorAll('button.lab-family').length===1 && document.querySelector('button.lab-family')?.textContent.includes('Icon')"));
 check('live Blazor search filters to matching Icon family',filtered);
 await js("document.querySelector('button.lab-family')?.click()");
 const switched=await poll(()=>js("document.querySelector('.lab-stage-heading h2')?.textContent.includes('Icon') && document.querySelectorAll('.lab-canvas .bui-icon').length>=3"));
 check('catalog selection renders real Bluent Icon specimens',switched);
 // The embedded 320px preview can be narrow even inside a desktop
 // browser; public Icon/Label/Badge API controls should fit this
 // canvas rather than waiting for a window-level @media breakpoint.
 await js("(()=>{for(const [id,v] of [['lab-direction','rtl'],['lab-viewport','narrow']]){const el=document.getElementById(id);el.value=v;el.dispatchEvent(new Event('change',{bubbles:true}))}})()");
 await poll(()=>js("document.querySelector('.lab-canvas')?.dir==='rtl'&&document.querySelector('.lab-canvas')?.classList.contains('narrow')"),12000);
 const narrowApi=await js("(()=>{const g=document.querySelector('.lab-api-controls'),children=[...g.children],r=children.map(e=>e.getBoundingClientRect()),outer=g.getBoundingClientRect(),s=getComputedStyle(g);return {count:children.length,cols:s.gridTemplateColumns,gap:parseFloat(s.rowGap),vGap:r[1].top-r[0].bottom,inside:r.every(x=>x.left>=outer.left-1&&x.right<=outer.right+1),canvas:document.querySelector('.lab-canvas')?.getBoundingClientRect().width}})()");
 check('RTL 320px Icon API controls are one full-width column with visible gap',
  narrowApi.count===2&&narrowApi.cols.trim().split(/\s+/).length===1&&narrowApi.gap>=10&&narrowApi.vGap>=10&&narrowApi.inside&&narrowApi.canvas<=320,narrowApi);
 await js("(()=>{const e=document.getElementById('lab-density');e.value='compact';e.dispatchEvent(new Event('change',{bubbles:true}))})()");
 await poll(()=>js("document.querySelector('.lab-canvas')?.classList.contains('compact')"),12000);
 const compactApi=await js("(()=>{const g=document.querySelector('.lab-api-controls'),r=[...g.children].map(x=>x.getBoundingClientRect()),gap=parseFloat(getComputedStyle(g).rowGap),padding=parseFloat(getComputedStyle(g.parentElement).paddingTop);return {gap,padding,vertical:r[1].top-r[0].bottom}})()");
 check('compact RTL 320px Icon API controls keep an 8px gutter with reduced padding',
   compactApi.gap>=7.5&&compactApi.gap<narrowApi.gap&&compactApi.vertical>=7.5&&compactApi.padding<=10.1,compactApi);
 await js("(()=>{const e=document.getElementById('lab-density');e.value='normal';e.dispatchEvent(new Event('change',{bubbles:true}))})()");
 await poll(()=>js("!document.querySelector('.lab-canvas')?.classList.contains('compact')"),12000);
 await js("(()=>{for(const [id,v] of [['lab-direction','ltr'],['lab-viewport','wide']]){const el=document.getElementById(id);el.value=v;el.dispatchEvent(new Event('change',{bubbles:true}))}})()");
 await poll(()=>js("document.querySelector('.lab-canvas')?.dir==='ltr'&&!document.querySelector('.lab-canvas')?.classList.contains('narrow')"),12000);
 // The real Icon class switches actual public Value and Variant enums,
 // not a static screenshot or merely changed combobox selection.
 const iconBase=await js("(()=>{const el=document.querySelector('.lab-selected-icon');return {exists:!!el,html:el?.outerHTML,legend:document.querySelector('.lab-icon-selection')?.textContent?.trim(),variant:document.getElementById('lab-icon-variant')?.value}})()");
 check('native Icon Regular default renders a real library source element',
   iconBase.exists&&iconBase.legend==='Selected: Settings / Regular'&&iconBase.variant==='Regular'&&iconBase.html?.includes('bui-icon'),iconBase);
 await js("(()=>{const x=document.getElementById('lab-icon-value');x.value='Search';x.dispatchEvent(new Event('change',{bubbles:true}))})()");
 const searchIcon=await poll(()=>js("(()=>{const el=document.querySelector('.lab-selected-icon');const text=document.querySelector('.lab-icon-selection')?.textContent?.trim();return text==='Selected: Search / Regular'&&!!el?.outerHTML&&el.outerHTML!=="+JSON.stringify(iconBase.html)+"})()"),12000);
 check('public Icon Value dynamically swaps actual CSS or SVG source',searchIcon);
 const regularSearch=await js("document.querySelector('.lab-selected-icon')?.outerHTML");
 await js("(()=>{const x=document.getElementById('lab-icon-variant');x.value='Filled';x.dispatchEvent(new Event('change',{bubbles:true}))})()");
 const filledIcon=await poll(()=>js("(()=>{const el=document.querySelector('.lab-selected-icon');const text=document.querySelector('.lab-icon-selection')?.textContent?.trim();return text==='Selected: Search / Filled'&&!!el?.outerHTML&&el.outerHTML!=="+JSON.stringify(regularSearch)+"})()"),12000);
 check('public Icon Variant Filled changes actual source class or vector path',filledIcon);
 const iconSource=await js("document.querySelector('.lab-source pre code')?.textContent");
 check('Icon copyable Razor tracks current source-owned Value and Variant',
   iconSource?.includes('FluentIcons.Search')&&iconSource?.includes('IconVariant.Filled'),iconSource);
 // Color below is a developer-controlled FromSvg PROTOTYPE, not
 // public IconVariant.Color. Full Color API belongs to Backlog #429.
 const colorSvg=await js("(()=>{const e=document.querySelector('.lab-color-preview-icon svg'),r=document.querySelector('.lab-color-research');const ids=[...(e?.querySelectorAll('linearGradient[id]')||[])].map(n=>n.id);return {svg:!!e,ids,paths:e?.querySelectorAll('path').length,previewLabel:r?.textContent?.includes('public IconVariant.Color is proposed in #429, not implemented'),nativeHcmFallback:!!document.querySelector('.lab-color-preview-monochrome')};})()");
 check('genuine MIT Fluent Color SVG renders four scoped gradients; demo explicitly labels API unavailable',
   colorSvg.svg&&colorSvg.paths===4&&colorSvg.ids.length===4&&new Set(colorSvg.ids).size===4&&
   colorSvg.ids.every(id=>id.startsWith('ic_fluent_apps_20_color__'))&&colorSvg.previewLabel&&colorSvg.nativeHcmFallback,colorSvg);
 // #421/#429 research-only Color SVG has no semantic action. Both visible
 // Color art AND fallback Filled must be decorative to screen-reader users;
 // the neighboring human-readable label must remain present.
 const decorative=await js("(()=>{const c=document.querySelector('.lab-color-preview-icon'),f=document.querySelector('.lab-color-preview-monochrome'),r=document.querySelector('.lab-color-research');return {colorHidden:c?.getAttribute('aria-hidden'),fallbackHidden:f?.getAttribute('aria-hidden'),colorTab:c?.tabIndex,fallbackTab:f?.tabIndex,label:r?.querySelector('strong')?.textContent?.trim()}})()");
 check('official Color SVG and Filled fallback are decorative aria-hidden and never native tab stops',
   decorative.colorHidden==='true'&&decorative.fallbackHidden==='true'&&
   decorative.colorTab===-1&&decorative.fallbackTab===-1&&
   decorative.label==='Apps 20 · Color SVG preview',decorative);
 const axDoc=await send('DOM.getDocument',{depth:1});
 const iconNode=await send('DOM.querySelector',{nodeId:axDoc.root.nodeId,selector:'.lab-color-preview-icon'});
 const iconTree=await send('Accessibility.getPartialAXTree',{nodeId:iconNode.nodeId,fetchRelatives:false});
 check('actual Chromium accessibility tree ignores the visible decorative Color SVG',
   !!iconNode.nodeId&&iconTree.nodes?.[0]?.ignored===true,
   {nodeId:iconNode.nodeId,ax:iconTree.nodes?.slice(0,2).map(x=>({role:x.role?.value,ignored:x.ignored,reason:x.ignoredReasons}))});
 await js("document.querySelector('#lab-icon-variant')?.focus()");
 await send('Input.dispatchKeyEvent',{type:'keyDown',key:'Tab',code:'Tab',windowsVirtualKeyCode:9,nativeVirtualKeyCode:9});
 await send('Input.dispatchKeyEvent',{type:'keyUp',key:'Tab',code:'Tab',windowsVirtualKeyCode:9,nativeVirtualKeyCode:9});
 const iconKeyboard=await js("(()=>{const active=document.activeElement;return {id:active?.id,insideDecorative:!!active?.closest('.lab-color-icons'),leftSelect:active?.id!=='lab-icon-variant',visible:active?.matches(':focus-visible')}})()");
 check('native keyboard Tab bypasses both decorative Icon variants',
   iconKeyboard.leftSelect&&!iconKeyboard.insideDecorative&&iconKeyboard.visible,iconKeyboard);
 const regularPreview=await js("(()=>({colored:getComputedStyle(document.querySelector('.lab-color-preview-icon')).display,fallback:getComputedStyle(document.querySelector('.lab-color-preview-monochrome')).display}))()");
 check('default OS mode displays true Color SVG and hides monochrome fallback',
   regularPreview.colored!=='none'&&regularPreview.fallback==='none',regularPreview);
 await send('Emulation.setEmulatedMedia',{features:[{name:'forced-colors',value:'active'}]});
 const hcm=await poll(()=>js("(()=>({forced:matchMedia('(forced-colors: active)').matches,colored:getComputedStyle(document.querySelector('.lab-color-preview-icon')).display,fallback:getComputedStyle(document.querySelector('.lab-color-preview-monochrome')).display}))()"),5000);
 check('Chromium emulated forced-colors media hides gradients and shows Filled source',
   hcm.forced&&hcm.colored==='none'&&hcm.fallback!=='none',hcm);
 const fallbackA11y=await js("(()=>{const e=document.querySelector('.lab-color-preview-monochrome'),c=document.querySelector('.lab-color-preview-icon'),r=document.querySelector('.lab-color-research');return {forced:matchMedia('(forced-colors: active)').matches,fallbackHidden:e?.getAttribute('aria-hidden'),colorHidden:c?.getAttribute('aria-hidden'),fallbackTab:e?.tabIndex,colorTab:c?.tabIndex,labelVisible:!!r?.querySelector('strong')?.getClientRects()?.length}})()");
 check('visible Filled high-contrast fallback remains decorative with readable adjacent label',
   fallbackA11y.forced&&fallbackA11y.fallbackHidden==='true'&&
   fallbackA11y.colorHidden==='true'&&fallbackA11y.fallbackTab===-1&&
   fallbackA11y.colorTab===-1&&fallbackA11y.labelVisible,fallbackA11y);

 await send('Emulation.setEmulatedMedia',{features:[{name:'forced-colors',value:'none'}]});
 const restored=await poll(()=>js("(()=>!matchMedia('(forced-colors: active)').matches&&getComputedStyle(document.querySelector('.lab-color-preview-icon')).display!=='none'&&getComputedStyle(document.querySelector('.lab-color-preview-monochrome')).display==='none')()"),5000);
 check('leaving forced-colors restores exact original Color and hides Filled fallback',restored);
 // Exercise BOTH source-only pilot families before granting runtime evidence.
 for(const family of ['Label','Link']){
  await js("(()=>{const x=document.querySelector('#lab-search');Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(x,"+JSON.stringify(family)+");x.dispatchEvent(new Event('input',{bubbles:true}));})()");
  await poll(()=>js("document.querySelectorAll('button.lab-family').length===1&&document.querySelector('button.lab-family')?.textContent.includes("+JSON.stringify(family)+")"));
  await js("document.querySelector('button.lab-family')?.click()");
  const selected=await poll(()=>js("document.querySelector('.lab-stage-heading h2')?.textContent.startsWith("+JSON.stringify(family)+")"));
  check('real '+family+' catalog family selected through interactive Blazor search',selected);
  const markup=await js("(()=>{const canvas=document.querySelector('.lab-canvas');if("+JSON.stringify(family)+"==='Label'){const x=canvas?.querySelector('label');return {tag:x?.tagName?.toLowerCase(),text:x?.textContent?.trim(),className:x?.className};}const a=canvas?.querySelector('a.bui-link');return {tag:a?.tagName?.toLowerCase(),text:a?.textContent?.trim(),href:a?.getAttribute('href')};})()");
  check('actual Bluent '+family+' specimen emits native accessible markup',
   family==='Label'
    ? markup.tag==='label'&&markup.text==='Customer name'
    : markup.tag==='a'&&markup.text==='Read documentation'&&markup.href==='#lab-link-navigation-target',
   markup);
  if(family==='Label'){
   const labelBase=await js("(()=>{const x=document.querySelector('.lab-form-example label'),input=document.getElementById('LabEmail');return {tag:x?.tagName,forId:x?.getAttribute('for'),text:x?.textContent?.trim(),required:x?.querySelector('.required')?.textContent?.trim(),input:input?.tagName,mode:document.getElementById('lab-label-required')?.value}})()");
   check('Label ForExpression binds native input and detects DataAnnotations Required',
     labelBase.tag==='LABEL'&&labelBase.forId==='LabEmail'&&labelBase.text==='Contact email!'&&labelBase.required==='!'&&labelBase.input==='INPUT'&&labelBase.mode==='Auto',labelBase);
   const labelHit=await js("(()=>{const e=document.querySelector('.lab-form-example label');e.scrollIntoView({block:'center',behavior:'instant'});const b=e.getBoundingClientRect(),x=b.left+b.width/2,y=b.top+b.height/2;return {x,y,hit:document.elementFromPoint(x,y)?.closest('label')===e}})()");
   check('native Label hit-test reaches the actual associated label',labelHit.hit,labelHit);
   if(!labelHit.hit)throw Error('Label pointer target not visible');
   await send('Input.dispatchMouseEvent',{type:'mousePressed',x:labelHit.x,y:labelHit.y,button:'left',clickCount:1});
   await send('Input.dispatchMouseEvent',{type:'mouseReleased',x:labelHit.x,y:labelHit.y,button:'left',clickCount:1});
   const focused=await poll(()=>js("document.activeElement===document.getElementById('LabEmail')"),9000);
   check('native pointer activation of Label focuses its exact form input',focused);
   await js("(()=>{const a=document.getElementById('lab-label-size'),b=document.getElementById('lab-label-required');a.value='Large';a.dispatchEvent(new Event('change',{bubbles:true}));b.value='NotRequired';b.dispatchEvent(new Event('change',{bubbles:true}))})()");
   const optional=await poll(()=>js("(()=>{const l=document.querySelector('.lab-form-example label');return l?.classList.contains('large')&&!l.querySelector('.required')&&document.getElementById('lab-label-required')?.value==='NotRequired'})()"),12000);
   check('Label public Size and NotRequired update actual CSS + no symbol',optional);
   await js("(()=>{const x=document.getElementById('lab-label-required');x.value='Required';x.dispatchEvent(new Event('change',{bubbles:true}))})()");
   const required=await poll(()=>js("document.querySelector('.lab-form-example label')?.querySelector('.required')?.textContent?.trim()==='!'"),12000);
   check('explicit Label Required restores configured symbol',required);
   const labelSource=await js("document.querySelector('.lab-source pre code')?.textContent");
   check('Label copyable Razor includes actual ForExpression Size Required and model annotation',
     labelSource?.includes('ForExpression="() => LabEmail"')&&labelSource?.includes('LabelSize.Large')&&
     labelSource?.includes('LabelRequiredState.Required')&&labelSource?.includes('System.ComponentModel.DataAnnotations.Required'),labelSource);
   const helpTrigger=await js("(()=>{const b=document.querySelector('.lab-form-help .bui-label-with-info button.bui-button');b?.focus();return {nativeButton:b?.tagName==='BUTTON',focused:document.activeElement===b}})()");
   check('Label public Info renders a focusable native Popover trigger',
     helpTrigger.nativeButton&&helpTrigger.focused,helpTrigger);
   await send('Input.dispatchKeyEvent',{type:'keyDown',key:'Enter',code:'Enter',text:'\r',unmodifiedText:'\r',windowsVirtualKeyCode:13,nativeVirtualKeyCode:13});
   await send('Input.dispatchKeyEvent',{type:'keyUp',key:'Enter',code:'Enter',windowsVirtualKeyCode:13,nativeVirtualKeyCode:13});
   const infoOpened=await poll(()=>js("!![...document.querySelectorAll('.bui-popover-surface.show:not(.hidden)')].find(e=>e.textContent?.includes('Use a work email for contact.'))"),14000);
   check('native keyboard Enter opens actual Label Info Popover content',infoOpened);
   const helpSource=await js("document.querySelector('.lab-source pre code')?.textContent");
   check('Label copyable Razor includes nested Info content',
     helpSource?.includes('<Info>Use a work email for contact.</Info>'),helpSource);
   await send('Input.dispatchKeyEvent',{type:'keyDown',key:'Escape',code:'Escape',windowsVirtualKeyCode:27});
   await send('Input.dispatchKeyEvent',{type:'keyUp',key:'Escape',code:'Escape',windowsVirtualKeyCode:27});
  } else if(family==='Link'){
   const defaults=await js("(()=>({appearance:document.getElementById('lab-link-appearance')?.value,mode:document.getElementById('lab-link-mode')?.value,text:document.getElementById('lab-link-text')?.value}))()");
   check('Link explorer starts with navigation anchor and source-backed defaults',
     defaults.appearance==='Default'&&defaults.mode==='navigation'&&defaults.text==='Read documentation',defaults);
   await js("(()=>{for(const [id,value] of [['lab-link-appearance','Subtle'],['lab-link-text','Review plan']]){const e=document.getElementById(id);e.value=value;e.dispatchEvent(new Event('change',{bubbles:true}));}})()");
   const changed=await poll(()=>js("(()=>{const a=document.querySelector('.lab-canvas a.bui-link');return a?.textContent?.trim()==='Review plan'&&a.classList.contains('subtle')&&a.getAttribute('href')==='#lab-link-navigation-target'})()"),12000);
   check('Link real appearance and text public parameters update native anchor',changed);
   const navSource=await js("document.querySelector('.lab-source pre code')?.textContent");
   check('Link navigation Razor sample reflects live Appearance/Text/Href',
     navSource?.includes('Text=\"Review plan\"')&&navSource?.includes('LinkAppearance.Subtle')&&navSource?.includes('Href=\"#lab-link-navigation-target\"'),navSource);
   await js("(()=>{const e=document.getElementById('lab-link-mode');e.value='action';e.dispatchEvent(new Event('change',{bubbles:true}));})()");
   const button=await poll(()=>js("(()=>{const b=document.querySelector('.lab-canvas button.bui-link');return b?.tagName==='BUTTON'&&b.getAttribute('type')==='button'&&!b.hasAttribute('href')&&b.textContent?.trim()==='Review plan'})()"),12000);
   check('Link without Href emits semantic type=button instead of fake navigation',button);
   const actionFocus=await js("(()=>{const b=document.querySelector('.lab-canvas button.bui-link');b?.focus();return document.activeElement===b})()");
   check('Link action native button can receive keyboard focus',actionFocus);
   await send('Input.dispatchKeyEvent',{type:'keyDown',key:'Enter',code:'Enter',text:'\r',unmodifiedText:'\r',windowsVirtualKeyCode:13,nativeVirtualKeyCode:13});
   await send('Input.dispatchKeyEvent',{type:'keyUp',key:'Enter',code:'Enter',windowsVirtualKeyCode:13,nativeVirtualKeyCode:13});
   const callback=await poll(()=>js("document.querySelector('.lab-link-status')?.textContent?.includes('Action callbacks: 1')"),12000);
   check('native Enter triggers exactly one live Link OnClick Blazor callback',callback);
   const actionSource=await js("document.querySelector('.lab-source pre code')?.textContent");
   check('Link action copyable Razor includes real OnClick and handler body, without navigation Href',
     actionSource?.includes('OnClick=\"LinkClickedAsync\"')&&actionSource?.includes('private Task LinkClickedAsync()')&&!actionSource?.includes('Href='),actionSource);
    await js("(()=>{const e=document.getElementById('lab-link-mode');e.value='navigation';e.dispatchEvent(new Event('change',{bubbles:true}));})()");
    await poll(()=>js("!!document.querySelector('a[data-testid=lab-link-navigation]')"),12000);
    const navPoint=await js("(()=>{const a=document.querySelector('a[data-testid=lab-link-navigation]');a?.scrollIntoView({block:'center',behavior:'instant'});const r=a.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;return {x,y,hit:document.elementFromPoint(x,y)?.closest('a[data-testid=lab-link-navigation]')===a}})()");
    check('CDP pointer targets the real Link navigation anchor',navPoint.hit,navPoint);
    await send('Input.dispatchMouseEvent',{type:'mouseMoved',x:navPoint.x,y:navPoint.y});
    const subtleHover=await js("(()=>{const a=document.querySelector('a[data-testid=lab-link-navigation]');return a?.matches(':hover')&&getComputedStyle(a).textDecorationLine.includes('underline')})()");
    check('Subtle Link hover state restores the underline',subtleHover);
    await send('Input.dispatchMouseEvent',{type:'mousePressed',button:'left',x:navPoint.x,y:navPoint.y,clickCount:1});
    const subtleActive=await js("(()=>{const a=document.querySelector('a[data-testid=lab-link-navigation]');return a?.matches(':active')&&getComputedStyle(a).textDecorationLine.includes('underline')})()");
    check('Subtle Link active state retains the underline',subtleActive);
    await send('Input.dispatchMouseEvent',{type:'mouseReleased',button:'left',x:navPoint.x,y:navPoint.y,clickCount:1});
    const nativeNavigation=await poll(()=>js("document.querySelector('iframe[name=lab-link-navigation-frame]')?.contentWindow?.location.hash==='#lab-link-navigation-target'"),5000);
    check('Pointer activation preserves native hash navigation',nativeNavigation);
    const nativeTarget=await js("document.querySelector('a[data-testid=lab-link-navigation]')?.getAttribute('target')");
    check('Link passes native target through to the named iframe',nativeTarget==='lab-link-navigation-frame',nativeTarget);
    await wait(250);
    const navigationCallbackEvidence=await js("document.querySelector('.lab-link-navigation-status')?.textContent?.trim()||'missing navigation status'");
    const navigationCallback=navigationCallbackEvidence.includes('Navigation callbacks: 1');
    check('Native anchor activation invokes additive OnClick exactly once',navigationCallback,navigationCallbackEvidence);

    await js("(()=>{const e=document.getElementById('lab-link-mode');e.value='navigation';e.dispatchEvent(new Event('change',{bubbles:true}));})()");
    await poll(()=>js("!!document.querySelector('a[data-testid=lab-link-navigation]')"),12000);
    const disabledState=await js("(()=>{const a=document.querySelector('a[data-testid=lab-link-disabled-navigation]'),b=document.querySelector('button[data-testid=lab-link-disabled-action]');return {nav:{tag:a?.tagName,href:a?.getAttribute('href'),role:a?.getAttribute('role'),aria:a?.getAttribute('aria-disabled'),tabindex:a?.getAttribute('tabindex'),disabled:a?.hasAttribute('disabled'),text:a?.textContent?.trim()},action:{tag:b?.tagName,type:b?.getAttribute('type'),href:b?.getAttribute('href'),disabled:b?.disabled,disabledAttribute:b?.hasAttribute('disabled'),text:b?.textContent?.trim()}}})()");
    check('Disabled navigation is a named, focusable link with no destination',disabledState.nav.tag==='A'&&disabledState.nav.href===null&&disabledState.nav.role==='link'&&disabledState.nav.aria==='true'&&disabledState.nav.tabindex==='0'&&!disabledState.nav.disabled&&disabledState.nav.text==='Archived destination',disabledState.nav);
    check('Disabled action is a native disabled button',disabledState.action.tag==='BUTTON'&&disabledState.action.type==='button'&&disabledState.action.href===null&&disabledState.action.disabled&&disabledState.action.disabledAttribute&&disabledState.action.text==='Unavailable action',disabledState.action);

    await send('DOM.enable');await send('Accessibility.enable');
    const doc=await send('DOM.getDocument',{depth:-1,pierce:true});
    const disabledNode=await send('DOM.querySelector',{nodeId:doc.root.nodeId,selector:'a[data-testid="lab-link-disabled-navigation"]'});
    const disabledAx=await send('Accessibility.getPartialAXTree',{nodeId:disabledNode.nodeId,fetchRelatives:false});
    const disabledAxNode=disabledAx.nodes?.find(n=>n.role?.value==='link')||disabledAx.nodes?.[0];
    const disabledAxName=disabledAxNode?.name?.value||'';
    check('Disabled navigation exposes AX role=link and accessible name from Text',disabledAxNode?.role?.value==='link'&&disabledAxName==='Archived destination',{role:disabledAxNode?.role?.value,name:disabledAxName});

    await js("document.querySelector('a[data-testid=lab-link-navigation]')?.focus()");
    await send('Input.dispatchKeyEvent',{type:'keyDown',key:'Tab',code:'Tab',windowsVirtualKeyCode:9,nativeVirtualKeyCode:9});
    await send('Input.dispatchKeyEvent',{type:'keyUp',key:'Tab',code:'Tab',windowsVirtualKeyCode:9,nativeVirtualKeyCode:9});
    const disabledTab=await poll(()=>js("document.activeElement?.getAttribute('data-testid')==='lab-link-disabled-navigation'"),8000);
    check('Tab order reaches disabled navigation for discoverability',disabledTab);
    const focusRing=await js("(()=>{const a=document.querySelector('a[data-testid=lab-link-disabled-navigation]'),s=getComputedStyle(a);return {visible:a?.matches(':focus-visible'),outline:s.outlineStyle,width:s.outlineWidth}})()");
    check('Disabled navigation keeps a visible keyboard focus ring',focusRing.visible&&focusRing.outline==='solid'&&parseFloat(focusRing.width)>=2,focusRing);

    const pressKey=async(key,code,text,vk)=>{
      await send('Input.dispatchKeyEvent',{type:'keyDown',key,code,text,unmodifiedText:text,windowsVirtualKeyCode:vk,nativeVirtualKeyCode:vk});
      await send('Input.dispatchKeyEvent',{type:'keyUp',key,code,windowsVirtualKeyCode:vk,nativeVirtualKeyCode:vk});
    };
    await pressKey('Enter','Enter','\\r',13);
    await pressKey(' ','Space',' ',32);
    const disabledNavPoint=await js("(()=>{const a=document.querySelector('a[data-testid=lab-link-disabled-navigation]');a?.scrollIntoView({block:'center',behavior:'instant'});const r=a.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;return {x,y,hit:document.elementFromPoint(x,y)?.closest('a[data-testid=lab-link-disabled-navigation]')===a}})()");
    check('CDP pointer targets the disabled navigation specimen',disabledNavPoint.hit,disabledNavPoint);
    await send('Input.dispatchMouseEvent',{type:'mousePressed',button:'left',x:disabledNavPoint.x,y:disabledNavPoint.y,clickCount:1});
    await send('Input.dispatchMouseEvent',{type:'mouseReleased',button:'left',x:disabledNavPoint.x,y:disabledNavPoint.y,clickCount:1});
    const disabledNavSuppressed=await js("document.querySelector('[data-testid=lab-link-disabled-callbacks]')?.textContent?.includes('Disabled callback attempts: 0')");
    check('Disabled navigation suppresses pointer, Enter and Space callbacks',disabledNavSuppressed);

    await send('Input.dispatchKeyEvent',{type:'keyDown',key:'Tab',code:'Tab',windowsVirtualKeyCode:9,nativeVirtualKeyCode:9});
    await send('Input.dispatchKeyEvent',{type:'keyUp',key:'Tab',code:'Tab',windowsVirtualKeyCode:9,nativeVirtualKeyCode:9});
    const tabSkipsDisabledAction=await js("document.activeElement?.getAttribute('data-testid')==='lab-link-rtl'");
    check('Tab skips the native disabled action and reaches the following RTL Link',tabSkipsDisabledAction);
    const disabledActionPoint=await js("(()=>{const b=document.querySelector('button[data-testid=lab-link-disabled-action]');b?.scrollIntoView({block:'center',behavior:'instant'});const r=b.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;return {x,y,hit:document.elementFromPoint(x,y)?.closest('button[data-testid=lab-link-disabled-action]')===b}})()");
    check('CDP pointer targets the disabled native action specimen',disabledActionPoint.hit,disabledActionPoint);
    await send('Input.dispatchMouseEvent',{type:'mousePressed',button:'left',x:disabledActionPoint.x,y:disabledActionPoint.y,clickCount:1});
    await send('Input.dispatchMouseEvent',{type:'mouseReleased',button:'left',x:disabledActionPoint.x,y:disabledActionPoint.y,clickCount:1});
    const disabledAllSuppressed=await js("document.querySelector('[data-testid=lab-link-disabled-callbacks]')?.textContent?.includes('Disabled callback attempts: 0')");
    check('Disabled action suppresses pointer callback and remains outside Tab order',disabledAllSuppressed);

    const rtl=await js("(()=>{const a=document.querySelector('a[data-testid=lab-link-rtl]');return {text:a?.textContent?.trim(),direction:getComputedStyle(a).direction,host:a?.closest('[dir]')?.getAttribute('dir')}})()");
    check('Link inherits Persian RTL direction from host',rtl.text==='مشاهده مستندات'&&rtl.direction==='rtl'&&rtl.host==='rtl',rtl);
    await send('Emulation.setEmulatedMedia',{features:[{name:'forced-colors',value:'active'}]});
    await js("document.querySelector('a[data-testid=lab-link-disabled-navigation]')?.focus()");
    const forcedColors=await js("(()=>{const a=document.querySelector('a[data-testid=lab-link-disabled-navigation]'),s=getComputedStyle(a);return {active:matchMedia('(forced-colors: active)').matches,focused:a?.matches(':focus-visible'),outline:s.outlineStyle,width:s.outlineWidth}})()");
    check('Forced-colors mode keeps a visible focus outline',forcedColors.active&&forcedColors.focused&&forcedColors.outline==='solid'&&parseFloat(forcedColors.width)>=2,forcedColors);
    await send('Emulation.setEmulatedMedia',{features:[{name:'forced-colors',value:'none'}]});
    await js("(()=>{const a=document.getElementById('lab-link-appearance'),m=document.getElementById('lab-link-mode'),t=document.getElementById('lab-link-text');a.value='Default';a.dispatchEvent(new Event('change',{bubbles:true}));m.value='navigation';m.dispatchEvent(new Event('change',{bubbles:true}));t.value='Read documentation';t.dispatchEvent(new Event('change',{bubbles:true}));history.replaceState(null,'',location.pathname+location.search);window.scrollTo(0,0);})()");  }
 }
 // Sixth CURRENT-API family: actual Bluent TextField, not a future v3
 // component. The plain input must bind on native input; multiline and
 // disabled state must remain real HTML, not a screenshot.
 await js("(()=>{const x=document.getElementById('lab-search');Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(x,'TextField');x.dispatchEvent(new Event('input',{bubbles:true}))})()");
 await poll(()=>js("document.querySelectorAll('button.lab-family').length===1&&document.querySelector('button.lab-family')?.textContent.includes('TextField')"),12000);
 await js("document.querySelector('button.lab-family')?.click()");
 const textFamily=await poll(()=>js("document.querySelector('.lab-stage-heading h2')?.textContent.startsWith('TextField')&&!!document.querySelector('.lab-canvas .lab-textfield-grid input#lab-tf-input')"),12000).catch(async error=>{
  const state=await js("(()=>({heading:document.querySelector('.lab-stage-heading h2')?.textContent,selected:[...document.querySelectorAll('.lab-family.selected')].map(x=>x.textContent),grid:!!document.querySelector('.lab-textfield-grid'),inputs:[...document.querySelectorAll('.lab-textfield-grid input')].map(x=>({id:x.id,outer:x.outerHTML.slice(0,180)})),visibleErrors:[...document.querySelectorAll('#blazor-error-ui,.blazor-error-boundary')].map(x=>x.textContent.slice(0,450)),search:document.getElementById('lab-search')?.value}))()");
  throw Error("TextField selection/render diagnostic: "+JSON.stringify(state)+"; "+error);
 });
 check('sixth TextField family is a live current Bluent field in filtered catalog',!!textFamily);
 await poll(()=>js("document.activeElement?.id==='lab-tf-gain-focus'"),12000);
 const tfInitial=await js("(()=>{const grid=document.querySelector('.lab-textfield-grid'),input=document.getElementById('lab-tf-input'),area=document.getElementById('lab-tf-notes'),disabled=document.getElementById('lab-tf-disabled'),readonly=document.getElementById('lab-tf-readonly'),digits=document.getElementById('lab-tf-digits-only'),ascii=document.getElementById('lab-tf-ascii-digits'),persian=document.getElementById('lab-tf-persian-chars'),addons=document.getElementById('lab-tf-addons'),large=document.getElementById('lab-tf-large'),resizable=document.getElementById('lab-tf-resizable'),gainFocus=document.getElementById('lab-tf-gain-focus'),defaultChange=document.getElementById('lab-tf-default-change'),email=document.getElementById('Email'),emailLabel=document.querySelector('label[for=Email]'),emailRoot=email?.closest('.bui-text-field'),startOnly=document.getElementById('lab-tf-start-addon'),endOnly=document.getElementById('lab-tf-end-addon'),actionField=document.getElementById('lab-tf-addon-action'),actionButton=document.getElementById('lab-tf-addon-action-button');return {cards:grid?.children.length,input:input?.tagName,value:input?.value,area:area?.tagName,rows:area?.rows,noResize:area?.closest('.bui-text-field')?.classList.contains('no-resize'),disabled:disabled?.disabled,readonly:readonly?.readOnly,readonlyDisabled:readonly?.disabled,digits:digits?.value,ascii:ascii?.value,persian:persian?.value,small:addons?.closest('.bui-text-field')?.classList.contains('small'),startAddon:!!addons?.closest('.bui-text-field')?.querySelector('.start-addon'),endAddon:!!addons?.closest('.bui-text-field')?.querySelector('.end-addon'),large:large?.closest('.bui-text-field')?.classList.contains('large'),resizable:resizable?.tagName==='TEXTAREA'&&!resizable.closest('.bui-text-field')?.classList.contains('no-resize'),gainFocus:gainFocus?.type==='text'&&document.activeElement===gainFocus,defaultChange:defaultChange?.value,emailType:email?.type,emailAutocomplete:email?.autocomplete,emailInputMode:email?.getAttribute('inputmode'),emailName:email?.name,emailDescribedBy:email?.getAttribute('aria-describedby'),emailTestId:email?.getAttribute('data-testid'),emailLabelAssociated:!!email&&!!emailLabel&&email.labels?.length===1&&email.labels[0]===emailLabel,emailLabelText:emailLabel?.textContent?.trim(),emailRequiredMarker:!!emailLabel?.querySelector('.required[aria-hidden=true]'),emailRootClass:emailRoot?.classList.contains('lab-tf-root-custom'),emailRootStyle:emailRoot?.style.getPropertyValue('--lab-textfield-probe').trim(),startOnly:!!startOnly?.closest('.bui-text-field')?.querySelector('.start-addon')&&!startOnly.closest('.bui-text-field')?.querySelector('.end-addon'),endOnly:!!endOnly?.closest('.bui-text-field')?.querySelector('.end-addon')&&!endOnly.closest('.bui-text-field')?.querySelector('.start-addon'),actionFieldDisabled:actionField?.disabled,actionButtonDisabled:actionButton?.disabled,actionButtonName:actionButton?.getAttribute('aria-label'),actionButtonTabIndex:actionButton?.tabIndex,actionButtonInEndAddon:!!actionButton?.closest('.end-addon')}})()");
 check('TextField Bluent Label derives Display name, native label association and required marker from ForExpression',tfInitial.emailLabelAssociated&&tfInitial.emailLabelText==='Work email*'&&tfInitial.emailRequiredMarker,tfInitial);
 check('TextField additional native attributes reach the input while Class and Style remain on the wrapper',tfInitial.emailType==='email'&&tfInitial.emailAutocomplete==='email'&&tfInitial.emailInputMode==='email'&&tfInitial.emailDescribedBy==='lab-tf-email-help'&&tfInitial.emailTestId==='textfield-email-native'&&tfInitial.emailRootClass&&tfInitial.emailRootStyle==='1',tfInitial);
 check('TextField StartAddon and EndAddon render independently without an opposite slot',tfInitial.startOnly&&tfInitial.endOnly,tfInitial);
 check('TextField action addon is an accessible independent button even when the native input is disabled',tfInitial.actionFieldDisabled&&tfInitial.actionButtonDisabled===false&&tfInitial.actionButtonName==='Clear disabled field value'&&tfInitial.actionButtonTabIndex===0&&tfInitial.actionButtonInEndAddon,tfInitial);
 check('TextField current-API pilot renders input, textarea, disabled/readOnly, transforms, addons, sizes, resize and GainFocus',
  tfInitial.cards===21&&tfInitial.input==='INPUT'&&tfInitial.value==='Ada'&&tfInitial.area==='TEXTAREA'&&tfInitial.rows===3&&tfInitial.noResize&&tfInitial.disabled&&tfInitial.readonly&&!tfInitial.readonlyDisabled&&tfInitial.digits==='123'&&tfInitial.ascii==='123'&&tfInitial.persian==='متن'&&tfInitial.small&&tfInitial.startAddon&&tfInitial.endAddon&&tfInitial.large&&tfInitial.resizable&&tfInitial.gainFocus&&tfInitial.defaultChange==='Before'&&tfInitial.emailType==='email'&&tfInitial.emailAutocomplete==='email'&&tfInitial.emailInputMode==='email'&&tfInitial.emailDescribedBy==='lab-tf-email-help'&&tfInitial.emailTestId==='textfield-email-native'&&tfInitial.emailLabelAssociated&&tfInitial.emailRequiredMarker&&tfInitial.startOnly&&tfInitial.endOnly&&tfInitial.actionFieldDisabled&&tfInitial.actionButtonDisabled===false&&tfInitial.actionButtonName==='Clear disabled field value'&&tfInitial.actionButtonTabIndex===0&&tfInitial.actionButtonInEndAddon,tfInitial);
 await js("(()=>{const e=document.getElementById('lab-tf-default-change');Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(e,'After');e.dispatchEvent(new Event('input',{bubbles:true}));})()");
 const tfDefaultPending=await js("(()=>({input:document.getElementById('lab-tf-default-change')?.value,status:document.getElementById('lab-tf-default-change-value')?.textContent?.trim()}))()");
 check('TextField default BindValueEvent remains onchange before native change event',tfDefaultPending.input==='After'&&tfDefaultPending.status==='Value: Before',tfDefaultPending);
 await js("document.getElementById('lab-tf-default-change')?.dispatchEvent(new Event('change',{bubbles:true}))");
 const tfDefaultCommitted=await poll(()=>js("document.getElementById('lab-tf-default-change-value')?.textContent?.trim()==='Value: After'"),12000);
 check('TextField default onchange commits ValueChanged on native change event',tfDefaultCommitted);
 await js("document.getElementById('lab-tf-validate')?.click()");
 const tfInvalid=await poll(()=>js("document.getElementById('lab-tf-validation-state')?.textContent?.trim()==='Invalid'&&document.querySelector('#lab-tf-validation-form .validation-message')?.textContent?.trim()==='Name is required.'&&document.getElementById('lab-tf-required')?.closest('.bui-text-field')?.classList.contains('invalid')"),12000);
 check('TextField inherited InputBase registers in EditContext and displays DataAnnotations invalid state',tfInvalid);
 await js("(()=>{const e=document.getElementById('lab-tf-required');e.focus();Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(e,'Nima');e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}));})()");
 await poll(()=>js("document.getElementById('lab-tf-required')?.value==='Nima'"),12000);
 await js("document.getElementById('lab-tf-validate')?.click()");
 const tfValid=await poll(()=>js("document.getElementById('lab-tf-validation-state')?.textContent?.trim()==='Valid'&&!document.querySelector('#lab-tf-validation-form .validation-message')?.textContent?.trim()&&document.getElementById('lab-tf-required')?.value==='Nima'"),12000);
 check('TextField EditContext clears required DataAnnotations error after valid binding and submit',tfValid);
 // Exercise the browser clipboard and native Ctrl+V path, not insertText as a paste surrogate.
 await pasteClipboard('lab-tf-digits-only','A۹٨-45');
 const tfPaste=await poll(()=>js("document.querySelector('#lab-tf-digits-value')?.textContent?.trim()==='Value: ۹٨45'&&document.getElementById('lab-tf-digits-only')?.value==='۹٨45'"),12000);
 check('TextField DigitOnly normalizes a real native Ctrl+V clipboard paste',tfPaste,await js("(()=>({value:document.getElementById('lab-tf-digits-only')?.value,status:document.querySelector('#lab-tf-digits-value')?.textContent?.trim()}))()"));
 await pasteClipboard('lab-tf-ascii-digits','۱۲۳٤۵');
 const tfAsciiPaste=await poll(()=>js("document.querySelector('#lab-tf-ascii-value')?.textContent?.trim()==='Value: 12345'&&document.getElementById('lab-tf-ascii-digits')?.value==='12345'"),12000);
 check('TextField AsciiDigits normalizes a real native Ctrl+V clipboard paste',tfAsciiPaste);

// Reproduce the mid-string caret regression using Chromium's native text-input
// command (not a synthetic input event): the normalized value must keep the
// caret at the mapped prefix offset instead of moving it to the end.
await js("(()=>{const e=document.getElementById('lab-tf-ascii-digits');const setter=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set;setter.call(e,'12345');e.dispatchEvent(new Event('input',{bubbles:true}));})()");
const tfCaretReady=await poll(()=>js("document.getElementById('lab-tf-ascii-digits')?.value==='12345'&&document.querySelector('#lab-tf-ascii-value')?.textContent?.trim()==='Value: 12345'"),12000);
check('TextField caret regression fixture is bound to the expected source value',tfCaretReady);
const tfCaretSelectionReady=await js("(()=>{const e=document.getElementById('lab-tf-ascii-digits');e.focus();e.setSelectionRange(2,2);return {start:e.selectionStart,end:e.selectionEnd,active:document.activeElement===e}})()");
check('TextField caret regression fixture establishes native focus and selection at index 2',tfCaretSelectionReady?.active&&tfCaretSelectionReady.start===2&&tfCaretSelectionReady.end===2,tfCaretSelectionReady);
await send('Input.insertText',{text:'۹'});

const tfCaretValueReady=await poll(()=>js("document.getElementById('lab-tf-ascii-digits')?.value==='129345'"),20000).catch(()=>false);
const tfCaretValueEvidence=await js("(()=>{const e=document.getElementById('lab-tf-ascii-digits');return {value:e?.value,selectionStart:e?.selectionStart,selectionEnd:e?.selectionEnd,active:document.activeElement===e,status:document.querySelector('#lab-tf-ascii-value')?.textContent?.trim()}})()");
check('TextField native CDP insertion normalizes the mid-string value to 129345',tfCaretValueReady,tfCaretValueEvidence);

const tfCaretBindingReady=await poll(()=>js("document.querySelector('#lab-tf-ascii-value')?.textContent?.trim()==='Value: 129345'"),20000).catch(()=>false);
const tfCaretBindingEvidence=await js("document.querySelector('#lab-tf-ascii-value')?.textContent?.trim()");
check('TextField mid-string normalized value commits to the Blazor binding',tfCaretBindingReady,tfCaretBindingEvidence);

const tfCaretSelectionRestored=await poll(()=>js("(()=>{const e=document.getElementById('lab-tf-ascii-digits');return e?.selectionStart===3&&e?.selectionEnd===3&&document.activeElement===e})()"),20000).catch(()=>false);
const tfCaretEvidence=await js("(()=>{const e=document.getElementById('lab-tf-ascii-digits');return {value:e?.value,selectionStart:e?.selectionStart,selectionEnd:e?.selectionEnd,active:document.activeElement===e,status:document.querySelector('#lab-tf-ascii-value')?.textContent?.trim()}})()");
check('TextField AsciiDigits restores the native caret to mapped mid-string offset 3',tfCaretSelectionRestored,tfCaretEvidence);
console.log('TEXTFIELD_CARET_DETAIL',JSON.stringify(tfCaretEvidence));
// Exercise UTF-16 selection offsets with a native CDP insertion after a surrogate pair.
await js("(()=>{const e=document.getElementById('lab-tf-ascii-digits');const setter=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set;setter.call(e,'😀12345');e.dispatchEvent(new Event('input',{bubbles:true}));})()");
const tfUtf16Ready=await poll(()=>js("document.getElementById('lab-tf-ascii-digits')?.value==='😀12345'&&document.querySelector('#lab-tf-ascii-value')?.textContent?.trim()==='Value: 😀12345'"),12000);
check('TextField UTF-16 fixture is bound with a supplementary character before the caret',tfUtf16Ready);
const tfUtf16Selection=await js("(()=>{const e=document.getElementById('lab-tf-ascii-digits');e.focus();e.setSelectionRange(3,3);return {start:e.selectionStart,end:e.selectionEnd,active:document.activeElement===e}})()");
check('TextField UTF-16 fixture places the native caret after the surrogate pair and first digit',tfUtf16Selection?.active&&tfUtf16Selection.start===3&&tfUtf16Selection.end===3,tfUtf16Selection);
await send('Input.insertText',{text:'۹'});
const tfUtf16Evidence=await poll(()=>js("(()=>{const e=document.getElementById('lab-tf-ascii-digits');return e?.value==='😀192345'&&e?.selectionStart===4&&e?.selectionEnd===4&&document.activeElement===e&&document.querySelector('#lab-tf-ascii-value')?.textContent?.trim()==='Value: 😀192345'})()"),20000).catch(()=>false);
const tfUtf16Detail=await js("(()=>{const e=document.getElementById('lab-tf-ascii-digits');return {value:e?.value,selectionStart:e?.selectionStart,selectionEnd:e?.selectionEnd,active:document.activeElement===e,status:document.querySelector('#lab-tf-ascii-value')?.textContent?.trim()}})()");
check('TextField preserves the UTF-16 caret after normalizing a Persian digit inserted after a surrogate pair',tfUtf16Evidence,tfUtf16Detail);
console.log('TEXTFIELD_UTF16_DETAIL',JSON.stringify(tfUtf16Detail));

// Verify textarea selected-range mapping, backward direction and the bound value.
const tfTextareaSetup=await js("(()=>{const e=document.getElementById('lab-tf-notes');const setter=Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype,'value').set;setter.call(e,'A1۹B2');e.focus();e.setSelectionRange(2,4,'backward');const before={value:e.value,start:e.selectionStart,end:e.selectionEnd,direction:e.selectionDirection,active:document.activeElement===e};e.dispatchEvent(new Event('input',{bubbles:true}));return before})()");
check('TextField textarea backward-range fixture starts with the native selection direction',tfTextareaSetup?.start===2&&tfTextareaSetup.end===4&&tfTextareaSetup.direction==='backward'&&tfTextareaSetup.active,tfTextareaSetup);
const tfTextareaEvidence=await poll(()=>js("(()=>{const e=document.getElementById('lab-tf-notes');return e?.value==='192'&&e?.selectionStart===1&&e?.selectionEnd===2&&e?.selectionDirection==='backward'&&document.activeElement===e&&document.querySelector('#lab-tf-notes-value')?.textContent?.trim()==='Value: 192'})()"),20000).catch(()=>false);
const tfTextareaDetail=await js("(()=>{const e=document.getElementById('lab-tf-notes');return {value:e?.value,selectionStart:e?.selectionStart,selectionEnd:e?.selectionEnd,selectionDirection:e?.selectionDirection,active:document.activeElement===e,status:document.querySelector('#lab-tf-notes-value')?.textContent?.trim()}})()");
check('TextField textarea normalizes and restores both endpoints of a backward selection while keeping focus and model binding',tfTextareaEvidence,tfTextareaDetail);
console.log('TEXTFIELD_TEXTAREA_SELECTION_DETAIL',JSON.stringify(tfTextareaDetail));
 await pasteClipboard('lab-tf-persian-chars','كيى');
 const tfPersianPaste=await poll(()=>js("document.querySelector('#lab-tf-persian-value')?.textContent?.trim()==='Value: کیی'&&document.getElementById('lab-tf-persian-chars')?.value==='کیی'"),12000);
 check('TextField ArabicToPersianConversion normalizes a real native Ctrl+V clipboard paste',tfPersianPaste);
 await pasteClipboard('lab-tf-digit-ascii','A۱۲٣٤-56كيى');
 await wait(500);
 const tfDigitAsciiPaste=await js("(()=>({value:document.getElementById('lab-tf-digit-ascii')?.value,status:document.querySelector('#lab-tf-digit-ascii-value')?.textContent?.trim()}))()");
 check('TextField DigitOnly plus AsciiDigits keeps only Unicode digits then normalizes them to ASCII on native Ctrl+V',tfDigitAsciiPaste.value==='123456'&&tfDigitAsciiPaste.status==='Value: 123456',tfDigitAsciiPaste);
 await pasteClipboard('lab-tf-digit-persian','A۱۲٣٤-56كيى');
 await wait(500);
 const tfDigitPersianPaste=await js("(()=>({value:document.getElementById('lab-tf-digit-persian')?.value,status:document.querySelector('#lab-tf-digit-persian-value')?.textContent?.trim()}))()");
 check('TextField DigitOnly plus ArabicToPersianConversion filters non-digits before Persian-character conversion on native Ctrl+V',tfDigitPersianPaste.value==='۱۲٣٤56'&&tfDigitPersianPaste.status==='Value: ۱۲٣٤56',tfDigitPersianPaste);
 await pasteClipboard('lab-tf-ascii-persian','كيى ۱۲٣');
 await wait(500);
 const tfAsciiPersianPaste=await js("(()=>({value:document.getElementById('lab-tf-ascii-persian')?.value,status:document.querySelector('#lab-tf-ascii-persian-value')?.textContent?.trim()}))()");
 check('TextField AsciiDigits plus ArabicToPersianConversion normalize one real native Ctrl+V clipboard paste',tfAsciiPersianPaste.value==='کیی 123'&&tfAsciiPersianPaste.status==='Value: کیی 123',tfAsciiPersianPaste);
 await pasteClipboard('lab-tf-all-transforms','A۱۲٣٤-56كيى');
 await wait(500);
 const tfAllTransformsPaste=await js("(()=>({value:document.getElementById('lab-tf-all-transforms')?.value,status:document.querySelector('#lab-tf-all-transforms-value')?.textContent?.trim()}))()");
 check('TextField all three transforms preserve legacy order on mixed-script native Ctrl+V paste',tfAllTransformsPaste.value==='123456'&&tfAllTransformsPaste.status==='Value: 123456',tfAllTransformsPaste);
 // Use native Chromium text insertion after clearing the controlled value. Each
 // field is bound oninput, so the observable status must reflect the component
 // transformation and the updated Blazor model, not only a DOM-side preview.
 await js("(()=>{for(const id of ['lab-tf-digits-only','lab-tf-ascii-digits','lab-tf-persian-chars','lab-tf-digit-ascii','lab-tf-digit-persian','lab-tf-ascii-persian','lab-tf-all-transforms']){const e=document.getElementById(id);Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(e,'');e.dispatchEvent(new Event('input',{bubbles:true}));e.focus();}})()");
 await js("document.getElementById('lab-tf-digits-only')?.focus()");
 await send('Input.insertText',{text:'A۱۲٣-45'});
 const tfDigits=await poll(()=>js("document.querySelector('#lab-tf-digits-value')?.textContent?.trim()==='Value: ۱۲٣45'&&document.getElementById('lab-tf-digits-only')?.value==='۱۲٣45'"),12000);
 check('TextField DigitOnly preserves ASCII, Persian and Arabic-Indic digits and removes other characters',tfDigits);
 await js("(()=>{const e=document.getElementById('lab-tf-ascii-digits');Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(e,'');e.dispatchEvent(new Event('input',{bubbles:true}));e.focus();})()");
 await send('Input.insertText',{text:'۱۲۳٤۵'});
 const tfAscii=await poll(()=>js("document.querySelector('#lab-tf-ascii-value')?.textContent?.trim()==='Value: 12345'&&document.getElementById('lab-tf-ascii-digits')?.value==='12345'"),12000);
 check('TextField AsciiDigits normalizes Persian and Arabic-Indic numerals to ASCII',tfAscii);
 await js("(()=>{const e=document.getElementById('lab-tf-persian-chars');Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(e,'');e.dispatchEvent(new Event('input',{bubbles:true}));e.focus();})()");
 await send('Input.insertText',{text:'كيى'});
 const tfPersian=await poll(()=>js("document.querySelector('#lab-tf-persian-value')?.textContent?.trim()==='Value: کیی'&&document.getElementById('lab-tf-persian-chars')?.value==='کیی'"),12000);
 check('TextField ArabicToPersianConversion normalizes Arabic kaf and yeh variants',tfPersian);
 await js("document.getElementById('lab-tf-all-transforms')?.focus()");
 await send('Input.insertText',{text:'A۱۲٣٤-56كيى'});
 await wait(500);
 const tfAllTransformsInput=await js("(()=>({value:document.getElementById('lab-tf-all-transforms')?.value,status:document.querySelector('#lab-tf-all-transforms-value')?.textContent?.trim()}))()");
 check('TextField all three transforms update the bound value after native mixed-script text entry',tfAllTransformsInput.value==='123456'&&tfAllTransformsInput.status==='Value: 123456',tfAllTransformsInput);
 await js("(()=>{const e=document.getElementById('lab-tf-persian-chars');window.__tfImeObservation=null;Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(e,'');e.dispatchEvent(new Event('input',{bubbles:true}));return true})()");
 await poll(()=>js("document.getElementById('lab-tf-persian-chars')?.value===''"),12000);
 await js("(()=>{const e=document.getElementById('lab-tf-persian-chars');const listener=ev=>{if(ev.inputType==='insertCompositionText')window.__tfImeObservation={isComposing:ev.isComposing,inputType:ev.inputType,rawValue:e.value}};e.addEventListener('input',listener,{once:true});e.dispatchEvent(new CompositionEvent('compositionstart',{data:'',bubbles:true}));Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(e,'كي');e.dispatchEvent(new CompositionEvent('compositionupdate',{data:'كي',bubbles:true}));e.dispatchEvent(new InputEvent('input',{data:'كي',inputType:'insertCompositionText',isComposing:true,bubbles:true}));e.dispatchEvent(new CompositionEvent('compositionend',{data:'كي',bubbles:true}));return true})()");
 const tfCompositionReady=await poll(()=>js("document.getElementById('lab-tf-persian-chars')?.value==='کی'"),12000);
 const tfComposition=await js("(()=>({ready:document.getElementById('lab-tf-persian-chars')?.value==='کی',seen:window.__tfImeObservation,value:document.getElementById('lab-tf-persian-chars')?.value}))()");
 check('TextField v2 DOM-composition simulation: ArabicToPersianConversion normalizes insertCompositionText',tfCompositionReady&&tfComposition.seen?.isComposing===true&&tfComposition.value==='کی',tfComposition);
 await js("document.getElementById('lab-tf-readonly')?.focus()");
 await send('Input.insertText',{text:'-changed'});
 const tfReadonly=await js("(()=>{const e=document.getElementById('lab-tf-readonly');return e?.readOnly===true&&e?.disabled===false&&e?.value==='Selectable read-only value'&&document.activeElement===e})()");
 check('TextField native readonly remains focusable/selectable and rejects edits, unlike disabled',tfReadonly);
 await js("document.getElementById('lab-tf-input')?.focus()");
 await send('Input.insertText',{text:'-tested'});
 const tfLive=await poll(()=>js("document.querySelector('.lab-tf-value')?.textContent?.trim()==='Value: Ada-tested'&&document.getElementById('lab-tf-input')?.value==='Ada-tested'"),12000);
 check('native Chromium text entry updates TextField oninput ValueChanged Blazor binding',tfLive);
 const tfLabel=await js("(()=>{const input=document.getElementById('lab-tf-input'),label=document.querySelector('label[for=lab-tf-input]');label?.click();return {label:label?.textContent?.trim(),focused:document.activeElement===input,disabled:document.getElementById('lab-tf-disabled')?.matches(':disabled')}})()");
 check('TextField native label focuses current field and disabled input remains unfocusable',
   tfLabel.label==='Live text binding'&&tfLabel.focused&&tfLabel.disabled,tfLabel);
 const tfCopy=await js("document.querySelector('.lab-source pre code')?.textContent");
 check('TextField TextArea copy preview includes live normalized binding',tfCopy?.includes('<TextField id=\u0022lab-tf-notes\u0022 @bind-Value=\u0022_labTextNotes\u0022 BindValueEvent=\u0022oninput\u0022 Rows=\u00223\u0022 ResizeTextarea=\u0022false\u0022 DigitOnly AsciiDigits />'),tfCopy);
check('sixth TextField copyable Razor includes native states, transforms, addons, sizes, focus and validation',
   tfCopy?.includes('BindValueEvent="oninput"')&&tfCopy?.includes('Rows="3"')&&tfCopy?.includes('ResizeTextarea="false"')&&tfCopy?.includes('ResizeTextarea="true"')&&tfCopy?.includes('DigitOnly')&&tfCopy?.includes('AsciiDigits')&&tfCopy?.includes('ArabicToPersianConversion')&&tfCopy?.includes('StartAddon')&&tfCopy?.includes('EndAddon')&&tfCopy?.includes('FieldSize.Small')&&tfCopy?.includes('FieldSize.Large')&&tfCopy?.includes('readonly />')&&tfCopy?.includes('disabled />')&&tfCopy?.includes('GainFocus')&&tfCopy?.includes('DataAnnotationsValidator')&&tfCopy?.includes('ValidationMessage')&&tfCopy?.includes('_labTextValue')&&tfCopy?.includes('Label ForExpression')&&tfCopy?.includes('autocomplete=')&&tfCopy?.includes('aria-describedby')&&tfCopy?.includes('data-testid')&&tfCopy?.includes('Class=')&&tfCopy?.includes('Style=')&&tfCopy?.includes('lab-tf-default-change')&&tfCopy?.includes('lab-tf-start-addon')&&tfCopy?.includes('lab-tf-end-addon')&&tfCopy?.includes('lab-tf-addon-action-button')&&tfCopy?.includes('aria-label=\"Clear disabled field value\"')&&tfCopy?.includes('ClearLabTextAddonAction')&&tfCopy?.includes('_labTextAddonActionValue')&&tfCopy?.includes('lab-tf-digit-ascii')&&tfCopy?.includes('DigitOnly AsciiDigits')&&tfCopy?.includes('private string? _labTextDigitAscii')&&tfCopy?.includes('lab-tf-digit-persian')&&tfCopy?.includes('DigitOnly ArabicToPersianConversion')&&tfCopy?.includes('private string? _labTextDigitPersian')&&tfCopy?.includes('lab-tf-ascii-persian')&&tfCopy?.includes('AsciiDigits ArabicToPersianConversion')&&tfCopy?.includes('lab-tf-all-transforms')&&tfCopy?.includes('DigitOnly AsciiDigits ArabicToPersianConversion')&&tfCopy?.includes('private string? _labTextAsciiPersian')&&tfCopy?.includes('private string? _labTextAllTransforms')&&tfCopy?.includes('@using System.ComponentModel.DataAnnotations')&&tfCopy?.includes('private string? _labTextDefaultChange')&&tfCopy?.includes('private string? _labTextStartAddon')&&tfCopy?.includes('private string? _labTextEndAddon')&&tfCopy?.includes('TextFieldNativeAttributesModel')&&tfCopy?.includes('TextFieldValidationModel')&&tfCopy?.includes('_labTextFieldValidation = new()')&&tfCopy?.includes('_labTextFieldAttributes = new()')&&tfCopy?.includes('private void OnLabTextFieldValid()')&&tfCopy?.includes('placeholder="Commit on change" />\n<EditForm')&&tfCopy?.includes('</EditForm>\n<TextField id="lab-tf-start-addon"')&&tfCopy?.includes('</TextField>\n<TextField id="lab-tf-end-addon"'),tfCopy);
 await js("document.getElementById('lab-tf-end-addon')?.focus()");
 await send('Input.dispatchKeyEvent',{type:'keyDown',key:'Tab',code:'Tab',windowsVirtualKeyCode:9,nativeVirtualKeyCode:9});
 await send('Input.dispatchKeyEvent',{type:'keyUp',key:'Tab',code:'Tab',windowsVirtualKeyCode:9,nativeVirtualKeyCode:9});
 const tfAddonTab=await poll(()=>js("document.activeElement?.id==='lab-tf-addon-action-button'"),12000);
 check('TextField Tab order moves from the preceding input to its independent EndAddon button',tfAddonTab);
 await send('Input.dispatchKeyEvent',{type:'keyDown',key:'Enter',code:'Enter',text:'\r',unmodifiedText:'\r',windowsVirtualKeyCode:13,nativeVirtualKeyCode:13});
 await send('Input.dispatchKeyEvent',{type:'keyUp',key:'Enter',code:'Enter',windowsVirtualKeyCode:13,nativeVirtualKeyCode:13});
 const tfAddonActivated=await poll(()=>js("document.getElementById('lab-tf-addon-action-status')?.textContent?.replace(/\\s+/g,' ').trim()==='Clear clicks: 1; value:'"),12000);
 const tfAddonState=await js("(()=>({fieldDisabled:document.getElementById('lab-tf-addon-action')?.disabled,buttonDisabled:document.getElementById('lab-tf-addon-action-button')?.disabled,focused:document.activeElement?.id==='lab-tf-addon-action-button'}))()");
 check('TextField Enter activates the named addon action without enabling the disabled input',tfAddonActivated&&tfAddonState.fieldDisabled===true&&tfAddonState.buttonDisabled===false&&tfAddonState.focused,tfAddonState);
 await js("(()=>{const x=document.getElementById('lab-search');Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(x,'');x.dispatchEvent(new Event('input',{bubbles:true}))})()");
 await poll(()=>js("document.querySelectorAll('button.lab-family').length===18"),12000); // Seventh pilot uses actual current Bluent Checkbox<TValue> component.
 // #434 is Backlog, so none of these checks imply future Fluent v3
 // visual, native AT or product implementation acceptance.
 await js("(()=>{const x=document.getElementById('lab-search');Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(x,'Checkbox');x.dispatchEvent(new Event('input',{bubbles:true}))})()");
 await poll(()=>js("document.querySelectorAll('button.lab-family').length===1&&document.querySelector('button.lab-family')?.textContent.includes('Checkbox')"),12000);
 await js("document.querySelector('button.lab-family')?.click()");
 const cbReady=await poll(()=>js("document.querySelector('.lab-stage-heading h2')?.textContent.startsWith('Checkbox')&&!!document.querySelector('#lab-cb-checked')"),12000);
 check('seventh Checkbox family renders real Bluent checkbox through interactive search',cbReady);
 const cbInit=await js("(()=>{const a=document.querySelector('#lab-cb-checked'),b=document.querySelector('#lab-cb-nullable'),d=document.querySelector('#lab-cb-disabled');return {native:a?.type==='checkbox'&&b?.type==='checkbox'&&d?.type==='checkbox',unchecked:!a?.checked,indeterminate:b?.closest('.bui-checkbox')?.classList.contains('indeterminate'),mixedLabel:b?.closest('.bui-checkbox')?.querySelector('label')?.textContent.trim(),disabled:d?.disabled,disabledChecked:d?.checked,groups:document.querySelector('.lab-checkbox-grid')?.children.length}})()");
 check('Checkbox real unchecked indeterminate nullable and disabled checked states exist',
  cbInit.native&&cbInit.unchecked&&cbInit.indeterminate&&cbInit.mixedLabel==='Not decided'&&cbInit.disabled&&cbInit.disabledChecked&&cbInit.groups===3,cbInit);
 await js("document.querySelector('#lab-cb-checked')?.focus()");
 await send('Input.dispatchKeyEvent',{type:'keyDown',key:' ',code:'Space',text:' ',unmodifiedText:' ',windowsVirtualKeyCode:32,nativeVirtualKeyCode:32});
 await send('Input.dispatchKeyEvent',{type:'keyUp',key:' ',code:'Space',windowsVirtualKeyCode:32,nativeVirtualKeyCode:32});
 const cbChecked=await poll(()=>js("document.querySelector('.lab-cb-status')?.textContent?.trim()==='Checked: True'&&document.querySelector('#lab-cb-checked')?.checked"),12000);
 check('native Space on real Checkbox toggles bool and updates Blazor binding',cbChecked);
 await js("document.querySelector('#lab-cb-nullable')?.focus()");
 await send('Input.dispatchKeyEvent',{type:'keyDown',key:' ',code:'Space',text:' ',unmodifiedText:' ',windowsVirtualKeyCode:32,nativeVirtualKeyCode:32});
 await send('Input.dispatchKeyEvent',{type:'keyUp',key:' ',code:'Space',windowsVirtualKeyCode:32,nativeVirtualKeyCode:32});
 const cbNullable=await poll(()=>js("document.querySelector('.lab-cb-null-status')?.textContent?.trim()==='Value: True'&&document.querySelector('#lab-cb-nullable')?.closest('.bui-checkbox')?.classList.contains('checked')"),12000);
 check('native Space changes nullable indeterminate Checkbox to checked bool true',cbNullable);
 const cbDisabled=await js("(()=>{const d=document.getElementById('lab-cb-disabled');d?.focus();const r=d?.closest('.bui-checkbox'),label=r?.querySelector('label');return {disabled:d?.disabled,checked:d?.checked,focusDenied:document.activeElement!==d,label:label?.textContent.trim()}})()");
 check('native disabled Checkbox cannot receive keyboard focus or drop its checked state',
  cbDisabled.disabled&&cbDisabled.checked&&cbDisabled.focusDenied&&cbDisabled.label==='Locked option',cbDisabled);
 const cbPointer=await js("(()=>{const indicator=document.querySelector('#lab-cb-disabled')?.closest('.bui-checkbox')?.querySelector('.indicator');indicator?.scrollIntoView({block:'center',behavior:'instant'});const r=indicator.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;return {x,y,target:document.elementFromPoint(x,y)?.tagName,hit:!!document.elementFromPoint(x,y)?.closest('.bui-checkbox.disabled')}})()");
 check('disabled Checkbox has a real pointer hit target inside its own disabled container',cbPointer.hit,cbPointer);
 await send('Input.dispatchMouseEvent',{type:'mousePressed',x:cbPointer.x,y:cbPointer.y,button:'left',clickCount:1});
 await send('Input.dispatchMouseEvent',{type:'mouseReleased',x:cbPointer.x,y:cbPointer.y,button:'left',clickCount:1});
 await wait(260);
 const cbStillDisabled=await js("(()=>{const x=document.getElementById('lab-cb-disabled');return {checked:x?.checked,componentChecked:x?.closest('.bui-checkbox')?.classList.contains('checked')}})()");
 check('real hit-tested pointer cannot toggle public disabled Checkbox',cbStillDisabled.checked&&cbStillDisabled.componentChecked,cbStillDisabled);
 const cbCopy=await js("document.querySelector('.lab-source pre code')?.textContent");
 check('Checkbox generated Razor contains true bool nullable indeterminate and disabled API',
  cbCopy?.includes('@bind-Value="_labChecked"')&&cbCopy?.includes('@bind-Value="_labNullableChecked"')&&cbCopy?.includes('IndeterminateLabel="Not decided"')&&cbCopy?.includes('disabled />')&&cbCopy?.includes('bool? _labNullableChecked'),cbCopy);
 await js("(()=>{const x=document.getElementById('lab-search');Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(x,'');x.dispatchEvent(new Event('input',{bubbles:true}))})()");
 await poll(()=>js("document.querySelectorAll('button.lab-family').length===18"),12000); // Eighth current API pilot: Switch is a dedicated binary setting input with role=switch,
 // Stable setting names and current v3 API are exercised here; this remains a representative pilot,
 // not native Windows AT certification or full family acceptance.
 await js("(()=>{const x=document.getElementById('lab-search');Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(x,'Switch');x.dispatchEvent(new Event('input',{bubbles:true}))})()");
 await poll(()=>js("document.querySelectorAll('button.lab-family').length===1&&document.querySelector('button.lab-family')?.textContent.includes('Switch')"),12000);
 await js("document.querySelector('button.lab-family')?.click()");
 const switchReady=await poll(()=>js("document.querySelector('.lab-stage-heading h2')?.textContent.startsWith('Switch')&&!!document.querySelector('#lab-switch-primary')"),12000);
 check('eighth Switch pilot renders actual Bluent input family through interactive catalog',switchReady);
 const switchInitial=await js("(()=>{const a=document.getElementById('lab-switch-primary'),b=document.getElementById('lab-switch-before'),d=document.getElementById('lab-switch-disabled'),wrap=x=>x?.closest('.bui-switch');return {native:a?.type==='checkbox'&&b?.type==='checkbox'&&d?.type==='checkbox',off:!a?.checked,offLabel:wrap(a)?.querySelector('label')?.textContent.trim(),labelBefore:wrap(b)?.classList.contains('label-before'),beforeLabel:wrap(b)?.querySelector('label')?.textContent.trim(),disabled:d?.disabled,disabledChecked:d?.checked,cards:document.querySelector('.lab-switch-grid')?.children.length}})()");
 check('Switch current native off label-before and disabled true states render',
  switchInitial.native&&switchInitial.off&&switchInitial.offLabel==='Notifications'&&switchInitial.labelBefore&&switchInitial.beforeLabel==='Feature access'&&switchInitial.disabled&&switchInitial.disabledChecked&&switchInitial.cards===3,switchInitial);
 await js("document.getElementById('lab-switch-primary')?.focus()");
 await send('Input.dispatchKeyEvent',{type:'keyDown',key:' ',code:'Space',text:' ',unmodifiedText:' ',windowsVirtualKeyCode:32,nativeVirtualKeyCode:32});
 await send('Input.dispatchKeyEvent',{type:'keyUp',key:' ',code:'Space',windowsVirtualKeyCode:32,nativeVirtualKeyCode:32});
 const switchOn=await poll(()=>js("(()=>{const x=document.getElementById('lab-switch-primary');return x?.checked&&document.querySelector('.lab-switch-status')?.textContent.trim()==='Enabled: True'&&x.closest('.bui-switch')?.querySelector('label')?.textContent.trim()==='Notifications'})()"),12000);
 check('native Space on current Switch toggles true and updates label plus Blazor model',switchOn);
 await send('Input.dispatchKeyEvent',{type:'keyDown',key:' ',code:'Space',text:' ',unmodifiedText:' ',windowsVirtualKeyCode:32,nativeVirtualKeyCode:32});
 await send('Input.dispatchKeyEvent',{type:'keyUp',key:' ',code:'Space',windowsVirtualKeyCode:32,nativeVirtualKeyCode:32});
 const switchOff=await poll(()=>js("(()=>{const x=document.getElementById('lab-switch-primary');return !x?.checked&&document.querySelector('.lab-switch-status')?.textContent.trim()==='Enabled: False'&&x.closest('.bui-switch')?.querySelector('label')?.textContent.trim()==='Notifications'})()"),12000);
 check('second native Space returns Switch to off without stale label or value',switchOff);
 const switchDisabled=await js("(()=>{const d=document.getElementById('lab-switch-disabled');d?.focus();return {disabled:d?.disabled,checked:d?.checked,focusDenied:document.activeElement!==d}})()");
 check('current disabled Switch rejects native focus and remains checked',
  switchDisabled.disabled&&switchDisabled.checked&&switchDisabled.focusDenied,switchDisabled);
 const switchHit=await js("(()=>{const x=document.querySelector('#lab-switch-disabled')?.closest('.bui-switch')?.querySelector('.indicator');x?.scrollIntoView({block:'center',behavior:'instant'});const r=x.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;return {x:cx,y:cy,target:document.elementFromPoint(cx,cy)?.tagName,inside:!!document.elementFromPoint(cx,cy)?.closest('.bui-switch')}})()");
 check('disabled Switch indicator has native pointer hit-test inside component',switchHit.inside,switchHit);
 await send('Input.dispatchMouseEvent',{type:'mousePressed',x:switchHit.x,y:switchHit.y,button:'left',clickCount:1});
 await send('Input.dispatchMouseEvent',{type:'mouseReleased',x:switchHit.x,y:switchHit.y,button:'left',clickCount:1});
 await wait(260);
 const switchPointer=await js("(()=>{const d=document.getElementById('lab-switch-disabled');return {disabled:d?.disabled,checked:d?.checked}})()");
 check('hit-tested native pointer cannot toggle disabled public Switch',switchPointer.disabled&&switchPointer.checked,switchPointer);
 const switchCopy=await js("document.querySelector('.lab-source pre code')?.textContent");
 check('generated Switch Razor contains two bind Value models before-label and disabled',
  switchCopy?.includes('@bind-Value="_labSwitchOn"')&&switchCopy?.includes('@bind-Value="_labSwitchBefore"')&&switchCopy?.includes('LabelPosition="SwitchLabelPosition.Before"')&&switchCopy?.includes('Label="Feature access"')&&switchCopy?.includes('disabled />'),switchCopy);
 await js("(()=>{const x=document.getElementById('lab-search');Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(x,'');x.dispatchEvent(new Event('input',{bubbles:true}))})()");
 await poll(()=>js("document.querySelectorAll('button.lab-family').length===18"),12000); // Ninth existing NumericField<T> API pilot from public source: real
 // native text entry and Blazor int binding, callbacks and a separate
 // decimal specimen. #433 stays Backlog; full validation/AT is not done.
 await js("(()=>{const x=document.getElementById('lab-search');Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(x,'NumericField');x.dispatchEvent(new Event('input',{bubbles:true}))})()");
 await poll(()=>js("document.querySelectorAll('button.lab-family').length===1&&document.querySelector('button.lab-family')?.textContent.includes('NumericField')"),12000);
 await js("document.querySelector('button.lab-family')?.click()");
 const numericReady=await poll(()=>js("document.querySelector('.lab-stage-heading h2')?.textContent.startsWith('NumericField')&&!!document.querySelector('#lab-numeric-live')"),12000);
 check('ninth NumericField renders existing live generic Blazor numeric input',numericReady);
 const numberInitial=await js("(()=>{const a=document.getElementById('lab-numeric-live'),b=document.getElementById('lab-numeric-decimal'),d=document.getElementById('lab-numeric-disabled'),g=document.querySelector('.lab-numeric-grid');return {count:g?.children.length,native:a?.tagName,kind:a?.type,value:a?.value,decimal:b?.value,disabled:d?.disabled,disabledValue:d?.value,labels:[...g.querySelectorAll('label')].map(x=>x.htmlFor)}})()");
 check('NumericField integer five decimal formatted and native disabled real inputs render',
  numberInitial.count===3&&numberInitial.native==='INPUT'&&numberInitial.kind==='text'&&numberInitial.value==='5'&&numberInitial.decimal?.length>0&&numberInitial.disabled&&numberInitial.disabledValue==='3'&&numberInitial.labels.includes('lab-numeric-live'),numberInitial);
 await js("(()=>{const a=document.getElementById('lab-numeric-live');a.focus();a.setSelectionRange(a.value.length,a.value.length)})()");
 const numberFocus=await poll(()=>js("document.querySelector('.lab-numeric-focus-status')?.textContent.trim()==='Focus: 1; blur: 0'&&document.activeElement===document.getElementById('lab-numeric-live')"),12000);
 check('native focus invokes current NumericField OnFocus exactly once',numberFocus);
 await send('Input.insertText',{text:'7'});
 const numberLive=await poll(()=>js("document.querySelector('.lab-numeric-status')?.textContent.trim()==='Value: 57'&&document.getElementById('lab-numeric-live')?.value==='57'"),12000);
 check('native NumericField text entry changes integer ValueChanged via Blazor oninput',numberLive);
 await js("document.getElementById('lab-numeric-decimal')?.focus()");
 const numberBlur=await poll(()=>js("document.querySelector('.lab-numeric-focus-status')?.textContent.trim()==='Focus: 1; blur: 1'"),12000);
 check('leaving actual NumericField emits OnBlur exactly once',numberBlur);
 const numberDisabled=await js("(()=>{const d=document.getElementById('lab-numeric-disabled');d?.focus();return {disabled:d?.disabled,value:d?.value,focusDenied:document.activeElement!==d}})()");
 check('numeric disabled property rejects focus and preserves its value',
  numberDisabled.disabled&&numberDisabled.value==='3'&&numberDisabled.focusDenied,numberDisabled);
 const numericCopy=await js("document.querySelector('.lab-source pre code')?.textContent");
 check('NumericField copyable source preserves Min Max Format oninput and focus handlers',
  numericCopy?.includes('Min="1"')&&numericCopy?.includes('Max="99"')&&numericCopy?.includes('Format="G29"')&&numericCopy?.includes('BindValueEvent="oninput"')&&numericCopy?.includes('OnFocus="NumericFocusedAsync"')&&numericCopy?.includes('OnBlur="NumericBlurredAsync"')&&numericCopy?.includes('disabled />'),numericCopy);
 await js("(()=>{for(const [id,v] of [['lab-direction','rtl'],['lab-viewport','narrow']]){const el=document.getElementById(id);el.value=v;el.dispatchEvent(new Event('change',{bubbles:true}))}})()");
 await poll(()=>js("document.querySelector('.lab-canvas')?.dir==='rtl'&&document.querySelector('.lab-canvas')?.classList.contains('narrow')"),12000);
 const numericNarrow=await js("(()=>{const g=document.querySelector('.lab-numeric-grid'),r=[...g.children].map(x=>x.getBoundingClientRect()),s=getComputedStyle(g),a=g.getBoundingClientRect();return {columns:s.gridTemplateColumns,gap:parseFloat(s.rowGap),inside:r.every(x=>x.left>=a.left-1&&x.right<=a.right+1),vertical:r.slice(1).map((x,i)=>x.top-r[i].bottom),canvas:document.querySelector('.lab-canvas').getBoundingClientRect().width}})()");
 check('RTL 320px NumericField source cards have a real single column and nonzero gaps',
  numericNarrow.columns.trim().split(/\s+/).length===1&&numericNarrow.gap>=8&&numericNarrow.vertical.every(x=>x>=8)&&numericNarrow.inside&&numericNarrow.canvas<=320,numericNarrow);
 await js("(()=>{for(const [id,v] of [['lab-direction','ltr'],['lab-viewport','wide']]){const el=document.getElementById(id);el.value=v;el.dispatchEvent(new Event('change',{bubbles:true}))}})()");
 await poll(()=>js("document.querySelector('.lab-canvas')?.dir==='ltr'&&!document.querySelector('.lab-canvas')?.classList.contains('narrow')"),12000);
 await js("(()=>{const x=document.getElementById('lab-search');Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(x,'');x.dispatchEvent(new Event('input',{bubbles:true}))})()");
 await poll(()=>js("document.querySelectorAll('button.lab-family').length===18"),12000); // Representative Component Lab choice specimen; #436 has independent full native-group acceptance.
 // does not certify future #436 accessible radiogroup/arrow navigation.
 await js("(()=>{const x=document.getElementById('lab-search');Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(x,'RadioGroup');x.dispatchEvent(new Event('input',{bubbles:true}))})()");
 await poll(()=>js("document.querySelectorAll('button.lab-family').length===1&&document.querySelector('button.lab-family')?.textContent.includes('RadioGroup')"),12000);
 await js("document.querySelector('button.lab-family')?.click()");
 const radioReady=await poll(()=>js("document.querySelector('.lab-stage-heading h2')?.textContent.startsWith('RadioGroup')&&!!document.querySelector('#lab-radio-am')"),12000);
 check('tenth RadioGroup and Radio render current native input family',radioReady);
 const radioInitial=await js("(()=>{const am=document.getElementById('lab-radio-am'),pm=document.getElementById('lab-radio-pm'),hi=document.getElementById('lab-radio-high'),lo=document.getElementById('lab-radio-low'),d=document.getElementById('lab-radio-disabled'),group=hi?.closest('.bui-radio-group');return {native:[am,pm,hi,lo,d].every(x=>x?.type==='radio'),unselected:!am?.checked&&!pm?.checked,high:hi?.checked,low:!lo?.checked,vertical:group?.classList.contains('vertical'),before:hi?.closest('.bui-radio-box')?.classList.contains('label-before'),disabled:d?.disabled,cards:document.querySelector('.lab-radio-grid')?.children.length}})()");
 check('RadioGroup current initial selected vertical label-before and disabled states render',
  radioInitial.native&&radioInitial.unselected&&radioInitial.high&&radioInitial.low&&radioInitial.vertical&&radioInitial.before&&radioInitial.disabled&&radioInitial.cards===3,radioInitial);
 await js("document.getElementById('lab-radio-am')?.focus()");
 await send('Input.dispatchKeyEvent',{type:'keyDown',key:' ',code:'Space',text:' ',unmodifiedText:' ',windowsVirtualKeyCode:32,nativeVirtualKeyCode:32});
 await send('Input.dispatchKeyEvent',{type:'keyUp',key:' ',code:'Space',windowsVirtualKeyCode:32,nativeVirtualKeyCode:32});
 const radioAm=await poll(()=>js("document.querySelector('.lab-radio-status')?.textContent.trim()==='Choice: Morning'&&document.getElementById('lab-radio-am')?.checked&&!document.getElementById('lab-radio-pm')?.checked"),12000);
 check('native Space selects Morning radio and changes RadioGroup Blazor string binding',radioAm);
 const radioPmHit=await js("(()=>{const el=document.querySelector('#lab-radio-pm + .indicator');if(!el)return {found:false,hit:false};el.scrollIntoView({block:'center',behavior:'instant'});const r=el.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2,target=document.elementFromPoint(x,y);return {found:true,x,y,hit:!!target?.closest('.bui-radio-box'),target:target?.tagName||''}})()");
 check('Afternoon real radio indicator has hit-tested native pointer geometry',radioPmHit.found&&radioPmHit.hit,radioPmHit);
 await send('Input.dispatchMouseEvent',{type:'mousePressed',x:radioPmHit.x,y:radioPmHit.y,button:'left',clickCount:1});
 await send('Input.dispatchMouseEvent',{type:'mouseReleased',x:radioPmHit.x,y:radioPmHit.y,button:'left',clickCount:1});
 const radioPm=await poll(()=>js("document.querySelector('.lab-radio-status')?.textContent.trim()==='Choice: Afternoon'&&document.getElementById('lab-radio-pm')?.checked&&!document.getElementById('lab-radio-am')?.checked"),12000);
 check('native indicator pointer selects Afternoon and unchecks Morning in current RadioGroup',radioPm);
 const radioLowHit=await js("(()=>{const el=document.querySelector('#lab-radio-low + .indicator');if(!el)return {found:false,hit:false};el.scrollIntoView({block:'center',behavior:'instant'});const r=el.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2,target=document.elementFromPoint(x,y);return {found:true,x,y,hit:!!target?.closest('.bui-radio-box'),target:target?.tagName||''}})()");
 check('vertical RTL-ready radio indicator is a real pointer target',radioLowHit.found&&radioLowHit.hit,radioLowHit);
 await send('Input.dispatchMouseEvent',{type:'mousePressed',x:radioLowHit.x,y:radioLowHit.y,button:'left',clickCount:1});
 await send('Input.dispatchMouseEvent',{type:'mouseReleased',x:radioLowHit.x,y:radioLowHit.y,button:'left',clickCount:1});
 const radioLow=await poll(()=>js("document.querySelector('.lab-radio-vertical-status')?.textContent.trim()==='Priority: Low'&&document.getElementById('lab-radio-low')?.checked&&!document.getElementById('lab-radio-high')?.checked"),12000);
 check('vertical LabelPosition Before radio changes typed group Value with native pointer',radioLow);
 const radioDisabled=await js("(()=>{const e=document.getElementById('lab-radio-disabled');e?.focus();return {disabled:e?.disabled,focused:document.activeElement===e,checked:e?.checked,model:document.querySelector('.lab-radio-restricted-status')?.textContent.trim()}})()");
 check('disabled real radio refuses native focus and leaves bound group unselected',
   radioDisabled.disabled&&!radioDisabled.focused&&!radioDisabled.checked&&radioDisabled.model==='Availability:',radioDisabled);
 const radioDisabledHit=await js("(()=>{const el=document.querySelector('#lab-radio-disabled + .indicator');if(!el)return {found:false,hit:false};el.scrollIntoView({block:'center',behavior:'instant'});const r=el.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2,target=document.elementFromPoint(x,y);return {found:true,x,y,hit:!!target?.closest('.bui-radio-box'),target:target?.tagName||''}})()");
 check('disabled radio indicator pointer hit-test still targets the real option',radioDisabledHit.found&&radioDisabledHit.hit,radioDisabledHit);
 await send('Input.dispatchMouseEvent',{type:'mousePressed',x:radioDisabledHit.x,y:radioDisabledHit.y,button:'left',clickCount:1});
 await send('Input.dispatchMouseEvent',{type:'mouseReleased',x:radioDisabledHit.x,y:radioDisabledHit.y,button:'left',clickCount:1});
 await wait(260);
 const radioStillOff=await js("(()=>({checked:document.getElementById('lab-radio-disabled')?.checked,status:document.querySelector('.lab-radio-restricted-status')?.textContent.trim()}))()");
 check('native click on disabled radio indicator never updates Blazor group',!radioStillOff.checked&&radioStillOff.status==='Availability:',radioStillOff);
 const radioSnippet=await js("document.querySelector('.lab-source pre code')?.textContent");
 check('copyable RadioGroup source has bind Value Orientation LabelPosition and disabled',
  radioSnippet?.includes('@bind-Value="_labRadioChoice"')&&radioSnippet?.includes('Orientation="Orientation.Vertical"')&&radioSnippet?.includes('ItemsLabelPosition="LabelPosition.Before"')&&radioSnippet?.includes('disabled />'),radioSnippet);
 await js("(()=>{for(const [id,v] of [['lab-direction','rtl'],['lab-viewport','narrow']]){const el=document.getElementById(id);el.value=v;el.dispatchEvent(new Event('change',{bubbles:true}))}})()");
 await poll(()=>js("document.querySelector('.lab-canvas')?.dir==='rtl'&&document.querySelector('.lab-canvas')?.classList.contains('narrow')"),12000);
 const radioNarrow=await js("(()=>{const g=document.querySelector('.lab-radio-grid'),r=[...g.children].map(x=>x.getBoundingClientRect()),b=g.getBoundingClientRect(),s=getComputedStyle(g);return {columns:s.gridTemplateColumns,gap:parseFloat(s.rowGap),within:r.every(x=>x.left>=b.left-1&&x.right<=b.right+1),vertical:r.slice(1).map((x,i)=>x.top-r[i].bottom),canvas:document.querySelector('.lab-canvas').getBoundingClientRect().width}})()");
 const radioEnglish=await js("(()=>{const g=document.querySelector('.lab-radio-grid'),nodes=[...g.querySelectorAll('p[role=status]')],outer=g.getBoundingClientRect();return nodes.map(x=>{const r=x.getBoundingClientRect(),s=getComputedStyle(x);return {dir:x.dir,lang:x.lang,styleDirection:s.direction,align:s.textAlign,margin:s.marginTop,inside:r.left>=outer.left-1&&r.right<=outer.right+1,text:x.textContent.trim()}})})()");
 check('RTL Radio English statuses keep LTR punctuation and align right within spaced cards',
  radioEnglish.length===3&&radioEnglish.every(x=>x.dir==='ltr'&&x.lang==='en'&&x.styleDirection==='ltr'&&['right','end'].includes(x.align)&&x.margin==='0px'&&x.inside),radioEnglish); check('RTL 320px RadioGroup cards have one column and at least 8px real separation',
  radioNarrow.columns.trim().split(/\s+/).length===1&&radioNarrow.gap>=8&&radioNarrow.vertical.every(x=>x>=8)&&radioNarrow.within&&radioNarrow.canvas<=320,radioNarrow);
 await js("(()=>{for(const [id,v] of [['lab-direction','ltr'],['lab-viewport','wide']]){const el=document.getElementById(id);el.value=v;el.dispatchEvent(new Event('change',{bubbles:true}))}})()");
 await poll(()=>js("document.querySelector('.lab-canvas')?.dir==='ltr'&&!document.querySelector('.lab-canvas')?.classList.contains('narrow')"),12000);
 await js("(()=>{const x=document.getElementById('lab-search');Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(x,'');x.dispatchEvent(new Event('input',{bubbles:true}))})()");
 await poll(()=>js("document.querySelectorAll('button.lab-family').length===18"),12000); // Eleventh current native SelectField<T> Blazor specimen. Native
 // Chromium ArrowDown/ArrowUp events, real onchange and generic int
 // conversion, not fake element.click() or JS model mutation.
 await js("(()=>{const x=document.getElementById('lab-search');Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(x,'SelectField');x.dispatchEvent(new Event('input',{bubbles:true}))})()");
 await poll(()=>js("document.querySelectorAll('button.lab-family').length===1&&document.querySelector('button.lab-family')?.textContent.includes('SelectField')"),12000);
 await js("document.querySelector('button.lab-family')?.click()");
 const selectReady=await poll(()=>js("document.querySelector('.lab-stage-heading h2')?.textContent.startsWith('SelectField')&&!!document.getElementById('lab-select-color')"),12000);
 check('eleventh current SelectField renders real native generic HTML select in Lab',selectReady);
 const selectInitial=await js("(()=>{const a=document.getElementById('lab-select-color'),b=document.getElementById('lab-select-priority'),d=document.getElementById('lab-select-disabled');return {cards:document.querySelector('.lab-select-grid')?.children.length,native:[a,b,d].every(x=>x?.tagName==='SELECT'),color:a?.value,colorOptions:a?.options.length,priority:b?.value,priorityOptions:b?.options.length,disabled:d?.disabled,disabledValue:d?.value}})()");
 check('SelectField real string blue int two and native disabled select initial values',
   selectInitial.cards===3&&selectInitial.native&&selectInitial.color==='Blue'&&selectInitial.colorOptions===3&&selectInitial.priority==='2'&&selectInitial.priorityOptions===3&&selectInitial.disabled&&selectInitial.disabledValue==='Locked',selectInitial);
 await js("document.getElementById('lab-select-color')?.focus()");
 await send('Input.dispatchKeyEvent',{type:'keyDown',key:'ArrowDown',code:'ArrowDown',windowsVirtualKeyCode:40,nativeVirtualKeyCode:40});
 await send('Input.dispatchKeyEvent',{type:'keyUp',key:'ArrowDown',code:'ArrowDown',windowsVirtualKeyCode:40,nativeVirtualKeyCode:40});
 const selectGreen=await poll(()=>js("document.getElementById('lab-select-color')?.value==='Green'&&document.querySelector('.lab-select-color-status')?.textContent.trim()==='Selected: Green'"),12000);
 check('native ArrowDown changes SelectField string ValueChanged and Blazor status to Green',selectGreen);
 await js("document.getElementById('lab-select-priority')?.focus()");
 await send('Input.dispatchKeyEvent',{type:'keyDown',key:'ArrowUp',code:'ArrowUp',windowsVirtualKeyCode:38,nativeVirtualKeyCode:38});
 await send('Input.dispatchKeyEvent',{type:'keyUp',key:'ArrowUp',code:'ArrowUp',windowsVirtualKeyCode:38,nativeVirtualKeyCode:38});
 const selectInt=await poll(()=>js("document.getElementById('lab-select-priority')?.value==='1'&&document.querySelector('.lab-select-priority-status')?.textContent.trim()==='Priority: 1'"),12000);
 check('native ArrowUp parses generic SelectField int ValueChanged and updates Blazor model',selectInt);
 const selectDisabled=await js("(()=>{const e=document.getElementById('lab-select-disabled');e?.focus();return {disabled:e?.disabled,focusDenied:document.activeElement!==e,value:e?.value}})()");
 check('native disabled SelectField rejects focus and preserves selected option',
  selectDisabled.disabled&&selectDisabled.focusDenied&&selectDisabled.value==='Locked',selectDisabled);
 const selectCopy=await js("document.querySelector('.lab-source pre code')?.textContent");
 check('SelectField copyable Razor includes string int selected options and disabled',
  selectCopy?.includes('@bind-Value="_labSelectColor"')&&selectCopy?.includes('@bind-Value="_labSelectPriority"')&&selectCopy?.includes('value="Green"')&&selectCopy?.includes('disabled>')&&selectCopy?.includes('Value="@_labSelectLocked"')&&selectCopy?.includes('private string _labSelectLocked')&&selectCopy?.includes('private int _labSelectPriority'),selectCopy);
 await js("(()=>{for(const [id,v] of [['lab-direction','rtl'],['lab-viewport','narrow']]){const x=document.getElementById(id);x.value=v;x.dispatchEvent(new Event('change',{bubbles:true}))}})()");
 await poll(()=>js("document.querySelector('.lab-canvas')?.dir==='rtl'&&document.querySelector('.lab-canvas')?.classList.contains('narrow')"),12000);
 const selectLayout=await js("(()=>{const g=document.querySelector('.lab-select-grid'),rect=g.getBoundingClientRect(),a=[...g.children].map(x=>x.getBoundingClientRect()),s=getComputedStyle(g),n=[...g.querySelectorAll('p[role=status]')].map(x=>({lang:x.lang,dir:x.dir,direction:getComputedStyle(x).direction,align:getComputedStyle(x).textAlign}));return {cols:s.gridTemplateColumns,gap:parseFloat(s.rowGap),vgaps:a.slice(1).map((x,i)=>x.top-a[i].bottom),inside:a.every(x=>x.left>=rect.left-1&&x.right<=rect.right+1),canvas:document.querySelector('.lab-canvas').getBoundingClientRect().width,english:n}})()");
 check('RTL 320px SelectField cards are one full-width column with >=8px real separation',
  selectLayout.cols.trim().split(/\s+/).length===1&&selectLayout.gap>=8&&selectLayout.vgaps.every(x=>x>=8)&&selectLayout.inside&&selectLayout.canvas<=320,selectLayout);
 check('RTL SelectField English statuses keep LTR punctuation and right alignment',
  selectLayout.english.length===2&&selectLayout.english.every(x=>x.lang==='en'&&x.dir==='ltr'&&x.direction==='ltr'&&['right','end'].includes(x.align)),selectLayout.english);
 await js("(()=>{for(const [id,v] of [['lab-direction','ltr'],['lab-viewport','wide']]){const x=document.getElementById(id);x.value=v;x.dispatchEvent(new Event('change',{bubbles:true}))}})()");
 await poll(()=>js("document.querySelector('.lab-canvas')?.dir==='ltr'&&!document.querySelector('.lab-canvas')?.classList.contains('narrow')"),12000);
 await js("(()=>{const x=document.getElementById('lab-search');Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(x,'');x.dispatchEvent(new Event('input',{bubbles:true}))})()");
 await poll(()=>js("document.querySelectorAll('button.lab-family').length===18"),12000); // Existing DateField<T>: current MaskedField-based source component.
 // Only day/month/DateOnly/disabled states. Full culture parsing,
 // calendar selection and native AT belong to future #438 redesign.
 await js("(()=>{const e=document.getElementById('lab-search');Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(e,'DateField');e.dispatchEvent(new Event('input',{bubbles:true}))})()");
 await poll(()=>js("document.querySelectorAll('button.lab-family').length===1&&document.querySelector('button.lab-family')?.textContent.includes('DateField')"),12000);
 await js("document.querySelector('button.lab-family')?.click()");
 const dateReady=await poll(()=>js("document.querySelector('.lab-stage-heading h2')?.textContent.startsWith('DateField')&&!!document.getElementById('lab-date-day')"),12000);
 check('twelfth DateField renders current real masked day month DateOnly and disabled fields',dateReady);
 const dateInitial=await js("(()=>{const ids=['lab-date-day','lab-date-month','lab-date-year','lab-date-only','lab-date-only-nullable','lab-date-range','lab-date-addon','lab-date-disabled'],n=ids.map(id=>document.getElementById(id)),cards=document.querySelector('.lab-date-grid');const dayShell=n[0]?.closest('.bui-field'),monthShell=n[1]?.closest('.bui-field'),yearShell=n[2]?.closest('.bui-field');return {count:cards?.children.length,inputs:n.map(x=>({tag:x?.tagName,type:x?.type,value:x?.value,dir:x?.dir,disabled:x?.disabled})),calendar:cards?.children[0]?.querySelectorAll('button').length,dayShell:dayShell?.className,monthShell:monthShell?.className,yearShell:yearShell?.className,startAddon:dayShell?.querySelector('.start-addon')?.textContent?.trim()}})()");
 check('DateField eight specimen cards render with expected values and disabled state',
  dateInitial.count===8&&dateInitial.inputs.length===8&&dateInitial.inputs.every(x=>x.tag==='INPUT'&&x.type==='text'&&x.dir==='ltr')&&dateInitial.inputs[0].value==='2026/10/18'&&dateInitial.inputs[1].value==='2026/10'&&dateInitial.inputs[2].value==='2026'&&dateInitial.inputs[3].value==='2026/10/18'&&dateInitial.inputs[4].value==='2026/10/18'&&dateInitial.inputs[5].value==='2026/10/18'&&dateInitial.inputs[6].value==='2026/10/18'&&dateInitial.inputs.slice(0,7).every(x=>!x.disabled)&&dateInitial.inputs[7].disabled&&dateInitial.inputs[7].value==='2026/10/18',dateInitial);
 check('DateField calendar trigger only appears for enabled day picker sample',
  dateInitial.calendar>=1,dateInitial.calendar);
 check('DateField day/medium/year samples expose StartAddon and Small/Medium/Large sizes',dateInitial.dayShell?.includes('small')&&dateInitial.monthShell?.includes('bui-field')&&!dateInitial.monthShell?.includes('small')&&!dateInitial.monthShell?.includes('large')&&dateInitial.yearShell?.includes('large')&&dateInitial.startAddon==='#',dateInitial);
 await js("(()=>{const el=document.getElementById('lab-date-day');el.focus();el.setSelectionRange(8,10)})()");
 await send('Input.insertText',{text:'19'});
 const dateTyped=await poll(()=>js("document.querySelector('.lab-date-day-status')?.textContent.trim()==='Day: 2026/10/19'&&document.getElementById('lab-date-day')?.value==='2026/10/19'"),12000);
 check('native date input mask keypress updates actual DateTime Blazor value to 2026/10/19',dateTyped);
 const disabledDate=await js("(()=>{const x=document.getElementById('lab-date-disabled');x?.focus();return {disabled:x?.disabled,focusDenied:document.activeElement!==x,value:x?.value}})()");
 check('disabled DateField actual MaskedField input rejects focus and preserves date',
  disabledDate.disabled&&disabledDate.focusDenied&&disabledDate.value==='2026/10/18',disabledDate);
 const dateCopy=await js("document.querySelector('.lab-source pre code')?.textContent");
 check('DateField copyable Razor has native day MonthSelect DateOnly and disabled samples',
  dateCopy?.includes('Mode="CalendarMode.MonthSelect"')&&dateCopy?.includes('DisplayCalendar="false"')&&dateCopy?.includes('CultureInfo.InvariantCulture')&&dateCopy?.includes('_labDateOnly')&&dateCopy?.includes('disabled />'),dateCopy);
 await js("(()=>{for(const [id,v] of [['lab-direction','rtl'],['lab-viewport','narrow']]){const x=document.getElementById(id);x.value=v;x.dispatchEvent(new Event('change',{bubbles:true}))}})()");
 await poll(()=>js("document.querySelector('.lab-canvas')?.dir==='rtl'&&document.querySelector('.lab-canvas')?.classList.contains('narrow')"),12000);
 const dateLayout=await js("(()=>{const g=document.querySelector('.lab-date-grid'),b=g.getBoundingClientRect(),a=[...g.children].map(x=>x.getBoundingClientRect()),s=getComputedStyle(g),statuses=[...g.querySelectorAll('p[role=status]')].map(x=>({lang:x.lang,dir:x.dir,direction:getComputedStyle(x).direction,align:getComputedStyle(x).textAlign}));return {cols:s.gridTemplateColumns,gap:parseFloat(s.rowGap),vgap:a.slice(1).map((x,i)=>x.top-a[i].bottom),within:a.every(x=>x.left>=b.left-1&&x.right<=b.right+1),canvas:document.querySelector('.lab-canvas').getBoundingClientRect().width,statuses}})()");
 check('RTL 320px DateField eight cards render in one nonoverlapping column with >=8px gap',
  dateLayout.cols.trim().split(/\s+/).length===1&&dateLayout.gap>=8&&dateLayout.vgap.every(x=>x>=8)&&dateLayout.within&&dateLayout.canvas<=320,dateLayout);
 check('RTL DateField four English status messages retain LTR direction with right alignment',
  dateLayout.statuses.length===4&&dateLayout.statuses.every(x=>x.lang==='en'&&x.dir==='ltr'&&x.direction==='ltr'&&['right','end'].includes(x.align)),dateLayout.statuses);
 await js("(()=>{for(const [id,v] of [['lab-direction','ltr'],['lab-viewport','wide']]){const x=document.getElementById(id);x.value=v;x.dispatchEvent(new Event('change',{bubbles:true}))}})()");
 await poll(()=>js("document.querySelector('.lab-canvas')?.dir==='ltr'&&!document.querySelector('.lab-canvas')?.classList.contains('narrow')"),12000);
 await js("(()=>{const e=document.getElementById('lab-search');Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(e,'');e.dispatchEvent(new Event('input',{bubbles:true}))})()");
 await poll(()=>js("document.querySelectorAll('button.lab-family').length===18"),12000); // Current TimeField API from #439; canonical zero-padded value formatting.
 // The focused #439 browser suite separately inspects current accessibility and validation behaviour.
 // Native Windows AT evidence remains a separate workflow gate.
 await js("(()=>{const e=document.getElementById('lab-search');Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(e,'TimeField');e.dispatchEvent(new Event('input',{bubbles:true}))})()");
 await poll(()=>js("document.querySelectorAll('button.lab-family').length===1&&document.querySelector('button.lab-family')?.textContent.includes('TimeField')"),12000);
 await js("document.querySelector('button.lab-family')?.click()");
 const timeReady=await poll(()=>js("document.querySelector('.lab-stage-heading h2')?.textContent.startsWith('TimeField')&&!!document.getElementById('lab-time-basic')"),12000);
 check('thirteenth TimeField renders real existing native masked TimeOnly/TimeSpan inputs',timeReady);
 const timeInitial=await js("(()=>{const ids=['lab-time-basic','lab-time-seconds','lab-time-span','lab-time-disabled'],n=ids.map(id=>document.getElementById(id));return {cards:document.querySelector('.lab-time-grid')?.children.length,inputs:n.map(x=>({tag:x?.tagName,type:x?.type,value:x?.value,dir:x?.dir,disabled:x?.disabled}))}})()");
 check('TimeField original TimeOnly minute seconds TimeSpan and disabled mask render',
  timeInitial.cards===4&&timeInitial.inputs.every(x=>x.tag==='INPUT'&&x.type==='text'&&x.dir==='ltr')&&timeInitial.inputs[0].value==='09:30'&&timeInitial.inputs[1].value==='14:25:06'&&timeInitial.inputs[2].value==='02:15'&&timeInitial.inputs[3].disabled&&timeInitial.inputs[3].value==='12:40',timeInitial);
 await js("(()=>{const x=document.getElementById('lab-time-basic');x.focus();x.setSelectionRange(x.value.length-2,x.value.length)})()");
 await send('Input.insertText',{text:'31'});
 // TimeField inherits BindValueEvent=onchange; commit with a real native Tab/blur.
 await send('Input.dispatchKeyEvent',{type:'keyDown',key:'Tab',code:'Tab',windowsVirtualKeyCode:9});
 await send('Input.dispatchKeyEvent',{type:'keyUp',key:'Tab',code:'Tab',windowsVirtualKeyCode:9});
 const timeEdited=await poll(()=>js("document.querySelector('.lab-time-basic-status')?.textContent.trim()==='Time: 09:31'&&document.getElementById('lab-time-basic')?.value==='09:31'"),12000);
 check('native masked TimeField text edit updates typed TimeOnly Blazor value 9:30 to 9:31',timeEdited);
 const timeDisabled=await js("(()=>{const x=document.getElementById('lab-time-disabled');x?.focus();return {disabled:x?.disabled,focusDenied:document.activeElement!==x,value:x?.value}})()");
 check('native disabled TimeField input cannot focus and retains independent value',
   timeDisabled.disabled&&timeDisabled.focusDenied&&timeDisabled.value==='12:40',timeDisabled);
 const timeCopy=await js("document.querySelector('.lab-source pre code')?.textContent");
 check('copyable TimeField Razor contains TimeOnly Seconds TimeSpan and disabled current API',
  timeCopy?.includes('_labTimeBasic')&&timeCopy?.includes(' Seconds />')&&timeCopy?.includes('_labTimeSpan')&&timeCopy?.includes('disabled />')&&timeCopy?.includes('TimeOnly _labTimeDisabled'),timeCopy);
 await js("(()=>{for(const [id,v] of [['lab-direction','rtl'],['lab-viewport','narrow']]){const e=document.getElementById(id);e.value=v;e.dispatchEvent(new Event('change',{bubbles:true}))}})()");
 await poll(()=>js("document.querySelector('.lab-canvas')?.dir==='rtl'&&document.querySelector('.lab-canvas')?.classList.contains('narrow')"),12000);
 const timeLayout=await js("(()=>{const g=document.querySelector('.lab-time-grid'),b=g.getBoundingClientRect(),a=[...g.children].map(x=>x.getBoundingClientRect()),s=getComputedStyle(g),n=[...g.querySelectorAll('p[role=status]')].map(x=>({lang:x.lang,dir:x.dir,direction:getComputedStyle(x).direction,align:getComputedStyle(x).textAlign}));return {columns:s.gridTemplateColumns,gap:parseFloat(s.rowGap),vertical:a.slice(1).map((x,i)=>x.top-a[i].bottom),within:a.every(x=>x.left>=b.left-1&&x.right<=b.right+1),canvas:document.querySelector('.lab-canvas').getBoundingClientRect().width,status:n}})()");
 check('RTL 320px TimeField four cards are one real separated non-overflow column',
  timeLayout.columns.trim().split(/\s+/).length===1&&timeLayout.gap>=8&&timeLayout.vertical.every(x=>x>=8)&&timeLayout.within&&timeLayout.canvas<=320,timeLayout);
 check('RTL TimeField English time status remains LTR but right aligned',
  timeLayout.status.length===1&&timeLayout.status.every(x=>x.lang==='en'&&x.dir==='ltr'&&x.direction==='ltr'&&['right','end'].includes(x.align)),timeLayout.status);
 await js("(()=>{for(const [id,v] of [['lab-direction','ltr'],['lab-viewport','wide']]){const e=document.getElementById(id);e.value=v;e.dispatchEvent(new Event('change',{bubbles:true}))}})()");
 await poll(()=>js("document.querySelector('.lab-canvas')?.dir==='ltr'&&!document.querySelector('.lab-canvas')?.classList.contains('narrow')"),12000);
 await js("(()=>{const e=document.getElementById('lab-search');Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(e,'');e.dispatchEvent(new Event('input',{bubbles:true}))})()");
 await poll(()=>js("document.querySelectorAll('button.lab-family').length===18"),12000);
 // Existing public MaskedField demo, not production v3 product implementation.
 await js("(()=>{const e=document.getElementById('lab-search');Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(e,'MaskedField');e.dispatchEvent(new Event('input',{bubbles:true}))})()");
 await poll(()=>js("document.querySelectorAll('button.lab-family').length===1&&document.querySelector('button.lab-family')?.textContent.includes('MaskedField')"),12000);
 await js("document.querySelector('button.lab-family')?.click()");
 const maskReady=await poll(()=>js("document.querySelector('.lab-stage-heading h2')?.textContent.startsWith('MaskedField')&&!!document.getElementById('lab-mask-code')"),12000);
 check('fourteenth MaskedField renders native regex digit and disabled specimens',maskReady);
 const maskStart=await js("(()=>({cards:document.querySelector('.lab-masked-grid')?.children.length,inputs:['lab-mask-code','lab-mask-digits','lab-mask-disabled'].map(id=>{const x=document.getElementById(id);return {tag:x?.tagName,type:x?.type,value:x?.value,disabled:x?.disabled}})}))()");
 check('MaskedField three current public inputs show independent initial values',
   maskStart.cards===3&&maskStart.inputs.every(x=>x.tag==='INPUT'&&x.type==='text')&&maskStart.inputs[0].value==='123-45'&&maskStart.inputs[1].value==='12'&&maskStart.inputs[2].value==='888'&&maskStart.inputs[2].disabled===true,maskStart);
 await js("(()=>{const x=document.getElementById('lab-mask-code');x.focus();x.setSelectionRange(x.value.length-2,x.value.length)})()");
 await send('Input.insertText',{text:'46'});
 const maskEdit=await poll(()=>js("document.querySelector('.lab-masked-status')?.textContent.trim()==='Code: 123-46'&&document.getElementById('lab-mask-code')?.value==='123-46'"),12000);
 check('native MaskedField regex input updates actual bound Blazor model',maskEdit);
 await js("(()=>{const x=document.getElementById('lab-mask-digits');x.focus();x.setSelectionRange(x.value.length,x.value.length)})()");
 await send('Input.insertText',{text:'۳'});
 const maskDigits=await poll(()=>js("document.querySelector('.lab-masked-digits-status')?.textContent.trim()==='Digits: 123'&&document.getElementById('lab-mask-digits')?.value==='123'"),12000);
 check('native Persian digit becomes ASCII through MaskedField AsciiDigits',maskDigits);
 const maskDisabled=await js("(()=>{const x=document.getElementById('lab-mask-disabled');x.focus();return {disabled:x.disabled,focusDenied:document.activeElement!==x,value:x.value}})()");
 check('disabled MaskedField denies native focus and retains its own value',maskDisabled.disabled&&maskDisabled.focusDenied&&maskDisabled.value==='888',maskDisabled);
 const maskRazor=await js("document.querySelector('.lab-source pre code')?.textContent");
 check('copyable MaskedField Razor contains regex AsciiDigits and disabled examples',
   maskRazor?.includes('_labMaskedCode')&&maskRazor?.includes('AsciiDigits')&&maskRazor?.includes('disabled />'),maskRazor);
 await js("(()=>{for(const [id,v] of [['lab-direction','rtl'],['lab-viewport','narrow'],['lab-density','compact']]){const x=document.getElementById(id);x.value=v;x.dispatchEvent(new Event('change',{bubbles:true}))}})()");
 await poll(()=>js("document.querySelector('.lab-canvas')?.dir==='rtl'&&document.querySelector('.lab-canvas')?.classList.contains('narrow')&&document.querySelector('.lab-canvas')?.classList.contains('compact')"),12000);
 const maskLayout=await js("(()=>{const g=document.querySelector('.lab-masked-grid'),b=g.getBoundingClientRect(),a=[...g.children].map(x=>x.getBoundingClientRect()),css=getComputedStyle(g),st=[...g.querySelectorAll('p[role=status]')].map(x=>({lang:x.lang,dir:x.dir,align:getComputedStyle(x).textAlign}));return {columns:css.gridTemplateColumns,rowGap:parseFloat(css.rowGap),gaps:a.slice(1).map((x,i)=>x.top-a[i].bottom),within:a.every(x=>x.left>=b.left-1&&x.right<=b.right+1),canvas:document.querySelector('.lab-canvas').getBoundingClientRect().width,statuses:st}})()");
 check('RTL 320px compact MaskedField cards keep 8px separation without overflow',
   maskLayout.columns.trim().split(/\s+/).length===1&&maskLayout.rowGap>=8&&maskLayout.gaps.every(x=>x>=8)&&maskLayout.within&&maskLayout.canvas<=320,maskLayout);
 check('RTL masked status stays right aligned with logical LTR English text',
   maskLayout.statuses.length===2&&maskLayout.statuses.every(x=>x.lang==='en'&&x.dir==='ltr'&&['right','end'].includes(x.align)),maskLayout.statuses);
 await js("(()=>{for(const [id,v] of [['lab-direction','ltr'],['lab-viewport','wide'],['lab-density','normal']]){const x=document.getElementById(id);x.value=v;x.dispatchEvent(new Event('change',{bubbles:true}))}})()");
 await poll(()=>js("document.querySelector('.lab-canvas')?.dir==='ltr'&&!document.querySelector('.lab-canvas')?.classList.contains('narrow')&&!document.querySelector('.lab-canvas')?.classList.contains('compact')"),12000);
 await js("(()=>{const e=document.getElementById('lab-search');Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(e,'');e.dispatchEvent(new Event('input',{bubbles:true}))})()");




 // 18th existing FileSelect: native Blazor InputFile, no fake upload component or private user files.
 await js("(()=>{const e=document.getElementById('lab-search');Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(e,'FileSelect');e.dispatchEvent(new Event('input',{bubbles:true}))})()");
 await poll(()=>js("document.querySelectorAll('button.lab-family').length===1&&document.querySelector('button.lab-family')?.textContent.includes('FileSelect')"),12000);
 await js("document.querySelector('button.lab-family')?.click()");
 const fileReady=await poll(()=>js("document.querySelector('.lab-stage-heading h2')?.textContent.startsWith('FileSelect')&&!!document.getElementById('lab-file-single')"),12000);
 check('eighteenth real FileSelect renders three current public InputFile specimens',fileReady);
 const fileInitial=await js("(()=>{const a=['lab-file-single','lab-file-multi','lab-file-disabled'].map(id=>document.getElementById(id));return {roots:a.map(x=>x?.className),input:a.map(x=>{const v=x?.querySelector('input[type=file]');return {type:v?.type,multiple:v?.multiple,accept:v?.accept}}),disabledButton:!!a[2]?.querySelector('button[disabled]'),statuses:[document.querySelector('.lab-file-single-status')?.textContent.trim(),document.querySelector('.lab-file-multi-status')?.textContent.trim()]}})()");
 check('FileSelect native multiple from MaxFiles plus Accept hint disabled button and independent initial status',
  fileInitial.roots.every(x=>x?.includes('bui-file-select'))&&
  JSON.stringify(fileInitial.input.map(x=>x.multiple))===JSON.stringify([false,true,false])&&
  JSON.stringify(fileInitial.input.map(x=>x.accept))===JSON.stringify(['.txt','.txt,.md','.png'])&&
  fileInitial.disabledButton&&fileInitial.statuses.every(x=>x==='Files: 0; names: none'),fileInitial);
 await send('DOM.enable');
 const setTestFiles=async(selector,paths)=>{
   const root=await send('DOM.getDocument',{depth:1});
   const q=await send('DOM.querySelector',{nodeId:root.root.nodeId,selector});
   if(!q.nodeId)throw Error('Real Blazor file input missing: '+selector);
   await send('DOM.setFileInputFiles',{nodeId:q.nodeId,files:paths});
 };
 const fixtureOne=fileURLToPath(new URL('./fixtures/bluent-421-upload-one.txt',import.meta.url));
 const fixtureTwo=fileURLToPath(new URL('./fixtures/bluent-421-upload-two.md',import.meta.url));
 const fixtureThree=fileURLToPath(new URL('./fixtures/bluent-421-upload-three.txt',import.meta.url));
 await setTestFiles('#lab-file-single input[type=file]',[fixtureOne]);
 const fileSingle=await poll(()=>js("(()=>{const s=document.querySelector('.lab-file-single-status')?.textContent?.trim();const n=document.querySelector('#lab-file-single .files')?.textContent;return s==='Files: 1; names: bluent-421-upload-one.txt'&&n?.includes('bluent-421-upload-one.txt')})()"),15000);
 check('actual native synthetic text attachment updates FileSelect single file and Blazor OnChange',fileSingle);
 await setTestFiles('#lab-file-multi input[type=file]',[fixtureOne,fixtureTwo]);
 const fileMulti=await poll(()=>js("(()=>{const s=document.querySelector('.lab-file-multi-status')?.textContent?.trim();const n=document.querySelector('#lab-file-multi .files')?.textContent;return s==='Files: 2; names: bluent-421-upload-one.txt, bluent-421-upload-two.md'&&n?.includes('bluent-421-upload-one.txt')&&n?.includes('bluent-421-upload-two.md')})()"),15000);
 check('actual two native synthetic uploads bind MaxFiles=2 names into Blazor and render file Cards',fileMulti);
 const fileCards=await js("(()=>{const f=document.querySelector('#lab-file-multi .files'),s=getComputedStyle(f),r=[...f.children].map(x=>x.getBoundingClientRect());return {count:r.length,gap:parseFloat(s.rowGap),distance:r.length===2?r[1].top-r[0].bottom:null,within:r.every(x=>x.left>=f.getBoundingClientRect().left-1&&x.right<=f.getBoundingClientRect().right+1),singleRemove:!!document.querySelector('#lab-file-single .files button'),singleRemoveLabel:document.querySelector('#lab-file-single .files button')?.getAttribute('aria-label')||'',singleChooser:!!document.querySelector('#lab-file-single .content>button'),singleChooserDisabled:!!document.querySelector('#lab-file-single .content>button[disabled]'),singleInputDisabled:!!document.querySelector('#lab-file-single input[type=file][disabled]'),multiChooser:!!document.querySelector('#lab-file-multi .content>button'),multiChooserDisabled:!!document.querySelector('#lab-file-multi .content>button[disabled]'),multiInputDisabled:!!document.querySelector('#lab-file-multi input[type=file][disabled]')}})()");
 await js("document.querySelector('#lab-file-multi .files button')?.click()");
 const multiRemoved=await poll(()=>js("(()=>{const s=document.querySelector('.lab-file-multi-status')?.textContent?.trim();const n=document.querySelector('#lab-file-multi .files')?.textContent;const e=document.querySelector('.lab-file-multi-events')?.textContent?.trim();const i=document.querySelector('#lab-file-multi input[type=file]');return s==='Files: 1; names: bluent-421-upload-two.md'&&n?.includes('bluent-421-upload-two.md')&&e==='Selected callbacks: 2; removed callbacks: 1'&&i&&!i.multiple&&!i.disabled})()"),12000);
 check('FileSelect removal frees exactly one aggregate slot and invokes one ordered removal callback',multiRemoved);
 await js("document.querySelector('#lab-file-multi input[type=file]').multiple=true" );
 await setTestFiles('#lab-file-multi input[type=file]',[fixtureOne,fixtureThree]);
 const overflowRejected=await poll(()=>js("(()=>{const s=document.querySelector('.lab-file-multi-status')?.textContent?.trim();const n=document.querySelector('#lab-file-multi .files')?.textContent;const e=document.querySelector('.lab-file-multi-events')?.textContent?.trim();const alert=document.querySelector('#lab-file-multi [role=alert]')?.textContent?.trim();return s==='Files: 1; names: bluent-421-upload-two.md'&&n?.includes('bluent-421-upload-two.md')&&!n?.includes('bluent-421-upload-one.txt')&&!n?.includes('bluent-421-upload-three.txt')&&e==='Selected callbacks: 2; removed callbacks: 1'&&alert?.includes('up to 2')})()"),15000);
 check('FileSelect rejects an over-capacity follow-up batch atomically, preserves the old file and emits no selection callbacks',overflowRejected);
 await setTestFiles('#lab-file-multi input[type=file]',[fixtureThree]);
 const capacityRestored=await poll(()=>js("(()=>{const s=document.querySelector('.lab-file-multi-status')?.textContent?.trim();const n=document.querySelector('#lab-file-multi .files')?.textContent;const e=document.querySelector('.lab-file-multi-events')?.textContent?.trim();return s==='Files: 2; names: bluent-421-upload-two.md, bluent-421-upload-three.txt'&&n?.includes('bluent-421-upload-three.txt')&&e==='Selected callbacks: 3; removed callbacks: 1'&&!document.querySelector('#lab-file-multi [role=alert]')})()"),15000);
 check('FileSelect accepts the one remaining slot after an atomic rejection and awaits its selected callback',capacityRestored);
 check('selected file Cards keep >=8px separation, single mode permits replacement and full multi mode disables chooser',
  fileCards.count===2&&fileCards.gap>=8&&fileCards.distance>=8&&fileCards.within&&fileCards.singleRemove&&
  fileCards.singleChooser&&!fileCards.singleChooserDisabled&&!fileCards.singleInputDisabled&&fileCards.multiChooser&&fileCards.multiChooserDisabled&&fileCards.multiInputDisabled&&fileCards.singleRemoveLabel.includes('bluent-421-upload-one.txt'),fileCards);
 await js("document.querySelector('#lab-file-single .files button')?.click()");
 const fileRemoved=await poll(()=>js("document.querySelector('.lab-file-single-status')?.textContent.trim()==='Files: 0; names: none'&&!!document.querySelector('#lab-file-single .content>button')"),12000);
 check('real FileSelect native Card remove restores single slot and OnChange empty model',fileRemoved);
 const fileRazor=await js("document.querySelector('.lab-source pre code')?.textContent");
 check('copyable public FileSelect Razor uses MaxFiles not removed Multiple API and real callbacks',
  fileRazor?.includes('MaxFiles="1"')&&fileRazor?.includes('MaxFiles="2"')&&
  fileRazor?.includes('OnChange="OnLabSingleFilesChanged"')&&fileRazor?.includes('ShowFileInfo="false"')&&
  !fileRazor?.includes('<FileSelect Multiple'),fileRazor);
 await js("(()=>{for(const [id,v] of [['lab-direction','rtl'],['lab-viewport','narrow'],['lab-density','compact']]){const x=document.getElementById(id);x.value=v;x.dispatchEvent(new Event('change',{bubbles:true}))}})()");
 await poll(()=>js("document.querySelector('.lab-canvas')?.dir==='rtl'&&document.querySelector('.lab-canvas')?.classList.contains('narrow')&&document.querySelector('.lab-canvas')?.classList.contains('compact')"),12000);
 const fileLayout=await js("(()=>{const g=document.querySelector('.lab-file-grid'),b=g.getBoundingClientRect(),a=[...g.children].map(x=>x.getBoundingClientRect()),s=getComputedStyle(g),sts=[...g.querySelectorAll('p.lab-file-single-status, p.lab-file-multi-status')].map(x=>({dir:x.dir,lang:x.lang,align:getComputedStyle(x).textAlign}));return {columns:s.gridTemplateColumns,gap:parseFloat(s.rowGap),distances:a.slice(1).map((x,i)=>x.top-a[i].bottom),within:a.every(x=>x.left>=b.left-1&&x.right<=b.right+1),canvas:document.querySelector('.lab-canvas').getBoundingClientRect().width,statuses:sts}})()");
 check('RTL 320px compact FileSelect three Cards stack with >=8px separation without overflow',
   fileLayout.columns.trim().split(/\s+/).length===1&&fileLayout.gap>=8&&fileLayout.distances.every(x=>x>=8)&&fileLayout.within&&fileLayout.canvas<=320,fileLayout);
 check('RTL native FileSelect filenames stay logical LTR while right-aligned',
   fileLayout.statuses.length===2&&fileLayout.statuses.every(x=>x.dir==='ltr'&&x.lang==='en'&&['right','end'].includes(x.align)),fileLayout.statuses);
 await js("(()=>{for(const [id,v] of [['lab-direction','ltr'],['lab-viewport','wide'],['lab-density','normal']]){const x=document.getElementById(id);x.value=v;x.dispatchEvent(new Event('change',{bubbles:true}))}})()");
 await poll(()=>js("document.querySelector('.lab-canvas')?.dir==='ltr'&&!document.querySelector('.lab-canvas')?.classList.contains('narrow')&&!document.querySelector('.lab-canvas')?.classList.contains('compact')"),12000);
 await js("(()=>{const e=document.getElementById('lab-search');Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(e,'');e.dispatchEvent(new Event('input',{bubbles:true}))})()");
 // 17th current source RangeSlider<TValue> with two real independent ValueRange<T> bindings.
 await js("(()=>{const e=document.getElementById('lab-search');Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(e,'RangeSlider');e.dispatchEvent(new Event('input',{bubbles:true}))})()");
 await poll(()=>js("document.querySelectorAll('button.lab-family').length===1&&document.querySelector('button.lab-family')?.textContent.includes('RangeSlider')"),12000);
 await js("document.querySelector('button.lab-family')?.click()");
 const rangeReady=await poll(()=>js("document.querySelector('.lab-stage-heading h2')?.textContent.startsWith('RangeSlider')&&!!document.getElementById('lab-range-int')"),12000);
 check('seventeenth actual source RangeSlider renders both public generic two-thumb specimens',rangeReady);
 const rangeBefore=await js("(()=>{const a=['lab-range-int','lab-range-decimal'].map(id=>document.getElementById(id));return {classes:a.map(x=>x?.className),rails:a.map(x=>x?.querySelector('.rail')?.getBoundingClientRect().width),thumbs:a.map(x=>x?.querySelectorAll('.thumb').length),sizes:a.map(x=>x?.style.getPropertyValue('--thumb-size')?.trim()),statuses:[document.querySelector('.lab-range-int-status')?.textContent.trim(),document.querySelector('.lab-range-decimal-status')?.textContent.trim()]}})()");
 check('RangeSlider true ValueRange int/decimal and public ThumbSize initialize two native thumb geometries',
  rangeBefore.classes.every(x=>x?.includes('bui-range-slider'))&&rangeBefore.rails.every(x=>x>50)&&
  JSON.stringify(rangeBefore.thumbs)===JSON.stringify([2,2])&&JSON.stringify(rangeBefore.sizes)===JSON.stringify(['20px','28px'])&&
  JSON.stringify(rangeBefore.statuses)===JSON.stringify(['Range: 20 to 80','Range: 1.5 to 7.5']),rangeBefore);
 if(renderMode==='WebAssembly') {
   // Same real CDP pointer source path as Slider. ScreenX/DOM rect precision remains unaccepted (#442/#443).
   const intRangeClick=await js("(()=>{const r=document.querySelector('#lab-range-int>.rail').getBoundingClientRect();return {x:Math.round(r.left+r.width*.10),y:Math.round(r.top+r.height/2)}})()");
   await send('Input.dispatchMouseEvent',{type:'mousePressed',x:intRangeClick.x,y:intRangeClick.y,button:'left',clickCount:1});
   await wait(350);
   await send('Input.dispatchMouseEvent',{type:'mouseReleased',x:intRangeClick.x,y:intRangeClick.y,button:'left',clickCount:1});
   const intRangeChanged=await poll(()=>js("(()=>{const s=document.querySelector('.lab-range-int-status')?.textContent?.trim();const a=s?.match(/^Range: (-?\\d+) to (-?\\d+)$/);return a&&Number(a[1])>=0&&Number(a[1])<=100&&Number(a[2])>=0&&Number(a[2])<=100&&s!=='Range: 20 to 80'})()"),12000);
   check('real CDP pointer updates current int ValueRange via RangeSlider ValueChanged in WASM',intRangeChanged);
   const decimalRangeClick=await js("(()=>{const r=document.querySelector('#lab-range-decimal>.rail').getBoundingClientRect();return {x:Math.round(r.left+r.width*.83),y:Math.round(r.top+r.height/2)}})()");
   await send('Input.dispatchMouseEvent',{type:'mousePressed',x:decimalRangeClick.x,y:decimalRangeClick.y,button:'left',clickCount:1});
   await wait(350);
   await send('Input.dispatchMouseEvent',{type:'mouseReleased',x:decimalRangeClick.x,y:decimalRangeClick.y,button:'left',clickCount:1});
   const decimalRangeChanged=await poll(()=>js("(()=>{const s=document.querySelector('.lab-range-decimal-status')?.textContent?.trim();const a=s?.match(/^Range: (-?[\\d.]+) to (-?[\\d.]+)$/);return a&&Number(a[1])>=0&&Number(a[1])<=10&&Number(a[2])>=0&&Number(a[2])<=10&&s!=='Range: 1.5 to 7.5'})()"),12000);
   check('real CDP pointer updates current decimal ValueRange via RangeSlider ValueChanged in WASM',decimalRangeChanged);
 } else {
   console.log('QA KNOWN GAP #443: InteractiveServer RangeSlider pointer ValueChanged NOT asserted; #442 sibling Slider Server pointer regression outstanding.');
 }
 const rangeCopy=await js("document.querySelector('.lab-source pre code')?.textContent");
 check('RangeSlider copyable Razor contains real ValueRange<int>/decimal binding plus Min Max ThumbSize',
   rangeCopy?.includes('Min="0" Max="100" ThumbSize="20"')&&rangeCopy?.includes('Min="0" Max="10" ThumbSize="28"')&&
   rangeCopy?.includes('ValueRange<int>')&&rangeCopy?.includes('ValueRange<decimal>'),rangeCopy);
 await js("(()=>{for(const [id,v] of [['lab-direction','rtl'],['lab-viewport','narrow'],['lab-density','compact']]){const x=document.getElementById(id);x.value=v;x.dispatchEvent(new Event('change',{bubbles:true}))}})()");
 await poll(()=>js("document.querySelector('.lab-canvas')?.dir==='rtl'&&document.querySelector('.lab-canvas')?.classList.contains('narrow')&&document.querySelector('.lab-canvas')?.classList.contains('compact')"),12000);
 const rangeLayout=await js("(()=>{const g=document.querySelector('.lab-range-grid'),b=g.getBoundingClientRect(),a=[...g.children].map(x=>x.getBoundingClientRect()),s=getComputedStyle(g),rails=[...g.querySelectorAll('.rail')].map(x=>x.getBoundingClientRect()),st=[...g.querySelectorAll('p[role=status]')].map(x=>({dir:x.dir,lang:x.lang,align:getComputedStyle(x).textAlign}));return {columns:s.gridTemplateColumns,rowGap:parseFloat(s.rowGap),cardGaps:a.slice(1).map((x,i)=>x.top-a[i].bottom),within:a.every(x=>x.left>=b.left-1&&x.right<=b.right+1),railWithin:rails.every(x=>x.left>=b.left-1&&x.right<=b.right+1),canvas:document.querySelector('.lab-canvas').getBoundingClientRect().width,statuses:st}})()");
 check('RTL 320px compact RangeSlider two separate cards keep >=8px gap and both rails inside bounds',
   rangeLayout.columns.trim().split(/\s+/).length===1&&rangeLayout.rowGap>=8&&rangeLayout.cardGaps.every(x=>x>=8)&&
   rangeLayout.within&&rangeLayout.railWithin&&rangeLayout.canvas<=320,rangeLayout);
 check('RTL RangeSlider English bound range labels remain LTR and right-aligned',
   rangeLayout.statuses.length===2&&rangeLayout.statuses.every(x=>x.dir==='ltr'&&x.lang==='en'&&['right','end'].includes(x.align)),rangeLayout.statuses);
 await js("(()=>{for(const [id,v] of [['lab-direction','ltr'],['lab-viewport','wide'],['lab-density','normal']]){const x=document.getElementById(id);x.value=v;x.dispatchEvent(new Event('change',{bubbles:true}))}})()");
 await poll(()=>js("document.querySelector('.lab-canvas')?.dir==='ltr'&&!document.querySelector('.lab-canvas')?.classList.contains('narrow')&&!document.querySelector('.lab-canvas')?.classList.contains('compact')"),12000);
 await js("(()=>{const e=document.getElementById('lab-search');Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(e,'');e.dispatchEvent(new Event('input',{bubbles:true}))})()");
 // 16th public Slider is a source-driven pointer component, not an accessible native range.
 await js("(()=>{const e=document.getElementById('lab-search');Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(e,'Slider');e.dispatchEvent(new Event('input',{bubbles:true}))})()");
 await poll(()=>js("(()=>{const a=[...document.querySelectorAll('button.lab-family')];return a.length===2&&a.some(x=>x.textContent.includes('RangeSlider'))&&a.some(x=>x.textContent.includes('Slider')&&!x.textContent.includes('RangeSlider'))})()"),12000);
 await js("[...document.querySelectorAll('button.lab-family')].find(x=>x.textContent.includes('Slider')&&!x.textContent.includes('RangeSlider'))?.click()");
 const sliderReady=await poll(()=>js("document.querySelector('.lab-stage-heading h2')?.textContent.startsWith('Slider')&&!!document.getElementById('lab-slider-int')"),12000);
 check('sixteenth existing Slider renders two real numeric source component specimens',sliderReady);
 const sliderBefore=await js("(()=>{const a=['lab-slider-int','lab-slider-double'].map(id=>document.getElementById(id));return {classes:a.map(x=>x?.className),rails:a.map(x=>x?.querySelector('.rail')?.getBoundingClientRect().width),styles:a.map(x=>x?.style.getPropertyValue('--thumb-size').trim()),values:[document.querySelector('.lab-slider-int-status')?.textContent.trim(),document.querySelector('.lab-slider-double-status')?.textContent.trim()]}})()");
 check('Slider original int/double bindings and public ThumbSize emit real geometry',
  sliderBefore.classes.every(x=>x?.includes('bui-slider'))&&sliderBefore.rails.every(x=>x>60)&&
  JSON.stringify(sliderBefore.styles)===JSON.stringify(['20px','28px'])&&
  JSON.stringify(sliderBefore.values)===JSON.stringify(['Value: -15','Value: 4.0']),sliderBefore);
 if(renderMode==='WebAssembly') {
 const sliderIntPoint=await js("(()=>{const rail=document.querySelector('#lab-slider-int .control > .rail');if(!rail)throw new Error('Slider integer control rail missing from current component DOM');const r=rail.getBoundingClientRect();return {x:Math.round(r.left+r.width*.75),y:Math.round(r.top+r.height/2)}})()");
 await send('Input.dispatchMouseEvent',{type:'mousePressed',x:sliderIntPoint.x,y:sliderIntPoint.y,button:'left',clickCount:1});
 await wait(350); // real human-duration press permits InteractiveServer async pointerdown dispatch
 await send('Input.dispatchMouseEvent',{type:'mouseReleased',x:sliderIntPoint.x,y:sliderIntPoint.y,button:'left',clickCount:1});
 const sliderIntValue=await poll(()=>js("(()=>{const s=document.querySelector('.lab-slider-int-status')?.textContent?.trim();const v=Number(s?.replace('Value: ','')||'NaN');return Number.isFinite(v)&&v>=-50&&v<=50&&v!==-15})()"),12000);
 check('real CDP pointer activation changes generic integer Slider and invokes Blazor ValueChanged',sliderIntValue);
 const sliderDoublePoint=await js("(()=>{const rail=document.querySelector('#lab-slider-double .control > .rail');if(!rail)throw new Error('Slider double control rail missing from current component DOM');const r=rail.getBoundingClientRect();return {x:Math.round(r.left+r.width*.20),y:Math.round(r.top+r.height/2)}})()");
 await send('Input.dispatchMouseEvent',{type:'mousePressed',x:sliderDoublePoint.x,y:sliderDoublePoint.y,button:'left',clickCount:1});
 await wait(350);
 await send('Input.dispatchMouseEvent',{type:'mouseReleased',x:sliderDoublePoint.x,y:sliderDoublePoint.y,button:'left',clickCount:1});
 const sliderDoubleValue=await poll(()=>js("(()=>{const s=document.querySelector('.lab-slider-double-status')?.textContent?.trim();const v=Number(s?.replace('Value: ','')||'NaN');return Number.isFinite(v)&&v>=0&&v<=10&&Math.abs(v-4)>0.1})()"),12000);
 check('real CDP pointer activation changes generic double Slider bound value',sliderDoubleValue);
 } else {
   // This is a consciously unverified interaction path, not a passed test.
   // Source Slider ScreenX/DOM interop pointer binding did not change the
   // bound value in a real published InteractiveServer run on 2026-10-19.
   // Keep a render/layout smoke only and retain the finding under #442.
   console.log('QA KNOWN GAP #442: InteractiveServer Slider pointer binding not asserted; actual CDP press returned unchanged bound value (-15).');
 }
 const sliderCopy=await js("document.querySelector('.lab-source pre code')?.textContent");
 check('copyable Slider public Razor demonstrates typed Min Max ThumbSize and ValueChanged binding',
  sliderCopy?.includes('Min="-50" Max="50" ThumbSize="20"')&&sliderCopy?.includes('Min="0.0" Max="10.0" ThumbSize="28"')&&sliderCopy?.includes('@bind-Value="_labSliderInt"')&&sliderCopy?.includes('_labSliderDouble'),sliderCopy);
 await js("(()=>{for(const [id,v] of [['lab-direction','rtl'],['lab-viewport','narrow'],['lab-density','compact']]){const x=document.getElementById(id);x.value=v;x.dispatchEvent(new Event('change',{bubbles:true}))}})()");
 await poll(()=>js("document.querySelector('.lab-canvas')?.dir==='rtl'&&document.querySelector('.lab-canvas')?.classList.contains('narrow')&&document.querySelector('.lab-canvas')?.classList.contains('compact')"),12000);
 const sliderLayout=await js("(()=>{const g=document.querySelector('.lab-slider-grid'),b=g.getBoundingClientRect(),a=[...g.children].map(x=>x.getBoundingClientRect()),s=getComputedStyle(g),rails=[...g.querySelectorAll('.rail')].map(x=>x.getBoundingClientRect()),sts=[...g.querySelectorAll('p[role=status]')].map(x=>({dir:x.dir,lang:x.lang,align:getComputedStyle(x).textAlign}));return {columns:s.gridTemplateColumns,gap:parseFloat(s.rowGap),vertical:a.slice(1).map((x,i)=>x.top-a[i].bottom),within:a.every(x=>x.left>=b.left-1&&x.right<=b.right+1),rails:rails.map(x=>({l:x.left,r:x.right})),railWithin:rails.every(x=>x.left>=b.left-1&&x.right<=b.right+1),canvas:document.querySelector('.lab-canvas').getBoundingClientRect().width,statuses:sts}})()");
 check('RTL 320px compact Slider cards have >=8px gap and rails never overflow',
  sliderLayout.columns.trim().split(/\\s+/).length===1&&sliderLayout.gap>=8&&sliderLayout.vertical.every(x=>x>=8)&&sliderLayout.within&&sliderLayout.railWithin&&sliderLayout.canvas<=320,sliderLayout);
 check('RTL Slider English status remains logical LTR but is right-aligned',
  sliderLayout.statuses.length===2&&sliderLayout.statuses.every(x=>x.dir==='ltr'&&x.lang==='en'&&['right','end'].includes(x.align)),sliderLayout.statuses);
 await js("(()=>{for(const [id,v] of [['lab-direction','ltr'],['lab-viewport','wide'],['lab-density','normal']]){const x=document.getElementById(id);x.value=v;x.dispatchEvent(new Event('change',{bubbles:true}))}})()");
 await poll(()=>js("document.querySelector('.lab-canvas')?.dir==='ltr'&&!document.querySelector('.lab-canvas')?.classList.contains('narrow')&&!document.querySelector('.lab-canvas')?.classList.contains('compact')"),12000);
 await js("(()=>{const e=document.getElementById('lab-search');Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(e,'');e.dispatchEvent(new Event('input',{bubbles:true}))})()");
 // 15th current OtpField uses the bundled Bluent JS interop and real native editable cells.
 await js("(()=>{const e=document.getElementById('lab-search');Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(e,'OtpField');e.dispatchEvent(new Event('input',{bubbles:true}))})()");
 await poll(()=>js("document.querySelectorAll('button.lab-family').length===1&&document.querySelector('button.lab-family')?.textContent.includes('OtpField')"),12000);
 await js("document.querySelector('button.lab-family')?.click()");
 const otpReady=await poll(()=>js("document.querySelector('.lab-stage-heading h2')?.textContent.startsWith('OtpField')&&!!document.getElementById('lab-otp-code')"),12000);
 check('fifteenth native OtpField scenario renders three genuine JS-backed specimens',otpReady);
 const otpInitial=await js("(()=>{const w=['lab-otp-code','lab-otp-secret','lab-otp-auto'].map(id=>document.getElementById(id)),groups=w.map(x=>x?.querySelector('.otp')),cells=groups.map(g=>[...(g?.querySelectorAll('input.otp-cell-input')||[])]);return {counts:cells.map(x=>x.length),kinds:cells.map(x=>x.map(y=>y.type)),blazorEvents:groups.map(x=>x?.getAttribute('data-otp-blazor-event')),autoSubmit:groups.map(x=>x?.getAttribute('data-otp-auto-submit')),hidden:groups.map(x=>document.getElementById(x?.getAttribute('data-otp-hidden'))?.type),initialized:groups.map(x=>x?.__otpInited===true)}})()");
 check('OtpField source Length 4/6/3 Password AutoSubmit and hidden binding match actual runtime DOM',
   JSON.stringify(otpInitial.counts)===JSON.stringify([4,6,3])&&
   otpInitial.kinds[0].every(x=>x==='text')&&otpInitial.kinds[1].every(x=>x==='password')&&
   otpInitial.kinds[2].every(x=>x==='text')&&otpInitial.blazorEvents.every(x=>x==='oninput')&&
   JSON.stringify(otpInitial.autoSubmit)===JSON.stringify(['false','false','true'])&&
   otpInitial.hidden.every(x=>x==='hidden'),otpInitial);
 const otpInitialized=await poll(()=>js("['lab-otp-code','lab-otp-secret','lab-otp-auto'].every(id=>document.getElementById(id)?.querySelector('.otp')?.__otpInited===true)"),12000);
 check('existing OtpField initializes its real JS interop on all three independent instances',otpInitialized);
 await js("document.querySelector('#lab-otp-code .otp-cell-input')?.focus()");
 await send('Input.insertText',{text:'1'});
 await send('Input.insertText',{text:'2'});
 const otpEdit=await poll(()=>js("document.querySelector('.lab-otp-code-status')?.textContent.trim()==='Code: 12'&&document.querySelector('#lab-otp-code input[type=hidden]')?.value==='12'"),12000);
 check('real native digit input and JS focus advance bind 12 into Blazor Value',otpEdit);
 const otpFocus=await js("(()=>{const x=document.activeElement;return {index:x?.getAttribute('data-idx'),inside:!!x?.closest('#lab-otp-code')}})()");
 check('OTP JS automatically advances keyboard focus to the third digit',otpFocus.inside&&otpFocus.index==='2',otpFocus);
 await js("document.querySelector('#lab-otp-auto .otp-cell-input')?.focus()");
 await send('Input.insertText',{text:'3'});
 await send('Input.insertText',{text:'4'});
 await send('Input.insertText',{text:'5'});
 const otpSubmitted=await poll(()=>js("(()=>{const s=document.querySelector('.lab-otp-auto-status')?.textContent?.trim();const hidden=document.querySelector('#lab-otp-auto input[type=hidden]');return s==='Entered digits: 3; submissions: 1'&&hidden?.value==='345'})()"),12000);
 check('complete native three-digit OTP AutoSubmit invokes its actual Blazor form handler once',otpSubmitted);
 const otpNoDuplicate=await js("document.querySelector('.lab-otp-auto-status')?.textContent.trim()==='Entered digits: 3; submissions: 1'");
 check('OtpField auto-submit has no duplicate submit callback after completion',otpNoDuplicate);

 const otpCopy=await js("document.querySelector('.lab-source pre code')?.textContent");
 check('copyable OTP Razor shows real Length Password AutoSubmit and oninput binding',
   otpCopy?.includes('Length="4"')&&otpCopy?.includes('Length="6" Password')&&otpCopy?.includes('Length="3" AutoSubmit')&&otpCopy?.includes('BindValueEvent="oninput"'),otpCopy);
 await js("(()=>{for(const [id,v] of [['lab-direction','rtl'],['lab-viewport','narrow'],['lab-density','compact']]){const x=document.getElementById(id);x.value=v;x.dispatchEvent(new Event('change',{bubbles:true}))}})()");
 await poll(()=>js("document.querySelector('.lab-canvas')?.dir==='rtl'&&document.querySelector('.lab-canvas')?.classList.contains('narrow')&&document.querySelector('.lab-canvas')?.classList.contains('compact')"),12000);
 const otpLayout=await js("(()=>{const g=document.querySelector('.lab-otp-grid'),b=g.getBoundingClientRect(),a=[...g.children].map(x=>x.getBoundingClientRect()),css=getComputedStyle(g),cells=[...g.querySelectorAll('.otp-cell-input')].map(x=>x.getBoundingClientRect()),st=[...g.querySelectorAll('p[role=status]')].map(x=>({dir:x.dir,lang:x.lang,align:getComputedStyle(x).textAlign}));return {cols:css.gridTemplateColumns,gap:parseFloat(css.rowGap),vertical:a.slice(1).map((x,i)=>x.top-a[i].bottom),within:a.every(x=>x.left>=b.left-1&&x.right<=b.right+1),cellWithin:cells.every(x=>x.left>=b.left-1&&x.right<=b.right+1),canvas:document.querySelector('.lab-canvas').getBoundingClientRect().width,status:st}})()");
 check('RTL 320px compact OTP cards and all digit inputs stay within column with >=8px gap',
   otpLayout.cols.trim().split(/\\s+/).length===1&&otpLayout.gap>=8&&otpLayout.vertical.every(x=>x>=8)&&otpLayout.within&&otpLayout.cellWithin&&otpLayout.canvas<=320,otpLayout);
 check('RTL OTP English bound status stays LTR while its card is right-aligned',
   otpLayout.status.length===3&&otpLayout.status.every(x=>x.lang==='en'&&x.dir==='ltr'&&['right','end'].includes(x.align)),otpLayout.status);
 await js("(()=>{for(const [id,v] of [['lab-direction','ltr'],['lab-viewport','wide'],['lab-density','normal']]){const x=document.getElementById(id);x.value=v;x.dispatchEvent(new Event('change',{bubbles:true}))}})()");
 await poll(()=>js("document.querySelector('.lab-canvas')?.dir==='ltr'&&!document.querySelector('.lab-canvas')?.classList.contains('narrow')&&!document.querySelector('.lab-canvas')?.classList.contains('compact')"),12000);
 await js("(()=>{const e=document.getElementById('lab-search');Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(e,'');e.dispatchEvent(new Event('input',{bubbles:true}))})()");
 // Existing Badge API: native source rendering, not a CSS mock.
 await js("(()=>{const x=document.querySelector('#lab-search');Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(x,'Badge');x.dispatchEvent(new Event('input',{bubbles:true}));})()");
 await poll(()=>js("document.querySelectorAll('button.lab-family').length===1&&document.querySelector('button.lab-family')?.textContent.includes('Badge')"));
 await js("document.querySelector('button.lab-family')?.click()");
 const badgeInitial=await poll(()=>js("(()=>{const b=document.querySelector('.lab-canvas .bui-badge');if(!b)return null;return {text:b.querySelector('.text')?.textContent,classes:[...b.classList],icons:b.querySelectorAll('.bui-icon').length}})()"),12000);
 check('Badge real source component renders default Filled Medium Circular Brand and no icon/shadow',
  badgeInitial.text==='3'&&['filled','medium','circular','brand'].every(c=>badgeInitial.classes.includes(c))&&badgeInitial.icons===0&&!badgeInitial.classes.includes('drop-shadow'),badgeInitial);
 await js("(()=>{for(const [id,value] of [['lab-badge-appearance','Tint'],['lab-badge-size','Large'],['lab-badge-shape','Rounded'],['lab-badge-color','Success'],['lab-badge-text','Ready']]){const e=document.getElementById(id);e.value=value;e.dispatchEvent(new Event('change',{bubbles:true}));}})()");
 const badgeVariant=await poll(()=>js("(()=>{const b=document.querySelector('.lab-canvas .bui-badge');return b?.querySelector('.text')?.textContent==='Ready'&&['tint','large','rounded','success'].every(c=>b.classList.contains(c))})()"),12000);
 check('Badge actual Appearance Size Shape Color Text parameters rebind source CSS and content',badgeVariant);
 await js("(()=>{for(const id of ['lab-badge-icon','lab-badge-shadow','lab-badge-animate']){const e=document.getElementById(id);e.checked=true;e.dispatchEvent(new Event('change',{bubbles:true}));}})()");
 const badgeOptional=await poll(()=>js("(()=>{const b=document.querySelector('.lab-canvas .bui-badge');return !!b?.querySelector('.bui-icon')&&b.classList.contains('drop-shadow')&&b.classList.contains('animated')})()"),12000);
 check('Badge Icon DropShadow AnimateShadow are real live rendered public parameters',badgeOptional);
 const badgeSource=await js("document.querySelector('.lab-source pre code')?.textContent");
 check('Badge copyable Razor contains all eight actual public parameter names and live enum values',
  badgeSource?.includes('Text=\"Ready\"')&&badgeSource?.includes('BadgeAppearance.Tint')&&
  badgeSource?.includes('BadgeSize.Large')&&badgeSource?.includes('BadgeShape.Rounded')&&
  badgeSource?.includes('BadgeColor.Success')&&badgeSource?.includes('Icon=\"@FluentIcons.Settings\"')&&
  badgeSource?.includes('DropShadow=\"true\"')&&badgeSource?.includes('AnimateShadow=\"true\"'),badgeSource);
 await js("(()=>{const e=document.getElementById('lab-badge-shadow');e.checked=false;e.dispatchEvent(new Event('change',{bubbles:true}))})()");
 const noShadow=await poll(()=>js("(()=>{const b=document.querySelector('.lab-canvas .bui-badge');return b&&!b.classList.contains('drop-shadow')&&!b.classList.contains('animated')})()"),12000);
 check('Badge AnimateShadow without DropShadow does not emit animated shadow class',noShadow);
 await js("(()=>{const x=document.querySelector('#lab-search');Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(x,'');x.dispatchEvent(new Event('input',{bubbles:true}));})()");
 await poll(()=>js("document.querySelectorAll('button.lab-family').length===18"));
 await js("(()=>{for(const [id,val] of [['lab-direction','rtl'],['lab-viewport','narrow'],['lab-density','compact'],['lab-contrast','dark']]){const x=document.getElementById(id);x.value=val;x.dispatchEvent(new Event('change',{bubbles:true}));}})()");
 const controlState=await poll(()=>js("(()=>{const x=document.querySelector('.lab-canvas');return x?.getAttribute('dir')==='rtl'&&x?.classList.contains('narrow')&&x?.classList.contains('compact')&&x?.dataset.labCanvas==='dark';})()"));
 check('RTL, narrow viewport, compact density and canvas contrast controls all update',controlState);
 await send('Emulation.setDeviceMetricsOverride',{width:320,height:760,deviceScaleFactor:1,mobile:false});
 const narrow=await js("(()=>({innerWidth,scrollWidth:document.documentElement.scrollWidth,lab:document.querySelector('.component-lab')?.getBoundingClientRect().width}))()");
 check('mobile 320px viewport has no unintended horizontal document clipping',narrow.scrollWidth<=321,narrow);
 await send('Emulation.clearDeviceMetricsOverride');
 // Wait for CSS viewport reflow before real pointer hit-testing the source
 // action; 320px compact/RTL followed by desktop metrics may otherwise
 // leave nested page scroll offsets and target geometry from different frames.
 await poll(()=>js("innerWidth>=700&&document.querySelector('.lab-source button')?.getBoundingClientRect().width>0"),12000);
 const source=await js("(()=>({text:document.querySelector('.lab-source pre code')?.textContent,buttons:document.querySelectorAll('.lab-source button').length,heading:document.querySelector('.lab-source h2')?.textContent}))()");
 check('copyable Razor source visible in native code block',source.text?.includes('<Badge')&&source.buttons===1,source);

 // Exercise the actual Copy source click, not just the presence of a decorative control.
 // After the 320px simulated viewport, several real CI Chrome runs had a
 // *nested* scroller offset even when window.scrollY=0. Scrolling only the
 // window cannot recover a button whose center is above the visual viewport.
 // Reposition the real scrollable owner, then require native hit-testing.
 await js("document.querySelector('.lab-source button')?.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'})");
 let copyPos=null;
 for(let attempt=0;attempt<20;attempt++){
  copyPos=await js("(()=>{const b=document.querySelector('.lab-source button');if(!b)return null;const r=b.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2,w=innerWidth,h=innerHeight,margin=Math.min(64,h/4),safe=x>0&&x<w&&y>margin&&y<h-margin,hit=!!safe&&document.elementFromPoint(x,y)?.closest('button')===b,owners=[];for(let e=b.parentElement;e;e=e.parentElement){const st=getComputedStyle(e);if(e.scrollHeight>e.clientHeight+2&&/(auto|scroll|overlay)/.test(st.overflowY)){owners.push({tag:e.tagName,cls:typeof e.className==='string'?e.className.slice(0,65):'',top:e.scrollTop,available:e.scrollHeight-e.clientHeight});if(!hit){e.scrollTop+=y-h/2;break;}}}if(!hit&&owners.length===0)window.scrollBy({top:y-h/2,behavior:'instant'});return {x,y,width:w,height:h,safe,hit,scrollY:window.scrollY,owners}})()");
  if(copyPos?.hit)break;
  await wait(300);
  await js("document.querySelector('.lab-source button')?.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'})");
 }
 check('CDP Copy source pointer target is the actual visible button',copyPos?.hit===true,copyPos);
 if(!copyPos?.hit)throw Error('Copy source target cannot be safely clicked');
 await send('Input.dispatchMouseEvent',{type:'mousePressed',x:copyPos.x,y:copyPos.y,button:'left',clickCount:1});
 await send('Input.dispatchMouseEvent',{type:'mouseReleased',x:copyPos.x,y:copyPos.y,button:'left',clickCount:1});
 const copied=await poll(()=>js("document.querySelector('.lab-source [aria-live=polite]')?.textContent?.trim()==='Razor source copied.'"),9000);
 check('real pointer activation completes Razor Copy source interop',copied);

 const allQueue=await js("(()=>{const rows=[...document.querySelectorAll('.lab-queue-row')];return {count:rows.length,pilots:rows.filter(x=>x.textContent.includes('Live pilot')).length,queued:rows.filter(x=>x.textContent.includes('Queued')).length,firstLink:rows[0]?.querySelector('a')?.getAttribute('href'),lastLink:rows.at(-1)?.querySelector('a')?.getAttribute('href')}})()");
 check('canonical 66 candidate rows include eighteen incomplete real lab pilots',
  allQueue.count===66&&allQueue.pilots===18&&allQueue.queued===48&&
  allQueue.firstLink?.endsWith('/issues/428')&&allQueue.lastLink?.endsWith('/issues/493'),allQueue);
 await js("(()=>{const el=document.querySelector('#lab-queue-search');Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(el,'432');el.dispatchEvent(new Event('input',{bubbles:true}));})()");
 const filteredQueue=await poll(()=>js("(()=>{const rows=[...document.querySelectorAll('.lab-queue-row')];if(rows.length!==1)return null;const x=rows[0];return x.textContent.includes('TextField')&&x.textContent.includes('Live pilot')&&!!x.querySelector('button')&&x.querySelector('a')?.getAttribute('href')?.endsWith('/issues/432')})()"),12000);
 check('issue 432 search finds current TextField pilot without claiming completion',filteredQueue);
 await js("document.querySelector('.lab-queue-row button')?.click()");
 const tfQueueLaunch=await poll(()=>js("document.querySelector('.lab-stage-heading h2')?.textContent.startsWith('TextField')&&!!document.querySelector('#lab-tf-input')"),12000);
 check('source queue launches sixth real TextField preview from issue 432',tfQueueLaunch);
 await js("(()=>{const el=document.getElementById('lab-queue-search');Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(el,'434');el.dispatchEvent(new Event('input',{bubbles:true}))})()");
 const cbQueue=await poll(()=>js("(()=>{const rows=[...document.querySelectorAll('.lab-queue-row')];return rows.length===1&&rows[0].textContent.includes('Checkbox')&&rows[0].textContent.includes('Live pilot')&&rows[0].querySelector('a')?.getAttribute('href')?.endsWith('/issues/434')&&!!rows[0].querySelector('button')})()"),12000);
 check('source queue #434 links unfinished Checkbox issue and its actual runnable pilot',cbQueue);
 await js("document.querySelector('.lab-queue-row button')?.click()");
 const cbLaunch=await poll(()=>js("document.querySelector('.lab-stage-heading h2')?.textContent.startsWith('Checkbox')&&!!document.querySelector('#lab-cb-checked')"),12000);
 check('source queue launches seventh current Checkbox specimen without falsely completing #434',cbLaunch); await js("(()=>{const el=document.getElementById('lab-queue-search');Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(el,'435');el.dispatchEvent(new Event('input',{bubbles:true}))})()");
 const switchQueue=await poll(()=>js("(()=>{const rows=[...document.querySelectorAll('.lab-queue-row')];return rows.length===1&&rows[0].textContent.includes('Switch')&&rows[0].textContent.includes('Live pilot')&&rows[0].querySelector('a')?.getAttribute('href')?.endsWith('/issues/435')&&!!rows[0].querySelector('button')})()"),12000);
 check('source queue #435 links incomplete Switch and provides real pilot launch',switchQueue);
 await js("document.querySelector('.lab-queue-row button')?.click()");
 const switchLaunch=await poll(()=>js("document.querySelector('.lab-stage-heading h2')?.textContent.startsWith('Switch')&&!!document.querySelector('#lab-switch-primary')"),12000);
 check('source queue launches eighth Switch specimen without completing #435',switchLaunch); await js("(()=>{const el=document.getElementById('lab-queue-search');Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(el,'433');el.dispatchEvent(new Event('input',{bubbles:true}))})()");
 const numericQueue=await poll(()=>js("(()=>{const rows=[...document.querySelectorAll('.lab-queue-row')];return rows.length===1&&rows[0].textContent.includes('NumericField')&&rows[0].textContent.includes('Live pilot')&&rows[0].querySelector('a')?.getAttribute('href')?.endsWith('/issues/433')&&!!rows[0].querySelector('button')})()"),12000);
 check('source queue #433 points to incomplete NumericField issue and its live demo',numericQueue);
 await js("document.querySelector('.lab-queue-row button')?.click()");
 const numericLaunch=await poll(()=>js("document.querySelector('.lab-stage-heading h2')?.textContent.startsWith('NumericField')&&!!document.querySelector('#lab-numeric-live')"),12000);
 check('source queue launches ninth real NumericField pilot without completing #433',numericLaunch); await js("(()=>{const el=document.getElementById('lab-queue-search');Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(el,'436');el.dispatchEvent(new Event('input',{bubbles:true}))})()");
 const radioQueue=await poll(()=>js("(()=>{const rows=[...document.querySelectorAll('.lab-queue-row')];return rows.length===1&&rows[0].textContent.includes('RadioGroup')&&rows[0].textContent.includes('Live pilot')&&rows[0].querySelector('a')?.getAttribute('href')?.endsWith('/issues/436')&&!!rows[0].querySelector('button')})()"),12000);
 check('queue #436 correctly retains incomplete RadioGroup and runnable pilot link',radioQueue);
 await js("document.querySelector('.lab-queue-row button')?.click()");
 const radioLaunch=await poll(()=>js("document.querySelector('.lab-stage-heading h2')?.textContent.startsWith('RadioGroup')&&!!document.querySelector('#lab-radio-am')"),12000);
 check('queue launches tenth real RadioGroup pilot without completing product issue',radioLaunch); await js("(()=>{const el=document.getElementById('lab-queue-search');Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(el,'437');el.dispatchEvent(new Event('input',{bubbles:true}))})()");
 const selectQueue=await poll(()=>js("(()=>{const rows=[...document.querySelectorAll('.lab-queue-row')];return rows.length===1&&rows[0].textContent.includes('SelectField')&&rows[0].textContent.includes('Live pilot')&&rows[0].querySelector('a')?.getAttribute('href')?.endsWith('/issues/437')&&!!rows[0].querySelector('button')})()"),12000);
 check('source queue #437 points to incomplete SelectField plus live pilot link',selectQueue);
 await js("document.querySelector('.lab-queue-row button')?.click()");
 const selectLaunch=await poll(()=>js("document.querySelector('.lab-stage-heading h2')?.textContent.startsWith('SelectField')&&!!document.getElementById('lab-select-color')"),12000);
 check('source queue launches 11th real SelectField without claiming #437 Done',selectLaunch); await js("(()=>{const el=document.getElementById('lab-queue-search');Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(el,'438');el.dispatchEvent(new Event('input',{bubbles:true}))})()");
 const dateQueue=await poll(()=>js("(()=>{const rows=[...document.querySelectorAll('.lab-queue-row')];return rows.length===1&&rows[0].textContent.includes('DateField')&&rows[0].textContent.includes('Live pilot')&&rows[0].querySelector('a')?.getAttribute('href')?.endsWith('/issues/438')&&!!rows[0].querySelector('button')})()"),12000);
 check('source queue #438 retains incomplete DateField and offers runnable current pilot',dateQueue);
 await js("document.querySelector('.lab-queue-row button')?.click()");
 const dateLaunch=await poll(()=>js("document.querySelector('.lab-stage-heading h2')?.textContent.startsWith('DateField')&&!!document.getElementById('lab-date-day')"),12000);
 check('source queue launches twelfth real DateField without completing #438',dateLaunch); await js("(()=>{const el=document.getElementById('lab-queue-search');Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(el,'439');el.dispatchEvent(new Event('input',{bubbles:true}))})()");
 const timeQueue=await poll(()=>js("(()=>{const rows=[...document.querySelectorAll('.lab-queue-row')];return rows.length===1&&rows[0].textContent.includes('TimeField')&&rows[0].textContent.includes('Live pilot')&&rows[0].querySelector('a')?.getAttribute('href')?.endsWith('/issues/439')&&!!rows[0].querySelector('button')})()"),12000);
 check('source queue #439 retains TimeField Backlog with runnable live pilot link',timeQueue);
 await js("document.querySelector('.lab-queue-row button')?.click()");
 const timeLaunch=await poll(()=>js("document.querySelector('.lab-stage-heading h2')?.textContent.startsWith('TimeField')&&!!document.getElementById('lab-time-basic')"),12000);
 check('source queue launches thirteenth TimeField without completing #439',timeLaunch);
 await js("(()=>{const x=document.getElementById('lab-queue-search');Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(x,'440');x.dispatchEvent(new Event('input',{bubbles:true}))})()");
 const maskedQueue=await poll(()=>js("(()=>{const r=[...document.querySelectorAll('.lab-queue-row')];return r.length===1&&r[0].textContent.includes('MaskedField')&&r[0].textContent.includes('Live pilot')&&!!r[0].querySelector('button')&&r[0].querySelector('a')?.getAttribute('href')?.endsWith('/issues/440')})()"),12000);
 check('queue #440 retains incomplete MaskedField with live specimen link',maskedQueue);
 await js("document.querySelector('.lab-queue-row button')?.click()");
 const maskedLaunch=await poll(()=>js("document.querySelector('.lab-stage-heading h2')?.textContent.startsWith('MaskedField')&&!!document.getElementById('lab-mask-code')"),12000);
 check('queue launches fourteenth MaskedField without claiming issue #440 Done',maskedLaunch);
 await js("(()=>{const x=document.getElementById('lab-queue-search');Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(x,'441');x.dispatchEvent(new Event('input',{bubbles:true}))})()");
 const otpQueue=await poll(()=>js("(()=>{const r=[...document.querySelectorAll('.lab-queue-row')];return r.length===1&&r[0].textContent.includes('OtpField')&&r[0].textContent.includes('Live pilot')&&r[0].querySelector('a')?.getAttribute('href')?.endsWith('/issues/441')&&!!r[0].querySelector('button')})()"),12000);
 check('queue #441 links unfinished OtpField product issue and 15th pilot',otpQueue);
 await js("document.querySelector('.lab-queue-row button')?.click()");
 const otpQueueLaunch=await poll(()=>js("document.querySelector('.lab-stage-heading h2')?.textContent.startsWith('OtpField')&&!!document.getElementById('lab-otp-secret')"),12000);
 check('queue launches actual fifteenth OtpField JS-backed pilot without #441 acceptance',otpQueueLaunch);
 await js("(()=>{const x=document.getElementById('lab-queue-search');Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(x,'442');x.dispatchEvent(new Event('input',{bubbles:true}))})()");
 const sliderQueue=await poll(()=>js("(()=>{const r=[...document.querySelectorAll('.lab-queue-row')];return r.length===1&&r[0].textContent.includes('Slider')&&r[0].textContent.includes('Live pilot')&&r[0].querySelector('a')?.getAttribute('href')?.endsWith('/issues/442')&&!!r[0].querySelector('button')})()"),12000);
 check('queue #442 retains incomplete Slider issue and offers new live pilot',sliderQueue);
 await js("document.querySelector('.lab-queue-row button')?.click()");
 const sliderQueueLaunch=await poll(()=>js("document.querySelector('.lab-stage-heading h2')?.textContent.startsWith('Slider')&&!!document.getElementById('lab-slider-double')"),12000);
 check('queue launches sixteenth real Slider without claiming #442 completion',sliderQueueLaunch);
 await js("(()=>{const x=document.getElementById('lab-queue-search');Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(x,'443');x.dispatchEvent(new Event('input',{bubbles:true}))})()");
 const rangeQueue=await poll(()=>js("(()=>{const r=[...document.querySelectorAll('.lab-queue-row')];return r.length===1&&r[0].textContent.includes('RangeSlider')&&r[0].textContent.includes('Live pilot')&&r[0].querySelector('a')?.getAttribute('href')?.endsWith('/issues/443')&&!!r[0].querySelector('button')})()"),12000);
 check('queue #443 exposes unfinished RangeSlider product issue with real live lab pilot',rangeQueue);
 await js("document.querySelector('.lab-queue-row button')?.click()");
 const rangeQueueLaunch=await poll(()=>js("document.querySelector('.lab-stage-heading h2')?.textContent.startsWith('RangeSlider')&&!!document.getElementById('lab-range-decimal')"),12000);
 check('queue launches seventeenth RangeSlider lab specimen without completing #443',rangeQueueLaunch);
 await js("(()=>{const x=document.getElementById('lab-queue-search');Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(x,'444');x.dispatchEvent(new Event('input',{bubbles:true}))})()");
 const fileQueue=await poll(()=>js("(()=>{const r=[...document.querySelectorAll('.lab-queue-row')];return r.length===1&&r[0].textContent.includes('FileSelect')&&r[0].textContent.includes('Live pilot')&&r[0].querySelector('a')?.getAttribute('href')?.endsWith('/issues/444')&&!!r[0].querySelector('button')})()"),12000);
 check('queue #444 exposes unfinished FileSelect and real live native upload pilot',fileQueue);
 await js("document.querySelector('.lab-queue-row button')?.click()");
 const fileQueueLaunch=await poll(()=>js("document.querySelector('.lab-stage-heading h2')?.textContent.startsWith('FileSelect')&&!!document.getElementById('lab-file-multi')"),12000);
 check('queue launches eighteenth FileSelect demo without accepting product #444',fileQueueLaunch);




 await js("(()=>{const el=document.querySelector('#lab-queue-search');Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(el,'428');el.dispatchEvent(new Event('input',{bubbles:true}));})()");
 await poll(()=>js("document.querySelectorAll('.lab-queue-row').length===1&&document.querySelector('.lab-queue-row button')?.textContent.includes('View pilot')"),12000);
 await js("document.querySelector('.lab-queue-row button')?.click()");
 const launchPilot=await poll(()=>js("document.querySelector('.lab-stage-heading h2')?.textContent.startsWith('Button')&&document.querySelector('.lab-canvas .lab-click-status')?.textContent.includes('1')"),12000);
 check('source queue opens actual previously tested Button specimen',launchPilot);

 // A real keyboard dispatch tests the native Button and Blazor EventCallback,
 // rather than programmatically calling element.click() a second time.
 await js("(()=>{const b=[...document.querySelectorAll('.lab-canvas button.bui-button')].find(x=>x.textContent?.includes('Continue'));b?.focus()})()");
 const focusOnButton=await js("document.activeElement?.classList.contains('bui-button') && document.activeElement?.textContent.includes('Continue')");
 check('enabled Bluent Button receives native keyboard focus',focusOnButton);
 const keyboardBefore=await js("document.querySelector('.lab-canvas .lab-click-status')?.textContent?.trim()");
 await send('Input.dispatchKeyEvent',{type:'keyDown',key:'Enter',code:'Enter',text:'\r',unmodifiedText:'\r',windowsVirtualKeyCode:13,nativeVirtualKeyCode:13});
 await send('Input.dispatchKeyEvent',{type:'keyUp',key:'Enter',code:'Enter',windowsVirtualKeyCode:13,nativeVirtualKeyCode:13});
 await wait(350);
 const keyboardAfter=await js("document.querySelector('.lab-canvas .lab-click-status')?.textContent?.trim()");
 check('real Enter key activates native Bluent Button exactly once',
   keyboardBefore==='Completed clicks: 1' && keyboardAfter==='Completed clicks: 2',
   {before:keyboardBefore,after:keyboardAfter});
 const disabledButton=await js("(()=>{const b=[...document.querySelectorAll('.lab-canvas button.bui-button')].find(x=>x.textContent?.includes('Unavailable'));if(!b)return null;const nativeDisabled=b.disabled;b.focus();return {disabled:nativeDisabled,focusStayedElsewhere:document.activeElement!==b}})()");
 check('disabled Bluent Button cannot receive native focus',disabledButton?.disabled===true&&disabledButton?.focusStayedElsewhere===true,disabledButton);

 await js("(()=>{const el=document.querySelector('#lab-queue-search');Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(el,'');el.dispatchEvent(new Event('input',{bubbles:true}));})()");
  // Re-expanding the full 66-row queue is a heavier InteractiveServer render than the one-row filters above.
  // Give Server a separate bounded render window; keep the faster WebAssembly threshold unchanged.
  const fullQueueTimeout=renderMode==='Server'?30000:12000;
  try {
   await poll(() => js("document.querySelectorAll('.lab-queue-row').length===66"),fullQueueTimeout);
  } catch(error) {
   const queueState=await js("(() => ({search:document.getElementById('lab-queue-search')?.value,rows:document.querySelectorAll('.lab-queue-row').length,count:document.querySelector('.lab-queue-count')?.textContent?.trim()}))()");
   throw Error(`Timed out restoring the full 66-family queue in ${renderMode}: ${JSON.stringify(queueState)}; ${error.message}`);
  }
 await send('Emulation.setDeviceMetricsOverride',{width:320,height:760,deviceScaleFactor:1,mobile:false});
 const queuedMobile=await js("(()=>({width:document.documentElement.scrollWidth,viewport:innerWidth,rows:document.querySelectorAll('.lab-queue-row').length}))()");
 check('full 66-family queue reflows without document overflow at 320px',
  queuedMobile.width<=321&&queuedMobile.rows===66,queuedMobile);
 await send('Emulation.clearDeviceMetricsOverride');

 // Exercise the dedicated Icon showcase route in the same real-browser
 // matrix as the Component Lab: Chrome/Edge x WebAssembly/InteractiveServer.
 // This proves the page's own Blazor bindings and CSS viewport, not only the
 // Icon specimens embedded in the Lab.
 const priorIconCircuitHandshakes=runtimeSignals.filter(x=>x.type==='WebSocketHandshake'&&x.status===101&&x.url.includes('/_blazor')).length;
 const iconShowcaseRoute=renderMode==='Server'?'/compatibility/icons-server':'/components/icons';
 await send('Page.navigate',{url:base+iconShowcaseRoute});
 const iconRouteReady=await poll(()=>
   js("!!document.querySelector('.icon-page') && !!document.querySelector('#icon-size') && !!document.querySelector('#icon-variant')"),
   renderMode==='Server'?55000:25000);
 check('dedicated Icon showcase route hydrates in '+renderMode,!!iconRouteReady);
 if(renderMode==='Server'){
  const iconServerCircuit=await poll(()=>
   runtimeSignals.filter(x=>x.type==='WebSocketHandshake'&&x.status===101&&x.url.includes('/_blazor')).length>priorIconCircuitHandshakes,20000);
  check('dedicated Icon showcase establishes a live InteractiveServer circuit',!!iconServerCircuit,
   runtimeSignals.filter(x=>x.type==='WebSocketHandshake'&&x.url.includes('/_blazor')));
 }

 const iconImageSettled=await poll(()=>js("(()=>{const grids=[...document.querySelectorAll('.icon-source-grid')];const cards=[...grids[0]?.querySelectorAll('.icon-demo-card')||[]];const img=cards[2]?.querySelector('img');return !!img&&img.complete})()"),15000); const iconSourceRoots=await js("(()=>{const grids=[...document.querySelectorAll('.icon-source-grid')];const cards=[...grids[0]?.querySelectorAll('.icon-demo-card')||[]];return {title:document.querySelector('.icon-page h1')?.textContent,css:cards[0]?.querySelectorAll('.icon-stage .bui-icon').length||0,svg:cards[1]?.querySelectorAll('.icon-stage .bui-icon').length||0,image:cards[2]?.querySelectorAll('.icon-stage .bui-icon').length||0,svgViewBox:cards[1]?.querySelector('svg')?.getAttribute('viewBox'),svgFill:cards[1]?.querySelector('svg')?.getAttribute('fill'),imageComplete:cards[2]?.querySelector('img')?.complete,imageNaturalWidth:cards[2]?.querySelector('img')?.naturalWidth,imageCurrentSrc:cards[2]?.querySelector('img')?.currentSrc,informativeSvgRole:cards[1]?.querySelector('[role=img]')?.getAttribute('role'),informativeSvgName:cards[1]?.querySelector('[role=img]')?.getAttribute('aria-label'),decorativeSvgHidden:cards[1]?.querySelector('[aria-hidden=true]')?.getAttribute('aria-hidden'),informativeImageAlt:cards[2]?.querySelector('img:not([aria-hidden=true])')?.getAttribute('alt'),decorativeImageAlt:cards[2]?.querySelector('img[aria-hidden=true]')?.getAttribute('alt')}})()");
 check('showcase covers CSS, trusted SVG and image roots with native accessible intent',
   iconSourceRoots.title==='Icons' && iconSourceRoots.css===3 && iconSourceRoots.svg===2 &&
   iconSourceRoots.image===2 && iconSourceRoots.svgViewBox==='0 0 24 24' &&
   iconSourceRoots.svgFill==='currentColor' && iconSourceRoots.imageComplete &&
   iconSourceRoots.imageNaturalWidth>0 && iconSourceRoots.informativeSvgRole==='img' &&
   iconSourceRoots.informativeSvgName==='Information' && iconSourceRoots.decorativeSvgHidden==='true' &&
   iconSourceRoots.informativeImageAlt==='PowerPoint file type' && iconSourceRoots.decorativeImageAlt==='',iconSourceRoots);

 const chooseSelect=async(id,value)=>js("(()=>{const s=document.getElementById("+JSON.stringify(id)+");if(!s)return false;Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype,'value').set.call(s,"+JSON.stringify(value)+");s.dispatchEvent(new Event('change',{bubbles:true}));return true})()");
 await chooseSelect('icon-size','40');
 const iconSize40=await poll(()=>js("(()=>{const p=document.querySelector('.icon-source-grid');const x=p?.querySelector('.icon-demo-card .icon-stage .bui-icon');const c=x&&getComputedStyle(x);return c?.width==='40px'&&c?.height==='40px'&&document.querySelector('#icon-size')?.value==='40'})()"),12000);
 check('showcase size binding updates the inherited 1em viewport to 40px',iconSize40);

 await chooseSelect('icon-size','24');
 await chooseSelect('icon-variant','Filled');
 const filledVariant=await poll(()=>js("(()=>{const p=document.querySelector('.icon-source-grid');const x=p?.querySelector('.icon-demo-card .icon-stage .bui-icon');return document.querySelector('#icon-variant')?.value==='Filled'&&!!x?.className.includes('filled')})()"),12000);
 check('showcase variant binding switches the real CSS font glyph to Filled',filledVariant);
 const fallbackPair=await js("(()=>{const xs=[...document.querySelectorAll('.icon-fallback-card .bui-icon')];return {count:xs.length,classes:xs.map(x=>x.className),same:xs.length===2&&xs[0].className===xs[1].className}})()");
 check('showcase proves Filled-to-Regular fallback without synthetic glyph',fallbackPair.count===2&&fallbackPair.same,fallbackPair);

 const styleOverride=await js("(()=>{const x=document.querySelector('.icon-style-stage .bui-icon');const c=x&&getComputedStyle(x);return {width:c?.width,height:c?.height,color:c?.color,style:x?.getAttribute('style')}})()");
 check('showcase caller Style overrides the 1em default viewport',
   styleOverride.width==='40px'&&styleOverride.height==='40px'&&styleOverride.color==='rgb(102, 51, 153)',styleOverride);

 const parentAction=await js("(()=>{const b=[...document.querySelectorAll('button.bui-button')].find(x=>x.textContent.includes('Save document'));const i=b?.querySelector('.bui-icon');return {button:!!b,text:b?.textContent.trim(),iconHidden:i?.getAttribute('aria-hidden')}})()");
 check('showcase keeps parent Button action name separate from its decorative Icon',
   parentAction.button&&parentAction.text.includes('Save document')&&parentAction.iconHidden==='true',parentAction);

 await send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});
 const iconMobile=await js("(()=>({viewport:innerWidth,documentWidth:document.documentElement.scrollWidth,pageWidth:document.querySelector('.icon-page')?.getBoundingClientRect().width}))()");
 check('dedicated Icon showcase has no horizontal overflow at 390px',
   iconMobile.documentWidth<=iconMobile.viewport,iconMobile);
 await send('Emulation.clearDeviceMetricsOverride');

 const missingRequiredAssets=runtimeSignals.filter(x=>x.type==='HTTP' && x.status>=400 &&
   /\/_framework\/|\/_content\/|\.(?:css|js)(?:[?#]|$)/i.test(x.url||''));
 check('framework JavaScript and stylesheet requests have no HTTP failures',
   missingRequiredAssets.length===0,missingRequiredAssets);
 const uncaught=runtimeSignals.filter(x=>x.type==='Runtime.exceptionThrown');
 check('browser reports no unhandled JavaScript exceptions',uncaught.length===0,uncaught);

} catch(e){
 console.log('QA: runtime error '+String(e));
 try{
  const page=await js("(()=>({url:location.href,title:document.title,ready:document.readyState,interactive:document.querySelector('main.component-lab')?.getAttribute('data-lab-interactive'),blazorLoaded:typeof window.Blazor,blazorStarted:window.Blazor?.isStarted,h1:[...document.querySelectorAll('h1')].map(x=>x.textContent),body:document.body?.innerText?.slice(0,450),scripts:[...document.scripts].map(x=>x.src).slice(-5)}))()");
  console.log('QA: failure DOM evidence '+JSON.stringify(page));console.log('QA: browser runtime signals '+JSON.stringify(runtimeSignals.slice(-22)));
 }catch(err){console.log('QA: failure DOM readback unavailable '+String(err))}
 errors.push('runtime: '+String(e.message||e));
}
finally {
 try{ws?.close()}catch{}
 console.log('QA: cleanup temporary profile');
 if(browser?.pid){
  browser.kill();
 }
 // Windows Chromium subprocesses can keep profile files locked after
 // root termination. The outer PowerShell test owner reaps only its
 // bluent-v3-421-lab-* processes and profiles, after evidence is printed.
}
const report=JSON.stringify({issue:421,environment:'actual headless '+browserName+'/Blazor '+renderMode,url:base,passed:checks.filter(x=>x.pass).length,total:checks.length,checks,errors},null,2);
// A failed Windows Chromium process teardown must not hide a completed
// browser test report. Flush the result, then let the owned-process
// PowerShell runner reap only its temporary Chrome children.
await new Promise((resolve,reject)=>process.stdout.write(report+'\n',err=>err?reject(err):resolve()));
process.exit(errors.length?1:0);
