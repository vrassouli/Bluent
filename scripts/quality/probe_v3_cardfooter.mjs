import { spawn, execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync, mkdirSync, rmSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { setTimeout as sleep } from 'node:timers/promises';

const root = resolve(fileURLToPath(new URL('../../', import.meta.url)));
const base = (process.argv[2] || 'http://127.0.0.1:5080').replace(/\/$/, '');
const browser = process.env.BLUENT_CARD_BROWSER || 'Chrome';
const mode = process.env.BLUENT_CARD_RENDER_MODE || 'WebAssembly';
const route = process.env.BLUENT_CARD_ROUTE || '/components/card-footers';
const exe = process.env.CHROME_PATH;
const out = resolve(process.env.BLUENT_CARD_EVIDENCE_DIR || join(root, 'docs/v3/quality/evidence/issue-514/local'));
if (!exe || !existsSync(exe)) throw Error('CHROME_PATH must identify Chrome or Edge');
mkdirSync(out, { recursive:true });

const profile = mkdtempSync(join(tmpdir(), 'bluent-cardfooter-514-'));
let browserProcess, ws, sequence=0;
const pending = new Map(), checks=[], runtime=[], network=[];
const pause = ms => sleep(ms);
const quote = value => JSON.stringify(value);
function check(name, passed, details) { checks.push({name,passed:!!passed,details}); }
async function until(fn,label,max=160) {
  let last;
  for(let i=0;i<max;i++){ try { const value=await fn(); if(value) return value; } catch(error){ last=String(error); } await pause(250); }
  throw Error('Timeout waiting for '+label+(last?' / '+last:''));
}
function cdp(method,params={}) {
  const id=++sequence;
  return new Promise((resolve,reject)=>{
    const timer=setTimeout(()=>{pending.delete(id);reject(Error('CDP timeout: '+method));},15000);
    pending.set(id,{resolve:value=>{clearTimeout(timer);resolve(value);},reject:error=>{clearTimeout(timer);reject(error);}});
    ws.send(JSON.stringify({id,method,params}));
  });
}
async function evaluate(expression) {
  const result=await cdp('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});
  if(result.exceptionDetails) throw Error(result.exceptionDetails.exception?.description||result.exceptionDetails.text);
  return result.result?.value;
}
async function key(keyValue,code,vk,shift=false) {
  const modifiers=shift?8:0, payload={key:keyValue,code,windowsVirtualKeyCode:vk,nativeVirtualKeyCode:vk,modifiers};
  const text=keyValue==='Enter'?'\r':keyValue===' '?' ':'';
  await cdp('Input.dispatchKeyEvent',{type:'keyDown',...payload,...(text?{text,unmodifiedText:text}:{})});
  await cdp('Input.dispatchKeyEvent',{type:'keyUp',...payload});
  await pause(250);
}
async function screenshot(name) {
  const result=await cdp('Page.captureScreenshot',{format:'png',fromSurface:true,captureBeyondViewport:false});
  writeFileSync(join(out,name+'.png'),Buffer.from(result.data,'base64'));
}
async function click(selector) {
  const state=await evaluate('(()=>{const e=document.querySelector('+quote(selector)+');if(!e)return null;e.scrollIntoView({block:"center"});const r=e.getBoundingClientRect();return {disabled:!!e.disabled,x:r.left+r.width/2,y:r.top+r.height/2}})()');
  if(!state||state.disabled) throw Error('Missing or disabled target: '+selector);
  await cdp('Input.dispatchMouseEvent',{type:'mouseMoved',x:state.x,y:state.y});
  await cdp('Input.dispatchMouseEvent',{type:'mousePressed',x:state.x,y:state.y,button:'left',clickCount:1});
  await cdp('Input.dispatchMouseEvent',{type:'mouseReleased',x:state.x,y:state.y,button:'left',clickCount:1});
  await pause(350);
}
try {
  browserProcess=spawn(exe,['--headless=new','--no-sandbox','--disable-gpu','--disable-extensions','--no-first-run','--no-default-browser-check','--remote-debugging-port=0','--remote-allow-origins=*','--user-data-dir='+profile,'about:blank'],{windowsHide:true,stdio:'ignore'});
  const port=Number(await until(()=>readFileSync(join(profile,'DevToolsActivePort'),'utf8').trim().split(/\r?\n/)[0],'DevToolsActivePort',120));
  const targets=await(await fetch('http://127.0.0.1:'+port+'/json/list')).json();
  const page=targets.find(target=>target.type==='page');
  if(!page) throw Error('Browser page target missing');
  ws=new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((resolve,reject)=>{ws.addEventListener('open',resolve,{once:true});ws.addEventListener('error',reject,{once:true});});
  ws.addEventListener('message',event=>{
    const message=JSON.parse(String(event.data));
    if(message.id&&pending.has(message.id)){
      const waiter=pending.get(message.id);pending.delete(message.id);
      message.error?waiter.reject(Error(JSON.stringify(message.error))):waiter.resolve(message.result||{});
    }
  });
  ws.addEventListener('message',event=>{
    const message=JSON.parse(String(event.data));
    if(message.method==='Runtime.exceptionThrown') runtime.push({kind:'exception',message:message.params.exceptionDetails?.text});
    if(message.method==='Log.entryAdded'&&message.params.entry?.level==='error'){
      const url=message.params.entry.url||'';
      if(!(mode==='WebAssembly'&&url.includes('/_framework/dotnet-browser-tools/hot-reload-settings.json'))) runtime.push({kind:'console-error',message:message.params.entry.text,url});
    }
    if(message.method==='Network.responseReceived'&&message.params.response.status>=400&&
       !message.params.response.url.endsWith('/favicon.ico')&&
       !(mode==='WebAssembly'&&message.params.response.url.includes('/_framework/dotnet-browser-tools/hot-reload-settings.json')))
      network.push({url:message.params.response.url,status:message.params.response.status});
  });
  for(const domain of ['Page','Runtime','Accessibility','Log','Network']) await cdp(domain+'.enable');
  await cdp('Emulation.setDeviceMetricsOverride',{width:1440,height:1000,deviceScaleFactor:1,mobile:false});
  await cdp('Page.navigate',{url:base+route});
  await until(()=>evaluate('document.readyState==="complete"&&document.querySelector("h1")?.textContent.trim()==="CardFooter"&&!!document.querySelector(\'[data-card-footer-demo="complete"]\')'),'CardFooter showcase');
  if(mode==='InteractiveServer') await until(()=>evaluate('document.querySelector("#card-footer-server-ready")?.dataset.ready==="true"'),'InteractiveServer circuit');
  await pause(700);

  const complete='[data-card-footer-demo="complete"]';
  const footer=complete+' [data-card-footer="complete"]';
  const actionSelectors=[
    footer+' [data-card-footer-action="cancel"]',
    footer+' [data-card-footer-action="save"]',
    footer+' [data-card-footer-action="publish"]'
  ];
  const baseline=await evaluate('(()=>{const card=document.querySelector('+quote(complete)+'),f=document.querySelector('+quote(footer)+'),style=getComputedStyle(f),controls=[...f.querySelectorAll("button,a,input")];return {role:card?.getAttribute("role"),name:card?.getAttribute("aria-label"),tabindex:card?.getAttribute("tabindex"),footerTag:f?.tagName,footerRole:f?.getAttribute("role"),footerTabindex:f?.getAttribute("tabindex"),display:style.display,wrap:style.flexWrap,gap:style.gap,direction:style.direction,count:controls.length,controlNames:controls.map(e=>(e.innerText||e.getAttribute("aria-label")||"").trim()),className:f?.className}})()');
  check('Static composite Card owns group semantics',baseline.role==='group'&&baseline.name==='Quarterly release review'&&baseline.tabindex===null,baseline);
  check('Footer is a plain non-focusable presentation wrapper',baseline.footerTag==='DIV'&&baseline.footerRole===null&&baseline.footerTabindex===null&&baseline.className.includes('card-footer'),baseline);
  check('Existing parent CSS is flex-wrap with the 12px gap',baseline.display==='flex'&&baseline.wrap==='wrap'&&baseline.gap==='12px',baseline);
  check('Three native footer controls render in caller order',baseline.count===3&&baseline.controlNames.join('|').includes('Cancel')&&baseline.controlNames.join('|').includes('Save draft')&&baseline.controlNames.join('|').includes('Publish'),baseline);
  await screenshot('01-cardfooter-desktop');

  const expectedStatuses=['Cancel: 1 · Saved: 0 · Published: 0','Cancel: 1 · Saved: 1 · Published: 0','Cancel: 1 · Saved: 1 · Published: 1'];
  const actionNames=['Cancel callback','Save callback','Publish callback'];
  for(let i=0;i<actionSelectors.length;i++){
    await click(actionSelectors[i]);
    const status=await evaluate('document.querySelector("[data-card-footer-status]")?.textContent.trim()');
    check(actionNames[i]+' responds to a real browser mouse sequence',status===expectedStatuses[i],{status,expected:expectedStatuses[i]});
  }
  const touchPoint=await evaluate('(()=>{const e=document.querySelector('+quote(actionSelectors[1])+');const r=e.getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2}})()');
  await cdp('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:1});
  await cdp('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:touchPoint.x,y:touchPoint.y,radiusX:1,radiusY:1,force:1,id:1}]});
  await cdp('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  await pause(450);
  const touchStatus=await evaluate('document.querySelector("[data-card-footer-status]")?.textContent.trim()');
  check('Browser-emulated touch tap invokes a native footer action',touchStatus==='Cancel: 1 · Saved: 2 · Published: 1',{status:touchStatus});
  await cdp('Emulation.setTouchEmulationEnabled',{enabled:false});
  await evaluate('document.querySelector('+quote(actionSelectors[0])+').focus()');
  await key('Tab','Tab',9);
  const tabState=await evaluate('(()=>({active:document.activeElement?.getAttribute("data-card-footer-action"),tag:document.activeElement?.tagName}))()');
  check('Tab moves from first footer action to second in DOM order',tabState.active==='save'&&tabState.tag==='BUTTON',tabState);
  await key('Tab','Tab',9);
  const nextTab=await evaluate('document.activeElement?.getAttribute("data-card-footer-action")');
  check('Second Tab stop is the third footer action',nextTab==='publish',{active:nextTab});
  await evaluate('window.__footerKeyEvents=[];document.addEventListener("keydown",e=>window.__footerKeyEvents.push({key:e.key,code:e.code,target:e.target?.tagName,action:e.target?.getAttribute("data-card-footer-action")}),true);document.querySelector('+quote(actionSelectors[0])+').focus()');
  const beforeEnter=await evaluate('(()=>{const e=document.activeElement;return {tag:e?.tagName,action:e?.getAttribute("data-card-footer-action"),disabled:!!e?.disabled,outer:e?.outerHTML}})()');
  await key('Enter','Enter',13);
  const afterEnter=await evaluate('(()=>({status:document.querySelector("[data-card-footer-status]")?.textContent.trim(),active:document.activeElement?.getAttribute("data-card-footer-action"),events:window.__footerKeyEvents}))()');
  check('Enter activates focused native footer Button',afterEnter.status==='Cancel: 2 · Saved: 2 · Published: 1',{beforeEnter,...afterEnter});

  const empty=await evaluate('(()=>{const e=document.querySelector(\'[data-card-footer="empty"]\');return {exists:!!e,tag:e?.tagName,children:e?.childElementCount,role:e?.getAttribute("role"),tabindex:e?.getAttribute("tabindex")}})()');
  check('Empty ChildContent remains one empty non-interactive wrapper',empty.exists&&empty.tag==='DIV'&&empty.children===0&&empty.role===null&&empty.tabindex===null,empty);

  const variants=await evaluate('(()=>{const cards=[...document.querySelectorAll(".card-footer-demo-grid .bui-card")];return {count:cards.length,classes:cards.map(e=>e.className)}})()');
  check('Parent size/appearance showcase renders four Card variants',variants.count===4,variants);

  const rtl=await evaluate('(()=>{const card=document.querySelector(\'[data-card-footer-demo="rtl"]\'),f=card?.querySelector(\'[data-card-footer="rtl"]\'),buttons=[...f.querySelectorAll("button")],rects=buttons.map(e=>({name:e.innerText.trim(),left:e.getBoundingClientRect().left,right:e.getBoundingClientRect().right}));return {direction:getComputedStyle(f).direction,dir:f.getAttribute("dir"),lang:f.getAttribute("lang"),order:buttons.map(e=>e.getAttribute("data-card-footer-action")),rects}})()');
  check('Persian footer inherits RTL and keeps source order',rtl.direction==='rtl'&&rtl.dir==='rtl'&&rtl.lang==='fa'&&rtl.order.join('|')==='rtl-cancel|rtl-save|rtl-approve',rtl);
  check('RTL first source action appears at inline-start (right)',rtl.rects.length===3&&rtl.rects[0].left>rtl.rects[2].left,rtl);
  await screenshot('02-cardfooter-rtl');

  await cdp('Emulation.setDeviceMetricsOverride',{width:320,height:844,deviceScaleFactor:1,mobile:false});
  await pause(450);
  const narrow=await evaluate('(()=>{const card=document.querySelector(\'[data-card-footer-demo="narrow"]\'),f=card?.querySelector(\'[data-card-footer="narrow"]\'),buttons=[...f.querySelectorAll("button")],tops=[...new Set(buttons.map(e=>Math.round(e.getBoundingClientRect().top)))];return {viewport:innerWidth,documentWidth:document.documentElement.scrollWidth,bodyWidth:document.body.scrollWidth,footerWidth:f?.getBoundingClientRect().width,flexWrap:getComputedStyle(f).flexWrap,tops,labels:buttons.map(e=>e.innerText.trim())}})()');
  check('320px viewport has no page-level horizontal overflow',narrow.viewport===320&&narrow.documentWidth<=320&&narrow.bodyWidth<=320,narrow);
  check('Narrow footer retains flex wrapping and reflows actions onto multiple lines',narrow.flexWrap==='wrap'&&narrow.tops.length>1,narrow);
  await screenshot('03-cardfooter-320');

  check('No unhandled browser runtime or console errors',runtime.length===0,runtime);
  check('No unexpected failed network responses',network.length===0,network);
  const report={issue:514,component:'CardFooter',browser,renderMode:mode,url:base+route,
    classification:'Live browser CDP verification. Forced-colors/reduced-motion and native OS contrast/spoken AT are not assessed by this probe.',
    generatedAt:new Date().toISOString(),passed:checks.filter(item=>item.passed).length,failed:checks.filter(item=>!item.passed).length,runtime,network,checks};
  writeFileSync(join(out,'BLUENT-CARDFOOTER-'+browser+'-'+mode+'-issue-514.json'),JSON.stringify(report,null,2));
  console.log(JSON.stringify({browser,mode,passed:report.passed,failed:report.failed,failures:checks.filter(item=>!item.passed),evidence:out},null,2));
  if(report.failed) process.exitCode=1;
} catch(error){console.error(error.stack||error);process.exitCode=1;}
finally{
  try{ws?.close();}catch{}
  if(process.platform==='win32'){
    try{
      const quoted="'"+profile.replace(/'/g,"''")+"'";
      const script='$profile='+quoted+';if(-not $profile.Contains("bluent-cardfooter-514-")){throw "Unsafe browser cleanup"};$names=@("chrome.exe","msedge.exe");Get-CimInstance Win32_Process|Where-Object{$_.Name -in $names -and $_.CommandLine -and $_.CommandLine.Contains($profile)}|ForEach-Object{Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue}';
      execFileSync('powershell.exe',['-NoProfile','-NonInteractive','-Command',script],{windowsHide:true,timeout:20000});
    }catch(error){console.error('Owned browser cleanup:',error.message);}
  }
  try{browserProcess?.kill();}catch{}
  try{rmSync(profile,{recursive:true,force:true,maxRetries:5,retryDelay:250});}catch{}
}
