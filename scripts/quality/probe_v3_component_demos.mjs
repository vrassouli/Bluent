#!/usr/bin/env node
// Issue #421: verify real Blazor WASM direct navigation and full refresh for
// every public-candidate route represented in COMPONENT-DEMO-ROUTE-LEDGER.json.
// A 200 SPA shell is not a pass: each route must render a page-specific marker.
import { spawn, execFileSync } from 'node:child_process';
import { mkdtemp, readFile, mkdir, writeFile, rm } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { createServer } from 'node:net';
import { setTimeout as wait } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';

const root = resolve(fileURLToPath(new URL('../../', import.meta.url)));
const origin = (process.env.BLUENT_DEMO_ORIGIN || process.argv[2] || 'http://127.0.0.1:5189').replace(/\/$/, '');
const chromePath = process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const limit = Number.parseInt(process.env.BLUENT_DEMO_PROBE_LIMIT || '0', 10);
const offset = Number.parseInt(process.env.BLUENT_DEMO_PROBE_OFFSET || '0', 10);
const refreshEnabled = process.env.BLUENT_DEMO_PROBE_REFRESH !== 'false';
const renderModeFilter = process.env.BLUENT_DEMO_PROBE_MODE || 'wasm';
const evidenceDir = resolve(process.env.BLUENT_DEMO_EVIDENCE_DIR || join(root, 'docs/v3/quality/evidence/issue-421/runtime'));
const ledgerFile = join(root, 'docs/v3/quality/COMPONENT-DEMO-ROUTE-LEDGER.json');
if (!existsSync(chromePath)) throw new Error(`Chrome not found: ${chromePath}`);

const checks = [], signals = [], expectedSignals = [], websocketHandshakes = [], websocketRequests = new Map(), pending = new Map();
let socket, browser, profile, nextId = 0;
const check = (name, pass, detail = {}) => { checks.push({ name, pass: !!pass, detail }); console.log(`${pass ? 'PASS' : 'FAIL'} ${name}`); };
const sleep = ms => wait(ms);

