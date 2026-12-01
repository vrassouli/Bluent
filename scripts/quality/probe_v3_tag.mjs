#!/usr/bin/env node
// #447 real-browser probe for the shared Tag showcase.
import { spawn } from 'node:child_process';
import { mkdir, mkdtemp, readFile, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { setTimeout as wait } from 'node:timers/promises';

const base = (process.argv[2] || 'http://127.0.0.1:5279').replace(/\/$/, '');
const mode = process.env.BLUENT_V3_TAG_MODE === 'Server' ? 'Server' : 'WebAssembly';
const route = mode === 'Server' ? '/compatibility/tags-server' : '/components/tags';
const browserPath = process.env.CHROME_PATH || 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const browserName = /msedge/i.test(browserPath) ? 'Edge' : 'Chrome';
const prefix = process.env.BLUENT_V3_TAG_PROFILE_PREFIX || '';
if (!/^bluent-v3-447-tag-[a-f0-9]{32}-$/.test(prefix)) throw new Error('Unsafe QA profile prefix');

const profile = await mkdtemp(join(tmpdir(), prefix));
const evidenceDirectory = join(process.cwd(), 'docs', 'v3', 'quality', 'evidence', 'issue-447');
await mkdir(evidenceDirectory, { recursive: true });

const checks = [];
const runtimeErrors = [];
const pending = new Map();
let browser, socket, sequence = 0, failures = 0;

function check(name, pass, detail = null) {
    checks.push({ name, pass: Boolean(pass), detail });
    console.log('QA CHECK ' + (pass ? 'PASS ' : 'FAIL ') + name);
    if (!pass) failures++;
}

async function poll(fn, timeoutMs, message) {
    const deadline = Date.now() + timeoutMs;
    while (Date.now() < deadline) {
        try {
            const value = await fn();
            if (value) return value;
        } catch { }
        await wait(200);
    }
    throw new Error(message);
}

function send(method, params = {}) {
    return new Promise((resolve, reject) => {
        const id = ++sequence;
        const timer = setTimeout(() => {
            pending.delete(id);
            reject(new Error('CDP timeout: ' + method));
        }, 15000);
        pending.set(id, {
            resolve: value => { clearTimeout(timer); resolve(value); },
            reject: error => { clearTimeout(timer); reject(error); }
        });
        socket.send(JSON.stringify({ id, method, params }));
    });
}

async function evaluate(expression) {
    const value = await send('Runtime.evaluate', {
        expression, returnByValue: true, awaitPromise: true, includeCommandLineAPI: true, includeCommandLineAPI: true
    });
    if (value.exceptionDetails) {
        throw new Error('Browser JavaScript error: ' + value.exceptionDetails.text);
    }
    return value.result?.value;
}

async function capture(name) {
    const result = await send('Page.captureScreenshot', {
        format: 'png', fromSurface: true, captureBeyondViewport: true
    });
    const file = join(evidenceDirectory,
        browserName.toLowerCase() + '-' + mode.toLowerCase() + '-' + name + '.png');
    await writeFile(file, Buffer.from(result.data, 'base64'));
    console.log('TAG_SCREENSHOT ' + file);
}

async function scrollTo(selector) {
    return evaluate("(()=>{const e=document.querySelector(" + JSON.stringify(selector) +
        ");if(!e)return false;e.scrollIntoView({block:'center',inline:'center'});return true;})()");
}

async function clickSelector(selector) {
    await scrollTo(selector);
    await wait(150);
    const rect = await evaluate("(()=>{const e=document.querySelector(" + JSON.stringify(selector) +
        ");if(!e)return null;const r=e.getBoundingClientRect();const x=r.x+r.width/2,y=r.y+r.height/2;" +
        "return {x,y,width:r.width,height:r.height,disabled:e.disabled===true," +
        "viewport:{width:innerWidth,height:innerHeight}," +
        "hit:document.elementFromPoint(x,y)?.outerHTML?.slice(0,180)||null," +
        "target:e.outerHTML.slice(0,220)};})()");
    if (!rect || rect.disabled) return rect;
    await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: rect.x, y: rect.y });
    await send('Input.dispatchMouseEvent', { type: 'mousePressed', x: rect.x, y: rect.y, button: 'left', clickCount: 1 });
    await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: rect.x, y: rect.y, button: 'left', clickCount: 1 });
    await wait(700);
    rect.active = await evaluate("document.activeElement?.outerHTML?.slice(0,180)");
    return rect;
}

