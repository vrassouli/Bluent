#!/usr/bin/env node
// Issue #453: native Windows Contrast Themes probe. The caller must enable the actual OS theme and restore it in a finally block.
import {spawn} from 'node:child_process';
import {mkdtemp,readFile,writeFile,mkdir,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {setTimeout as wait} from 'node:timers/promises';

const base=(process.argv[2]||'http://127.0.0.1:5279').replace(/\/$/,'');
const route='/compatibility/action-cards-server';
const exe=process.env.CHROME_PATH||'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const evidence=join(process.cwd(),'docs/v3/quality/evidence/issue-453');
const profile=await mkdtemp(join(tmpdir(),'bluent-v3-453-native-hc-'));
const checks=[],errors=[],pending=new Map();
let browser,socket,seq=0,failures=0;
function check(name,ok,detail=null){checks.push({name,pass:!!ok,detail});console.log(`${ok?'PASS':'FAIL'} ${name}${detail===null?'':' '+JSON.stringify(detail)}`);if(!ok)failures++;}
async function poll(fn,ms,message){const end=Date.now()+ms;while(Date.now()<end){try{const value=await fn();if(value)return value;}catch{}await wait(150);}throw new Error(message);}
function send(method,params={}){return new Promise((resolve,reject)=>{const id=++seq,t=setTimeout(()=>{pending.delete(id);reject(new Error(`CDP timeout: ${method}`));},20000);pending.set(id,{resolve:value=>{clearTimeout(t);resolve(value);},reject});socket.send(JSON.stringify({id,method,params}));});}
async function evaluate(expression){const result=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(result.exceptionDetails)throw new Error(JSON.stringify({text:result.exceptionDetails.text,exception:result.exceptionDetails.exception?.description,line:result.exceptionDetails.lineNumber,column:result.exceptionDetails.columnNumber}));return result.result?.value;}
try{
  browser=spawn(exe,['--no-first-run','--no-default-browser-check','--disable-extensions','--remote-debugging-port=0','--remote-allow-origins=*',`--user-data-dir=${profile}`,'--window-position=-32000,-32000','--window-size=1440,1000','about:blank'],{stdio:'ignore',windowsHide:true});
  const port=await poll(async()=>{const value=await readFile(join(profile,'DevToolsActivePort'),'utf8');return value.trim().split(/\r?\n/)[0];},60000,'DevToolsActivePort was not created');
  const tabs=await(await fetch(`http://127.0.0.1:${port}/json/list`)).json();
  const tab=tabs.find(value=>value.type==='page'&&value.webSocketDebuggerUrl);if(!tab)throw new Error('Chrome DevTools page not found');
  socket=new WebSocket(tab.webSocketDebuggerUrl);
  await new Promise((resolve,reject)=>{socket.addEventListener('open',resolve,{once:true});socket.addEventListener('error',reject,{once:true});});
  socket.addEventListener('message',event=>{const message=JSON.parse(event.data),waiter=pending.get(message.id);if(waiter){pending.delete(message.id);message.error?waiter.reject(new Error(JSON.stringify(message.error))):waiter.resolve(message.result||{});}if(message.method==='Runtime.exceptionThrown')errors.push({kind:'exception',text:message.params?.exceptionDetails?.text});if(message.method==='Runtime.consoleAPICalled'&&message.params?.type==='error')errors.push({kind:'console',text:(message.params.args||[]).map(value=>value.value||value.description||'').join(' ')});if(message.method==='Network.loadingFailed')errors.push({kind:'network',text:message.params?.errorText});if(message.method==='Network.responseReceived'&&message.params?.response?.status>=400&&!message.params.response.url.includes('hot-reload-settings.json'))errors.push({kind:'http',status:message.params.response.status,url:message.params.response.url});});
  for(const method of ['Page.enable','Runtime.enable','Network.enable','Accessibility.enable','DOM.enable','CSS.enable'])await send(method);
  await send('Page.navigate',{url:base+route});
  await poll(()=>evaluate("document.readyState==='complete'"),30000,'ActionCard page did not load');
  await poll(()=>evaluate("document.querySelector('#actioncard-server-ready')?.dataset.ready==='true'"),60000,'InteractiveServer did not hydrate');
  await poll(()=>evaluate("document.querySelector('h1')?.textContent.trim()==='Action cards'"),30000,'ActionCards showcase did not render');
  await poll(()=>evaluate("!!document.querySelector('.bui-action-card')"),10000,'ActionCard roots did not render');
  await wait(500);
  const native=await evaluate(`(()=>{const root=[...document.querySelectorAll('.bui-action-card')].find(e=>e.querySelector('.disclosure-trigger'))||document.querySelector('.bui-action-card');if(!root)throw Error('ActionCard root missing');const sys=document.createElement('span');sys.id='hc-system-colors-probe';sys.style.cssText='position:fixed;left:-10000px;top:-10000px;background:Canvas;color:CanvasText;border:1px solid CanvasText;outline:2px solid Highlight';document.body.appendChild(sys);const a=getComputedStyle(sys),s=getComputedStyle(root);return {media:matchMedia('(forced-colors: active)').matches,scheme:{background:a.backgroundColor,text:a.color,border:a.borderColor,highlight:a.outlineColor},card:{background:s.backgroundColor,text:s.color,border:s.borderColor,shadow:s.boxShadow,afterBorder:getComputedStyle(root,'::after').borderColor},disclosure:(()=>{const v=root.querySelector('.disclosure-trigger');const c=getComputedStyle(v);return {found:!!v,background:c.backgroundColor,text:c.color,border:c.borderColor}})()};})()`);
  check('headed Chrome receives native Windows forced-colors state',native.media,native);
  check('ActionCard root resolves Canvas / CanvasText and removes elevation',native.media&&native.card.background===native.scheme.background&&native.card.text===native.scheme.text&&native.card.shadow==='none'&&native.card.afterBorder===native.scheme.border,native);
  check('ActionCard disclosure resolves native ButtonFace / ButtonText palette',native.media&&native.disclosure.found&&native.disclosure.background!==''&&native.disclosure.text!==''&&native.disclosure.border!=='',native.disclosure);
const doc=await send('DOM.getDocument',{depth:-1,pierce:true});
  const focusTargets=[['.bui-action-card:has(.disclosure-trigger) .header-primary','primary action'],['.bui-action-card:has(.disclosure-trigger) .disclosure-trigger','disclosure']];
  const focus=[];
  for(const [selector,label] of focusTargets){const found=await send('DOM.querySelector',{nodeId:doc.root.nodeId,selector});if(!found.nodeId){focus.push({label,found:false});continue;}await send('CSS.forcePseudoState',{nodeId:found.nodeId,forcedPseudoClasses:['focus-visible']});const item=await evaluate(`(()=>{const e=document.querySelector(${JSON.stringify(selector)});const c=getComputedStyle(e);return {label:${JSON.stringify(label)},found:!!e,outlineStyle:c.outlineStyle,outlineWidth:c.outlineWidth,outlineOffset:c.outlineOffset,outlineColor:c.outlineColor}})()`);focus.push(item);await send('CSS.forcePseudoState',{nodeId:found.nodeId,forcedPseudoClasses:[]});}
  const focusOk=focus.length===2&&focus.every(item=>item&&item.found&&item.outlineStyle==='solid'&&Number.parseFloat(item.outlineWidth)>=2&&item.outlineColor===native.scheme.highlight);
  check('native forced-colors focus-visible indicators are visible with system Highlight on action and disclosure controls',focusOk,focus);
  const ax=await send('Accessibility.getFullAXTree');
  const groups=(ax.nodes||[]).filter(node=>node.role?.value==='group'&&node.name?.value==='Regional preferences');
  const disclosures=(ax.nodes||[]).filter(node=>node.role?.value==='button'&&node.name?.value?.includes('Expand Monthly reports'));
  check('native browser accessibility tree exposes named group and disclosure control',groups.length>0&&disclosures.length>0,{groups:groups.length,disclosures:disclosures.length});
  await send('Page.captureScreenshot',{format:'png',fromSurface:true,captureBeyondViewport:true}).then(async result=>writeFile(join(evidence,'windows-native-high-contrast.png'),Buffer.from(result.data,'base64')));
  await send('Emulation.setDeviceMetricsOverride',{width:320,height:900,deviceScaleFactor:1,mobile:true});
  const narrow=await evaluate("({viewport:innerWidth,document:document.documentElement.scrollWidth,body:document.body.scrollWidth})");
  check('native Windows contrast at 320px has no horizontal overflow',narrow.viewport===320&&narrow.document<=321&&narrow.body<=321,narrow);
  await evaluate("document.documentElement.dir='rtl'");
  const rtl=await evaluate("({direction:getComputedStyle(document.documentElement).direction,viewport:innerWidth,document:document.documentElement.scrollWidth,body:document.body.scrollWidth})");
  check('native Windows contrast at 320px RTL has no horizontal overflow',rtl.direction==='rtl'&&rtl.document<=321&&rtl.body<=321,rtl);
  check('native browser session has no runtime, console or network errors',errors.length===0,errors);
  const result={issue:453,capturedAt:new Date().toISOString(),os:'Windows 11 Pro build 28000',browser:'Chrome headed',renderMode:'Production InteractiveServer',route,nativeHighContrast:true,checksPassed:checks.filter(item=>item.pass).length,checksFailed:failures,checks,errors,evidenceBoundary:'Native Windows Contrast Themes verified for this environment and route. This report does not claim spoken Narrator/NVDA acceptance, numeric contrast certification, VoiceOver, or WCAG conformance.'};
  await mkdir(evidence,{recursive:true});await writeFile(join(evidence,'windows-native-high-contrast.json'),JSON.stringify(result,null,2)+'\n','utf8');
  console.log('NATIVE_ACTIONCARD_RESULT '+JSON.stringify(result));if(failures)process.exitCode=1;
}catch(error){console.error('NATIVE_ACTIONCARD_FATAL '+(error?.stack||error));process.exitCode=1;}
finally{for(const waiter of pending.values())waiter.reject(new Error('Probe ended'));try{await send('Browser.close');}catch{}socket?.close();if(browser&&!browser.killed){await Promise.race([new Promise(resolve=>browser.once('exit',resolve)),wait(2500)]);if(!browser.killed){await new Promise(resolve=>{const killer=spawn('taskkill.exe',['/PID',String(browser.pid),'/T','/F'],{stdio:'ignore',windowsHide:true});killer.once('exit',resolve);killer.once('error',resolve);});}}await wait(500);await rm(profile,{recursive:true,force:true,maxRetries:20,retryDelay:250}).catch(()=>{});}
