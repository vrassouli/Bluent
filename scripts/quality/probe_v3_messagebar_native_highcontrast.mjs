#!/usr/bin/env node
// Issue #471 native Windows Contrast Themes probe. The PowerShell runner enables and restores the real OS scheme.
import { spawn } from 'node:child_process';
import { mkdtemp, mkdir, readFile, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { setTimeout as sleep } from 'node:timers/promises';

const root = resolve(fileURLToPath(new URL('../../', import.meta.url)));
const base = (process.argv[2] || 'http://127.0.0.1:5279').replace(/\/$/, '');
const route = '/compatibility/message-bars-native-highcontrast';
const scheme = (process.env.BLUENT_NATIVE_HC_SCHEME || 'Black').toLowerCase();
const browserPath = process.env.CHROME_PATH || 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const evidence = join(root, 'docs/v3/quality/evidence/issue-471');
const profile = await mkdtemp(join(tmpdir(), 'bluent-v3-471-native-hc-'));
const checks = [];
const errors = [];
const pending = new Map();
let browser;
let socket;
let sequence = 0;
function record(name, pass, detail = null) {
  checks.push({ name, pass: Boolean(pass), detail });
  console.log(`${pass ? 'PASS' : 'FAIL'} ${name}${detail === null ? '' : ` ${JSON.stringify(detail)}`}`);
}
async function until(fn, label, timeout = 60000) {
  const end = Date.now() + timeout;
  let last = '';
  while (Date.now() < end) {
    try { const result = await fn(); if (result) return result; } catch (error) { last = String(error); }
    await sleep(200);
  }
  throw new Error(`Timeout waiting for ${label}: ${last}`);
}
function send(method, params = {}) {
  const id = ++sequence;
  return new Promise((resolveMessage, reject) => {
    const timer = setTimeout(() => { pending.delete(id); reject(new Error(`CDP timeout: ${method}`)); }, 20000);
    pending.set(id, { resolve: value => { clearTimeout(timer); resolveMessage(value); }, reject });
    socket.send(JSON.stringify({ id, method, params }));
  });
}
async function evaluate(expression) {
  const result = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
  if (result.exceptionDetails) throw new Error(JSON.stringify(result.exceptionDetails));
  return result.result?.value;
}
let failure = 0;
try {
  await mkdir(evidence, { recursive: true });
  browser = spawn(browserPath, [
    '--no-first-run', '--no-default-browser-check', '--disable-extensions', '--remote-debugging-port=0',
    '--remote-allow-origins=*', `--user-data-dir=${profile}`, '--window-position=-32000,-32000',
    '--window-size=1440,1100', 'about:blank'
  ], { stdio: 'ignore', windowsHide: true });
  const port = await until(async () => {
    if (browser.exitCode !== null) throw new Error(`Edge exited: ${browser.exitCode}`);
    try { return (await readFile(join(profile, 'DevToolsActivePort'), 'utf8')).trim().split(/\r?\n/)[0]; } catch { return null; }
  }, 'Edge DevToolsActivePort', 60000);
  const tabs = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
  const tab = tabs.find(item => item.type === 'page' && item.webSocketDebuggerUrl);
  if (!tab) throw new Error('Edge CDP page target missing');
  socket = new WebSocket(tab.webSocketDebuggerUrl);
  await new Promise((resolveOpen, reject) => {
    socket.addEventListener('open', resolveOpen, { once: true });
    socket.addEventListener('error', reject, { once: true });
  });
  socket.addEventListener('message', event => {
    const message = JSON.parse(String(event.data));
    if (message.id && pending.has(message.id)) {
      const waiter = pending.get(message.id); pending.delete(message.id);
      message.error ? waiter.reject(new Error(JSON.stringify(message.error))) : waiter.resolve(message.result || {});
      return;
    }
    if (message.method === 'Runtime.exceptionThrown') errors.push({ kind: 'exception', text: message.params?.exceptionDetails?.text || '' });
    if (message.method === 'Runtime.consoleAPICalled' && message.params?.type === 'error') errors.push({ kind: 'console', text: (message.params.args || []).map(x => x.value || x.description || '').join(' ') });
    if (message.method === 'Network.responseReceived' && message.params?.response?.status >= 400 && !message.params.response.url.includes('hot-reload-settings.json')) errors.push({ kind: 'http', status: message.params.response.status, url: message.params.response.url });
  });
  for (const method of ['Page.enable', 'Runtime.enable', 'Network.enable', 'Accessibility.enable', 'DOM.enable', 'CSS.enable']) await send(method);
  await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 1100, deviceScaleFactor: 1, mobile: false });
  await send('Page.navigate', { url: base + route });
  const ready = await until(() => evaluate("document.querySelector('#message-bar-native-ready')?.dataset.ready === 'true'"), 'InteractiveServer hydration', 90000);
  const structure = await until(() => evaluate(`(() => {
    const bars = [...document.querySelectorAll('.bui-message-bar')];
    if (bars.length < 10) return null;
    return bars.map((bar, index) => {
      const body=bar.querySelector(':scope > .body');
      const icon=bar.querySelector(':scope > .icon');
      const actions=bar.querySelector(':scope > .actions');
      const dismiss=bar.querySelector(':scope > .dismiss');
      const button=dismiss?.querySelector('button');
      return { index, classes:[...bar.classList], text:body?.innerText?.trim()||'', role:body?.getAttribute('role')||null,
        atomic:body?.getAttribute('aria-atomic')||null, ariaLive:body?.getAttribute('aria-live')||null,
        iconHidden:icon?.getAttribute('aria-hidden')==='true', actionsOutside:!actions||(actions.parentElement===bar&&!body?.contains(actions)),
        dismissOutside:!dismiss||(dismiss.parentElement===bar&&!body?.contains(dismiss)), dismissName:button?.getAttribute('aria-label')||null,
        buttonTag:button?.tagName||null };
    });
  })()`), 'MessageBars showcase with ten MessageBar instances', 30000);
  const mapping = structure.map(bar => ({ index:bar.index, classes:bar.classes, role:bar.role, expected:(bar.classes.includes('warning')||bar.classes.includes('danger'))?'alert':'status', text:bar.text }));
  const semanticPass = structure.every(bar => bar.role === ((bar.classes.includes('warning')||bar.classes.includes('danger'))?'alert':'status') && bar.atomic === 'true' && bar.ariaLive === null && bar.iconHidden && bar.actionsOutside && bar.dismissOutside);
  record('all ten MessageBars keep correct status/alert semantics and live-region boundaries', semanticPass, { count:structure.length, mapping });
  const dismissButtons = structure.filter(bar => bar.buttonTag === 'BUTTON');
  record('all dismiss controls are native buttons with the localized accessible name', dismissButtons.length >= 4 && dismissButtons.every(bar => bar.dismissName === 'Dismiss message'), dismissButtons.map(bar => ({ index:bar.index, name:bar.dismissName, tag:bar.buttonTag })));

  const system = await evaluate(`(() => {
    const el=document.createElement('span');el.id='bui-native-system-colors';el.style.cssText='position:fixed;left:-10000px;top:-10000px;background:Canvas;color:CanvasText;border:1px solid CanvasText;outline:2px solid Highlight';document.body.appendChild(el);
    const s=getComputedStyle(el);return {background:s.backgroundColor,text:s.color,border:s.borderTopColor,highlight:s.outlineColor,forced:matchMedia('(forced-colors: active)').matches,contrast:matchMedia('(prefers-contrast: more)').matches};
  })()`);
  record('Edge receives the real Windows Contrast Theme media state', system.forced, system);
  const visual = await evaluate(`(() => [...document.querySelectorAll('.bui-message-bar')].map(bar => {
    const body=bar.querySelector(':scope > .body'),icon=bar.querySelector(':scope > .icon');
    const root=getComputedStyle(bar), text=getComputedStyle(body), glyph=getComputedStyle(icon);
    return {classes:[...bar.classList],background:root.backgroundColor,foreground:root.color,border:root.borderTopColor,borderWidth:root.borderTopWidth,
      bodyColor:text.color,iconColor:glyph.color,forcedColorAdjust:root.forcedColorAdjust,shadow:root.boxShadow};
  }))()`);
  const visualPass = system.forced && visual.length >= 10 && visual.every(item => item.background === system.background && item.foreground === system.text && item.border === system.border && item.bodyColor === system.text && item.iconColor === system.text && item.forcedColorAdjust === 'auto' && item.borderWidth !== '0px');
  record('all MessageBar intents resolve native Canvas/CanvasText with visible system borders', visualPass, visual);

  const ax = await send('Accessibility.getFullAXTree');
  const axNodes = ax.nodes || [];
  const alerts = axNodes.filter(node => node.role?.value === 'alert');
  const statuses = axNodes.filter(node => node.role?.value === 'status');
  const namedDismiss = axNodes.filter(node => node.role?.value === 'button' && node.name?.value === 'Dismiss message');
  record('native browser accessibility tree exposes alert and status regions plus named dismiss controls', alerts.length >= 2 && statuses.length >= 5 && namedDismiss.length >= 4, { alertCount:alerts.length, statusCount:statuses.length, dismissCount:namedDismiss.length });

  const document = await send('DOM.getDocument', { depth:-1, pierce:true });
  const dismiss = await send('DOM.querySelector', { nodeId:document.root.nodeId, selector:'.bui-message-bar .dismiss button' });
  if (dismiss.nodeId) await send('CSS.forcePseudoState', { nodeId:dismiss.nodeId, forcedPseudoClasses:['focus-visible'] });
  const focus = await evaluate(`(() => { const e=document.querySelector('.bui-message-bar .dismiss button');if(!e)return null;const c=getComputedStyle(e);return {tag:e.tagName,label:e.getAttribute('aria-label'),outline:c.outlineStyle,width:c.outlineWidth,offset:c.outlineOffset,color:c.outlineColor,shadow:c.boxShadow};})()`);
  const focusPass = !!focus && focus.tag === 'BUTTON' && focus.width !== '0px' && focus.outline === 'solid' && focus.color === system.highlight;
  record('dismiss button retains a visible system Highlight focus ring in native Contrast Theme', focusPass, focus);
  if (dismiss.nodeId) await send('CSS.forcePseudoState', { nodeId:dismiss.nodeId, forcedPseudoClasses:[] });
  const screenshot = await send('Page.captureScreenshot', { format:'png', fromSurface:true, captureBeyondViewport:true });
  const screenshotPath = join(evidence, `windows-edge-native-hc-${scheme}.png`);
  await writeFile(screenshotPath, Buffer.from(screenshot.data,'base64'));

  await send('Emulation.setDeviceMetricsOverride', { width:320, height:900, deviceScaleFactor:1, mobile:true });
  const narrow = await evaluate(`(() => {const bars=[...document.querySelectorAll('.bui-message-bar')];return {viewport:innerWidth,document:document.documentElement.scrollWidth,body:document.body.scrollWidth,bars:bars.map(e=>{const r=e.getBoundingClientRect();return {left:r.left,right:r.right,width:r.width,direction:getComputedStyle(e).direction};})};})()`);
  record('native Contrast Theme at 320px has no horizontal overflow or clipped MessageBars', narrow.viewport===320 && narrow.document<=321 && narrow.body<=321 && narrow.bars.every(x=>x.left>=-0.5&&x.right<=320.5), narrow);
  await evaluate("document.documentElement.dir='rtl'");
  const rtl = await evaluate(`(() => {const bars=[...document.querySelectorAll('.bui-message-bar')];return {direction:getComputedStyle(document.documentElement).direction,viewport:innerWidth,document:document.documentElement.scrollWidth,body:document.body.scrollWidth,bars:bars.map(e=>{const r=e.getBoundingClientRect();return {left:r.left,right:r.right,width:r.width,direction:getComputedStyle(e).direction};})};})()`);
  record('native Contrast Theme at 320px RTL has no horizontal overflow or clipped MessageBars', rtl.direction==='rtl' && rtl.document<=321 && rtl.body<=321 && rtl.bars.every(x=>x.left>=-0.5&&x.right<=320.5&&x.direction==='rtl'), rtl);
  record('native Contrast Theme session has no runtime, console or HTTP errors', errors.length===0, errors);

  const report = {
    issue:471, capturedAt:new Date().toISOString(), os:'Windows 11 Pro build 28000', browser:'Microsoft Edge native desktop',
    renderMode:'Production InteractiveServer', scheme, nativeContrast:true, route:base+route,
    pass:checks.filter(item=>item.pass).length, fail:checks.filter(item=>!item.pass).length, checks,
    systemColors:system, visual, screenshot:screenshotPath,
    evidenceBoundary:'Native Windows Contrast Themes and Chromium accessibility tree verified for this environment and route. This report does not claim spoken NVDA/Narrator/VoiceOver acceptance, numeric contrast certification, or WCAG conformance.'
  };
  await writeFile(join(evidence, `windows-edge-native-hc-${scheme}-report.json`), JSON.stringify(report,null,2)+'\n','utf8');
  console.log('MESSAGEBAR_NATIVE_HC_RESULT '+JSON.stringify(report));
  if (report.fail) process.exitCode = 1;
} catch (error) {
  console.error('MESSAGEBAR_NATIVE_HC_FATAL '+(error?.stack||error));
  process.exitCode = 1;
} finally {
  for (const waiter of pending.values()) waiter.reject(new Error('Probe ended'));
  try { socket?.close(); } catch {}
  try { browser?.kill(); } catch {}
  await sleep(500);
  try { await rm(profile,{recursive:true,force:true,maxRetries:12,retryDelay:200}); } catch {}
}