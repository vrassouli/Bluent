#!/usr/bin/env node
/**
 * Bluent v3 #517 real nested MenuItem submenu viewport containment probe.
 * Uses the public /components/menus demo; DOM .click() activates the real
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
mkdirSync(output, { recursive: true });
const evidenceDir = process.env.BLUENT_V3_EVIDENCE_DIR ? resolve(process.env.BLUENT_V3_EVIDENCE_DIR) : null;
if (evidenceDir) mkdirSync(evidenceDir, { recursive: true });
const checks = [], measurements = [], exceptions = [], consoleErrors = [], networkErrors = [];
let app, browser, cdp, hostUrl, port;
const report = { issue: 517, scope: 'Nested MenuItem submenu viewport containment on the public Menus demo; DOM event activation, geometric acceptance only.', mode, browser: browserName, platform: process.platform + '-' + process.arch, node: process.version, timestamp: new Date().toISOString(), checks, measurements, exceptions, consoleErrors, networkErrors };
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
  if (!child || child.exitCode !== null || child.signalCode !== null) return true;
  if (process.platform === 'win32' && child.pid) {
    const exited = waitForClose(child, 7000);
    await new Promise(done => { const killer = spawn('taskkill.exe', ['/PID', String(child.pid), '/T', '/F'], { windowsHide: true, stdio: 'ignore' }); killer.once('error', done); killer.once('close', done); setTimeout(done, 3500).unref(); });
    return await exited;
  }
  child.kill('SIGTERM'); let exited = await waitForClose(child, 2500);
  if (!exited) { child.kill('SIGKILL'); exited = await waitForClose(child, 2500); }
  return exited;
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
  async keyEscape() {
    const key = { key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27, nativeVirtualKeyCode: 27 };
    await this.send('Input.dispatchKeyEvent', { type: 'keyDown', ...key }); await this.send('Input.dispatchKeyEvent', { type: 'keyUp', ...key }); await sleep(280);
  }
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
  const profile = join(work, 'browser');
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
  for (const direction of ['ltr', 'rtl']) {
    for (const width of [1200, 390, 320]) {
      await cdp.send('Emulation.setDeviceMetricsOverride', { width, height: 844, deviceScaleFactor: 1, mobile: false });
      await cdp.evaluate('document.documentElement.dir=' + JSON.stringify(direction));
      await openByBlazorClick(selector, 'root Menu trigger');
      await poll(() => cdp.evaluate("!!document.querySelector('.bui-popover-surface.show:not(.hidden) [data-testid=\\\"menulist-showcase-submenu\\\"]')"), 'root menu opens ' + width + 'px ' + direction);
      await openByBlazorClick(submenuSelector, 'nested MenuItem trigger');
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
  report.error = error?.stack || String(error); report.appTail = app?.tail?.() || ''; console.error(report.error);
} finally {
  cdp?.close(); const browserStopped = await stop(browser), appStopped = await stop(app);
  report.summary = { passed: checks.filter(x => x.pass).length, failed: checks.filter(x => !x.pass).length };
  const json = JSON.stringify(report, null, 2); writeFileSync(join(output, 'menuitem-submenu-viewport.json'), json);
  if (evidenceDir) writeFileSync(join(evidenceDir, 'menuitem-submenu-viewport.json'), json);
  console.log(JSON.stringify({ summary: report.summary, failed: checks.filter(x => !x.pass), error: report.error, appTail: report.appTail, cleanup: { browserStopped, appStopped }, evidenceDir }, null, 2));
  if (!report.error && report.summary.failed === 0 && browserStopped && appStopped) {
    try { rmSync(work, { recursive: true, force: true, maxRetries: 8, retryDelay: 250 }); }
    catch (error) { console.warn('Probe passed; temporary browser files remain for deferred cleanup: ' + work + ' (' + error.code + ')'); }
  } else console.warn('Failing evidence retained at ' + work);
}
if (report.error || report.summary.failed > 0) process.exitCode = 1; else process.exitCode = 0;
