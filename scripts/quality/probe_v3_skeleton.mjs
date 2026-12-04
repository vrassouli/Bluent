#!/usr/bin/env node
// #450 real-browser Skeleton probe for WebAssembly and production InteractiveServer.
import { spawn } from 'node:child_process';
import { mkdir, mkdtemp, readFile, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { setTimeout as wait } from 'node:timers/promises';

const base = (process.argv[2] || 'http://127.0.0.1:5279').replace(/\/$/, '');
const mode = process.env.BLUENT_V3_SKELETON_MODE === 'Server' ? 'Server' : 'WebAssembly';
const route = mode === 'Server' ? '/compatibility/skeletons-server' : '/components/skeletons';
const browserPath = process.env.CHROME_PATH || 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const browserName = /msedge/i.test(browserPath) ? 'Edge' : 'Chrome';
const prefix = process.env.BLUENT_V3_SKELETON_PROFILE_PREFIX || '';
if (!/^bluent-v3-450-skeleton-[a-f0-9]{32}-$/.test(prefix)) throw new Error('Unsafe QA profile prefix');

const profile = await mkdtemp(join(tmpdir(), prefix));
const evidenceDirectory = join(process.cwd(), 'docs', 'v3', 'quality', 'evidence', 'issue-450');
await mkdir(evidenceDirectory, { recursive: true });

const checks = [];
const runtimeErrors = [];
const pending = new Map();
let browser, socket, sequence = 0, failures = 0;
const rootSelector = '[data-testid="skeleton-playground"] > .bui-skeleton';

function check(name, pass, detail = null) {
    checks.push({ name, pass: Boolean(pass), detail });
    console.log('QA CHECK ' + (pass ? 'PASS ' : 'FAIL ') + name);
    if (!pass) failures++;
}
async function poll(fn, timeoutMs, message) {
    const deadline = Date.now() + timeoutMs;
    while (Date.now() < deadline) {
        try { const value = await fn(); if (value) return value; } catch { }
        await wait(200);
    }
    throw new Error(message);
}
function send(method, params = {}) {
    return new Promise((resolve, reject) => {
        const id = ++sequence;
        const timer = setTimeout(() => { pending.delete(id); reject(new Error('CDP timeout: ' + method)); }, 20000);
        pending.set(id, {
            resolve: value => { clearTimeout(timer); resolve(value); },
            reject: error => { clearTimeout(timer); reject(error); }
        });
        socket.send(JSON.stringify({ id, method, params }));
    });
}
async function evaluate(expression) {
    const value = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    if (value.exceptionDetails) throw new Error('Browser JavaScript error: ' + value.exceptionDetails.text);
    return value.result?.value;
}
async function capture(name) {
    const result = await send('Page.captureScreenshot', { format: 'png', fromSurface: true, captureBeyondViewport: true });
    const file = join(evidenceDirectory, browserName.toLowerCase() + '-' + mode.toLowerCase() + '-' + name + '.png');
    await writeFile(file, Buffer.from(result.data, 'base64'));
    console.log('SKELETON_SCREENSHOT ' + file);
}
async function setSelect(id, value, expectedClass) {
    const selectorExpression = '(() => { const select = document.getElementById(' + JSON.stringify(id) +
        '); if (!select) throw new Error(' + JSON.stringify('Missing selector: ' + id) + '); select.value = ' +
        JSON.stringify(value) + '; select.dispatchEvent(new Event("change", { bubbles: true })); return true; })()';
    await evaluate(selectorExpression);
    const classExpression = '(() => { const root = document.querySelector(' + JSON.stringify(rootSelector) +
        '); return !!root && root.classList.contains(' + JSON.stringify(expectedClass) + '); })()';
    await poll(() => evaluate(classExpression), 10000, 'Blazor did not apply ' + id + '=' + value);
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
        const message = JSON.parse(event.data);
        const waiter = pending.get(message.id);
        if (waiter) {
            pending.delete(message.id);
            if (message.error) waiter.reject(new Error(JSON.stringify(message.error)));
            else waiter.resolve(message.result || {});
        }
        if (message.method === 'Runtime.exceptionThrown') {
            runtimeErrors.push({ kind: 'exception', text: message.params?.exceptionDetails?.text });
        }
        if (message.method === 'Runtime.consoleAPICalled' && message.params?.type === 'error') {
            runtimeErrors.push((message.params.args || []).map(x => x.value || x.description || '').join(' '));
        }
        if (message.method === 'Network.loadingFailed') {
            runtimeErrors.push({ kind: 'network-failed', error: message.params?.errorText });
        }
        if (message.method === 'Network.responseReceived' && message.params?.response?.status >= 400) {
            const response = message.params.response;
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
    await poll(() => evaluate("document.readyState === 'complete'"), 30000, 'Document did not finish loading');
    await poll(() => evaluate("document.querySelector('h1')?.textContent?.trim() === 'Skeleton'"), 120000, 'Skeleton showcase did not render');
    await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 1200, deviceScaleFactor: 1, mobile: false });

    if (mode === 'Server') {
        await poll(() => evaluate("document.querySelector('#skeleton-server-ready')?.getAttribute('data-ready') === 'true'"),
            30000, 'InteractiveServer circuit did not reach OnAfterRender');
    }
    await poll(() => evaluate('!!document.querySelector(' + JSON.stringify(rootSelector) + ')'), 30000,
        'Playground Skeleton did not render');
    await wait(600);

    const initial = await evaluate('(() => {' +
        'const root = document.querySelector(' + JSON.stringify(rootSelector) + ');' +
        'const host = document.querySelector(\'[data-testid="skeleton-busy-region"]\');' +
        'const child = host?.querySelector(".bui-skeleton");' +
        'return { classes: [...root.classList], animation: getComputedStyle(root).animationName,' +
        'shape: root.classList.contains("circle") ? "circle" : "rectangle",' +
        'ariaHidden: root.getAttribute("aria-hidden"), role: root.getAttribute("role"),' +
        'tabIndex: root.getAttribute("tabindex"), ariaLive: root.getAttribute("aria-live"),' +
        'ariaBusy: root.getAttribute("aria-busy"), hostBusy: host?.getAttribute("aria-busy"),' +
        'childAriaHidden: child?.getAttribute("aria-hidden"), childRole: child?.getAttribute("role"),' +
        'childTabIndex: child?.getAttribute("tabindex"), width: getComputedStyle(root).width,' +
        'height: getComputedStyle(root).height }; })()');
    check('default playground is Rectangle / Wave', initial.shape === 'rectangle' &&
        initial.classes.includes('wave') && initial.animation === 'skeleton-wave', initial);
    check('placeholder root is decorative and non-focusable', initial.ariaHidden === 'true' &&
        initial.role === null && initial.tabIndex === null && initial.ariaLive === null && initial.ariaBusy === null, initial);
    check('loading semantics belong to the host region', initial.hostBusy === 'true' &&
        initial.childAriaHidden === 'true' && initial.childRole === null && initial.childTabIndex === null, initial);
    check('CSS sizing is applied by the consumer', Number.parseFloat(initial.height) >= 19 &&
        Number.parseFloat(initial.width) > 0, initial);
    await capture('desktop');

    // Exercise every approved enum combination through real native selects and Blazor onchange.
    for (const shape of ['Rectangle', 'Circle']) {
        await setSelect('skeleton-preview-shape', shape, shape === 'Circle' ? 'circle' : 'wave');
        for (const animation of ['Wave', 'Pulse', 'None']) {
            await setSelect('skeleton-preview-animation', animation, animation.toLowerCase());
            const state = await evaluate('(() => { const root = document.querySelector(' +
                JSON.stringify(rootSelector) + '); return { classes: [...root.classList],' +
                'animationName: getComputedStyle(root).animationName,' +
                'shapeClass: root.classList.contains("circle"), width: getComputedStyle(root).width,' +
                'height: getComputedStyle(root).height }; })()');
            const expectedAnimation = animation === 'Wave' ? 'skeleton-wave' : animation === 'Pulse' ? 'skeleton-pulse' : 'none';
            check(shape + ' × ' + animation + ' updates through Blazor',
                state.classes.includes(animation.toLowerCase()) &&
                state.shapeClass === (shape === 'Circle') && state.animationName === expectedAnimation &&
                Number.parseFloat(state.width) > 0 && Number.parseFloat(state.height) > 0, state);
        }
    }

    // Return the playground to Wave, then emulate reduced motion.
    await setSelect('skeleton-preview-animation', 'Wave', 'wave');
    await setSelect('skeleton-preview-shape', 'Rectangle', 'wave');
    await send('Emulation.setEmulatedMedia', {
        features: [{ name: 'prefers-reduced-motion', value: 'reduce' }]
    });
    const reducedWave = await evaluate('(() => { const root = document.querySelector(' +
        JSON.stringify(rootSelector) + '); return { media: matchMedia("(prefers-reduced-motion: reduce)").matches,' +
        'animation: getComputedStyle(root).animationName, background: getComputedStyle(root).backgroundImage }; })()');
    check('reduced motion disables Wave', reducedWave.media && reducedWave.animation === 'none' &&
        reducedWave.background === 'none', reducedWave);
    await setSelect('skeleton-preview-animation', 'Pulse', 'pulse');
    const reducedPulse = await evaluate('(() => { const root = document.querySelector(' +
        JSON.stringify(rootSelector) + '); return { animation: getComputedStyle(root).animationName,' +
        'background: getComputedStyle(root).backgroundImage }; })()');
    check('reduced motion disables Pulse', reducedPulse.animation === 'none' &&
        reducedPulse.background === 'none', reducedPulse);
    await capture('reduced-motion');

    // Forced-colors is browser media emulation, not native Windows Contrast Themes certification.
    await send('Emulation.setEmulatedMedia', {
        features: [
            { name: 'prefers-reduced-motion', value: 'no-preference' },
            { name: 'forced-colors', value: 'active' }
        ]
    });
    await setSelect('skeleton-preview-animation', 'Wave', 'wave');
    const forced = await evaluate('(() => { const root = document.querySelector(' + JSON.stringify(rootSelector) +
        '); const style = getComputedStyle(root); return { media: matchMedia("(forced-colors: active)").matches,' +
        'outlineWidth: style.outlineWidth, outlineStyle: style.outlineStyle,' +
        'animation: style.animationName, background: style.backgroundImage }; })()');
    check('forced-colors shows a system boundary and removes shimmer', forced.media &&
        forced.outlineWidth === '1px' && forced.outlineStyle === 'solid' &&
        forced.animation === 'none' && forced.background === 'none', forced);
    await capture('forced-colors');

    await send('Emulation.setEmulatedMedia', { features: [] });
    await send('Emulation.setDeviceMetricsOverride', { width: 320, height: 900, deviceScaleFactor: 1, mobile: true });
    const mobile = await evaluate('(() => { const root = document.documentElement;' +
        'const host = document.querySelector(\'[data-testid="skeleton-busy-region"]\');' +
        'return { width: innerWidth, scrollWidth: root.scrollWidth, clientWidth: root.clientWidth,' +
        'skeletonCount: document.querySelectorAll(".bui-skeleton").length, busy: host?.getAttribute("aria-busy") }; })()');
    check('320px layout has no horizontal overflow', mobile.width === 320 &&
        mobile.scrollWidth <= mobile.clientWidth + 1 && mobile.skeletonCount >= 10, mobile);
    await capture('mobile-320');

    await evaluate('(() => { document.documentElement.dir = "rtl"; return true; })()');
    const rtl = await evaluate('(() => ({ direction: getComputedStyle(document.documentElement).direction,' +
        'width: innerWidth, scrollWidth: document.documentElement.scrollWidth,' +
        'clientWidth: document.documentElement.clientWidth }))()');
    check('RTL 320px layout remains within viewport', rtl.direction === 'rtl' &&
        rtl.scrollWidth <= rtl.clientWidth + 1, rtl);
    await capture('mobile-rtl-320');

    await send('Emulation.clearDeviceMetricsOverride');
    await evaluate('document.documentElement.removeAttribute("dir")');
    await send('Emulation.setEmulatedMedia', { features: [] });

    check('no unexpected browser exceptions, console errors or HTTP failures', runtimeErrors.length === 0, runtimeErrors);
    const result = {
        issue: 450, capturedAt: new Date().toISOString(), browser: browserName, mode, route,
        passed: checks.filter(item => item.pass).length, failed: failures, checks, errors: runtimeErrors,
        viewportChecks: ['1440x1200', '320x900', '320x900 RTL'],
        mediaEmulation: ['prefers-reduced-motion: reduce', 'forced-colors: active'],
        evidenceBoundary: 'Browser-emulated forced-colors and media queries only; not native OS Contrast Themes or spoken assistive-technology acceptance.'
    };
    const json = join(evidenceDirectory, browserName.toLowerCase() + '-' + mode.toLowerCase() + '.json');
    await writeFile(json, JSON.stringify(result, null, 2) + '\n');
    console.log('SKELETON_EVIDENCE ' + json);
    console.log('SKELETON_RESULT ' + result.passed + '/' + checks.length + ' passed; ' + result.failed + ' failed');

    if (failures) process.exitCode = 1;
} catch (error) {
    runtimeErrors.push({ kind: 'probe-exception', message: error?.stack || String(error) });
    console.error(error);
    process.exitCode = 1;
} finally {
    try { socket?.close(); } catch { }
    if (browser && !browser.killed) {
        browser.kill();
        await new Promise(resolve => {
            if (browser.exitCode !== null) return resolve();
            browser.once('exit', resolve);
            setTimeout(resolve, 3000).unref();
        });
    }
}
