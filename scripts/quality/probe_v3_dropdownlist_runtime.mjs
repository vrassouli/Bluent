import { spawn, spawnSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync, existsSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { createServer } from 'node:net';
import { fileURLToPath } from 'node:url';

const root = resolve(fileURLToPath(new URL('../../', import.meta.url)));
const mode = process.env.BLUENT_V3_DROPDOWNLIST_MODE === 'Server' ? 'Server' : 'WebAssembly';
const route = mode === 'Server' ? '/compatibility/dropdown-lists-server' : '/components/dropdown-lists';
const modeKey = mode === 'Server' ? 'server' : 'wasm';
const browserExe = process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const browserName = /msedge/i.test(browserExe) ? 'Edge' : 'Chrome';
if (!existsSync(browserExe)) throw new Error(`${browserName} executable not found: ${browserExe}`);
const suppliedOrigin = process.argv[2]?.replace(/\/+$/, '') || null;
const runId = `bluent-v3-464-${browserName.toLowerCase()}-${mode.toLowerCase()}-${process.pid}-${Date.now()}`;
const work = mkdtempSync(join(tmpdir(), `${runId}-`));
const profile = join(work, 'browser-profile');
const evidence = resolve(join(root, 'docs/v3/quality/evidence/issue-464/runtime', `${browserName.toLowerCase()}-${modeKey}`));
mkdirSync(evidence, { recursive: true });
const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
const checks = [];
let browser, cdp;
function launch(exe, args, cwd) {
  const child = spawn(exe, args, { cwd, windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'] });
  let tail = '';
  for (const stream of [child.stdout, child.stderr]) stream.on('data', chunk => { tail = (tail + String(chunk)).slice(-8000); });
  child.tail = () => tail;
  return child;
}
function record(name, pass, details = null) { checks.push({ name, pass: !!pass, details }); }
async function until(fn, label, timeout = 90000) {
  const end = Date.now() + timeout;
  let last = '';
  while (Date.now() < end) {
    try { const result = await fn(); if (result) return result; } catch (error) { last = String(error); }
    await wait(200);
  }
  throw new Error(`Timeout waiting for ${label}: ${last}`);
}
async function freePort() {
  const server = createServer();
  await new Promise((resolve, reject) => server.listen(0, '127.0.0.1', resolve).once('error', reject));
  const value = server.address().port;
  await new Promise(resolve => server.close(resolve));
  return value;
}
class CDP {
  constructor(url) { this.ws = new WebSocket(url); this.next = 0; this.pending = new Map(); this.exceptions = []; }
  async open() {
    await new Promise((resolve, reject) => { this.ws.addEventListener('open', resolve, { once: true }); this.ws.addEventListener('error', reject, { once: true }); });
    this.ws.addEventListener('message', event => {
      const message = JSON.parse(String(event.data));
      if (message.method === 'Runtime.exceptionThrown') { this.exceptions.push(message.params.exceptionDetails.exception?.description || message.params.exceptionDetails.text); return; }
      const pending = this.pending.get(message.id); if (!pending) return;
      clearTimeout(pending.timer); this.pending.delete(message.id);
      message.error ? pending.reject(new Error(JSON.stringify(message.error))) : pending.resolve(message.result || {});
    });
  }
  send(method, params = {}) {
    const id = ++this.next;
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => { this.pending.delete(id); reject(new Error(`CDP timeout: ${method}`)); }, 20000);
      this.pending.set(id, { resolve, reject, timer }); this.ws.send(JSON.stringify({ id, method, params }));
    });
  }
  async js(expression) {
    const response = await this.send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    if (response.exceptionDetails) throw new Error(JSON.stringify(response.exceptionDetails));
    return response.result?.value;
  }
  async click(selector) {
    const point = await this.js(`(() => { const el=document.querySelector(${JSON.stringify(selector)}); if(!el) return null; el.scrollIntoView({block:'center',behavior:'instant'}); const r=el.getBoundingClientRect(); return {x:r.left+r.width/2,y:r.top+r.height/2}; })()`);
    if (!point) throw new Error(`Element not found for click: ${selector}`);
    await this.send('Input.dispatchMouseEvent', { type:'mouseMoved', x:point.x, y:point.y });
    await this.send('Input.dispatchMouseEvent', { type:'mousePressed', x:point.x, y:point.y, button:'left', clickCount:1 });
    await this.send('Input.dispatchMouseEvent', { type:'mouseReleased', x:point.x, y:point.y, button:'left', clickCount:1 });
  }
  async press(key, code, windowsVirtualKeyCode) {
    await this.send('Input.dispatchKeyEvent', { type:'keyDown', key, code, windowsVirtualKeyCode });
    await this.send('Input.dispatchKeyEvent', { type:'keyUp', key, code, windowsVirtualKeyCode });
  }
  close() { this.ws?.close(); }
}
const section = title => `(() => { const h=[...document.querySelectorAll('h3')].find(x=>x.textContent.trim()===${JSON.stringify(title)}); return h?.nextElementSibling || null; })()`;
const singleTitle = 'Single selection · provider-backed';
const multiTitle = 'Multiple selection · initial and externally changed values';
try {
  const port = await freePort();
  const origin = suppliedOrigin || `http://127.0.0.1:${port}`;
  const url = origin + route;
  if (!suppliedOrigin) throw new Error('A host origin must be supplied by run_v3_dropdownlist.ps1.');
  await until(async () => (await fetch(url, { signal: AbortSignal.timeout(1500) })).status === 200, `current ${mode} demo route`);
  browser = launch(browserExe, ['--headless=new','--no-sandbox','--disable-gpu','--no-first-run','--disable-extensions','--remote-debugging-port=0','--remote-allow-origins=*',`--user-data-dir=${profile}`,'about:blank'], root);
  const portFile = join(profile, 'DevToolsActivePort');
  const cdpPort = await until(() => existsSync(portFile) ? readFileSync(portFile, 'utf8').split(/\r?\n/)[0] : false, 'Chrome DevTools port', 35000);
  const tab = await until(async () => (await (await fetch(`http://127.0.0.1:${cdpPort}/json/list`)).json()).find(item => item.type === 'page' && item.webSocketDebuggerUrl), 'Chrome CDP page');
  cdp = new CDP(tab.webSocketDebuggerUrl); await cdp.open();
  await cdp.send('Page.enable'); await cdp.send('Runtime.enable'); await cdp.send('Page.navigate', { url });
  if (mode === 'Server') {
    const ready = await until(() => cdp.js("document.querySelector('#dropdown-lists-server-ready')?.dataset.ready === 'true'"), 'InteractiveServer circuit readiness marker', 45000);
    record('production-published InteractiveServer circuit completed first interactive render', ready);
  }
  const mounted = await until(() => cdp.js(`(() => document.querySelector('h1')?.textContent?.trim()==='DropdownList' && document.querySelectorAll('[data-bui-dropdown-select-trigger]').length >= 7)()`), 'DropdownList Blazor page', 90000);
  record('interactive Blazor showcase mounted with native dropdown triggers', mounted);

  const inventory = await cdp.js(`(() => {
    const triggers=[...document.querySelectorAll('[data-bui-dropdown-select-trigger]')];
    const h=[...document.querySelectorAll('h3')];
    const rtl=h.find(x=>x.textContent.trim()==='RTL / Persian composition')?.nextElementSibling;
    const dis=h.find(x=>x.textContent.trim()==='Whole-control disabled and invalid states')?.nextElementSibling;
    return {triggerCount:triggers.length,allButtons:triggers.every(x=>x.tagName==='BUTTON'),nestedButtons:document.querySelectorAll('.bui-dropdown-select button button').length,
      rtlDirection:rtl?getComputedStyle(rtl).direction:null,
      disabled:dis?.querySelector('button[data-bui-dropdown-select-trigger]')?.disabled??false,
      invalid:dis?.querySelectorAll('button[data-bui-dropdown-select-trigger][aria-invalid="true"]').length??0};
  })()`);
  record('all disclosure triggers are native buttons', inventory.allButtons, inventory);
  record('no nested interactive buttons', inventory.nestedButtons === 0, inventory);
  record('whole-control disabled state reaches native trigger', inventory.disabled, inventory);
  record('invalid state reaches trigger accessibility surface', inventory.invalid > 0, inventory);
  record('RTL host resolves to right-to-left', inventory.rtlDirection === 'rtl', inventory);

  const singleTrigger = `(() => ${section(singleTitle)}?.querySelector('button[data-bui-dropdown-select-trigger]'))()`;
  const singleId = await cdp.js(`${singleTrigger}?.id || null`);
  if (!singleId) throw new Error('Single-select trigger was not found.');
  await cdp.click(`#${singleId}`);
  await until(() => cdp.js(`${singleTrigger}?.getAttribute('aria-expanded') === 'true' && document.querySelector('[role="listbox"]') !== null`), 'single-select listbox open');
  const singleState = await cdp.js(`(() => { const b=document.getElementById(${JSON.stringify(singleId)}); const l=document.getElementById(b?.getAttribute('aria-controls')); const opts=[...(l?.querySelectorAll('[role="option"]')||[])]; return {triggerName:b?.getAttribute('aria-label')||b?.textContent.trim(),hasPopup:b?.getAttribute('aria-haspopup'),controls:b?.getAttribute('aria-controls'),role:l?.getAttribute('role'),listName:l?.getAttribute('aria-label'),tabIndex:l?.getAttribute('tabindex'),options:opts.length,allOptionsNamed:opts.every(o=>o.id && o.hasAttribute('aria-selected')),allHavePositions:opts.every(o=>Number(o.getAttribute('aria-posinset'))>0 && Number(o.getAttribute('aria-setsize'))>=opts.length),nestedInteractive:opts.reduce((n,o)=>n+o.querySelectorAll('button,a,input,select,textarea').length,0)}; })()`);
  record('single listbox exposes named listbox and option semantics', singleState.role === 'listbox' && singleState.hasPopup === 'listbox' && !!singleState.controls && singleState.options > 0 && singleState.allOptionsNamed, singleState);
  record('virtualized options publish logical position and set size', singleState.allHavePositions, singleState);
  record('option content contains no nested interactive descendants', singleState.nestedInteractive === 0, singleState);
  await cdp.press('ArrowDown','ArrowDown',40);
  const active = await until(() => cdp.js(`(() => {const l=document.getElementById(${JSON.stringify(singleState.controls)}); const id=l?.getAttribute('aria-activedescendant'); return id && document.getElementById(id) ? {id,selected:document.getElementById(id).getAttribute('aria-selected')} : false;})()`), 'resolved active descendant after ArrowDown', 15000);
  record('ArrowDown resolves aria-activedescendant to a rendered option', !!active?.id, active);
  await cdp.press('Escape','Escape',27);
  const escapeState = await until(() => cdp.js(`(() => {const b=document.getElementById(${JSON.stringify(singleId)});return b?.getAttribute('aria-expanded')==='false' && document.activeElement===b;})()`), 'Escape closes listbox and restores trigger focus', 15000);
  record('Escape closes the popup and restores focus to its trigger', escapeState);

  const multiTrigger = await cdp.js(`(() => ${section(multiTitle)}?.querySelector('button[data-bui-dropdown-select-trigger]')?.id || null)()`);
  if (!multiTrigger) throw new Error('Multi-select trigger was not found.');
  await cdp.click(`#${multiTrigger}`);
  await cdp.js(`(() => {const b=document.getElementById(${JSON.stringify(multiTrigger)});const l=document.getElementById(b?.getAttribute('aria-controls'));let n=l;while(n){const style=getComputedStyle(n);if(/auto|scroll/.test(style.overflowY))n.scrollTop=0;n=n.parentElement;}l?.dispatchEvent(new Event('scroll',{bubbles:true}));return true;})()`);
  const multiState = await until(() => cdp.js(`(() => {const b=document.getElementById(${JSON.stringify(multiTrigger)});const l=document.getElementById(b?.getAttribute('aria-controls'));if(!l||b?.getAttribute('aria-expanded')!=='true')return false;const o=[...l.querySelectorAll('[role="option"]')];const wrapper=b.parentElement?.parentElement;const selected=o.filter(x=>x.getAttribute('aria-selected')==='true');const tags=[...(wrapper?.querySelectorAll('.selected-options *')||[])];const d={multi:l.getAttribute('aria-multiselectable'),options:o.length,selected:selected.length,selectedTexts:selected.map(x=>x.textContent.trim()),optionTexts:o.slice(0,8).map(x=>({text:x.textContent.trim(),selected:x.getAttribute('aria-selected'),position:x.getAttribute('aria-posinset')})),wrapperText:wrapper?.innerText||'',wrapperHtml:wrapper?.outerHTML.slice(0,2500)||'',tagNodes:tags.length,scrollTop:l.scrollTop,pos:o.every(x=>x.hasAttribute('aria-posinset')&&x.hasAttribute('aria-setsize'))};return d;})()`), 'multi-select listbox and selected display', 15000);
  record('multi-select exposes aria-multiselectable and selected-value tags', multiState.multi === 'true' && (multiState.selected === 2 || /Name 1/.test(multiState.wrapperText) && /Name 3/.test(multiState.wrapperText)), multiState);
  record('multi-select options expose logical positions', multiState.pos, multiState);
  await cdp.press('Escape','Escape',27);

  const changedExternally = await cdp.js(`(() => {const b=[...document.querySelectorAll('button')].find(x=>x.textContent.includes('Set external values: 2, 5, 8'));if(!b)return false;b.click();return true;})()`);
  await wait(350);
  const externalValues = await cdp.js(`(() => {const h=[...document.querySelectorAll('h3')].find(x=>x.textContent.trim()===${JSON.stringify(multiTitle)});return h?.nextElementSibling?.innerText||'';})()`);
  record('external multi-value update is rendered by the parent-owned model', changedExternally && /Values:\s*2, 5, 8/.test(externalValues), {clicked:changedExternally,text:externalValues});

  await cdp.send('Emulation.setDeviceMetricsOverride',{width:320,height:900,deviceScaleFactor:1,mobile:false});
  const narrow = await cdp.js(`(() => ({width:innerWidth,scrollWidth:document.documentElement.scrollWidth,bodyScrollWidth:document.body.scrollWidth,overflow:document.documentElement.scrollWidth>innerWidth}))()`);
  record('320px viewport does not introduce horizontal page overflow', !narrow.overflow, narrow);
  await cdp.send('Emulation.clearDeviceMetricsOverride');

  await cdp.send('Page.captureScreenshot',{format:'png',captureBeyondViewport:false}).then(result=>writeFileSync(join(evidence,'dropdown-lists.png'),Buffer.from(result.data,'base64')));
  const report={issue:464,component:'DropdownList',browser:browserName,mode,route,url,createdAt:new Date().toISOString(),checks,exceptions:cdp.exceptions};
  writeFileSync(join(evidence,'report.json'),JSON.stringify(report,null,2));
  const failed=checks.filter(x=>!x.pass);
  console.log(JSON.stringify({browser:browserName,mode,passed:checks.length-failed.length,total:checks.length,failed,exceptions:cdp.exceptions,evidence},null,2));
  if(failed.length || cdp.exceptions.length) process.exitCode=1;
} catch(error) {
  const failed={issue:464,browser:browserName,mode,error:String(error),stack:error?.stack,checks,exceptions:cdp?.exceptions||[]};
  try { writeFileSync(join(evidence,'failure.json'),JSON.stringify(failed,null,2)); } catch {}
  console.error(JSON.stringify(failed,null,2));
  process.exitCode=1;
} finally {
  cdp?.close();
  if(browser) {
    // Chromium launches renderer/GPU/utility descendants that outlive a plain
    // child.kill(). Match the exact per-run profile path and reclaim only the
    // browser processes owned by this probe; never stop a user's normal session.
    const profileLiteral = profile.replace(/'/g, "''");
    const cleanupScript = `$qaProfile = '${profileLiteral}'; Get-CimInstance Win32_Process | Where-Object { $_.Name -in @('chrome.exe','msedge.exe') -and $_.CommandLine -like "*$qaProfile*" } | ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue }`;
    const cleanup = spawnSync('powershell.exe', ['-NoLogo','-NoProfile','-NonInteractive','-Command',cleanupScript], { windowsHide: true, encoding: 'utf8' });
    if (cleanup.error || cleanup.status !== 0) {
      if (browser.exitCode === null) browser.kill();
    }
    await wait(900);
  }
  try { rmSync(work,{recursive:true,force:true}); } catch {}
}
