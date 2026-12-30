#!/usr/bin/env node
// #511 BreadcrumbItem browser acceptance probe.
import { spawn } from 'node:child_process';
import { mkdir, mkdtemp, readFile, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { setTimeout as wait } from 'node:timers/promises';

const base=(process.argv[2]||'http://127.0.0.1:5279').replace(/\/$/,'');
const mode=process.env.BLUENT_V3_BREADCRUMBITEM_MODE==='Server'?'Server':'WebAssembly';
const route=mode==='Server'?'/compatibility/breadcrumbs-server':'/components/breadcrumbs';
const browserPath=process.env.CHROME_PATH||'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const browserName=/msedge/i.test(browserPath)?'Edge':'Chrome';
const prefix=process.env.BLUENT_V3_BREADCRUMBITEM_PROFILE_PREFIX||'';
if(!/^bluent-v3-511-breadcrumbitem-[a-f0-9]{32}-$/.test(prefix))throw new Error('Unsafe QA profile prefix');

const profile=await mkdtemp(join(tmpdir(),prefix));
const nativeForcedColors=process.env.BLUENT_V3_NATIVE_FORCED_COLORS==='1';
const evidenceDirectory=join(process.cwd(),'docs','v3','quality','evidence','issue-511',nativeForcedColors?'runtime-native-windows':'runtime');
await mkdir(evidenceDirectory,{recursive:true});
const checks=[],runtimeErrors=[],pending=new Map();
let browser,socket,sequence=0,failures=0;

function check(name,pass,detail=null){
  checks.push({name,pass:Boolean(pass),detail});
  console.log('QA CHECK '+(pass?'PASS ':'FAIL ')+name);
  if(!pass)failures++;
}
async function poll(fn,timeoutMs,message){
  const deadline=Date.now()+timeoutMs;
  while(Date.now()<deadline){try{const value=await fn();if(value)return value;}catch{}await wait(200);}
  throw new Error(message);
}
function send(method,params={}){
  return new Promise((resolve,reject)=>{
    const id=++sequence;
    const timer=setTimeout(()=>{pending.delete(id);reject(new Error('CDP timeout: '+method));},15000);
    pending.set(id,{resolve:value=>{clearTimeout(timer);resolve(value);},reject:error=>{clearTimeout(timer);reject(error);}});
    socket.send(JSON.stringify({id,method,params}));
  });
}
async function evaluate(expression){
  const value=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true,includeCommandLineAPI:true});
  if(value.exceptionDetails)throw new Error('Browser JavaScript error: '+value.exceptionDetails.text);
  return value.result?.value;
}
async function capture(name){
  const result=await send('Page.captureScreenshot',{format:'png',fromSurface:true,captureBeyondViewport:true});
  const file=join(evidenceDirectory,browserName.toLowerCase()+'-'+mode.toLowerCase()+'-'+name+'.png');
  await writeFile(file,Buffer.from(result.data,'base64'));
  console.log('BREADCRUMB_ITEM_SCREENSHOT '+file);
}
async function key(keyName,code,virtualKey,modifiers=0){
  await send('Input.dispatchKeyEvent',{type:'keyDown',key:keyName,code,modifiers,windowsVirtualKeyCode:virtualKey,nativeVirtualKeyCode:virtualKey});
  await send('Input.dispatchKeyEvent',{type:'keyUp',key:keyName,code,modifiers,windowsVirtualKeyCode:virtualKey,nativeVirtualKeyCode:virtualKey});
}

