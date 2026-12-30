#!/usr/bin/env node
import { spawn } from 'node:child_process';
import { mkdtemp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';

const args = Object.fromEntries(process.argv.slice(2).map((arg) => {
  const index = arg.indexOf('=');
  return index < 0 ? [arg.replace(/^--/, ''), 'true'] : [arg.slice(2, index), arg.slice(index + 1)];
}));
const mode = args.mode ?? 'wasm';
const url = args.url;
const output = path.resolve(args.output ?? `docs/v3/quality/evidence/issue-491/runtime/hierarchy-${mode}-chrome`);
const chromePath = process.env.CHROME_BIN ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const browserName = process.env.BLUENT_V3_HIERARCHY_BROWSER ?? (chromePath.toLowerCase().includes('msedge') ? 'Edge' : 'Chrome');
const profilePrefix = process.env.BLUENT_V3_HIERARCHY_PROFILE_PREFIX ?? 'bluent-v3-491-hierarchy-';
if (!/^bluent-v3-491-hierarchy-(?:[a-f0-9]{32}-)?$/.test(profilePrefix)) throw new Error('Unsafe QA-owned Chromium profile prefix');
if (!url || !['wasm', 'server'].includes(mode)) throw new Error('Usage: node probe_v3_hierarchy_treebrowser.mjs --mode=wasm|server --url=http://... --output=path-without-extension');

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const report = { issue:491, mode, url, browser:browserName, browserExecutable:chromePath, profilePrefix, startedAt: new Date().toISOString(), assertions: [], consoleErrors: [], pageExceptions: [], failedResponses: [], ignoredResponses: [], loadingFailures: [], requests: [], signalRHandshakes: [], screenshots: [] };
let chrome;
let socket;
let profile;
let nextId = 0;
const pending = new Map();
const listeners = new Map();

function on(method, handler) {
  const handlers = listeners.get(method) ?? [];
  handlers.push(handler);
  listeners.set(method, handlers);
}
function emit(method, params) {
  for (const handler of listeners.get(method) ?? []) handler(params);
}
function cdp(method, params = {}) {
  const id = ++nextId;
  return new Promise((resolve, reject) => {
    pending.set(id, { resolve, reject, method });
    socket.send(JSON.stringify({ id, method, params }));
    const timeout = setTimeout(() => {
      const entry = pending.get(id);
      if (entry) { pending.delete(id); reject(new Error(`CDP timeout: ${method}`)); }
    }, 15000);
    timeout.unref?.();
  });
}
async function evaluate(expression, awaitPromise = true) {
  const response = await cdp('Runtime.evaluate', { expression, returnByValue: true, awaitPromise, userGesture: true });
  if (response.exceptionDetails) throw new Error(response.exceptionDetails.text ?? 'Runtime.evaluate exception');
  return response.result?.value;
}
async function waitFor(expression, description, timeoutMs = 20000) {
  const end = Date.now() + timeoutMs;
  let last;
  while (Date.now() < end) {
    try { last = await evaluate(expression); if (last) return last; }
    catch (error) { last = error.message; }
    await delay(200);
  }
  throw new Error(`Timed out waiting for ${description}; last value=${JSON.stringify(last)}`);
}
function check(name, condition, details = null) {
  const result = { name, passed: Boolean(condition) };
  if (details !== null) result.details = details;
  report.assertions.push(result);
  console.log(`${condition ? 'PASS' : 'FAIL'} ${name}${condition ? '' : `: ${JSON.stringify(details)}`}`);
  return Boolean(condition);
}
async function screenshot(suffix) {
  const result = await cdp('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true, fromSurface: true });
  const file = `${output}-${suffix}.png`;
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, Buffer.from(result.data, 'base64'));
  report.screenshots.push(file);
}
async function key(keyName, code, windowsVirtualKeyCode) {
  await cdp('Input.dispatchKeyEvent', { type: 'keyDown', key: keyName, code, windowsVirtualKeyCode });
  await cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: keyName, code, windowsVirtualKeyCode });
  await delay(180);
}
async function click(expression, label = 'Hierarchy interaction') {
  const target = await evaluate(`(() => {
    const element = ${expression};
    if (!element) return null;
    element.scrollIntoView({ block: 'center', inline: 'nearest', behavior: 'instant' });
    const rect = element.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;
    const hit = document.elementFromPoint(x, y);
    return {
      x, y, width: rect.width, height: rect.height,
      insideBounds: rect.width > 0 && rect.height > 0 && x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom,
      hitTarget: !!hit && (hit === element || element.contains(hit)),
      hitTag: hit?.tagName?.toLowerCase() ?? null,
      hitClass: typeof hit?.className === 'string' ? hit.className : null,
      disabled: element.matches(':disabled')
    };
  })()`);
  check(`native CDP pointer hit-tests ${label}`, !!target?.insideBounds && target.hitTarget && !target.disabled, target);
  if (!target?.insideBounds || !target.hitTarget || target.disabled) throw new Error(`Unsafe or disabled pointer target: ${label}`);
  await cdp('Input.dispatchMouseEvent', { type:'mouseMoved', x:target.x, y:target.y, button:'none' });
  await cdp('Input.dispatchMouseEvent', { type:'mousePressed', x:target.x, y:target.y, button:'left', clickCount:1 });
  await cdp('Input.dispatchMouseEvent', { type:'mouseReleased', x:target.x, y:target.y, button:'left', clickCount:1 });
  await delay(250);
}

