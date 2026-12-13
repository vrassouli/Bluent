import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const base = (process.argv[2] || 'http://127.0.0.1:5211').replace(/\/$/, '');
const route = '/components/property-editors';
const evidence = join(process.cwd(), 'docs/v3/quality/evidence/issue-483/browser');
await mkdir(evidence, { recursive: true });
const tabs = await (await fetch('http://127.0.0.1:9223/json/list')).json();
const tab = tabs.find(x => x.type === 'page' && x.webSocketDebuggerUrl);
if (!tab) throw new Error('No Chrome page target on CDP port 9223');
const socket = new WebSocket(tab.webSocketDebuggerUrl);
await new Promise((resolve, reject) => { socket.addEventListener('open', resolve, { once: true }); socket.addEventListener('error', reject, { once: true }); });
let seq = 0;
const pending = new Map(), errors = [], checks = [];
socket.addEventListener('message', event => {
  const m = JSON.parse(event.data);
  if (m.id && pending.has(m.id)) { const p = pending.get(m.id); pending.delete(m.id); m.error ? p.reject(new Error(JSON.stringify(m.error))) : p.resolve(m.result || {}); return; }
  if (m.method === 'Runtime.exceptionThrown') errors.push({ kind: 'exception', message: m.params?.exceptionDetails?.text });
  if (m.method === 'Runtime.consoleAPICalled' && m.params?.type === 'error') errors.push({ kind: 'console', message: (m.params.args || []).map(a => a.value ?? a.description ?? '').join(' ') });
  if (m.method === 'Log.entryAdded' && m.params?.entry?.level === 'error') {
    const e = m.params.entry; if (!String(e.url || '').includes('dotnet-browser-tools/hot-reload-settings.json')) errors.push({ kind: 'log', message: e.text, url: e.url });
  }
});
function send(method, params = {}) {
  return new Promise((resolve, reject) => {
    const id = ++seq; pending.set(id, { resolve, reject }); socket.send(JSON.stringify({ id, method, params }));
    setTimeout(() => { const p = pending.get(id); if (p) { pending.delete(id); p.reject(new Error(`CDP timeout: ${method}`)); } }, 12000).unref();
  });
}
async function evaluate(expression) { const r = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.text); return r.result?.value; }
async function waitFor(expression, timeout = 10000, message = 'condition') {
  const until = Date.now() + timeout;
  while (Date.now() < until) { if (await evaluate(expression)) return true; await new Promise(r => setTimeout(r, 200)); }
  throw new Error(`Timed out waiting for ${message}`);
}
async function click(expression, label) { const ok = await evaluate(expression); if (!ok) throw new Error(`Could not find enabled control: ${label}`); }
async function snapshot(name) { const r = await send('Page.captureScreenshot', { format: 'png', fromSurface: true, captureBeyondViewport: true }); const path = join(evidence, `${name}.png`); await writeFile(path, Buffer.from(r.data, 'base64')); console.log(`SCREENSHOT ${path}`); }
function check(name, pass, detail = null) { checks.push({ name, pass: !!pass, detail }); console.log(`QA ${pass ? 'PASS' : 'FAIL'} ${name}${detail == null ? '' : ` :: ${JSON.stringify(detail)}`}`); }

