import { spawn, execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync, mkdirSync, rmSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { setTimeout as sleep } from 'node:timers/promises';

const root = resolve(fileURLToPath(new URL('../../', import.meta.url)));
const base = (process.argv[2] || 'http://127.0.0.1:5080').replace(/\/$/, '');
const browser = process.env.BLUENT_CARD_FLOATING_BROWSER || 'Chrome';
const mode = process.env.BLUENT_CARD_FLOATING_MODE || 'WebAssembly';
const route = process.env.BLUENT_CARD_FLOATING_ROUTE || '/components/card-floating-actions';
const exe = process.env.CHROME_PATH;
const out = resolve(process.env.BLUENT_CARD_FLOATING_EVIDENCE_DIR || join(root, 'docs/v3/quality/evidence/issue-516/local'));
if (!exe || !existsSync(exe)) throw Error('CHROME_PATH must identify Chrome or Edge');
mkdirSync(out, { recursive: true });

const profile = mkdtempSync(join(tmpdir(), 'bluent-cardfloating-516-'));
let browserProcess, ws, sequence = 0;
const pending = new Map(), checks = [], runtime = [], network = [];
const pause = ms => sleep(ms);
function check(name, passed, details) { checks.push({ name, passed: !!passed, details }); }
async function until(fn, label, max = 180) {
  let last;
  for (let i = 0; i < max; i++) {
    try { const value = await fn(); if (value) return value; } catch (error) { last = String(error); }
    await pause(250);
  }
  throw Error('Timeout waiting for ' + label + (last ? ' / ' + last : ''));
}
function cdp(method, params = {}) {
  const id = ++sequence;
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => { pending.delete(id); reject(Error('CDP timeout: ' + method)); }, 15000);
    pending.set(id, {
      resolve: value => { clearTimeout(timer); resolve(value); },
      reject: error => { clearTimeout(timer); reject(error); }
    });
    ws.send(JSON.stringify({ id, method, params }));
  });
}
async function evaluate(expression) {
  const result = await cdp('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
  if (result.exceptionDetails) throw Error(result.exceptionDetails.exception?.description || result.exceptionDetails.text);
  return result.result?.value;
}
async function key(keyValue, code, vk) {
  const payload = { key: keyValue, code, windowsVirtualKeyCode: vk, nativeVirtualKeyCode: vk };
  const text = keyValue === 'Enter' ? '\r' : keyValue === ' ' ? ' ' : '';
  await cdp('Input.dispatchKeyEvent', { type: 'keyDown', ...payload, ...(text ? { text, unmodifiedText: text } : {}) });
  await cdp('Input.dispatchKeyEvent', { type: 'keyUp', ...payload });
  await pause(300);
}
async function click(selector) {
  const point = await evaluate('(() => { const e=document.querySelector(' + JSON.stringify(selector) + '); if(!e)return null; e.scrollIntoView({block:"center"}); const r=e.getBoundingClientRect(); return {x:r.left+r.width/2,y:r.top+r.height/2,disabled:!!e.disabled}; })()');
  if (!point || point.disabled) throw Error('Missing or disabled click target: ' + selector);
  await cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: point.x, y: point.y });
  await cdp('Input.dispatchMouseEvent', { type: 'mousePressed', x: point.x, y: point.y, button: 'left', clickCount: 1 });
  await cdp('Input.dispatchMouseEvent', { type: 'mouseReleased', x: point.x, y: point.y, button: 'left', clickCount: 1 });
  await pause(400);
}
async function screenshot(name) {
  const shot = await cdp('Page.captureScreenshot', { format: 'png', fromSurface: true, captureBeyondViewport: false });
  writeFileSync(join(out, name + '.png'), Buffer.from(shot.data, 'base64'));
}
try {
  browserProcess = spawn(exe, [
    '--headless=new', '--no-sandbox', '--disable-gpu', '--disable-extensions',
    '--no-first-run', '--no-default-browser-check', '--remote-debugging-port=0',
    '--remote-allow-origins=*', '--user-data-dir=' + profile, 'about:blank'
  ], { windowsHide: true, stdio: 'ignore' });
  const port = Number(await until(() => readFileSync(join(profile, 'DevToolsActivePort'), 'utf8').trim().split(/\r?\n/)[0], 'DevToolsActivePort', 120));
  const targets = await (await fetch('http://127.0.0.1:' + port + '/json/list')).json();
  const page = targets.find(item => item.type === 'page');
  if (!page) throw Error('Browser page target missing');
  ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => {
    ws.addEventListener('open', resolve, { once: true });
    ws.addEventListener('error', reject, { once: true });
  });
  ws.addEventListener('message', event => {
    const message = JSON.parse(String(event.data));
    if (message.id && pending.has(message.id)) {
      const waiter = pending.get(message.id); pending.delete(message.id);
      message.error ? waiter.reject(Error(JSON.stringify(message.error))) : waiter.resolve(message.result || {});
    }
  });
  ws.addEventListener('message', event => {
    const message = JSON.parse(String(event.data));
    if (message.method === 'Runtime.exceptionThrown') runtime.push({ kind: 'exception', message: message.params.exceptionDetails?.text });
    if (message.method === 'Log.entryAdded' && message.params.entry?.level === 'error') {
      const url = message.params.entry.url || '';
      if (!(mode === 'WebAssembly' && url.includes('/_framework/dotnet-browser-tools/hot-reload-settings.json')))
        runtime.push({ kind: 'console-error', message: message.params.entry.text, url });
    }
    if (message.method === 'Network.responseReceived' && message.params.response.status >= 400 &&
        !message.params.response.url.endsWith('/favicon.ico') &&
        !(mode === 'WebAssembly' && message.params.response.url.includes('/_framework/dotnet-browser-tools/hot-reload-settings.json')))
      network.push({ url: message.params.response.url, status: message.params.response.status });
  });
  for (const domain of ['Page', 'Runtime', 'Accessibility', 'Log', 'Network']) await cdp(domain + '.enable');
  await cdp('Emulation.setDeviceMetricsOverride', { width: 1440, height: 1000, deviceScaleFactor: 1, mobile: false });
  await cdp('Page.navigate', { url: base + route });
  await until(() => evaluate('document.readyState === "complete" && document.querySelector("h1")?.textContent.trim() === "CardFloatingAction" && !!document.querySelector("[data-card-floating-action-card=primary]")'), 'CardFloatingAction showcase');
  if (mode === 'InteractiveServer')
    await until(() => evaluate('document.querySelector("#card-floating-action-server-ready")?.dataset.ready === "true"'), 'InteractiveServer circuit');
  await pause(900);

  const primary = '[data-card-floating-action-card="primary"]';
  const wrapper = primary + ' > .card-floating-action[data-card-floating-action="primary"]';
  const pin = wrapper + ' [data-card-floating-action-control="pin"]';
  const baseline = await evaluate('(() => { const c=document.querySelector(' + JSON.stringify(primary) + '), w=document.querySelector(' + JSON.stringify(wrapper) + '), b=document.querySelector(' + JSON.stringify(pin) + '), cs=getComputedStyle(c), ws=getComputedStyle(w), r=c?.getBoundingClientRect(), wr=w?.getBoundingClientRect(); return {cardTag:c?.tagName,cardClass:c?.className,cardRole:c?.getAttribute("role"),cardPosition:cs.position,wrapperTag:w?.tagName,wrapperRole:w?.getAttribute("role"),wrapperTabIndex:w?.getAttribute("tabindex"),wrapperPosition:ws.position,top:ws.top,right:ws.right,left:ws.left,offsetTop:r&&wr?wr.top-r.top:null,offsetEnd:r&&wr? r.right-wr.right:null,offsetStart:r&&wr?wr.left-r.left:null,buttonTag:b?.tagName,buttonName:b?.getAttribute("aria-label"),buttonTabIndex:b?.getAttribute("tabindex"),buttonDisabled:!!b?.disabled,children:[...c?.children||[]].map(x=>x.className||x.tagName)}; })()');
  check('Card is the relative positioning context and static composite group', baseline.cardTag === 'DIV' && String(baseline.cardClass).includes('bui-card') && baseline.cardRole === 'group' && baseline.cardPosition === 'relative', baseline);
  check('Floating wrapper is a direct child, absolute, and exactly 4px from top/logical end', baseline.wrapperTag === 'DIV' && baseline.wrapperPosition === 'absolute' && baseline.offsetTop === 4 && baseline.offsetEnd === 4, baseline);
  check('Wrapper adds no independent ARIA role or keyboard tab stop', baseline.wrapperRole === null && baseline.wrapperTabIndex === null, baseline);
  check('Descendant action remains a named native focusable Button', baseline.buttonTag === 'BUTTON' && baseline.buttonName === 'Pin this card' && baseline.buttonTabIndex !== '-1' && !baseline.buttonDisabled, baseline);
  await screenshot('01-card-floating-action-desktop');

  await click(pin);
  const clicked = await evaluate('(() => ({pressed:document.querySelector(' + JSON.stringify(pin) + ')?.getAttribute("aria-pressed"),status:document.querySelector("[data-card-floating-action-status]")?.textContent.trim()}))()');
  check('Pointer activation reaches the descendant Button and updates state', clicked.pressed === 'true' && clicked.status.includes('Card pinned'), clicked);
  await evaluate('document.querySelector(' + JSON.stringify(pin) + ')?.focus()');
  await key('Tab', 'Tab', 9);
  const focus = await evaluate('({target:document.activeElement?.getAttribute("data-card-floating-action-child"),tag:document.activeElement?.tagName,text:document.activeElement?.innerText?.trim()})');
  check('Sequential Tab proceeds to the next native Card action in DOM order', focus.target === 'open' && focus.tag === 'BUTTON', focus);
  await screenshot('02-card-floating-action-keyboard');

  const disabled = await evaluate('(() => { const b=document.querySelector("[data-card-floating-action-disabled]"); return {tag:b?.tagName,disabled:!!b?.disabled,role:b?.getAttribute("role"),name:b?.getAttribute("aria-label")}; })()');
  check('Disabled semantics remain on the native descendant control', disabled.tag === 'BUTTON' && disabled.disabled && disabled.name === 'Pin unavailable card', disabled);

  const horizontal = await evaluate('(() => { const p=document.querySelector(".card-floating-action-horizontal-preview"), c=p?.closest(".bui-card"), w=c?.querySelector(":scope > .card-floating-action"); const r=c?.getBoundingClientRect(), wr=w?.getBoundingClientRect(); return {orientation:c?.className,hasWrapper:!!w,offsetTop:r&&wr?wr.top-r.top:null,offsetEnd:r&&wr?r.right-wr.right:null}; })()');
  check('Horizontal Card also anchors the floating slot to the Card root', horizontal.hasWrapper && String(horizontal.orientation).includes('horizontal') && horizontal.offsetTop === 4 && horizontal.offsetEnd === 4, horizontal);

  const rtl = await evaluate('(() => { const c=document.querySelector("[data-card-floating-action-card=rtl]"), w=c?.querySelector(":scope > .card-floating-action"), r=c?.getBoundingClientRect(), wr=w?.getBoundingClientRect(), s=w&&getComputedStyle(w); return {direction:c&&getComputedStyle(c).direction,top:s?.top,left:s?.left,offsetTop:r&&wr?wr.top-r.top:null,offsetStart:r&&wr?wr.left-r.left:null,offsetEnd:r&&wr?r.right-wr.right:null}; })()');
  check('Persian RTL mirrors the logical inline-end to physical left without changing DOM order', rtl.direction === 'rtl' && rtl.offsetTop === 4 && rtl.offsetStart === 4, rtl);
  await screenshot('03-card-floating-action-rtl');

  await cdp('Emulation.setDeviceMetricsOverride', { width: 320, height: 900, deviceScaleFactor: 1, mobile: true });
  await pause(400);
  const narrow = await evaluate('(() => { const p=document.querySelector(".card-floating-action-page"), c=document.querySelector(' + JSON.stringify(primary) + '), r=c?.getBoundingClientRect(); return {viewport:innerWidth,documentWidth:document.documentElement.scrollWidth,pageWidth:p?.getBoundingClientRect().width,pageScrollWidth:p?.scrollWidth,cardWidth:r?.width,overflow:p? p.scrollWidth>p.clientWidth:false}; })()');
  check('320px responsive showcase does not overflow its content container', narrow.viewport === 320 && !narrow.overflow && narrow.pageWidth <= 320, narrow);
  await screenshot('04-card-floating-action-320px');

  await cdp('Emulation.setEmulatedMedia', { features: [
    { name: 'forced-colors', value: 'active' },
    { name: 'prefers-reduced-motion', value: 'reduce' }
  ] });
  const preferences = await evaluate('({forcedColors:matchMedia("(forced-colors: active)").matches,reducedMotion:matchMedia("(prefers-reduced-motion: reduce)").matches})');
  check('Browser forced-colors and reduced-motion preferences are observed', preferences.forcedColors && preferences.reducedMotion, preferences);
  await screenshot('05-card-floating-action-forced-colors-emulation');

  await cdp('Emulation.setEmulatedMedia', { media: '', features: [] });
  await cdp('Emulation.setDeviceMetricsOverride', { width: 1440, height: 1000, deviceScaleFactor: 1, mobile: false });
  await cdp('Page.navigate', { url: base + '/components/cards' });
  await until(() => evaluate('document.readyState === "complete" && !!document.querySelector("[data-card-demo=composite]")'), 'existing Cards composite demo');
  await pause(500);
  const siblings = await evaluate('(() => { const c=document.querySelector("[data-card-demo=composite]"), p=c?.querySelector("[data-card-demo-child=pin]"), m=c?.querySelector("[data-card-demo-child=more]"); return {found:!!p,headerAction:!!m,tag:p?.tagName}; })()');
  check('Existing composite Cards example keeps floating action as the sole top-corner action', siblings.found && !siblings.headerAction && siblings.tag === 'BUTTON', siblings);
  await screenshot('06-existing-card-header-floating-action-composition');

  const report = {
    issue: 516, branch: 'v3/issue-516-cardfloatingaction', browser, mode, route,
    base, generatedAt: new Date().toISOString(), checks, failures: checks.filter(item => !item.passed),
    runtimeErrors: runtime, networkFailures: network,
    evidence: [
      '01-card-floating-action-desktop.png',
      '02-card-floating-action-keyboard.png',
      '03-card-floating-action-rtl.png',
      '04-card-floating-action-320px.png',
      '05-card-floating-action-forced-colors-emulation.png',
      '06-existing-card-header-floating-action-composition.png'
    ]
  };
  writeFileSync(join(out, browser + '-' + mode + '.json'), JSON.stringify(report, null, 2));
  console.log(JSON.stringify({ browser, mode, passed: checks.filter(item=>item.passed).length, failed: report.failures.length, failures: report.failures, runtimeErrors: runtime, networkFailures: network, report: join(out, browser + '-' + mode + '.json') }, null, 2));
  if (report.failures.length || runtime.length || network.length) process.exitCode = 1;
} finally {
  if (ws) ws.close();
  if (browserProcess) { try { execFileSync('taskkill.exe', ['/PID', String(browserProcess.pid), '/T', '/F'], { stdio: 'ignore' }); } catch {} }
  try { rmSync(profile, { recursive: true, force: true, maxRetries: 20, retryDelay: 250 }); } catch {}
}