async function port() {
  return await new Promise((resolvePort, reject) => {
    const server = createServer(); server.once('error', reject);
    server.listen(0, '127.0.0.1', () => {
      const p = server.address().port;
      server.close(error => error ? reject(error) : resolvePort(p));
    });
  });
}
async function poll(fn, label, timeout = 25000) {
  const end = Date.now() + timeout; let last;
  while (Date.now() < end) {
    try { const result = await fn(); if (result) return result; } catch (e) { last = String(e); }
    await sleep(180);
  }
  throw new Error(`Timeout: ${label}${last ? ` (${last})` : ''}`);
}
function cdp(method, params = {}) {
  const id = ++nextId;
  return new Promise((resolveResult, reject) => {
    const timer = setTimeout(() => { pending.delete(id); reject(new Error(`CDP timeout: ${method}`)); }, 20000);
    pending.set(id, { resolve: value => { clearTimeout(timer); resolveResult(value); }, reject: error => { clearTimeout(timer); reject(error); } });
    socket.send(JSON.stringify({ id, method, params }));
  });
}
async function js(expression) {
  const result = await cdp('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
  if (result.exceptionDetails) throw new Error(result.exceptionDetails.exception?.description || result.exceptionDetails.text);
  return result.result?.value;
}
function plainText(value) { return value.replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim(); }
function markerFrom(source) {
  const showcase = source.match(/<ShowcaseHeader\b[\s\S]*?\bTitle="([^"@]+)"/i);
  if (showcase) return { kind: 'text', value: plainText(showcase[1]) };
  const heading = source.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i);
  if (heading && !/@[({]/.test(heading[1])) {
    const value = plainText(heading[1]); if (value) return { kind: 'text', value };
  }
  const title = source.match(/<PageTitle>([\s\S]*?)<\/PageTitle>/i);
  if (title && !/@[({]/.test(title[1])) {
    const value = plainText(title[1]); if (value) return { kind: 'title', value };
  }
  const aria = source.match(/aria-label="([^"@]+)"/i);
  return aria ? { kind: 'aria', value: aria[1] } : { kind: 'heading', value: '' };
}
async function pageState(marker) {
  return await js(`(() => {
    const norm=s=>String(s||'').replace(/\\s+/g,' ').trim().toLowerCase();
    const body=document.body?.innerText||''; const main=document.querySelector('main')||document.body;
    const h1s=[...document.querySelectorAll('h1')].map(e=>e.innerText.trim()).filter(Boolean);
    const expected=${JSON.stringify(marker.value)}, kind=${JSON.stringify(marker.kind)};
    let found=false;
    if(kind==='text') found=norm(body).includes(norm(expected));
    else if(kind==='aria') found=[...main.querySelectorAll('[aria-label]')].some(e=>norm(e.getAttribute('aria-label'))===norm(expected));
    else if(kind==='title') found=norm(document.title).includes(norm(expected));
    else found=h1s.length>0 || (main.innerText||'').trim().length>30;
    const error=document.querySelector('#blazor-error-ui');
    return {href:location.href,title:document.title,ready:document.readyState,h1s,markerFound:found,expected,kind,
      bodyLength:body.length,errorVisible:!!error&&getComputedStyle(error).display!=='none'};
  })()`);
}
async function openMdiDocument(item) {
  await poll(() => websocketHandshakes.some(entry => entry.status === 101 && entry.url?.includes('/_blazor')), 'InteractiveServer SignalR WebSocket handshake', 20000);
  if (!item.names.some(name => ['MdiTab','MdiTabList','MdiTabToolbarItem'].includes(name))) return { circuitConnected: true, interaction: 'not-applicable' };
  const point = await js(`(() => {
    const button=[...document.querySelectorAll('button')].find(e=>e.innerText.trim()==='Open Document 1');
    if(!button) return null;
    const r=button.getBoundingClientRect();
    if(r.width<=0 || r.height<=0) return null;
    return {x:r.x+r.width/2,y:r.y+r.height/2};
  })()`);
  if (!point) throw new Error('Open Document 1 button was not visible after the server circuit connected.');
  await cdp('Input.dispatchMouseEvent',{type:'mouseMoved',x:point.x,y:point.y});
  await cdp('Input.dispatchMouseEvent',{type:'mousePressed',x:point.x,y:point.y,button:'left',clickCount:1});
  await cdp('Input.dispatchMouseEvent',{type:'mouseReleased',x:point.x,y:point.y,button:'left',clickCount:1});
  return await poll(async()=>{
    const state=await js(`({text:document.body?.innerText||'',selected:document.body?.innerText?.includes('doc1_id')||false})`);
    return state.selected ? state : false;
  }, 'MDI document opened through live SignalR circuit', 20000);
}

async function openRoute(route, marker, refresh) {
  if (refresh) await cdp('Page.reload', { ignoreCache: true });
  else await cdp('Page.navigate', { url: origin + route });
  return await poll(async () => {
    const s = await pageState(marker);
    return s.ready === 'complete' && s.markerFound && !s.errorVisible ? s : false;
  }, `${refresh ? 'refresh' : 'direct'} ${route}`, 30000);
}
async function cleanup() {
  try { socket?.close(); } catch {}
  try { browser?.kill('SIGTERM'); } catch {}
  if (profile) await rm(profile, { recursive: true, force: true }).catch(() => {});
}

try {
  await mkdir(evidenceDir, { recursive: true });
  const ledger = JSON.parse(await readFile(ledgerFile, 'utf8'));
  const rows = ledger.families.filter(r => r.classification === 'public-candidate' && r.route && r.pageExists);
  const grouped = new Map();
  for (const row of rows) {
    const current = grouped.get(row.route) || []; current.push(row); grouped.set(row.route, current);
  }
  const cases = [];
  for (const [route, routeRows] of grouped) {
    const preferred = routeRows.find(r => r.status === 'dedicated-route-direct-api-verified') || routeRows[0];
    const source = await readFile(join(root, preferred.pageFile), 'utf8');
    const renderMode = /@rendermode\s+InteractiveServer\b/.test(source) ? 'InteractiveServer' : /@rendermode\s+InteractiveWebAssembly\b/.test(source) ? 'InteractiveWebAssembly' : /@rendermode\s+InteractiveAuto\b/.test(source) ? 'InteractiveAuto' : 'HostDefault';
    cases.push({ route, names: routeRows.map(r => r.markupName), pageFile: preferred.pageFile, marker: markerFrom(source), renderMode });
  }
  cases.sort((a,b) => a.route.localeCompare(b.route));
  const excludedRoutes = cases.filter(item => renderModeFilter === 'wasm' ? item.renderMode === 'InteractiveServer' : item.renderMode !== 'InteractiveServer');
  const eligible = cases.filter(item => renderModeFilter === 'wasm' ? item.renderMode !== 'InteractiveServer' : item.renderMode === 'InteractiveServer');
  const selected = eligible.slice(Math.max(0, offset), limit > 0 ? Math.max(0, offset) + limit : undefined);

  const debugPort = await port();
  profile = await mkdtemp(join(tmpdir(), 'bluent-issue421-chrome-'));
  browser = spawn(chromePath, ['--headless=new','--no-sandbox','--disable-gpu','--no-first-run','--no-default-browser-check',
    '--disable-extensions','--disable-background-networking',`--remote-debugging-port=${debugPort}`,'--remote-allow-origins=*',
    `--user-data-dir=${profile}`,'about:blank'], { stdio:'ignore' });
  const version = await poll(async () => {
    const response = await fetch(`http://127.0.0.1:${debugPort}/json/version`);
    return response.ok ? response.json() : false;
  }, 'Chrome remote debugging');
  const targets = await (await fetch(`http://127.0.0.1:${debugPort}/json/list`)).json();
  const target = targets.find(t => t.type === 'page' && t.webSocketDebuggerUrl);
  if (!target) throw new Error('Chrome page target missing');
  socket = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((resolveSocket,reject) => { socket.addEventListener('open',resolveSocket,{once:true}); socket.addEventListener('error',reject,{once:true}); });
  socket.addEventListener('message', event => {
    const m=JSON.parse(String(event.data));
    if(m.id&&pending.has(m.id)){const p=pending.get(m.id);pending.delete(m.id);m.error?p.reject(new Error(JSON.stringify(m.error))):p.resolve(m.result||{});}
    if(m.method==='Runtime.exceptionThrown') signals.push({type:'Exception',text:m.params?.exceptionDetails?.text||''});
    if(m.method==='Runtime.consoleAPICalled'&&m.params?.type==='error') signals.push({type:'ConsoleError',text:(m.params.args||[]).map(x=>x.value||x.description||'').join(' ').slice(0,400)});
    if(m.method==='Network.responseReceived'&&m.params?.response?.status>=400){
      const r=m.params.response,path=new URL(r.url).pathname;
      if(path==='/_framework/dotnet-browser-tools/hot-reload-settings.json' && r.status===404) return;
      if(r.status===404 && path==='/assets/avatars/missing-profile-image.jpg') expectedSignals.push({type:'ExpectedImageFallback404',url:r.url,reason:'Avatars showcase deliberately requests a missing image to demonstrate fallback to initials.'});
      else signals.push({type:'HTTP',status:r.status,url:r.url});
    }
    if(m.method==='Network.loadingFailed') signals.push({type:'Network',detail:m.params?.errorText||''});
    if(m.method==='Network.webSocketCreated' && String(m.params?.url||'').includes('/_blazor')) { websocketRequests.set(m.params.requestId,m.params.url); websocketHandshakes.push({requestId:m.params.requestId,url:m.params.url,created:true}); }
    if(m.method==='Network.webSocketHandshakeResponseReceived') { const url=websocketRequests.get(m.params?.requestId); if(url?.includes('/_blazor')) websocketHandshakes.push({requestId:m.params.requestId,url,status:m.params.response?.status}); }
  });
  await cdp('Page.enable'); await cdp('Runtime.enable'); await cdp('Network.enable');
  await cdp('Emulation.setDeviceMetricsOverride',{width:1440,height:1000,deviceScaleFactor:1,mobile:false});
  const rootResponse=await fetch(origin+'/components');
  check('Demo host SPA entry responds',rootResponse.ok,{status:rootResponse.status});
  await cdp('Page.navigate',{url:origin+'/components'});
  const directory=await poll(()=>js(`({title:document.title,heading:[...document.querySelectorAll('h1')].map(x=>x.innerText).find(Boolean),body:document.body?.innerText?.slice(0,2000),ready:document.readyState})`).then(s=>s.ready==='complete'&&s.heading? s:false),'Component Directory hydration',30000);
  check('Component Directory renders on the selected Demo host',!!directory,directory);
  const accordionSummary = await js(`(() => {
    const card = [...document.querySelectorAll('.component-directory-card')]
      .find(element => element.querySelector('h2')?.innerText.trim() === 'Accordion');
    if (!card) return null;
    const label = [...card.querySelectorAll('dt')].find(element => element.innerText.trim() === 'API coverage / consumer surface');
    return label?.nextElementSibling?.innerText.trim() || null;
  })()`);
  check('Component Directory separates direct and inherited API counts',
    accordionSummary === '3 direct / 8 inherited · 0 callbacks',
    { expected: '3 direct / 8 inherited · 0 callbacks', actual: accordionSummary });
  const ownerComposition = await js(`(() => {
    const read = (name) => {
      const card = [...document.querySelectorAll('.component-directory-card')]
        .find(element => element.querySelector('h2')?.innerText.trim() === name);
      if (!card) return null;
      const status = card.querySelector('.component-directory-status')?.innerText.trim() || null;
      const label = [...card.querySelectorAll('dt')]
        .find(element => element.innerText.trim() === 'API coverage / consumer surface');
      return { status, consumerSurface: label?.nextElementSibling?.innerText.trim() || null };
    };
    return { dialog: read('Dialog'), mdiTab: read('MdiTab') };
  })()`);
  check('Dialog directory entry shows its public service consumer API',
    ownerComposition?.dialog?.status === 'Owner composition · contextual Demo' &&
      ownerComposition.dialog.consumerSurface === 'Consumer surface · IDialogService',
    ownerComposition?.dialog);
  check('MdiTab directory entry shows its public parent composition',
    ownerComposition?.mdiTab?.status === 'Owner composition · contextual Demo' &&
      ownerComposition.mdiTab.consumerSurface === 'Consumer surface · MdiTabList / MDI workspace',
    ownerComposition?.mdiTab);
  await cdp('Emulation.setDeviceMetricsOverride', { width: 320, height: 900, deviceScaleFactor: 1, mobile: true });
  await sleep(350);
  const mobileDirectory = await js(`(() => {
    const card = [...document.querySelectorAll('.component-directory-card')]
      .find(element => element.querySelector('h2')?.innerText.trim() === 'Accordion');
    const label = card && [...card.querySelectorAll('dt')].find(element => element.innerText.trim() === 'API coverage / consumer surface');
    const summary = label?.nextElementSibling;
    return {
      viewportWidth: window.innerWidth,
      documentWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
      cardWidth: card?.getBoundingClientRect().width || 0,
      summaryText: summary?.innerText.trim() || null,
      horizontalOverflow: document.documentElement.scrollWidth > document.documentElement.clientWidth
    };
  })()`);
  check('Component Directory reflows at 320px without horizontal overflow',
    mobileDirectory?.viewportWidth === 320 &&
      mobileDirectory.documentWidth <= 320 &&
      mobileDirectory.cardWidth > 0 &&
      mobileDirectory.summaryText === '3 direct / 8 inherited · 0 callbacks' &&
      !mobileDirectory.horizontalOverflow,
    mobileDirectory);
  await cdp('Emulation.setDeviceMetricsOverride', { width: 1440, height: 1000, deviceScaleFactor: 1, mobile: false });

  const started=Date.now(),results=[];
  for(const item of selected){
    let direct=null,refresh=null,error=null;
    let directInteraction=null,refreshInteraction=null;
    try {
      direct=await openRoute(item.route,item.marker,false);
      if(renderModeFilter==='server') directInteraction=await openMdiDocument(item);
      if(refreshEnabled) {
        refresh=await openRoute(item.route,item.marker,true);
        if(renderModeFilter==='server') refreshInteraction=await openMdiDocument(item);
      }
    }
    catch(e){error=String(e);}
    const pass=!!direct&&(!refreshEnabled||!!refresh)&&
      (renderModeFilter!=='server'||(!!directInteraction&&(!refreshEnabled||!!refreshInteraction)));
    results.push({...item,direct,refresh,directInteraction,refreshInteraction,pass,error});
    check(`direct ${item.route}`,!!direct,direct||error);
    if(refreshEnabled) check(`refresh ${item.route}`,!!refresh,refresh||error);
    if(results.length%15===0) console.log(`PROGRESS ${results.length}/${selected.length}`);
  }
  const uniqueSignals=[...new Map(signals.map(s=>[JSON.stringify(s),s])).values()];
  const report={schemaVersion:1,issue:421,branch:execFileSync('git',['branch','--show-current'],{cwd:root,encoding:'utf8'}).trim(),commit:execFileSync('git',['rev-parse','HEAD'],{cwd:root,encoding:'utf8'}).trim(),
    origin,browser:version.Browser,renderMode:renderModeFilter==='wasm'?'Debug WebAssembly local Demo host':'Debug InteractiveServer SSR host',renderModeFilter,eligibleRouteCount:eligible.length,excludedRoutes,websocketHandshakes,startedAt:new Date(started).toISOString(),durationMs:Date.now()-started,
    candidateRows:rows.length,distinctRoutesInInventory:grouped.size,offset,limit:limit||null,refreshChecked:refreshEnabled,routes:results,checks,signals:uniqueSignals,expectedSignals,
    summary:{routesPassed:results.filter(x=>x.pass).length,routesFailed:results.filter(x=>!x.pass).length,directPassed:results.filter(x=>x.direct).length,refreshPassed:results.filter(x=>x.refresh).length,checkPassed:checks.filter(x=>x.pass).length,checkCount:checks.length}};
  const output=join(evidenceDir,`${renderModeFilter}-chrome-route-refresh-${String(offset).padStart(3,'0')}-${String(offset + results.length).padStart(3,'0')}.json`);
  await writeFile(output,JSON.stringify(report,null,2)+'\n');
  console.log(`RESULT ${report.summary.routesPassed}/${results.length} routes; ${report.summary.checkPassed}/${report.summary.checkCount} assertions; ${uniqueSignals.length} runtime signals`);
  console.log(`EVIDENCE ${output}`);
  if(report.summary.routesFailed||uniqueSignals.length)process.exitCode=1;
  if(renderModeFilter==='server' && selected.length && !websocketHandshakes.some(item=>item.status===101 && item.url?.includes('/_blazor'))) { console.error('No InteractiveServer /_blazor WebSocket handshake (101) was observed.'); process.exitCode=1; }
} finally { await cleanup(); }
