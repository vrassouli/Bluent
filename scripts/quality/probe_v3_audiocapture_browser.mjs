#!/usr/bin/env node
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const baseUrl = process.argv[2] ?? 'http://127.0.0.1:5177';
const cdpPort = Number(process.argv[3] ?? 9229);
const mode = process.argv[4] ?? 'InteractiveServer';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../');
const evidenceDir = path.join(root, 'docs/v3/quality/evidence/issue-485/browser');
fs.mkdirSync(evidenceDir, { recursive: true });
const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
const checks = [], errors = [], websocketStatuses = [];
const check = (name, ok, details = {}) => { checks.push({ name, pass: !!ok, details }); assert.ok(ok, `${name}: ${JSON.stringify(details)}`); };
async function until(fn, label, timeout=25000) { const start=Date.now(); while(Date.now()-start<timeout){ try{const v=await fn();if(v)return v;}catch{} await wait(100);} throw new Error(`Timeout: ${label}`); }
class CDP {
 constructor(url){this.ws=new WebSocket(url);this.id=0;this.pending=new Map();}
 async open(){await new Promise((resolve,reject)=>{this.ws.addEventListener('open',resolve,{once:true});this.ws.addEventListener('error',reject,{once:true});});this.ws.addEventListener('message',event=>{const m=JSON.parse(String(event.data));if(m.method){if(m.method==='Runtime.exceptionThrown')errors.push(m.params.exceptionDetails?.text??'Page exception');if(m.method==='Network.webSocketHandshakeResponseReceived')websocketStatuses.push(m.params.response.status);if(m.method==='Network.responseReceived'&&m.params.response.status>=400)errors.push(`HTTP ${m.params.response.status} ${m.params.response.url}`);if(m.method==='Network.loadingFailed')errors.push(`Network failure ${m.params.errorText}`);if(m.method==='Runtime.consoleAPICalled'&&m.params.type==='error')errors.push(m.params.args?.map(a=>a.value??a.description).join(' '));if(m.method==='Log.entryAdded'&&m.params.entry.level==='error')errors.push(m.params.entry.text);return;}const p=this.pending.get(m.id);if(!p)return;clearTimeout(p.timer);this.pending.delete(m.id);m.error?p.reject(new Error(JSON.stringify(m.error))):p.resolve(m.result??{});});}
 send(method,params={}){const id=++this.id;return new Promise((resolve,reject)=>{const timer=setTimeout(()=>{this.pending.delete(id);reject(new Error(`CDP timeout: ${method}`));},20000);this.pending.set(id,{resolve,reject,timer});this.ws.send(JSON.stringify({id,method,params}));});}
 async eval(expression){const r=await this.send('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true});if(r.exceptionDetails)throw new Error(r.exceptionDetails.text);return r.result?.value;}
 async key(key,code,windowsVirtualKeyCode,modifiers=0){const text=key==='Enter'?'\r':key===' '?' ':'';const base={key,code,windowsVirtualKeyCode,nativeVirtualKeyCode:windowsVirtualKeyCode,modifiers,location:0,isKeypad:false,isSystemKey:false};await this.send('Input.dispatchKeyEvent',{...base,type:'rawKeyDown'});if(text)await this.send('Input.dispatchKeyEvent',{...base,type:'char',text,unmodifiedText:text});await this.send('Input.dispatchKeyEvent',{...base,type:'keyUp'});}
 async click(selector){const p=await this.eval(`(()=>{const e=document.querySelector(${JSON.stringify(selector)});const r=e.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2}})()`);await this.send('Input.dispatchMouseEvent',{type:'mouseMoved',x:p.x,y:p.y});await this.send('Input.dispatchMouseEvent',{type:'mousePressed',x:p.x,y:p.y,button:'left',clickCount:1});await this.send('Input.dispatchMouseEvent',{type:'mouseReleased',x:p.x,y:p.y,button:'left',clickCount:1});}
 close(){this.ws.close();}
}
let cdp,targetId;
try{
 const version=await fetch(`http://127.0.0.1:${cdpPort}/json/version`).then(r=>r.json());
 check('dedicated Chrome DevTools endpoint is reachable',version.Browser?.startsWith('Chrome/'),{browser:version.Browser});
 const target=await fetch(`http://127.0.0.1:${cdpPort}/json/new?about:blank`,{method:'PUT'}).then(r=>r.json());targetId=target.id;
 cdp=new CDP(target.webSocketDebuggerUrl);await cdp.open();
 for(const domain of ['Page','Runtime','Network','Log'])await cdp.send(`${domain}.enable`);
 const instrumentation=`(() => {
 const p=window.__audioCaptureProbe={streams:[],recorders:[],createdUrls:[],revokedUrls:[]};
 const gum=navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);
 navigator.mediaDevices.getUserMedia=async(...args)=>{const s=await gum(...args);p.streams.push(s);for(const t of s.getTracks()){const stop=t.stop.bind(t);t.__probeStopCount=0;t.stop=()=>{t.__probeStopCount++;return stop();};}return s;};
 const Native=window.MediaRecorder;window.MediaRecorder=new Proxy(Native,{construct(target,args){const r=new target(...args);p.recorders.push(r);return r;},get(target,key,receiver){return Reflect.get(target,key,receiver);}});
 const create=URL.createObjectURL.bind(URL),revoke=URL.revokeObjectURL.bind(URL);
 URL.createObjectURL=b=>{const url=create(b);p.createdUrls.push({url,type:b.type,size:b.size});return url;};URL.revokeObjectURL=url=>{p.revokedUrls.push(url);return revoke(url);};
 })();`;
 await cdp.send('Page.addScriptToEvaluateOnNewDocument',{source:instrumentation});
 await cdp.send('Browser.grantPermissions',{origin:baseUrl,permissions:['audioCapture']});
 await cdp.send('Emulation.setDeviceMetricsOverride',{width:1280,height:900,deviceScaleFactor:1,mobile:false});
 await cdp.send('Page.navigate',{url:`${baseUrl}/compatibility/audio-captures-server`});
 const initial=await until(()=>cdp.eval(`(()=>{const roots=[...document.querySelectorAll('.bui-audio-capture')];const ready=document.querySelector('#audio-capture-server-ready')?.dataset.ready==='true';return ready&&roots.length===2&&roots.every(x=>x.querySelector('button'))?{ready,roots:roots.length,buttons:roots.map(x=>({text:x.querySelector('button')?.innerText,disabled:x.querySelector('button')?.disabled,pressed:x.querySelector('button')?.getAttribute('aria-pressed')})),live:roots.every(x=>x.querySelector('[role=\"status\"][aria-live=\"polite\"][aria-atomic=\"true\"]')),direction:document.documentElement.dir}:null})()`),'interactive AudioCapture circuit and two controls');
 check('InteractiveServer circuit is hydrated and two capture controls are enabled',initial.roots===2&&initial.buttons.every(b=>!b.disabled),initial);
 check('polite atomic live status is present',initial.live,initial);
 check('microphone toggle uses aria-pressed',initial.buttons.every(b=>b.pressed==='false'),initial.buttons);
 const capabilities=await cdp.eval(`({MediaRecorder:typeof MediaRecorder,getUserMedia:typeof navigator.mediaDevices?.getUserMedia,secureContext:isSecureContext,ogg:MediaRecorder.isTypeSupported('audio/ogg; codecs=opus'),webm:MediaRecorder.isTypeSupported('audio/webm;codecs=opus')})`);
 check('browser exposes secure getUserMedia and MediaRecorder',capabilities.MediaRecorder==='function'&&capabilities.getUserMedia==='function'&&capabilities.secureContext,capabilities);
 const focusable=await cdp.eval(`(()=>{const b=document.querySelectorAll('.bui-audio-capture button')[0];b.focus();return document.activeElement===b})()`);
 check('capture Button can receive keyboard focus',focusable,{focusable});
 await cdp.key('Tab','Tab',9);
 const tabOrder=await cdp.eval(`document.activeElement===document.querySelectorAll('.bui-audio-capture button')[1]`);
 check('Tab moves through the native capture controls in DOM order',tabOrder,{tabOrder});
 await cdp.eval(`document.querySelectorAll('.bui-audio-capture button')[0].focus()`);
 await cdp.eval(`document.querySelector('#audio-capture-native-event-probe').click()`);
  const nativeCount = await until(() => cdp.eval(`document.querySelector('#audio-capture-native-event-count')?.textContent === '1' ? 1 : 0`), 'native event probe');
  check('native InteractiveServer event dispatch is active', nativeCount === 1, { nativeCount });
  await cdp.eval(`document.querySelector('#audio-capture-shared-button-count').previousElementSibling.click()`);
  const sharedCount = await until(() => cdp.eval(`document.querySelector('#audio-capture-shared-button-count')?.textContent === '1' ? 1 : 0`), 'shared Button event probe');
  check('shared Bluent Button forwards OnClick in InteractiveServer', sharedCount === 1, { sharedCount });
  const keyFocus=await cdp.eval(`(()=>{const b=document.querySelectorAll('.bui-audio-capture button')[0];b.focus();window.__audioCaptureKeyboardProbe={events:[],clicks:0};b.addEventListener('keydown',e=>window.__audioCaptureKeyboardProbe.events.push('down:'+e.key),true);b.addEventListener('keyup',e=>window.__audioCaptureKeyboardProbe.events.push('up:'+e.key),true);b.addEventListener('click',()=>window.__audioCaptureKeyboardProbe.clicks++,true);return document.activeElement===b})()`);
  check('capture Button owns focus immediately before Enter',keyFocus,{keyFocus});
  await cdp.key('Enter','Enter',13);
 const started=await until(async()=>{const state=await cdp.eval(`(()=>{const r=document.querySelector('.bui-audio-capture');return {pressed:r.querySelector('button')?.getAttribute('aria-pressed'),status:r.querySelector('[role="status"]')?.textContent?.trim(),state:window.__audioCaptureProbe?.recorders?.[0]?.state,recorders:window.__audioCaptureProbe?.recorders?.length ?? -1}})()`);return state.pressed==='true' && state.state==='recording' ? state : null;},'MediaRecorder start',20000);
 if(!(started.pressed==='true'&&started.state==='recording'&&started.recorders>0))throw new Error(`Failed to start fake microphone recorder: ${JSON.stringify(started)}`);
 const keyboardStart=await cdp.eval(`window.__audioCaptureKeyboardProbe`);
 check('Enter starts recording through native keyboard activation',started.pressed==='true'&&started.state==='recording'&&keyboardStart.clicks===1&&keyboardStart.events.includes('down:Enter'),{started,keyboardStart});
 await wait(1300);
 await cdp.eval(`document.querySelector('.bui-audio-capture button').focus()`);
 await cdp.key(' ','Space',32);
 const completed=await until(()=>cdp.eval(`(()=>{const r=document.querySelector('.bui-audio-capture'),a=r.querySelector('audio');return a&&r.querySelector('[role="status"]')?.textContent?.includes('Recording complete')?{status:r.querySelector('[role="status"]')?.textContent?.trim(),controls:a.controls,src:a.getAttribute('src'),pressed:r.querySelector('button')?.getAttribute('aria-pressed')}:null})()`),'recording completion and player');
 const keyboardStop=await cdp.eval(`window.__audioCaptureKeyboardProbe`);
 check('Space stops recording through native keyboard activation',completed.pressed==='false' && completed.controls && keyboardStop.clicks===2 && keyboardStop.events.includes('down: ') && keyboardStop.events.includes('up: '),{completed,keyboardStop});
 const blob=await cdp.eval(`(async()=>{const a=document.querySelector('.bui-audio-capture audio');const b=await(await fetch(a.src)).blob();return {type:b.type,size:b.size}})()`);
 check('captured bytes form a non-empty Blob with actual browser MIME',blob.size>0&&!!blob.type&&!blob.type.includes('mp3'),{completed,blob,capabilities});
 check('playback is a native audio control with a blob URL',completed.controls&&completed.src?.startsWith('blob:'),completed);
  const desktopShot=await cdp.send('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});
  const desktopShotPath=path.join(evidenceDir,'audiocapture-interactiveserver-chrome-desktop.png');
  fs.writeFileSync(desktopShotPath,Buffer.from(desktopShot.data,'base64'));
 const resources=await cdp.eval(`({streams:__audioCaptureProbe.streams.length,tracks:__audioCaptureProbe.streams.flatMap(s=>s.getTracks()).map(t=>({state:t.readyState,stops:t.__probeStopCount})),urls:__audioCaptureProbe.createdUrls})`);
 check('microphone stream tracks stop after recording',resources.streams===1&&resources.tracks.length>0&&resources.tracks.every(t=>t.state==='ended'&&t.stops>=1),resources);
 check('playback URL uses the real Blob type and bytes',resources.urls.length===1&&resources.urls[0].type===blob.type&&resources.urls[0].size===blob.size,resources.urls);
 await cdp.send('Emulation.setDeviceMetricsOverride',{width:320,height:800,deviceScaleFactor:1,mobile:false});
 const narrow=await cdp.eval(`(()=>({viewport:innerWidth,document:document.documentElement.scrollWidth,body:document.body.scrollWidth,roots:[...document.querySelectorAll('.bui-audio-capture')].map(r=>({width:r.getBoundingClientRect().width,player:r.querySelector('audio')?.getBoundingClientRect().width??0}))}))()`);
 check('320px page has no horizontal overflow',narrow.document<=320&&narrow.body<=320,narrow);
  const narrowShot=await cdp.send('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});
  const narrowShotPath=path.join(evidenceDir,'audiocapture-interactiveserver-chrome-320px.png');
  fs.writeFileSync(narrowShotPath,Buffer.from(narrowShot.data,'base64'));
 await cdp.eval(`document.documentElement.dir='rtl';document.documentElement.setAttribute('data-bui-theme','dark')`);
 const rtl=await cdp.eval(`({dir:document.documentElement.dir,computed:getComputedStyle(document.querySelector('.bui-audio-capture')).direction,overflow:document.documentElement.scrollWidth})`);
 check('RTL host direction is inherited without narrow overflow',rtl.dir==='rtl'&&rtl.computed==='rtl'&&rtl.overflow<=320,rtl);
 await cdp.send('Emulation.setDeviceMetricsOverride',{width:1280,height:900,deviceScaleFactor:1,mobile:false});
 await cdp.eval(`document.querySelector('#audio-capture-unmount').click()`);
 const disposed=await until(()=>cdp.eval(`(()=>{const p=window.__audioCaptureProbe;return p&&!document.querySelector('.bui-audio-capture')&&document.querySelector('#audio-capture-unmounted')&&p.revokedUrls.length===1?{states:p.streams.flatMap(s=>s.getTracks()).map(t=>t.readyState),created:p.createdUrls.length,revoked:p.revokedUrls.length}:null})()`),'component unmount and object URL revocation');
 check('unmounting AudioCapture disposes media and revokes playback URL',disposed.revoked===1&&disposed.created===1&&disposed.states.every(x=>x==='ended'),disposed);
 if(mode==='InteractiveServer')check('InteractiveServer WebSocket handshake succeeds',websocketStatuses.includes(101),{websocketStatuses});
 check('no page exceptions or console errors',errors.length===0,errors);
 const report={issue:485,mode,browser:version.Browser,origin:baseUrl,route:'/compatibility/audio-captures-server',generatedAt:new Date().toISOString(),checksPassed:checks.length,checksFailed:0,checks,screenshots:['audiocapture-interactiveserver-chrome-desktop.png','audiocapture-interactiveserver-chrome-320px.png'],capabilities,initial,started,completed,blob,resources,narrow,rtl,disposed,websocketStatuses,errors};
 const reportFile=path.join(evidenceDir,`audiocapture-${mode.toLowerCase()}-chrome.json`);fs.writeFileSync(reportFile,JSON.stringify(report,null,2)+'\n');console.log(`AudioCapture ${mode} Chrome: ${checks.length}/${checks.length}. Evidence: ${reportFile}`);
}catch(error){const report={issue:485,mode,generatedAt:new Date().toISOString(),checksPassed:checks.filter(x=>x.pass).length,checksFailed:checks.filter(x=>!x.pass).length,checks,error:String(error),errors,websocketStatuses};const file=path.join(evidenceDir,`audiocapture-${mode.toLowerCase()}-chrome-failure.json`);fs.writeFileSync(file,JSON.stringify(report,null,2)+'\n');console.error(JSON.stringify(report,null,2));process.exitCode=1;}
finally{cdp?.close();if(targetId){try{await fetch(`http://127.0.0.1:${cdpPort}/json/close/${targetId}`)}catch{}}}