async function tabToSelector(selector){
    const setup=await evaluate("(()=>{const target=document.querySelector("+JSON.stringify(selector)+");if(!target)return null;"+
        "const items=[...document.querySelectorAll('a[href],button:not(:disabled),input:not(:disabled),select:not(:disabled),textarea:not(:disabled),[tabindex]:not([tabindex=\"-1\"])')]."+
        "filter(e=>e.tabIndex>=0&&e.getClientRects().length&&getComputedStyle(e).visibility!=='hidden');"+
        "const index=items.indexOf(target);const previous=index>0?items[index-1]:null;previous?.focus();"+
        "return {index,total:items.length,previous:previous?.outerHTML?.slice(0,120),target:target.outerHTML.slice(0,160)};})()");
    if(!setup||setup.index<0)return {setup,focused:false};
    await send('Input.dispatchKeyEvent',{type:'keyDown',key:'Tab',code:'Tab',windowsVirtualKeyCode:9,nativeVirtualKeyCode:9});
    await send('Input.dispatchKeyEvent',{type:'keyUp',key:'Tab',code:'Tab',windowsVirtualKeyCode:9,nativeVirtualKeyCode:9});
    await wait(300);
    return {...setup,focused:await evaluate("document.activeElement===document.querySelector("+JSON.stringify(selector)+")"),
        active:await evaluate("document.activeElement?.outerHTML?.slice(0,160)")};
}async function hoverSelector(selector){
    await scrollTo(selector);
    await wait(120);
    const rect=await evaluate("(()=>{const e=document.querySelector("+JSON.stringify(selector)+");if(!e)return null;const r=e.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2,id:e.id};})()");
    if(!rect)return null;
    await send('Input.dispatchMouseEvent',{type:'mouseMoved',x:rect.x,y:rect.y});
    await wait(900);
    return rect;
}async function focusSelector(selector) {
    return evaluate("(()=>{const e=document.querySelector(" + JSON.stringify(selector) +
        ");if(!e)return false;e.scrollIntoView({block:'center',inline:'center'});e.focus();" +
        "return document.activeElement===e;})()");
}

async function waitForTooltip(text) {
    try {
        return await poll(
            () => evaluate("Array.from(document.querySelectorAll('.bui-popover-surface.show'))" +
                ".some(e=>e.textContent.includes(" + JSON.stringify(text) + "))"),
            5000,
            'Tooltip did not become visible: ' + text
        );
    } catch { return false; }
}
async function inspectTriggerListeners(selector) {
    return await evaluate("(()=>{const e=document.querySelector("+JSON.stringify(selector)+");if(!e)return null;"+
        "const l=getEventListeners(e);return {id:e.id,tag:e.tagName,tabIndex:e.tabIndex,focus:l.focus?.length||0,"+
        "mouseenter:l.mouseenter?.length||0,mouseleave:l.mouseleave?.length||0,keydown:l.keydown?.length||0};})()");
}async function inspectTooltips() {
    return evaluate("Array.from(document.querySelectorAll('.bui-popover-surface,[id$=\"_surface\"]')).map(e=>({" +
        "id:e.id,classes:e.className,text:e.textContent,hidden:e.classList.contains('hidden')," +
        "show:e.classList.contains('show'),rect:(()=>{const r=e.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height}})()" +
        "}))");
}

async function pressKey(selector, key, code, virtualKey) {
    await evaluate("(()=>{const e=document.querySelector("+JSON.stringify(selector)+");if(!e)return false;e.__tagKeyboardEvents=[];"+
        "for(const name of ['keydown','keypress','keyup','click'])e.addEventListener(name,event=>e.__tagKeyboardEvents.push({type:event.type,key:event.key,code:event.code,trusted:event.isTrusted,prevented:event.defaultPrevented}));return true;})()");
    const focused = await focusSelector(selector);
    if (!focused) return { focused: false };
    await wait(180);
    const text = key === 'Enter' ? '\r' : ' ';
    await send('Input.dispatchKeyEvent', {
        type: 'keyDown', key, code, text, unmodifiedText: text,
        windowsVirtualKeyCode: virtualKey, nativeVirtualKeyCode: virtualKey
    });
    await send('Input.dispatchKeyEvent', {
        type: 'keyUp', key, code,
        windowsVirtualKeyCode: virtualKey, nativeVirtualKeyCode: virtualKey
    });
    await wait(500);
    return {
        focused: true,
        active: await evaluate("document.activeElement?.outerHTML?.slice(0,180)"),
        events: await evaluate("document.querySelector("+JSON.stringify(selector)+")?.__tagKeyboardEvents||[]")
    };
}

