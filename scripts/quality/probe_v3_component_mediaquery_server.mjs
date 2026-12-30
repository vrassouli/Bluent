#!/usr/bin/env node
import assert from 'node:assert/strict';
import { spawn, execFileSync } from 'node:child_process';
import { mkdtempSync, existsSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer } from 'node:net';

const root = resolve(fileURLToPath(new URL('../../', import.meta.url)));
const mode = process.argv[2] ?? 'Server';
if (!['Server', 'WASM'].includes(mode)) throw new Error('Usage: node probe_v3_mediaquery_runtime.mjs Server|WASM [browser-cdp-port]');
const cdpPort = Number(process.argv[3] ?? process.env.BLUENT_CDP_PORT ?? 0);
if (!Number.isInteger(cdpPort) || cdpPort < 1 || cdpPort > 65535)
  throw new Error('Set BLUENT_CDP_PORT (or pass the port argument) for a dedicated Chrome/Edge remote-debugging session.');
const evidenceDir = resolve('docs/v3/quality/evidence/issue-421/runtime');
mkdirSync(evidenceDir, { recursive: true });
const work = mkdtempSync(join(tmpdir(), `bluent-v3-484-${mode.toLowerCase()}-`));
const publishDirectory = join(work, 'published');
const route = mode === 'Server' ? '/compatibility/media-queries-server' : '/compatibility/media-queries-webassembly';
const renderer = mode === 'Server' ? 'Server' : 'WebAssembly';
const checks = [];
const transitions = [];
const consoleErrors = [];
const pageErrors = [];
const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
const check = (name, pass, details = {}) => {
  checks.push({ name, pass: !!pass, details });
  assert.ok(pass, `${name}: ${JSON.stringify(details)}`);
};
async function waitFor(fn, label, timeout = 20000) {
  const stop = Date.now() + timeout;
  let last;
  while (Date.now() < stop) {
    try { const value = await fn(); if (value) return value; } catch (error) { last = String(error); }
    await wait(100);
  }
  throw new Error(`Timed out waiting for ${label}${last ? `: ${last}` : ''}`);
}
function run(command, args, cwd, env = process.env) {
  const child = spawn(command, args, { cwd, env, stdio: ['ignore', 'pipe', 'pipe'] });
  let output = '';
  for (const stream of [child.stdout, child.stderr]) stream.on('data', chunk => output = (output + String(chunk)).slice(-12000));
  child.output = () => output;
  return child;
}
async function freeOrigin() {
  return new Promise((resolve, reject) => {
    const server = createServer(); server.once('error', reject);
    server.listen(0, '127.0.0.1', () => { const port = server.address().port; server.close(error => error ? reject(error) : resolve(`http://127.0.0.1:${port}`)); });
  });
}
class CDP {
  constructor(url) { this.socket = new WebSocket(url); this.next = 0; this.pending = new Map(); this.events = []; }
  async open() {
    await new Promise((resolve, reject) => { this.socket.addEventListener('open', resolve, { once: true }); this.socket.addEventListener('error', reject, { once: true }); });
    this.socket.addEventListener('message', event => {
      const message = JSON.parse(String(event.data));
      if (message.method) { this.events.push(message); return; }
      const pending = this.pending.get(message.id); if (!pending) return;
      clearTimeout(pending.timer); this.pending.delete(message.id);
      message.error ? pending.reject(new Error(JSON.stringify(message.error))) : pending.resolve(message.result ?? {});
    });
  }
  send(method, params = {}) {
    const id = ++this.next;
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => { this.pending.delete(id); reject(new Error(`CDP timed out: ${method}`)); }, 20000);
      this.pending.set(id, { resolve, reject, timer }); this.socket.send(JSON.stringify({ id, method, params }));
    });
  }
  async evaluate(expression) {
    const response = await this.send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    if (response.exceptionDetails) throw new Error(response.exceptionDetails.text);
    return response.result?.value;
  }
  close() { this.socket.close(); }
}

