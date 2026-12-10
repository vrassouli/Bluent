#!/usr/bin/env node
// #467 real-browser Breadcrumb probe. Chromium AX tree is diagnostic, not spoken AT certification.
import {spawn} from 'node:child_process';
import {mkdir,mkdtemp,readFile,writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {setTimeout as wait} from 'node:timers/promises';

const base=(process.argv[2]||'http://127.0.0.1:5279').replace(/\/$/,'');
const mode=process.env.BLUENT_V3_BREADCRUMB_MODE==='Server'?'Server':'WebAssembly';
const route='/components/breadcrumbs';
const browserPath=process.env.CHROME_PATH||'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const browserName=/msedge/i.test(browserPath)?'Edge':'Chrome';
const prefix=process.env.BLUENT_V3_BREADCRUMB_PROFILE_PREFIX||'';
if(!/^bluent-v3-467-breadcrumb-[a-f0-9]{32}-$/.test(prefix)) throw new Error('Unsafe QA profile prefix');

const profile=await mkdtemp(join(tmpdir(),prefix));
const evidence=join(process.cwd(),'docs','v3','quality','evidence','issue-467','runtime');
await mkdir(evidence,{recursive:true});
const checks=[],errors=[],pending=new Map();
let browser,socket,seq=0,failed=0;

function check(name,pass,detail){checks.push({name,pass:!!pass,detail:detail??null});console.log('QA '+(pass?'PASS ':'FAIL ')+name);if(!pass)failed++;}
async function poll(fn,ms,message){const end=Date.now()+ms;while(Date.now()<end){try{const v=await fn();if(v)return v;}catch{}await wait(250);}throw new Error(message);}
function send(method,params={}){return new Promise((resolve,reject)=>{const id=++seq;const timer=setTimeout(()=>{pending.delete(id);reject(new Error('CDP timeout '+method));},15000);pending.set(id,{resolve:v=>{clearTimeout(timer);resolve(v);},reject:e=>{clearTimeout(timer);reject(e);}});socket.send(JSON.stringify({id,method,params}));});}
async function evaluate(expression){const r=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw new Error(r.exceptionDetails.text);return r.result?.value;}
async function screenshot(label){const r=await send('Page.captureScreenshot',{format:'png',fromSurface:true,captureBeyondViewport:true});const path=join(evidence,browserName.toLowerCase()+'-'+mode.toLowerCase()+'-'+label+'.png');await writeFile(path,Buffer.from(r.data,'base64'));console.log('BREADCRUMB_SCREENSHOT '+path);}
function saveResult(){return {issue:467,capturedAt:new Date().toISOString(),browser:browserName,mode,route,passed:checks.filter(c=>c.pass).length,failed,checks,errors};}

try{
  browser=spawn(browserPath,['--headless=new','--no-sandbox','--disable-gpu','--no-first-run','--disable-extensions','--remote-debugging-port=0','--remote-allow-origins=*','--user-data-dir='+profile,'about:blank'],{stdio:'ignore',windowsHide:true});
  const port=await poll(async()=>{const v=await readFile(join(profile,'DevToolsActivePort'),'utf8');return v.trim().split(/\r?\n/)[0];},60000,'DevToolsActivePort did not appear');
  const tabs=await(await fetch('http://127.0.0.1:'+port+'/json/list')).json();
  const tab=tabs.find(x=>x.type==='page'&&x.webSocketDebuggerUrl);if(!tab)throw new Error('No browser page');
  socket=new WebSocket(tab.webSocketDebuggerUrl);
  await new Promise((resolve,reject)=>{socket.addEventListener('open',resolve,{once:true});socket.addEventListener('error',reject,{once:true});});
  socket.addEventListener('message',event=>{
    const m=JSON.parse(event.data),w=pending.get(m.id);if(w){pending.delete(m.id);if(m.error)w.reject(new Error(JSON.stringify(m.error)));else w.resolve(m.result||{});}
    if(m.method==='Runtime.exceptionThrown')errors.push({kind:'exception',detail:m.params?.exceptionDetails?.text});
    if(m.method==='Runtime.consoleAPICalled'&&m.params?.type==='error')errors.push({kind:'console',detail:(m.params.args||[]).map(a=>a.value||a.description||'').join(' ')});
    if(m.method==='Network.loadingFailed'&&!String(m.params?.errorText||'').includes('ERR_ABORTED'))errors.push({kind:'network',detail:m.params?.errorText});
    if(m.method==='Network.responseReceived'&&m.params?.response?.status>=400){const r=m.params.response;if(!r.url.includes('/dotnet-browser-tools/hot-reload-settings.json'))errors.push({kind:'http',status:r.status,url:r.url});}
  });
  await send('Page.enable');await send('Runtime.enable');await send('Network.enable');await send('Log.enable');await send('Accessibility.enable');
  await send('Emulation.setDeviceMetricsOverride',{width:1440,height:1100,deviceScaleFactor:1,mobile:false});
  await send('Page.navigate',{url:base+route});
  await poll(()=>evaluate("document.readyState==='complete'"),15000,'Document did not load');
  await poll(()=>evaluate("document.querySelector('h1')?.textContent?.trim()==='Breadcrumbs'"),mode==='Server'?60000:120000,'Breadcrumb showcase did not render');

  const desktop=await evaluate("(()=>{const navs=[...document.querySelectorAll('.bui-breadcrumb')];const pick=label=>navs.find(n=>n.getAttribute('aria-label')===label);const small=pick('Breadcrumb, small'),medium=pick('Breadcrumb, medium'),large=pick('Breadcrumb, large'),long=pick('Breadcrumb, long hierarchy'),rtl=pick('مسیر راهنما');const list=n=>n?.querySelector(':scope > ol.list');const css=n=>n?getComputedStyle(n):null;const longList=list(long);const sep=rtl?.querySelector('.seperator .icon');const current=navs[0]?.querySelector('.item.current');const currentLink=current?.querySelector('a');return{current:{itemClass:current?.className??null,tag:currentLink?.tagName??null,href:currentLink?.getAttribute('href')??null,ariaCurrent:currentLink?.getAttribute('aria-current')??null},title:document.querySelector('h1')?.textContent?.trim(),navCount:navs.length,navs:navs.map(n=>({tag:n.tagName,label:n.getAttribute('aria-label'),listTag:list(n)?.tagName,flexWrap:list(n)?css(list(n)).flexWrap:null,overflowX:list(n)?css(list(n)).overflowX:null})),sizes:{small:small?css(small).getPropertyValue('--bui-breadcrumb-item-height').trim():null,medium:medium?css(medium).getPropertyValue('--bui-breadcrumb-item-height').trim():null,large:large?css(large).getPropertyValue('--bui-breadcrumb-item-height').trim():null},long:{clientWidth:longList?.clientWidth,scrollWidth:longList?.scrollWidth,scrollLeft:longList?.scrollLeft},rtl:{direction:rtl?css(rtl).direction:null,separatorTransform:sep?getComputedStyle(sep).transform:null},bodyWidth:document.body.scrollWidth,viewport:document.documentElement.clientWidth};})()");
  check('showcase renders all expected breadcrumb landmarks',desktop.title==='Breadcrumbs'&&desktop.navCount>=7&&desktop.navs.every(n=>n.tag==='NAV'&&n.listTag==='OL'),{title:desktop.title,navCount:desktop.navCount,navs:desktop.navs});
  check('consumer-provided accessible names reach the nav landmarks',desktop.navs.some(n=>n.label==='Breadcrumb')&&desktop.navs.some(n=>n.label==='مسیر راهنما'),desktop.navs.map(n=>n.label));
  check('ordered lists stay single-line and horizontally scrollable',desktop.navs.every(n=>n.flexWrap==='nowrap'&&n.overflowX==='auto'),desktop.navs);
  check('Small, Medium and Large sizes resolve to 24px, 32px and 40px',desktop.sizes.small==='24px'&&desktop.sizes.medium==='32px'&&desktop.sizes.large==='40px',desktop.sizes);
  check('long hierarchy exceeds its constrained inline viewport',desktop.long.scrollWidth>desktop.long.clientWidth,desktop.long);
  check('RTL host direction mirrors the separator',desktop.rtl.direction==='rtl'&&desktop.rtl.separatorTransform!=='none',desktop.rtl);
  const features=await evaluate("(()=>{const n=document.querySelector('[aria-label=\"Breadcrumb, item features\"]');return{tag:n?.tagName,itemCount:n?.querySelectorAll(':scope > ol > .item').length,icons:n?.querySelectorAll(':scope > ol > .item .icon').length,target:n?.querySelector('a[target=\"_blank\"]')?.getAttribute('target')};})()");
  check('demo covers BreadcrumbItem icons and native target',features.tag==='NAV'&&features.icons>=2&&features.target==='_blank',features);
  await send('Input.dispatchMouseEvent',{type:'mouseMoved',x:4,y:4});
  await wait(180);
  await screenshot('desktop');

  const focused=await evaluate("(()=>{const n=document.querySelector('[aria-label=\"Breadcrumb, long hierarchy\"]');const a=n?.querySelector('.item a[href]');const b=a?.parentElement?.nextElementSibling?.nextElementSibling?.querySelector('a[href]');a?.focus();return{firstFocused:document.activeElement===a,firstTabIndex:a?.tabIndex,nextExists:!!b,nextTabIndex:b?.tabIndex};})()");
  await send('Input.dispatchKeyEvent',{type:'keyDown',key:'Tab',code:'Tab',windowsVirtualKeyCode:9});
  await send('Input.dispatchKeyEvent',{type:'keyUp',key:'Tab',code:'Tab',windowsVirtualKeyCode:9});
  const keyboard=await evaluate("(()=>{const n=document.querySelector('[aria-label=\"Breadcrumb, long hierarchy\"]');const links=[...n.querySelectorAll('.item a[href]')];return{activeIndex:links.indexOf(document.activeElement),activeTag:document.activeElement?.tagName,activeHref:document.activeElement?.getAttribute('href'),focusVisible:document.activeElement?.matches(':focus-visible')};})()");
  check('native Tab can move between breadcrumb links',focused.firstFocused&&focused.firstTabIndex===0&&keyboard.activeIndex===1&&keyboard.activeTag==='A',{focused,keyboard});
  const focusStyle=await evaluate("(()=>{const a=document.activeElement;const s=a&&a.matches('.bui-breadcrumb a')?getComputedStyle(a):null;return{tag:a?.tagName,focusVisible:a?.matches(':focus-visible')??false,outlineStyle:s?.outlineStyle??null,outlineWidth:s?.outlineWidth??null,outlineOffset:s?.outlineOffset??null,outlineColor:s?.outlineColor??null};})()");
  check('keyboard-focused breadcrumb link has a visible 2px focus ring',keyboard.activeTag==='A'&&focusStyle.focusVisible&&focusStyle.outlineStyle==='solid'&&focusStyle.outlineWidth==='2px'&&focusStyle.outlineOffset==='2px',focusStyle);

  const focusEdges = await evaluate("(()=>{const n=document.querySelector('[aria-label=\\\"Breadcrumb, long hierarchy\\\"]');const list=n.querySelector(':scope > ol.list');const links=[...n.querySelectorAll('.item a[href]')];const extent=4;const measure=(a)=>{const r=a.getBoundingClientRect(),b=list.getBoundingClientRect();const clip={left:b.left+list.clientLeft,top:b.top+list.clientTop,right:b.left+list.clientLeft+list.clientWidth,bottom:b.top+list.clientTop+list.clientHeight};return{active:document.activeElement===a,focusVisible:a.matches(':focus-visible'),left:r.left-extent-clip.left,right:clip.right-(r.right+extent),top:r.top-extent-clip.top,bottom:clip.bottom-(r.bottom+extent),scrollLeft:list.scrollLeft,maxScrollLeft:list.scrollWidth-list.clientWidth};};list.scrollLeft=0;links[0]?.focus();const leading=measure(links[0]);list.scrollLeft=list.scrollWidth;links.at(-1)?.focus();const trailing=measure(links.at(-1));return{linkCount:links.length,leading,trailing};})()");
  await screenshot('focus-leading');
  await screenshot('focus-trailing');
  const focusEdgesPass = ['left','right','top','bottom'].every(k=>focusEdges.leading[k]>=0&&focusEdges.trailing[k]>=0)
    && focusEdges.leading.active && focusEdges.trailing.active
    && focusEdges.leading.scrollLeft===0
    && focusEdges.trailing.scrollLeft===focusEdges.trailing.maxScrollLeft;
  check('leading and trailing focused-link focus rings are not clipped at either scroll edge',focusEdgesPass,focusEdges);
  const themeBefore=await evaluate("(()=>{const e=document.querySelector('.bui-breadcrumb')?.closest('[data-bui-theme]')??document.documentElement;const a=document.querySelector('.bui-breadcrumb a[href]');return{element:e.tagName,attribute:e.getAttribute('data-bui-theme'),color:getComputedStyle(e).getPropertyValue('--colorStrokeFocus2').trim(),background:getComputedStyle(e).getPropertyValue('--colorNeutralBackground1').trim()};})()");
  const themeAfter=await evaluate("(()=>{const e=document.querySelector('.bui-breadcrumb')?.closest('[data-bui-theme]')??document.documentElement;e.setAttribute('data-bui-theme','dark');const a=document.querySelector('.bui-breadcrumb a[href]');return{color:getComputedStyle(e).getPropertyValue('--colorStrokeFocus2').trim(),background:getComputedStyle(e).getPropertyValue('--colorNeutralBackground1').trim()};})()");
  await wait(150);
  await screenshot('desktop-dark');
  await evaluate("(()=>{const e=document.querySelector('.bui-breadcrumb')?.closest('[data-bui-theme]')??document.documentElement;if("+JSON.stringify(themeBefore.attribute)+"===null)e.removeAttribute('data-bui-theme');else e.setAttribute('data-bui-theme',"+JSON.stringify(themeBefore.attribute)+");return true;})()");
  check('breadcrumb focus and surface tokens respond to light/dark theme switch',themeBefore.background!==themeAfter.background&&themeBefore.color!==themeAfter.color,{light:themeBefore,dark:themeAfter});

  await send('Emulation.setEmulatedMedia',{features:[{name:'forced-colors',value:'active'}]});
  const forced=await evaluate("(()=>{const a=document.activeElement;const s=a&&a.matches('.bui-breadcrumb a')?getComputedStyle(a):null;return{tag:a?.tagName,focusVisible:a?.matches(':focus-visible')??false,matches:matchMedia('(forced-colors: active)').matches,outlineStyle:s.outlineStyle,outlineWidth:s.outlineWidth,outlineColor:s.outlineColor,forcedColorAdjust:s.forcedColorAdjust};})()");
  check('forced-colors emulation preserves the native system focus indicator',forced.matches&&forced.tag==='A'&&forced.focusVisible&&forced.outlineStyle!=='none'&&['2px','3px'].includes(forced.outlineWidth)&&forced.forcedColorAdjust==='auto',forced);
  await screenshot('forced-colors');
  await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
  const motion=await evaluate("(()=>{const a=document.querySelector('.bui-breadcrumb a[href]');return{matches:matchMedia('(prefers-reduced-motion: reduce)').matches,transitionDuration:getComputedStyle(a).transitionDuration};})()");
  check('reduced-motion preference disables breadcrumb transitions',motion.matches&&motion.transitionDuration==='0s',motion);
  await screenshot('reduced-motion');
  await send('Emulation.setEmulatedMedia',{features:[]});
  check('current-page anchor without href and aria-current remains a tracked #511 item gap',desktop.current.tag==='A'&&desktop.current.href===null&&desktop.current.ariaCurrent===null,desktop.current);

  await send('Emulation.setDeviceMetricsOverride',{width:320,height:900,deviceScaleFactor:1,mobile:false});
  await wait(300);
  const narrow=await evaluate("(()=>{const n=document.querySelector('[aria-label=\"Breadcrumb, long hierarchy\"]');const l=n?.querySelector(':scope > ol.list');return{viewport:document.documentElement.clientWidth,documentWidth:document.documentElement.scrollWidth,navWidth:n?.clientWidth,listWidth:l?.clientWidth,listScrollWidth:l?.scrollWidth,overflowX:l?getComputedStyle(l).overflowX:null,flexWrap:l?getComputedStyle(l).flexWrap:null};})()");
  check('320px viewport keeps the long breadcrumb constrained and scrollable',narrow.navWidth<=narrow.viewport&&narrow.listScrollWidth>narrow.listWidth&&narrow.overflowX==='auto'&&narrow.flexWrap==='nowrap',narrow);
  check('breadcrumb demo does not force page-level horizontal overflow',narrow.documentWidth<=narrow.viewport,{documentWidth:narrow.documentWidth,viewport:narrow.viewport});
  await screenshot('narrow-320');
  await send('Emulation.clearDeviceMetricsOverride');

  const ax=await send('Accessibility.getFullAXTree');
  const axNav=(ax.nodes||[]).find(x=>x.role?.value==='navigation'&&x.name?.value==='Breadcrumb');
  const axRtl=(ax.nodes||[]).find(x=>x.role?.value==='navigation'&&x.name?.value==='مسیر راهنما');
  check('Chromium AX tree exposes consumer-named navigation landmarks',!!axNav&&!!axRtl,{breadcrumb:axNav?{role:axNav.role.value,name:axNav.name.value}:null,rtl:axRtl?{role:axRtl.role.value,name:axRtl.name.value}:null});
  check('no unexpected browser exceptions, console errors or failed network requests',errors.length===0,errors);

  const result=saveResult();
  await writeFile(join(evidence,browserName.toLowerCase()+'-'+mode.toLowerCase()+'.json'),JSON.stringify(result,null,2)+'\n','utf8');
  console.log('BREADCRUMB_RESULT '+JSON.stringify(result));
  if(failed)process.exitCode=1;
}catch(error){
  console.error('BREADCRUMB_PROBE_FATAL '+(error?.stack||error));
  const result={...saveResult(),fatal:error?.stack||String(error)};
  try{await writeFile(join(evidence,browserName.toLowerCase()+'-'+mode.toLowerCase()+'.json'),JSON.stringify(result,null,2)+'\n','utf8');}catch{}
  process.exitCode=1;
}finally{
  for(const w of pending.values())w.reject(new Error('Probe ended'));
  socket?.close();if(browser&&!browser.killed)browser.kill();await wait(350);
}
