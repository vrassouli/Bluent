#!/usr/bin/env node
// #449 isolated Chromium probe; browser-emulated forced-colors is not native OS acceptance.
import {spawn} from 'node:child_process';
import {mkdir,mkdtemp,readFile,writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {setTimeout as wait} from 'node:timers/promises';
const base=(process.argv[2]||'http://127.0.0.1:5279').replace(/\/$/,'');
const mode=process.env.BLUENT_V3_PROGRESSBAR_MODE==='Server'?'Server':'WebAssembly';
const route=mode==='Server'?'/compatibility/progress-bars-server':'/components/progress-bars';
const exe=process.env.CHROME_PATH||'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const browserName=/msedge/i.test(exe)?'Edge':'Chrome';
const prefix=process.env.BLUENT_V3_PROGRESSBAR_PROFILE_PREFIX||'';
if(!/^bluent-v3-449-progressbar-[a-f0-9]{32}-$/.test(prefix)) throw Error('Unsafe QA profile prefix');
const profile=await mkdtemp(join(tmpdir(),prefix));
const evidence=join(process.cwd(),'docs/v3/quality/evidence/issue-449');
await mkdir(evidence,{recursive:true});
const checks=[],errors=[],pending=new Map(); let browser,socket,seq=0,failures=0;
function check(name,ok,detail=null){checks.push({name,pass:!!ok,detail});console.log('QA '+(ok?'PASS ':'FAIL ')+name);if(!ok)failures++;}
async function poll(fn,ms,msg){const end=Date.now()+ms;while(Date.now()<end){try{const x=await fn();if(x)return x;}catch{}await wait(200);}throw Error(msg);}
function send(method,params={}){return new Promise((resolve,reject)=>{const id=++seq,t=setTimeout(()=>{pending.delete(id);reject(Error('CDP timeout '+method));},20000);pending.set(id,{resolve:x=>{clearTimeout(t);resolve(x)},reject});socket.send(JSON.stringify({id,method,params}));});}
async function ev(expr){const r=await send('Runtime.evaluate',{expression:expr,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.text);return r.result?.value;}
async function snap(name){const r=await send('Page.captureScreenshot',{format:'png',fromSurface:true,captureBeyondViewport:true});const file=join(evidence,browserName.toLowerCase()+'-'+mode.toLowerCase()+'-'+name+'.png');await writeFile(file,Buffer.from(r.data,'base64'));}
try{
 browser=spawn(exe,['--headless=new','--no-sandbox','--disable-gpu','--no-first-run','--disable-extensions','--remote-debugging-port=0','--remote-allow-origins=*','--user-data-dir='+profile,'about:blank'],{stdio:'ignore',windowsHide:true});
 const port=await poll(async()=>{const d=await readFile(join(profile,'DevToolsActivePort'),'utf8');return d.trim().split(/\r?\n/)[0]},60000,'DevToolsActivePort missing');
 const tabs=await(await fetch('http://127.0.0.1:'+port+'/json/list')).json(),tab=tabs.find(x=>x.type==='page'&&x.webSocketDebuggerUrl);
 if(!tab)throw Error('CDP page missing');
 socket=new WebSocket(tab.webSocketDebuggerUrl);
 await new Promise((res,rej)=>{socket.addEventListener('open',res,{once:true});socket.addEventListener('error',rej,{once:true})});
 socket.addEventListener('message',e=>{const m=JSON.parse(e.data),w=pending.get(m.id);if(w){pending.delete(m.id);m.error?w.reject(Error(JSON.stringify(m.error))):w.resolve(m.result||{});}if(m.method==='Runtime.exceptionThrown')errors.push(m.params?.exceptionDetails?.text);if(m.method==='Runtime.consoleAPICalled'&&m.params?.type==='error')errors.push((m.params.args||[]).map(x=>x.value||x.description||'').join(' '));if(m.method==='Network.loadingFailed')errors.push(m.params?.errorText);if(m.method==='Network.responseReceived'&&m.params?.response?.status>=400&&!m.params.response.url.includes('hot-reload-settings.json'))errors.push({status:m.params.response.status,url:m.params.response.url});});
 for(const name of ['Page.enable','Runtime.enable','Network.enable','Log.enable','Accessibility.enable'])await send(name);
 await send('Page.navigate',{url:base+route});
 await poll(()=>ev("document.readyState==='complete'"),20000,'Document not loaded');
 await poll(()=>ev("document.querySelector('h1')?.textContent.trim()==='Progress Bars'"),mode==='Server'?60000:120000,'ProgressBar demo missing');
 await send('Emulation.setDeviceMetricsOverride',{width:1440,height:1200,deviceScaleFactor:1,mobile:false});
 if(mode==='Server')await poll(()=>ev("document.querySelector('#progressbar-server-ready')?.dataset.ready==='true'"),30000,'InteractiveServer not interactive');
 await wait(500);
 const initial=await ev(`(()=>{const e=[...document.querySelectorAll('.bui-progress-bar')].find(x=>x.querySelector('.message')?.textContent.trim()==='Uploading project files');const id=e?.getAttribute('aria-labelledby'),l=id&&document.getElementById(id);return {found:!!e,role:e?.getAttribute('role'),min:e?.getAttribute('aria-valuemin'),max:e?.getAttribute('aria-valuemax'),now:e?.getAttribute('aria-valuenow'),label:l?.textContent.trim(),id,lid:l?.id,tab:e?.getAttribute('tabindex'),live:e?.getAttribute('aria-live'),tabs:e?.querySelectorAll('a,button,input,[tabindex]').length};})()`);
 check('determinate role/range/value',initial.found&&initial.role==='progressbar'&&initial.min==='0'&&initial.max==='100'&&initial.now==='42',initial);
 check('visible message names a non-interactive progressbar',initial.id===initial.lid&&initial.label==='Uploading project files'&&initial.tab===null&&initial.live===null&&initial.tabs===0,initial);
 const ax=await send('Accessibility.getFullAXTree'),nodes=(ax.nodes||[]).filter(n=>n.role?.value==='progressbar'&&n.name?.value==='Uploading project files'&&n.value?.value===42);
 check('Chromium AX tree exposes named progress value',nodes.length>0,nodes.slice(0,2).map(n=>({role:n.role?.value,name:n.name?.value,value:n.value?.value})));
 const external=await ev(`(()=>{const e=[...document.querySelectorAll('.bui-progress-bar[aria-label]')].find(x=>!x.querySelector('.message'));return {label:e?.getAttribute('aria-label'),found:!!e};})()`);
 check('message-less progress accepts consumer aria-label',external.found&&external.label==='Data migration progress',external);
 const colors=await ev(`({success:[...document.querySelectorAll('.bui-progress-bar')].some(e=>e.classList.contains('success')),warning:[...document.querySelectorAll('.bui-progress-bar')].some(e=>e.classList.contains('warning')),error:[...document.querySelectorAll('.bui-progress-bar')].some(e=>e.classList.contains('error')),large:[...document.querySelectorAll('.bui-progress-bar')].some(e=>e.classList.contains('large'))})`);
 check('semantic colors and large size represented',colors.success&&colors.warning&&colors.error&&colors.large,colors);
 await snap('desktop');
 await ev("(()=>{const e=document.querySelector('#progress-value');e.value='76';e.dispatchEvent(new Event('input',{bubbles:true}));})()");
 await poll(()=>ev(`(()=>[...document.querySelectorAll('.bui-progress-bar')].find(e=>e.querySelector('.message')?.textContent.trim()==='Uploading project files')?.getAttribute('aria-valuenow')==='76')()`),10000,'Blazor range update failed');
 await ev("(()=>{const e=document.querySelector('#progress-color');e.value='Success';e.dispatchEvent(new Event('change',{bubbles:true}));})()");
 await poll(()=>ev(`(()=>[...document.querySelectorAll('.bui-progress-bar')].find(e=>e.querySelector('.message')?.textContent.trim()==='Uploading project files')?.classList.contains('success'))()`),10000,'Color update failed');
 await ev("(()=>{const e=document.querySelector('#progress-size');e.value='Large';e.dispatchEvent(new Event('change',{bubbles:true}));})()");
 await poll(()=>ev(`(()=>[...document.querySelectorAll('.bui-progress-bar')].find(e=>e.querySelector('.message')?.textContent.trim()==='Uploading project files')?.classList.contains('large'))()`),10000,'Size update failed');
 check('interactive value, color and size controls update',true,{value:76,color:'Success',size:'Large'});
 await ev("(()=>{const e=document.querySelector('#progress-indeterminate');e.checked=true;e.dispatchEvent(new Event('change',{bubbles:true}));})()");
 await poll(()=>ev(`(()=>[...document.querySelectorAll('.bui-progress-bar')].find(e=>e.querySelector('.message')?.textContent.trim()==='Uploading project files')?.classList.contains('indeterminate'))()`),10000,'Indeterminate update failed');
 const ind=await ev(`(()=>{const e=[...document.querySelectorAll('.bui-progress-bar')].find(x=>x.querySelector('.message')?.textContent.trim()==='Uploading project files');return {now:e?.getAttribute('aria-valuenow'),style:e?.querySelector('.bar')?.getAttribute('style'),label:e?.getAttribute('aria-labelledby')};})()`);
 check('indeterminate omits value and percentage width',ind.now===null&&ind.style===null&&!!ind.label,ind);
 await snap('indeterminate');
 await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'no-preference'}]});
 const rtl=await ev(`(()=>{const e=document.querySelector('[dir="rtl"] .bui-progress-bar.indeterminate'),b=e?.querySelector('.bar');return {found:!!e,dir:e?getComputedStyle(e).direction:null,name:b?getComputedStyle(b).animationName:null};})()`);
 check('RTL reverses indeterminate travel',rtl.found&&rtl.dir==='rtl'&&rtl.name==='marquee-rtl',rtl);
 await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
 const reduced=await ev(`(()=>{const b=document.querySelector('.bui-progress-bar.indeterminate .bar'),s=b&&getComputedStyle(b);return {matches:matchMedia('(prefers-reduced-motion: reduce)').matches,name:s?.animationName,iterations:s?.animationIterationCount,duration:s?.animationDuration,transition:s?.transitionDuration};})()`);
 check('reduced-motion limits indeterminate movement to one cycle',reduced.matches&&reduced.name==='progressbar-reduced-once-ltr'&&reduced.iterations==='1'&&reduced.duration==='1.2s',reduced);
 await snap('reduced-motion');
 await send('Emulation.setEmulatedMedia',{features:[{name:'forced-colors',value:'active'}]});
 const forced=await ev(`(()=>{const b=document.querySelector('.bui-progress-bar.indeterminate .bar'),t=b?.parentElement,s=b&&getComputedStyle(b),ts=t&&getComputedStyle(t);return {matches:matchMedia('(forced-colors: active)').matches,adjust:s?.forcedColorAdjust,fill:s?.backgroundColor,track:ts?.backgroundColor,outline:ts?.outlineStyle??null,outlineWidth:ts?.outlineWidth??null,shadow:ts?.boxShadow};})()`);
 check('forced-colors renders system fill and track boundary',forced.matches&&forced.adjust==='none'&&forced.outline==='solid'&&parseFloat(forced.outlineWidth)>0,forced);
 await snap('forced-colors');
 await send('Emulation.setEmulatedMedia',{features:[]});
 await send('Emulation.setDeviceMetricsOverride',{width:320,height:900,deviceScaleFactor:1,mobile:false});
 const narrow=await ev("({viewport:innerWidth,doc:document.documentElement.scrollWidth,body:document.body.scrollWidth})");
 check('320px layout has no horizontal overflow',narrow.doc<=320&&narrow.body<=320,narrow);
 await snap('mobile-320');
 check('no unexpected runtime, console or network failures',errors.length===0,errors);
 const result={issue:449,capturedAt:new Date().toISOString(),browser:browserName,mode,route,passed:checks.filter(x=>x.pass).length,failed:failures,checks,errors,note:'Browser-emulated forced-colors is not native Windows Contrast Themes; no spoken screen-reader output is claimed.'};
 await writeFile(join(evidence,browserName.toLowerCase()+'-'+mode.toLowerCase()+'.json'),JSON.stringify(result,null,2)+'\n','utf8');
 console.log('PROGRESSBAR_RESULT '+JSON.stringify(result));if(failures)process.exitCode=1;
}catch(e){console.error('PROGRESSBAR_PROBE_FATAL '+(e?.stack||e));process.exitCode=1;}
finally{for(const w of pending.values())w.reject(Error('Probe ended'));socket?.close();if(browser&&!browser.killed)browser.kill();await wait(350);}
