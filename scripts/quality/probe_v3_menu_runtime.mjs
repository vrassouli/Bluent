#!/usr/bin/env node
/**
 * Bluent v3 #461 Menu root runtime contract.
 * Executes real pointer/keyboard input through Chromium CDP against the
 * WebAssembly or published InteractiveServer demo host. Child item semantics
 * remain owned by #462/#517 and are deliberately outside this probe.
 */
import { spawn, execFileSync } from 'node:child_process';
import { createServer } from 'node:net';
import { mkdtempSync, existsSync, readFileSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { setTimeout as sleep } from 'node:timers/promises';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const mode = (process.argv[2] || process.env.BLUENT_V3_RENDER_MODE || 'WASM').toUpperCase();
const engine = (process.argv[3] || process.env.BLUENT_V3_BROWSER_NAME || 'chrome').toLowerCase();
const nativeForcedColors = process.env.BLUENT_NATIVE_FORCED_COLORS === '1';
if (!['WASM', 'SERVER'].includes(mode)) throw new Error('Usage: probe_v3_menu_runtime.mjs [WASM|Server] [chrome|edge]');
if (!['chrome', 'edge'].includes(engine)) throw new Error('Browser must be chrome or edge');
const browserPath = engine === 'chrome'
  ? (process.env.CHROME_PATH || (process.platform === 'win32' ? 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe' : '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'))
  : (process.env.EDGE_PATH || (process.platform === 'win32' ? 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe' : '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge'));
if (!existsSync(browserPath)) throw new Error(`${engine} executable not found: ${browserPath}`);

const work = mkdtempSync(join(tmpdir(), 'bluent-v3-menu-461-'));
const output = process.env.BLUENT_MENU_EVIDENCE_DIR ? resolve(process.env.BLUENT_MENU_EVIDENCE_DIR) : join(work, 'evidence');
mkdirSync(output, { recursive: true });
const checks = [];
const exceptions = [];
let app;
let browser;
let cdp;
let port;
let hostUrl;
const report = {
  issue: 461,
  secondaryIssue: 526,
  scope: 'Menu root only; MenuList #462 and MenuItem #517 are separate ownership.',
  mode,
  browser: engine,
  platform: `${process.platform}-${process.arch}`,
  node: process.version,
  timestamp: new Date().toISOString(),
  checks,
  exceptions,
};

const check = (name, pass, observed = undefined) => {
  checks.push({ name, pass: !!pass, ...(observed === undefined ? {} : { observed }) });
  if (!pass) console.error(`[${engine}/${mode}] FAIL: ${name}${observed === undefined ? '' : ` ${JSON.stringify(observed)}`}`);
};
const poll = async (fn, description, timeout = 30000) => {
  const until = Date.now() + timeout;
  let last;
  let lastValue;
  while (Date.now() < until) {
    try {
      const value = await fn();
      lastValue = value;
      if (value) return value;
    } catch (error) { last = error; }
    await sleep(200);
  }
  const observed = lastValue === undefined ? '' : `; last observed=${JSON.stringify(lastValue)}`;
  throw new Error(`Timeout: ${description}${last ? ` (${last.message})` : ''}${observed}`);
};
const freePort = async () => new Promise((resolvePort, reject) => {
  const server = createServer();
  server.once('error', reject);
  server.listen(0, '127.0.0.1', () => {
    const value = server.address().port;
    server.close(() => resolvePort(value));
  });
});
const launch = (exe, args, cwd = root, env = process.env) => {
  const child = spawn(exe, args, { cwd, env, windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'] });
  let tail = '';
  for (const stream of [child.stdout, child.stderr]) stream?.on('data', chunk => tail = (tail + String(chunk)).slice(-6000));
  child.tail = () => tail;
  return child;
};
const waitForChildClose = async (child, timeoutMs = 6000) => {
  if (child.exitCode !== null || child.signalCode !== null) return true;
  return await new Promise(resolveDone => {
    let settled = false;
    const finish = value => {
      if (settled) return;
      settled = true;
      child.off('close', onClose);
      clearTimeout(timer);
      resolveDone(value);
    };
    const onClose = () => finish(true);
    const timer = setTimeout(() => finish(false), timeoutMs);
    timer.unref?.();
    child.once('close', onClose);
  });
};
const stop = async child => {
  if (!child) return true;
  if (child.exitCode !== null || child.signalCode !== null) return true;
  if (process.platform === 'win32' && child.pid) {
    const exited = waitForChildClose(child, 7000);
    await new Promise(resolveDone => {
      const killer = spawn('taskkill.exe', ['/PID', String(child.pid), '/T', '/F'], { windowsHide: true, stdio: 'ignore' });
      killer.once('error', resolveDone);
      killer.once('close', resolveDone);
      setTimeout(resolveDone, 3500).unref();
    });
    return await exited;
  }

  child.kill('SIGTERM');
  let exited = await waitForChildClose(child, 2500);
  if (!exited) {
    child.kill('SIGKILL');
    exited = await waitForChildClose(child, 2500);
  }
  return exited;
};

class CDP {
  constructor(url) {
    this.ws = new WebSocket(url);
    this.sequence = 0;
    this.pending = new Map();
    this.exceptions = [];
    this.consoleErrors = [];
    this.networkErrors = [];
    this.requests = new Map();
  }
  async open() {
    await new Promise((resolveOpen, rejectOpen) => {
      this.ws.addEventListener('open', resolveOpen, { once: true });
      this.ws.addEventListener('error', rejectOpen, { once: true });
    });
    this.ws.addEventListener('message', event => {
      const value = JSON.parse(String(event.data));
      if (value.method === 'Runtime.exceptionThrown') {
        this.exceptions.push(value.params.exceptionDetails.exception?.description || value.params.exceptionDetails.text);
        return;
      }
      if (value.method === 'Network.requestWillBeSent') { this.requests.set(value.params.requestId, value.params.request.url); return; }
      if (value.method === 'Network.responseReceived' && value.params.response.status >= 400) {
        this.networkErrors.push({ url:value.params.response.url, status:value.params.response.status, mimeType:value.params.response.mimeType }); return;
      }
      if (value.method === 'Network.loadingFailed') {
        this.networkErrors.push({ url:this.requests.get(value.params.requestId) || null, errorText:value.params.errorText, canceled:value.params.canceled }); return;
      }
      if (value.method === 'Log.entryAdded' && ['error', 'warning'].includes(value.params.entry.level)) {
        this.consoleErrors.push({ level: value.params.entry.level, text: value.params.entry.text });
        return;
      }
      const pending = this.pending.get(value.id);
      if (!pending) return;
      clearTimeout(pending.timer);
      this.pending.delete(value.id);
      value.error ? pending.reject(new Error(JSON.stringify(value.error))) : pending.resolve(value.result || {});
    });
  }
  send(method, params = {}) {
    const id = ++this.sequence;
    return new Promise((resolveResult, rejectResult) => {
      const timer = setTimeout(() => { this.pending.delete(id); rejectResult(new Error(`CDP timeout: ${method}`)); }, 20000);
      this.pending.set(id, { resolve: resolveResult, reject: rejectResult, timer });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }
  async evaluate(expression, returnByValue = true) {
    const result = await this.send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue });
    if (result.exceptionDetails) throw new Error(result.exceptionDetails.exception?.description || result.exceptionDetails.text || 'Runtime.evaluate failed');
    return returnByValue ? result.result?.value : result.result;
  }
  async key(key, code, virtualKey, text = undefined) {
    const common = { key, code, windowsVirtualKeyCode: virtualKey, nativeVirtualKeyCode: virtualKey };
    await this.send('Input.dispatchKeyEvent', { type: 'keyDown', ...common, ...(text === undefined ? {} : { text }) });
    await this.send('Input.dispatchKeyEvent', { type: 'keyUp', ...common });
    await sleep(180);
  }
  async click(selector) {
    const point = await this.evaluate(`(() => { const el = document.querySelector(${JSON.stringify(selector)}); if (!el) return null; el.scrollIntoView({block:'center',behavior:'instant'}); const r = el.getBoundingClientRect(); const x = r.left + r.width / 2, y = r.top + r.height / 2; const hit = document.elementFromPoint(x,y); return hit && (hit === el || el.contains(hit)) ? {x,y} : null; })()`);
    if (!point) throw new Error(`Could not resolve a real hit target for ${selector}`);
    await this.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: point.x, y: point.y, button: 'none' });
    await this.send('Input.dispatchMouseEvent', { type: 'mousePressed', x: point.x, y: point.y, button: 'left', buttons: 1, clickCount: 1 });
    await this.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: point.x, y: point.y, button: 'left', buttons: 0, clickCount: 1 });
    await sleep(220);
  }
  async clickText(selector, text) {
    const point = await this.evaluate(`(() => { const el = [...document.querySelectorAll(${JSON.stringify(selector)})].find(x => x.textContent.trim() === ${JSON.stringify(text)}); if (!el) return null; el.scrollIntoView({block:'center',behavior:'instant'}); const r = el.getBoundingClientRect(); const x = r.left + r.width / 2, y = r.top + r.height / 2; const hit = document.elementFromPoint(x,y); return hit && (hit === el || el.contains(hit)) ? {x,y} : null; })()`);
    if (!point) throw new Error(`Could not resolve a real hit target for ${selector} text ${text}`);
    await this.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: point.x, y: point.y, button: 'none' });
    await this.send('Input.dispatchMouseEvent', { type: 'mousePressed', x: point.x, y: point.y, button: 'left', buttons: 1, clickCount: 1 });
    await this.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: point.x, y: point.y, button: 'left', buttons: 0, clickCount: 1 });
    await sleep(220);
  }
  async accessibleNode(selector, expectedRole) {
    const remote = await this.evaluate(`document.querySelector(${JSON.stringify(selector)})`, false);
    if (!remote?.objectId) throw new Error(`Could not resolve accessibility target ${selector}`);
    try {
      const tree = await this.send('Accessibility.getPartialAXTree', { objectId: remote.objectId, fetchRelatives: false });
      const node = (tree.nodes || []).find(x => x.role?.value === expectedRole) || tree.nodes?.[0];
      if (!node) throw new Error(`No accessibility node returned for ${selector}`);
      return { role: node.role?.value ?? null, name: node.name?.value ?? null, ignored: node.ignored ?? false };
    } finally {
      await this.send('Runtime.releaseObject', { objectId: remote.objectId });
    }
  }
  async screenshot(name) {
    const shot = await this.send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true, fromSurface: true });
    writeFileSync(join(output, name), Buffer.from(shot.data, 'base64'));
  }
  close() { try { this.ws.close(); } catch { } }
}