try{
  browser=spawn(browserPath,['--headless=new','--no-sandbox','--disable-gpu','--no-first-run','--disable-extensions',
    '--remote-debugging-port=0','--remote-allow-origins=*','--user-data-dir='+profile,'about:blank'],
    {stdio:'ignore',windowsHide:true});
  const port=await poll(async()=>{
    const data=await readFile(join(profile,'DevToolsActivePort'),'utf8');
    return data.trim().split(/\r?\n/)[0];
  },60000,'Chromium DevToolsActivePort did not appear');
  const tabs=await(await fetch('http://127.0.0.1:'+port+'/json/list')).json();
  const tab=tabs.find(x=>x.type==='page'&&x.webSocketDebuggerUrl);
  if(!tab)throw new Error('No temporary browser page');
  socket=new WebSocket(tab.webSocketDebuggerUrl);
  await new Promise((resolve,reject)=>{
    socket.addEventListener('open',resolve,{once:true});
    socket.addEventListener('error',reject,{once:true});
  });
  socket.addEventListener('message',event=>{
    const m=JSON.parse(event.data),waiter=pending.get(m.id);
    if(waiter){pending.delete(m.id);if(m.error)waiter.reject(new Error(JSON.stringify(m.error)));else waiter.resolve(m.result||{});}
    if(m.method==='Runtime.exceptionThrown')runtimeErrors.push({kind:'exception',text:m.params?.exceptionDetails?.text});
    if(m.method==='Runtime.consoleAPICalled'&&m.params?.type==='error')runtimeErrors.push((m.params.args||[]).map(x=>x.value||x.description||'').join(' '));
    if(m.method==='Network.loadingFailed')runtimeErrors.push({kind:'network-failed',error:m.params?.errorText});
    if(m.method==='Network.responseReceived'&&m.params?.response?.status>=400){
      const response=m.params.response;
      if(!response.url.includes('/dotnet-browser-tools/hot-reload-settings.json'))runtimeErrors.push({kind:'http',status:response.status,url:response.url});
    }
  });

  await send('Page.enable');await send('Runtime.enable');await send('Network.enable');await send('Log.enable');await send('Accessibility.enable');
  await send('Page.navigate',{url:base+route});
  await poll(()=>evaluate("document.readyState==='complete'"),30000,'Document did not finish loading');
  await poll(()=>evaluate("document.querySelector('h1')?.textContent?.trim()==='Breadcrumbs'"),mode==='Server'?60000:120000,'Breadcrumb showcase did not render');
  await send('Emulation.setDeviceMetricsOverride',{width:1440,height:1100,deviceScaleFactor:1,mobile:false});
  await wait(700);
  if(mode==='Server')await poll(()=>evaluate("document.querySelector('#breadcrumb-server-ready')?.getAttribute('data-ready')==='true'"),30000,'InteractiveServer did not reach OnAfterRender');

  const page=await evaluate("(()=>{const navs=[...document.querySelectorAll('.bui-breadcrumb')];const main=navs.find(n=>n.getAttribute('aria-label')==='Breadcrumb');const feature=navs.find(n=>n.getAttribute('aria-label')==='Breadcrumb, item features');const featureLinks=[...feature.querySelectorAll(':scope > ol.list > li.item > a[href]')];const items=[...main.querySelectorAll(':scope > ol.list > li.item')];const links=[...main.querySelectorAll(':scope > ol.list > li.item > a[href]')];const current=main.querySelector(':scope > ol.list > li.item[aria-current=page]');const separators=[...main.querySelectorAll(':scope > ol.list > li.separator')];const hiddenIcons=[...feature.querySelectorAll('.item .icon[aria-hidden=true],.item .active-icon[aria-hidden=true]')];return{heading:document.querySelector('h1')?.textContent?.trim(),navCount:navs.length,namedNavCount:navs.filter(n=>!!(n.getAttribute('aria-label')||n.getAttribute('aria-labelledby')).length).length,mainFound:!!main,items:items.length,links:links.length,currentCount:main.querySelectorAll('[aria-current=page]').length,currentTag:current?.tagName,currentText:current?.textContent?.trim(),currentFocusable:current?.tabIndex>=0,currentHasTarget:current?.hasAttribute('target'),currentHasHref:current?.hasAttribute('href'),targetBlank:featureLinks.find(a=>a.textContent.includes('Projects'))?.target,separators:separators.length,separatorsHidden:separators.every(s=>s.getAttribute('aria-hidden')==='true'),separatorIconsHidden:separators.every(s=>s.querySelector('.icon')?.getAttribute('aria-hidden')==='true'),iconCount:hiddenIcons.length,allAnchorsNative:links.every(a=>a.tagName==='A'&&a.hasAttribute('href')),apiTargets:feature.querySelectorAll('a[target=_blank]').length,bodyWidth:document.body.scrollWidth,currentMarkup:current?.outerHTML};})()");
  check('shared showcase and named navigation landmarks render',page.heading==='Breadcrumbs'&&page.navCount>=5&&page.namedNavCount===page.navCount&&page.mainFound,page);
  check('ancestor items are native anchors and current page is a single non-link node',page.items===4&&page.links===3&&page.currentCount===1&&page.currentTag==='LI'&&!page.currentHasHref&&!page.currentHasTarget&&!page.currentFocusable,page);
  check('current-page node preserves its visible title and aria-current semantics',page.currentText==='Order 42'&&page.currentMarkup?.includes('aria-current="page"'),page);
  check('native Target is forwarded to the ancestor anchor only',page.targetBlank==='_blank'&&page.apiTargets===1,page);
  check('each ancestor separator is hidden from the accessibility tree',page.separators===page.links&&page.separatorsHidden&&page.separatorIconsHidden,page);
  check('item icons are decorative and hidden from assistive technology',page.iconCount>=4,page);

  const sizes=await evaluate("(()=>{const navs=[...document.querySelectorAll('.bui-breadcrumb')];return navs.map(n=>({label:n.getAttribute('aria-label'),classes:String(n.className),height:getComputedStyle(n).getPropertyValue('--bui-breadcrumb-item-height').trim(),currentHeight:n.querySelector('.item[aria-current=page] > .current')?.getBoundingClientRect().height,currentTag:n.querySelector('.item[aria-current=page]')?.tagName}));})()");
  const sizeBy=(name)=>sizes.find(n=>n.label==='Breadcrumb, '+name.toLowerCase());
  check('Small, Medium and Large root sizes are inherited by the current item',sizeBy('Small')?.currentHeight===24&&sizeBy('Medium')?.currentHeight===32&&sizeBy('Large')?.currentHeight===40,sizes);
  const beforeTab=await evaluate("(()=>{const nav=document.querySelector('[aria-label=\"Breadcrumb\"]');const links=[...nav.querySelectorAll('.item a[href]')];links[0].focus();return{count:links.length,first:document.activeElement===links[0],currentTabIndex:nav.querySelector('.current').tabIndex}})()");
  await key('Tab','Tab',9);
  const tabTwo=await evaluate("(()=>{const links=[...document.querySelector('[aria-label=\"Breadcrumb\"]').querySelectorAll('.item a[href]')];return{second:document.activeElement===links[1],activeText:document.activeElement?.textContent?.trim()}})()");
  await key('Tab','Tab',9);
  const tabThree=await evaluate("(()=>{const links=[...document.querySelector('[aria-label=\"Breadcrumb\"]').querySelectorAll('.item a[href]')];return{third:document.activeElement===links[2],activeText:document.activeElement?.textContent?.trim()}})()");
  await key('Tab','Tab',9);
  const tabAfter=await evaluate("document.activeElement===document.querySelector('[aria-label=\"Breadcrumb\"] .current')");
  check('native Tab traverses ancestor links and skips the non-link current location',beforeTab.first&&beforeTab.count===3&&beforeTab.currentTabIndex===-1&&tabTwo.second&&tabThree.third&&!tabAfter,{beforeTab,tabTwo,tabThree,tabAfter});

  const rtl=await evaluate("(()=>{const nav=document.querySelector('[dir=rtl] .bui-breadcrumb');const sep=nav?.querySelector('.separator .icon');const style=sep?getComputedStyle(sep):null;const current=nav?.querySelector('.item[aria-current=page]');return{nav:!!nav,dir:nav?getComputedStyle(nav).direction:null,separatorTransform:style?.transform,separatorRotate:style?.rotate,currentTag:current?.tagName,ariaCurrent:current?.getAttribute('aria-current')}})()");
  check('Persian RTL inherits direction and mirrors separator while preserving current semantics',rtl.dir==='rtl'&&(rtl.separatorRotate==='180deg'||(rtl.separatorTransform!=='none'&&rtl.separatorTransform!=='matrix(1, 0, 0, 1, 0, 0)'))&&rtl.currentTag==='LI'&&rtl.ariaCurrent==='page',rtl);
  await capture('desktop');

  await send('Emulation.setDeviceMetricsOverride',{width:320,height:900,deviceScaleFactor:1,mobile:false});await wait(500);
  const narrow=await evaluate("(()=>{const nav=document.querySelector('[aria-label=\"Breadcrumb, long hierarchy\"]');const list=nav?.querySelector(':scope > ol.list');const overflow=[...document.querySelectorAll('body *')].map(e=>{const r=e.getBoundingClientRect();return{tag:e.tagName,id:e.id,cls:typeof e.className==='string'?e.className:'',aria:e.getAttribute('aria-label'),right:Math.round(r.right),left:Math.round(r.left),width:Math.round(r.width),overflowX:getComputedStyle(e).overflowX}}).filter(x=>x.width>0&&(x.right>innerWidth+1||x.left< -1)).sort((a,b)=>b.right-a.right).slice(0,20);return{viewport:innerWidth,document:document.documentElement.scrollWidth,body:document.body.scrollWidth,listWidth:list?.clientWidth,listScrollWidth:list?.scrollWidth,currentTag:nav?.querySelector('.item[aria-current=page]')?.tagName,currentCount:nav?.querySelectorAll('[aria-current=page]').length,navRect:(()=>{const r=nav?.getBoundingClientRect(),s=nav?getComputedStyle(nav):null;return r?{left:r.left,right:r.right,width:r.width,clientWidth:nav.clientWidth,scrollWidth:nav.scrollWidth,overflowX:s.overflowX,overflowY:s.overflowY}:null})(),ancestors:(()=>{let a=nav,x=[];while(a){const r=a.getBoundingClientRect(),s=getComputedStyle(a);x.push({tag:a.tagName,id:a.id,cls:typeof a.className==='string'?a.className:'',left:Math.round(r.left),right:Math.round(r.right),width:Math.round(r.width),clientWidth:a.clientWidth,scrollWidth:a.scrollWidth,overflowX:s.overflowX,overflowY:s.overflowY,display:s.display,minWidth:s.minWidth,maxWidth:s.maxWidth,position:s.position});a=a.parentElement}return x})(),bodyChildren:[...document.body.children].map(a=>{const r=a.getBoundingClientRect(),s=getComputedStyle(a);return{tag:a.tagName,id:a.id,cls:typeof a.className==='string'?a.className:'',left:Math.round(r.left),right:Math.round(r.right),width:Math.round(r.width),clientWidth:a.clientWidth,scrollWidth:a.scrollWidth,overflowX:s.overflowX,display:s.display,minWidth:s.minWidth}}),overflow}})()");  check('320px viewport does not create document-level horizontal overflow',narrow.document<=320&&narrow.body<=320,narrow);
  check('long hierarchy stays inside root horizontal scrollport at 320px',narrow.listWidth<narrow.listScrollWidth&&narrow.currentTag==='LI',narrow);
  await capture('narrow-320');await send('Emulation.clearDeviceMetricsOverride');

  await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
  const reduced=await evaluate("getComputedStyle(document.querySelector('[aria-label=\"Breadcrumb\"] a')).transitionDuration");
  check('reduced-motion suppresses ancestor link transition',reduced.split(',').every(x=>parseFloat(x)===0),reduced);
  await capture('reduced-motion');
  if(!nativeForcedColors) await send('Emulation.setEmulatedMedia',{features:[{name:'forced-colors',value:'active'}]});
  const forced=await evaluate("(()=>{const nav=[...document.querySelectorAll('nav')].find(x=>x.getAttribute('aria-label')==='Breadcrumb');const link=nav?.querySelector('a');const style=link?getComputedStyle(link):null;return{mediaActive:matchMedia('(forced-colors: active)').matches,separatorHidden:nav?.querySelector('.separator')?.getAttribute('aria-hidden'),current:!!nav?.querySelector('[aria-current=page]'),linkAdjust:style?.forcedColorAdjust,outlineColor:style?.outlineColor,outlineWidth:style?.outlineWidth}})()");
  check(nativeForcedColors?'native Windows High Contrast exposes forced-colors to Edge':'emulated forced-colors exposes forced-colors to Edge',forced.mediaActive&&forced.separatorHidden==='true'&&forced.current,forced);
  await capture(nativeForcedColors?'native-forced-colors':'forced-colors');
  if(!nativeForcedColors) await send('Emulation.setEmulatedMedia',{features:[]});
  const ax=await send('Accessibility.getFullAXTree');
  const nodes=ax.nodes||[];
  const namedCurrent=nodes.filter(n=>n.name?.value==='Order 42');
  const domDoc=await send('DOM.getDocument',{depth:-1,pierce:true});
  const currentNode=await send('DOM.querySelector',{nodeId:domDoc.root.nodeId,selector:'[aria-label="Breadcrumb"] [aria-current="page"]'});
  const described=currentNode.nodeId?await send('DOM.describeNode',{nodeId:currentNode.nodeId}):null;
  const currentAx=described?.node?.backendNodeId?await send('Accessibility.getPartialAXTree',{backendNodeId:described.node.backendNodeId,fetchRelatives:false}):{nodes:[]};
  const pageAx=(currentAx.nodes||[]).map(n=>({role:n.role?.value,name:n.name?.value,properties:n.properties}));
  const listItemAx=pageAx.find(n=>n.role==='listitem');
  const hasCurrent=pageAx.some(n=>(n.properties||[]).some(p=>p.name==='current'&&p.value?.value==='page'));
  const axLinks=nodes.filter(n=>n.role?.value==='link').map(n=>n.name?.value);
  check('Chromium AX tree maps the current breadcrumb item to a list item',currentNode.nodeId!==undefined&&listItemAx!==undefined,{pageAx,namedCurrent:namedCurrent.map(n=>({role:n.role?.value,name:n.name?.value,properties:n.properties}))});
  check('Chromium AX tree preserves the non-link current item and its accessible title',listItemAx!==undefined&&namedCurrent.some(n=>n.role?.value==='StaticText'),{pageAx,namedCurrent:namedCurrent.map(n=>({role:n.role?.value,name:n.name?.value})),ariaCurrentDom:'page',chromiumCurrentProperty:hasCurrent});
  check('Chromium AX tree exposes named ancestor links',axLinks.includes('Projects')&&axLinks.includes('Orders'),axLinks);  check('no uncaught browser exceptions, console errors or failed network responses',runtimeErrors.length===0,runtimeErrors);

  const result={issue:511,capturedAt:new Date().toISOString(),browser:browserName,mode,route,passed:checks.filter(c=>c.pass).length,failed:failures,checks,runtimeErrors,axCurrentPage:pageAx.length};
  const report=join(evidenceDirectory,browserName.toLowerCase()+'-'+mode.toLowerCase()+'.json');
  await writeFile(report,JSON.stringify(result,null,2)+'\n','utf8');
  console.log('BREADCRUMB_ITEM_RESULT '+JSON.stringify(result));
  if(failures)process.exitCode=1;
}catch(error){console.error('BREADCRUMB_ITEM_PROBE_FATAL '+(error?.stack||error));process.exitCode=1;}
finally{for(const waiter of pending.values())waiter.reject(new Error('Probe ended'));socket?.close();if(browser&&!browser.killed)browser.kill();await wait(350);}