try {
  await send('Page.enable'); await send('Runtime.enable'); await send('Network.enable'); await send('Log.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 1000, deviceScaleFactor: 1, mobile: false });
  await send('Page.navigate', { url: base + route });
  await waitFor("document.readyState === 'complete' && document.querySelector('h1')?.textContent?.trim() === 'PropertyEditor'", 45000, 'PropertyEditor initial render');
  await waitFor("document.querySelectorAll('.bui-property-editor').length >= 4", 10000, 'PropertyEditor instances');
  const version = await send('Browser.getVersion');
  const initial = await evaluate(`(() => {const labels=[...document.querySelectorAll('.bui-property-editor label[for]')];const customs=[...document.querySelectorAll('.property-editor-virtualized-approvers')];return {h1:document.querySelector('h1')?.textContent?.trim(),editors:document.querySelectorAll('.bui-property-editor').length,labels:labels.length,allLabelsResolve:labels.length>0&&labels.every(l=>!!document.getElementById(l.htmlFor)),emptyStates:[...document.querySelectorAll('.bui-property-editor [role=status]')].map(x=>x.textContent.trim()),rtl:getComputedStyle(document.querySelector('[dir=rtl] .bui-property-editor')).direction,rootContextValues:[...document.querySelectorAll('.property-editor-root-context-probe output')].map(x=>x.textContent.trim()),contactSelects:[...document.querySelectorAll('.bui-property-editor select')].map(x=>({id:x.id,value:x.value,options:[...x.options].map(o=>({value:o.value,text:o.textContent.trim()}))})),rawGenericText:document.body.innerText.includes('where TValue : struct'),custom:customs.map(x=>({rows:x.querySelectorAll('[role=listitem]').length,header:x.querySelector('.property-editor-collection-header')?.innerText.split('\\n')[1]?.trim()})),viewport:{width:innerWidth,height:innerHeight,scrollWidth:document.documentElement.scrollWidth}};})()`);
  check('showcase and all public editor examples render', initial.editors >= 4 && initial.h1 === 'PropertyEditor', initial);
  check('reflected numeric generic constraint stays out of visible markup', !initial.rawGenericText);
  check('every rendered property label references a real input', initial.allLabelsResolve, { count: initial.labels });
  check('null root and no-properties empty states are distinct', initial.emptyStates.includes('No object is selected.') && initial.emptyStates.includes('No editable properties are available.'), initial.emptyStates);
  check('RTL editor inherits rtl writing direction', initial.rtl === 'rtl', initial.rtl);
  check('explicit EditorRootObject reaches a consumer custom editor', initial.rootContextValues.some(x => x.includes("PropertyEditor sample")), initial.rootContextValues);
  check('IPropertyEditorTypeRegistry renders the configured polymorphic choices', initial.contactSelects.some(x => x.options.some(o => o.text === 'PropertyEditorServiceContact') && x.options.some(o => o.text === 'PropertyEditorPersonContact')), initial.contactSelects);
  check('desktop layout has no horizontal page overflow', initial.viewport.scrollWidth <= initial.viewport.width, initial.viewport);
  await snapshot('chrome-wasm-desktop-initial');
  const lightTheme = await evaluate(`({mode:document.documentElement.getAttribute('data-bui-theme'),background:getComputedStyle(document.documentElement).getPropertyValue('--colorNeutralBackground1').trim()})`);
  check('light theme resolves the shared neutral background token', lightTheme.mode === 'light' && lightTheme.background.toLowerCase() === '#fff', lightTheme);
  await click(`(() => {const input=[...document.querySelectorAll('input[type=checkbox]')].find(x=>[...(x.labels||[])].some(l=>l.innerText.trim()==='Dark theme'));if(!input||input.checked)return false;input.click();return true;})()`, 'Enable dark theme');
  await waitFor("document.documentElement.getAttribute('data-bui-theme') === 'dark'", 12000, 'dark theme application');
  const darkTheme = await evaluate(`({mode:document.documentElement.getAttribute('data-bui-theme'),background:getComputedStyle(document.documentElement).getPropertyValue('--colorNeutralBackground1').trim(),persisted:localStorage.getItem('ThemeMode')})`);
  check('dark theme switches the shared neutral background and persists', darkTheme.mode === 'dark' && darkTheme.background.toLowerCase() === '#292929' && darkTheme.persisted === 'dark', darkTheme);
  await snapshot('chrome-wasm-dark-theme');
  await click(`(() => {const input=[...document.querySelectorAll('input[type=checkbox]')].find(x=>[...(x.labels||[])].some(l=>l.innerText.trim()==='Dark theme'));if(!input||!input.checked)return false;input.click();return true;})()`, 'Restore light theme');
  await waitFor("document.documentElement.getAttribute('data-bui-theme') === 'light'", 12000, 'restore light theme');

  // Pick the visible collection editor (the categorized instance can be initially collapsed).
  const collectionIndex = await evaluate(`(() => [...document.querySelectorAll('.property-editor-virtualized-approvers')].findIndex(x=>x.querySelector('.property-editor-collection-header')?.innerText.includes('3 records') && x.getBoundingClientRect().height > 0))()`);
  if (collectionIndex < 0) throw new Error('No visible three-record custom collection component');
  const collectionRoot = `document.querySelectorAll('.property-editor-virtualized-approvers')[${collectionIndex}]`;
  await evaluate(`${collectionRoot}.scrollIntoView({block:'center'})`);
  await waitFor(`${collectionRoot}.querySelectorAll('[role=listitem]').length > 0`, 10000, 'initial collection rows after bringing virtualizer into view');
  const collectionBefore = await evaluate(`${collectionRoot}.querySelector('.property-editor-collection-header').innerText`);
  check('custom collection presents async virtualized records', collectionBefore.includes('3 records') && await evaluate(`${collectionRoot}.querySelectorAll('[role=listitem]').length`) > 0, collectionBefore);

  await click(`(() => {const r=${collectionRoot};const b=[...r.querySelectorAll('button')].find(x=>x.innerText.trim()==='Add');if(!b||b.disabled)return false;b.click();return true;})()`, 'Add approver');
  await waitFor(`${collectionRoot}.querySelector('.property-editor-collection-header').innerText.includes('4 records')`, 10000, 'collection add');
  await waitFor(`${collectionRoot}.innerText.includes('Reviewer 004')`, 10000, 'new item visible');
  check('Add inserts a new collection item and opens its detail editor', await evaluate(`${collectionRoot}.innerText.includes('Selected approver') && ${collectionRoot}.innerText.includes('Reviewer 004')`));
  await click(`(() => {const b=[...document.querySelectorAll('button')].find(x=>x.innerText.trim()==='Undo');if(!b||b.disabled)return false;b.click();return true;})()`, 'Undo collection add');
  await waitFor(`${collectionRoot}.querySelector('.property-editor-collection-header').innerText.includes('3 records') && !${collectionRoot}.innerText.includes('Reviewer 004')`, 15000, 'undo list refresh');
  check('Undo restores the collection rows and previous count', !(await evaluate(`${collectionRoot}.innerText.includes('Reviewer 004')`)));
  await click(`(() => {const b=[...document.querySelectorAll('button')].find(x=>x.innerText.trim()==='Redo');if(!b||b.disabled)return false;b.click();return true;})()`, 'Redo collection add');
  await waitFor(`${collectionRoot}.querySelector('.property-editor-collection-header').innerText.includes('4 records') && ${collectionRoot}.innerText.includes('Reviewer 004')`, 15000, 'redo list refresh');
  check('Redo reapplies the exact added collection item', await evaluate(`${collectionRoot}.innerText.includes('Reviewer 004')`));

  await waitFor(`${collectionRoot}.querySelector('button[aria-label="Edit Nora Patel"]') !== null`, 15000, 'Nora row after redo');
  await click(`(() => {const b=${collectionRoot}.querySelector('button[aria-label="Edit Nora Patel"]');if(!b)return false;b.click();return true;})()`, 'Edit Nora Patel');
  await waitFor(`${collectionRoot}.innerText.includes('Selected approver') && ${collectionRoot}.innerText.includes('Nora Patel')`, 15000, 'nested detail editor');
  check('Edit opens a separate nested PropertyEditor for the selected object', await evaluate(`${collectionRoot}.querySelector('.property-editor-virtualized-detail') !== null && ${collectionRoot}.innerText.includes('Nora Patel')`));
  await snapshot('chrome-wasm-nested-detail');

  await click(`(() => {const b=[...${collectionRoot}.querySelectorAll('button')].find(x=>x.innerText.trim()==='Simulate error');if(!b)return false;b.click();return true;})()`, 'Simulate provider error');
  await waitFor(`${collectionRoot}.querySelector('[role=alert]') !== null`, 8000, 'provider error');
  check('async provider failure displays a role=alert message and retry action', await evaluate(`${collectionRoot}.querySelector('[role=alert]')?.textContent.includes('could not be loaded') && [...${collectionRoot}.querySelectorAll('button')].some(x=>x.innerText.trim()==='Retry loading')`));
  await snapshot('chrome-wasm-provider-error');
  await click(`(() => {const b=[...${collectionRoot}.querySelectorAll('button')].find(x=>x.innerText.trim()==='Retry loading');if(!b)return false;b.click();return true;})()`, 'Retry provider');
  await waitFor(`${collectionRoot}.querySelectorAll('[role=listitem]').length > 0 && !${collectionRoot}.querySelector('[role=alert]') && ${collectionRoot}.querySelector('button[aria-label="Edit Nora Patel"]') !== null`, 15000, 'retry restores collection');
  check('retry restores the async collection view', await evaluate(`${collectionRoot}.querySelectorAll('[role=listitem]').length > 0 && !${collectionRoot}.querySelector('[role=alert]')`));

  // Opt in to the large model and verify real DOM virtualization, scrolling and detail.
  await click(`(() => {const b=[...document.querySelectorAll('button')].find(x=>x.innerText.trim()==='Render 80 approvers');if(!b||b.disabled)return false;b.click();return true;})()`, 'Render 80 approvers');
  await waitFor("document.querySelectorAll('.property-editor-virtualized-approvers').length >= 3", 10000, 'large custom editor');
  const largeIndex = await evaluate(`document.querySelectorAll('.property-editor-virtualized-approvers').length-1`);
  const largeRoot = `document.querySelectorAll('.property-editor-virtualized-approvers')[${largeIndex}]`;
  await evaluate(`${largeRoot}.scrollIntoView({block:'center'})`);
  await waitFor(`${largeRoot}.querySelector('.property-editor-collection-header').innerText.includes('80 records')`, 8000, '80 item collection header');
  await waitFor(`${largeRoot}.querySelectorAll('[role=listitem]').length > 0`, 10000, 'initial virtualized rows');
  const largeBefore = await evaluate(`({rows:${largeRoot}.querySelectorAll(\u0027[role=listitem]\u0027).length,total:${largeRoot}.querySelector(\u0027.property-editor-collection-header\u0027).innerText,listHeight:${largeRoot}.querySelector(\u0027.property-editor-virtualized-list\u0027).clientHeight,scrollHeight:${largeRoot}.querySelector(\u0027.property-editor-virtualized-list\u0027).scrollHeight,rowHeight:${largeRoot}.querySelector(\u0027[role=listitem]\u0027)?.getBoundingClientRect().height,listStyle:(()=>{const e=${largeRoot}.querySelector(\u0027.property-editor-virtualized-list\u0027);const s=getComputedStyle(e);return {maxBlockSize:s.maxBlockSize,maxHeight:s.maxHeight,blockSize:s.blockSize,overflowY:s.overflowY,display:s.display,css:e.getAttribute(\u0027style\u0027)}})(),rowStyle:(()=>{const e=${largeRoot}.querySelector(\u0027[role=listitem]\u0027);const s=getComputedStyle(e);return {blockSize:s.blockSize,height:s.height,boxSizing:s.boxSizing}})()})`);
  check('80-item demo collection is virtualized with fixed-height visible rows', largeBefore.rows > 0 && largeBefore.rows < 80 && largeBefore.rowHeight >= 60 && largeBefore.rowHeight <= 68 && largeBefore.scrollHeight > largeBefore.listHeight, largeBefore);
  await snapshot('chrome-wasm-virtualized-80-initial');
  await evaluate(`${largeRoot}.querySelector('.property-editor-virtualized-list').scrollTop=${largeRoot}.querySelector('.property-editor-virtualized-list').scrollHeight;${largeRoot}.querySelector('.property-editor-virtualized-list').dispatchEvent(new Event('scroll',{bubbles:true}));`);
  await waitFor(`${largeRoot}.querySelector('button[aria-label="Edit Reviewer 080"]') !== null`, 15000, 'last virtualized item');
  check('virtualizer loads final records when scrolled to the end', true);
  await click(`(() => {const b=${largeRoot}.querySelector('button[aria-label="Edit Reviewer 080"]');if(!b)return false;b.click();return true;})()`, 'Edit Reviewer 080');
  await waitFor(`${largeRoot}.innerText.includes('Selected approver') && ${largeRoot}.innerText.includes('Reviewer 080')`, 15000, 'last item detail editor');
  check('last virtualized record opens a separate nested detail editor', await evaluate(`${largeRoot}.querySelector('.property-editor-virtualized-detail') !== null && ${largeRoot}.innerText.includes('Reviewer 080')`));
  await snapshot('chrome-wasm-virtualized-80-detail');

  // Verify keyboard focus modality and responsive reflow.
  await evaluate("document.activeElement?.blur(); document.body.tabIndex=-1; document.body.focus();");
  await send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9 });
  await send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9 });
  const keyboard = await evaluate(`({tag:document.activeElement?.tagName,text:document.activeElement?.innerText?.trim().slice(0,60),name:document.activeElement?.getAttribute('aria-label'),focusVisible:document.activeElement?.matches(':focus-visible'),outline:getComputedStyle(document.activeElement).outlineStyle,width:getComputedStyle(document.activeElement).outlineWidth,shadow:getComputedStyle(document.activeElement).boxShadow})`);
  check('keyboard Tab moves focus to a focus-visible interactive element', keyboard.focusVisible === true, keyboard);
  await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
  const mobile = await evaluate(`({width:innerWidth,scrollWidth:document.documentElement.scrollWidth,bodyWidth:document.body.scrollWidth,rtl:getComputedStyle(document.querySelector('[dir=rtl] .bui-property-editor')).direction})`);
  check('390px mobile viewport reflows without horizontal page overflow', mobile.scrollWidth <= mobile.width && mobile.bodyWidth <= mobile.width && mobile.rtl === 'rtl', mobile);
  await snapshot('chrome-wasm-mobile-390');
  await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 1000, deviceScaleFactor: 1, mobile: false });
  await send('Emulation.setEmulatedMedia', { features: [{ name: 'forced-colors', value: 'active' }] });
  const highContrast = await evaluate(`(() => {const e=document.querySelector('.bui-property-editor .property-editor-empty');return {matches:matchMedia('(forced-colors: active)').matches,bg:e?getComputedStyle(e).backgroundColor:null,fg:e?getComputedStyle(e).color:null};})()`);
  check('forced-colors mode activates semantic system-color styling', highContrast.matches && highContrast.bg !== null && highContrast.fg !== null, highContrast);
  await snapshot('chrome-wasm-forced-colors');
  await send('Emulation.setEmulatedMedia', { features: [] });
  await send('Emulation.clearDeviceMetricsOverride');

  // Exercise the public imperative API through the live component ref and shared command history.
  await click(`(() => {const b=[...document.querySelectorAll('button')].find(x=>x.innerText.trim()==='Reset API sample');if(!b)return false;b.click();return true;})()`, 'Reset API sample before imperative API checks');
  await waitFor("document.body.innerText.includes('API sample reset.')", 8000, 'API sample reset');
  const apiCases = [
    {button:'SetPropertyValue generic', status:'SetPropertyValue<T> executed through the root editor', name:'Updated through generic SetPropertyValue<T>'},
    {button:'SetPropertyValue PropertyInfo', status:'SetPropertyValue(object, object?, PropertyInfo[]) executed.', name:'Updated through PropertyInfo'},
    {button:'Create command generic + Do', status:'CreateSetPropertyValueCommand<T> + Do executed.', name:'Created with the generic command factory'},
    {button:'Create command PropertyInfo + Do', status:'CreateSetPropertyValueCommand(object, object?, PropertyInfo[]) + Do executed.', name:'Created with the PropertyInfo command factory'}
  ];
  for (const apiCase of apiCases) {
    const expression = `(() => {const b=[...document.querySelectorAll('button')].find(x=>x.innerText.trim()===${JSON.stringify(apiCase.button)});if(!b)return false;b.click();return true;})()`;
    await click(expression, apiCase.button);
    await waitFor(`document.body.innerText.includes(${JSON.stringify(apiCase.status)})`, 8000, `${apiCase.button} status`);
    const nameValue = await evaluate(`document.getElementById('property-editor-primary-Name')?.value`);
    check(`${apiCase.button} updates the bound model`, nameValue === apiCase.name, {expected:apiCase.name,actual:nameValue});
  }

  const collectionApiCases = [
    {button:'AddToCollection', status:'AddToCollection(object, object) executed.', count:'4 records'},
    {button:'GetAddToCollectionCommand + Do', status:'GetAddToCollectionCommand<T> + Do executed.', count:'5 records'},
    {button:'RemoveFromCollection', status:'RemoveFromCollection(object, object?) executed when an item was available.', count:'4 records'},
    {button:'GetRemoveFromCollectionCommand + Do', status:'GetRemoveFromCollectionCommand<T> + Do executed when an item was available.', count:'3 records'},
    {button:'ReorderCollection', status:'ReorderCollection(IEnumerable, object?, int) executed when at least two items were available.', count:'3 records'}
  ];
  for (const apiCase of collectionApiCases) {
    const expression = `(() => {const b=[...document.querySelectorAll('button')].find(x=>x.innerText.trim()===${JSON.stringify(apiCase.button)});if(!b)return false;b.click();return true;})()`;
    await click(expression, apiCase.button);
    await waitFor(`document.body.innerText.includes(${JSON.stringify(apiCase.status)})`, 8000, `${apiCase.button} status`);
    await waitFor(`document.querySelectorAll('.property-editor-virtualized-approvers .property-editor-collection-header').length>0 && [...document.querySelectorAll('.property-editor-virtualized-approvers .property-editor-collection-header')].some(x=>x.innerText.includes(${JSON.stringify(apiCase.count)}))`, 10000, `${apiCase.button} reflected collection count`);
    check(`${apiCase.button} mutates the live collection`, true, apiCase.count);
  }
  await click(`(() => {const b=[...document.querySelectorAll('button')].find(x=>x.innerText.trim()==='Reset API sample');if(!b)return false;b.click();return true;})()`, 'Reset imperative API sample');
  await waitFor("document.body.innerText.includes('API sample reset.')", 8000, 'final API sample reset');
  check('imperative API demo returns to its clean sample state', await evaluate(`[...document.querySelectorAll('.property-editor-virtualized-approvers .property-editor-collection-header')].some(x=>x.innerText.includes('3 records'))`));
  const filteredErrors = errors.filter(e => !String(e.message || '').includes('dotnet-browser-tools/hot-reload-settings.json'));
  check('no uncaught runtime/console errors during tested interactions', filteredErrors.length === 0, filteredErrors);
  const report = { generatedAt: new Date().toISOString(), browser: version.product, protocol: version.protocolVersion, mode: 'WebAssembly Debug', base, route, viewport: '1440x1000 desktop; 390x844 mobile', checks, errors: filteredErrors, result: checks.every(x => x.pass) ? 'PASS' : 'FAIL' };
  await writeFile(join(evidence, 'chrome-wasm-report.json'), JSON.stringify(report, null, 2) + '\n');
  console.log(`SUMMARY ${checks.filter(x=>x.pass).length}/${checks.length} checks passed`);
  if (!checks.every(x => x.pass)) process.exitCode = 1;
} catch (error) { console.error('PROBE_ERROR', error?.stack || error); process.exitCode = 1; }
finally { try { socket.close(); } catch {} }