async function treeSnapshot(selector) {
  return await evaluate(`(() => {
    const root = document.querySelector(${JSON.stringify(selector)});
    if (!root) return null;
    return {
      role: root.getAttribute('role'), label: root.getAttribute('aria-label'), labelledBy: root.getAttribute('aria-labelledby'),
      direction: getComputedStyle(root).direction,
      treeItems: [...root.querySelectorAll(':scope > ul.item-group > li[role="treeitem"]')].map(item => ({
        text: item.querySelector('.item-content')?.innerText?.trim() ?? item.innerText.trim(),
        expanded: item.getAttribute('aria-expanded'), level: item.getAttribute('aria-level'),
        position: item.getAttribute('aria-posinset'), setSize: item.getAttribute('aria-setsize'), tabIndex: item.getAttribute('tabindex'),
        children: [...item.querySelectorAll(':scope > ul[role="group"] > li[role="treeitem"]')].map(child => child.innerText.trim())
      })),
      allTreeItems: root.querySelectorAll('li[role="treeitem"]').length,
      interactiveDescendants: [...root.querySelectorAll('li[role="treeitem"] button, li[role="treeitem"] a, li[role="treeitem"] input, li[role="treeitem"] select, li[role="treeitem"] textarea')].map(element => ({
        tag: element.tagName.toLowerCase(), className: element.className, tabIndex: element.tabIndex, ariaHidden: element.getAttribute('aria-hidden')
      })),
      tabStops: root.querySelectorAll('li[role="treeitem"][tabindex="0"]').length
    };
  })()`);
}

