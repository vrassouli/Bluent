#!/usr/bin/env node
/** Bluent v3 #462 real browser MenuList consumer regression probe. */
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
if (!['WASM', 'SERVER'].includes(mode)) throw new Error('Usage: probe_v3_menulist_consumers.mjs [WASM|Server] [chrome|edge]');
if (!['chrome', 'edge'].includes(engine)) throw new Error('Browser must be chrome or edge');
const browserPath = engine === 'chrome'
  ? (process.env.CHROME_PATH || (process.platform === 'win32' ? 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe' : '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'))
  : (process.env.EDGE_PATH || (process.platform === 'win32' ? 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe' : '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge'));
if (!existsSync(browserPath)) throw new Error(`${engine} executable not found: ${browserPath}`);
const work = mkdtempSync(join(tmpdir(), 'bluent-v3-menulist-462-'));
const output = join(work, 'evidence'); mkdirSync(output, { recursive: true });
const checks = []; const exceptions = []; let app; let browser; let browserProfile; let cdp; let hostUrl; let port;
const report = { issue: 462, scope: 'Real MenuList consumers: Menu, Toolbar, TabList Overflow, DockContainer, DrawingCanvas.', mode, browser: engine, platform: `${process.platform}-${process.arch}`, node: process.version, timestamp: new Date().toISOString(), checks, exceptions };
const check = (name, pass, observed = undefined) => { checks.push({ name, pass: !!pass, ...(observed === undefined ? {} : { observed }) }); if (!pass) console.error(`[${engine}/${mode}] FAIL: ${name}${observed === undefined ? '' : ` ${JSON.stringify(observed)}`}`); };
const poll = async (fn, description, timeout = 30000) => { const end = Date.now() + timeout; let last; while (Date.now() < end) { try { const result = await fn(); if (result) return result; } catch (error) { last = error; } await sleep(180); } throw new Error(`Timeout: ${description}${last ? ` (${last.message})` : ''}`); };
const freePort = async () => new Promise((resolvePort, reject) => { const server = createServer(); server.once('error', reject); server.listen(0, '127.0.0.1', () => { const value = server.address().port; server.close(() => resolvePort(value)); }); });
const launch = (exe, args, cwd = root, env = process.env) => { const child = spawn(exe, args, { cwd, env, windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'] }); let tail = ''; for (const stream of [child.stdout, child.stderr]) stream?.on('data', chunk => tail = (tail + String(chunk)).slice(-7000)); child.tail = () => tail; return child; };
const waitForClose = async (child, ms = 5000) => { if (!child || child.exitCode !== null || child.signalCode !== null) return true; return await new Promise(resolveDone => { let settled = false; const done = value => { if (settled) return; settled = true; child.off('close', onClose); clearTimeout(timer); resolveDone(value); }; const onClose = () => done(true); const timer = setTimeout(() => done(false), ms); timer.unref?.(); child.once('close', onClose); }); };
const stop = async child => { if (!child || child.exitCode !== null || child.signalCode !== null) return true; if (process.platform === 'win32' && child.pid) { const exited = waitForClose(child, 7000); await new Promise(done => { const killer = spawn('taskkill.exe', ['/PID', String(child.pid), '/T', '/F'], { windowsHide: true, stdio: 'ignore' }); killer.once('error', done); killer.once('close', done); setTimeout(done, 3500).unref(); }); return await exited; } child.kill('SIGTERM'); let exited = await waitForClose(child, 2500); if (!exited) { child.kill('SIGKILL'); exited = await waitForClose(child, 2500); } return exited; };
const stopBrowserProfile = async profile => {
  if (process.platform !== 'win32' || !profile) return true;
  const escaped = profile.replace(/'/g, "''");
  const script = `$profile='${escaped}'; for($attempt=0;$attempt -lt 12;$attempt++){ $owned=@(Get-CimInstance Win32_Process -ErrorAction SilentlyContinue | Where-Object { $_.ProcessId -ne $PID -and $_.CommandLine -and $_.CommandLine.Contains($profile) }); if($owned.Count -eq 0){ exit 0 }; foreach($process in $owned){ Stop-Process -Id $process.ProcessId -Force -ErrorAction SilentlyContinue }; Start-Sleep -Milliseconds 150 }; $remaining=@(Get-CimInstance Win32_Process -ErrorAction SilentlyContinue | Where-Object { $_.ProcessId -ne $PID -and $_.CommandLine -and $_.CommandLine.Contains($profile) }); if($remaining.Count -eq 0){ exit 0 }; exit 1`;
  const cleaner = spawn('powershell.exe', ['-NoLogo','-NoProfile','-NonInteractive','-Command',script], { windowsHide:true, stdio:'ignore' });
  return await new Promise(resolveClean => { let settled=false; const finish=value=>{ if(settled)return; settled=true; clearTimeout(timer); resolveClean(value); }; const timer=setTimeout(()=>{ cleaner.kill(); finish(false); },10000); cleaner.once('close',code=>finish(code===0)); cleaner.once('error',()=>finish(false)); });
};
class CDP {
  constructor(url) { this.ws = new WebSocket(url); this.sequence = 0; this.pending = new Map(); this.exceptions = []; this.consoleErrors = []; this.networkErrors = []; }
  async open() { await new Promise((resolveOpen, rejectOpen) => { this.ws.addEventListener('open', resolveOpen, { once: true }); this.ws.addEventListener('error', rejectOpen, { once: true }); }); this.ws.addEventListener('message', event => { const value = JSON.parse(String(event.data)); if (value.method === 'Runtime.exceptionThrown') { this.exceptions.push(value.params.exceptionDetails.exception?.description || value.params.exceptionDetails.text); return; } if (value.method === 'Log.entryAdded' && ['error', 'warning'].includes(value.params.entry.level)) { this.consoleErrors.push({ level: value.params.entry.level, text: value.params.entry.text }); return; } if (value.method === 'Network.responseReceived' && value.params.response.status >= 400) { this.networkErrors.push({ url: value.params.response.url, status: value.params.response.status }); return; } if (value.method === 'Network.loadingFailed') { this.networkErrors.push({ errorText: value.params.errorText, requestId: value.params.requestId }); return; } const pending = this.pending.get(value.id); if (!pending) return; clearTimeout(pending.timer); this.pending.delete(value.id); value.error ? pending.reject(new Error(JSON.stringify(value.error))) : pending.resolve(value.result || {}); }); }
  send(method, params = {}) { const id = ++this.sequence; return new Promise((resolveResult, rejectResult) => { const timer = setTimeout(() => { this.pending.delete(id); rejectResult(new Error(`CDP timeout: ${method}`)); }, 20000); this.pending.set(id, { resolve: resolveResult, reject: rejectResult, timer }); this.ws.send(JSON.stringify({ id, method, params })); }); }
  async evaluate(expression) { const result = await this.send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }); if (result.exceptionDetails) throw new Error(result.exceptionDetails.exception?.description || result.exceptionDetails.text || 'Runtime.evaluate failed'); return result.result?.value; }
  async click(selector, within = 'document') {
    let stage = 'resolve-hit-target';
    let point;
    try {
      point = await this.evaluate(`(() => {const root=${within};const el=root.querySelector(${JSON.stringify(selector)});if(!el)return null;el.scrollIntoView({block:'center',behavior:'instant'});const r=el.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2,h=document.elementFromPoint(x,y);return h&&(h===el||el.contains(h))?{x,y,rect:{left:r.left,top:r.top,width:r.width,height:r.height},hit:h.outerHTML.slice(0,500),target:el.outerHTML.slice(0,700)}:null;})()`);
      if (!point) throw new Error(`No hit-tested target for ${selector} in ${within}`);
      stage = 'mouseMoved';
      await this.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: point.x, y: point.y, button: 'none' });
      stage = 'mousePressed';
      await this.send('Input.dispatchMouseEvent', { type: 'mousePressed', x: point.x, y: point.y, button: 'left', buttons: 1, clickCount: 1 });
      stage = 'mouseReleased';
      await this.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: point.x, y: point.y, button: 'left', buttons: 0, clickCount: 1 });
      await sleep(250);
    } catch (error) {
      throw new Error(`Real pointer click ${selector} failed at ${stage}: ${error?.message || String(error)}; point=${JSON.stringify(point)}`);
    }
  }
  async clickText(selector, text, within = 'document') { const point = await this.evaluate(`(() => {const root=${within};const el=[...root.querySelectorAll(${JSON.stringify(selector)})].find(x=>x.textContent.trim()===${JSON.stringify(text)});if(!el)return null;el.scrollIntoView({block:'center',behavior:'instant'});const r=el.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2,h=document.elementFromPoint(x,y);return h&&(h===el||el.contains(h))?{x,y}:null;})()`); if (!point) throw new Error(`No hit-tested target for ${selector} text '${text}'`); await this.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: point.x, y: point.y, button: 'none' }); await this.send('Input.dispatchMouseEvent', { type: 'mousePressed', x: point.x, y: point.y, button: 'left', buttons: 1, clickCount: 1 }); await this.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: point.x, y: point.y, button: 'left', buttons: 0, clickCount: 1 }); await sleep(250); }
  async key(key, code, vk, text = undefined) { const common = { key, code, windowsVirtualKeyCode: vk, nativeVirtualKeyCode: vk }; await this.send('Input.dispatchKeyEvent', { type: 'keyDown', ...common, ...(text === undefined ? {} : { text }) }); await this.send('Input.dispatchKeyEvent', { type: 'keyUp', ...common }); await sleep(160); }
  async screenshot(name) { const shot = await this.send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true, fromSurface: true }); writeFileSync(join(output, name), Buffer.from(shot.data, 'base64')); }
  close() { try { this.ws.close(); } catch { } }
}
const openMenuState = String.raw`(() => [...document.querySelectorAll('.bui-popover-surface.show:not(.hidden)')].map(surface => {const menu=surface.querySelector('[role="menu"]');if(!menu)return null;const items=[...menu.querySelectorAll('[role="menuitem"]')].filter(item=>item.closest('[role="menu"]')===menu);return {surfaceId:surface.id,menuId:menu.id,role:menu.getAttribute('role'),label:menu.getAttribute('aria-label'),labelledBy:menu.getAttribute('aria-labelledby'),items:items.map(item=>({text:item.textContent.trim(),disabled:item.getAttribute('aria-disabled')})),activeInside:menu.contains(document.activeElement),activeText:document.activeElement?.textContent?.trim()||'',activeId:document.activeElement?.id||''};}).filter(Boolean))()`;
const getOpenMenu = async (predicate = () => true, description = 'a visible MenuList') => poll(async () => { const menus = await cdp.evaluate(openMenuState); return menus.find(predicate) || null; }, description);
const assertMenuHasItemsAndKeyboard = async (name, predicate, expectedItem) => {
  const menu = await getOpenMenu(predicate, `${name}: visible role=menu`);
  const containsExpected = menu.items.some(item => item.text === expectedItem);
  check(`${name} renders one semantic MenuList and expected command`, menu.role === 'menu' && menu.items.length > 0 && containsExpected, menu);
  const before = await cdp.evaluate(`(() => {const surface=document.getElementById(${JSON.stringify(menu.surfaceId)});const menu=surface?.querySelector('[role="menu"]');const active=document.activeElement;return {focusEvents:window.__menuConsumerFocusEvents||[],focused:active?.outerHTML?.slice(0,900),focusedTag:active?.tagName,focusedId:active?.id,focusedClass:active?.className,focusedText:active?.textContent?.trim(),activeMenuItem:active?.closest('[role="menuitem"]')?.outerHTML?.slice(0,500),surfaces:[...document.querySelectorAll('.bui-popover-surface.show:not(.hidden)')].map(x=>({id:x.id,menu:x.querySelector('[role="menu"]')?.getAttribute('aria-label'),expanded:document.querySelector('#'+CSS.escape(x.id.replace(/_surface$/, '')))?.getAttribute('aria-expanded')})),triggerStates:[...document.querySelectorAll('[aria-haspopup="menu"]')].map(x=>({id:x.id,text:x.textContent.trim(),expanded:x.getAttribute('aria-expanded')}))};})()`);
  await cdp.key('ArrowDown', 'ArrowDown', 40);
  const nav = await cdp.evaluate(`(() => {const surface=document.getElementById(${JSON.stringify(menu.surfaceId)});const menu=surface?.querySelector('[role="menu"]');const items=menu?[...menu.querySelectorAll('[role="menuitem"]')].filter(x=>x.closest('[role="menu"]')===menu):[];const active=document.activeElement;return {focusInside:!!menu&&menu.contains(active),activeText:active?.textContent?.trim()||'',activeIndex:items.indexOf(active),count:items.length,focusTag:active?.tagName,focusId:active?.id,focusClass:active?.className,focusOuter:active?.outerHTML?.slice(0,900),activeMenuItem:active?.closest('[role="menuitem"]')?.outerHTML?.slice(0,500),surfaces:[...document.querySelectorAll('.bui-popover-surface.show:not(.hidden)')].map(x=>({id:x.id,menu:x.querySelector('[role="menu"]')?.getAttribute('aria-label')})),triggerStates:[...document.querySelectorAll('[aria-haspopup="menu"]')].map(x=>({id:x.id,text:x.textContent.trim(),expanded:x.getAttribute('aria-expanded')}))};})()`);
  check(`${name} begins with focus inside its menu surface`, menu.activeInside, before);
  check(`${name} participates in shared ArrowDown menu focus navigation`, nav.focusInside && nav.count > 0 && nav.activeIndex >= 0, {before,after:nav});
  await sleep(350);
  const retained = await cdp.evaluate(`(() => {const surface=document.getElementById(${JSON.stringify(menu.surfaceId)});const menu=surface?.querySelector('[role="menu"]');const active=document.activeElement;return {focusInside:!!menu&&menu.contains(active),activeId:active?.id||'',activeText:active?.textContent?.trim()||'',activeClass:active?.className||'',surfaceClass:surface?.className||'',focusCalls:(window.__menuConsumerFocusCalls||[]).slice(-12)};})()`);
  check(`${name} retains focus inside its detached menu after host mutations`, retained.focusInside, retained);
  await cdp.screenshot(`${name.toLowerCase().replace(/[^a-z0-9]+/g,'-')}-${mode.toLowerCase()}.png`);
  await cdp.evaluate(`window.__menuConsumerEscapeCase=${JSON.stringify(name)};window.__menuConsumerKeyEvents=[];`);
  await cdp.key('Escape', 'Escape', 27);
  try {
    await poll(async () => cdp.evaluate(`(() => {const surface=document.getElementById(${JSON.stringify(menu.surfaceId)});return !surface||surface.classList.contains('hidden')||!surface.classList.contains('show');})()`), `${name} closes with Escape`);
  } catch (error) {
    let diagnostic;
    try {
      diagnostic = await cdp.evaluate(`(() => {
        const describe = node => node ? {tag:node.tagName,id:node.id,className:typeof node.className==='string'?node.className:'',text:node.textContent?.trim()?.slice(0,180),role:node.getAttribute('role'),ariaLabel:node.getAttribute('aria-label'),expanded:node.getAttribute('aria-expanded'),controls:node.getAttribute('aria-controls'),outerHTML:node.outerHTML?.slice(0,900)} : null;
        const active=document.activeElement;
        return {
          caseName:window.__menuConsumerEscapeCase,
          active:describe(active),
          activeMenu:describe(active?.closest?.('[role="menu"]')),
          activeSurface:describe(active?.closest?.('.bui-popover-surface')),
          targetSurface:(() => {const surface=document.getElementById(${JSON.stringify(menu.surfaceId)});return surface?{id:surface.id,className:surface.className,hidden:surface.classList.contains('hidden'),show:surface.classList.contains('show'),display:getComputedStyle(surface).display,visibility:getComputedStyle(surface).visibility,html:surface.outerHTML.slice(0,2400)}:null;})(),
          surfaces:[...document.querySelectorAll('.bui-popover-surface')].map(x=>({id:x.id,className:x.className,hidden:x.classList.contains('hidden'),show:x.classList.contains('show'),display:getComputedStyle(x).display,menu:x.querySelector('[role="menu"]')?.id||null})),
          triggers:[...document.querySelectorAll('[aria-haspopup="menu"],.overflow-button')].map(describe),
          overflowRoots:[...document.querySelectorAll('.overflow')].map(x=>({id:x.id,html:x.outerHTML.slice(0,1200)})),
          keyEvents:window.__menuConsumerKeyEvents||[],
          focusEvents:(window.__menuConsumerFocusEvents||[]).slice(-24),
          focusCalls:(window.__menuConsumerFocusCalls||[]).slice(-30)
        };
      })()`);
    } catch (snapshotError) { diagnostic={snapshotError:snapshotError?.stack||String(snapshotError)}; }
    report.escapeFailures ??= [];
    report.escapeFailures.push({name,error:error?.stack||String(error),diagnostic});
    throw new Error(`${error?.message||String(error)}; Escape diagnostic=${JSON.stringify(diagnostic)}`);
  }
  return menu;
};

