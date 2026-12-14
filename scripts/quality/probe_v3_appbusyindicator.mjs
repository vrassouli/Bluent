import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { readFile, mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { tmpdir } from "node:os";

const [baseUrl, route, browserPath, browserName, renderMode, outputDirectory, profilePrefix] = process.argv.slice(2);
for (const [name, value] of Object.entries({ baseUrl, route, browserPath, browserName, renderMode, outputDirectory, profilePrefix })) {
    if (!value) throw new Error(`Missing argument: ${name}`);
}

await mkdir(outputDirectory, { recursive: true });
const profile = join(tmpdir(), `${profilePrefix}cdp`);
const pageUrl = new URL(route, baseUrl).toString();
const browserArgs = [
    "--headless=new",
    "--disable-gpu",
    "--disable-dev-shm-usage",
    "--no-first-run",
    "--no-default-browser-check",
    "--remote-debugging-port=0",
    "--remote-allow-origins=*",
    "--window-size=1440,1000",
    "--force-device-scale-factor=1",
    `--user-data-dir=${profile}`,
    pageUrl
];

const browser = spawn(browserPath, browserArgs, { windowsHide: true, stdio: "ignore" });
const checks = [];
const consoleErrors = [];
const pageExceptions = [];
const pending = new Map();
let socket;
let sequence = 0;

function check(name, passed, details = {}) {
    checks.push({ name, passed: Boolean(passed), details });
    if (!passed) console.error(`FAIL ${name}: ${JSON.stringify(details)}`);
    else console.log(`PASS ${name}`);
}

async function waitFor(predicate, timeoutMs = 15000, intervalMs = 100) {
    const started = Date.now();
    let last;
    while (Date.now() - started < timeoutMs) {
        try {
            last = await predicate();
            if (last) return last;
        } catch { }
        await new Promise(resolve => setTimeout(resolve, intervalMs));
    }
    throw new Error(`Timed out waiting for browser state; last=${JSON.stringify(last)}`);
}

async function connect() {
    const activePortPath = join(profile, "DevToolsActivePort");
    let port;
    await waitFor(async () => {
        try {
            const firstLine = (await readFile(activePortPath, "utf8")).split(/\r?\n/)[0];
            port = Number(firstLine);
            return Number.isInteger(port) && port > 0;
        } catch { return false; }
    }, 20000);

    const targets = await waitFor(async () => {
        const response = await fetch(`http://127.0.0.1:${port}/json/list`);
        if (!response.ok) return false;
        const list = await response.json();
        return list.find(item => item.type === "page" && item.webSocketDebuggerUrl);
    }, 15000);

    socket = new WebSocket(targets.webSocketDebuggerUrl);
    await new Promise((resolve, reject) => {
        socket.addEventListener("open", resolve, { once: true });
        socket.addEventListener("error", reject, { once: true });
    });

    socket.addEventListener("message", event => {
        const message = JSON.parse(typeof event.data === "string" ? event.data : Buffer.from(event.data).toString("utf8"));
        if (message.id && pending.has(message.id)) {
            const item = pending.get(message.id);
            pending.delete(message.id);
            if (message.error) item.reject(new Error(message.error.message));
            else item.resolve(message.result);
        } else if (message.method === "Runtime.exceptionThrown") {
            pageExceptions.push(message.params.exceptionDetails?.exception?.description ?? message.params.exceptionDetails?.text ?? "Runtime exception");
        } else if (message.method === "Runtime.consoleAPICalled" && message.params.type === "error") {
            consoleErrors.push((message.params.args ?? []).map(item => item.value ?? item.description ?? "").join(" "));
        } else if (message.method === "Log.entryAdded" && message.params.entry?.level === "error") {
            consoleErrors.push(message.params.entry.text ?? "Browser log error");
        }
    });
    return port;
}

function send(method, params = {}) {
    const id = ++sequence;
    return new Promise((resolve, reject) => {
        const timeout = setTimeout(() => {
            if (pending.has(id)) {
                pending.delete(id);
                reject(new Error(`CDP command timed out: ${method}`));
            }
        }, 20000);
        pending.set(id, {
            resolve: value => { clearTimeout(timeout); resolve(value); },
            reject: error => { clearTimeout(timeout); reject(error); }
        });
        socket.send(JSON.stringify({ id, method, params }));
    });
}

async function evaluate(expression) {
    const response = await send("Runtime.evaluate", {
        expression,
        awaitPromise: true,
        returnByValue: true,
        userGesture: true
    });
    if (response.exceptionDetails) {
        throw new Error(response.exceptionDetails.exception?.description ?? response.exceptionDetails.text);
    }
    return response.result?.value;
}

async function clickButton(label) {
    const box = await evaluate(`(() => {
        const button = [...document.querySelectorAll('button')].find(item => item.textContent.trim() === ${JSON.stringify(label)});
        button?.scrollIntoView({ block: 'center', inline: 'nearest' });
        const rect = button?.getBoundingClientRect();
        return rect && rect.width > 0 && rect.height > 0 ? {
            x: rect.left + rect.width / 2,
            y: rect.top + rect.height / 2,
            width: rect.width,
            height: rect.height,
            disabled: button.disabled
        } : null;
    })()`);
    if (!box || box.disabled) throw new Error(`Button is not interactable: ${label} ${JSON.stringify(box)}`);
    await send("Input.dispatchMouseEvent", { type: "mouseMoved", x: box.x, y: box.y });
    await send("Input.dispatchMouseEvent", { type: "mousePressed", x: box.x, y: box.y, button: "left", clickCount: 1 });
    await send("Input.dispatchMouseEvent", { type: "mouseReleased", x: box.x, y: box.y, button: "left", clickCount: 1 });
}

async function state() {
    return evaluate(`(() => ({
        ready: document.querySelector('#app-busy-indicator-${renderMode === "InteractiveServer" ? "server" : "wasm"}-ready')?.dataset.ready ?? null,
        progressBars: [...document.querySelectorAll('[role="progressbar"]')].map(element => {
            const wrapper = element.parentElement;
            const bar = element.querySelector('.bar');
            const progress = element.querySelector('.progress');
            const barStyle = getComputedStyle(bar);
            const forcedColorsActive = matchMedia('(forced-colors: active)').matches;
            const systemColor = (name) => {
                if (!forcedColorsActive) return null;
                const probe = document.createElement('span');
                probe.style.color = name;
                document.body.appendChild(probe);
                const value = getComputedStyle(probe).color;
                probe.remove();
                return value;
            };
            return {
                label: element.getAttribute('aria-label'),
                valueNow: element.getAttribute('aria-valuenow'),
                tabIndex: element.tabIndex,
                wrapperPointerEvents: getComputedStyle(wrapper).pointerEvents,
                wrapperStyle: wrapper.getAttribute('style'),
                animationName: barStyle.animationName,
                animationDuration: barStyle.animationDuration,
                animationIterationCount: barStyle.animationIterationCount,
                barBackground: barStyle.backgroundColor,
                barBackgroundImage: barStyle.backgroundImage,
                forcedColorAdjust: barStyle.forcedColorAdjust,
                systemHighlight: systemColor('Highlight'),
                trackBackground: getComputedStyle(progress).backgroundColor,
                trackOutline: getComputedStyle(progress).outlineStyle
            };
        }),
        busyValues: [...document.querySelectorAll('[aria-busy]')].map(element => element.getAttribute('aria-busy')),
        viewportWidth: innerWidth,
        documentWidth: document.documentElement.scrollWidth,
        reducedMotion: matchMedia('(prefers-reduced-motion: reduce)').matches,
        forcedColors: matchMedia('(forced-colors: active)').matches,
        darkScheme: matchMedia('(prefers-color-scheme: dark)').matches
    }))()`);
}

async function waitForBars(count, timeoutMs = 5000) {
    return waitFor(async () => {
        const current = await state();
        return current.progressBars.length === count ? current : false;
    }, timeoutMs);
}

async function capture(name) {
    const result = await send("Page.captureScreenshot", { format: "png", fromSurface: true, captureBeyondViewport: false });
    await writeFile(join(outputDirectory, name), Buffer.from(result.data, "base64"));
}

async function activeAndComplete(label, count = 1) {
    await clickButton(label);
    const active = await waitForBars(count, 5000);
    check(`${label}: progress visible`, active.progressBars.length === count, active);
    await waitForBars(0, 8000);
    return active;
}

let fatalError;
let browserVersion;
try {
    const debuggingPort = await connect();
    await send("Page.enable");
    await send("Runtime.enable");
    await send("Log.enable");
    await send("Network.enable");
    await send("Accessibility.enable");
    browserVersion = await send("Browser.getVersion");
    await send("Page.navigate", { url: pageUrl });

    const readySelector = renderMode === "InteractiveServer"
        ? "#app-busy-indicator-server-ready"
        : "#app-busy-indicator-wasm-ready";
    await waitFor(async () => evaluate(`document.readyState === 'complete' && document.querySelector(${JSON.stringify(readySelector)})?.dataset.ready === 'true'`), 90000);

    const initial = await state();
    check("initial state is idle", initial.progressBars.length === 0 && initial.busyValues.includes("false"), initial);

    await clickButton("Run one operation");
    const single = await waitForBars(1, 5000);
    check("single operation renders one named indeterminate progressbar",
        single.progressBars[0]?.label === "Refreshing application workspace" && single.progressBars[0]?.valueNow === null, single.progressBars);
    check("visual indicator does not capture focus or pointer input",
        single.progressBars[0]?.tabIndex === -1 && single.progressBars[0]?.wrapperPointerEvents === "none", single.progressBars[0]);
    check("host aria-busy is explicitly true while active", single.busyValues.includes("true"), single.busyValues);

    const axTree = await send("Accessibility.getFullAXTree");
    const namedProgress = (axTree.nodes ?? []).filter(node => node.role?.value === "progressbar" && node.name?.value === "Refreshing application workspace");
    check("browser accessibility tree exposes the named progressbar", namedProgress.length >= 1, namedProgress.map(node => ({ role: node.role?.value, name: node.name?.value })));
    await capture(`${browserName.toLowerCase()}-${renderMode.toLowerCase()}-busy.png`);
    const singleDone = await waitFor(async () => {
        const current = await state();
        return current.progressBars.length === 0 ? current : false;
    }, 7000);
    check("single operation clears progress and host aria-busy", singleDone.busyValues.includes("false"), singleDone.busyValues);

    await clickButton("Run overlapping operations");
    await waitForBars(1, 5000);
    await new Promise(resolve => setTimeout(resolve, 1650));
    const overlap = await state();
    check("overlapping operations retain progress after the shorter operation completes",
        overlap.progressBars.length === 1 && overlap.busyValues.includes("true"), overlap);
    const overlapDone = await waitFor(async () => {
        const current = await state();
        return current.progressBars.length === 0 ? current : false;
    }, 7000);
    check("overlapping operations clear only after the longest operation completes", overlapDone.busyValues.includes("false"), overlapDone.busyValues);

    await activeAndComplete("Run from background thread");
    check("background-thread operation clears busy state", (await state()).busyValues.includes("false"));

    await clickButton("Load preview");
    const local = await waitForBars(2, 5000);
    check("local positioned host composes a second progressbar", local.progressBars.length === 2 && local.progressBars.some(item => item.label === "Loading the local preview"), local.progressBars);
    check("local host has logical inset placement", local.progressBars.some(item => (item.wrapperStyle ?? "").includes("inset-inline")), local.progressBars.map(item => item.wrapperStyle));
    await waitForBars(0, 7000);

    await clickButton("بارگذاری اطلاعات");
    await waitFor(async () => {
        const result = await evaluate(`(() => [...document.querySelectorAll('[dir="rtl"] [role="progressbar"]')].map(element => ({ label: element.getAttribute('aria-label'), now: element.getAttribute('aria-valuenow') })))()`);
        return result.some(item => item.label === "بارگذاری اطلاعات") ? result : false;
    }, 5000).then(rtl => check("RTL host exposes a Persian named progressbar", rtl.some(item => item.label === "بارگذاری اطلاعات" && item.now === null), rtl));
    await waitForBars(0, 7000);

    // Theme changes are owned by the existing Bluent token layer, not by this wrapper.
    await clickButton("Run one operation");
    const themeState = await waitForBars(1, 5000);
    const themeColors = await evaluate(`(() => {
        const root = document.documentElement;
        const progress = document.querySelector('[role="progressbar"] .progress');
        const bar = document.querySelector('[role="progressbar"] .bar');
        root.setAttribute('data-bui-theme', 'light');
        const light = { track: getComputedStyle(progress).backgroundColor, bar: getComputedStyle(bar).backgroundColor };
        root.setAttribute('data-bui-theme', 'dark');
        const dark = { track: getComputedStyle(progress).backgroundColor, bar: getComputedStyle(bar).backgroundColor };
        root.setAttribute('data-bui-theme', 'light');
        return { light, dark };
    })()`);
    check("existing Fluent theme tokens resolve distinct light and dark progress colors",
        themeColors.light.track !== themeColors.dark.track && themeColors.light.bar !== themeColors.dark.bar, themeColors);
    check("theme test left the host in light mode", await evaluate("document.documentElement.getAttribute('data-bui-theme') === 'light'"), themeColors);
    await waitForBars(0, 7000);

    // Reduced-motion uses the existing ProgressBar's finite, one-shot motion rule.
    await send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }] });
    await clickButton("Run one operation");
    const reduced = await waitForBars(1, 5000);
    check("reduced-motion media feature is active", reduced.reducedMotion === true, reduced.reducedMotion);
    check("reduced motion uses one finite progress cue",
        reduced.progressBars[0]?.animationIterationCount === "1" && reduced.progressBars[0]?.animationDuration === "1.2s" && reduced.progressBars[0]?.animationName.includes("progressbar-reduced-once"), reduced.progressBars[0]);
    await waitForBars(0, 7000);

    // Forced-colors styling is verified as browser emulation, not native OS High Contrast.
    await send("Emulation.setEmulatedMedia", { features: [{ name: "forced-colors", value: "active" }] });
    await clickButton("Run one operation");
    const forced = await waitForBars(1, 5000);
    check("forced-colors browser emulation is active", forced.forcedColors === true, forced.forcedColors);
    check("forced-colors uses system outline and Highlight segment",
        forced.progressBars[0]?.trackOutline !== "none" &&
        forced.progressBars[0]?.forcedColorAdjust === "none" &&
        forced.progressBars[0]?.barBackground === forced.progressBars[0]?.systemHighlight &&
        forced.progressBars[0]?.barBackgroundImage === "none", forced.progressBars[0]);
    await waitForBars(0, 7000);

    // Restore media emulation before checking the narrow layout.
    await send("Emulation.setEmulatedMedia", { features: [] });
    await send("Emulation.setDeviceMetricsOverride", { width: 320, height: 900, deviceScaleFactor: 1, mobile: true });
    const narrow = await waitFor(async () => {
        const current = await state();
        return current.viewportWidth === 320 ? current : false;
    }, 5000);
    check("320px viewport has no horizontal document overflow", narrow.documentWidth <= narrow.viewportWidth, narrow);
    await capture(`${browserName.toLowerCase()}-${renderMode.toLowerCase()}-320px.png`);

    check("browser page has no uncaught runtime exceptions", pageExceptions.length === 0, pageExceptions);
    check("browser page has no console errors", consoleErrors.length === 0, consoleErrors);

    await writeFile(join(outputDirectory, `${browserName.toLowerCase()}-${renderMode.toLowerCase()}-summary.json`), JSON.stringify({
        issue: 490,
        browser: browserName,
        renderMode,
        route,
        pageUrl,
        browserVersion,
        debuggingPort,
        checks,
        consoleErrors,
        pageExceptions,
        passed: checks.filter(item => item.passed).length,
        failed: checks.filter(item => !item.passed).length
    }, null, 2));
} catch (error) {
    fatalError = error;
    console.error(error?.stack ?? String(error));
} finally {
    try { socket?.close(); } catch { }
    try { browser.kill(); } catch { }
    await new Promise(resolve => setTimeout(resolve, 250));
}

if (fatalError || checks.some(item => !item.passed)) {
    const summary = {
        issue: 490,
        browser: browserName,
        renderMode,
        route,
        pageUrl,
        browserVersion,
        checks,
        consoleErrors,
        pageExceptions,
        fatalError: fatalError?.stack ?? (fatalError ? String(fatalError) : null),
        passed: checks.filter(item => item.passed).length,
        failed: checks.filter(item => !item.passed).length
    };
    await writeFile(join(outputDirectory, `${browserName.toLowerCase()}-${renderMode.toLowerCase()}-summary.json`), JSON.stringify(summary, null, 2));
    process.exitCode = 1;
} else {
    console.log(`AppBusyIndicator ${browserName} ${renderMode}: ${checks.length}/${checks.length} checks passed.`);
}