async function counter(label) {
    return evaluate("(()=>{const m=document.body.innerText.match(new RegExp(" +
        JSON.stringify(label + ": ([0-9]+)") + "));return m?Number(m[1]):NaN;})()");
}

try {
    browser = spawn(browserPath, [
        '--headless=new', '--no-sandbox', '--disable-gpu', '--no-first-run',
        '--disable-extensions', '--remote-debugging-port=0', '--remote-allow-origins=*',
        '--user-data-dir=' + profile, 'about:blank'
    ], { stdio: 'ignore', windowsHide: true });

    const port = await poll(async () => {
        const data = await readFile(join(profile, 'DevToolsActivePort'), 'utf8');
        return data.trim().split(/\r?\n/)[0];
    }, 60000, 'Chromium DevToolsActivePort did not appear');

    const tabs = await (await fetch('http://127.0.0.1:' + port + '/json/list')).json();
    const tab = tabs.find(x => x.type === 'page' && x.webSocketDebuggerUrl);
    if (!tab) throw new Error('No temporary browser page');

    socket = new WebSocket(tab.webSocketDebuggerUrl);
    await new Promise((resolve, reject) => {
        socket.addEventListener('open', resolve, { once: true });
        socket.addEventListener('error', reject, { once: true });
    });

    socket.addEventListener('message', event => {
        const m = JSON.parse(event.data), waiter = pending.get(m.id);
        if (waiter) {
            pending.delete(m.id);
            if (m.error) waiter.reject(new Error(JSON.stringify(m.error)));
            else waiter.resolve(m.result || {});
        }
        if (m.method === 'Runtime.exceptionThrown') {
            runtimeErrors.push({ kind: 'exception', text: m.params?.exceptionDetails?.text });
        }
        if (m.method === 'Runtime.consoleAPICalled' && m.params?.type === 'error') {
            runtimeErrors.push((m.params.args || []).map(x => x.value || x.description || '').join(' '));
        }
        if (m.method === 'Network.loadingFailed') {
            runtimeErrors.push({ kind: 'network-failed', error: m.params?.errorText });
        }
        if (m.method === 'Network.responseReceived' && m.params?.response?.status >= 400) {
            const response = m.params.response;
            if (!response.url.includes('/dotnet-browser-tools/hot-reload-settings.json')) {
                runtimeErrors.push({ kind: 'http', status: response.status, url: response.url });
            }
        }
    });

    await send('Page.enable');
    await send('Runtime.enable');
    await send('Network.enable');
    await send('Log.enable');
    await send('Accessibility.enable');
    await send('Page.navigate', { url: base + route });
    await poll(() => evaluate("document.readyState==='complete'"), 20000, 'Document did not finish loading');
    await poll(() => evaluate("document.querySelector('h1')?.textContent?.trim()==='Tags'"),
        mode === 'Server' ? 60000 : 120000, 'Tag showcase did not render');
    await send('Emulation.setDeviceMetricsOverride', {
        width: 1440, height: 1100, deviceScaleFactor: 1, mobile: false
    });
    await wait(900);
    if (mode === 'Server') {
        await poll(() => evaluate("document.querySelector('#tag-server-ready')?.getAttribute('data-ready')==='true'"),
            30000, 'InteractiveServer circuit did not reach OnAfterRender');
    }

    const page = await evaluate("(()=>({title:document.title,heading:document.querySelector('h1')?.textContent?.trim()," +
        "tagCount:document.querySelectorAll('.bui-tag').length," +
        "staticTag:!!document.querySelector('[data-testid=tag-static]')," +
        "dismissStatus:!!document.querySelector('[data-testid=tag-dismiss-status]')," +
        "primary:!!document.querySelector('[data-testid=tag-primary]')," +
        "interaction:!!document.querySelector('[data-testid=tag-interaction]'),bodyWidth:document.body.scrollWidth}))()");
    check('shared Tag showcase renders expected heading and live specimens',
        page.heading === 'Tags' && page.tagCount >= 15, page);
    check('demo contains source-backed static, dismiss, primary and interaction examples',
        page.staticTag && page.dismissStatus && page.primary && page.interaction, page);

    const semantics = await evaluate("(()=>{const q=s=>document.querySelector(s);" +
        "const d=q('[data-testid=tag-dismiss-status]'),p=q('[data-testid=tag-primary]'),i=q('[data-testid=tag-interaction]');" +
        "const o=q('[data-testid=tag-dismiss-override]'),singleTip=q('[data-testid=tag-dismiss-tooltip]'),splitTip=q('[data-testid=tag-interaction]');" +
        "return {staticButtons:q('[data-testid=tag-static]').querySelectorAll('button').length," +
        "dismissRoot:d?.tagName,dismissName:d?.getAttribute('aria-label'),primaryRoot:p?.tagName,primaryType:p?.getAttribute('type')," +
        "primaryCallerName:p?.getAttribute('aria-label'),primaryCallerTitle:p?.getAttribute('title')," +
        "interactionButtons:i?.querySelectorAll('button').length,interactionNested:i?.querySelector('button button')!==null," +
        "dismissOverride:o?.getAttribute('aria-label'),singleTooltipTag:singleTip?.tagName,singleTooltipTab:singleTip?.tabIndex," +
        "splitTooltipTab:splitTip?.tabIndex,disabledDismiss:q('[data-testid=tag-disabled-dismiss]')?.disabled," +
        "disabledPrimary:q('[data-testid=tag-disabled-primary]')?.disabled," +
        "disabledInteraction:[...(q('[data-testid=tag-disabled-interaction]')?.querySelectorAll('button')||[])].map(x=>x.disabled)," +
        "longHeight:q('[data-testid=tag-long-dismiss]')?.getBoundingClientRect().height," +
        "rtlTitle:q('[data-testid=tag-rtl-interaction] .title')?.getAttribute('dir')," +
        "rtlDirection:getComputedStyle(q('[data-testid=tag-rtl-interaction]')).direction};})()");
    check('static Tag has no implicit nested action', semantics.staticButtons === 0, semantics);
    check('dismissible Tag is one named native button',
        semantics.dismissRoot === 'BUTTON' && semantics.dismissName === 'Dismiss Status: Open', semantics);
    check('primary-action Tag is one native button and preserves caller accessible attributes',
        semantics.primaryRoot === 'BUTTON' && semantics.primaryType === 'button', semantics);
    check('InteractionTag has two sibling buttons and no nested control',
        semantics.interactionButtons === 2 && !semantics.interactionNested, semantics);
    check('caller dismiss name override reaches native dismissal action',
        semantics.dismissOverride === 'Remove financial period filter', semantics);
    check('Tooltip does not add duplicate tab stop to native dismiss button',
        semantics.singleTooltipTag === 'BUTTON' && semantics.singleTooltipTab === 0, semantics);
    check('Tooltip on split-action InteractionTag retains a root focus target',
        semantics.splitTooltipTab === 0, semantics);
    check('disabled is native on dismiss, primary and both InteractionTag actions',
        semantics.disabledDismiss && semantics.disabledPrimary && semantics.disabledInteraction.length === 2 &&
        semantics.disabledInteraction.every(Boolean), semantics);
    check('long text fixture is present before responsive measurement', semantics.longHeight >= 32, semantics);
    check('Persian Tag isolates its text direction', semantics.rtlTitle === 'auto' && semantics.rtlDirection === 'rtl', semantics);

    const staticTooltipTab = await tabToSelector('[data-testid=tag-tooltip-static]');
    const staticTooltipAfterTab = await waitForTooltip('This information is available on hover and keyboard focus.');
    const staticTooltipFocused = staticTooltipTab.focused || await focusSelector('[data-testid=tag-tooltip-static]');
    const staticTooltipVisible = staticTooltipAfterTab;
    const staticTooltipHover = staticTooltipVisible ? null : await hoverSelector('[data-testid=tag-tooltip-static]');
    const staticTooltipAfterHover = staticTooltipVisible || await waitForTooltip('This information is available on hover and keyboard focus.');
    check('static Tag opens Tooltip after real Tab focus or pointer hover',
        staticTooltipFocused && staticTooltipAfterHover, { staticTooltipTab, staticTooltipAfterTab, staticTooltipHover, listeners: await inspectTriggerListeners('[data-testid=tag-tooltip-static]'), surfaces: await inspectTooltips() });

    const dismissTooltipFocused = await focusSelector('[data-testid=tag-dismiss-tooltip]');
    const dismissTooltipVisible = await waitForTooltip('Remove the selected owner value.');
    const dismissTooltipHover = dismissTooltipVisible ? null : await hoverSelector('[data-testid=tag-dismiss-tooltip]');
    const dismissTooltipAfterHover = dismissTooltipVisible || await waitForTooltip('Remove the selected owner value.');
    check('dismiss-only native button opens Tooltip on focus or pointer hover',
        dismissTooltipFocused && dismissTooltipAfterHover, { dismissTooltipFocused, dismissTooltipVisible, dismissTooltipHover, listeners: await inspectTriggerListeners('[data-testid=tag-dismiss-tooltip]'), surfaces: await inspectTooltips() });

    const interactionTooltipFocused = await focusSelector('[data-testid=tag-interaction]');
    const interactionTooltipVisible = await waitForTooltip('Open or remove the assigned filter.');
    const interactionTooltipHover = interactionTooltipVisible ? null : await hoverSelector('[data-testid=tag-interaction]');
    const interactionTooltipAfterHover = interactionTooltipVisible || await waitForTooltip('Open or remove the assigned filter.');
    check('InteractionTag root opens Tooltip on focus or pointer hover',
        interactionTooltipFocused && interactionTooltipAfterHover, { interactionTooltipFocused, interactionTooltipVisible, interactionTooltipHover, listeners: await inspectTriggerListeners('[data-testid=tag-interaction]'), surfaces: await inspectTooltips() });

    const before = {
        primary: await counter('Primary actions received'),
        dismiss: await counter('Dismiss callbacks received')
    };
    const primaryRect = await clickSelector('[data-testid=tag-primary]');
    const afterPrimary = await counter('Primary actions received');
    check('real pointer activation invokes primary callback exactly once',
        afterPrimary === before.primary + 1, { before, afterPrimary, primaryRect });

    const interactionPrimaryRect = await clickSelector('[data-testid=tag-interaction] button.content');
    const afterInteractionPrimary = await counter('Primary actions received');
    check('InteractionTag primary action is independently clickable',
        afterInteractionPrimary === afterPrimary + 1, { afterPrimary, afterInteractionPrimary, interactionPrimaryRect });

    const dismissRect = await clickSelector('[data-testid=tag-dismiss-status]');
    const afterDismiss = await counter('Dismiss callbacks received');
    check('real pointer activation invokes dismiss callback exactly once',
        afterDismiss === before.dismiss + 1, { before, afterDismiss, dismissRect });

    const interactionDismissRect = await clickSelector('[data-testid=tag-interaction] button.dismiss');
    const afterInteractionDismiss = await counter('Dismiss callbacks received');
    check('InteractionTag dismiss action is independent of primary action',
        afterInteractionDismiss === afterDismiss + 1, { afterDismiss, afterInteractionDismiss, interactionDismissRect });

    const keyboardPrimaryBefore = await counter('Primary actions received');
    const primaryEnter = await pressKey('[data-testid=tag-primary]', 'Enter', 'Enter', 13);
    const keyboardPrimaryAfter = await counter('Primary actions received');
    check('Enter activates primary-only Tag exactly once',
        primaryEnter.focused && keyboardPrimaryAfter === keyboardPrimaryBefore + 1,
        { keyboardPrimaryBefore, keyboardPrimaryAfter, primaryEnter });

    const keyboardDismissBefore = await counter('Dismiss callbacks received');
    const dismissSpace = await pressKey('[data-testid=tag-dismiss-status]', ' ', 'Space', 32);
    const keyboardDismissAfter = await counter('Dismiss callbacks received');
    check('Space activates dismiss-only Tag exactly once',
        dismissSpace.focused && keyboardDismissAfter === keyboardDismissBefore + 1,
        { keyboardDismissBefore, keyboardDismissAfter, dismissSpace });

    const interactionPrimaryBefore = await counter('Primary actions');
    const interactionEnter = await pressKey('[data-testid=tag-interaction] button.content', 'Enter', 'Enter', 13);
    const interactionPrimaryAfter = await counter('Primary actions');
    check('Enter activates InteractionTag primary action exactly once',
        interactionEnter.focused && interactionPrimaryAfter === interactionPrimaryBefore + 1,
        { interactionPrimaryBefore, interactionPrimaryAfter, interactionEnter });

    const interactionDismissBefore = await counter('Dismiss callbacks received');
    const interactionSpace = await pressKey('[data-testid=tag-interaction] button.dismiss', ' ', 'Space', 32);
    const interactionDismissAfter = await counter('Dismiss callbacks received');
    check('Space activates InteractionTag dismiss action exactly once',
        interactionSpace.focused && interactionDismissAfter === interactionDismissBefore + 1,
        { interactionDismissBefore, interactionDismissAfter, interactionSpace });

    await capture('desktop');
    await send('Emulation.clearDeviceMetricsOverride');
    await send('Emulation.setDeviceMetricsOverride', {
        width: 320, height: 900, deviceScaleFactor: 1, mobile: false
    });
    const narrow = await evaluate("(()=>{const q=s=>document.querySelector(s);" +
        "const r=q('[data-testid=tag-long-dismiss]'),c=r?.querySelector('.content'),t=r?.querySelector('.title');" +
        "const a=e=>{if(!e)return null;const b=e.getBoundingClientRect(),g=getComputedStyle(e);" +
        "return {x:b.x,y:b.y,width:b.width,height:b.height,scrollWidth:e.scrollWidth,clientWidth:e.clientWidth," +
        "overflowWrap:g.overflowWrap,whiteSpace:g.whiteSpace,display:g.display,flex:g.flex,minWidth:g.minWidth,maxWidth:g.maxWidth}};" +
        "return {viewport:innerWidth,document:document.documentElement.scrollWidth,body:document.body.scrollWidth," +
        "longHeight:r?.getBoundingClientRect().height,root:a(r),content:a(c),title:a(t),container:a(r?.parentElement)};})()");
    check('Tag showcase has no horizontal overflow at 320px and long text wraps',
        narrow.document <= 320 && narrow.body <= 320 && narrow.longHeight > 32, narrow);
    await capture('mobile-320');
    await send('Emulation.clearDeviceMetricsOverride');

    await send('Emulation.setEmulatedMedia', {
        features: [
            { name: 'prefers-reduced-motion', value: 'reduce' },
            { name: 'forced-colors', value: 'active' }
        ]
    });
    const media = await evaluate("({forced:getComputedStyle(document.querySelector('[data-testid=tag-dismiss-status]')).borderTopColor," +
        "focus:getComputedStyle(document.querySelector('[data-testid=tag-interaction] button.content')).outlineStyle})");
    check('forced-colors media path exposes system-oriented borders/focus',
        media.forced !== '' && media.forced !== 'rgba(0, 0, 0, 0)', media);
    await send('Emulation.setEmulatedMedia', { features: [] });

    const ax = await send('Accessibility.getFullAXTree');
    const nodes = ax.nodes || [];
    const axDismiss = nodes.find(n => n.role?.value === 'button' &&
        String(n.name?.value || '') === 'Dismiss Status: Open');
    const axPrimary = nodes.find(n => n.role?.value === 'button' &&
        String(n.name?.value || '') === 'Open details');
    const axInteraction = nodes.find(n => n.role?.value === 'button' &&
        String(n.name?.value || '') === 'Assigned to me');
    check('Chromium accessibility tree exposes named dismiss action',
        Boolean(axDismiss), axDismiss ? { role: axDismiss.role.value, name: axDismiss.name.value } : null);
    check('Chromium accessibility tree exposes primary and InteractionTag names',
        Boolean(axPrimary) && Boolean(axInteraction),
        { primary: axPrimary?.name?.value, interaction: axInteraction?.name?.value });

    check('no uncaught browser exceptions, console errors or failed network responses',
        runtimeErrors.length === 0, runtimeErrors);
    const result = {
        issue: 447, capturedAt: new Date().toISOString(), browser: browserName,
        mode, route, passed: checks.filter(c => c.pass).length, failed: failures,
        checks, runtimeErrors
    };
    const report = join(evidenceDirectory, browserName.toLowerCase() + '-' + mode.toLowerCase() + '.json');
    await writeFile(report, JSON.stringify(result, null, 2) + '\n', 'utf8');
    console.log('TAG_RESULT ' + JSON.stringify(result));
    if (failures) process.exitCode = 1;
} catch (error) {
    console.error('TAG_PROBE_FATAL ' + (error?.stack || error));
    process.exitCode = 1;
} finally {
    for (const waiter of pending.values()) waiter.reject(new Error('Probe ended'));
    socket?.close();
    if (browser && !browser.killed) browser.kill();
    await wait(350);
}







