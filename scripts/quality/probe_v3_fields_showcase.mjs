#!/usr/bin/env node
// Focused local Chrome probe for Bluent v3 Issue #668 Fields migration.
import { spawn } from 'node:child_process';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';

const base=(process.argv[2]||'http://127.0.0.1:5588').replace(/\/$/,'');
const serverMode=(process.env.BLUENT_FIELDS_RENDER_MODE||'').includes('InteractiveServer');
const executable=process.env.BROWSER_PATH||process.env.CHROME_PATH||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const profile=await mkdtemp(join(tmpdir(),'bluent-v3-668-fields-'));
const routes=[['/components/fields','Fields and forms'],['/components/text-fields','TextField'],['/components/numeric-fields','NumericField'],['/components/date-fields','DateField'],['/components/time-fields','TimeField'],['/components/masked-fields','MaskedField'],['/components/select-fields','SelectField'],['/components/otp-fields','OtpField'],['/components/checkboxes','Checkbox'],['/components/switches','Switch']];
const checks=[],signals=[],pending=new Map();let browser,ws,sequence=0;
const check=(name,pass,detail=null)=>{checks.push({name,pass:!!pass,detail});console.log(`QA CHECK ${pass?'PASS':'FAIL'} ${name}`);if(!pass&&detail!==null)console.log(JSON.stringify(detail));};
const send=(method,params={})=>new Promise((resolve,reject)=>{const id=++sequence,timer=setTimeout(()=>{pending.delete(id);reject(new Error(`CDP timeout: ${method}`));},15000);pending.set(id,{resolve:v=>{clearTimeout(timer);resolve(v);},reject});ws.send(JSON.stringify({id,method,params}));});
const evaluate=async expression=>{const r=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw new Error(r.exceptionDetails.text||'Browser JS error');return r.result?.value;};
const poll=async(fn,label,timeout=30000)=>{const end=Date.now()+timeout;while(Date.now()<end){try{const v=await fn();if(v)return v;}catch{}await delay(150);}throw new Error(`Timed out waiting for ${label}`);};
const key=async(name,code,vk)=>{await send('Input.dispatchKeyEvent',{type:'keyDown',key:name,code,windowsVirtualKeyCode:vk,nativeVirtualKeyCode:vk});await send('Input.dispatchKeyEvent',{type:'keyUp',key:name,code,windowsVirtualKeyCode:vk,nativeVirtualKeyCode:vk});};
try{
 browser=spawn(executable,['--headless=new','--no-sandbox','--disable-gpu','--no-first-run','--disable-extensions','--disable-crash-reporter','--disable-breakpad','--remote-debugging-port=0','--remote-allow-origins=*',`--user-data-dir=${profile}`,'about:blank'],{stdio:'ignore',windowsHide:true});
 const port=await poll(async()=>(await readFile(join(profile,'DevToolsActivePort'),'utf8')).trim().split(/\r?\n/)[0],'Chrome DevTools port',60000);
 const tabs=await(await fetch(`http://127.0.0.1:${port}/json/list`)).json(),tab=tabs.find(x=>x.type==='page'&&x.webSocketDebuggerUrl);if(!tab)throw new Error('No Chrome CDP page');
 ws=new WebSocket(tab.webSocketDebuggerUrl);await new Promise((resolve,reject)=>{ws.addEventListener('open',resolve,{once:true});ws.addEventListener('error',reject,{once:true});});
 ws.addEventListener('message',e=>{const m=JSON.parse(e.data);if(m.id&&pending.has(m.id)){const w=pending.get(m.id);pending.delete(m.id);m.error?w.reject(new Error(JSON.stringify(m.error))):w.resolve(m.result||{});}if(m.method==='Runtime.exceptionThrown')signals.push({type:'exception',text:m.params?.exceptionDetails?.text});if(m.method==='Runtime.consoleAPICalled'&&m.params?.type==='error')signals.push({type:'console-error',text:m.params?.args?.map(x=>x.value||x.description||'').join(' ').slice(0,400)});if(m.method==='Network.responseReceived'&&m.params?.response?.status>=500)signals.push({type:'http',status:m.params.response.status,url:m.params.response.url});});
 await send('Page.enable');await send('Runtime.enable');await send('Network.enable');
 for(const [route,title] of routes){
  await send('Page.navigate',{url:base+route});
  await poll(()=>evaluate(`document.readyState!=='loading'&&document.body.innerText.includes(${JSON.stringify(title)})&&!document.body.innerText.includes('An unhandled error has occurred')`),`${route} renders`);
  const state=await evaluate(`(()=>{const ids=[...document.querySelectorAll('[id]')].map(e=>e.id),duplicates=[...new Set(ids.filter((v,i)=>ids.indexOf(v)!==i))],brokenLabels=[...document.querySelectorAll('label[for]')].map(l=>l.htmlFor).filter(id=>id&&!document.getElementById(id));return {title:${JSON.stringify(title)},h1:[...document.querySelectorAll('h1')].map(e=>e.innerText),ids:ids.length,duplicates,brokenLabels,errorBanner:!!document.querySelector('#blazor-error-ui')&&getComputedStyle(document.querySelector('#blazor-error-ui')).display!=='none'};})()`);
  check(`${route} direct route renders ${title}`,state.duplicates.length===0&&state.brokenLabels.length===0&&!state.errorBanner,state);
  await send('Page.reload',{ignoreCache:true});
  await poll(()=>evaluate(`location.pathname.endsWith(${JSON.stringify(route)}) && document.body.innerText.includes(${JSON.stringify(title)}) && !document.body.innerText.includes('An unhandled error has occurred')`),`${route} survives refresh`);
  check(`${route} direct URL survives refresh`,true,{route});
 }
 await send('Page.navigate',{url:base+'/components/fields'});
 await poll(()=>evaluate("[...document.querySelectorAll('a[href]')].filter(a=>a.getAttribute('href')?.startsWith('components/')).length>=9"),'Fields index links');
 const indexLinks=await evaluate("[...document.querySelectorAll('a[href]')].map(a=>({text:a.innerText.trim(),href:a.getAttribute('href')})).filter(a=>a.href.startsWith('components/'))");
 const expectedRoutes=['text-fields','numeric-fields','date-fields','time-fields','masked-fields','otp-fields','select-fields','checkboxes','switches'];
 check('Fields index links all nine family showcase routes',expectedRoutes.every(route=>indexLinks.some(link=>link.href===`components/${route}`)),indexLinks);
 await evaluate("[...document.querySelectorAll('a[href]')].find(a=>a.getAttribute('href')==='components/date-fields')?.click();true");
 await poll(()=>evaluate("location.pathname.endsWith('/components/date-fields') && !!document.querySelector('#datefield-day-bounded')"),'DateField navigation from index');
 check('DateField opens through its Fields index link',true,{path:'/components/date-fields'});
 await send('Page.navigate',{url:base+(serverMode?'/components/numeric-fields-server':'/components/numeric-fields')});await poll(()=>evaluate("!!document.querySelector('#numeric-float')"+(serverMode?"&&document.querySelector('#numericfield-interactive-ready')?.dataset.ready==='true'":'')),'NumericField float control'+(serverMode?' and live InteractiveServer circuit':''));
 const before=await evaluate("({value:document.querySelector('#numeric-float').value,output:[...document.querySelectorAll('p')].find(x=>x.textContent.includes('Committed float:'))?.textContent.trim()})");
 await evaluate("document.querySelector('#numeric-float').focus();true");await key('ArrowUp','ArrowUp',38);
 await poll(()=>evaluate("document.querySelector('#numeric-float')?.value==='2.0'"),'float ArrowUp step');
 const after=await evaluate("({value:document.querySelector('#numeric-float').value,output:[...document.querySelectorAll('p')].find(x=>x.textContent.includes('Committed float:'))?.textContent.trim(),aria:document.querySelector('#numeric-float').getAttribute('aria-valuenow')})");
 check('NumericField<float> ArrowUp steps without InvalidCastException',before.value==='1.5'&&after.value==='2.0'&&after.output.includes('2.0')&&after.aria==='2',{before,after});
 await send('Page.navigate',{url:base+(serverMode?'/components/date-fields-server':'/components/date-fields')});await poll(()=>evaluate("!!document.querySelector('#datefield-day-bounded')&&!!document.querySelector('#datefield-required')"+(serverMode?"&&document.querySelector('#datefields-interactive-ready')?.dataset.ready==='true'":'')),'DateField example controls'+(serverMode?' and live InteractiveServer circuit':''));
 const date=await evaluate(`(()=>{const ids=[...document.querySelectorAll('[id]')].map(e=>e.id),duplicates=[...new Set(ids.filter((v,i)=>ids.indexOf(v)!==i))],missingLabels=[...document.querySelectorAll('label[for]')].map(x=>x.htmlFor).filter(id=>id&&!document.getElementById(id));return {inputIds:[...document.querySelectorAll('input')].map(x=>x.id),duplicates,missingLabels,dateOnly:!!document.querySelector('#datefield-dateonly-fa'),month:!!document.querySelector('#datefield-month-mode'),year:!!document.querySelector('#datefield-year-mode'),rtl:document.querySelector('#datefield-dateonly-fa')?.closest('[dir=rtl]')?.getAttribute('dir'),validation:!!document.querySelector('#datefield-required'),addon:!!document.querySelector('#datefield-custom-addon')};})()`);
 check('DateField isolated IDs, labels, DateOnly, Month/Year modes, RTL, validation and addon',date.duplicates.length===0&&date.missingLabels.length===0&&date.dateOnly&&date.month&&date.year&&date.rtl==='rtl'&&date.validation&&date.addon,date);
 if(!serverMode){await send('Emulation.setDeviceMetricsOverride',{width:320,height:800,deviceScaleFactor:1,mobile:false});const narrow=await evaluate("({viewport:innerWidth,documentWidth:document.documentElement.scrollWidth,bodyWidth:document.body.scrollWidth})");check('DateField page stays within 320px viewport',narrow.documentWidth<=narrow.viewport+1&&narrow.bodyWidth<=narrow.viewport+1,narrow);await send('Emulation.clearDeviceMetricsOverride');}
 const dateRoute=serverMode?'/components/date-fields-server':'/components/date-fields';await send('Page.reload',{ignoreCache:true});await poll(()=>evaluate(`location.pathname.endsWith(${JSON.stringify(dateRoute)})&&!!document.querySelector('#datefield-day-bounded')`),'DateField refresh');check('DateField direct URL survives refresh',true,{url:base+(serverMode?'/components/date-fields-server':'/components/date-fields')});
 const blocking=signals.filter(x=>['exception','console-error','http'].includes(x.type));check('No JS exceptions, console errors or HTTP 5xx in route matrix',blocking.length===0,blocking);
 const report={browser:'Chrome',renderMode:process.env.BLUENT_FIELDS_RENDER_MODE||'WebAssembly local Debug',passed:checks.filter(x=>x.pass).length,total:checks.length,checks,runtimeSignals:signals};console.log(JSON.stringify(report,null,2));if(process.env.BLUENT_FIELDS_EVIDENCE_PATH)await writeFile(process.env.BLUENT_FIELDS_EVIDENCE_PATH,JSON.stringify(report,null,2),'utf8');if(checks.some(x=>!x.pass))process.exitCode=1;
}catch(error){console.error(error?.stack||error);if(process.env.BLUENT_FIELDS_EVIDENCE_PATH)await writeFile(process.env.BLUENT_FIELDS_EVIDENCE_PATH,JSON.stringify({error:error?.stack||String(error),checks,runtimeSignals:signals},null,2),'utf8').catch(()=>{});process.exitCode=1;}
finally{try{ws?.close();}catch{}if(browser&&!browser.killed)browser.kill();await delay(250);await rm(profile,{recursive:true,force:true}).catch(()=>{});}
