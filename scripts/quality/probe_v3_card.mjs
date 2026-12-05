import { spawn, execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync, mkdirSync, rmSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { setTimeout as sleep } from 'node:timers/promises';

const root=resolve(fileURLToPath(new URL('../../',import.meta.url)));
const base=(process.argv[2]||'http://127.0.0.1:5080').replace(/\/$/,'');
const browser=process.env.BLUENT_CARD_BROWSER||'Chrome';
const mode=process.env.BLUENT_CARD_RENDER_MODE||'WebAssembly';
const route=process.env.BLUENT_CARD_ROUTE||'/components/cards';
const exe=process.env.CHROME_PATH;
const out=resolve(process.env.BLUENT_CARD_EVIDENCE_DIR||join(root,'docs/v3/quality/evidence/BLUENT-CARD-local'));
if(!exe||!existsSync(exe)) throw Error('CHROME_PATH must identify Chrome or Edge');
mkdirSync(out,{recursive:true});

const profile=mkdtempSync(join(tmpdir(),'bluent-card-452-'));
let browserProcess,ws,sequence=0;
const pending=new Map(),checks=[],runtime=[],network=[];
const pause=ms=>sleep(ms);
function check(name,passed,details){checks.push({name,passed:!!passed,details});}
async function until(fn,label,max=160){
  let last;
  for(let i=0;i<max;i++){
    try{const value=await fn();if(value)return value;}catch(error){last=String(error);}
    await pause(250);
  }
  throw Error('Timeout waiting for '+label+(last?' / '+last:''));
}
function cdp(method,params={}){
  const id=++sequence;
  return new Promise((resolve,reject)=>{
    const timer=setTimeout(()=>{pending.delete(id);reject(Error('CDP timeout: '+method));},15000);
    pending.set(id,{
      resolve:value=>{clearTimeout(timer);resolve(value);},
      reject:error=>{clearTimeout(timer);reject(error);}
    });
    ws.send(JSON.stringify({id,method,params}));
  });
}
async function evaluate(expression){
  const result=await cdp('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});
  if(result.exceptionDetails)throw Error(result.exceptionDetails.exception?.description||result.exceptionDetails.text);
  return result.result?.value;
}
async function ax(selector){
  const result=await cdp('Runtime.evaluate',{expression:'document.querySelector('+JSON.stringify(selector)+')',returnByValue:false});
  const objectId=result.result?.objectId;
  if(!objectId)throw Error('Missing accessibility target '+selector);
  try{
    const tree=await cdp('Accessibility.getPartialAXTree',{objectId,fetchRelatives:false});
    const node=tree.nodes[0];
    return {role:node?.role?.value,name:node?.name?.value};
  }finally{await cdp('Runtime.releaseObject',{objectId});}
}
async function press(key,code,vk,shift=false){
  const down={key,code,windowsVirtualKeyCode:vk,nativeVirtualKeyCode:vk};
  if(shift)down.modifiers=8;
  if(key===' ')down.text=' ';
  if(key==='Enter')down.text='\r';
  await cdp('Input.dispatchKeyEvent',{type:'keyDown',...down});
  const up={key,code,windowsVirtualKeyCode:vk,nativeVirtualKeyCode:vk,...(shift?{modifiers:8}:{})};
  await cdp('Input.dispatchKeyEvent',{type:'keyUp',...up});
  await pause(120);
}
async function click(selector){
  const point=await evaluate('(()=>{const e=document.querySelector('+JSON.stringify(selector)+');if(!e)return null;e.scrollIntoView({block:"center"});const r=e.getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2,disabled:!!e.disabled}})()');
  if(!point)throw Error('Missing click target '+selector);
  if(point.disabled)throw Error('Click target is disabled '+selector);
  await cdp('Input.dispatchMouseEvent',{type:'mouseMoved',x:point.x,y:point.y});
  await cdp('Input.dispatchMouseEvent',{type:'mousePressed',x:point.x,y:point.y,button:'left',clickCount:1});
  await cdp('Input.dispatchMouseEvent',{type:'mouseReleased',x:point.x,y:point.y,button:'left',clickCount:1});
  await pause(280);
}
async function screenshot(name){
  const result=await cdp('Page.captureScreenshot',{format:'png',fromSurface:true,captureBeyondViewport:false});
  writeFileSync(join(out,name+'.png'),Buffer.from(result.data,'base64'));
}
async function waitText(selector,expected){
  await until(()=>evaluate('document.querySelector('+JSON.stringify(selector)+')?.textContent.trim()').then(v=>v===expected?v:null),selector+' text');
}
try{
  browserProcess=spawn(exe,[
    '--headless=new','--no-sandbox','--disable-gpu','--disable-extensions',
    '--no-first-run','--no-default-browser-check','--remote-debugging-port=0',
    '--remote-allow-origins=*','--user-data-dir='+profile,'about:blank'
  ],{windowsHide:true,stdio:'ignore'});

  const debuggingPort=Number(await until(
    ()=>readFileSync(join(profile,'DevToolsActivePort'),'utf8').trim().split(/\r?\n/)[0],
    'DevToolsActivePort',120));
  const targets=await(await fetch('http://127.0.0.1:'+debuggingPort+'/json/list')).json();
  const page=targets.find(target=>target.type==='page');
  if(!page)throw Error('Browser page target missing');

  ws=new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((resolve,reject)=>{
    ws.addEventListener('open',resolve,{once:true});
    ws.addEventListener('error',reject,{once:true});
  });
  ws.addEventListener('message',event=>{
    const message=JSON.parse(String(event.data));
    if(message.id&&pending.has(message.id)){
      const waiter=pending.get(message.id);pending.delete(message.id);
      message.error?waiter.reject(Error(JSON.stringify(message.error))):waiter.resolve(message.result||{});
    }
  });
  ws.addEventListener('message',event=>{
    const message=JSON.parse(String(event.data));
    if(message.method==='Runtime.exceptionThrown')
      runtime.push({kind:'exception',message:message.params.exceptionDetails?.text});
    if(message.method==='Log.entryAdded'&&message.params.entry?.level==='error'){
      const url=message.params.entry.url||'';
      if(!(mode==='WebAssembly'&&url.includes('/_framework/dotnet-browser-tools/hot-reload-settings.json')))
        runtime.push({kind:'console-error',message:message.params.entry.text,url});
    }
    if(message.method==='Network.responseReceived'&&message.params.response.status>=400){
      const response=message.params.response;
      if(!(mode==='WebAssembly'&&response.status===404&&response.url.includes('/_framework/dotnet-browser-tools/hot-reload-settings.json'))&&!response.url.endsWith('/favicon.ico'))
        network.push({url:response.url,status:response.status});
    }
  });

  for(const domain of ['Page','Runtime','Accessibility','Log','Network'])
    await cdp(domain+'.enable');
  await cdp('Emulation.setDeviceMetricsOverride',{width:1440,height:1000,deviceScaleFactor:1,mobile:false});
  await cdp('Page.navigate',{url:base+route});
  await until(()=>evaluate('document.readyState==="complete"&&document.querySelector("h1")?.textContent.trim()==="Card"&&!!document.querySelector("[data-card-demo=action]")'),'Card route');
  await until(()=>evaluate('document.querySelector("#cards-interactive-ready")?.dataset.ready==="true"'),'Blazor hydration');
  await pause(450);

  const composite=await evaluate('(()=>{const e=document.querySelector("[data-card-demo=composite]");return {tag:e?.tagName,role:e?.getAttribute("role"),name:e?.getAttribute("aria-label"),tabIndex:e?.getAttribute("tabindex"),buttons:[...e?.querySelectorAll("button")||[]].map(b=>({label:b.getAttribute("aria-label")||b.innerText.trim(),marker:b.getAttribute("data-card-demo-child")}))}})()');
  check('Composite Card is a named group outside the tab order',composite.tag==='DIV'&&composite.role==='group'&&composite.name==='Elvia Atkins document card'&&composite.tabIndex===null,composite);
  check('Composite Card preserves four independent child buttons',composite.buttons.length===4&&composite.buttons.every(b=>!!b.label),composite.buttons);
  const compositeAx=await ax('[data-card-demo="composite"]');
  check('Accessibility tree exposes a named group',compositeAx.role==='group'&&compositeAx.name==='Elvia Atkins document card',compositeAx);
  const childAx=[];
  for(const child of ['more','reply','share','pin'])childAx.push(await ax('[data-card-demo-child="'+child+'"]'));
  check('All child actions have accessible names',childAx.length===4&&childAx.every(x=>!!x.name),childAx);
  await screenshot('01-card-composition-desktop');

  const action=await evaluate('(()=>{const e=document.querySelector("[data-card-demo=action]");return {tag:e.tagName,role:e.getAttribute("role"),tabIndex:e.tabIndex,marker:e.getAttribute("data-bui-card-interaction"),active:e.classList.contains("active")}})()');
  check('OnClick Card is a focusable button-like surface',action.tag==='DIV'&&action.role==='button'&&action.tabIndex===0&&action.marker==='button'&&action.active,action);
  const actionAx=await ax('[data-card-demo="action"]');
  check('Accessibility tree exposes the action as a named button',actionAx.role==='button'&&actionAx.name==='Open release summary',actionAx);
  await click('[data-card-demo="action"]');
  await waitText('#card-action-status','Card action count: 1');
  await evaluate('document.querySelector("[data-card-demo=action]").focus()');
  const beforeSpace=await evaluate('window.scrollY');
  await press('Enter','Enter',13);
  await waitText('#card-action-status','Card action count: 2');
  await evaluate('document.querySelector("[data-card-demo=action]").focus()');
  await press(' ','Space',32);
  await waitText('#card-action-status','Card action count: 3');
  check("Pointer, Enter and Space each invoke the Blazor callback exactly once", true, await evaluate("document.querySelector('#card-action-status').textContent.trim()"));
  check('Space activation does not scroll the page',await evaluate('window.scrollY===('+beforeSpace+')'),{before:beforeSpace,after:await evaluate('window.scrollY')});

  const selectable=await evaluate('(()=>{const e=document.querySelector("[data-card-demo=selectable]");return {role:e.getAttribute("role"),tabIndex:e.tabIndex,checked:e.getAttribute("aria-checked"),marker:e.getAttribute("data-bui-card-interaction")}})()');
  check('Selectable Card exposes checkbox semantics and false initial state',selectable.role==='checkbox'&&selectable.tabIndex===0&&selectable.checked==='false'&&selectable.marker==='checkbox',selectable);
  const selectableAx=await ax('[data-card-demo="selectable"]');
  check('Accessibility tree exposes a named checkbox',selectableAx.role==='checkbox'&&selectableAx.name==='Select iOS app prototype',selectableAx);
  await click('[data-card-demo="selectable"]');
  await until(()=>evaluate('document.querySelector("[data-card-demo=selectable]")?.getAttribute("aria-checked")==="true"'),'selected pointer state');
  await evaluate('document.querySelector("[data-card-demo=selectable]").focus()');
  await press(' ','Space',32);
  await until(()=>evaluate('document.querySelector("[data-card-demo=selectable]")?.getAttribute("aria-checked")==="false"'),'selected Space state');
  check("Pointer and Space toggle selection through SelectedChanged", true, await evaluate("document.querySelector('#card-selection-status').textContent.trim()"));
  await screenshot('02-card-interaction-states');

  const link=await evaluate('(()=>{const e=document.querySelector("[data-card-demo=link]");return {tag:e.tagName,href:e.getAttribute("href"),tabIndex:e.tabIndex}})()');
  check('Href Card uses a native anchor with browser navigation',link.tag==='A'&&link.href==='/components/buttons'&&link.tabIndex>=0,link);
  const linkAx=await ax('[data-card-demo="link"]');
  check('Accessibility tree exposes native link semantics',linkAx.role==='link'&&linkAx.name==='Explore Button components',linkAx);

  const disabledAction=await evaluate('(()=>{const e=document.querySelector("[data-card-demo=disabled-action]");return {role:e.getAttribute("role"),ariaDisabled:e.getAttribute("aria-disabled"),tabIndex:e.tabIndex,active:e.classList.contains("active"),disabled:e.classList.contains("disabled"),hasClick:e.hasAttribute("onclick")}})()');
  check('Disabled action is removed from focus and activation',disabledAction.role==='button'&&disabledAction.ariaDisabled==='true'&&disabledAction.tabIndex===-1&&!disabledAction.active&&disabledAction.disabled&&!disabledAction.hasClick,disabledAction);
  await evaluate('document.querySelector("[data-card-demo=disabled-action]").click()');
  await pause(200);
  check('Disabled action callback remains silent',await evaluate('document.querySelector("#card-disabled-count-status").textContent.trim()==="Disabled callback count: 0"'),await evaluate('document.querySelector("#card-disabled-count-status").textContent.trim()'));
  const disabledLink=await evaluate('(()=>{const e=document.querySelector("[data-card-demo=disabled-link]");return {tag:e.tagName,role:e.getAttribute("role"),href:e.getAttribute("href"),ariaDisabled:e.getAttribute("aria-disabled"),tabIndex:e.tabIndex}})()');
  check('Disabled link loses href and sequential focus',disabledLink.tag==='DIV'&&disabledLink.role==='link'&&!disabledLink.href&&disabledLink.ariaDisabled==='true'&&disabledLink.tabIndex===-1,disabledLink);

  await evaluate('document.querySelector("[data-card-demo-child=more]").focus()');
  await press('Tab','Tab',9);
  const next=await evaluate('document.activeElement?.getAttribute("data-card-demo-child")');
  check('Tab follows composite child actions in DOM order',next==='reply',next);
  await evaluate('document.querySelector("[data-card-demo-child=pin]").focus()');
  await press('Tab','Tab',9);
  const focus=await evaluate('(()=>{const e=document.activeElement,s=getComputedStyle(e);return {isAction:e.matches("[data-card-demo=action]"),visible:e.matches(":focus-visible"),outline:s.outlineStyle,width:s.outlineWidth,offset:s.outlineOffset}})()');
  check('Keyboard focus on whole-card action has visible focus ring',focus.isAction&&focus.visible&&focus.outline==='solid'&&parseFloat(focus.width)>=2&&parseFloat(focus.offset)>=2,focus);

  await cdp('Emulation.setDeviceMetricsOverride',{width:320,height:844,deviceScaleFactor:1,mobile:false});
  await pause(350);
  const narrow=await evaluate('(()=>({viewport:innerWidth,documentWidth:document.documentElement.scrollWidth,bodyWidth:document.body.scrollWidth}))()');
  check('320px viewport has no page-level horizontal overflow',narrow.viewport===320&&narrow.documentWidth<=320&&narrow.bodyWidth<=320,narrow);
  await screenshot('03-card-mobile-320');

  const rtl=await evaluate('(()=>{document.documentElement.dir="rtl";const e=document.querySelector("[data-card-demo=horizontal]");return {direction:getComputedStyle(e).direction,dir:document.documentElement.dir,documentWidth:document.documentElement.scrollWidth,viewport:innerWidth}})()');
  check('Card inherits RTL direction without changing DOM structure',rtl.direction==='rtl'&&rtl.dir==='rtl'&&rtl.documentWidth<=rtl.viewport,rtl);
  await screenshot('04-card-rtl-320');

  await cdp('Emulation.setEmulatedMedia',{features:[{name:'forced-colors',value:'active'}]});
  await evaluate('document.querySelector("[data-card-demo=action]").focus()');
  const forced=await evaluate('(()=>{const e=document.querySelector("[data-card-demo=action]"),s=getComputedStyle(e);return {active:matchMedia("(forced-colors: active)").matches,outline:s.outlineStyle,width:s.outlineWidth,role:e.getAttribute("role")}})()');
  check('Forced-colors emulation preserves a visible action outline',forced.active&&forced.role==='button'&&forced.outline==='solid'&&parseFloat(forced.width)>=2,forced);
  await screenshot('05-card-forced-colors');

  await cdp('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
  const reduced=await evaluate('(()=>({matches:matchMedia("(prefers-reduced-motion: reduce)").matches,transition:getComputedStyle(document.querySelector("[data-card-demo=action]")).transitionDuration}))()');
  check('Reduced-motion emulation removes Card transitions',reduced.matches&&reduced.transition.split(',').every(v=>parseFloat(v)===0),reduced);

  check('No unhandled browser runtime errors',runtime.length===0,runtime);
  check('No unexpected failed network requests',network.length===0,network);
  const report={issue:452,component:'Card',browser,renderMode:mode,url:base+route,classification:'Real browser CDP against live Bluent host. Accessibility tree inspected. Forced-colors and reduced-motion are Chromium emulation, not native OS or spoken assistive technology certification.',generatedAt:new Date().toISOString(),passed:checks.filter(x=>x.passed).length,failed:checks.filter(x=>!x.passed).length,runtime,network,checks};
  writeFileSync(join(out,'BLUENT-CARD-'+browser+'-'+mode+'-2026-12-05.json'),JSON.stringify(report,null,2));
  console.log(JSON.stringify({browser,mode,passed:report.passed,failed:report.failed,failures:checks.filter(x=>!x.passed),evidence:out},null,2));
  if(report.failed)process.exitCode=1;
}catch(error){console.error(error.stack||error);process.exitCode=1;}
finally{
  try{ws?.close()}catch{}
  if(process.platform==='win32'){
    try{
      const quote="'"+profile.replace(/'/g,"''")+"'";
      const script='$profile='+quote+';if(-not $profile.Contains("bluent-card-452-")){throw "Unsafe browser cleanup"};$names=@("chrome.exe","msedge.exe");Get-CimInstance Win32_Process|Where-Object{$_.Name -in $names -and $_.CommandLine -and $_.CommandLine.Contains($profile)}|ForEach-Object{Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue}';
      execFileSync('powershell.exe',['-NoProfile','-NonInteractive','-Command',script],{windowsHide:true,timeout:20000});
    }catch(error){console.error('Owned browser cleanup:',error.message);}
  }
  try{browserProcess?.kill()}catch{}
  try{rmSync(profile,{recursive:true,force:true,maxRetries:5,retryDelay:250})}catch{}
}