try {
  profile = await mkdtemp(path.join(os.tmpdir(), profilePrefix));
  chrome = spawn(chromePath, ['--headless=new','--no-sandbox','--disable-gpu','--no-first-run','--no-default-browser-check','--disable-extensions','--disable-background-networking','--remote-debugging-port=0','--remote-allow-origins=*',`--user-data-dir=${profile}`,'about:blank'], { stdio: 'ignore' });
  const activePortPath = path.join(profile, 'DevToolsActivePort');
  let devtoolsPort;
  for (let attempt = 0; attempt < 100; attempt++) {
    try { devtoolsPort = Number((await readFile(activePortPath, 'utf8')).split(/\r?\n/)[0]); if (devtoolsPort > 0) break; }
    catch {}
    // On Windows the browser launcher may exit after handing the request to the
    // long-lived browser process. Wait for DevToolsActivePort instead of treating
    // the launcher exit as proof that Chromium failed to start. The PowerShell
    // runner owns and cleans any browser process tied to the unique profile prefix.
    await delay(100);
  }
  if (!devtoolsPort) throw new Error(`Chrome DevToolsActivePort not created (launcher exit code: ${chrome.exitCode})`);
  const targets = await (await fetch(`http://127.0.0.1:${devtoolsPort}/json/list`)).json();
  const target = targets.find((entry) => entry.type === 'page');
  if (!target?.webSocketDebuggerUrl) throw new Error('Chrome page target not found');
  socket = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => { socket.addEventListener('open', resolve, { once: true }); socket.addEventListener('error', reject, { once: true }); });
  socket.addEventListener('message', (event) => {
    const message = JSON.parse(event.data.toString());
    if (message.id) {
      const entry = pending.get(message.id); if (!entry) return; pending.delete(message.id);
      if (message.error) entry.reject(new Error(message.error.message)); else entry.resolve(message.result ?? {});
    } else if (message.method) emit(message.method, message.params ?? {});
  });
  on('Runtime.exceptionThrown', (event) => report.pageExceptions.push(event.exceptionDetails?.text ?? 'exception'));
  on('Runtime.consoleAPICalled', (event) => { if (event.type === 'error') report.consoleErrors.push((event.args ?? []).map((arg) => arg.value ?? arg.description).join(' ')); });
  on('Network.requestWillBeSent', (event) => report.requests.push({ url:event.request.url, type:event.type, method:event.request.method }));
  on('Network.loadingFailed', (event) => report.loadingFailures.push({ requestId:event.requestId, errorText:event.errorText, type:event.type, canceled:event.canceled }));
  on('Network.responseReceived', (event) => {
    if (event.response.status < 400) return;
    const response = { status: event.response.status, url: event.response.url };
    // The Blazor WASM Development host probes this optional file even when
    // hot reload is not enabled. Its 404 is expected and unrelated to app assets.
    if (mode === 'wasm' && event.response.status === 404 && event.response.url.endsWith('/_framework/dotnet-browser-tools/hot-reload-settings.json'))
      report.ignoredResponses.push({ ...response, reason: 'Optional Blazor DevServer hot-reload settings endpoint.' });
    else report.failedResponses.push(response);
  });
  on('Network.webSocketHandshakeResponseReceived', (event) => report.signalRHandshakes.push({ requestId: event.requestId, status: event.response.status }));
  await cdp('Page.enable'); await cdp('Runtime.enable'); await cdp('Network.enable'); await cdp('Log.enable');
  await cdp('Emulation.setDeviceMetricsOverride', { width:1280, height:900, deviceScaleFactor:1, mobile:false });
  await cdp('Page.navigate', { url });

  const selector = mode === 'wasm' ? '[data-testid="hierarchy-tree-browser"]' : '[data-testid="server-hierarchy-tree"]';
  const accessibleName = mode === 'wasm' ? 'Engineering workspace hierarchy' : 'Server hierarchy browser';
  const statusSelector = mode === 'wasm' ? '.mt-4 p' : '#server-last-action';
  await waitFor(`(() => { const r=document.querySelector(${JSON.stringify(selector)}); return r && r.querySelectorAll('li[role="treeitem"]').length >= 3; })()`, 'hydrated hierarchy root with three initial rows', 45000);
  report.userAgent = await evaluate('navigator.userAgent');
  if (mode === 'server') {
    await delay(5000);
    report.serverDebug = await evaluate(`({ ready:document.readyState, blazor:typeof window.Blazor, scripts:[...document.scripts].map(x=>({src:x.src,type:x.type,async:x.async,defer:x.defer})), resources:performance.getEntriesByType('resource').map(x=>x.name).filter(x=>/blazor|_content|negotiate|_blazor/i.test(x)), markers:[...document.querySelectorAll('[id*=ready]')].map(x=>({id:x.id,ready:x.dataset.ready})), serverComments:document.documentElement.innerHTML.match(/<!--Blazor:[^>]+-->/g)?.slice(0,4) ?? [], protocol:location.protocol, online:navigator.onLine })`);
    await waitFor("document.querySelector('#server-ready')?.dataset.ready === 'true'", 'InteractiveServer first render completion', 15000);
  }
  await delay(600);

  let snapshot = await treeSnapshot(selector);
  check('tree root role is tree', snapshot?.role === 'tree', snapshot);
  check('caller accessible name reaches composed Tree root', snapshot?.label === accessibleName, snapshot?.label);
  check('three root rows render', snapshot?.treeItems.length === 3, snapshot?.treeItems);
  check('root set metadata is positional and one-based', snapshot?.treeItems.every((item,index) => item.level==='1' && item.position===String(index+1) && item.setSize==='3'), snapshot?.treeItems);
  check('exactly one treeitem participates in the Tab order', snapshot?.tabStops === 1, snapshot?.tabStops);
  check('leaf row omits branch expansion state', snapshot?.treeItems[2]?.expanded === null, snapshot?.treeItems[2]);
  check('ItemOptions contributes no interactive descendant beyond Tree disclosure controls', snapshot?.interactiveDescendants.every((item) => item.tag==='button' && item.className.includes('expander') && item.tabIndex===-1 && item.ariaHidden==='true'), snapshot?.interactiveDescendants);
  await screenshot('initial');

  if (mode === 'wasm') {
    await click("[...document.querySelectorAll('label')].find(label => label.innerText.includes('Show root containers only'))?.querySelector('input[type=\"checkbox\"]')", 'RootOnly toggle on');
    const rootOnly = await waitFor(`(() => { const r=document.querySelector(${JSON.stringify(selector)}); return r && !r.innerText.includes('Shared runbook') && r.querySelectorAll(':scope > ul.item-group > li[role=\"treeitem\"]').length === 2; })()`, 'RootOnly filtering');
    check('RootOnly filters leaf records while preserving expandable branches', rootOnly);
    await click("[...document.querySelectorAll('label')].find(label => label.innerText.includes('Show root containers only'))?.querySelector('input[type=\"checkbox\"]')", 'RootOnly toggle off');
    await waitFor(`document.querySelector(${JSON.stringify(selector)})?.innerText?.includes('Shared runbook')`, 'RootOnly restoration');
    check('disabling RootOnly restores leaf records', true);
  }

  await evaluate(`document.querySelector(${JSON.stringify(selector)}).querySelector('li[role="treeitem"]').focus()`);
  await key('ArrowDown','ArrowDown',40);
  let activeText = await evaluate(`document.activeElement?.querySelector('.item-content')?.innerText?.trim() ?? ''`);
  check('ArrowDown moves focus to the next visible root item', activeText.includes('Operations'), activeText);
  await key('ArrowUp','ArrowUp',38);
  activeText = await evaluate(`document.activeElement?.querySelector('.item-content')?.innerText?.trim() ?? ''`);
  check('ArrowUp returns focus to the first root item', activeText.includes('Engineering'), activeText);

  await key('ArrowRight','ArrowRight',39);
  await waitFor(`(() => { const item=[...document.querySelectorAll(${JSON.stringify(selector)}+' li[role="treeitem"]')].find(x=>x.querySelector('.item-content')?.innerText?.trim().startsWith('Engineering')); return item?.getAttribute('aria-expanded')==='true'; })()`, 'LTR ArrowRight to expand Engineering', 10000);
  await waitFor(`[...document.querySelectorAll(${JSON.stringify(selector)}+' li[role="treeitem"]')].some(x=>x.querySelector('.item-content')?.innerText?.trim().startsWith('Platform'))`, 'Platform branch after Engineering expansion', 10000);
  snapshot = await treeSnapshot(selector);
  check('LTR ArrowRight expands Engineering and exposes Platform', snapshot?.allTreeItems >= 5, snapshot?.allTreeItems);
  await click(`(() => { const item=[...document.querySelectorAll(${JSON.stringify(selector)}+' li[role=\"treeitem\"]')].find(x=>x.querySelector('.item-content')?.innerText?.trim().startsWith('Engineering')); return item?.querySelector(':scope > .layout .item-content'); })()`, 'Engineering branch selection');
  const expectedPathStatus = mode === 'wasm' ? 'Opened path: Engineering' : 'Opened Engineering';
  await waitFor(`document.querySelector(${JSON.stringify(statusSelector)})?.innerText?.trim() === ${JSON.stringify(expectedPathStatus)}`, 'pointer branch selection callback', 10000);
  check('pointer selection of Engineering invokes OnPathSelected', (await evaluate(`document.querySelector(${JSON.stringify(statusSelector)}).innerText`)).trim() === expectedPathStatus);
  await evaluate(`(() => { const item=[...document.querySelectorAll(${JSON.stringify(selector)}+' li[role=\"treeitem\"]')].find(x=>x.querySelector('.item-content')?.innerText?.trim().startsWith('Engineering')); item?.focus(); return !!item; })()`);
  await key('ArrowRight','ArrowRight',39);
  await waitFor(`(() => { const item=[...document.querySelectorAll(${JSON.stringify(selector)}+' li[role=\"treeitem\"]')].find(x=>x.querySelector('.item-content')?.innerText?.trim().startsWith('Platform')); return !!item; })()`, 'Platform reappears after reopening Engineering', 10000);

  await click(`(() => { const item=[...document.querySelectorAll(${JSON.stringify(selector)}+' li[role="treeitem"]')].find(x=>x.querySelector('.item-content')?.innerText?.trim().startsWith('Platform')); return item?.querySelector(':scope > .layout button.expander'); })()`, 'Platform disclosure button');
  await waitFor(`[...document.querySelectorAll(${JSON.stringify(selector)}+' li[role="treeitem"]')].some(x=>x.querySelector('.item-content')?.innerText?.trim().startsWith('API gateway'))`, 'API gateway after Platform expansion', 10000);

  await click(`(() => { const item=[...document.querySelectorAll(${JSON.stringify(selector)}+' li[role=\"treeitem\"]')].find(x=>x.querySelector('.item-content')?.innerText?.trim().startsWith('API gateway')); return item?.querySelector(':scope > .layout .item-content'); })()`, 'API gateway leaf selection');
  await waitFor(`document.querySelector(${JSON.stringify(statusSelector)})?.innerText?.includes('Engineering/Platform/API gateway')`, 'pointer leaf selection callback with the complete path', 10000);
  check('pointer selection of API gateway invokes OnItemSelected with its full path', (await evaluate(`document.querySelector(${JSON.stringify(statusSelector)}).innerText`)).includes('Engineering/Platform/API gateway'));
  const selectionClass = await evaluate(`(() => { const item=[...document.querySelectorAll(${JSON.stringify(selector)}+' li[role="treeitem"]')].find(x=>x.querySelector('.item-content')?.innerText?.trim().startsWith('API gateway')); return item?.querySelector('.item-content > div')?.className ?? ''; })()`);
  check('leaf selection is visibly represented', selectionClass.includes('bg-3') || selectionClass.includes('selected'), selectionClass);
  await click(`(() => { const item=[...document.querySelectorAll(${JSON.stringify(selector)}+' li[role="treeitem"]')].find(x=>x.querySelector('.item-content')?.innerText?.trim().startsWith('API gateway')); return item?.querySelector(':scope > .layout .item-content'); })()`, 'API gateway pointer deselection');
  await waitFor(`document.querySelector(${JSON.stringify(statusSelector)})?.innerText?.includes('Selection cleared')`, 'deselect callback when reactivating selected leaf', 10000);
  check('second activation clears the selection', (await evaluate(`document.querySelector(${JSON.stringify(statusSelector)}).innerText`)).includes('Selection cleared'));
  await screenshot('expanded-selection');

  const readSelector = mode === 'wasm' ? '.mt-4 small' : '#server-provider-reads';
  const beforeReads = Number(await evaluate(`Number(document.querySelector(${JSON.stringify(readSelector)})?.innerText.match(/\\d+/)?.[0] ?? 0)`));
  await click(mode === 'wasm' ? "[...document.querySelectorAll('button')].find(button => button.innerText.trim().includes('Add sample document'))" : "document.querySelector('#server-add-document')", 'add document action');
  if (mode === 'server')
    await click("document.querySelector('#server-refresh')", 'worker-thread refresh action');
  const dynamicVisible = await waitFor(`document.querySelector(${JSON.stringify(selector)})?.innerText?.includes('Architecture decision record')`, 'new provider item after RefreshAsync', 12000).catch(() => false);
  const afterReads = Number(await evaluate(`Number(document.querySelector(${JSON.stringify(readSelector)})?.innerText.match(/\\d+/)?.[0] ?? 0)`));
  check('RefreshAsync reloads changed child provider data', dynamicVisible && afterReads > beforeReads, { beforeReads, afterReads, visible: dynamicVisible });
  await screenshot('refreshed');

  await cdp('Emulation.setDeviceMetricsOverride', { width:320, height:800, deviceScaleFactor:1, mobile:true });
  await delay(250);
  const narrow = await evaluate(`(() => ({ viewport:document.documentElement.clientWidth, document:document.documentElement.scrollWidth, body:document.body.scrollWidth, tree:document.querySelector(${JSON.stringify(selector)})?.getBoundingClientRect().width, offenders:[...document.body.querySelectorAll('*')].map(el=>({tag:el.tagName.toLowerCase(),id:el.id,cls:typeof el.className==='string'?el.className:'',left:Math.round(el.getBoundingClientRect().left*100)/100,right:Math.round(el.getBoundingClientRect().right*100)/100,width:Math.round(el.getBoundingClientRect().width*100)/100,scrollWidth:el.scrollWidth,clientWidth:el.clientWidth})).filter(x=>x.right>321 || x.left < -1 || x.scrollWidth>x.clientWidth+2).slice(0,30) }))()`);
  check('320px viewport does not create document-level horizontal overflow', narrow.document <= narrow.viewport + 1 && narrow.body <= narrow.viewport + 1, narrow);
  await evaluate("document.documentElement.dir='rtl'");
  await delay(150);
  const rtlDirection = await evaluate(`getComputedStyle(document.querySelector(${JSON.stringify(selector)})).direction`);
  check('Tree inherits RTL direction from host document', rtlDirection === 'rtl', rtlDirection);
  await cdp('Emulation.setEmulatedMedia', { features:[{name:'forced-colors',value:'active'},{name:'prefers-reduced-motion',value:'reduce'}] });
  const emulation = await evaluate("({ forced:matchMedia('(forced-colors: active)').matches, reduced:matchMedia('(prefers-reduced-motion: reduce)').matches })");
  check('browser forced-colors and reduced-motion emulation are active', emulation.forced && emulation.reduced, emulation);
  await screenshot('rtl-narrow-forced-colors');
  await cdp('Emulation.setEmulatedMedia', { features:[] });
  await evaluate("document.documentElement.dir='ltr'");
  await cdp('Emulation.setDeviceMetricsOverride', { width:1280, height:900, deviceScaleFactor:1, mobile:false });

  report.finishedAt = new Date().toISOString();
} catch (error) {
  report.fatalError = error.stack ?? error.message;
  report.finishedAt = new Date().toISOString();
  console.error(error);
} finally {
  report.consoleErrors = [...new Set(report.consoleErrors)];
  report.summary = { passed:report.assertions.filter((item)=>item.passed).length, failed:report.assertions.filter((item)=>!item.passed).length, total:report.assertions.length };
  await mkdir(path.dirname(output), { recursive:true });
  await writeFile(`${output}.json`, `${JSON.stringify(report,null,2)}\n`);
  try { socket?.close(); } catch {}
  try { chrome?.kill('SIGTERM'); } catch {}
  await delay(250);
  if (profile) await rm(profile,{recursive:true,force:true}).catch(()=>{});
}
console.log(`\n${mode} acceptance: ${report.summary.passed}/${report.summary.total} passed, ${report.summary.failed} failed`);
console.log(`Evidence: ${output}.json`);
if (report.summary.failed>0 || report.fatalError || report.consoleErrors.length || report.pageExceptions.length || report.failedResponses.length) process.exitCode=1;