let host, cdp, pageId, origin;
try {
  origin = await freeOrigin();
  execFileSync('dotnet', ['publish', 'src/Bluent.UI.Demo.SSR/Bluent.UI.Demo.SSR.csproj', '-c', 'Release', '--no-restore', '--nologo', '-v', 'quiet', '-o', publishDirectory], { cwd: root, stdio: 'pipe', timeout: 360000 });
  host = run('dotnet', ['Bluent.UI.Demo.SSR.dll', '--urls', origin], publishDirectory, { ...process.env, ASPNETCORE_ENVIRONMENT: 'Production' });
  await waitFor(async () => {
    if (host.exitCode !== null) throw new Error(`Published host exited ${host.exitCode}: ${host.output()}`);
    const response = await fetch(origin + route, { signal: AbortSignal.timeout(1500) }); return response.status === 200;
  }, 'published Production host', 90000);

  const cdpBase = `http://127.0.0.1:${cdpPort}`;
  await waitFor(async () => (await fetch(`${cdpBase}/json/version`, { signal: AbortSignal.timeout(1000) })).ok, 'dedicated browser DevTools endpoint');
  const createdResponse = await fetch(`${cdpBase}/json/new?about:blank`, { method: 'PUT' });
  if (!createdResponse.ok) throw new Error(`Could not create isolated DevTools tab (${createdResponse.status}).`);
  const target = await createdResponse.json(); pageId = target.id;
  cdp = new CDP(target.webSocketDebuggerUrl); await cdp.open();
  await cdp.send('Page.enable'); await cdp.send('Runtime.enable'); await cdp.send('Network.enable'); await cdp.send('Log.enable');
  cdp.socket.addEventListener('message', event => {
    const message = JSON.parse(String(event.data));
    if (message.method === 'Runtime.exceptionThrown') pageErrors.push(message.params.exceptionDetails?.text ?? 'Unhandled exception');
    if (message.method === 'Log.entryAdded' && message.params.entry.level === 'error') consoleErrors.push(message.params.entry.text);
    if (message.method === 'Runtime.consoleAPICalled' && message.params.type === 'error') consoleErrors.push(message.params.args?.map(arg => arg.value ?? arg.description).join(' '));
  });

  const instrumentation = `(() => {
    const thresholds = new Set([0,576,768,992,1200,1400]);
    const probe = window.__mediaQueryProbe = { queries: [], adds: 0, removes: 0, active: 0 };
    const nativeMatchMedia = window.matchMedia.bind(window);
    window.matchMedia = query => {
      const list = nativeMatchMedia(query);
      const match = String(query).match(/^\\(min-width:\\s*(\\d+)px\\)$/);
      if (match && thresholds.has(Number(match[1]))) {
        probe.queries.push(query);
        const add = list.addEventListener.bind(list); const remove = list.removeEventListener.bind(list);
        list.addEventListener = (type, listener, options) => { if (type === 'change') { probe.adds++; probe.active++; } return add(type, listener, options); };
        list.removeEventListener = (type, listener, options) => { if (type === 'change') { probe.removes++; probe.active--; } return remove(type, listener, options); };
      }
      return list;
    };
  })();`;
  await cdp.send('Page.addScriptToEvaluateOnNewDocument', { source: instrumentation });
  await cdp.send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 900, deviceScaleFactor: 1, mobile: false });
  await cdp.send('Page.navigate', { url: origin + route });

  const initial = await waitFor(() => cdp.evaluate(`(() => {
    const root = document.querySelector('[data-testid="media-query-probe"]');
    const bp = document.querySelector('[data-testid="media-query-breakpoint"]');
    const count = Number(document.querySelector('[data-testid="media-query-count"]')?.textContent ?? 0);
    return root && bp && count > 0 ? { renderer: root.dataset.renderer, breakpoint: bp.dataset.breakpoint, count, width: innerWidth } : null;
  })()`), `${renderer} initial callback`, 60000);
  const forWidth = width => width >= 1400 ? 'Xxl' : width >= 1200 ? 'Xl' : width >= 992 ? 'Lg' : width >= 768 ? 'Md' : width >= 576 ? 'Sm' : 'Xs';
  check('interactive renderer initialized', initial.renderer === renderer, initial);
  check('initial largest matching breakpoint', initial.breakpoint === forWidth(initial.width), initial);
  check('initial callback delivered once', initial.count === 1, initial);
  const tracked = await cdp.evaluate('window.__mediaQueryProbe');
  check('six unique breakpoint queries installed', tracked.queries.length === 6 && new Set(tracked.queries).size === 6, tracked);
  check('six listeners registered', tracked.adds === 6 && tracked.active === 6, tracked);

  let current = initial.breakpoint; let count = initial.count;
  transitions.push({ width: initial.width, breakpoint: current, callbackCount: count });
  for (const width of [320,575,576,577,767,768,769,991,992,993,1199,1200,1201,1399,1400,1440,1400]) {
    await cdp.send('Emulation.setDeviceMetricsOverride', { width, height: 900, deviceScaleFactor: 1, mobile: false });
    const next = forWidth(width);
    const state = await waitFor(async () => {
      const value = await cdp.evaluate(`(() => ({ width: innerWidth, breakpoint: document.querySelector('[data-testid="media-query-breakpoint"]')?.dataset.breakpoint, count: Number(document.querySelector('[data-testid="media-query-count"]')?.textContent ?? -1) }))()`);
      return value.width === width && value.breakpoint === next ? value : null;
    }, `viewport ${width}px -> ${next}`);
    const expectedCount = count + (next === current ? 0 : 1);
    check(`viewport ${width}px reports ${next} exactly once per transition`, state.count === expectedCount, { ...state, previous: { breakpoint: current, count } });
    current = next; count = state.count; transitions.push({ width, breakpoint: current, callbackCount: count });
  }

  await wait(250);
  const duplicate = await cdp.evaluate('Number(document.querySelector("[data-testid=media-query-count]")?.textContent ?? -1)');
  check('stable viewport resize produces no duplicate callback', duplicate === count, { duplicate, count });
  await cdp.evaluate('document.querySelector("[data-testid=media-query-direction]")?.click()');
  const direction = await waitFor(async () => cdp.evaluate('document.querySelector("[data-testid=media-query-probe]")?.getAttribute("dir")').then(value => value === 'rtl' ? value : null), 'consumer RTL rerender');
  check('consumer RTL toggle works', direction === 'rtl', { direction });
  check('RTL does not invert viewport thresholds', Number(await cdp.evaluate('document.querySelector("[data-testid=media-query-count]")?.textContent ?? -1')) === count, { direction, count });

  await cdp.send('Emulation.setEmulatedMedia', { features: [
    { name: 'prefers-color-scheme', value: 'dark' }, { name: 'forced-colors', value: 'active' }, { name: 'prefers-reduced-motion', value: 'reduce' }
  ] });
  await wait(200);
  const prefs = await cdp.evaluate(`({ dark: matchMedia('(prefers-color-scheme: dark)').matches,
    forcedColors: matchMedia('(forced-colors: active)').matches, reduced: matchMedia('(prefers-reduced-motion: reduce)').matches,
    count: Number(document.querySelector('[data-testid="media-query-count"]')?.textContent ?? -1) })`);
  check('browser media preference emulation applied', prefs.dark && prefs.forcedColors && prefs.reduced, prefs);
  check('non-breakpoint media preferences do not invoke callback', prefs.count === count, prefs);
  await cdp.send('Emulation.setEmulatedMedia', { features: [] });

  await cdp.send('Emulation.setDeviceMetricsOverride', { width: 320, height: 800, deviceScaleFactor: 1, mobile: false });
  await wait(250);
  const overflow = await cdp.evaluate('({ viewport: innerWidth, document: document.documentElement.scrollWidth, body: document.body.scrollWidth })');
  check('consumer probe has no horizontal overflow at 320px', overflow.document <= overflow.viewport && overflow.body <= overflow.viewport, overflow);

  await cdp.send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 900, deviceScaleFactor: 1, mobile: false });
  await wait(250);
  const screenshotResult = await cdp.send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
  const imagePath = join(evidenceDir, `mediaquery-issue421-chrome-${mode.toLowerCase()}.png`);
  writeFileSync(imagePath, Buffer.from(screenshotResult.data, 'base64'));

  await cdp.evaluate(`(() => { history.pushState({}, '', '/'); dispatchEvent(new PopStateEvent('popstate')); })()`);
  const disposal = await waitFor(async () => cdp.evaluate(`({ routeGone: !document.querySelector('[data-testid="media-query-probe"]'),
    active: window.__mediaQueryProbe?.active, adds: window.__mediaQueryProbe?.adds, removes: window.__mediaQueryProbe?.removes })`)
    .then(value => value.routeGone && value.active === 0 ? value : null), 'component disposal cleanup');
  check('navigation releases all six matchMedia listeners', disposal.active === 0 && disposal.removes === 6, disposal);

  const sockets = cdp.events.filter(event => event.method === 'Network.webSocketHandshakeResponseReceived').map(event => event.params.response.status);
  if (mode === 'Server') check('InteractiveServer circuit WebSocket established', sockets.includes(101), { sockets });
  await wait(300);
  check('no browser page exceptions', pageErrors.length === 0, pageErrors);
  check('no browser console errors', consoleErrors.length === 0, consoleErrors);

  const finalState = await cdp.evaluate('({ url: location.href })');
  const reportPath = join(evidenceDir, `mediaquery-issue421-chrome-${mode.toLowerCase()}.json`);
  const result = { issue: 421, mode, browser: 'Chrome Headless 159 DevTools session', cdpPort, route, origin, generatedAt: new Date().toISOString(), checksPassed: checks.length, checksFailed: 0, checks, transitions, disposal, webSocketHandshakeStatuses: sockets, finalState, consoleErrors, pageErrors, screenshot: imagePath };
  writeFileSync(reportPath, JSON.stringify(result, null, 2) + '\n');
  console.log(`MediaQuery ${mode} Chrome Production runtime: ${checks.length}/${checks.length} checks passed. Evidence: ${reportPath}`);
} catch (error) {
  const reportPath = join(evidenceDir, `mediaquery-issue421-chrome-${mode.toLowerCase()}.json`);
  const result = { issue: 421, mode, generatedAt: new Date().toISOString(), checksPassed: checks.filter(item => item.pass).length, checksFailed: checks.filter(item => !item.pass).length, checks, transitions, error: String(error), hostOutput: host?.output?.() };
  writeFileSync(reportPath, JSON.stringify(result, null, 2) + '\n');
  console.error(JSON.stringify(result, null, 2)); process.exitCode = 1;
} finally {
  try { cdp?.close(); } catch {}
  try { if (pageId) await fetch(`http://127.0.0.1:${cdpPort}/json/close/${pageId}`); } catch {}
  try { if (host && host.exitCode === null) host.kill('SIGTERM'); } catch {}
  try { rmSync(work, { recursive: true, force: true }); } catch {}
}
