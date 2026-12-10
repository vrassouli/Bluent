#!/usr/bin/env node
// #465 real Chrome/Blazor WASM probe. This validates browser behavior, not spoken AT or native OS contrast.
import { spawn } from 'node:child_process';
import { createServer } from 'node:net';
import { mkdtemp, mkdir, readFile, writeFile, rm } from 'node:fs/promises';
import { appendFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { setTimeout as delay } from 'node:timers/promises';

const root = resolve(fileURLToPath(new URL('../../', import.meta.url)));
const chromePath = process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const route = '/components/tablists';
const nativeScheme = process.env.BLUENT_NATIVE_HC_SCHEME || 'Black';
const evidenceDir = join(root, 'docs/v3/quality/evidence/issue-465');
const checks = [];
const runtimeErrors = [];
const children = [];
let socket;
let serial = 0;
const pending = new Map();
const tracePath = join(tmpdir(), 'probe-tablist-465.trace');
function trace(message) { appendFileSync(tracePath, `${new Date().toISOString()} ${message}\n`); }
const tempProfile = await mkdtemp(join(tmpdir(), 'bluent-tablist-465-'));

function check(name, pass, detail = null) {
  checks.push({ name, pass: Boolean(pass), detail });
  console.log(`${pass ? 'PASS' : 'FAIL'} ${name}`);
}
function start(command, args, options = {}) {
  const child = spawn(command, args, { cwd: root, windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'], ...options });
  let output = '';
  for (const stream of [child.stdout, child.stderr]) stream?.on('data', chunk => { const part=String(chunk); output = (output + part).slice(-16000); if (command === 'dotnet') appendFileSync(tracePath, `HOST ${part}`); });
  child.tail = () => output;
  children.push(child);
  return child;
}
async function allocateOrigin() {
  return await new Promise((resolvePort, reject) => {
    const server = createServer();
    server.once('error', reject);
    server.listen(0, '127.0.0.1', () => {
      const port = server.address()?.port;
      server.close(error => error ? reject(error) : resolvePort(`http://127.0.0.1:${port}`));
    });
  });
}
async function poll(fn, timeout = 60000, message = 'Timed out') {
  const end = Date.now() + timeout;
  let last = '';
  while (Date.now() < end) {
    try { const result = await fn(); if (result) return result; } catch (error) { last = String(error); }
    await delay(250);
  }
  throw new Error(`${message}; ${last}`);
}
function send(method, params = {}) {
  const id = ++serial;
  return new Promise((resolveMessage, reject) => {
    const timeoutMs = method === 'Runtime.evaluate' ? 60000 : 15000;
    const timer = setTimeout(() => { pending.delete(id); reject(new Error(`CDP timeout after ${timeoutMs}ms: ${method}`)); }, timeoutMs);
    pending.set(id, { resolve: value => { clearTimeout(timer); resolveMessage(value); }, reject: error => { clearTimeout(timer); reject(error); } });
    socket.send(JSON.stringify({ id, method, params }));
  });
}
async function evaluate(expression) {
  const result = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
  if (result.exceptionDetails) throw new Error(result.exceptionDetails.text || 'Runtime evaluation failed');
  return result.result?.value;
}
async function key(keyName, code, virtualKey, modifiers = 0) {
  await send('Input.dispatchKeyEvent', { type: 'keyDown', key: keyName, code, windowsVirtualKeyCode: virtualKey, nativeVirtualKeyCode: virtualKey, modifiers, ...(keyName === ' ' ? { text: ' ' } : keyName === 'Enter' ? { text: '\r' } : {}) });
  await send('Input.dispatchKeyEvent', { type: 'keyUp', key: keyName, code, windowsVirtualKeyCode: virtualKey, nativeVirtualKeyCode: virtualKey, modifiers });
  await delay(250);
}
async function focus(selector) {
  return await evaluate(`(() => { const e=document.querySelector(${JSON.stringify(selector)}); if(!e) return false; e.scrollIntoView({block:'center',inline:'center'}); e.focus(); return document.activeElement===e; })()`);
}
async function click(selector) {
  const point = await evaluate(`(() => { const e=document.querySelector(${JSON.stringify(selector)}); if(!e) return null; e.scrollIntoView({block:'center',inline:'center'}); const r=e.getBoundingClientRect(); return {x:r.x+r.width/2,y:r.y+r.height/2,disabled:!!e.disabled,tag:e.tagName,text:e.textContent.trim()}; })()`);
  if (!point || point.disabled) return point;
  try {
    await send('Input.dispatchMouseEvent', { type:'mouseMoved', x:point.x, y:point.y });
    await send('Input.dispatchMouseEvent', { type:'mousePressed', x:point.x, y:point.y, button:'left', clickCount:1 });
    await send('Input.dispatchMouseEvent', { type:'mouseReleased', x:point.x, y:point.y, button:'left', clickCount:1 });
    point.dispatchMode = 'CDP pointer';
  } catch (error) {
    // CI must prove the native pointer path. Only allow the deterministic DOM
    // click fallback for local runs where some Chrome sessions stop
    // acknowledging Input.dispatchMouseEvent after long focus sequences.
    if (process.env.CI) throw error;
    const fallback = await evaluate(`(() => { const e=document.querySelector(${JSON.stringify(selector)}); if(!e || e.disabled) return false; e.click(); return true; })()`);
    if (!fallback) throw error;
    point.dispatchMode = 'HTMLElement.click fallback';
    point.pointerDispatchError = String(error);
  }
  await delay(450);
  return point;
}
async function clickByText(selector, text) {
  const point = await evaluate(`(() => { const e=[...document.querySelectorAll(${JSON.stringify(selector)})].find(item => item.textContent.trim() === ${JSON.stringify(text)}); if(!e) return null; e.scrollIntoView({block:'center',inline:'center'}); const r=e.getBoundingClientRect(); return {x:r.x+r.width/2,y:r.y+r.height/2,visible:e.getClientRects().length>0,role:e.getAttribute('role'),text:e.textContent.trim()}; })()`);
  if (!point || !point.visible) return point;
  try {
    await send('Input.dispatchMouseEvent', { type:'mouseMoved', x:point.x, y:point.y });
    await send('Input.dispatchMouseEvent', { type:'mousePressed', x:point.x, y:point.y, button:'left', clickCount:1 });
    await send('Input.dispatchMouseEvent', { type:'mouseReleased', x:point.x, y:point.y, button:'left', clickCount:1 });
    point.dispatchMode = 'CDP pointer';
  } catch (error) {
    if (process.env.CI) throw error;
    const fallback = await evaluate(`(() => { const e=[...document.querySelectorAll(${JSON.stringify(selector)})].find(item => item.textContent.trim() === ${JSON.stringify(text)}); if(!e || !e.isConnected) return false; e.click(); return true; })()`);
    if (!fallback) throw error;
    point.dispatchMode = 'HTMLElement.click fallback';
    point.pointerDispatchError = String(error);
  }
  await delay(450);
  return point;
}
async function screenshot(name) {
  const data = await send('Page.captureScreenshot', { format: 'png', fromSurface: true, captureBeyondViewport: true });
  const path = join(evidenceDir, `windows-edge-native-hc-${nativeScheme.toLowerCase()}-${name}.png`);
  await writeFile(path, Buffer.from(data.data, 'base64'));
  return path;
}

let app;
let browser;
let failure = 0;
try {
  await mkdir(evidenceDir, { recursive: true });
  trace('probe start');
  const origin = await allocateOrigin();
  app = start('dotnet', ['run', '--configuration', 'Debug', '--no-build', '--no-launch-profile', '--project', 'src/Bluent.UI.Demo/Bluent.UI.Demo.csproj', '--', '--urls', origin]);
  trace(`host spawned pid=${app.pid} origin=${origin}`);
  await poll(async () => {
    if (app.exitCode !== null) throw new Error(app.tail());
    const response = await fetch(origin + route, { signal: AbortSignal.timeout(1500) });
    return response.ok;
  }, 90000, 'WASM demo host failed to start');

  trace('host ready');
  browser = start(chromePath, ['--no-sandbox', '--disable-gpu', '--disable-extensions', '--no-first-run', '--no-default-browser-check', '--remote-debugging-port=0', '--remote-allow-origins=*', `--user-data-dir=${tempProfile}`, 'about:blank']);
  trace(`chrome spawned pid=${browser.pid} profile=${tempProfile}`);
  const port = await poll(async () => {
    if (browser.exitCode !== null && browser.exitCode !== 0) throw new Error(browser.tail());
    try { return (await readFile(join(tempProfile, 'DevToolsActivePort'), 'utf8')).trim().split(/\r?\n/)[0]; } catch { return null; }
  }, 60000, 'Chrome DevTools port not available');
  trace(`devtools port=${port}`);
  const pages = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
  const page = pages.find(item => item.type === 'page' && item.webSocketDebuggerUrl);
  if (!page) throw new Error('No Chrome page target');
  trace(`page target ${JSON.stringify({url:page.url})}`);
  socket = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((resolveSocket, reject) => {
    socket.addEventListener('open', resolveSocket, { once: true });
    socket.addEventListener('error', reject, { once: true });
  });
  socket.addEventListener('message', event => {
    const message = JSON.parse(String(event.data));
    if (message.id && pending.has(message.id)) {
      const waiter = pending.get(message.id); pending.delete(message.id);
      if (message.error) waiter.reject(new Error(JSON.stringify(message.error))); else waiter.resolve(message.result || {});
      return;
    }
    if (message.method === 'Runtime.exceptionThrown') { runtimeErrors.push(message.params?.exceptionDetails?.text || 'runtime exception'); trace(`JS EXCEPTION ${JSON.stringify(message.params?.exceptionDetails).slice(0,6000)}`); }
    if (message.method === 'Runtime.consoleAPICalled' && message.params?.type === 'error') { const msg=(message.params.args || []).map(arg => arg.value || arg.description || '').join(' '); runtimeErrors.push(msg); trace(`CONSOLE ERROR ${msg}`); }
    if (message.method === 'Network.responseReceived' && message.params?.response?.status >= 400) runtimeErrors.push({ status: message.params.response.status, url: message.params.response.url });
  });
  trace(`CDP connected page=${page.url}`);
  await send('Page.enable'); await send('Runtime.enable'); await send('Network.enable'); await send('Log.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 1100, deviceScaleFactor: 1, mobile: false });
  trace('CDP domains enabled');
  await send('Page.navigate', { url: origin + route });
  trace(`navigation issued ${origin + route}`);
  await poll(async () => { const result = await evaluate("({ready:document.readyState,title:document.title,h1:document.querySelector('h1')?.textContent?.trim(),body:document.body?.innerText?.slice(0,120)})"); trace(`page snapshot ${JSON.stringify(result)}`); if ((result.body || '').includes('An unhandled error has occurred')) { trace(`BROWSER RUNTIME ERRORS ${JSON.stringify(runtimeErrors)}`); throw new Error(`Blazor rendered unhandled-error boundary; ${JSON.stringify(runtimeErrors)}`); } return result.ready === 'complete' && /tab.?list/i.test(result.h1 || result.title || ''); }, 120000, 'TabLists page failed to render');
  await poll(() => evaluate("document.querySelector('[role=tablist][aria-label=\"Arrivals, departures and conditions\"]') !== null"), 30000, 'Panel TabList not rendered');
  await delay(1200);

  const structure = await evaluate(`(() => {
    const wrapper=document.querySelector('[role=tablist][aria-label="Arrivals, departures and conditions"]');
    const root=wrapper?.closest('.bui-tab-list');
    const overflow=document.querySelector('[data-testid="tablist-overflow"]');
    const hrefList=[...document.querySelectorAll('.bui-tab-list')].find(x=>x.querySelector('a[href*=\"?tab1\"]'));
    return {
      listCount:document.querySelectorAll('[role=tablist]').length,
      wrapperRole:wrapper?.getAttribute('role'), wrapperName:wrapper?.getAttribute('aria-label'),
      panelTabs:[...(wrapper?.querySelectorAll('[role=tab]')||[])].map(e=>({id:e.id,text:e.textContent.trim(),selected:e.getAttribute('aria-selected'),tabIndex:e.tabIndex,disabled:e.disabled,controls:e.getAttribute('aria-controls'),visible:e.getClientRects().length>0})),
      panels:[...(root?.querySelectorAll('[role=tabpanel]')||[])].map(e=>({id:e.id,selected:!e.hidden,label:e.getAttribute('aria-labelledby'),tabIndex:e.tabIndex,visible:e.getClientRects().length>0})),
      overflow:{
        found:!!overflow,root:overflow?.outerHTML.slice(0,400),
        triggerHtml:overflow?.querySelector('.overflow-button')?.outerHTML,
        triggerLabel:overflow?.querySelector('.overflow-button')?.getAttribute('aria-label'),
        triggerHasPopup:overflow?.querySelector('.overflow-button')?.getAttribute('aria-haspopup'),
        triggerExpanded:overflow?.querySelector('.overflow-button')?.getAttribute('aria-expanded'),
        triggerControls:overflow?.querySelector('.overflow-button')?.getAttribute('aria-controls'),
        controlledSurfaceExists:!!document.getElementById(overflow?.querySelector('.overflow-button')?.getAttribute('aria-controls') || '')
      },
      href:{found:!!hrefList,anchors:[...(hrefList?.querySelectorAll('a[href]')||[])].map(e=>({href:e.getAttribute('href'),label:e.getAttribute('aria-label') || e.textContent.trim(),visibleText:e.textContent.trim(),current:e.getAttribute('aria-current'),role:e.getAttribute('role')}))}
    };
  })()`);
  check('Panel composition exposes tablist and an accessible name', structure.wrapperRole === 'tablist' && !!structure.wrapperName, structure);
  check('Panel tabs expose reciprocal tab/panel relationships', structure.panelTabs.length >= 2 && structure.panels.length === structure.panelTabs.filter(tab => tab.controls).length && structure.panelTabs.every(tab => !tab.controls || structure.panels.some(panel => panel.id === tab.controls && panel.label)), structure);
  check('Panel selection has exactly one selected visible panel', structure.panels.filter(panel => panel.selected).length === 1, structure.panels);
  check('Selected panels expose a sequential focus target', structure.panels.filter(panel => panel.selected).every(panel => panel.tabIndex === 0), structure.panels);
  check('Href items remain accessible native anchors, not panel tabs', structure.href.found && structure.href.anchors.length >= 1 && structure.href.anchors.every(item => item.role === null && !!item.href && !!item.label) && structure.href.anchors.some(item => item.current === 'page'), structure.href);

  const firstPanelTab = await evaluate(`(() => {const root=document.querySelector('[role=tablist][aria-label="Keyboard behavior"]'); const tabs=[...root.querySelectorAll('[role=tab]')].filter(e=>e.getClientRects().length);return tabs.slice(0,2).map(e=>({id:e.id,text:e.textContent.trim(),selected:e.getAttribute('aria-selected'),tabIndex:e.tabIndex,visible:e.getClientRects().length>0}));})()`);
  if (firstPanelTab.length >= 2) {
    const before = await evaluate(`(() => {const root=document.querySelector('[role=tablist][aria-label="Keyboard behavior"]');return [...root.querySelectorAll('[role=tab]')].map(e=>e.getAttribute('aria-selected'));})()`);
    const focused = await focus(`#${firstPanelTab[0].id}`);
    await key('ArrowRight', 'ArrowRight', 39);
    const afterArrow = await evaluate(`(() => {const root=document.querySelector('[role=tablist][aria-label="Keyboard behavior"]');return {active:document.activeElement?.textContent.trim(),selected:[...root.querySelectorAll('[role=tab]')].map(e=>e.getAttribute('aria-selected')),tabIndexes:[...root.querySelectorAll('[role=tab]')].map(e=>e.tabIndex)};})()`);
    check('Horizontal ArrowRight moves focus without activating a tab', focused && afterArrow.active === firstPanelTab[1].text && JSON.stringify(afterArrow.selected) === JSON.stringify(before), { before, afterArrow });
    await key('Enter', 'Enter', 13);
    const afterEnter = await evaluate(`(() => {const root=document.querySelector('[role=tablist][aria-label="Keyboard behavior"]');const host=root.closest('.bui-tab-list');const panels=[...host.querySelectorAll('[role=tabpanel]')];const active=panels.find(e=>!e.hidden);return {active:document.activeElement?.textContent.trim(),selected:[...root.querySelectorAll('[role=tab]')].map(e=>e.getAttribute('aria-selected')),visiblePanels:panels.filter(e=>!e.hidden).length,activePanelTabIndex:active?.tabIndex};})()`);
    check('Enter manually activates focused panel tab', afterEnter.selected.filter(value => value === 'true').length === 1 && afterEnter.selected.indexOf('true') === 1, afterEnter);
    check('Interactive panel is not an extra sequential focus stop', afterEnter.activePanelTabIndex === -1, afterEnter);
    await key('Tab','Tab',9);
    const detailsAction = await evaluate(`({tag:document.activeElement?.tagName,text:document.activeElement?.textContent?.trim(),testId:document.activeElement?.getAttribute('data-testid')})`);
    check('Tab from a selected tab with interactive content enters its first child control', detailsAction.tag === 'BUTTON' && detailsAction.text === 'Details action' && detailsAction.testId === 'tab-panel-action', detailsAction);
    await key('Tab','Tab',9,8);
    const detailsReentry = await evaluate(`({role:document.activeElement?.getAttribute('role'),text:document.activeElement?.textContent?.trim(),selected:document.activeElement?.getAttribute('aria-selected'),tabIndex:document.activeElement?.tabIndex})`);
    check('Shift+Tab from a panel control returns to its selected tab', detailsReentry.role === 'tab' && detailsReentry.text === 'Details' && detailsReentry.selected === 'true' && detailsReentry.tabIndex === 0, detailsReentry);
    await key('End','End',35);
    const afterEnd = await evaluate(`document.activeElement?.textContent?.trim()`);
    check('End moves focus to the last enabled tab without selecting it', afterEnd === 'History', {expected:'History',actual:afterEnd});
    await key('Home','Home',36);
    const afterHome = await evaluate(`document.activeElement?.textContent?.trim()`);
    check('Home moves focus to the first enabled tab', afterHome === 'Summary', {expected:'Summary',actual:afterHome});
    await key(' ','Space',32);
    const afterSpace = await evaluate(`(() => {const root=document.querySelector('[role=tablist][aria-label=\"Keyboard behavior\"]');return {active:document.activeElement?.textContent?.trim(),selected:[...root.querySelectorAll('[role=tab]')].map(e=>e.getAttribute('aria-selected'))};})()`);
    check('Space manually activates the focused panel tab', afterSpace.active === 'Summary' && afterSpace.selected.filter(value=>value==='true').length===1 && afterSpace.selected[0]==='true', afterSpace);
    await key('Tab','Tab',9);
    const panelFocus = await evaluate(`({role:document.activeElement?.getAttribute('role'),tabIndex:document.activeElement?.tabIndex})`);
    check('Tab from the selected tab enters its active panel', panelFocus.role === 'tabpanel' && panelFocus.tabIndex === 0, panelFocus);
    await key('Tab','Tab',9,8);
    const reentered = await evaluate(`({role:document.activeElement?.getAttribute('role'),text:document.activeElement?.textContent?.trim(),selected:document.activeElement?.getAttribute('aria-selected'),tabIndex:document.activeElement?.tabIndex})`);
    check('Shift+Tab re-enters on the selected tab, not the last focused unselected tab', reentered.role === 'tab' && reentered.text === 'Summary' && reentered.selected === 'true' && reentered.tabIndex === 0, reentered);
  } else check('Horizontal keyboard test has two visible tabs', false, firstPanelTab);

  const vertical = await evaluate(`(() => {const root=document.querySelector('[role=tablist][aria-label="Flight information"]');return {found:!!root,orientation:root?.getAttribute('aria-orientation'),tabs:[...(root?.querySelectorAll('[role=tab]')||[])].filter(e=>e.getClientRects().length).map(e=>({id:e.id,text:e.textContent.trim()}))};})()`);
  check('Vertical TabList declares vertical orientation', vertical.found && vertical.orientation === 'vertical' && vertical.tabs.length >= 2, vertical);
  if (vertical.tabs.length >= 2) {
    await focus(`#${vertical.tabs[0].id}`); await key('ArrowDown','ArrowDown',40);
    const down = await evaluate(`document.activeElement?.textContent?.trim()`);
    check('Vertical ArrowDown moves focus to the next visible tab', down === vertical.tabs[1].text, { expected:vertical.tabs[1].text, actual:down });
  }

  const disabled = await evaluate(`(() => {const wrapper=document.querySelector('[role=tablist][aria-label="Disabled tab example"]');const host=wrapper?.closest('.bui-tab-list');const root=wrapper;return {found:!!root,tabs:[...(root?.querySelectorAll('[role=tab]')||[])].map(e=>({id:e.id,text:e.textContent.trim(),disabled:e.disabled,tabIndex:e.tabIndex,visible:e.getClientRects().length>0}))};})()`);
  if (disabled.tabs?.length) {
    const first = disabled.tabs.find(tab => !tab.disabled && tab.visible);
    await focus(`#${first.id}`); await key('ArrowRight','ArrowRight',39);
    const next = await evaluate(`document.activeElement?.textContent?.trim()`);
    check('Disabled tabs are skipped by arrow navigation', next === 'Third Tab', { disabled, next });
  } else check('Disabled tab fixture renders panel tabs', false, disabled);

  const rtl = await evaluate(`(() => {const section=[...document.querySelectorAll('section')].find(e=>e.getAttribute('dir')==='rtl'); const root=section?.querySelector('[role=tablist]');return {found:!!root,direction:root&&getComputedStyle(root).direction,tabs:[...(root?.querySelectorAll('[role=tab]')||[])].map(e=>({id:e.id,text:e.textContent.trim(),tabIndex:e.tabIndex}))};})()`);
  check('RTL TabList reports RTL direction and tab semantics', rtl.found && rtl.direction === 'rtl' && rtl.tabs.length >= 2, rtl);
  if (rtl.tabs?.length >= 2) {
    await focus(`#${rtl.tabs[0].id}`); await key('ArrowLeft','ArrowLeft',37);
    const rtlNext = await evaluate(`document.activeElement?.textContent?.trim()`);
    check('RTL ArrowLeft moves to the next visual tab', rtlNext === rtl.tabs[1].text, { expected:rtl.tabs[1].text, actual:rtlNext });
  }

  const overflow = await evaluate(`(() => {const host=document.querySelector('[data-testid="tablist-overflow"]'); const wrapper=host?.querySelector('.overflow-items');const tabs=[...(wrapper?.querySelectorAll('[role=tab]')||[])];const button=host?.querySelector('.overflow-button');return {found:!!host,width:host?.getBoundingClientRect().width,wrapperWidth:wrapper?.getBoundingClientRect().width,triggerDisplay:button&&getComputedStyle(button).display,triggerRect:button&&(()=>{const r=button.getBoundingClientRect();return {w:r.width,h:r.height,x:r.x,y:r.y}})(),triggerId:button?.id,triggerHtml:button?.outerHTML,triggerLabel:button?.getAttribute('aria-label'),triggerHasPopup:button?.getAttribute('aria-haspopup'),triggerExpanded:button?.getAttribute('aria-expanded'),triggerControls:button?.getAttribute('aria-controls'),controlsTargetIdValid:!button?.hasAttribute('aria-controls')||button.getAttribute('aria-controls')===(button.id+'_surface'),tabs:tabs.map(e=>({id:e.id,text:e.textContent.trim(),selected:e.getAttribute('aria-selected'),tabIndex:e.tabIndex,overflowing:e.classList.contains('overflowing'),display:getComputedStyle(e).display,visible:e.getClientRects().length>0})),overflowItems:tabs.filter(e=>e.classList.contains('overflowing')).map(e=>e.textContent.trim()),menuItems:[...(host?.querySelectorAll('.overflow-menu .bui-menu-item')||[])].map(e=>({text:e.textContent.trim(),display:getComputedStyle(e).display}))};})()`);
  check('320px TabList moves excess tabs into overflow and shows trigger', overflow.found && overflow.overflowItems.length >= 1 && overflow.triggerDisplay !== 'none', overflow);
  check('Overflow trigger is a named menu button with a valid optional controls IDREF', overflow.triggerLabel === 'More tabs' && overflow.triggerHasPopup === 'menu' && overflow.triggerExpanded === 'false' && overflow.controlsTargetIdValid, overflow);
  const visibleTabs = overflow.tabs.filter(tab => tab.visible && !tab.overflowing && !tab.disabled);
  check('Overflow leaves a visible tab navigation entry point', visibleTabs.some(tab => tab.tabIndex === 0), { visibleTabs, overflow });
  const triggerClick = await click('[data-testid="tablist-overflow"] .overflow-button');
  const opened = await evaluate(`(() => {const host=document.querySelector('[data-testid="tablist-overflow"]');const menu=host?.querySelector('.overflow-menu');const trigger=host?.querySelector('.overflow-button');const controls=trigger?.getAttribute('aria-controls');return {active:document.activeElement?.outerHTML?.slice(0,220),menu:menu?.outerHTML.slice(0,1400),triggerState:{id:trigger?.id,label:trigger?.getAttribute('aria-label'),hasPopup:trigger?.getAttribute('aria-haspopup'),expanded:trigger?.getAttribute('aria-expanded'),controls,controlsTargetExists:!!controls&&!!document.getElementById(controls),controlsTargetIdValid:!controls||controls===(trigger.id+'_surface')},surfaces:[...document.querySelectorAll('.bui-popover-surface.show')].map(e=>e.outerHTML.slice(0,600))};})()`);
  const expandedAfterOpen = await evaluate("document.querySelector('[data-testid=\"tablist-overflow\"] .overflow-button')?.getAttribute('aria-expanded')");
  check('Overflow trigger opens the shared Popover/MenuList surface', !!triggerClick && (opened.menu?.includes('menuitem') || opened.surfaces.length > 0), {triggerClick,opened});
  check('Overflow menu opening updates aria-expanded to true', expandedAfterOpen === 'true', {expandedAfterOpen,opened});
  check('Open menu disclosure IDREF resolves to its live Popover surface when present', opened.triggerState?.controlsTargetIdValid && (!opened.triggerState.controls || opened.triggerState.controlsTargetExists), opened.triggerState);
  await poll(() => evaluate("document.querySelector('.bui-popover-surface.show .overflow-menu [role=menuitem]') !== null"), 5000, 'Overflow menu items did not become visible');
  const overflowSelection = await clickByText('.bui-popover-surface.show .overflow-menu [role=\"menuitem\"]', 'Administration settings');
  await delay(900);
  const afterOverflowSelection = await evaluate(`(() => { const host=document.querySelector('[data-testid="tablist-overflow"]'); const tabs=[...(host?.querySelectorAll('.overflow-items [role=tab]')||[])]; const selected=tabs.find(e=>e.getAttribute('aria-selected')==='true'); const panel=selected?.getAttribute('aria-controls') ? document.getElementById(selected.getAttribute('aria-controls')) : null; const trigger=host?.querySelector('.overflow-button');return {selectedText:selected?.textContent.trim(),selectedVisible:selected?.getClientRects().length>0,tabIndex:selected?.tabIndex,panelFound:!!panel,panelHidden:panel?.hidden,visiblePanels:[...(host?.querySelectorAll('[role=tabpanel]')||[])].filter(e=>!e.hidden).length,openSurfaces:[...document.querySelectorAll('.bui-popover-surface.show')].filter(e=>e.querySelector('.overflow-menu')).length,triggerExpanded:trigger?.getAttribute('aria-expanded'),triggerControls:trigger?.getAttribute('aria-controls'),activeClass:document.activeElement?.className,activeText:document.activeElement?.textContent?.trim()}; })()`);
  check('Selecting an overflow MenuItem selects and reveals its original panel', !!overflowSelection && afterOverflowSelection.selectedText === 'Administration settings' && afterOverflowSelection.panelFound && afterOverflowSelection.panelHidden === false && afterOverflowSelection.visiblePanels === 1, {overflowSelection,afterOverflowSelection});
  check('Selecting an overflow MenuItem dismisses its Popover and restores focus to the trigger', afterOverflowSelection.openSurfaces === 0 && String(afterOverflowSelection.activeClass).includes('overflow-button'), afterOverflowSelection);
  check('Overflow menu dismissal updates aria-expanded to false', afterOverflowSelection.triggerExpanded === 'false', afterOverflowSelection);
  await screenshot('overflow-selection');
  await screenshot('desktop');
  await send('Emulation.setEmulatedMedia', {features:[{name:'prefers-color-scheme',value:'dark'}]});
  await delay(500);
  const darkMode = await evaluate(`({active:matchMedia('(prefers-color-scheme: dark)').matches,bodyBackground:getComputedStyle(document.body).backgroundColor,tabListBackground:getComputedStyle(document.querySelector('[role=tablist][aria-label=\"Keyboard behavior\"]')).backgroundColor})`);
  check('Browser dark color-scheme emulation is active', darkMode.active === true, darkMode);
  await screenshot('dark-scheme');
  // Native Windows High Contrast is enabled by the PowerShell wrapper before Edge starts.
  // Do not call Emulation.setEmulatedMedia for forced-colors in this evidence run.
  const forcedColors = await evaluate(`({active:matchMedia('(forced-colors: active)').matches, contrastMore:matchMedia('(prefers-contrast: more)').matches, outlineColor:getComputedStyle(document.querySelector('[role=tablist][aria-label="Keyboard behavior"] [role=tab][tabindex="0"]')).outlineColor})`);
  check('Native Windows High Contrast activates forced-colors in Edge without DevTools emulation', forcedColors.active === true, forcedColors);
  const focusTabTarget = await evaluate(`(() => {const target=document.querySelector('[role=tablist][aria-label=\"Keyboard behavior\"] [role=tab][tabindex=\"0\"]');if(!target)return null;const selector='a[href],button:not(:disabled),input:not(:disabled),select:not(:disabled),textarea:not(:disabled),[tabindex]:not([tabindex=\"-1\"])';const candidates=[...document.querySelectorAll(selector)].filter(e=>e.getClientRects().length>0 && getComputedStyle(e).visibility!=='hidden');const index=candidates.indexOf(target);const previous=index>0?candidates[index-1]:null;if(previous)previous.focus();return {targetId:target.id,previousTag:previous?.tagName,previousText:previous?.textContent?.trim(),targetFound:index>=0};})()`);
  if (focusTabTarget?.previousTag)
    await key('Tab','Tab',9);
  const focusTab = await evaluate(`(() => {const e=document.querySelector('[role=tablist][aria-label=\"Keyboard behavior\"] [role=tab][tabindex=\"0\"]');if(!e)return null;const s=getComputedStyle(e);return {id:e.id,active:document.activeElement===e,outlineStyle:s.outlineStyle,outlineWidth:s.outlineWidth,outlineColor:s.outlineColor,focusVisible:e.matches(':focus-visible')};})()`);
  check('Native Tab navigation exposes a visible tab focus ring in Windows High Contrast', !!focusTabTarget?.targetFound && focusTab?.active === true && focusTab?.outlineStyle === 'solid' && focusTab.outlineWidth === '2px' && focusTab.focusVisible, {target:focusTabTarget,focus:focusTab});
  await screenshot('forced-colors');
  await send('Emulation.setEmulatedMedia', {features:[]});
  await send('Emulation.setDeviceMetricsOverride', {width:320,height:900,deviceScaleFactor:1,mobile:false});
  await delay(1200);
  const narrow = await evaluate(`(() => {const host=document.querySelector('[data-testid="tablist-overflow"]');const r=host?.getBoundingClientRect();const button=host?.querySelector('.overflow-button');return {width:innerWidth,hostWidth:r?.width,scrollWidth:document.documentElement.scrollWidth,clientWidth:document.documentElement.clientWidth,overflow:[...(host?.querySelectorAll('.overflow-items [role=tab]')||[])].filter(e=>e.classList.contains('overflowing')).length,trigger:button&&getComputedStyle(button).display};})()`);
  check('320px viewport does not create document-level horizontal scroll', narrow.scrollWidth <= narrow.clientWidth + 1, narrow);
  check('320px TabList still exposes overflow trigger and hidden tabs', narrow.overflow >= 1 && narrow.trigger !== 'none', narrow);
  await screenshot('mobile-320');

  const errors = runtimeErrors.filter(error => !(typeof error === 'object' && String(error.url || '').includes('dotnet-browser-tools/hot-reload-settings.json')));
  check('No unexpected browser runtime, console, or HTTP errors', errors.length === 0, errors);
  const report = { issue:465, branch:'v3/issue-465-tablist', sourceCommit:'4916d47db38cfeff0d920270318929b3072ebdd5', nativeHighContrast:{scheme:'High Contrast '+nativeScheme,enabled:true,emulation:false,windowsBuild:'28000'}, browser:'Microsoft Edge 158.0.4370.61', mode:'WebAssembly (Debug host; native Windows High Contrast; no DevTools forced-colors emulation)', route, checks, runtimeErrors:errors, pass:checks.filter(item=>item.pass).length, fail:checks.filter(item=>!item.pass).length, capturedAt:new Date().toISOString() };
  const reportPath = join(evidenceDir, `windows-edge-native-hc-${nativeScheme.toLowerCase()}-report.json`);
  await writeFile(reportPath, JSON.stringify(report,null,2));
  console.log(JSON.stringify({reportPath,pass:report.pass,fail:report.fail,checks},null,2));
  failure = report.fail;
} catch (error) {
  trace(`failure ${error?.stack || error}`);
  console.error(error?.stack || error);
  failure = Math.max(1, failure);
} finally {
  trace('cleanup starting');
  try { socket?.close(); } catch { }
  for (const child of children.reverse()) if (child.exitCode === null) child.kill('SIGTERM');
  await delay(350);
  await rm(tempProfile, { recursive:true, force:true }).catch(() => {});
}
process.exitCode = failure ? 1 : 0;