const state = String.raw`(() => {
  const trigger = [...document.querySelectorAll('button')].find(x => x.textContent.trim() === 'File actions');
  const surface = trigger?.getAttribute('aria-controls') ? document.getElementById(trigger.getAttribute('aria-controls')) : null;
  const menu = surface?.querySelector('[role="menu"]') ?? null;
  const visible = !!surface && !surface.classList.contains('hidden') && surface.classList.contains('show');
  const items = menu ? [...menu.querySelectorAll('[role="menuitem"]')].filter(x => x.closest('[role="menu"]') === menu) : [];
  const groups = menu ? [...menu.querySelectorAll('[role="group"]')].filter(x => x.closest('[role="menu"]') === menu).map(group => ({
    id:group.id,
    role:group.getAttribute('role'),
    labelledBy:group.getAttribute('aria-labelledby'),
    label:document.getElementById(group.getAttribute('aria-labelledby'))?.textContent?.trim() ?? null,
    tabindex:group.getAttribute('tabindex'),
    items:[...group.querySelectorAll('[role="menuitem"]')].filter(x => x.closest('[role="menu"]') === menu).map(x => x.textContent?.trim() ?? '')
  })) : [];
  const active = document.activeElement;
  const rect = el => { const r = el?.getBoundingClientRect(); return r ? {x:r.x,y:r.y,width:r.width,height:r.height,top:r.top,right:r.right,bottom:r.bottom,left:r.left} : null; };
  return { triggerFound:!!trigger, triggerId:trigger?.id ?? null, triggerLabel:trigger?.getAttribute('aria-label') ?? trigger?.textContent?.trim() ?? null,
    hasPopup:trigger?.getAttribute('aria-haspopup') ?? null, expanded:trigger?.getAttribute('aria-expanded') ?? null,
    controls:trigger?.getAttribute('aria-controls') ?? null, controlsExists:!!surface,
    surfaceId:surface?.id ?? null, visible, menuCount:surface?.querySelectorAll('[role="menu"]').length ?? 0,
    menuRole:menu?.getAttribute('role') ?? null, menuLabel:menu?.getAttribute('aria-label') ?? null,
    menuLabelledBy:menu?.getAttribute('aria-labelledby') ?? null, menuNameText:menu?.textContent?.trim() ?? '',
    triggerFocused:!!trigger && active === trigger, activeInside:!!menu && menu.contains(active),
    activeId:active?.id ?? null, activeTag:active?.tagName ?? null, activeConnected:active?.isConnected ?? false,
    activeTabIndex:active instanceof HTMLElement ? active.tabIndex : null, groups,
    activeText:active?.textContent?.trim() ?? '', items:items.map(x=>({text:x.textContent?.trim() ?? '',tabIndex:x.getAttribute('tabindex')})),
    triggerBounds:rect(trigger), surfaceBounds:rect(surface), menuBounds:rect(menu),
    rtlDirection:menu ? getComputedStyle(menu).direction : null
  };
})()`;
const currentState = () => cdp.evaluate(state);
const waitState = async (predicate, description) => {
  let lastState;
  try {
    return await poll(async () => {
      lastState = await currentState();
      return predicate(lastState) ? lastState : null;
    }, description);
  } catch (error) {
    throw new Error(`${error.message}; last state=${JSON.stringify(lastState)}`);
  }
};
const visible = value => value.visible === true;
const hidden = value => value.visible === false;
let triggerSel = `button[aria-haspopup="menu"]`;

