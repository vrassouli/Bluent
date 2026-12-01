#!/usr/bin/env node
// #446 real-browser Avatar probe for WebAssembly and production InteractiveServer.
import {spawn} from 'node:child_process';
import {mkdir,mkdtemp,readFile,writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {setTimeout as wait} from 'node:timers/promises';

const base=(process.argv[2]||'http://127.0.0.1:5279').replace(/\/$/,'');
const mode=process.env.BLUENT_V3_AVATAR_MODE==='Server'?'Server':'WebAssembly';
const route=mode==='Server'?'/compatibility/avatars-server':'/components/avatars';
const browserPath=process.env.CHROME_PATH||'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const browserName=/msedge/i.test(browserPath)?'Edge':'Chrome';
const prefix=process.env.BLUENT_V3_AVATAR_PROFILE_PREFIX||'';
if(!/^bluent-v3-446-avatar-[a-f0-9]{32}-$/.test(prefix)) throw new Error('Unsafe QA profile prefix');
const profile=await mkdtemp(join(tmpdir(),prefix));
const evidence=join(process.cwd(),'docs','v3','quality','evidence','issue-446');
await mkdir(evidence,{recursive:true});
const checks=[],errors=[],pending=new Map();
let browser,socket,seq=0,failed=0;

function check(name,pass,detail){checks.push({name,pass:!!pass,detail:detail??null});console.log('QA '+(pass?'PASS ':'FAIL ')+name);if(!pass)failed++;}
async function poll(fn,ms,message){const end=Date.now()+ms;while(Date.now()<end){try{const v=await fn();if(v)return v;}catch{}await wait(250);}throw new Error(message);}
function send(method,params={}){return new Promise((resolve,reject)=>{const id=++seq;const timer=setTimeout(()=>{pending.delete(id);reject(new Error('CDP timeout '+method));},15000);pending.set(id,{resolve:v=>{clearTimeout(timer);resolve(v);},reject:e=>{clearTimeout(timer);reject(e);}});socket.send(JSON.stringify({id,method,params}));});}
async function evalJs(expression){const r=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw new Error(r.exceptionDetails.text);return r.result?.value;}
async function screenshot(label){const r=await send('Page.captureScreenshot',{format:'png',fromSurface:true,captureBeyondViewport:true});const p=join(evidence,browserName.toLowerCase()+'-'+mode.toLowerCase()+'-'+label+'.png');await writeFile(p,Buffer.from(r.data,'base64'));console.log('AVATAR_SCREENSHOT '+p);}
async function click(testId){const q=await evalJs("(()=>{const e=document.querySelector('[data-testid='+JSON.stringify("+JSON.stringify(testId)+")+']');if(!e)return null;const r=e.getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2,w:r.width,h:r.height};})()");if(!q||!q.w||!q.h)return false;await send('Input.dispatchMouseEvent',{type:'mouseMoved',x:q.x,y:q.y});await send('Input.dispatchMouseEvent',{type:'mousePressed',x:q.x,y:q.y,button:'left',clickCount:1});await send('Input.dispatchMouseEvent',{type:'mouseReleased',x:q.x,y:q.y,button:'left',clickCount:1});return true;}

try{
  browser=spawn(browserPath,['--headless=new','--no-sandbox','--disable-gpu','--no-first-run','--disable-extensions','--remote-debugging-port=0','--remote-allow-origins=*','--user-data-dir='+profile,'about:blank'],{stdio:'ignore',windowsHide:true});
  const port=await poll(async()=>{const v=await readFile(join(profile,'DevToolsActivePort'),'utf8');return v.trim().split(/\r?\n/)[0];},60000,'DevToolsActivePort did not appear');
  const tabs=await(await fetch('http://127.0.0.1:'+port+'/json/list')).json();
  const tab=tabs.find(x=>x.type==='page'&&x.webSocketDebuggerUrl);if(!tab)throw new Error('No browser page');
  socket=new WebSocket(tab.webSocketDebuggerUrl);
  await new Promise((res,rej)=>{socket.addEventListener('open',res,{once:true});socket.addEventListener('error',rej,{once:true});});
  socket.addEventListener('message',event=>{
    const m=JSON.parse(event.data),w=pending.get(m.id);if(w){pending.delete(m.id);if(m.error)w.reject(new Error(JSON.stringify(m.error)));else w.resolve(m.result||{});}
    if(m.method==='Runtime.exceptionThrown')errors.push({kind:'exception',detail:m.params?.exceptionDetails?.text});
    if(m.method==='Runtime.consoleAPICalled'&&m.params?.type==='error')errors.push({kind:'console',detail:(m.params.args||[]).map(a=>a.value||a.description||'').join(' ')});
    if(m.method==='Network.loadingFailed')errors.push({kind:'network',detail:m.params?.errorText});
    if(m.method==='Network.responseReceived'&&m.params?.response?.status>=400){const r=m.params.response;if(!r.url.includes('/assets/avatars/missing-profile-image.jpg')&&!r.url.includes('/dotnet-browser-tools/hot-reload-settings.json'))errors.push({kind:'http',status:r.status,url:r.url});}
  });
  await send('Page.enable');await send('Runtime.enable');await send('Network.enable');await send('Log.enable');await send('Accessibility.enable');
  await send('Page.navigate',{url:base+route});
  await poll(()=>evalJs("document.readyState==='complete'"),15000,'Document did not load');
  await poll(()=>evalJs("document.querySelector('h1')?.textContent?.trim()==='Avatars'"),mode==='Server'?60000:120000,'Avatar showcase failed to render');
  if(mode==='Server')await poll(()=>evalJs("document.querySelector('#avatar-server-ready')?.getAttribute('data-ready')==='true'"),30000,'InteractiveServer circuit not ready');

  await evalJs("window.__avatarKeyEvents=[];const e=document.querySelector('[data-testid=avatar-interactive]');for(const n of ['keydown','keyup','click'])e.addEventListener(n,x=>window.__avatarKeyEvents.push({type:n,key:x.key,code:x.code,trusted:x.isTrusted,detail:x.detail,active:document.activeElement===e}));");  const root=await evalJs("(()=>{const q=id=>document.querySelector('[data-testid='+JSON.stringify(id)+']');const n=q('avatar-name-initials'),i=q('avatar-explicit-initials'),ic=q('avatar-icon'),e=q('avatar-empty'),t=q('avatar-tooltip'),b=q('avatar-interactive'),rtl=q('avatar-rtl');return{count:document.querySelectorAll('.bui-avatar').length,n:{tag:n?.tagName,role:n?.getAttribute('role'),label:n?.getAttribute('aria-label'),text:n?.querySelector('.initials')?.textContent},i:i?.querySelector('.initials')?.textContent,icon:{label:ic?.getAttribute('aria-label'),hidden:ic?.querySelector('.bui-icon')?.getAttribute('aria-hidden')},empty:{hidden:e?.getAttribute('aria-hidden'),role:e?.getAttribute('role')},tooltip:{tabIndex:t?.tabIndex},button:{tag:b?.tagName,type:b?.getAttribute('type'),label:b?.getAttribute('aria-label')},rtl:{dir:rtl?.querySelector('.initials')?.getAttribute('dir'),computed:rtl?.querySelector('.initials')?getComputedStyle(rtl.querySelector('.initials')).direction:null}};})()");
  check('page renders shared Avatar component gallery',root.count>=20,root.count);
  check('named static Avatar has image semantics and derived initials',root.n?.tag==='DIV'&&root.n.role==='img'&&root.n.label==='Vahid Rassouli'&&root.n.text==='VR',root.n);
  check('explicit initials render',root.i==='VR',root.i);
  check('typed icon stays decorative and root carries its name',root.icon?.label==='Group directory'&&root.icon.hidden==='true',root.icon);
  check('empty avatar is decorative',root.empty?.hidden==='true'&&root.empty.role===null,root.empty);
  check('Tooltip-bearing static avatar is keyboard reachable',root.tooltip?.tabIndex===0,root.tooltip);
  check('interactive avatar is a named native button',root.button?.tag==='BUTTON'&&root.button.type==='button'&&root.button.label==='Vahid Rassouli',root.button);
  check('Persian initials resolve RTL via dir=auto',root.rtl?.dir==='auto'&&root.rtl.computed==='rtl',root.rtl);

  const fallback=await poll(()=>evalJs("(()=>{const e=document.querySelector('[data-testid=avatar-image-fallback]');return !!e&&!e.querySelector('img')&&e.querySelector('.initials')?.textContent?.trim()==='VR';})()"),15000,'broken image did not reveal initials');
  check('real image error invokes Blazor fallback state',fallback,await evalJs("document.querySelector('[data-testid=avatar-image-fallback]')?.outerHTML"));

  const sizes=await evalJs("(()=>[16,20,24,28,32,36,40,48,56,64,72,96,120,128].map(s=>{const e=document.querySelector('[data-testid=avatar-size-'+s+']');const r=e?.getBoundingClientRect();return{size:s,w:r?.width,h:r?.height};}))()");
  check('all 14 legacy size values have matching CSS dimensions',sizes.length===14&&sizes.every(x=>Math.round(x.w)===x.size&&Math.round(x.h)===x.size),sizes);

  async function focusInKeyboardMode(testId) {
    await evalJs("document.activeElement?.blur()");
    await send('Input.dispatchKeyEvent',{type:'keyDown',key:'Tab',code:'Tab',windowsVirtualKeyCode:9});
    await send('Input.dispatchKeyEvent',{type:'keyUp',key:'Tab',code:'Tab',windowsVirtualKeyCode:9});
    const target = "document.querySelector('[data-testid=" + JSON.stringify(testId) + "]')";
    await evalJs(target + "?.focus()");
    return await evalJs("(()=>{const e=" + target + ";return{active:document.activeElement===e,focusVisible:e?.matches(':focus-visible'),tag:e?.tagName};})()");
  }
  async function pressNative(key,code,vk) {
    if (key === 'Enter') {
      await send('Input.dispatchKeyEvent',{type:'rawKeyDown',key,code,windowsVirtualKeyCode:vk,nativeVirtualKeyCode:vk});
      await send('Input.dispatchKeyEvent',{type:'char',key,code,text:'\r',unmodifiedText:'\r',windowsVirtualKeyCode:vk,nativeVirtualKeyCode:vk});
      await send('Input.dispatchKeyEvent',{type:'keyUp',key,code,windowsVirtualKeyCode:vk,nativeVirtualKeyCode:vk});
    } else {
      await send('Input.dispatchKeyEvent',{type:'keyDown',key,code,windowsVirtualKeyCode:vk,nativeVirtualKeyCode:vk});
      await send('Input.dispatchKeyEvent',{type:'keyUp',key,code,windowsVirtualKeyCode:vk,nativeVirtualKeyCode:vk});
    }
  }
  const focus = await focusInKeyboardMode('avatar-interactive');
  const focusStyle = await evalJs("(()=>{const e=document.querySelector('[data-testid=avatar-interactive]');const s=getComputedStyle(e);return{active:document.activeElement===e,focusVisible:e.matches(':focus-visible'),style:s.outlineStyle,width:s.outlineWidth,color:s.outlineColor,shadow:s.boxShadow};})()");
  check('keyboard modality exposes visible focus styling on the native Avatar button',focus.active&&focus.focusVisible&&focusStyle.style!=='none'&&parseFloat(focusStyle.width)>=2,{focus,focusStyle});
  const popoverPointer = await click('avatar-popover-trigger');
  const popoverOpen = await poll(() => evalJs("(()=>{const e=document.querySelector('[data-testid=avatar-popover-surface]');if(!e)return false;const s=getComputedStyle(e);const r=e.getBoundingClientRect();return s.display!=='none'&&s.visibility!=='hidden'&&r.width>0&&r.height>0;})()"),8000,'Avatar did not open its cascading Popover surface').catch(()=>false);
  check('Avatar Popover trigger opens the actual surface',popoverPointer&&popoverOpen,{popoverPointer,popoverOpen,detail:await evalJs("document.querySelector('[data-testid=avatar-popover-surface]')?.outerHTML??null")});  const pointerReady=await click('avatar-interactive');
  const pointer=await poll(()=>evalJs("document.querySelector('[data-testid=avatar-click-count]')?.textContent?.trim()==='1'"),8000,'pointer callback not received').catch(()=>false);
  check('real hit-tested pointer click invokes OnClick once',pointerReady&&pointer,{pointerReady,pointer});
  const enterFocus = await focusInKeyboardMode('avatar-interactive');
  await pressNative('Enter','Enter',13);
  const enter=await poll(()=>evalJs("document.querySelector('[data-testid=avatar-click-count]')?.textContent?.trim()==='2'"),8000,'Enter activation not received').catch(()=>false);
  const enterTrace=await evalJs("({count:document.querySelector('[data-testid=avatar-click-count]')?.textContent?.trim(),events:window.__avatarKeyEvents})");
  check('native Enter key invokes OnClick once',enterFocus.active&&enter,enterTrace);
  const spaceFocus = await focusInKeyboardMode('avatar-interactive');
  await pressNative(' ','Space',32);
  const space=await poll(()=>evalJs("document.querySelector('[data-testid=avatar-click-count]')?.textContent?.trim()==='3'"),8000,'Space activation not received').catch(()=>false);
  const spaceTrace=await evalJs("({count:document.querySelector('[data-testid=avatar-click-count]')?.textContent?.trim(),events:window.__avatarKeyEvents})");
  check('native Space key invokes OnClick once',spaceFocus.active&&space,spaceTrace);

  await send('Emulation.setDeviceMetricsOverride',{width:1440,height:1100,deviceScaleFactor:1,mobile:false});await wait(250);await screenshot('desktop');await send('Emulation.clearDeviceMetricsOverride');
  await send('Emulation.setDeviceMetricsOverride',{width:320,height:900,deviceScaleFactor:1,mobile:false});
  const narrow=await evalJs("({viewport:innerWidth,document:document.documentElement.scrollWidth,body:document.body.scrollWidth})");
  check('Avatar showcase reflows without horizontal overflow at 320px',narrow.document<=320&&narrow.body<=320,narrow);await screenshot('mobile-320');await send('Emulation.clearDeviceMetricsOverride');
  await send('Emulation.setEmulatedMedia',{features:[{name:'forced-colors',value:'active'}]});
  const forced=await evalJs("(()=>{const e=document.querySelector('[data-testid=avatar-interactive]');const s=getComputedStyle(e);return{active:matchMedia('(forced-colors: active)').matches,border:s.borderTopStyle};})()");
  check('forced-colors activates a system border boundary',forced.active&&forced.border==='solid',forced);
  await send('Emulation.setEmulatedMedia',{features:[]});

  const ax=await send('Accessibility.getFullAXTree');
  const axButton=(ax.nodes||[]).find(x=>x.role?.value==='button'&&x.name?.value==='Vahid Rassouli');
  const axImage=(ax.nodes||[]).find(x=>x.role?.value==='image'&&x.name?.value==='Vahid Rassouli');
  check('Chromium AX tree exposes the named native Avatar button',!!axButton,axButton?{role:axButton.role.value,name:axButton.name.value}:null);
  check('Chromium AX tree exposes the named static Avatar image',!!axImage,axImage?{role:axImage.role.value,name:axImage.name.value}:null);
  check('no unexpected browser exceptions, console errors or HTTP failures',errors.length===0,errors);

  const result={issue:446,capturedAt:new Date().toISOString(),browser:browserName,mode,route,passed:checks.filter(c=>c.pass).length,failed:failed,checks,errors};
  await writeFile(join(evidence,browserName.toLowerCase()+'-'+mode.toLowerCase()+'.json'),JSON.stringify(result,null,2)+'\n','utf8');
  console.log('AVATAR_RESULT '+JSON.stringify(result));
  if(failed)process.exitCode=1;
}catch(error){console.error('AVATAR_PROBE_FATAL '+(error?.stack||error));process.exitCode=1;}
finally{for(const w of pending.values())w.reject(new Error('Probe ended'));socket?.close();if(browser&&!browser.killed)browser.kill();await wait(350);}
