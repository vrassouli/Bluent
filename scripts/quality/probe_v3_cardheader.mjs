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
const route = process.env.BLUENT_CARD_ROUTE || '/components/card-headers';
const exe = process.env.CHROME_PATH;
const out = resolve(process.env.BLUENT_CARD_EVIDENCE_DIR || join(root, 'docs/v3/quality/evidence/issue-512/local'));
if (!exe || !existsSync(exe)) throw Error('CHROME_PATH must identify Chrome or Edge');
mkdirSync(out, { recursive: true });

const profile = mkdtempSync(join(tmpdir(), 'bluent-cardheader-512-'));
let browserProcess, ws, sequence = 0;
const pending = new Map(), checks = [], runtime = [], network = [];
const pause = ms => sleep(ms);
function check(name, passed, details) { checks.push({ name, passed: !!passed, details }); }
async function until(fn, label, max = 160) {
  let last;
  for (let i=0; i<max; i++) {
    try { const v = await fn(); if (v) return v; } catch (e) { last = String(e); }
    await pause(250);
  }
  throw Error('Timeout waiting for '+label+(last ? ' / '+last : ''));
}
function cdp(method, params = {}) {
  const id = ++sequence;
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => { pending.delete(id); reject(Error('CDP timeout: '+method)); }, 15000);
    pending.set(id, { resolve: v => { clearTimeout(timer); resolve(v); }, reject: e => { clearTimeout(timer); reject(e); } });
    ws.send(JSON.stringify({ id, method, params }));
  });
}
async function evaluate(expression) {
  const result = await cdp('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
  if (result.exceptionDetails) throw Error(result.exceptionDetails.exception?.description || result.exceptionDetails.text);
  return result.result?.value;
}
async function ax(selector) {
  const result = await cdp('Runtime.evaluate', { expression: 'document.querySelector('+JSON.stringify(selector)+')', returnByValue: false });
  const objectId = result.result?.objectId;
  if (!objectId) throw Error('Missing accessibility target '+selector);
  try {
    const tree = await cdp('Accessibility.getPartialAXTree', { objectId, fetchRelatives: false });
    const node = tree.nodes[0];
    return { role: node?.role?.value, name: node?.name?.value };
  } finally { await cdp('Runtime.releaseObject', { objectId }); }
}
async function mouse(selector) {
  const p = await evaluate('(() => { const e=document.querySelector('+JSON.stringify(selector)+'); if(!e)return null; const r=e.getBoundingClientRect(); return {x:r.left+r.width/2,y:r.top+r.height/2}; })()');
  if (!p) throw Error('Missing mouse target '+selector);
  await cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x:p.x, y:p.y });
  await pause(180);
}
async function click(selector) {
  const p = await evaluate('(() => { const e=document.querySelector('+JSON.stringify(selector)+'); if(!e)return null; e.scrollIntoView({block:"center"}); const r=e.getBoundingClientRect(); return {x:r.left+r.width/2,y:r.top+r.height/2,disabled:!!e.disabled}; })()');
  if (!p || p.disabled) throw Error('Missing/disabled click target '+selector);
  await cdp('Input.dispatchMouseEvent', { type:'mouseMoved', x:p.x, y:p.y });
  await cdp('Input.dispatchMouseEvent', { type:'mousePressed', x:p.x, y:p.y, button:'left', clickCount:1 });
  await cdp('Input.dispatchMouseEvent', { type:'mouseReleased', x:p.x, y:p.y, button:'left', clickCount:1 });
  await pause(350);
}
async function press(key, code, vk, shift = false) {
  const modifiers = shift ? 8 : 0;
  const text = key === ' ' ? ' ' : key === 'Enter' ? '\r' : undefined;
  const shared = { key, code, windowsVirtualKeyCode:vk, nativeVirtualKeyCode:vk, modifiers };
  await cdp('Input.dispatchKeyEvent', { type:'keyDown', ...shared, ...(text ? { text, unmodifiedText:text } : {}) });
  await cdp('Input.dispatchKeyEvent', { type:'keyUp', ...shared });
  await pause(250);
}
async function screenshot(name) {
  const s = await cdp('Page.captureScreenshot', { format:'png', fromSurface:true, captureBeyondViewport:false });
  writeFileSync(join(out, name+'.png'), Buffer.from(s.data,'base64'));
}
try {
  browserProcess = spawn(exe, [
    '--headless=new','--no-sandbox','--disable-gpu','--disable-extensions',
    '--no-first-run','--no-default-browser-check','--remote-debugging-port=0',
    '--remote-allow-origins=*','--user-data-dir='+profile,'about:blank'
  ], { windowsHide:true, stdio:'ignore' });
  const port = Number(await until(() => readFileSync(join(profile,'DevToolsActivePort'),'utf8').trim().split(/\r?\n/)[0], 'DevToolsActivePort', 120));
  const targets = await (await fetch('http://127.0.0.1:'+port+'/json/list')).json();
  const page = targets.find(x => x.type==='page');
  if (!page) throw Error('Browser page target missing');
  ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((resolve,reject) => { ws.addEventListener('open',resolve,{once:true}); ws.addEventListener('error',reject,{once:true}); });
  ws.addEventListener('message', event => {
    const m=JSON.parse(String(event.data));
    if (m.id && pending.has(m.id)) {
      const w=pending.get(m.id); pending.delete(m.id);
      m.error ? w.reject(Error(JSON.stringify(m.error))) : w.resolve(m.result||{});
    }
  });
  ws.addEventListener('message', event => {
    const m=JSON.parse(String(event.data));
    if (m.method==='Runtime.exceptionThrown') runtime.push({kind:'exception',message:m.params.exceptionDetails?.text});
    if (m.method==='Log.entryAdded' && m.params.entry?.level==='error') { const url=m.params.entry.url||''; if (!(mode==='WebAssembly' && url.includes('/_framework/dotnet-browser-tools/hot-reload-settings.json'))) runtime.push({kind:'console-error',message:m.params.entry.text,url}); }
    if (m.method==='Network.responseReceived' && m.params.response.status>=400 && !m.params.response.url.endsWith('/favicon.ico') && !(mode==='WebAssembly' && m.params.response.url.includes('/_framework/dotnet-browser-tools/hot-reload-settings.json'))) network.push({url:m.params.response.url,status:m.params.response.status});
  });
  for (const domain of ['Page','Runtime','Accessibility','Log','Network']) await cdp(domain+'.enable');
  await cdp('Emulation.setDeviceMetricsOverride',{width:1440,height:1000,deviceScaleFactor:1,mobile:false});
  await cdp('Page.navigate',{url:base+route});
  await until(() => evaluate('document.readyState==="complete" && document.querySelector("h1")?.textContent.trim()==="CardHeader" && !!document.querySelector(\'[data-card-header-demo="complete"]\')'), 'CardHeader page');
  if (mode==='InteractiveServer') await until(() => evaluate('document.querySelector("#card-header-server-ready")?.dataset.ready==="true"'), 'InteractiveServer circuit');
  await pause(600);

  const card = '[data-card-header-demo="complete"]';
  const header = card+' .card-header';
  const action = card+' [data-card-header-action="more"]';
  const structure = await evaluate('(() => { const c=document.querySelector('+JSON.stringify(card)+'), h=c?.querySelector(".card-header"), a=c?.querySelector("[data-card-header-action=more]"); return {role:c?.getAttribute("role"),name:c?.getAttribute("aria-label"),tabIndex:c?.getAttribute("tabindex"),headerClass:h?.className,actionTag:a?.tagName,actionName:a?.getAttribute("aria-label")||a?.innerText.trim()}; })()');
  check('Static Card owns a named group; CardHeader is presentational', structure.role==='group' && structure.name==='Quarterly report' && structure.tabIndex===null && structure.headerClass.includes('card-header'), structure);
  check('Trailing action is a named native button', structure.actionTag==='BUTTON' && structure.actionName==="More actions for Elvia's update", structure);
  const headRole = await evaluate('(() => { const h=document.querySelector('+JSON.stringify(header)+'); return {role:h?.getAttribute("role"),tabIndex:h?.getAttribute("tabindex")}; })()');
  check('CardHeader has no added focusable root', headRole.role===null && headRole.tabIndex===null, headRole);
  const groupAx = await ax(card);
  const buttonAx = await ax(action);
  check('Accessibility tree exposes a named Card group', groupAx.role==='group' && groupAx.name==='Quarterly report', groupAx);
  check('Accessibility tree exposes the action with its accessible name', buttonAx.role==='button' && buttonAx.name==="More actions for Elvia's update", buttonAx);
  await screenshot('01-cardheader-desktop-default');

  const initialAction = await evaluate('(() => { const e=document.querySelector('+JSON.stringify(action)+'); const s=getComputedStyle(e.parentElement); return {opacity:s.opacity,pointerEvents:s.pointerEvents,hover:matchMedia("(hover: hover)").matches,pointer:matchMedia("(pointer: fine)").matches}; })()');
  check('Contextual action is hidden at rest only on fine hover devices', initialAction.hover && initialAction.pointer && initialAction.opacity==='0' && initialAction.pointerEvents==='none', initialAction);
  await mouse(card);
  const hovered = await evaluate('getComputedStyle(document.querySelector('+JSON.stringify(action)+').parentElement).opacity');
  check('Contextual action is revealed by parent hover', hovered==='1', {opacity:hovered});
  await click(action);
  await until(() => evaluate('document.querySelector(".card-header-demo-status")?.textContent.trim()').then(v=>v==='Header action activated 1 time(s).'), 'native click callback');
  const afterClick = await evaluate('document.querySelector(".card-header-demo-status")?.textContent.trim()');
  check('Native child action invokes the Blazor callback', afterClick==='Header action activated 1 time(s).', {status:afterClick});
  await screenshot('02-cardheader-hover-action');

  await evaluate('document.querySelector('+JSON.stringify(action)+').focus()');
  await press('Tab','Tab',9);
  await press('Tab','Tab',9,true);
  const focused = await evaluate('(() => { const e=document.querySelector('+JSON.stringify(action)+'),a=e.parentElement,c=e.closest(".bui-card"); return {active:document.activeElement===e,opacity:getComputedStyle(a).opacity,focusVisible:e.matches(":focus-visible"),cardFocusWithin:c?.matches(":focus-within")}; })()');
  check('Tab keyboard navigation reveals contextual action with visible focus', focused.active && focused.opacity==='1' && focused.focusVisible && focused.cardFocusWithin, focused);
  await press('Enter','Enter',13);
  await until(() => evaluate('document.querySelector(".card-header-demo-status")?.textContent.trim()').then(v=>v==='Header action activated 2 time(s).'), 'Enter action callback');
  const afterEnter = await evaluate('document.querySelector(".card-header-demo-status")?.textContent.trim()');
  check('Enter activates the native child action exactly once', afterEnter==='Header action activated 2 time(s).', {status:afterEnter});
  await evaluate('document.querySelector('+JSON.stringify(action)+').focus()');
  await press(' ','Space',32);
  await until(() => evaluate('document.querySelector(".card-header-demo-status")?.textContent.trim()').then(v=>v==='Header action activated 3 time(s).'), 'Space action callback');
  const afterSpace = await evaluate('document.querySelector(".card-header-demo-status")?.textContent.trim()');
  check('Space activates the native child action exactly once', afterSpace==='Header action activated 3 time(s).', {status:afterSpace});
  await screenshot('03-cardheader-keyboard-focus');

  const rtl = await evaluate('(() => { const s=document.querySelector("[dir=rtl]"), c=s?.querySelector(".bui-card"), h=c?.querySelector(".card-header"), i=h?.querySelector(".image"), a=h?.querySelector(".action"); const ir=i?.getBoundingClientRect(), ar=a?.getBoundingClientRect(); return {direction:h?getComputedStyle(h).direction:null,imageCenter:ir?(ir.left+ir.right)/2:null,actionCenter:ar?(ar.left+ar.right)/2:null}; })()');
  check('Persian RTL composition places Image at logical start and Action at logical end', rtl.direction==='rtl' && rtl.imageCenter>rtl.actionCenter, rtl);
  await screenshot('04-cardheader-rtl-desktop');

  await cdp('Emulation.setDeviceMetricsOverride',{width:320,height:844,deviceScaleFactor:1,mobile:false});
  await pause(300);
  const narrow = await evaluate('({viewport:innerWidth,documentWidth:document.documentElement.scrollWidth,bodyWidth:document.body.scrollWidth})');
  check('320px viewport has no page-level horizontal overflow', narrow.viewport===320 && narrow.documentWidth<=320 && narrow.bodyWidth<=320, narrow);
  await screenshot('05-cardheader-320');

  await cdp('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});
  await cdp('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:1});
  await pause(220);
  const coarse = await evaluate('(() => ({hover:matchMedia("(hover: hover)").matches,pointer:matchMedia("(pointer: fine)").matches,opacity:getComputedStyle(document.querySelector('+JSON.stringify(action)+').parentElement).opacity,pointerEvents:getComputedStyle(document.querySelector('+JSON.stringify(action)+').parentElement).pointerEvents}))()');
  check('Touch emulation leaves the contextual action operable', coarse.opacity!=='0' && coarse.pointerEvents!=='none', coarse);
  await screenshot('06-cardheader-coarse-pointer');

  await cdp('Emulation.setEmulatedMedia',{features:[{name:'hover',value:'hover'},{name:'pointer',value:'fine'},{name:'forced-colors',value:'active'}]});
  await evaluate('document.querySelector('+JSON.stringify(action)+').focus()');
  const forced = await evaluate('(() => ({active:matchMedia("(forced-colors: active)").matches,buttonColor:getComputedStyle(document.querySelector('+JSON.stringify(action)+')).color,focusOutline:getComputedStyle(document.querySelector('+JSON.stringify(action)+')).outlineStyle}))()');
  check('Forced-colors emulation remains active and retains native button semantics', forced.active && !!forced.buttonColor, forced);
  await screenshot('07-cardheader-forced-colors-emulated');

  await cdp('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
  const reduced = await evaluate('(() => ({matches:matchMedia("(prefers-reduced-motion: reduce)").matches,transition:getComputedStyle(document.querySelector('+JSON.stringify(card)+')).transitionDuration}))()');
  check('Reduced-motion emulation is active and Card transition is disabled', reduced.matches && reduced.transition.split(',').every(v=>parseFloat(v)===0), reduced);
  await screenshot('08-cardheader-reduced-motion');

  check('No unhandled runtime or console errors', runtime.length===0, runtime);
  check('No unexpected failed network responses', network.length===0, network);
  const report = { issue:512, component:'CardHeader', browser, renderMode:mode, url:base+route, classification:'Real browser CDP checks of the live app. Forced-colors and reduced-motion are Chromium emulation only; not native OS Contrast Themes or spoken assistive technology certification.', generatedAt:new Date().toISOString(), passed:checks.filter(x=>x.passed).length, failed:checks.filter(x=>!x.passed).length, runtime, network, checks };
  writeFileSync(join(out,'BLUENT-CARDHEADER-'+browser+'-'+mode+'-issue-512.json'),JSON.stringify(report,null,2));
  console.log(JSON.stringify({browser,mode,passed:report.passed,failed:report.failed,failures:checks.filter(x=>!x.passed),evidence:out},null,2));
  if(report.failed) process.exitCode=1;
} catch(error) {
  console.error(error.stack||error); process.exitCode=1;
} finally {
  try { ws?.close(); } catch {}
  if (process.platform==='win32') {
    try {
      const quote="'"+profile.replace(/'/g,"''")+"'";
      const script='$profile='+quote+';if(-not $profile.Contains("bluent-cardheader-512-")){throw "Unsafe browser cleanup"};$names=@("chrome.exe","msedge.exe");Get-CimInstance Win32_Process|Where-Object{$_.Name -in $names -and $_.CommandLine -and $_.CommandLine.Contains($profile)}|ForEach-Object{Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue}';
      execFileSync('powershell.exe',['-NoProfile','-NonInteractive','-Command',script],{windowsHide:true,timeout:20000});
    } catch(error) { console.error('Owned browser cleanup:',error.message); }
  }
  try { browserProcess?.kill(); } catch {}
  try { rmSync(profile,{recursive:true,force:true,maxRetries:5,retryDelay:250}); } catch {}
}