try {
  port = await freePort();
  hostUrl = `http://127.0.0.1:${port}`;
  const route = mode === 'SERVER' ? '/compatibility/menus-server' : '/components/menus';
  const url = hostUrl + route;
  if (mode === 'SERVER') {
    const publish = join(work, 'published');
    execFileSync('dotnet', ['publish', 'src/Bluent.UI.Demo.SSR/Bluent.UI.Demo.SSR.csproj', '--configuration', 'Release', '--no-restore', '--nologo', '--output', publish, '-v', 'quiet'], { cwd: root, windowsHide: true, timeout: 300000, stdio: 'pipe' });
    app = launch('dotnet', ['Bluent.UI.Demo.SSR.dll'], publish, { ...process.env, ASPNETCORE_ENVIRONMENT: 'Production', ASPNETCORE_URLS: hostUrl });
  } else {
    // Debug index uses base href=/; Release index is deliberately based at /Bluent/ for GitHub Pages.
    // Build separately with a cold-runner timeout; never mistake first-build latency for a host startup failure.
    try {
      execFileSync('dotnet', ['build', 'src/Bluent.UI.Demo/Bluent.UI.Demo.csproj', '--configuration', 'Debug', '--no-restore', '--nologo', '--verbosity', 'quiet'], {
        cwd: root, windowsHide: true, timeout: 300000, stdio: 'pipe',
      });
    } catch (error) {
      throw new Error(`WebAssembly demo Debug build failed: ${error.stderr?.toString() || error.stdout?.toString() || error.message}`);
    }
    app = launch('dotnet', ['run', '--project', 'src/Bluent.UI.Demo/Bluent.UI.Demo.csproj', '--configuration', 'Debug', '--no-launch-profile', '--no-restore', '--no-build'], root, {
      ...process.env,
      ASPNETCORE_ENVIRONMENT: 'Development',
      ASPNETCORE_URLS: hostUrl,
    });
  }
  await poll(async () => {
    if (app.exitCode !== null) throw new Error(`Demo host exited: ${app.tail()}`);
    const response = await fetch(url, { signal: AbortSignal.timeout(1500) }).catch(() => null);
    return response?.ok === true;
  }, `Menu ${mode} demo host at ${url} (last host output: ${app.tail() || '<no output>'})`);

  const profile = join(work, 'browser');
  browser = launch(browserPath, ['--headless=new','--no-sandbox','--disable-gpu','--disable-extensions','--no-first-run','--no-default-browser-check','--remote-debugging-port=0','--remote-allow-origins=*',`--user-data-dir=${profile}`,'about:blank']);
  const debugPort = Number(await poll(() => {
    const file = join(profile, 'DevToolsActivePort');
    // Chromium may hand off the browser process on Windows after creating
    // its DevTools endpoint. Trust the endpoint if it exists; only treat an
    // early parent exit as a failure while no endpoint has been published.
    if (existsSync(file)) return readFileSync(file, 'utf8').trim().split(/\r?\n/)[0] || null;
    if (browser.exitCode !== null) throw new Error('Browser exited before DevTools was ready: ' + browser.tail());
    return null;
  }, 'Chrome DevTools port', 25000));

  const targets = await (await fetch(`http://127.0.0.1:${debugPort}/json/list`)).json();
  const tab = targets.find(x => x.type === 'page' && x.webSocketDebuggerUrl);
  if (!tab) throw new Error('No Chrome DevTools page target found.');
  cdp = new CDP(tab.webSocketDebuggerUrl);
  await cdp.open();
  await cdp.send('Page.enable');
  await cdp.send('Runtime.enable');
  await cdp.send('Accessibility.enable');
  await cdp.send('Log.enable');
  await cdp.send('Network.enable');
  await cdp.send('Emulation.setDeviceMetricsOverride', { width:1200, height:900, deviceScaleFactor:1, mobile:false });
  await cdp.send('Page.navigate', { url });
  await poll(async () => {
    const result = await cdp.evaluate(mode === 'SERVER'
      ? `(() => document.querySelector('#menu-server-ready')?.getAttribute('data-ready') === 'true' && [...document.querySelectorAll('button')].some(x => x.textContent.trim() === 'File actions'))()`
      : `(() => document.querySelector('h1')?.textContent?.trim() === 'Menu' && [...document.querySelectorAll('button')].some(x => x.textContent.trim() === 'File actions'))()`);
    return result === true;
  }, mode === 'SERVER' ? 'InteractiveServer circuit ready marker' : 'Blazor WebAssembly Menu page mount', 90000);

  // Issue #526: inspect the real MenuDivider composition on the same route.
  const dividerState = await cdp.evaluate(`(() => {
    const host=document.getElementById('menudivider-rtl-showcase');
    const list=host?.querySelector('[data-testid="menudivider-rtl-list"]');
    const divider=list?.querySelector('[data-testid="menudivider-rtl"]');
    if(!host||!list||!divider)return {found:false};
    const style=getComputedStyle(divider),dr=divider.getBoundingClientRect(),lr=list.getBoundingClientRect();
    return {found:true,listRole:list.getAttribute('role'),direction:getComputedStyle(list).direction,
      ariaHidden:divider.getAttribute('aria-hidden'),role:divider.getAttribute('role'),tabindex:divider.getAttribute('tabindex'),
      contentEditable:divider.getAttribute('contenteditable'),eventAttributes:divider.getAttributeNames().filter(n=>n.toLowerCase().startsWith('on')),
      borderStyle:style.borderBlockEndStyle,borderWidth:style.borderBlockEndWidth,marginStart:style.marginBlockStart,marginEnd:style.marginBlockEnd,
      dividerWidth:dr.width,listWidth:lr.width,directMenuItems:[...list.children].filter(x=>x.getAttribute('role')==='menuitem').length,
      dividerIsMenuItem:divider.getAttribute('role')==='menuitem'};
  })()`);
  check('MenuDivider renders a decorative aria-hidden node with no role, tabindex or event attributes',dividerState.found&&dividerState.ariaHidden==='true'&&!dividerState.role&&!dividerState.tabindex&&!dividerState.contentEditable&&dividerState.eventAttributes.length===0&&!dividerState.dividerIsMenuItem,dividerState);
  check('MenuDivider is excluded from the direct MenuList menuitem sequence',dividerState.found&&dividerState.listRole==='menu'&&dividerState.directMenuItems===2,dividerState);
  check('MenuDivider uses logical block border and expected block spacing',dividerState.found&&dividerState.borderStyle==='solid'&&Number.parseFloat(dividerState.borderWidth)>0&&dividerState.marginStart==='8px'&&dividerState.marginEnd==='8px',dividerState);
  check('MenuDivider respects the Persian RTL menu inline axis',dividerState.found&&dividerState.direction==='rtl'&&dividerState.dividerWidth>0&&dividerState.dividerWidth<=dividerState.listWidth+1,dividerState);
  const focusCheck=await cdp.evaluate(`(()=>{const d=document.querySelector('[data-testid="menudivider-rtl"]');if(!d)return {found:false};d.focus();return {found:true,activeIsDivider:document.activeElement===d,tabindex:d.getAttribute('tabindex')};})()`);
  check('MenuDivider cannot become a browser focus stop',focusCheck.found&&!focusCheck.activeIsDivider&&focusCheck.tabindex===null,focusCheck);
  await cdp.screenshot('menudivider-rtl.png');
  await cdp.send('Emulation.setDeviceMetricsOverride',{width:320,height:900,deviceScaleFactor:1,mobile:false});
  const narrowDivider=await cdp.evaluate(`(()=>{const h=document.getElementById('menudivider-rtl-showcase'),l=h?.querySelector('[data-testid="menudivider-rtl-list"]'),d=l?.querySelector('[data-testid="menudivider-rtl"]');if(!h||!l||!d)return {found:false};return {found:true,viewport:innerWidth,documentWidth:document.documentElement.scrollWidth,listWidth:l.getBoundingClientRect().width,dividerWidth:d.getBoundingClientRect().width};})()`);
  check('MenuDivider stays within MenuList at a 320px viewport',narrowDivider.found&&narrowDivider.viewport===320&&narrowDivider.documentWidth<=321&&narrowDivider.dividerWidth<=narrowDivider.listWidth+1,narrowDivider);
  await cdp.send('Emulation.setDeviceMetricsOverride',{width:1200,height:900,deviceScaleFactor:1,mobile:false});
  await cdp.send('Emulation.setEmulatedMedia',{features:[{name:'forced-colors',value:'active'}]});
  const forcedDivider=await cdp.evaluate(`(()=>{const d=document.querySelector('[data-testid="menudivider-rtl"]');if(!d)return {found:false};const s=getComputedStyle(d);return {found:true,active:matchMedia('(forced-colors: active)').matches,color:s.borderBlockEndColor,style:s.borderBlockEndStyle,width:s.borderBlockEndWidth};})()`);
  check('MenuDivider retains a visible system border under forced-colors emulation',forcedDivider.found&&forcedDivider.active&&forcedDivider.style==='solid'&&Number.parseFloat(forcedDivider.width)>0&&forcedDivider.color!=='rgba(0, 0, 0, 0)',forcedDivider);
  await cdp.send('Emulation.setEmulatedMedia',{features:[]});
  const triggerId = await cdp.evaluate(`(() => [...document.querySelectorAll('button')].find(x => x.textContent.trim() === 'File actions')?.id ?? null)()`);
  if (!triggerId) throw new Error('File actions managed Button trigger has no stable DOM id.');
  triggerSel = `#${triggerId.replace(/[^a-zA-Z0-9_-]/g, ch => `\\${ch}`)}`;
  let s = await waitState(value => value.triggerFound && value.hasPopup === 'menu' &&
    value.expanded === 'false' && !!value.controls,
    'Popover registers the managed trigger collapsed disclosure state');
  check('default managed trigger exposes its menu disclosure relationship', s.triggerFound && s.hasPopup === 'menu' && s.expanded === 'false' && !!s.controls, s);
  await cdp.click(triggerSel);
  s = await waitState(visible, 'pointer opens File menu');
  check('pointer opens the detached Menu surface and updates aria-expanded', s.visible && s.expanded === 'true' && s.controlsExists && s.menuCount === 1, s);
  check('Menu root emits one semantic menu node with its caller accessible name', s.controlsExists && s.menuCount === 1 && s.menuRole === 'menu' && s.menuLabel === 'File commands', s);
  check('pointer-opened menu has a visible command list and moves focus into it', s.items.length >= 1 && s.activeInside, s);
  check('MenuItemGroup emits two labelled semantic groups without becoming focus stops', s.groups.length === 2 && s.groups.every(g => g.role === 'group' && !!g.labelledBy && !!g.label && g.tabindex === null), s.groups);
  check('grouped menu keeps every command in the parent keyboard sequence in rendered order', s.items.map(x => x.text).join('|') === 'New document|Open…|Save|Share link|Copy link|Help center' && s.groups[0].items.length === 3 && s.groups[1].items.length === 2, { items:s.items, groups:s.groups });
  const documentGroupAx = await cdp.accessibleNode('#' + s.surfaceId + ' [data-testid="menuitemgroup-document"]', 'group');
  check('browser accessibility tree exposes the visible Document group name', documentGroupAx.role === 'group' && documentGroupAx.name === 'Document' && !documentGroupAx.ignored, documentGroupAx);
  for (const width of [390, 320]) {
    await cdp.send('Emulation.setDeviceMetricsOverride', { width, height:900, deviceScaleFactor:1, mobile:false });
    const narrowGroups = await cdp.evaluate('(() => { const surface = document.getElementById(' + JSON.stringify(s.surfaceId) + '); const menu = surface?.querySelector("[role=menu]"); const groups = menu ? [...menu.querySelectorAll("[role=group]")].filter(g => g.closest("[role=menu]") === menu).map(g => { const r = g.getBoundingClientRect(); return { left:r.left, right:r.right, width:r.width, labelled:!!document.getElementById(g.getAttribute("aria-labelledby")) }; }) : []; const r = surface?.getBoundingClientRect(); return { viewport:innerWidth, documentWidth:document.documentElement.scrollWidth, surface:r ? {left:r.left,right:r.right,width:r.width} : null, groups }; })()');
    check('MenuItemGroup remains contained by its Menu surface at ' + width + 'px reflow', narrowGroups.viewport === width && !!narrowGroups.surface && narrowGroups.surface.width <= width + 1 && narrowGroups.groups.length === 2 && narrowGroups.groups.every(g => g.width > 0 && g.left >= narrowGroups.surface.left - 1 && g.right <= narrowGroups.surface.right + 1 && g.labelled), narrowGroups);
  }
  await cdp.send('Emulation.setDeviceMetricsOverride', { width:1200, height:900, deviceScaleFactor:1, mobile:false });
  const groupedTraversal = [];
  for (let index = 0; index < 5; index++) {
    await cdp.key('ArrowDown', 'ArrowDown', 40);
    groupedTraversal.push(await cdp.evaluate('document.activeElement?.textContent?.trim() ?? null'));
  }
  check('ArrowDown crosses MenuItemGroup boundaries without focusing the group wrapper', groupedTraversal.join('|') === 'Open…|Save|Share link|Copy link|Help center' && (await cdp.evaluate('document.activeElement?.getAttribute("role")')) === 'menuitem', groupedTraversal);
  const fileMenuAX = await cdp.accessibleNode(`#${s.surfaceId} [role=\"menu\"]`, 'menu');
  check('browser accessibility tree computes the explicit File commands name', fileMenuAX.role === 'menu' && fileMenuAX.name === 'File commands' && !fileMenuAX.ignored, fileMenuAX);
  await cdp.screenshot('menu-open.png');

  // Escape closes and restores focus to the owning trigger.
  await cdp.key('Escape', 'Escape', 27);
  s = await waitState(x => hidden(x) && x.expanded === 'false' && x.triggerFocused, 'Escape closes and restores root trigger focus');
  check('Escape closes root surface and restores trigger focus', s.visible === false && s.expanded === 'false' && s.triggerFocused, s);

  // Root trigger keyboard activation is independently exercised with native CDP keys.
  const keys = [
    { name: 'Enter', key: 'Enter', code: 'Enter', vk: 13, text: '\r', last: false },
    { name: 'Space', key: ' ', code: 'Space', vk: 32, text: ' ', last: false },
    { name: 'ArrowDown', key: 'ArrowDown', code: 'ArrowDown', vk: 40, last: false },
    { name: 'ArrowUp', key: 'ArrowUp', code: 'ArrowUp', vk: 38, last: true },
  ];
  for (const item of keys) {
    await cdp.evaluate(`document.querySelector(${JSON.stringify(triggerSel)})?.focus({preventScroll:true})`);
    await cdp.key(item.key, item.code, item.vk, item.text);
    s = await waitState(x => visible(x) && x.expanded === 'true' && x.activeInside, `${item.name} opens root menu and moves focus`);
    check(`${item.name} opens root menu from focused trigger`, s.visible && s.expanded === 'true' && s.activeInside, s);
    const activeIndex = await cdp.evaluate(`(() => { const menu=document.querySelector('[aria-label="File commands"]'); const items=[...menu.querySelectorAll('[role="menuitem"]')].filter(x=>x.closest('[role="menu"]')===menu); return items.indexOf(document.activeElement); })()`);
    check(`${item.name} chooses the expected initial item`, item.last ? activeIndex === s.items.length - 1 : activeIndex === 0, { activeIndex, itemCount:s.items.length });
    await cdp.key('Escape', 'Escape', 27);
    s = await waitState(x => hidden(x) && x.triggerFocused, `${item.name} follow-up Escape dismissal`);
    check(`${item.name} menu can be dismissed with Escape`, !s.visible && s.triggerFocused, s);
  }

  // Tab is expected to leave the menu and not trap focus. The browser performs the default tab movement.
  await cdp.click(triggerSel);
  s = await waitState(visible, 'reopen for Tab exit');
  await cdp.key('Tab', 'Tab', 9);
  s = await waitState(x => hidden(x) && !x.activeInside, 'Tab exits menu without focus trap');
  check('Tab dismisses root menu without trapping focus', !s.visible && !s.activeInside && !s.triggerFocused, s);

  // Outside pointer dismisses without restoring focus to the trigger.
  await cdp.click(triggerSel);
  await waitState(visible, 'reopen for outside pointer dismissal');
  if (!process.env.BLUENT_526_ONLY) {
  await cdp.clickText('button', 'Top end');
  s = await waitState(hidden, 'outside pointer closes root menu');
  check('outside pointer closes the root surface', !s.visible && s.expanded === 'false', s);
  await cdp.key('Escape', 'Escape', 27);
  await sleep(220);

  // Custom trigger and aria-labelledby must name the same single menu node.
  await cdp.click('button[aria-label="Account options"]');
  const account = await poll(async () => cdp.evaluate(`(() => { const trigger=[...document.querySelectorAll('button')].find(x=>x.getAttribute('aria-label')==='Account options'); const surface=trigger?.getAttribute('aria-controls')&&document.getElementById(trigger.getAttribute('aria-controls')); const menu=surface?.querySelector('[role="menu"]'); return surface&&!surface.classList.contains('hidden')&&surface.classList.contains('show')?{triggerName:trigger.getAttribute('aria-label'),hasPopup:trigger.getAttribute('aria-haspopup'),expanded:trigger.getAttribute('aria-expanded'),menuCount:surface.querySelectorAll('[role="menu"]').length,role:menu?.getAttribute('role'),label:menu?.getAttribute('aria-label'),labelledBy:menu?.getAttribute('aria-labelledby'),labelText:document.getElementById(menu?.getAttribute('aria-labelledby'))?.textContent?.trim(),surfaceId:surface.id}:null; })()`), 'Account menu open');
  check('custom icon trigger keeps its own accessible name and Menu uses aria-labelledby', account.triggerName === 'Account options' && account.hasPopup === 'menu' && account.expanded === 'true' && account.menuCount === 1 && account.role === 'menu' && !account.label && account.labelledBy === 'custom-menu-label' && account.labelText === 'Account commands', account);
  const accountMenuAx = await cdp.accessibleNode(`#${account.surfaceId} [role="menu"]`, 'menu');
  check('browser accessibility tree computes the aria-labelledby Account commands name', accountMenuAx.role === 'menu' && accountMenuAx.name === 'Account commands' && !accountMenuAx.ignored, accountMenuAx);
  await cdp.key('Escape', 'Escape', 27);
  await poll(async () => cdp.evaluate(`(() => {const t=[...document.querySelectorAll('button')].find(x=>x.getAttribute('aria-label')==='Account options');const s=t?.getAttribute('aria-controls')&&document.getElementById(t.getAttribute('aria-controls'));return !!t&&t.getAttribute('aria-expanded')==='false'&&(!s||s.classList.contains('hidden'));})()`), 'close custom Account menu');

  await cdp.clickText('button', 'More actions');
  const fallback = await poll(async () => cdp.evaluate(`(() => {const t=[...document.querySelectorAll('button')].find(x=>x.textContent.trim()==='More actions');const s=t?.getAttribute('aria-controls')&&document.getElementById(t.getAttribute('aria-controls'));const m=s?.querySelector('[role="menu"]');return s&&!s.classList.contains('hidden')&&s.classList.contains('show')?{expanded:t.getAttribute('aria-expanded'),menuCount:s.querySelectorAll('[role="menu"]').length,role:m?.getAttribute('role'),label:m?.getAttribute('aria-label'),labelledBy:m?.getAttribute('aria-labelledby'),surfaceId:s.id}:null;})()`), 'fallback-named Menu opens');
  check('MenuList uses the fallback accessible name when caller naming is absent', fallback.expanded === 'true' && fallback.menuCount === 1 && fallback.role === 'menu' && fallback.label === 'Menu' && !fallback.labelledBy, fallback);
  const fallbackMenuAx = await cdp.accessibleNode(`#${fallback.surfaceId} [role="menu"]`, 'menu');
  check('browser accessibility tree computes the fallback Menu name', fallbackMenuAx.role === 'menu' && fallbackMenuAx.name === 'Menu' && !fallbackMenuAx.ignored, fallbackMenuAx);
  await cdp.key('Escape', 'Escape', 27);
  await poll(async () => cdp.evaluate(`(() => {const t=[...document.querySelectorAll('button')].find(x=>x.textContent.trim()==='More actions');const s=t?.getAttribute('aria-controls')&&document.getElementById(t.getAttribute('aria-controls'));return !!t&&t.getAttribute('aria-expanded')==='false'&&(!s||s.classList.contains('hidden'));})()`), 'close fallback-named Menu');

  // Placement and RTL are checked against the actual trigger and floating surface bounds.
  const variants = [
    { label: 'Bottom start', expected: 'bottom', expectedClass: 'bottom-start' },
    { label: 'Top end', expected: 'top', expectedClass: 'top-end' },
    { label: 'Right start', expected: 'right', expectedClass: 'right-start' },
  ];
  for (const variant of variants) {
    const selector = `button`;
    const target = await cdp.evaluate(`(() => [...document.querySelectorAll(${JSON.stringify(selector)})].find(x=>x.textContent.trim()===${JSON.stringify(variant.label)}))()`, false);
    if (!target?.objectId) throw new Error(`Missing placement trigger ${variant.label}`);
    const clickPoint = await cdp.evaluate(`(() => { const b=[...document.querySelectorAll('button')].find(x=>x.textContent.trim()===${JSON.stringify(variant.label)});if(!b)return null;b.scrollIntoView({block:'center',behavior:'instant'});const r=b.getBoundingClientRect();const x=r.left+r.width/2,y=r.top+r.height/2;const h=document.elementFromPoint(x,y);return h&&(h===b||b.contains(h))?{x,y}:null;})()`);
    await cdp.send('Runtime.releaseObject', { objectId: target.objectId });
    if (!clickPoint) throw new Error(`Placement trigger ${variant.label} has no hit target`);
    await cdp.send('Input.dispatchMouseEvent',{type:'mouseMoved',x:clickPoint.x,y:clickPoint.y});
    await cdp.send('Input.dispatchMouseEvent',{type:'mousePressed',x:clickPoint.x,y:clickPoint.y,button:'left',buttons:1,clickCount:1});
    await cdp.send('Input.dispatchMouseEvent',{type:'mouseReleased',x:clickPoint.x,y:clickPoint.y,button:'left',buttons:0,clickCount:1});
    const geometry = await poll(async () => cdp.evaluate(`(() => { const t=[...document.querySelectorAll('button')].find(x=>x.textContent.trim()===${JSON.stringify(variant.label)});const surface=t?.getAttribute('aria-controls')&&document.getElementById(t.getAttribute('aria-controls'));if(!surface||surface.classList.contains('hidden')||!surface.classList.contains('show'))return null;const a=t.getBoundingClientRect(),r=surface.getBoundingClientRect();const positionClass=[...surface.classList].filter(x=>/^(top|bottom|left|right)(-|$)/.test(x));if(!positionClass.includes(${JSON.stringify(variant.expectedClass)}))return null;return {triggerId:t.id,controls:t.getAttribute('aria-controls'),surfaceId:surface.id,expanded:t.getAttribute('aria-expanded'),trigger:{left:a.left,right:a.right,top:a.top,bottom:a.bottom},surface:{left:r.left,right:r.right,top:r.top,bottom:r.bottom,width:r.width,height:r.height},positionClass};})()`), `${variant.label} visible bounds and resolved placement`);
    const validSize = geometry.surface.width > 0 && geometry.surface.height > 0;
    const aligned = variant.expected === 'bottom' ? geometry.surface.top >= geometry.trigger.bottom - 6
      : variant.expected === 'top' ? geometry.surface.bottom <= geometry.trigger.top + 6
      : geometry.surface.left >= geometry.trigger.right - 6;
    check(`${variant.label} uses visible ${variant.expected} placement`, validSize && aligned, geometry);
    await cdp.key('Escape','Escape',27);
    await poll(async () => cdp.evaluate(`(() => { const t=[...document.querySelectorAll('button')].find(x=>x.textContent.trim()===${JSON.stringify(variant.label)});const s=t?.getAttribute('aria-controls')&&document.getElementById(t.getAttribute('aria-controls'));return !!t&&t.getAttribute('aria-expanded')==='false'&&(!s||s.classList.contains('hidden'));})()`), `close ${variant.label}`);
  }

  await cdp.clickText('button', 'گزینه‌های سند');
  const rtl = await poll(async () => cdp.evaluate(`(() => { const t=[...document.querySelectorAll('button')].find(x=>x.getAttribute('aria-label')==='گزینه‌های سند'||x.textContent.trim()==='گزینه‌های سند');const id=t?.getAttribute('aria-controls'),surface=id&&document.getElementById(id),menu=surface?.querySelector('[role="menu"]');if(!surface||surface.classList.contains('hidden')||!surface.classList.contains('show'))return null;const a=t.getBoundingClientRect(),r=surface.getBoundingClientRect();return {expanded:t.getAttribute('aria-expanded'),label:menu?.getAttribute('aria-label'),dir:getComputedStyle(t).direction,surfaceDir:getComputedStyle(surface).direction,trigger:{left:a.left,right:a.right,top:a.top,bottom:a.bottom},surface:{left:r.left,right:r.right,top:r.top,bottom:r.bottom,width:r.width,height:r.height},groups:[...menu.querySelectorAll('[role="group"]')].filter(g=>g.closest('[role="menu"]')===menu).map(g=>({role:g.getAttribute('role'),labelledBy:g.getAttribute('aria-labelledby'),label:document.getElementById(g.getAttribute('aria-labelledby'))?.textContent?.trim()??null,dir:getComputedStyle(g).direction,items:[...g.querySelectorAll('[role="menuitem"]')].filter(x=>x.closest('[role="menu"]')===menu).length}))};})()`), 'Persian RTL root menu opens');
  check('Persian RTL Menu retains its caller accessible name', rtl.label === 'دستورهای سند' && rtl.expanded === 'true' && rtl.surface.width > 0 && rtl.surface.height > 0, rtl);
   check('Persian RTL groups keep named semantics, RTL direction and child commands', rtl.groups.length === 2 && rtl.groups.every(g => g.role === 'group' && !!g.labelledBy && !!g.label && g.dir === 'rtl') && rtl.groups[0].items === 2 && rtl.groups[1].items === 1, rtl.groups);
 check('detached RTL Menu surface inherits the trigger writing direction', rtl.surfaceDir === rtl.dir && rtl.surfaceDir === 'rtl', rtl);
  check('RTL BottomStart aligns the floating surface to the trigger logical start edge', Math.abs(rtl.surface.right - rtl.trigger.right) <= 8, rtl);
  await cdp.screenshot('menu-rtl-open.png');
  await cdp.key('Escape','Escape',27);
  await poll(async () => cdp.evaluate(`(() => {const t=[...document.querySelectorAll('button')].find(x=>x.textContent.trim()==='گزینه‌های سند');const s=t?.getAttribute('aria-controls')&&document.getElementById(t.getAttribute('aria-controls'));return !!t&&t.getAttribute('aria-expanded')==='false'&&(!s||s.classList.contains('hidden'));})()`), 'close Persian RTL menu');

  }

  // Light/Dark and forced-colors are browser-emulated presentation checks only.
  await cdp.evaluate(`document.documentElement.setAttribute('data-bui-theme','light')`);
  await cdp.click(triggerSel);
  const light = await waitState(visible, 'light theme open');
  const lightStyle = await cdp.evaluate(`(() => {const t=[...document.querySelectorAll('button')].find(x=>x.textContent.trim()==='File actions'),s=t&&document.getElementById(t.getAttribute('aria-controls')),m=s?.querySelector('[role="menu"]');const c=getComputedStyle(s);return {background:c.backgroundColor,color:c.color,border:c.borderTopColor,shadow:c.boxShadow,theme:document.documentElement.getAttribute('data-bui-theme'),menuName:m?.getAttribute('aria-label'),groupHeading:(()=>{const h=s?.querySelector('.item-group > .title');const x=h&&getComputedStyle(h);return x?{color:x.color,fontWeight:x.fontWeight,background:x.backgroundColor}:null;})()};})()`);
  check('light theme keeps the root surface visible and named', light.visible && lightStyle.theme === 'light' && lightStyle.menuName === 'File commands', lightStyle);
  await cdp.screenshot('menu-light-open.png');
  await cdp.key('Escape','Escape',27); await waitState(hidden,'close Light menu');
  await cdp.evaluate(`document.documentElement.setAttribute('data-bui-theme','dark')`);
  await cdp.click(triggerSel);
  const dark = await waitState(visible, 'dark theme open');
  const darkStyle = await cdp.evaluate(`(() => {const t=[...document.querySelectorAll('button')].find(x=>x.textContent.trim()==='File actions'),s=t&&document.getElementById(t.getAttribute('aria-controls')),m=s?.querySelector('[role="menu"]');const c=getComputedStyle(s);return {background:c.backgroundColor,color:c.color,border:c.borderTopColor,shadow:c.boxShadow,theme:document.documentElement.getAttribute('data-bui-theme'),menuName:m?.getAttribute('aria-label'),groupHeading:(()=>{const h=s?.querySelector('.item-group > .title');const x=h&&getComputedStyle(h);return x?{color:x.color,fontWeight:x.fontWeight,background:x.backgroundColor}:null;})()};})()`);
  check('dark theme keeps the root surface visible and named', dark.visible && darkStyle.theme === 'dark' && darkStyle.menuName === 'File commands', darkStyle);
  if (nativeForcedColors)
    check('native High Contrast system palette overrides application light/dark colors', lightStyle.background === darkStyle.background && lightStyle.color === darkStyle.color, { light:lightStyle, dark:darkStyle });
  else
    check('light and dark root surface computed styles are distinct', lightStyle.background !== darkStyle.background || lightStyle.color !== darkStyle.color || lightStyle.border !== darkStyle.border, { light:lightStyle, dark:darkStyle });
  check('MenuItemGroup title keeps semantic heading typography and theme-aware foreground', !!lightStyle.groupHeading && !!darkStyle.groupHeading && Number(lightStyle.groupHeading.fontWeight) >= 600 && Number(darkStyle.groupHeading.fontWeight) >= 600 && lightStyle.groupHeading.color !== darkStyle.groupHeading.color && lightStyle.groupHeading.background === 'rgba(0, 0, 0, 0)' && darkStyle.groupHeading.background === 'rgba(0, 0, 0, 0)', { light:lightStyle.groupHeading, dark:darkStyle.groupHeading });
  await cdp.screenshot('menu-dark-open.png');
  await cdp.key('Escape','Escape',27); await waitState(hidden,'close Dark menu');

  if (!nativeForcedColors) await cdp.send('Emulation.setEmulatedMedia',{features:[{name:'forced-colors',value:'active'}]});
  await cdp.click(triggerSel);
  const forced = await waitState(visible, 'forced-colors root open');
  const forcedStyle = await cdp.evaluate(`(() => {const t=[...document.querySelectorAll('button')].find(x=>x.textContent.trim()==='File actions'),s=t&&document.getElementById(t.getAttribute('aria-controls')),c=getComputedStyle(s),b=getComputedStyle(t);return {media:matchMedia('(forced-colors: active)').matches,background:c.backgroundColor,color:c.color,border:c.borderTopColor,outline:b.outlineColor,forcedColorAdjust:c.forcedColorAdjust,menuCount:s?.querySelectorAll('[role="menu"]').length};})()`);
  check('browser forced-colors emulation preserves a visible single semantic Menu surface', forced.visible && forcedStyle.media && forcedStyle.menuCount === 1, forcedStyle);
  await cdp.screenshot('menu-forced-colors-open.png');
  await cdp.key('Escape','Escape',27); await waitState(hidden,'close forced-colors menu');
  if (!nativeForcedColors) await cdp.send('Emulation.setEmulatedMedia',{features:[]});

  // Keep the browser-level accessibility tree distinct from native screen-reader evidence.
  await cdp.click(triggerSel);
  const ax = await cdp.evaluate(`(() => {const t=[...document.querySelectorAll('button')].find(x=>x.textContent.trim()==='File actions'),s=t&&document.getElementById(t.getAttribute('aria-controls')),m=s?.querySelector('[role="menu"]');return {trigger:{role:t?.tagName==='BUTTON'?'button':t?.getAttribute('role'),hasPopup:t?.getAttribute('aria-haspopup'),expanded:t?.getAttribute('aria-expanded'),controls:t?.getAttribute('aria-controls')},surfaceCount:s?.querySelectorAll('[role="menu"]').length,menuRole:m?.getAttribute('role'),menuLabel:m?.getAttribute('aria-label')};})()`);
  check('open Menu retains one named semantic menu and managed trigger disclosure', ax.trigger.role === 'button' && ax.trigger.hasPopup === 'menu' && ax.trigger.expanded === 'true' && ax.surfaceCount === 1 && ax.menuRole === 'menu' && ax.menuLabel === 'File commands', ax);
  await cdp.key('Escape','Escape',27); await waitState(hidden,'final close');

  report.nativeForcedColors = nativeForcedColors;
  report.hostUrl = hostUrl;
  report.url = url;
  report.runtimeExceptions = cdp.exceptions;
  report.consoleErrors = cdp.consoleErrors;
  report.networkErrors = cdp.networkErrors;
  // The Debug WebAssembly dev server probes this optional tooling endpoint;
  // it is absent by design and is not an application asset or runtime failure.
  const knownTooling404s = mode === 'WASM' ? cdp.networkErrors.filter(x => x.status === 404 && x.url?.endsWith('/_framework/dotnet-browser-tools/hot-reload-settings.json')) : [];
  const unexpectedNetworkErrors = cdp.networkErrors.filter(x => !knownTooling404s.includes(x));
  const expectedConsole404 = knownTooling404s.length === 1 && cdp.consoleErrors.length === 1 && cdp.consoleErrors[0].text.includes('Failed to load resource');
  const unexpectedConsoleErrors = expectedConsole404 ? [] : cdp.consoleErrors;
  report.ignoredDevelopmentTooling404s = knownTooling404s;
  check('no browser JavaScript exceptions during Menu root checks', cdp.exceptions.length === 0, cdp.exceptions);
  check('no browser console errors from application resources', unexpectedConsoleErrors.length === 0, unexpectedConsoleErrors);
  check('no failed application network requests during Menu root checks', unexpectedNetworkErrors.length === 0, unexpectedNetworkErrors);

  // Exercise the shared Popover disclosure rebind edge directly in Chromium:
  // an opening surface can have show before registry insertion, while a
  // closing KeepSurface can keep show after it has left the registry.
  const disclosureRebind = await cdp.evaluate(String.raw`(async() => {
    const { Popover } = await import('/_content/Bluent.UI/bluent.ui.js');
    const host = document.createElement('section');
    host.id = 'v3-menu-disclosure-rebind-probe';
    const triggerId = 'v3-menu-disclosure-rebind-trigger';
    const surface = document.createElement('div');
    surface.id = triggerId + '_surface';
    surface.className = 'bui-popover-surface hidden';
    const makeTrigger = () => {
      const button = document.createElement('button');
      button.id = triggerId;
      button.type = 'button';
      button.textContent = 'Disclosure rebind probe';
      return button;
    };
    let trigger = makeTrigger();
    host.append(trigger, surface);
    document.body.append(host);
    const popover = new Popover({ invokeMethodAsync: async () => {} });
    const settings = {
      triggerId,
      triggerEvents: [],
      hideEvents: [],
      sameWidth: false,
      offset: 0,
      padding: 0,
      placement: 'bottom',
      accessibleTriggerState: true
    };
    try {
      popover.setPopover(settings);
      const initiallyCollapsed = trigger.getAttribute('aria-expanded') === 'false';
      surface.classList.remove('hidden');
      surface.classList.add('show');
      const openingReplacement = makeTrigger();
      trigger.replaceWith(openingReplacement);
      trigger = openingReplacement;
      popover.setPopover(settings);
      const openingRebindExpanded = trigger.getAttribute('aria-expanded') === 'true';
      popover._closingSurfaces.add(triggerId);
      const closingReplacement = makeTrigger();
      trigger.replaceWith(closingReplacement);
      trigger = closingReplacement;
      popover.setPopover(settings);
      const closingRebindCollapsed = trigger.getAttribute('aria-expanded') === 'false' &&
        trigger.getAttribute('aria-controls') === triggerId + '_surface' &&
        surface.classList.contains('show');
      return { initiallyCollapsed, openingRebindExpanded, closingRebindCollapsed };
    } finally {
      popover.destroyPopover(triggerId);
      popover.dispose();
      host.remove();
    }
  })()`);
  check('Popover disclosure remains expanded when rebind occurs during opening', disclosureRebind.initiallyCollapsed && disclosureRebind.openingRebindExpanded, disclosureRebind);
  check('Popover disclosure remains collapsed when KeepSurface rebind occurs during closing transition', disclosureRebind.closingRebindCollapsed, disclosureRebind);

  report.summary = { passed: checks.filter(x=>x.pass).length, failed: checks.filter(x=>!x.pass).length, screenshots: ['menu-open.png','menu-rtl-open.png','menu-light-open.png','menu-dark-open.png','menu-forced-colors-open.png'] };
} catch (error) {
  report.error = error?.stack || String(error);
  report.appTail = app?.tail?.() || '';
  console.error(report.error);
} finally {
  cdp?.close();
  const browserStopped = await stop(browser);
  const appStopped = await stop(app);
  report.summary ??= { passed: checks.filter(x=>x.pass).length, failed: checks.filter(x=>!x.pass).length };
  const outputFile = join(output, `menu-${mode.toLowerCase()}-${engine}.json`);
  writeFileSync(outputFile, JSON.stringify(report, null, 2));
  console.log(JSON.stringify({ summary: report.summary, output: outputFile, checks: checks.filter(x=>!x.pass), error: report.error, appTail: report.appTail }, null, 2));
  if (process.env.BLUENT_V3_EVIDENCE_DIR) {
    const destination = join(resolve(process.env.BLUENT_V3_EVIDENCE_DIR), `${mode.toLowerCase()}-${engine}`);
    mkdirSync(destination, { recursive: true });
    for (const file of [outputFile, ...['menu-open.png','menu-rtl-open.png','menu-light-open.png','menu-dark-open.png','menu-forced-colors-open.png'].map(x=>join(output,x)).filter(existsSync)]) {
      const target = join(destination, file.split(/[\\/]/).pop());
      writeFileSync(target, readFileSync(file));
    }
  }
  if (!report.error && report.summary.failed === 0 && browserStopped && appStopped) {
    try {
      rmSync(work, { recursive:true, force:true, maxRetries:8, retryDelay:250 });
    } catch (error) {
      // A Windows runner can transiently retain a handle after the process
      // tree exits. All assertions and evidence are already complete; retain
      // the temporary folder for diagnosis rather than failing on cleanup.
      report.cleanupWarning = (error?.code || 'cleanup') + ': ' + (error?.message || String(error));
      console.warn('[menu] assertions passed; temporary evidence retained after cleanup warning: ' + work + ' (' + report.cleanupWarning + ')');
    }
  } else if (report.error || report.summary.failed > 0) {
    console.error('[menu] failing evidence retained at ' + work);
  } else {
    console.warn('[menu] assertions passed; temporary evidence retained because a child process did not confirm exit: ' + work);
  }

}
if (report.error || report.summary.failed > 0) process.exitCode = 1;
