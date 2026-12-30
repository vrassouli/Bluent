#!/usr/bin/env node
// #453: real Chromium interaction, accessibility, responsive and runtime probe.
import {spawn} from 'node:child_process';
import {mkdir,mkdtemp,readFile,writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {setTimeout as wait} from 'node:timers/promises';

const base=(process.argv[2]||'http://127.0.0.1:5279').replace(/\/$/,'');
const mode=process.env.BLUENT_V3_ACTIONCARD_MODE==='Server'?'Server':'WebAssembly';
const route=mode==='Server'?'/compatibility/action-cards-server':'/components/action-cards';
const exe=process.env.CHROME_PATH||'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const browserName=/msedge/i.test(exe)?'Edge':'Chrome';
const prefix=process.env.BLUENT_V3_ACTIONCARD_PROFILE_PREFIX||'';
if(!/^bluent-v3-453-actioncard-[a-f0-9]{32}-$/.test(prefix))throw Error('Unsafe QA profile prefix');
const profile=await mkdtemp(join(tmpdir(),prefix));
const evidence=join(process.cwd(),'docs/v3/quality/evidence/issue-453');
await mkdir(evidence,{recursive:true});
const checks=[],errors=[],pending=new Map();
let browser,socket,seq=0,failures=0;
function check(name,ok,detail=null){checks.push({name,pass:!!ok,detail});console.log('QA '+(ok?'PASS ':'FAIL ')+name+(detail===null?'':' '+JSON.stringify(detail)));
if(!ok)failures++;}
async function poll(fn,ms,msg){const end=Date.now()+ms;while(Date.now()<end){try{const x=await fn();if(x)return x;}catch{}await wait(150);}throw Error(msg);}
function send(method,params={}){return new Promise((resolve,reject)=>{const id=++seq,t=setTimeout(()=>{pending.delete(id);reject(Error('CDP timeout '+method));},20000);pending.set(id,{resolve:x=>{clearTimeout(t);resolve(x)},reject});socket.send(JSON.stringify({id,method,params}));});}
async function ev(expr){const r=await send('Runtime.evaluate',{expression:expr,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.text);return r.result?.value;}
async function snap(name){const r=await send('Page.captureScreenshot',{format:'png',fromSurface:true,captureBeyondViewport:true});await writeFile(join(evidence,browserName.toLowerCase()+'-'+mode.toLowerCase()+'-'+name+'.png'),Buffer.from(r.data,'base64'));}
function cardExpr(title){return "(()=>[...document.querySelectorAll('.bui-action-card')].find(e=>e.querySelector(':scope > .header .title')?.textContent.trim()==="+JSON.stringify(title)+"))()";}
function childExpr(title,selector){return "("+cardExpr(title)+")?.querySelector("+JSON.stringify(selector)+")";}
async function clickExpr(expr){const b=await ev("(()=>{const e="+expr+";if(!e)throw Error('Missing click target');const r=e.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2,disabled:e.matches(':disabled'),visible:r.width>0&&r.height>0};})()");if(!b.visible||b.disabled)throw Error('Target not clickable '+JSON.stringify(b));await send('Input.dispatchMouseEvent',{type:'mouseMoved',x:b.x,y:b.y});await send('Input.dispatchMouseEvent',{type:'mousePressed',x:b.x,y:b.y,button:'left',clickCount:1});await send('Input.dispatchMouseEvent',{type:'mouseReleased',x:b.x,y:b.y,button:'left',clickCount:1});}
async function keyExpr(expr,keyName,code,vk){await ev("(()=>{const e="+expr+";if(!e)throw Error('Missing key target');e.focus();return document.activeElement===e;})()");await send('Input.dispatchKeyEvent',{type:'keyDown',key:keyName,code,windowsVirtualKeyCode:vk});if(keyName===' ')await send('Input.dispatchKeyEvent',{type:'char',key:' ',code:'Space',text:' ',unmodifiedText:' '});if(keyName==='Enter')await send('Input.dispatchKeyEvent',{type:'char',key:'Enter',code:'Enter',text:'\r',unmodifiedText:'\r'});await send('Input.dispatchKeyEvent',{type:'keyUp',key:keyName,code,windowsVirtualKeyCode:vk});}
try{
 browser=spawn(exe,['--headless=new','--no-sandbox','--disable-gpu','--no-first-run','--disable-extensions','--remote-debugging-port=0','--remote-allow-origins=*','--user-data-dir='+profile,'about:blank'],{stdio:'ignore',windowsHide:true});
 const port=await poll(async()=>{const d=await readFile(join(profile,'DevToolsActivePort'),'utf8');return d.trim().split(/\r?\n/)[0];},60000,'DevToolsActivePort missing');
 const tabs=await(await fetch('http://127.0.0.1:'+port+'/json/list')).json(),tab=tabs.find(x=>x.type==='page'&&x.webSocketDebuggerUrl);if(!tab)throw Error('CDP page missing');
 socket=new WebSocket(tab.webSocketDebuggerUrl);await new Promise((res,rej)=>{socket.addEventListener('open',res,{once:true});socket.addEventListener('error',rej,{once:true});});
 socket.addEventListener('message',e=>{const m=JSON.parse(e.data),w=pending.get(m.id);if(w){pending.delete(m.id);m.error?w.reject(Error(JSON.stringify(m.error))):w.resolve(m.result||{});}if(m.method==='Runtime.exceptionThrown')errors.push({kind:'exception',text:m.params?.exceptionDetails?.text});if(m.method==='Runtime.consoleAPICalled'&&m.params?.type==='error')errors.push({kind:'console',text:(m.params.args||[]).map(x=>x.value||x.description||'').join(' ')});if(m.method==='Network.loadingFailed')errors.push({kind:'network',text:m.params?.errorText});if(m.method==='Network.responseReceived'&&m.params?.response?.status>=400&&!m.params.response.url.includes('hot-reload-settings.json'))errors.push({kind:'http',status:m.params.response.status,url:m.params.response.url});});
 for(const n of ['Page.enable','Runtime.enable','Network.enable','Log.enable','Accessibility.enable'])await send(n);
  await send('Emulation.setEmulatedMedia',{features:[{name:'forced-colors',value:'none'},{name:'prefers-color-scheme',value:'light'}]});
 await send('Page.navigate',{url:base+route});
 await poll(()=>ev("document.readyState==='complete'"),30000,'Document not loaded');
 await poll(()=>ev("document.querySelector('h1')?.textContent.trim()==='Action cards'"),mode==='Server'?60000:120000,'ActionCards page did not render');
 await send('Emulation.setDeviceMetricsOverride',{width:1440,height:1200,deviceScaleFactor:1,mobile:false});
 if(mode==='Server')await poll(()=>ev("document.querySelector('#actioncard-server-ready')?.dataset.ready==='true'"),30000,'InteractiveServer did not hydrate');
 await wait(600);
 const inspect=await ev("(()=>{const f=t=>[...document.querySelectorAll('.bui-action-card')].find(e=>e.querySelector(':scope > .header .title')?.textContent.trim()===t);const root=f('Regional preferences'),expand=f('Regional format'),action=f('Monthly reports'),link=f('Workspace members'),disabled=f('Restricted action'),dl=f('Restricted destination');const title=root?.querySelector(':scope > .header .title'),p=expand?.querySelector(':scope > .header > .header-primary'),sel=expand?.querySelector(':scope > .header > .header-action select'),panel=expand?.querySelector(':scope > .panel'),ap=action?.querySelector(':scope > .header > .header-primary'),ad=action?.querySelector(':scope > .header > .disclosure-trigger'),lp=link?.querySelector(':scope > .header > a.header-primary'),ld=link?.querySelector(':scope > .header > .disclosure-trigger'),db=disabled?.querySelector('button.header-primary'),ul=dl?.querySelector(':scope > .header > [role=link]'),g=document.querySelector('.bui-action-card-group');return {root:{found:!!root,role:root?.getAttribute('role'),tab:root?.getAttribute('tabindex'),label:root?.getAttribute('aria-labelledby'),titleId:title?.id},expand:{found:!!expand,tag:p?.tagName,expanded:p?.getAttribute('aria-expanded'),controls:p?.getAttribute('aria-controls'),panelId:panel?.id,hidden:panel?.hidden,select:!!sel,outside:!!sel&&!p?.contains(sel),trigger:expand?.querySelectorAll(':scope > .header > .disclosure-trigger').length},action:{found:!!action,tag:ap?.tagName,disclosure:!!ad,siblingControls:!!ad&&ap?.parentElement===ad?.parentElement},link:{found:!!link,tag:lp?.tagName,href:lp?.getAttribute('href'),disclosure:!!ld},disabled:{button:!!db,buttonDisabled:db?.disabled,linkTag:ul?.tagName,role:ul?.getAttribute('role'),aria:ul?.getAttribute('aria-disabled'),href:ul?.getAttribute('href'),tab:ul?.getAttribute('tabindex')},group:{found:!!g,role:g?.getAttribute('role'),label:g?.getAttribute('aria-label'),count:g?.querySelectorAll(':scope > .bui-action-card').length}}})()");
 check('tooltip root is a named keyboard-focusable group',inspect.root.found&&inspect.root.role==='group'&&inspect.root.tab==='0'&&inspect.root.label===inspect.root.titleId,inspect.root);
 check('controlled disclosure is native button with collapsed ARIA and independent HeaderAction',inspect.expand.found&&inspect.expand.tag==='BUTTON'&&inspect.expand.expanded==='false'&&inspect.expand.controls===inspect.expand.panelId&&inspect.expand.hidden&&inspect.expand.select&&inspect.expand.outside&&inspect.expand.trigger===0,inspect.expand);
 check('action + expansion renders sibling button and disclosure',inspect.action.found&&inspect.action.tag==='BUTTON'&&inspect.action.disclosure&&inspect.action.siblingControls,inspect.action);
 check('navigation + expansion renders native anchor and sibling disclosure',inspect.link.found&&inspect.link.tag==='A'&&inspect.link.href==='/components/action-cards?#Group'&&inspect.link.disclosure,inspect.link);
 check('disabled action and link expose native unavailable semantics',inspect.disabled.button&&inspect.disabled.buttonDisabled&&inspect.disabled.linkTag==='SPAN'&&inspect.disabled.role==='link'&&inspect.disabled.aria==='true'&&inspect.disabled.href===null&&inspect.disabled.tab==='-1',inspect.disabled);
 check('ActionCardGroup is labelled and keeps three independent cards',inspect.group.found&&inspect.group.role==='group'&&inspect.group.label==='Workspace settings'&&inspect.group.count===3,inspect.group);
 await snap('desktop');
 await clickExpr(childExpr('Monthly reports',':scope > .header > .header-primary'));
 await poll(()=>ev("document.querySelector('[role=status]')?.textContent.trim()==='The reports action was activated.'"),10000,'OnClick callback did not update live status');
 check('native action click invokes OnClick callback',true);
 const disclosure=childExpr('Monthly reports',':scope > .header > .disclosure-trigger');
 await keyExpr(disclosure,'Enter','Enter',13);
 await poll(()=>ev("("+cardExpr('Monthly reports')+")?.querySelector(':scope > .header > .disclosure-trigger')?.getAttribute('aria-expanded')==='true'"),10000,'Enter did not expand');
 let state=await ev("(()=>{const r="+cardExpr('Monthly reports')+";return {expanded:r?.querySelector(':scope > .header > .disclosure-trigger')?.getAttribute('aria-expanded'),hidden:r?.querySelector(':scope > .panel')?.hidden,content:r?.querySelector(':scope > .panel')?.textContent.includes('Operational summary')}})()");
 check('Enter expands with ARIA state and visible panel content',state.expanded==='true'&&state.hidden===false&&state.content,state);
 await keyExpr(disclosure,' ','Space',32);
 await poll(()=>ev("("+cardExpr('Monthly reports')+")?.querySelector(':scope > .header > .disclosure-trigger')?.getAttribute('aria-expanded')==='false'"),10000,'Space did not collapse');
 state=await ev("(()=>{const r="+cardExpr('Monthly reports')+";return {expanded:r?.querySelector(':scope > .header > .disclosure-trigger')?.getAttribute('aria-expanded'),hidden:r?.querySelector(':scope > .panel')?.hidden}})()");
 const status=await ev("document.querySelector('[role=status]')?.textContent.trim()");
 check('Space collapses disclosure without invoking the primary action',state.expanded==='false'&&state.hidden===true&&status==='The reports action was activated.',{state,status});
 await snap('expanded-collapsed');
 const selectExpr=childExpr('Regional format',':scope > .header > .header-action select');
 const cultureSelection=await ev("(()=>{const s="+selectExpr+";if(!s)throw Error('HeaderAction select missing');const o=[...s.options].find(x=>x.value==='fr-FR');if(!o)throw Error('fr-FR culture option missing');s.value=o.value;s.dispatchEvent(new Event('change',{bubbles:true}));return {selected:s.value,label:o.textContent.trim(),options:s.options.length};})()");
await clickExpr(childExpr('Regional format',':scope > .header > .header-primary'));
await poll(()=>ev("("+cardExpr('Regional format')+")?.querySelector(':scope > .panel')?.hidden===false"),10000,'Regional format did not expand after culture selection');
const cultureDetails=await ev("(()=>{const r="+cardExpr('Regional format')+";const values={};for(const dt of r.querySelectorAll('.panel dt'))values[dt.textContent.trim()]=dt.nextElementSibling?.textContent.trim();return values;})()");
check('HeaderAction culture selection updates locale-specific calendar and date/time output',cultureSelection.selected==='fr-FR'&&cultureDetails.Culture==='fr-FR'&&cultureDetails.Calendar==='GregorianCalendar'&&cultureDetails['First day']==='Monday'&&/^\d{2}\/\d{2}\/\d{4}$/.test(cultureDetails['Short date']||'')&&/^\d{2}:\d{2}$/.test(cultureDetails['Short time']||''),{cultureSelection,cultureDetails});
  const ax=await send('Accessibility.getFullAXTree'),groups=(ax.nodes||[]).filter(n=>n.role?.value==='group'&&n.name?.value==='Regional preferences'),buttons=(ax.nodes||[]).filter(n=>n.role?.value==='button'&&n.name?.value?.includes('Expand Monthly reports'));
 check('Chromium accessibility tree exposes named group and disclosure button',groups.length>0&&buttons.length>0,{groups:groups.length,buttons:buttons.length});
 await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'},{name:'forced-colors',value:'none'},{name:'prefers-color-scheme',value:'light'}]});
 const reduced=await ev("(()=>{const b=document.querySelector('.bui-action-card .header-primary');return {matches:matchMedia('(prefers-reduced-motion: reduce)').matches,transition:getComputedStyle(b).transitionDuration}})()");
 check('reduced-motion media query is honored',reduced.matches&&Number.parseFloat(reduced.transition)<=0.001,reduced);
 await send('Emulation.setEmulatedMedia',{features:[{name:'forced-colors',value:'active'}]});
 const forced=await ev("(()=>{const s=getComputedStyle(document.querySelector('.bui-action-card'));return {matches:matchMedia('(forced-colors: active)').matches,shadow:s.boxShadow,border:s.borderColor}})()");
 check('forced-colors removes card elevation and enables system boundary',forced.matches&&forced.shadow==='none'&&forced.border!=='rgba(0, 0, 0, 0)',forced);
 await snap('forced-colors');
 await send('Emulation.setEmulatedMedia',{features:[{name:'forced-colors',value:'none'},{name:'prefers-color-scheme',value:'light'}]});
 await send('Emulation.setDeviceMetricsOverride',{width:320,height:900,deviceScaleFactor:1,mobile:true});
 const narrow=await ev("({viewport:innerWidth,document:document.documentElement.scrollWidth,body:document.body.scrollWidth})");
 check('320px viewport has no horizontal overflow',narrow.viewport===320&&narrow.document<=321&&narrow.body<=321,narrow);
 await snap('mobile-320');
 await ev("document.documentElement.dir='rtl'");
 const rtl=await ev("({direction:getComputedStyle(document.documentElement).direction,viewport:innerWidth,document:document.documentElement.scrollWidth,body:document.body.scrollWidth})");
 check('RTL 320px layout remains within viewport',rtl.direction==='rtl'&&rtl.document<=321&&rtl.body<=321,rtl);
 await snap('mobile-rtl-320');
 await send('Emulation.clearDeviceMetricsOverride');await ev("document.documentElement.removeAttribute('dir')");await send('Emulation.setEmulatedMedia',{features:[{name:'forced-colors',value:'none'},{name:'prefers-color-scheme',value:'light'}]});
 check('no unexpected runtime, console or network failures',errors.length===0,errors);
 const result={issue:453,capturedAt:new Date().toISOString(),browser:browserName,mode,route,passed:checks.filter(x=>x.pass).length,failed:failures,checks,errors,evidenceBoundary:'Browser-emulated forced-colors/reduced-motion is not native Windows Contrast Themes or spoken assistive technology certification.'};
 await writeFile(join(evidence,browserName.toLowerCase()+'-'+mode.toLowerCase()+'.json'),JSON.stringify(result,null,2)+'\n','utf8');
 console.log('ACTIONCARD_RESULT '+JSON.stringify(result));if(failures)process.exitCode=1;
}catch(e){console.error('ACTIONCARD_PROBE_FATAL '+(e?.stack||e));process.exitCode=1;}
finally{for(const w of pending.values())w.reject(Error('Probe ended'));socket?.close();if(browser&&!browser.killed)browser.kill();await wait(350);}
