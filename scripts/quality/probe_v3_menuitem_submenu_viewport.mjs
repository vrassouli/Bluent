#!/usr/bin/env node
/**
 * Bluent v3 #517 real nested MenuItem submenu viewport containment probe.
 * Uses the public /components/menus demo; CDP pointer and keyboard events exercise the real
 * Blazor event callbacks, while geometry is measured from the detached surface.
 * This is a positioning/geometry probe, not trusted pointer acceptance.
 */
import { spawn, execFileSync } from 'node:child_process';
import { createServer } from 'node:net';
import { mkdtempSync, existsSync, readFileSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { setTimeout as sleep } from 'node:timers/promises';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const mode = (process.argv[2] || 'WASM').toUpperCase();
const browserName = (process.argv[3] || 'chrome').toLowerCase();
if (!['WASM', 'SERVER'].includes(mode)) throw new Error('Usage: probe_v3_menuitem_submenu_viewport.mjs [WASM|Server] [chrome|edge]');
if (!['chrome', 'edge'].includes(browserName)) throw new Error('Browser must be chrome or edge');
const browserPath = browserName === 'chrome'
  ? (process.env.CHROME_PATH || (process.platform === 'win32' ? 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe' : '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'))
  : (process.env.EDGE_PATH || (process.platform === 'win32' ? 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe' : '/Applications/Microsoft Edge.app/Contents/MacOS/msedge'));
if (!existsSync(browserPath)) throw new Error('Browser executable missing: ' + browserPath);

const work = mkdtempSync(join(tmpdir(), 'bluent-v3-menuitem-viewport-'));
const output = join(work, 'evidence');
const profile = join(work, 'browser');
mkdirSync(output, { recursive: true });
const evidenceDir = process.env.BLUENT_V3_EVIDENCE_DIR ? resolve(process.env.BLUENT_V3_EVIDENCE_DIR) : null;
if (evidenceDir) mkdirSync(evidenceDir, { recursive: true });
const checks = [], measurements = [], exceptions = [], consoleErrors = [], networkErrors = [];
let app, browser, cdp, hostUrl, port;
const report = { issue: 517, scope: 'MenuItem semantics and nested submenu viewport containment on the public Menus demo; CDP pointer/keyboard activation and settled geometry.', mode, browser: browserName, platform: process.platform + '-' + process.arch, node: process.version, timestamp: new Date().toISOString(), checks, measurements, exceptions, consoleErrors, networkErrors };
const check = (name, pass, observed) => {
  checks.push({ name, pass: !!pass, ...(observed === undefined ? {} : { observed }) });
  if (!pass) console.error('[' + browserName + '/' + mode + '] FAIL: ' + name + (observed === undefined ? '' : ' ' + JSON.stringify(observed)));
};
const poll = async (fn, description, timeout = 30000) => {
  const end = Date.now() + timeout; let last;
  while (Date.now() < end) {
    try { const value = await fn(); if (value) return value; } catch (error) { last = error; }
    await sleep(180);
  }
  throw new Error('Timeout: ' + description + (last ? ' (' + last.message + ')' : ''));
};
const freePort = async () => new Promise((ok, fail) => {
  const server = createServer(); server.once('error', fail);
  server.listen(0, '127.0.0.1', () => { const value = server.address().port; server.close(() => ok(value)); });
});
const launch = (exe, args, cwd = root, env = process.env) => {
  const child = spawn(exe, args, { cwd, env, windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'] }); child.tail = '';
  for (const stream of [child.stdout, child.stderr]) stream?.on('data', chunk => child.tail = (child.tail + String(chunk)).slice(-6000));
  return child;
};
const waitForClose = async (child, ms = 5000) => {
  if (!child || child.exitCode !== null || child.signalCode !== null) return true;
  return await new Promise(resolveDone => {
    let settled = false;
    const finish = value => { if (settled) return; settled = true; child.off('close', onClose); clearTimeout(timer); resolveDone(value); };
    const onClose = () => finish(true);
    const timer = setTimeout(() => finish(false), ms); timer.unref?.(); child.once('close', onClose);
  });
};
const stop = async child => {
  if (!child) return true;
  if (process.platform === 'win32' && child.pid) {
    try { execFileSync('taskkill.exe', ['/PID', String(child.pid), '/T', '/F'], { windowsHide: true, stdio: 'ignore', timeout: 10000 }); }
    catch { /* parent may already have exited; profile cleanup below checks descendants */ }
    if (child.exitCode !== null || child.signalCode !== null) return true;
    return await waitForClose(child, 5000);
  }
  if (child.exitCode !== null || child.signalCode !== null) return true;
  child.kill('SIGTERM'); let exited = await waitForClose(child, 2500);
  if (!exited) { child.kill('SIGKILL'); exited = await waitForClose(child, 2500); }
  return exited;
};
const stopBrowserProfile = profileDir => {
  if (process.platform !== 'win32') return true;
  const escaped = profileDir.replace(/'/g, "''");
  const command = `$profile='${escaped}'; for($attempt=0; $attempt -lt 8; $attempt++){ $owned=@(Get-CimInstance Win32_Process | Where-Object { $_.ProcessId -ne $PID -and $_.CommandLine -and $_.CommandLine.Contains($profile) }); if($owned.Count -eq 0){ exit 0 }; foreach($entry in $owned){ try { Stop-Process -Id $entry.ProcessId -Force -ErrorAction SilentlyContinue } catch {} }; Start-Sleep -Milliseconds 250 }; $remaining=@(Get-CimInstance Win32_Process | Where-Object { $_.ProcessId -ne $PID -and $_.CommandLine -and $_.CommandLine.Contains($profile) }); if($remaining.Count -eq 0){ exit 0 } else { exit 1 }`;
  try { execFileSync('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', command], { windowsHide: true, stdio: 'ignore', timeout: 15000 }); return true; }
  catch { return false; }
};

class CDP {
  constructor(url) { this.ws = new WebSocket(url); this.sequence = 0; this.pending = new Map(); }
  async open() {
    await new Promise((ok, fail) => { this.ws.addEventListener('open', ok, { once: true }); this.ws.addEventListener('error', fail, { once: true }); });
    this.ws.addEventListener('message', event => {
      const value = JSON.parse(String(event.data));
      if (value.method === 'Runtime.exceptionThrown') { exceptions.push(value.params.exceptionDetails.exception?.description || value.params.exceptionDetails.text); return; }
      if (value.method === 'Log.entryAdded' && ['error', 'warning'].includes(value.params.entry.level)) { consoleErrors.push({ level: value.params.entry.level, text: value.params.entry.text }); return; }
      if (value.method === 'Network.responseReceived' && value.params.response.status >= 400) { networkErrors.push({ url: value.params.response.url, status: value.params.response.status }); return; }
      if (value.method === 'Network.loadingFailed') { networkErrors.push({ errorText: value.params.errorText, requestId: value.params.requestId }); return; }
      const pending = this.pending.get(value.id); if (!pending) return;
      clearTimeout(pending.timer); this.pending.delete(value.id);
      value.error ? pending.reject(new Error(JSON.stringify(value.error))) : pending.resolve(value.result || {});
    });
  }
  send(method, params = {}) {
    const id = ++this.sequence;
    return new Promise((ok, fail) => { const timer = setTimeout(() => { this.pending.delete(id); fail(new Error('CDP timeout: ' + method)); }, 20000); this.pending.set(id, { resolve: ok, reject: fail, timer }); this.ws.send(JSON.stringify({ id, method, params })); });
  }
  async evaluate(expression) {
    const result = await this.send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
    if (result.exceptionDetails) throw new Error(result.exceptionDetails.exception?.description || result.exceptionDetails.text || 'Runtime.evaluate failed');
    return result.result?.value;
  }
  async key(keyName, code, virtualKey, text = undefined) {
    const key = { key: keyName, code, windowsVirtualKeyCode: virtualKey, nativeVirtualKeyCode: virtualKey, ...(text === undefined ? {} : { text }) };
    await this.send('Input.dispatchKeyEvent', { type: 'keyDown', ...key });
    await this.send('Input.dispatchKeyEvent', { type: 'keyUp', ...key });
    await sleep(280);
  }
  async keyEscape() { await this.key('Escape', 'Escape', 27); }
  async screenshot(name) {
    const shot = await this.send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true, fromSurface: true });
    const data = Buffer.from(shot.data, 'base64'); writeFileSync(join(output, name), data); if (evidenceDir) writeFileSync(join(evidenceDir, name), data);
  }
  close() { try { this.ws.close(); } catch { } }
}

try {
  port = await freePort(); hostUrl = 'http://127.0.0.1:' + port; const route = mode === 'SERVER' ? '/compatibility/menus-server' : '/components/menus'; const url = hostUrl + route;
  if (mode === 'SERVER') {
    const published = join(work, 'published');
    execFileSync('dotnet', ['publish', 'src/Bluent.UI.Demo.SSR/Bluent.UI.Demo.SSR.csproj', '--configuration', 'Release', '--no-restore', '--nologo', '--output', published, '-v', 'quiet'], { cwd: root, windowsHide: true, timeout: 300000, stdio: 'pipe' });
    app = launch('dotnet', ['Bluent.UI.Demo.SSR.dll'], published, { ...process.env, ASPNETCORE_ENVIRONMENT: 'Production', ASPNETCORE_URLS: hostUrl });
  } else {
    execFileSync('dotnet', ['build', 'src/Bluent.UI.Demo/Bluent.UI.Demo.csproj', '--configuration', 'Debug', '--no-restore', '--nologo', '--verbosity', 'quiet'], { cwd: root, windowsHide: true, timeout: 300000, stdio: 'pipe' });
    app = launch('dotnet', ['run', '--project', 'src/Bluent.UI.Demo/Bluent.UI.Demo.csproj', '--configuration', 'Debug', '--no-launch-profile', '--no-restore', '--no-build', '--urls', hostUrl], root, { ...process.env, ASPNETCORE_ENVIRONMENT: 'Development', ASPNETCORE_URLS: hostUrl });
  }
  await poll(async () => { if (app.exitCode !== null) throw new Error(app.tail); return (await fetch(url).catch(() => null))?.ok === true; }, 'Menus demo host');
  browser = launch(browserPath, ['--headless=new', '--no-sandbox', '--disable-gpu', '--disable-extensions', '--no-first-run', '--no-default-browser-check', '--remote-debugging-port=0', '--remote-allow-origins=*', '--user-data-dir=' + profile, 'about:blank']);
  const debugPort = Number(await poll(() => { const file = join(profile, 'DevToolsActivePort'); if (existsSync(file)) return readFileSync(file, 'utf8').trim().split(/\r?\n/)[0]; if (browser.exitCode !== null) throw new Error(browser.tail); return null; }, 'Chrome DevTools port', 25000));
  const targets = await (await fetch('http://127.0.0.1:' + debugPort + '/json/list')).json(); const tab = targets.find(x => x.type === 'page' && x.webSocketDebuggerUrl); if (!tab) throw new Error('No Chrome page target');
  cdp = new CDP(tab.webSocketDebuggerUrl); await cdp.open();
  await cdp.send('Page.enable'); await cdp.send('Runtime.enable'); await cdp.send('Log.enable'); await cdp.send('Network.enable');
  await cdp.send('Emulation.setDeviceMetricsOverride', { width: 1200, height: 900, deviceScaleFactor: 1, mobile: false }); await cdp.send('Page.navigate', { url });
  await poll(() => cdp.evaluate(mode === 'SERVER' ? "document.querySelector('#menu-server-ready')?.getAttribute('data-ready')==='true' && !!document.querySelector('[data-testid=\\\"menulist-showcase-trigger\\\"]')" : "document.querySelector('h1')?.textContent?.trim()==='Menu' && !!document.querySelector('[data-testid=\\\"menulist-showcase-trigger\\\"]')"), 'Menus page ready', 90000);

  const selector = '[data-testid="menulist-showcase-trigger"]';
  const submenuSelector = '[data-testid="menulist-showcase-submenu"]';
  const openByBlazorClick = async (cssSelector, label) => {
    const found = await cdp.evaluate("(() => { const e=document.querySelector(" + JSON.stringify(cssSelector) + "); if(!e)return false; e.click(); return true; })()");
    if (!found) throw new Error('Missing ' + label + ' selector ' + cssSelector);
  };
  const pointerClick = async (cssSelector, label) => {
    const point = await cdp.evaluate("(() => { const r=document.querySelector(" + JSON.stringify(cssSelector) + ")?.getBoundingClientRect(); return r?{x:r.x+r.width/2,y:r.y+r.height/2}:null; })()");
    if (!point) throw new Error('Missing ' + label + ' rectangle ' + cssSelector);
    await cdp.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: point.x, y: point.y });
    await cdp.send('Input.dispatchMouseEvent', { type: 'mousePressed', x: point.x, y: point.y, button: 'left', clickCount: 1 });
    await cdp.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: point.x, y: point.y, button: 'left', clickCount: 1 });
    await sleep(220);
  };
  // Exercise the new #517 item contract on the live demo before the viewport matrix.
  await cdp.send('Emulation.setDeviceMetricsOverride', { width: 1200, height: 900, deviceScaleFactor: 1, mobile: false });
  await cdp.evaluate("document.documentElement.dir='ltr'");
  await pointerClick(selector, 'root Menu trigger for item semantics');
  const rootSurface = await poll(async () => cdp.evaluate("(() => { const t=document.querySelector('[data-testid=\\\"menulist-showcase-trigger\\\"]'); const id=t?.getAttribute('aria-controls'); const s=id?document.getElementById(id):null; return s && s.classList.contains('show') && !s.classList.contains('hidden') && t.getAttribute('aria-expanded') === 'true' ? {id, expanded:t.getAttribute('aria-expanded')} : null; })()"), 'root menu opens for MenuItem semantics');
  check('root menu opens with its own truthful disclosure relationship', rootSurface.expanded === 'true', rootSurface);
  const itemSnapshot = await cdp.evaluate("(() => { const read=id=>document.querySelector('[data-testid=\\\"'+id+'\\\"]'); const leaf=read('menulist-showcase-disabled'), checked=read('menulist-showcase-checked'), link=read('menulist-showcase-link'), disabledSub=read('menulist-showcase-disabled-submenu'); const sid=disabledSub?.getAttribute('aria-controls'); const surface=sid?document.getElementById(sid):null; const result=read('menulist-showcase-result'); return {leaf:leaf?{tag:leaf.tagName,role:leaf.getAttribute('role'),tabindex:leaf.getAttribute('tabindex'),disabled:leaf.getAttribute('aria-disabled'),href:leaf.getAttribute('href'),nativeDisabled:leaf.matches(':disabled')}:null,checked:checked?{role:checked.getAttribute('role'),ariaChecked:checked.getAttribute('aria-checked'),visualMarker:!!checked.querySelector('.checked')}:null,link:link?{tag:link.tagName,role:link.getAttribute('role'),tabindex:link.getAttribute('tabindex'),href:link.getAttribute('href'),disabled:link.getAttribute('aria-disabled')}:null,disabledSub:disabledSub?{tag:disabledSub.tagName,role:disabledSub.getAttribute('role'),tabindex:disabledSub.getAttribute('tabindex'),disabled:disabledSub.getAttribute('aria-disabled'),hasPopup:disabledSub.getAttribute('aria-haspopup'),expanded:disabledSub.getAttribute('aria-expanded'),controls:disabledSub.getAttribute('aria-controls'),pointerEvents:getComputedStyle(disabledSub).pointerEvents,surfaceExists:!!surface,surfaceVisible:!!surface&&surface.classList.contains('show')&&!surface.classList.contains('hidden')}:null,result:result?.textContent?.trim()??''}; })()");
  check('disabled leaf is a focusable-in-sequence menuitem with aria-disabled and no href/disabled DOM attribute', itemSnapshot.leaf?.tag === 'DIV' && itemSnapshot.leaf.role === 'menuitem' && itemSnapshot.leaf.tabindex === '-1' && itemSnapshot.leaf.disabled === 'true' && itemSnapshot.leaf.href === null && itemSnapshot.leaf.nativeDisabled === false, itemSnapshot.leaf);
  check('Checked remains a visual-only marker on a normal menuitem', itemSnapshot.checked?.role === 'menuitem' && itemSnapshot.checked.ariaChecked === null && itemSnapshot.checked.visualMarker, itemSnapshot.checked);
  check('enabled Href remains a native anchor with menuitem semantics', itemSnapshot.link?.tag === 'A' && itemSnapshot.link.role === 'menuitem' && itemSnapshot.link.tabindex === '-1' && itemSnapshot.link.href?.endsWith('/components/menus#menulist-keyboard-showcase') && itemSnapshot.link.disabled === null, itemSnapshot.link);
  check('disabled submenu exposes truthful disclosure ARIA and suppresses pointer events', itemSnapshot.disabledSub?.tag === 'DIV' && itemSnapshot.disabledSub.role === 'menuitem' && itemSnapshot.disabledSub.tabindex === '-1' && itemSnapshot.disabledSub.disabled === 'true' && itemSnapshot.disabledSub.hasPopup === 'menu' && itemSnapshot.disabledSub.expanded === 'false' && !!itemSnapshot.disabledSub.controls && itemSnapshot.disabledSub.pointerEvents === 'none' && !itemSnapshot.disabledSub.surfaceVisible, itemSnapshot.disabledSub);

  const resultBeforeDisabledActivation = itemSnapshot.result;
  await pointerClick('[data-testid="menulist-showcase-disabled"]', 'disabled leaf item');
  const disabledLeafClick = await cdp.evaluate("(() => ({result:document.querySelector('[data-testid=\\\"menulist-showcase-result\\\"]')?.textContent?.trim()??'',rootVisible:!!document.getElementById(" + JSON.stringify(rootSurface.id) + ")?.classList.contains('show')}))()");
  check('pointer/click activation of a disabled leaf does not invoke its callback or close the root menu', disabledLeafClick.result === resultBeforeDisabledActivation && disabledLeafClick.rootVisible, disabledLeafClick);
  await cdp.evaluate("document.querySelector('[data-testid=\\\"menulist-showcase-disabled\\\"]')?.focus()");
  await cdp.key('Enter', 'Enter', 13, '\r');
  const disabledLeafEnter = await cdp.evaluate("({result:document.querySelector('[data-testid=\\\"menulist-showcase-result\\\"]')?.textContent?.trim()??'',active:document.activeElement?.getAttribute('data-testid')})");
  check('Enter cannot activate a focused disabled leaf', disabledLeafEnter.result === resultBeforeDisabledActivation && disabledLeafEnter.active === 'menulist-showcase-disabled', disabledLeafEnter);
  await cdp.key(' ', 'Space', 32, ' ');
  const disabledLeafSpace = await cdp.evaluate("({result:document.querySelector('[data-testid=\\\"menulist-showcase-result\\\"]')?.textContent?.trim()??'',active:document.activeElement?.getAttribute('data-testid')})");
  check('Space cannot activate a focused disabled leaf', disabledLeafSpace.result === resultBeforeDisabledActivation && disabledLeafSpace.active === 'menulist-showcase-disabled', disabledLeafSpace);

  await pointerClick('[data-testid="menulist-showcase-disabled-submenu"]', 'disabled submenu trigger');
  const disabledSubClick = await cdp.evaluate("(() => { const t=document.querySelector('[data-testid=\\\"menulist-showcase-disabled-submenu\\\"]'); const s=t?.getAttribute('aria-controls')?document.getElementById(t.getAttribute('aria-controls')):null; return {expanded:t?.getAttribute('aria-expanded'),visible:!!s&&s.classList.contains('show')&&!s.classList.contains('hidden'),childMenus:s?.querySelectorAll('[role=menu]').length??0}; })()");
  check('click cannot open a disabled submenu', disabledSubClick.expanded === 'false' && !disabledSubClick.visible, disabledSubClick);
  await cdp.evaluate("document.querySelector('[data-testid=\\\"menulist-showcase-disabled-submenu\\\"]')?.focus()");
  await cdp.key('ArrowRight', 'ArrowRight', 39);
  const disabledSubArrow = await cdp.evaluate("(() => { const t=document.querySelector('[data-testid=\\\"menulist-showcase-disabled-submenu\\\"]'); const s=t?.getAttribute('aria-controls')?document.getElementById(t.getAttribute('aria-controls')):null; return {expanded:t?.getAttribute('aria-expanded'),active:document.activeElement?.getAttribute('data-testid'),visible:!!s&&s.classList.contains('show')&&!s.classList.contains('hidden')}; })()");
  check('ArrowRight cannot expand a disabled submenu trigger', disabledSubArrow.expanded === 'false' && disabledSubArrow.active === 'menulist-showcase-disabled-submenu' && !disabledSubArrow.visible, disabledSubArrow);
  await cdp.key('Enter', 'Enter', 13, '\r');
  await cdp.key(' ', 'Space', 32, ' ');
  const disabledSubActivation = await cdp.evaluate("(() => { const t=document.querySelector('[data-testid=\\\"menulist-showcase-disabled-submenu\\\"]'); const s=t?.getAttribute('aria-controls')?document.getElementById(t.getAttribute('aria-controls')):null; return {expanded:t?.getAttribute('aria-expanded'),active:document.activeElement?.getAttribute('data-testid'),visible:!!s&&s.classList.contains('show')&&!s.classList.contains('hidden')}; })()");
  check('Enter and Space cannot expand a disabled submenu trigger', disabledSubActivation.expanded === 'false' && disabledSubActivation.active === 'menulist-showcase-disabled-submenu' && !disabledSubActivation.visible, disabledSubActivation);
  const disabledRect = await cdp.evaluate("(() => { const r=document.querySelector('[data-testid=\\\"menulist-showcase-disabled-submenu\\\"]')?.getBoundingClientRect(); return r?{x:r.x+r.width/2,y:r.y+r.height/2}:null; })()");
  if (!disabledRect) throw new Error('Disabled submenu trigger has no measurable rectangle');
  await cdp.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: disabledRect.x, y: disabledRect.y });
  await sleep(400);
  const disabledHover = await cdp.evaluate("(() => { const t=document.querySelector('[data-testid=\\\"menulist-showcase-disabled-submenu\\\"]'); const s=t?.getAttribute('aria-controls')?document.getElementById(t.getAttribute('aria-controls')):null; return {expanded:t?.getAttribute('aria-expanded'),visible:!!s&&s.classList.contains('show')&&!s.classList.contains('hidden')}; })()");
  check('mouse hover cannot open a disabled submenu trigger', disabledHover.expanded === 'false' && !disabledHover.visible, disabledHover);
  await cdp.keyEscape();
  await poll(() => cdp.evaluate("!document.querySelector('.bui-popover-surface.show:not(.hidden)')"), 'root Menu closes after #517 disabled-item checks');

  for (const direction of ['ltr', 'rtl']) {
    for (const width of [1200, 390, 320]) {
      await cdp.send('Emulation.setDeviceMetricsOverride', { width, height: 844, deviceScaleFactor: 1, mobile: false });
      await cdp.evaluate('document.documentElement.dir=' + JSON.stringify(direction));
      await openByBlazorClick(selector, 'root Menu trigger');
      await poll(() => cdp.evaluate("!!document.querySelector('.bui-popover-surface.show:not(.hidden) [data-testid=\\\"menulist-showcase-submenu\\\"]')"), 'root menu opens ' + width + 'px ' + direction);
      await openByBlazorClick(submenuSelector, 'nested MenuItem trigger');
      // Measure the settled surface, not the initial 10px CSS entrance transform.
      await sleep(400);
      const metrics = await poll(async () => cdp.evaluate("(() => { const t=document.querySelector('[data-testid=\\\"menulist-showcase-submenu\\\"]'); const id=t?.getAttribute('aria-controls'); const s=id?document.getElementById(id):null; if(!s||!s.classList.contains('show')||s.classList.contains('hidden'))return null; const tr=t.getBoundingClientRect(),r=s.getBoundingClientRect();return {direction:getComputedStyle(t).direction,surfaceDirection:getComputedStyle(s).direction,viewport:innerWidth,trigger:{left:tr.left,right:tr.right,top:tr.top,bottom:tr.bottom},surface:{left:r.left,right:r.right,top:r.top,bottom:r.bottom,width:r.width,height:r.height},overflowLeft:Math.max(0,-r.left),overflowRight:Math.max(0,r.right-innerWidth),documentWidth:document.documentElement.scrollWidth,placement:s.style.left+','+s.style.top};})()"), 'nested submenu visible ' + width + 'px ' + direction);
      measurements.push(metrics);
      check('nested MenuItem submenu fits ' + width + 'px ' + direction, metrics.overflowLeft <= 1 && metrics.overflowRight <= 1, metrics);
      check('detached submenu inherits computed ' + direction + ' direction at ' + width + 'px', metrics.surfaceDirection === direction, metrics);
      await cdp.screenshot('submenu-' + direction + '-' + width + '.png');
      await cdp.keyEscape(); await cdp.keyEscape();
      await poll(() => cdp.evaluate("!document.querySelector('.bui-popover-surface.show:not(.hidden)')"), 'all nested menu surfaces close');
    }
  }
  check('no browser JavaScript exceptions', exceptions.length === 0, exceptions);
  const expectedHotReload = networkErrors.filter(x => String(x.url || '').endsWith('/_framework/dotnet-browser-tools/hot-reload-settings.json') && x.status === 404);
  const unexpectedConsoleErrors = consoleErrors.filter(x => !(expectedHotReload.length > 0 && x.level === 'error' && x.text === 'Failed to load resource: the server responded with a status of 404 (Not Found)'));
  check('no unexpected browser console warnings/errors', unexpectedConsoleErrors.length === 0, unexpectedConsoleErrors);
  check('no unexpected network failures (optional Debug hot-reload settings 404 is allowed)', networkErrors.length === expectedHotReload.length, networkErrors.filter(x => !expectedHotReload.includes(x)));
} catch (error) {
  report.error = error?.stack || String(error); report.appTail = app?.tail || ''; console.error(report.error);
} finally {
  const browserParentStopped = await stop(browser); cdp?.close();
  const browserProfileStopped = await stopBrowserProfile(profile);
  // The unique user-data-dir scan is authoritative; the launcher may not emit close after its tree exits.
  const browserStopped = browserProfileStopped;
  const appStopped = await stop(app);
  report.cleanup = { browserStopped, browserParentStopped, browserProfileStopped, appStopped };
  report.summary = { passed: checks.filter(x => x.pass).length, failed: checks.filter(x => !x.pass).length };
  const json = JSON.stringify(report, null, 2); writeFileSync(join(output, 'menuitem-submenu-viewport.json'), json);
  if (evidenceDir) writeFileSync(join(evidenceDir, 'menuitem-submenu-viewport.json'), json);
  console.log(JSON.stringify({ summary: report.summary, failed: checks.filter(x => !x.pass), error: report.error, appTail: report.appTail, cleanup: { browserStopped, browserParentStopped, browserProfileStopped, appStopped }, evidenceDir }, null, 2));
  if (!report.error && report.summary.failed === 0 && browserStopped && appStopped) {
    try { rmSync(work, { recursive: true, force: true, maxRetries: 20, retryDelay: 500 }); }
    catch (error) { console.warn('Probe passed; temporary browser files remain for deferred cleanup: ' + work + ' (' + error.code + ')'); }
  } else console.warn('Failing evidence retained at ' + work);
}
if (report.error || report.summary.failed > 0) process.exitCode = 1; else process.exitCode = 0;