try {
  port = await freePort(); hostUrl = `http://127.0.0.1:${port}`;
  const route = mode === 'SERVER' ? '/compatibility/menulist-consumers-server' : '/quality/menulist-consumers'; const url = hostUrl + route;
  if (mode === 'SERVER') { const published = join(work, 'published'); execFileSync('dotnet', ['publish', 'src/Bluent.UI.Demo.SSR/Bluent.UI.Demo.SSR.csproj', '--configuration', 'Release', '--no-restore', '--nologo', '--output', published, '-v', 'quiet'], { cwd: root, windowsHide: true, timeout: 300000, stdio: 'pipe' }); app = launch('dotnet', ['Bluent.UI.Demo.SSR.dll'], published, { ...process.env, ASPNETCORE_ENVIRONMENT: 'Production', ASPNETCORE_URLS: hostUrl }); }
  else { execFileSync('dotnet', ['build', 'src/Bluent.UI.Demo/Bluent.UI.Demo.csproj', '--configuration', 'Debug', '--no-restore', '--nologo', '--verbosity', 'quiet'], { cwd: root, windowsHide: true, timeout: 300000, stdio: 'pipe' }); app = launch('dotnet', ['run', '--project', 'src/Bluent.UI.Demo/Bluent.UI.Demo.csproj', '--configuration', 'Debug', '--no-launch-profile', '--no-restore', '--no-build', '--urls', hostUrl], root, { ...process.env, ASPNETCORE_ENVIRONMENT: 'Development', ASPNETCORE_URLS: hostUrl }); }
  await poll(async () => { if (app.exitCode !== null) throw new Error(`Demo host exited: ${app.tail()}`); const response = await fetch(url, { signal: AbortSignal.timeout(1500) }).catch(() => null); return response?.ok === true; }, `Demo ${mode} host ${url}`);
  browserProfile = join(work, 'browser');
  const profile = browserProfile;
  // Chrome's Windows launcher can detach when stdout/stderr are piped. Keep
  // the browser process directly attached, matching the other CDP probes.
  browser = spawn(browserPath, ['--headless=new', '--no-sandbox', '--disable-gpu', '--disable-extensions', '--no-first-run', '--no-default-browser-check', '--remote-debugging-port=0', '--remote-allow-origins=*', `--user-data-dir=${profile}`, 'about:blank'], { cwd: root, env: process.env, windowsHide: true, stdio: 'ignore' });
  browser.tail = () => '';
  const debugPort = Number(await poll(() => { const file = join(profile, 'DevToolsActivePort'); if (existsSync(file)) return readFileSync(file, 'utf8').trim().split(/\r?\n/)[0]; if (browser.exitCode !== null) throw new Error(`Browser exited: ${browser.tail()}`); return null; }, 'Chrome DevTools port', 25000));
  const targets = await (await fetch(`http://127.0.0.1:${debugPort}/json/list`)).json(); const tab = targets.find(x => x.type === 'page' && x.webSocketDebuggerUrl); if (!tab) throw new Error('No Chrome DevTools page target found');
  cdp = new CDP(tab.webSocketDebuggerUrl); await cdp.open(); await cdp.send('Page.enable'); await cdp.send('Runtime.enable'); await cdp.send('Accessibility.enable'); await cdp.send('Log.enable'); await cdp.send('Network.enable'); await cdp.send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 1100, deviceScaleFactor: 1, mobile: false }); await cdp.send('Page.navigate', { url });
  await poll(async () => cdp.evaluate(mode === 'SERVER' ? `document.querySelector('#menulist-consumers-server-ready')?.getAttribute('data-ready')==='true' && !!document.querySelector('[data-testid="menulist-consumer-probe"]')` : `document.querySelector('[data-testid="menulist-consumer-probe"]')?.querySelector('h1')?.textContent?.trim()==='MenuList consumer compatibility probe'`), 'MenuList consumer fixture mounted', 90000);
  await poll(async () => cdp.evaluate(`document.querySelectorAll('#menulist-consumer-overflow_overflow > .overflow-items > .tab-item').length === 6`), 'all six TabList direct tab items finish registering', 30000);
  // Overflow initializes on the first interactive render, which can precede
  // late child registration in InteractiveServer. Exercise its real ResizeObserver
  // path after the tabs exist so the measurement is deterministic across renderers.
  await cdp.evaluate(`(() => { const root=document.getElementById('menulist-consumer-overflow_overflow'); if(!root) return false; for(const [name,value] of [['width','177px'],['min-width','177px'],['max-width','177px'],['flex','0 0 177px']]) root.style.setProperty(name,value,'important'); return true; })()`);
  await sleep(120);
  await cdp.evaluate(`(() => { const root=document.getElementById('menulist-consumer-overflow_overflow'); if(!root) return false; for(const [name,value] of [['width','176px'],['min-width','176px'],['max-width','176px'],['flex','0 0 176px']]) root.style.setProperty(name,value,'important'); return true; })()`);
  await sleep(180);
  await cdp.evaluate(`(() => {window.__menuConsumerFocusEvents=[];window.__menuConsumerKeyEvents=[];window.__menuConsumerFocusCalls=[];if(!window.__menuConsumerNativeFocus){window.__menuConsumerNativeFocus=HTMLElement.prototype.focus;HTMLElement.prototype.focus=function(...args){window.__menuConsumerFocusCalls.push({time:performance.now(),target:{tag:this.tagName,id:this.id,text:this.textContent?.trim()?.slice(0,100),className:typeof this.className==='string'?this.className:'',ariaLabel:this.getAttribute('aria-label')},stack:new Error().stack});return window.__menuConsumerNativeFocus.apply(this,args);};}document.addEventListener('keydown',event=>{if(event.key==='Escape')window.__menuConsumerKeyEvents.push({phase:'capture',time:performance.now(),trusted:event.isTrusted,defaultPrevented:event.defaultPrevented,target:event.target?.outerHTML?.slice(0,500),active:document.activeElement?.outerHTML?.slice(0,500)});},true);document.addEventListener('keydown',event=>{if(event.key==='Escape')window.__menuConsumerKeyEvents.push({phase:'bubble',time:performance.now(),trusted:event.isTrusted,defaultPrevented:event.defaultPrevented,target:event.target?.outerHTML?.slice(0,500),active:document.activeElement?.outerHTML?.slice(0,500)});});document.addEventListener('focusin',event=>{const target=event.target;window.__menuConsumerFocusEvents.push({type:'in',time:performance.now(),id:target?.id||'',tag:target?.tagName||'',text:target?.textContent?.trim?.()||'',className:typeof target?.className==='string'?target.className:'',menuId:target?.closest?.('[role=menu]')?.id||'',surfaceId:target?.closest?.('.bui-popover-surface')?.id||''});});document.addEventListener('focusout',event=>{const target=event.target;window.__menuConsumerFocusEvents.push({type:'out',time:performance.now(),id:target?.id||'',tag:target?.tagName||'',text:target?.textContent?.trim?.()||'',className:typeof target?.className==='string'?target.className:'',menuId:target?.closest?.('[role=menu]')?.id||'',surfaceId:target?.closest?.('.bui-popover-surface')?.id||''});});return true;})()`);
  const fixture = await cdp.evaluate(`(() => ({sections:[...document.querySelectorAll('[data-testid^="consumer-"]')].map(x=>x.dataset.testid),buttons:[...document.querySelectorAll('[data-testid="menulist-consumer-probe"] button')].map(x=>({text:x.textContent.trim(),id:x.id,cls:x.className,aria:x.getAttribute('aria-label'),popup:x.getAttribute('aria-haspopup'),icons:[...x.querySelectorAll('i,span')].map(i=>i.className).filter(Boolean).slice(0,3)})),tabOverflow:(()=>{const root=document.querySelector('#menulist-consumer-overflow_overflow');const items=root?.querySelector(':scope > .overflow-items')??root;return {root:root?.outerHTML.slice(0,1800),itemsContainer:items?.outerHTML.slice(0,1200),directTabCount:items?.querySelectorAll(':scope > .tab-item').length??0,overflowing:[...items?.querySelectorAll(':scope > .overflowing')??[]].map(x=>x.textContent.trim()),clientWidth:root?.clientWidth,scrollWidth:root?.scrollWidth,computedWidth:root?getComputedStyle(root).width:null,flex:root?getComputedStyle(root).flex:null,minWidth:root?getComputedStyle(root).minWidth:null,items:[...items?.querySelectorAll(':scope > .tab-item')??[]].map(x=>({text:x.textContent.trim(),width:x.getBoundingClientRect().width,flex:getComputedStyle(x).flex,minWidth:getComputedStyle(x).minWidth}))};})()}))()`);
  report.fixture = fixture;
  await cdp.screenshot('consumer-fixture-before-interaction.png');
  check('fixture mounts real Menu, Toolbar, TabList Overflow, Dock and Drawing consumers', ['consumer-menu','consumer-toolbar','consumer-overflow','consumer-dock','consumer-drawing'].every(x => fixture.sections.includes(x)), fixture);
  check('TabList Overflow mounts all six direct tabs before measurement', fixture.tabOverflow.directTabCount === 6, fixture.tabOverflow);
  check('TabList Overflow fixture pins a 176px root and 120px tab basis', fixture.tabOverflow.clientWidth === 176 && fixture.tabOverflow.computedWidth === '176px' && fixture.tabOverflow.items?.[0]?.width === 120 && fixture.tabOverflow.items?.[0]?.flex === '0 0 120px', fixture.tabOverflow);
  check('TabList Overflow hides trailing tabs and exposes its overflow trigger', (fixture.tabOverflow.overflowing?.length ?? 0) > 0 && !!fixture.tabOverflow.root?.includes('overflow-button'), fixture.tabOverflow);

  await cdp.click('button[aria-label=\"Open menu\"]', 'document.querySelector("[data-testid=\\"consumer-toolbar\\"]")');
  await assertMenuHasItemsAndKeyboard('Toolbar consumer', x => x.items.some(item => item.text === 'Document 1'), 'Document 1');

  await cdp.click('.overflow-button', 'document.querySelector("[data-testid=\\"consumer-overflow\\"]")');
  await assertMenuHasItemsAndKeyboard('Overflow consumer', x => x.items.some(item => item.text === 'Documents'), 'Documents');

  await cdp.clickText('button', 'Add dynamic panel', 'document.querySelector("[data-testid=\\"consumer-dock\\"]")');
  await poll(async () => cdp.evaluate(`!![...document.querySelectorAll('[data-testid="consumer-dock"] button')].find(x=>x.textContent.trim()==='Activate dynamic panel' && !x.disabled)`), 'Dock dynamic panel becomes activatable');
  await cdp.clickText('button', 'Activate dynamic panel', 'document.querySelector("[data-testid=\\"consumer-dock\\"]")');
  await poll(async () => cdp.evaluate(`!!document.querySelector('[data-testid="consumer-dock"] .bui-dock-container.open')`), 'Dock dynamic panel activates');
  const dockButtons = await cdp.evaluate(`(() => [...document.querySelectorAll('[data-testid="consumer-dock"] .bui-dock-container.open button')].map(x=>({text:x.textContent.trim(),aria:x.getAttribute('aria-label'),cls:x.className,describedBy:x.getAttribute('aria-describedby')})))()`);
  check('Dock activates a panel with a real action header', dockButtons.length >= 2, dockButtons);
  await cdp.click('button[aria-haspopup=\"menu\"]', 'document.querySelector("[data-testid=\\"consumer-dock\\"] .bui-dock-container.open .header")');
  await assertMenuHasItemsAndKeyboard('Dock consumer', x => x.items.some(item => ['Pinned','Floating'].includes(item.text)), 'Pinned');

  const drawingButtons = await cdp.evaluate(`(() => {const root=document.querySelector('[data-testid="consumer-drawing"]');return [...root.querySelectorAll('button')].map(x=>({text:x.textContent.trim(),id:x.id,cls:x.className,icons:[...x.querySelectorAll('[class]')].map(y=>y.className).filter(c=>String(c).toLowerCase().includes('line')||String(c).toLowerCase().includes('thickness')).slice(0,5)}));})()`);
  check('Drawing consumer exposes its LineThickness dropdown command', drawingButtons.some(x => x.icons.some(c => String(c).toLowerCase().includes('thickness'))), drawingButtons);
  await cdp.click('button:has([class*="line_thickness"])', 'document.querySelector("[data-testid=\\"consumer-drawing\\"]")');
  await assertMenuHasItemsAndKeyboard('Drawing consumer', x => x.items.some(item => item.text === '0') && x.items.some(item => item.text === '5'), '0');

  await cdp.clickText('button', 'File actions');
  await assertMenuHasItemsAndKeyboard('Menu consumer', x => x.label === 'File commands', 'New document');

  // The Debug WebAssembly host probes this optional dotnet-browser-tools
  // endpoint for Hot Reload. It is not shipped with the standalone demo host;
  // record but exclude only this exact, known development-only 404. Every other
  // console warning/error and failed application request remains a failure.
  const knownHotReloadMiss = cdp.networkErrors.filter(x =>
    String(x.url || '').endsWith('/_framework/dotnet-browser-tools/hot-reload-settings.json') && x.status === 404);
  const applicationNetworkErrors = cdp.networkErrors.filter(x => !knownHotReloadMiss.includes(x));
  const knownHotReloadConsole404 = knownHotReloadMiss.length > 0
    ? cdp.consoleErrors.filter(x => x.level === 'error' && x.text === 'Failed to load resource: the server responded with a status of 404 (Not Found)')
    : [];
  const unexpectedConsoleErrors = cdp.consoleErrors.filter(x => !knownHotReloadConsole404.includes(x));
  report.focusCalls = await cdp.evaluate('window.__menuConsumerFocusCalls || []');
  report.hostUrl = hostUrl; report.url = url; report.runtimeExceptions = cdp.exceptions;
  report.consoleErrors = cdp.consoleErrors; report.networkErrors = cdp.networkErrors;
  report.ignoredKnownDiagnostics = knownHotReloadMiss.map(x => ({ ...x, reason: 'Optional dotnet Hot Reload settings endpoint is not served by standalone Debug WASM host.' }));
  check('no browser JavaScript exceptions across MenuList consumers', cdp.exceptions.length === 0, cdp.exceptions);
  check('no browser console warnings/errors across MenuList consumers', unexpectedConsoleErrors.length === 0, unexpectedConsoleErrors);
  check('no failed application network requests across MenuList consumers', applicationNetworkErrors.length === 0, applicationNetworkErrors);
} catch (error) { report.error = error?.stack || String(error); report.appTail = app?.tail?.() || ''; console.error(report.error); }
finally {
  cdp?.close(); const browserStopped = await stop(browser); const browserProfileStopped = await stopBrowserProfile(browserProfile); const appStopped = await stop(app); report.cleanup = { browserRootStopped: browserStopped, browserProfileStopped, appStopped }; report.summary = { passed: checks.filter(x => x.pass).length, failed: checks.filter(x => !x.pass).length };
  const outputFile = join(output, `menulist-consumers-${mode.toLowerCase()}-${engine}.json`); writeFileSync(outputFile, JSON.stringify(report, null, 2));
  console.log(JSON.stringify({ summary: report.summary, cleanup: report.cleanup, output: outputFile, checks: checks.filter(x => !x.pass), error: report.error, appTail: report.appTail, focusCalls: report.focusCalls }, null, 2));
  if (process.env.BLUENT_V3_EVIDENCE_DIR) { const destination = join(resolve(process.env.BLUENT_V3_EVIDENCE_DIR), `${mode.toLowerCase()}-${engine}`); mkdirSync(destination, { recursive: true }); for (const file of [outputFile, ...['menu-consumer','toolbar-consumer','overflow-consumer','dock-consumer','drawing-consumer'].map(x => join(output, `${x}-${mode.toLowerCase()}.png`)).filter(existsSync)]) writeFileSync(join(destination, file.split(/[\\/]/).pop()), readFileSync(file)); }
  const browserTreeStopped = process.platform === 'win32' ? browserProfileStopped : browserStopped;
  if (report.summary.failed === 0 && !report.error && browserTreeStopped && appStopped) { try { rmSync(work, { recursive: true, force: true, maxRetries: 8, retryDelay: 250 }); } catch (error) { report.cleanupWarning = `${error?.code || 'cleanup'}: ${error?.message || String(error)}`; console.warn(`Evidence retained after cleanup warning: ${work}`); } } else console.warn(`Consumer evidence retained: ${work}; cleanup=${JSON.stringify(report.cleanup)}`);
}
if (report.error || report.summary.failed > 0) process.exitCode = 1;
