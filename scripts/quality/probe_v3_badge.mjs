#!/usr/bin/env node
// #445 real-browser probe for the shared Badge showcase.
import {spawn} from 'node:child_process';
import {mkdir, mkdtemp, readFile, writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {setTimeout as wait} from 'node:timers/promises';

const base = (process.argv[2] || 'http://127.0.0.1:5279').replace(/\/$/, '');
const mode = process.env.BLUENT_V3_BADGE_MODE === 'Server' ? 'Server' : 'WebAssembly';
const route = mode === 'Server' ? '/compatibility/badges-server' : '/components/badges';
const browserPath = process.env.CHROME_PATH || 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const browserName = /msedge/i.test(browserPath) ? 'Edge' : 'Chrome';
const prefix = process.env.BLUENT_V3_BADGE_PROFILE_PREFIX || '';
if (!/^bluent-v3-445-badge-[a-f0-9]{32}-$/.test(prefix)) throw new Error('Unsafe QA profile prefix');
const profile = await mkdtemp(join(tmpdir(), prefix));
const evidenceDirectory = join(process.cwd(), 'docs', 'v3', 'quality', 'evidence', 'issue-445');
await mkdir(evidenceDirectory, {recursive: true});
const checks = [];
const runtimeErrors = [];
const networkTrace = [];
const pending = new Map();
let browser;
let socket;
let sequence = 0;
let failures = 0;

function check(name, pass, detail) {
  checks.push({name, pass: Boolean(pass), detail: detail ?? null});
  console.log('QA CHECK ' + (pass ? 'PASS ' : 'FAIL ') + name);
  if (!pass) failures++;
}
async function poll(fn, timeoutMs, message) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    try { const value = await fn(); if (value) return value; } catch {}
    await wait(250);
  }
  throw new Error(message);
}
function send(method, params = {}) {
  return new Promise((resolve, reject) => {
    const id = ++sequence;
    const timer = setTimeout(() => { pending.delete(id); reject(new Error('CDP timeout: ' + method)); }, 15000);
    pending.set(id, {
      resolve: value => { clearTimeout(timer); resolve(value); },
      reject: error => { clearTimeout(timer); reject(error); }
    });
    socket.send(JSON.stringify({id, method, params}));
  });
}
async function evaluate(expression) {
  const value = await send('Runtime.evaluate', {expression, returnByValue: true, awaitPromise: true});
  if (value.exceptionDetails) throw new Error('Browser JavaScript error: ' + value.exceptionDetails.text);
  return value.result?.value;
}
async function captureEvidence(name) {
  const result = await send('Page.captureScreenshot', {format: 'png', fromSurface: true, captureBeyondViewport: true});
  const file = join(evidenceDirectory, `${browserName.toLowerCase()}-${mode.toLowerCase()}-${name}.png`);
  await writeFile(file, Buffer.from(result.data, 'base64'));
  console.log('BADGE_SCREENSHOT ' + file);
}
try {
  browser = spawn(browserPath, [
    '--headless=new', '--no-sandbox', '--disable-gpu', '--no-first-run',
    '--disable-extensions', '--remote-debugging-port=0', '--remote-allow-origins=*',
    '--user-data-dir=' + profile, 'about:blank'
  ], {stdio: 'ignore', windowsHide: true});

  const portText = await poll(async () => {
    const content = await readFile(join(profile, 'DevToolsActivePort'), 'utf8');
    return content.trim().split(/\r?\n/)[0];
  }, 60000, 'Chromium DevToolsActivePort did not appear');
  const tabs = await (await fetch('http://127.0.0.1:' + portText + '/json/list')).json();
  const tab = tabs.find(item => item.type === 'page' && item.webSocketDebuggerUrl);
  if (!tab) throw new Error('No temporary browser page');
  socket = new WebSocket(tab.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => {
    socket.addEventListener('open', resolve, {once: true});
    socket.addEventListener('error', reject, {once: true});
  });
  socket.addEventListener('message', event => {
    const message = JSON.parse(event.data);
    const waiter = pending.get(message.id);
    if (waiter) {
      pending.delete(message.id);
      if (message.error) waiter.reject(new Error(JSON.stringify(message.error)));
      else waiter.resolve(message.result || {});
    }
    if (message.method === 'Runtime.exceptionThrown') { const d=message.params?.exceptionDetails; runtimeErrors.push({kind:'exception',text:d?.text,description:d?.exception?.description,stack:d?.stackTrace}); }
    if (message.method === 'Log.entryAdded' && message.params?.entry?.level === 'error') { const e=message.params.entry; const u=e.url || e.source?.url || ''; if (!u.includes('/dotnet-browser-tools/hot-reload-settings.json')) runtimeErrors.push({kind:'log',entry:e}); }
    if (message.method === 'Network.requestWillBeSent' && networkTrace.length < 250) networkTrace.push({kind:'request',url:message.params?.request?.url});
    if (message.method === 'Network.responseReceived' && networkTrace.length < 250) networkTrace.push({kind:'response',status:message.params?.response?.status,url:message.params?.response?.url});
    if (message.method === 'Network.loadingFailed') runtimeErrors.push({kind:'network-failed',request:message.params?.requestId,error:message.params?.errorText});
    if (message.method === 'Network.responseReceived' && message.params?.response?.status >= 400) { const r=message.params.response; if (!r.url.includes('/dotnet-browser-tools/hot-reload-settings.json')) runtimeErrors.push({kind:'http',status:r.status,url:r.url}); }
    if (message.method === 'Runtime.consoleAPICalled' && message.params?.type === 'error') {
      runtimeErrors.push((message.params.args || []).map(x => x.value || x.description || '').join(' '));
    }
  });
  await send('Page.enable');
  await send('Runtime.enable');
  await send('Network.enable');
  await send('Log.enable');
  await send('Accessibility.enable');
  await send('Page.navigate', {url: base + route});

  await poll(
    () => evaluate("document.readyState==='complete'"),
    15000,
    'Browser document did not reach readyState complete'
  );
  await poll(
    () => evaluate("document.body && document.body.innerHTML.length > 100"),
    10000,
    'Browser document body did not populate'
  );
  const appReady = await poll(
    () => evaluate("document.querySelector('h1')?.textContent?.trim()==='Badge'"),
    mode === 'Server' ? 60000 : 120000,
    'Badge component tree did not become interactive in ' + mode
  ).catch(() => false);
  if (mode === 'Server') {
    await poll(
      () => evaluate("document.querySelector('#badge-server-ready')?.getAttribute('data-ready')==='true'"),
      30000,
      'InteractiveServer circuit did not reach OnAfterRender'
    );
  }  const pageState = await evaluate("(() => ({url:location.href,title:document.title,heading:document.querySelector('h1')?.textContent?.trim()??null,preview:!!document.querySelector('[data-testid=\"badge-preview-result\"]'),badges:document.querySelectorAll('.bui-badge').length,body:document.body.innerText.slice(0,900),blazor:!!window.Blazor,frameworkResources:performance.getEntriesByType('resource').filter(x=>x.name.includes('_framework/')).length,wasmResources:performance.getEntriesByType('resource').filter(x=>x.name.endsWith('.wasm')).length}))()");
  console.log('BADGE_PAGE_DIAGNOSTIC ' + JSON.stringify(pageState));
  console.log('BADGE_RUNTIME_ERRORS ' + JSON.stringify(runtimeErrors));
  console.log('BADGE_NETWORK_TRACE ' + JSON.stringify(networkTrace.filter(x=>x.url && (x.url.includes('.wasm') || x.url.includes('Bluent.UI.Demo.Pages') || x.url.includes('dotnet.native'))).slice(-80)));
  check('shared Badge page route rendered its expected heading', appReady && pageState.heading === 'Badge', pageState);
  check('Blazor live Badge preview root is present', pageState.preview, pageState);
  if (pageState.heading !== 'Badge' || !pageState.preview) {
    throw new Error('Shared Badge page did not render expected app content; diagnostics recorded above.');
  }
  const initial = await evaluate("(() => { const p=document.querySelector('[data-testid=\"badge-preview-result\"]'); const t=document.querySelector('[data-testid=\"badge-tooltip-example\"]'); const b=document.querySelector('button .bui-badge'); return {count:document.querySelectorAll('.bui-badge').length,iconHidden:p?.querySelector('[aria-hidden=\"true\"]')!==null,textDir:p?.querySelector('.text')?.getAttribute('dir'),tooltipTabIndex:t?.tabIndex,buttonBadge:b?.querySelector('.text')?.textContent?.trim(),inputCount:document.querySelectorAll('#badge-preview-text,#badge-preview-appearance,#badge-preview-size,#badge-preview-shape,#badge-preview-color').length}; })()");
  check('all galleries and the live playground render real Badge elements', initial.count >= 20 && initial.inputCount === 5, initial);
  check('optional icon is aria-hidden and text uses dir=auto', initial.iconHidden && initial.textDir === 'auto', initial);
  check('Tooltip-bearing Badge is in the sequential keyboard focus order', initial.tooltipTabIndex === 0, initial);
  check('Button composition uses the real Badge render-fragment slot', initial.buttonBadge === '+9', initial);

  await send('Emulation.setDeviceMetricsOverride', {width: 1440, height: 1100, deviceScaleFactor: 1, mobile: false});
  await wait(300);
  await captureEvidence('desktop');
  await send('Emulation.clearDeviceMetricsOverride');

  await evaluate("(() => { const e=document.getElementById('badge-preview-appearance'); e.value='Tint'; e.dispatchEvent(new Event('change',{bubbles:true})); })()");
  const tint = await poll(
    () => evaluate("document.querySelector('[data-testid=\"badge-preview-result\"]')?.classList.contains('tint')"),
    12000, 'Blazor did not apply the live Appearance change'
  );
  check('live Appearance binding updates the Badge class', tint);

  await evaluate("(() => { const e=document.getElementById('badge-preview-text'); e.value='تأیید شد'; e.dispatchEvent(new Event('change',{bubbles:true})); })()");
  const rtl = await poll(
    () => evaluate("(() => { const e=document.querySelector('[data-testid=\"badge-preview-result\"] .text'); return e?.textContent?.trim()==='تأیید شد' && getComputedStyle(e).direction==='rtl'; })()"),
    12000, 'Persian text did not resolve to RTL direction'
  );
  check('Persian text resolves to RTL direction', rtl);

  await evaluate("(() => { const a=[...document.querySelectorAll('.form-check input[type=\"checkbox\"]')]; a[0].checked=true; a[0].dispatchEvent(new Event('change',{bubbles:true})); a[1].checked=true; a[1].dispatchEvent(new Event('change',{bubbles:true})); })()");
  const animated = await poll(
    () => evaluate("document.querySelector('[data-testid=\"badge-preview-result\"]')?.classList.contains('animated')"),
    12000, 'Shadow animation classes were not applied'
  );
  check('DropShadow and AnimateShadow activate the existing pulse', animated);

  await send('Emulation.setEmulatedMedia', {features: [{name: 'prefers-reduced-motion', value: 'reduce'}]});
  const reduced = await evaluate("(() => { const s=getComputedStyle(document.querySelector('[data-testid=\"badge-preview-result\"]')); return {animationName:s.animationName,boxShadow:s.boxShadow}; })()");
  check('reduced motion disables the pulse but retains static shadow', reduced.animationName === 'none' && reduced.boxShadow !== 'none', reduced);
  await send('Emulation.setEmulatedMedia', {features: [{name: 'prefers-reduced-motion', value: 'no-preference'}]});
  const motion = await evaluate("getComputedStyle(document.querySelector('[data-testid=\"badge-preview-result\"]')).animationName");
  check('normal motion preserves the Badge pulse keyframe', motion === 'badge-pulse-shadow', motion);

  const focused = await evaluate("(() => { const e=document.querySelector('[data-testid=\"badge-tooltip-example\"]'); e?.focus(); return document.activeElement===e; })()");
  check('Tooltip trigger receives real browser focus', focused);

  await send('Emulation.setDeviceMetricsOverride', {width: 320, height: 900, deviceScaleFactor: 1, mobile: false});
  const narrow = await evaluate("({viewport:innerWidth,document:document.documentElement.scrollWidth,body:document.body.scrollWidth})");
  check('Badge page has no horizontal overflow at 320px', narrow.document <= 320 && narrow.body <= 320, narrow);
  await captureEvidence('mobile-320');
  await send('Emulation.clearDeviceMetricsOverride');

  const ax = await send('Accessibility.getFullAXTree');
  const inbox = (ax.nodes || []).find(node => node.role?.value === 'button' && String(node.name?.value || '').includes('Inbox'));
  check('Button Badge composition remains within the named Button AX node', Boolean(inbox), inbox ? {role: inbox.role.value, name: inbox.name.value} : null);

  check('no uncaught browser or console errors', runtimeErrors.length === 0, runtimeErrors);
  const result = {issue: 445, capturedAt: new Date().toISOString(), browser: browserName, mode, route, passed: checks.filter(c => c.pass).length, failed: failures, checks, runtimeErrors};
  await writeFile(join(evidenceDirectory, `${browserName.toLowerCase()}-${mode.toLowerCase()}.json`), JSON.stringify(result, null, 2) + '\n', 'utf8');
  console.log('BADGE_RESULT ' + JSON.stringify(result));
  if (failures) process.exitCode = 1;
} catch (error) {
  console.error('BADGE_PROBE_FATAL ' + (error?.stack || error));
  process.exitCode = 1;
} finally {
  for (const waiter of pending.values()) waiter.reject(new Error('Probe ended'));
  socket?.close();
  if (browser && !browser.killed) browser.kill();
  await wait(350);
  // The PowerShell owner removes this isolated profile after confirming all Chromium descendants exited.
}
