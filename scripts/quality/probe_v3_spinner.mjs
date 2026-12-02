#!/usr/bin/env node
// #448 real-browser Spinner probe for WebAssembly and production InteractiveServer.
import { spawn } from 'node:child_process';
import { mkdir, mkdtemp, readFile, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { setTimeout as wait } from 'node:timers/promises';

const base = (process.argv[2] || 'http://127.0.0.1:5279').replace(/\/$/, '');
const mode = process.env.BLUENT_V3_SPINNER_MODE === 'Server' ? 'Server' : 'WebAssembly';
const route = mode === 'Server' ? '/compatibility/spinners-server' : '/components/spinners';
const browserPath = process.env.CHROME_PATH || 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const browserName = /msedge/i.test(browserPath) ? 'Edge' : 'Chrome';
const prefix = process.env.BLUENT_V3_SPINNER_PROFILE_PREFIX || '';
if (!/^bluent-v3-448-spinner-[a-f0-9]{32}-$/.test(prefix)) throw new Error('Unsafe QA profile prefix');

const profile = await mkdtemp(join(tmpdir(), prefix));
const evidenceDirectory = join(process.cwd(), 'docs', 'v3', 'quality', 'evidence', 'issue-448');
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
    console.log('SPINNER_SCREENSHOT ' + file);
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
    await poll(() => evaluate("document.readyState === 'complete'"), 20000, 'Document did not finish loading');
    await poll(() => evaluate("document.querySelector('h1')?.textContent?.trim() === 'Spinner'"),
        mode === 'Server' ? 60000 : 120000, 'Spinner showcase did not render');
    await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 1200, deviceScaleFactor: 1, mobile: false });
    if (mode === 'Server') {
        await poll(() => evaluate("document.querySelector('#spinner-server-ready')?.getAttribute('data-ready') === 'true'"),
            30000, 'InteractiveServer circuit did not reach OnAfterRender');
    }
    await wait(600);

    const labelled = await evaluate(`(() => {
        const roots = [...document.querySelectorAll('.bui-spinner[role="status"]')];
        const root = roots.find(e => e.querySelector('.label')?.textContent.trim() === 'Loading account details');
        if (!root) return { count: roots.length, found: false };
        const target = root.getAttribute('aria-labelledby');
        const label = target ? document.getElementById(target) : null;
        return { count: roots.length, found: true, role: root.getAttribute('role'),
            labelledBy: target, labelId: label?.id ?? null, labelText: label?.textContent.trim() ?? null,
            ringHidden: root.querySelector('.spinner')?.getAttribute('aria-hidden'),
            duplicateLive: root.hasAttribute('aria-live') };
    })()`);
    check('labelled Spinner exposes status named by its visible label', labelled.found &&
        labelled.role === 'status' && labelled.labelledBy === labelled.labelId &&
        labelled.labelText === 'Loading account details' && labelled.ringHidden === 'true' &&
        !labelled.duplicateLive, labelled);

    const unlabelled = await evaluate(`(() => {
        const roots = [...document.querySelectorAll('.bui-spinner')];
        const root = roots.find(e => !e.hasAttribute('role') && !e.hasAttribute('aria-labelledby'));
        const ring = root?.querySelector('.spinner');
        return { found: !!root, role: root?.getAttribute('role') ?? null,
            labelledBy: root?.getAttribute('aria-labelledby') ?? null, tabindex: root?.getAttribute('tabindex') ?? null,
            ringHidden: ring?.getAttribute('aria-hidden') ?? null,
            childTabStops: root ? [...root.querySelectorAll('a,button,input,[tabindex]')].length : null };
    })()`);
    check('unlabelled Spinner remains decorative and creates no tab stop', unlabelled.found &&
        unlabelled.role === null && unlabelled.labelledBy === null &&
        unlabelled.tabindex === null && unlabelled.ringHidden === 'true' &&
        unlabelled.childTabStops === 0, unlabelled);

    const sizes = await evaluate(`(() => {
        const expected = [
            ['ExtraTiny', 'extra-tiny'], ['Tiny', 'tiny'], ['ExtraSmall', 'extra-small'],
            ['Small', 'small'], ['Medium', null], ['Large', 'large'], ['ExtraLarge', 'extra-large'], ['Huge', 'huge']
        ];
        return expected.map(([label, cls]) => {
            const root = [...document.querySelectorAll('.bui-spinner')].find(e => e.querySelector('.label')?.textContent.trim() === label);
            return { label, found: !!root, classPresent: cls ? root?.classList.contains(cls) :
                !!root && !root.classList.contains('small') && !root.classList.contains('large') };
        });
    })()`);
    check('all eight existing size variants render in the showcase', sizes.length === 8 && sizes.every(x => x.found && x.classPresent), sizes);

    const positions = await evaluate(`(() => {
        const values = ['before', 'after', 'above', 'below'].map(position => {
            const root = [...document.querySelectorAll('.bui-spinner')].find(e =>
                e.querySelector('.label')?.textContent.trim() === position[0].toUpperCase() + position.slice(1));
            return { position, found: !!root, classPresent: position === 'below' ?
                !!root && !root.classList.contains('above') && !root.classList.contains('before') && !root.classList.contains('after') :
                !!root?.classList.contains(position) };
        });
        return values;
    })()`);
    check('all four label positions render with their established layout classes', positions.length === 4 &&
        positions.every(x => x.found && x.classPresent), positions);

    const inverted = await evaluate(`(() => {
        const primary = [...document.querySelectorAll('.bui-spinner')].find(e => e.querySelector('.label')?.textContent.trim() === 'Primary');
        const inverse = [...document.querySelectorAll('.bui-spinner')].find(e => e.querySelector('.label')?.textContent.trim() === 'Inverted');
        return { primary: !!primary && !primary.classList.contains('inverted'),
            inverted: !!inverse && inverse.classList.contains('inverted') };
    })()`);
    check('primary and inverted appearances remain distinct', inverted.primary && inverted.inverted, inverted);

    const ax = await send('Accessibility.getFullAXTree');
    const axStatuses = (ax.nodes || []).filter(node =>
        node.role?.value === 'status' && node.name?.value === 'Loading account details');
    check('Chromium accessibility tree exposes the named loading status', axStatuses.length >= 1,
        axStatuses.slice(0, 2).map(node => ({ role: node.role?.value, name: node.name?.value })));
    await capture('desktop');

    await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
    const reduced = await evaluate(`(() => {
        const ring = document.querySelector('.bui-spinner .spinner');
        const tail = ring?.querySelector('.tail');
        const style = ring ? getComputedStyle(ring) : null;
        return { media: matchMedia('(prefers-reduced-motion: reduce)').matches,
            animation: style?.animationName ?? null, tailDisplay: tail ? getComputedStyle(tail).display : null,
            borderStyle: style?.borderTopStyle ?? null, borderWidth: style?.borderTopWidth ?? null };
    })()`);
    check('reduced-motion switches to a static partial ring', reduced.media && reduced.animation === 'none' &&
        reduced.tailDisplay === 'none' && reduced.borderStyle === 'solid' && parseFloat(reduced.borderWidth) > 0, reduced);
    await capture('reduced-motion');

    await send('Emulation.setEmulatedMedia', { features: [{ name: 'forced-colors', value: 'active' }] });
    const forced = await evaluate(`(() => {
        const ring = document.querySelector('.bui-spinner .spinner');
        const tail = ring?.querySelector('.tail');
        const style = ring ? getComputedStyle(ring) : null;
        return { media: matchMedia('(forced-colors: active)').matches,
            borderStyle: style?.borderTopStyle ?? null, borderWidth: style?.borderTopWidth ?? null,
            borderColor: style?.borderTopColor ?? null, backgroundColor: style?.backgroundColor ?? null,
            tailDisplay: tail ? getComputedStyle(tail).display : null };
    })()`);
    check('forced-colors uses a system-color ring and removes decorative tail', forced.media &&
        forced.borderStyle === 'solid' && parseFloat(forced.borderWidth) > 0 && forced.tailDisplay === 'none', forced);
    await capture('forced-colors');
    await send('Emulation.setEmulatedMedia', { features: [] });

    const rtl = await evaluate(`(() => {
        document.documentElement.dir = 'rtl';
        const directions = ['before', 'after', 'above'].map(position => {
            const el = document.querySelector('.bui-spinner.' + position);
            return { position, flexDirection: el ? getComputedStyle(el).flexDirection : null };
        });
        const below = [...document.querySelectorAll('.bui-spinner')].find(e => e.querySelector('.label')?.textContent.trim() === 'Below');
        directions.push({ position: 'below', flexDirection: below ? getComputedStyle(below).flexDirection : null });
        return directions;
    })()`);
    check('logical label placements preserve their layout in RTL', rtl.length === 4 &&
        rtl.find(x => x.position === 'before')?.flexDirection === 'row-reverse' &&
        rtl.find(x => x.position === 'after')?.flexDirection === 'row' &&
        rtl.find(x => x.position === 'above')?.flexDirection === 'column-reverse' &&
        rtl.find(x => x.position === 'below')?.flexDirection === 'column', rtl);

    await send('Emulation.setDeviceMetricsOverride', { width: 320, height: 900, deviceScaleFactor: 1, mobile: false });
    const narrow = await evaluate(`(() => ({
        viewport: innerWidth, document: document.documentElement.scrollWidth,
        body: document.body.scrollWidth, spinnerCount: document.querySelectorAll('.bui-spinner').length
    }))()`);
    check('Spinner showcase has no horizontal overflow at 320px', narrow.document <= 320 &&
        narrow.body <= 320 && narrow.spinnerCount > 0, narrow);
    await capture('mobile-320');
    await send('Emulation.clearDeviceMetricsOverride');

    const dark = await evaluate(`(() => {
        document.documentElement.setAttribute('data-bui-theme', 'dark');
        return { theme: document.documentElement.getAttribute('data-bui-theme'),
            spinnerCount: document.querySelectorAll('.bui-spinner').length };
    })()`);
    check('dark-theme rendering keeps the Spinner gallery mounted', dark.theme === 'dark' && dark.spinnerCount > 0, dark);
    await capture('dark');

    check('no unexpected browser exceptions, console errors or HTTP failures', runtimeErrors.length === 0, runtimeErrors);
    const result = {
        issue: 448, capturedAt: new Date().toISOString(), browser: browserName, mode, route,
        passed: checks.filter(item => item.pass).length, failed: failures, checks, errors: runtimeErrors,
        viewportChecks: ['1440x1200', '320x900'],
        emulation: ['prefers-reduced-motion: reduce', 'forced-colors: active'],
        note: 'Browser-emulated forced-colors is not native Windows Contrast Themes. No spoken screen-reader output is claimed.'
    };
    await writeFile(join(evidenceDirectory, browserName.toLowerCase() + '-' + mode.toLowerCase() + '.json'),
        JSON.stringify(result, null, 2) + '\n', 'utf8');
    console.log('SPINNER_RESULT ' + JSON.stringify(result));
    if (failures) process.exitCode = 1;
} catch (error) {
    console.error('SPINNER_PROBE_FATAL ' + (error?.stack || error));
    process.exitCode = 1;
} finally {
    for (const waiter of pending.values()) waiter.reject(new Error('Probe ended'));
    socket?.close();
    if (browser && !browser.killed) browser.kill();
    await wait(350);
}
