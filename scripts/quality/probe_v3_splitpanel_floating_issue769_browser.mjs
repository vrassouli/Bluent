import { spawn, spawnSync } from "node:child_process";
import { mkdtemp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { basename, join } from "node:path";
import { setTimeout as delay } from "node:timers/promises";

const args = process.argv.slice(2);
const base = (args[0] || "").replace(/\/$/, "");
const browserPath = args[1];
const browserName = args[2] || "Chrome";
const outputDirectory = args[3] || "docs/v3/quality/evidence/issue-769/browser-production";
if (!base || !browserPath) {
    throw new Error("Usage: probe_v3_splitpanel_floating_issue769_browser.mjs <baseUrl> <browserPath> [browserName] [outputDirectory]");
}
await mkdir(outputDirectory, { recursive: true });
const profile = await mkdtemp(join(tmpdir(), "bluent-v3-769-floating-"));
const checks = [], failures = [], runtimeErrors = [], httpFailures = [], pending = new Map();
let sequence = 0, ws, browser, version, cleanupResult = null;
const reportPath = join(outputDirectory, browserName.toLowerCase() + "-report.json");
const encoded = value => JSON.stringify(value);

function check(name, passed, detail = null) {
    checks.push({ name, passed: !!passed, detail });
    console.log("QA " + (passed ? "PASS " : "FAIL ") + name);
    if (!passed) failures.push(name);
}

async function waitFor(fn, timeoutMs = 25000) {
    const end = Date.now() + timeoutMs;
    while (Date.now() < end) {
        try { const result = await fn(); if (result) return result; } catch { }
        await delay(120);
    }
    throw new Error("Timed out waiting for browser state");
}

function send(method, params = {}) {
    const id = ++sequence;
    return new Promise((resolve, reject) => {
        const timer = setTimeout(() => { pending.delete(id); reject(new Error("CDP timeout: " + method)); }, 20000);
        pending.set(id, {
            resolve: result => { clearTimeout(timer); resolve(result); },
            reject: error => { clearTimeout(timer); reject(error); }
        });
        ws.send(JSON.stringify({ id, method, params }));
    });
}

async function evaluate(expression) {
    const response = await send("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true, userGesture: true });
    if (response.exceptionDetails) throw new Error("Browser exception: " + response.exceptionDetails.text);
    return response.result && response.result.value;
}

async function clickButton(selector, text) {
    return evaluate("(() => { const root=document.querySelector(" + encoded(selector) + "); const b=[...(root || document).querySelectorAll('button')].find(x=>x.innerText.trim().includes(" + encoded(text) + ")); if(!b || b.disabled) return false; b.click(); return true; })()");
}

async function clickNamedButton(selector, name) {
    return evaluate("(() => { const root=document.querySelector(" + encoded(selector) + "); const b=root && root.querySelector('button[aria-label=' + " + encoded(encoded(name)) + " + ']'); if(!b || b.disabled) return false; b.click(); return true; })()");
}

async function geometry() {
    return evaluate(`(() => {
        const rect = sel => {
            const e = document.querySelector(sel);
            if (!e) return null;
            const r = e.getBoundingClientRect();
            const cs = getComputedStyle(e);
            return {
                left: Math.round(r.left), right: Math.round(r.right),
                top: Math.round(r.top), bottom: Math.round(r.bottom),
                width: Math.round(r.width), height: Math.round(r.height),
                position: cs.position, zIndex: Number(cs.zIndex) || 0,
                background: cs.backgroundColor, classes: e.className
            };
        };
        return {
            split: rect('.floating-probe-split'),
            header: rect('.floating-probe-split > .header-panel'),
            footer: rect('.floating-probe-split > .footer-panel'),
            startSide: rect('.floating-probe-split > .startside-panel'),
            endSide: rect('.floating-probe-split > .endside-panel'),
            start: rect('.floating-probe-split > .start-panel'),
            end: rect('.floating-probe-split > .end-panel'),
            top: rect('.floating-probe-split > .top-panel'),
            bottom: rect('.floating-probe-split > .bottom-panel'),
            center: rect('.floating-probe-split > .center-panel'),
            dir: document.querySelector('.floating-probe-shell')?.dir || 'ltr',
            overflow: document.documentElement.scrollWidth - innerWidth
        };
    })()`);
}

async function readSeparator(selector) {
    return evaluate("(() => { const e=document.querySelector(" + encoded(selector) + "); const r=e?.getBoundingClientRect(); if(!e || !r || !e.hasAttribute('aria-valuenow')) return null; return {x:r.left+r.width/2,y:r.top+r.height/2,value:Number(e.getAttribute('aria-valuenow')),min:Number(e.getAttribute('aria-valuemin')),max:e.hasAttribute('aria-valuemax')?Number(e.getAttribute('aria-valuemax')):null}; })()");
}

async function dragSeparator(selector, deltaX, deltaY = 0) {
    const before = await waitFor(() => readSeparator(selector));
    await send("Input.dispatchMouseEvent", { type: "mouseMoved", x: before.x, y: before.y });
    await send("Input.dispatchMouseEvent", { type: "mousePressed", x: before.x, y: before.y, button: "left", buttons: 1, clickCount: 1 });
    await send("Input.dispatchMouseEvent", { type: "mouseMoved", x: before.x + deltaX, y: before.y + deltaY, button: "left", buttons: 1 });
    await delay(250);
    await send("Input.dispatchMouseEvent", { type: "mouseReleased", x: before.x + deltaX, y: before.y + deltaY, button: "left", buttons: 0 });
    return waitFor(async () => { const after = await readSeparator(selector); return after && after.value !== before.value ? { before, after } : null; });
}

async function keyboardResize(selector, key, shiftKey = true) {
    const before = await waitFor(() => readSeparator(selector));
    await evaluate("document.querySelector(" + encoded(selector) + ")?.focus()");
    await delay(80);
    await send("Input.dispatchKeyEvent", { type: "keyDown", key, code: key, modifiers: shiftKey ? 8 : 0 });
    await send("Input.dispatchKeyEvent", { type: "keyUp", key, code: key, modifiers: shiftKey ? 8 : 0 });
    return waitFor(async () => { const after = await readSeparator(selector); return after && after.value !== before.value ? { before, after } : null; });
}

async function screenshot(name) {
    const image = await send("Page.captureScreenshot", { format: "png", fromSurface: true, captureBeyondViewport: true });
    await writeFile(join(outputDirectory, name), Buffer.from(image.data, "base64"));
}

try {
    browser = spawn(browserPath, [
        "--headless=new", "--no-sandbox", "--disable-gpu", "--no-first-run",
        "--disable-extensions", "--disable-crash-reporter", "--disable-breakpad",
        "--remote-debugging-port=0", "--remote-allow-origins=*",
        "--window-size=1440,1000", "--force-device-scale-factor=1",
        "--user-data-dir=" + profile, "about:blank"
    ], { stdio: "ignore", windowsHide: true });

    const port = await waitFor(async () => {
        const text = await readFile(join(profile, "DevToolsActivePort"), "utf8");
        const number = Number(text.trim().split(/\r?\n/)[0]);
        return Number.isInteger(number) && number > 0 ? number : null;
    }, 60000);

    const tabs = await (await fetch("http://127.0.0.1:" + port + "/json/list")).json();
    const tab = tabs.find(item => item.type === "page" && item.webSocketDebuggerUrl);
    if (!tab) throw new Error("No browser page target");
    ws = new WebSocket(tab.webSocketDebuggerUrl);
    await new Promise((resolve, reject) => {
        ws.addEventListener("open", resolve, { once: true });
        ws.addEventListener("error", reject, { once: true });
    });
    ws.addEventListener("message", event => {
        const message = JSON.parse(event.data);
        if (message.id && pending.has(message.id)) {
            const waiter = pending.get(message.id); pending.delete(message.id);
            if (message.error) waiter.reject(new Error(JSON.stringify(message.error)));
            else waiter.resolve(message.result || {});
        }
        if (message.method === "Runtime.exceptionThrown")
            runtimeErrors.push((message.params?.exceptionDetails?.text || "runtime exception") + ": " + (message.params?.exceptionDetails?.exception?.description || ""));
        if (message.method === "Runtime.consoleAPICalled" && message.params?.type === "error")
            runtimeErrors.push((message.params?.args || []).map(x => x.value || x.description || "").join(" ").slice(0, 400));
        if (message.method === "Network.responseReceived" && message.params?.response?.status >= 400)
            httpFailures.push({ status: message.params.response.status, url: message.params.response.url });
    });

    await send("Page.enable");
    await send("Runtime.enable");
    await send("Network.enable");
    await send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 1000, deviceScaleFactor: 1, mobile: false });
    version = await send("Browser.getVersion");
    await send("Page.navigate", { url: base + "/compatibility/split-panel-floating-server" });

    await waitFor(() => evaluate("document.querySelector('#floating-overlay-server-ready')?.dataset.ready==='true'"), 60000);
    await waitFor(() => evaluate("document.querySelectorAll('.floating-probe-split .bui-dock-container.open').length === 4"), 30000);

    // 1. Baseline pinned geometry
    const pinnedBaseline = await geometry();
    check("All four pinned regions start in normal Grid layout", pinnedBaseline.start.position === "relative" && pinnedBaseline.end.position === "relative" && pinnedBaseline.top.position === "relative" && pinnedBaseline.bottom.position === "relative", pinnedBaseline);

    // Resize Pinned Start via drag to verify pinned resize works and persists
    const pinnedDrag = await dragSeparator(".floating-probe-split > .start-panel > .start-resizer", 40, 0);
    check("Pinned Start resizes via pointer drag", pinnedDrag.after.value > pinnedDrag.before.value, pinnedDrag);
    const pinnedStartSize = pinnedDrag.after.value;

    // 2. Switch all 4 panels to Floating: Center MUST expand to fill full workspace between rails/header/footer
    await clickButton(".floating-probe-toolbar", "Float All");
    await waitFor(() => evaluate("document.querySelectorAll('.floating-probe-split > .split-panel.floating').length === 4"));
    const allFloating = await geometry();
    const workspaceLeft = allFloating.startSide.right;
    const workspaceRight = allFloating.endSide.left;
    const workspaceTop = allFloating.header.bottom;
    const workspaceBottom = allFloating.footer.top;

    check("Floating removes all 4 panels from Grid allocation (position: absolute)", allFloating.start.position === "absolute" && allFloating.end.position === "absolute" && allFloating.top.position === "absolute" && allFloating.bottom.position === "absolute", { start: allFloating.start.position, end: allFloating.end.position, top: allFloating.top.position, bottom: allFloating.bottom.position });
    check("Center expands to full workspace bounds when all 4 panels float", Math.abs(allFloating.center.left - workspaceLeft) <= 2 && Math.abs(allFloating.center.right - workspaceRight) <= 2 && Math.abs(allFloating.center.top - workspaceTop) <= 2 && Math.abs(allFloating.center.bottom - workspaceBottom) <= 2, { center: allFloating.center, workspace: { workspaceLeft, workspaceRight, workspaceTop, workspaceBottom } });
    check("All 4 floating panels align to workspace edges without covering Header, Footer, StartSide or EndSide",
        Math.abs(allFloating.start.left - workspaceLeft) <= 2 && allFloating.start.top >= workspaceTop - 1 && allFloating.start.bottom <= workspaceBottom + 1 &&
        Math.abs(allFloating.end.right - workspaceRight) <= 2 && allFloating.end.top >= workspaceTop - 1 && allFloating.end.bottom <= workspaceBottom + 1 &&
        Math.abs(allFloating.top.top - workspaceTop) <= 2 && allFloating.top.left >= workspaceLeft - 1 && allFloating.top.right <= workspaceRight + 1 &&
        Math.abs(allFloating.bottom.bottom - workspaceBottom) <= 2 && allFloating.bottom.left >= workspaceLeft - 1 && allFloating.bottom.right <= workspaceRight + 1,
        { start: allFloating.start, end: allFloating.end, top: allFloating.top, bottom: allFloating.bottom, workspace: { workspaceLeft, workspaceRight, workspaceTop, workspaceBottom } });

    await screenshot(browserName.toLowerCase() + "-floating-all-ltr.png");

    // 3. Hit testing: Center button in the middle of the workspace must be clickable (no accidental pointer interception)
    const centerHit = await evaluate(`(() => {
        const btn = [...document.querySelectorAll('.floating-probe-center button')].find(b => b.innerText.includes('Center action'));
        if (!btn) return { found: false };
        const r = btn.getBoundingClientRect();
        const el = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
        return { found: true, hitMatchesButton: btn.contains(el), x: r.left + r.width / 2, y: r.top + r.height / 2 };
    })()`);
    check("Center action is not intercepted by floating overlays (elementFromPoint)", centerHit.found && centerHit.hitMatchesButton, centerHit);
    await send("Input.dispatchMouseEvent", { type: "mousePressed", x: centerHit.x, y: centerHit.y, button: "left", buttons: 1, clickCount: 1 });
    await send("Input.dispatchMouseEvent", { type: "mouseReleased", x: centerHit.x, y: centerHit.y, button: "left", buttons: 0 });
    await waitFor(() => evaluate("document.querySelector('#floating-probe-center-clicks')?.dataset.clicks === '1'"));
    check("Real pointer click reaches Center while floating panels are open", true);

    // 4. Multiple floating panels stacking order: clicking exposed middle of Start brings it above Bottom
    const zBefore = await geometry();
    const startClickX = zBefore.start.left + 40;
    const startClickY = zBefore.start.top + Math.round(zBefore.start.height / 2);
    await send("Input.dispatchMouseEvent", { type: "mousePressed", x: startClickX, y: startClickY, button: "left", buttons: 1, clickCount: 1 });
    await send("Input.dispatchMouseEvent", { type: "mouseReleased", x: startClickX, y: startClickY, button: "left", buttons: 0 });
    await waitFor(async () => {
        const g = await geometry();
        return g.start.zIndex > g.bottom.zIndex && g.start.zIndex > g.end.zIndex && g.start.zIndex > g.top.zIndex;
    });
    const zAfter = await geometry();
    check("Pointer interaction promotes floating Start panel to top of stacking order", zAfter.start.zIndex > zAfter.bottom.zIndex && zAfter.start.zIndex > zAfter.end.zIndex, { before: { start: zBefore.start.zIndex, bottom: zBefore.bottom.zIndex }, after: { start: zAfter.start.zIndex, bottom: zAfter.bottom.zIndex } });

    // 5. Floating resize (pointer + keyboard) changes only floating panel and leaves Center unchanged
    const centerBeforeResize = zAfter.center;
    const floatPointerDrag = await dragSeparator(".floating-probe-split > .start-panel > .start-resizer", 70, 0);
    const afterFloatPointer = await geometry();
    check("Floating Start pointer drag resizes overlay without changing Center geometry",
        floatPointerDrag.after.value > floatPointerDrag.before.value &&
        afterFloatPointer.center.width === centerBeforeResize.width &&
        afterFloatPointer.center.left === centerBeforeResize.left,
        { drag: floatPointerDrag, centerBefore: centerBeforeResize, centerAfter: afterFloatPointer.center });

    const floatKeyboardResize = await keyboardResize(".floating-probe-split > .end-panel > .end-resizer", "ArrowLeft", true);
    const afterFloatKeyboard = await geometry();
    check("Floating End keyboard resize (Shift+ArrowLeft) grows overlay without changing Center geometry",
        floatKeyboardResize.after.value > floatKeyboardResize.before.value &&
        afterFloatKeyboard.center.width === centerBeforeResize.width,
        { kb: floatKeyboardResize, centerAfter: afterFloatKeyboard.center });

    // Clamp check via Home/End keys on Floating Top
    const floatTopMax = await keyboardResize(".floating-probe-split > .top-panel > .top-resizer", "End", false);
    const floatTopMin = await keyboardResize(".floating-probe-split > .top-panel > .top-resizer", "Home", false);
    check("Floating Top keyboard Home/End respects configured Min/Max bounds (96..200)", floatTopMax.after.value === 200 && floatTopMin.after.value === 96, { max: floatTopMax.after.value, min: floatTopMin.after.value });

    // 6. Switching back to Pinned restores exact pinned Start size independently of floating Start size
    const floatingStartSize = floatPointerDrag.after.value;
    await clickButton(".floating-probe-toolbar", "Pin All");
    await waitFor(() => evaluate("document.querySelectorAll('.floating-probe-split > .split-panel.floating').length === 0"));
    const restoredPinnedStart = await readSeparator(".floating-probe-split > .start-panel > .start-resizer");
    check("Returning to Pinned restores independent pinned Start size", restoredPinnedStart.value === pinnedStartSize && restoredPinnedStart.value !== floatingStartSize, { pinnedStartSize, floatingStartSize, restored: restoredPinnedStart.value });

    // Switching back to Floating restores floating Start size
    await clickButton(".floating-probe-toolbar", "Float All");
    await waitFor(() => evaluate("document.querySelectorAll('.floating-probe-split > .split-panel.floating').length === 4"));
    const restoredFloatingStart = await readSeparator(".floating-probe-split > .start-panel > .start-resizer");
    check("Returning to Floating restores independent floating Start size", restoredFloatingStart.value === floatingStartSize, { floatingStartSize, restored: restoredFloatingStart.value });

    // 7. Close & reopen floating Start: no stale overlay, Center geometry stable
    const centerBeforeClose = (await geometry()).center;
    await clickNamedButton(".floating-probe-split > .start-panel", "Close Explorer");
    await waitFor(() => evaluate("!document.querySelector('.floating-probe-split > .start-panel')?.classList.contains('floating')"));
    const closedGeom = await geometry();
    check("Closing floating Start removes overlay cleanly without moving Center",
        !closedGeom.start.classes.includes("floating") && closedGeom.start.width <= 1 &&
        closedGeom.center.width === centerBeforeClose.width && closedGeom.center.left === centerBeforeClose.left,
        { start: closedGeom.start, center: closedGeom.center, centerBeforeClose });

    await clickNamedButton(".floating-probe-split > .startside-panel", "Explorer");
    await waitFor(() => evaluate("document.querySelector('.floating-probe-split > .start-panel')?.classList.contains('floating')"));
    const reopenedStart = await readSeparator(".floating-probe-split > .start-panel > .start-resizer");
    check("Reopening floating Start restores its floating size cleanly", reopenedStart.value === floatingStartSize, { reopenedStart, floatingStartSize });

    // 8. RTL positioning verification
    await clickButton(".floating-probe-toolbar", "Direction:");
    await waitFor(() => evaluate("document.querySelector('.floating-probe-shell')?.dir === 'rtl'"));
    await delay(150);
    const rtlGeom = await geometry();
    const rtlWorkspaceLeft = rtlGeom.endSide.right;
    const rtlWorkspaceRight = rtlGeom.startSide.left;
    check("In RTL, Start floats on the right workspace edge and End floats on the left workspace edge",
        Math.abs(rtlGeom.start.right - rtlWorkspaceRight) <= 2 &&
        Math.abs(rtlGeom.end.left - rtlWorkspaceLeft) <= 2 &&
        rtlGeom.start.left > rtlGeom.end.right,
        { start: rtlGeom.start, end: rtlGeom.end, rtlWorkspaceLeft, rtlWorkspaceRight });
    await screenshot(browserName.toLowerCase() + "-floating-all-rtl.png");

    // 9. Dark theme verification
    await clickButton(".floating-probe-toolbar", "Theme:");
    await waitFor(() => evaluate("document.querySelector('.floating-probe-shell')?.dataset.buiTheme === 'dark'"));
    await delay(150);
    await screenshot(browserName.toLowerCase() + "-floating-dark-rtl.png");
    // Return to LTR + Light for DockName and responsive checks
    await clickButton(".floating-probe-toolbar", "Direction:");
    await clickButton(".floating-probe-toolbar", "Theme:");
    await waitFor(() => evaluate("document.querySelector('.floating-probe-shell')?.dir === 'ltr' && document.querySelector('.floating-probe-shell')?.dataset.buiTheme === 'light'"));

    // 10. DockName switch does not leak Floating mode from probe-start to probe-start-alt (which is Pinned)
    await clickButton(".floating-probe-toolbar", "Start DockName:");
    await waitFor(() => evaluate("!document.querySelector('.floating-probe-split > .start-panel')?.classList.contains('floating')"));
    const altGeom = await geometry();
    check("Switching DockName resets SplitPanel floating state without leaking", !altGeom.start.classes.includes("floating") && altGeom.start.position === "relative", altGeom.start);
    await clickButton(".floating-probe-toolbar", "Start DockName:");
    await waitFor(() => evaluate("document.querySelector('.floating-probe-split > .start-panel')?.classList.contains('floating')"));

    // 11. Responsive viewports (Tablet 768px, Mobile 390px, Mobile 320px) + reduced motion + forced-colors
    for (const [label, width, height] of [["tablet-768", 768, 900], ["mobile-390", 390, 844], ["mobile-320", 320, 720]]) {
        await send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1, mobile: false });
        await delay(250);
        const r = await geometry();
        check(`${label} viewport has no page-level horizontal overflow with floating overlays`, r.overflow <= 1, { width, overflow: r.overflow, start: r.start, center: r.center });
        if (label === "mobile-390") await screenshot(browserName.toLowerCase() + "-floating-mobile-390.png");
    }
    await send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 1000, deviceScaleFactor: 1, mobile: false });

    await send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }] });
    check("Reduced-motion emulation activates cleanly", await evaluate("matchMedia('(prefers-reduced-motion: reduce)').matches"));
    await send("Emulation.setEmulatedMedia", { features: [{ name: "forced-colors", value: "active" }] });
    check("Browser-emulated forced-colors activates cleanly", await evaluate("matchMedia('(forced-colors: active)').matches"));
    await screenshot(browserName.toLowerCase() + "-floating-forced-colors.png");
    await send("Emulation.setEmulatedMedia", { features: [] });

    // 12. Floating DockContainer auto-focus & light-dismiss (default DismissOnOutsideInteraction=true)
    await evaluate("document.querySelector('.floating-dismiss-split')?.scrollIntoView({block:'center'})");
    await delay(150);
    await clickNamedButton(".floating-dismiss-split > .startside-panel", "Transient Explorer");
    await waitFor(() => evaluate("document.querySelector('.floating-dismiss-split .bui-dock-container.open.floating') !== null"));
    await waitFor(() => evaluate("document.activeElement?.closest('.floating-dismiss-split .bui-dock-container.floating') !== null"), 5000);
    check("Opening transient floating DockContainer moves focus into the floating panel", true);

    // Click inside button must NOT dismiss
    await evaluate("document.querySelector('.floating-dismiss-split .dismiss-inside-action')?.click()");
    await delay(200);
    check("Clicking inside transient floating panel keeps it open", await evaluate("document.querySelector('.floating-dismiss-split .bui-dock-container.open.floating') !== null"));

    // Click resizer must NOT dismiss
    const dismissResizer = await waitFor(() => readSeparator(".floating-dismiss-split > .start-panel > .start-resizer"));
    await send("Input.dispatchMouseEvent", { type: "mousePressed", x: dismissResizer.x, y: dismissResizer.y, button: "left", buttons: 1, clickCount: 1 });
    await send("Input.dispatchMouseEvent", { type: "mouseMoved", x: dismissResizer.x + 25, y: dismissResizer.y, button: "left", buttons: 1 });
    await delay(150);
    await send("Input.dispatchMouseEvent", { type: "mouseReleased", x: dismissResizer.x + 25, y: dismissResizer.y, button: "left", buttons: 0 });
    await delay(200);
    check("Dragging transient floating panel resizer keeps it open", await evaluate("document.querySelector('.floating-dismiss-split .bui-dock-container.open.floating') !== null"));

    // Click outside button MUST dismiss
    const outsideBtn = await evaluate("(() => { const b = document.querySelector('.dismiss-outside-target'); if (!b) return null; const r = b.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; })()");
    await send("Input.dispatchMouseEvent", { type: "mousePressed", x: outsideBtn.x, y: outsideBtn.y, button: "left", buttons: 1, clickCount: 1 });
    await send("Input.dispatchMouseEvent", { type: "mouseReleased", x: outsideBtn.x, y: outsideBtn.y, button: "left", buttons: 0 });
    await waitFor(() => evaluate("document.querySelector('.floating-dismiss-split .bui-dock-container.open') === null"), 5000);
    check("Pointer click outside transient floating panel dismisses it", true);

    // Reopen and press Escape -> dismisses and restores focus to matching DockBar button
    await clickNamedButton(".floating-dismiss-split > .startside-panel", "Transient Explorer");
    await waitFor(() => evaluate("document.querySelector('.floating-dismiss-split .bui-dock-container.open.floating') !== null"));
    await waitFor(() => evaluate("document.activeElement?.closest('.floating-dismiss-split .bui-dock-container.floating') !== null"), 5000);
    await send("Input.dispatchKeyEvent", { type: "keyDown", key: "Escape", code: "Escape" });
    await send("Input.dispatchKeyEvent", { type: "keyUp", key: "Escape", code: "Escape" });
    await waitFor(() => evaluate("document.querySelector('.floating-dismiss-split .bui-dock-container.open') === null"), 5000);
    check("Pressing Escape dismisses transient floating panel and restores focus to DockBar", await evaluate(`document.activeElement?.closest('.bui-dock-bar[data-dock-name="dismiss-start"]') !== null`));

    // Reopen and move focus outside (focusout) -> dismisses
    await clickNamedButton(".floating-dismiss-split > .startside-panel", "Transient Explorer");
    await waitFor(() => evaluate("document.querySelector('.floating-dismiss-split .bui-dock-container.open.floating') !== null"));
    await waitFor(() => evaluate("document.activeElement?.closest('.floating-dismiss-split .bui-dock-container.floating') !== null"), 5000);
    await evaluate("document.querySelector('.dismiss-outside-target')?.focus()");
    await waitFor(() => evaluate("document.querySelector('.floating-dismiss-split .bui-dock-container.open') === null"), 5000);
    check("Moving focus outside transient floating panel (focusout) dismisses it", true);

    const report = {
        browser: browserName, version, base, route: "/compatibility/split-panel-floating-server",
        checks, passed: checks.filter(x => x.passed).length, failed: failures,
        runtimeErrors, httpFailures,
        limitations: [
            "Forced-colors check is browser-emulated via CDP, not a native OS Contrast Theme.",
            "No spoken screen-reader (Narrator/NVDA/VoiceOver) output was captured."
        ]
    };
    await writeFile(reportPath, JSON.stringify(report, null, 2));
    console.log(JSON.stringify({ browser: browserName, passed: report.passed, total: checks.length, failed: failures, runtimeErrors, httpFailures }, null, 2));
    if (failures.length || runtimeErrors.length || httpFailures.length) process.exitCode = 1;
} catch (error) {
    console.error(error);
    process.exitCode = 1;
    try {
        await writeFile(reportPath, JSON.stringify({ browser: browserName, version, base, route: "/compatibility/split-panel-floating-server", checks, passed: checks.filter(x => x.passed).length, failed: failures, runtimeErrors, httpFailures, error: error?.stack || String(error) }, null, 2));
    } catch { }
} finally {
    for (const waiter of pending.values()) waiter.reject(new Error("probe cleanup"));
    try { ws?.close(); } catch { }
    if (browser && process.platform === "win32") {
        const imageName = basename(browserPath).toLowerCase();
        if (["chrome.exe", "msedge.exe"].includes(imageName)) {
            const profileToken = basename(profile);
            const ps = "$ErrorActionPreference = 'SilentlyContinue'\r\n" +
                "$profileToken = '" + profileToken.replace(/'/g, "''") + "'\r\n" +
                "$imageName = '" + imageName + "'\r\n" +
                "$owned = @(Get-CimInstance Win32_Process -Filter \"Name='$imageName'\" | Where-Object { $_.CommandLine -and $_.CommandLine.Contains($profileToken) })\r\n" +
                "foreach ($process in $owned) { Stop-Process -Id $process.ProcessId -Force -ErrorAction SilentlyContinue }\r\n";
            spawnSync("powershell.exe", ["-NoProfile", "-NonInteractive", "-EncodedCommand", Buffer.from(ps, "utf16le").toString("base64")], { encoding: "utf8", windowsHide: true });
        }
    } else if (browser && !browser.killed) {
        browser.kill();
    }
    for (let attempt = 0; attempt < 6; attempt++) {
        try { await rm(profile, { recursive: true, force: true }); break; } catch { await delay(250); }
    }
}
