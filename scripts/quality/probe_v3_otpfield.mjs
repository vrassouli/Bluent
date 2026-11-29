#!/usr/bin/env node
import { spawn } from "node:child_process";
import { mkdtemp, readFile, rm, mkdir, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { setTimeout as delay } from "node:timers/promises";

const origin = (process.argv[2] || "http://127.0.0.1:5185").replace(/\/$/, "");
const mode = process.env.BLUENT_OTPFIELD_RENDER_MODE || "WebAssembly";
const browserName = process.env.BLUENT_OTPFIELD_BROWSER || "Chrome";
const route = process.env.BLUENT_OTPFIELD_ROUTE || (mode === "InteractiveServer" ? "/compatibility/otpfield-server" : "/compatibility/otpfield-probe");
const browserPath = process.env.BROWSER_PATH || (browserName === "Edge" ? "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe" : "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe");
const evidenceDir = process.env.BLUENT_OTPFIELD_EVIDENCE_DIR || join(process.cwd(), "docs/v3/quality/evidence", `BLUENT-OTPFIELD-${browserName}-${mode}-2026-11-29`);
const profile = await mkdtemp(join(tmpdir(), "bluent-v3-441-otpfield-"));
const checks = [], failures = [], errors = [], networkFailures = [], pending = new Map();
let browser, socket, sequence = 0;

function check(name, passed, details = null) {
    checks.push({ name, passed: !!passed, details });
    if (!passed) failures.push(name);
    console.log((passed ? "PASS " : "FAIL ") + name + (passed || details === null ? "" : " :: " + JSON.stringify(details)));
}

async function poll(predicate, description, timeoutMs = 25000) {
    const until = Date.now() + timeoutMs;
    while (Date.now() < until) {
        try { const result = await predicate(); if (result) return result; } catch { }
        await delay(120);
    }
    throw new Error("Timed out: " + description);
}

function send(method, params = {}) {
    return new Promise((resolve, reject) => {
        const id = ++sequence;
        const timeout = setTimeout(() => { pending.delete(id); reject(new Error("CDP timeout: " + method)); }, 15000);
        pending.set(id, {
            resolve: value => { clearTimeout(timeout); resolve(value); },
            reject: error => { clearTimeout(timeout); reject(error); }
        });
        socket.send(JSON.stringify({ id, method, params }));
    });
}

async function evaluate(expression) {
    const response = await send("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true });
    if (response.exceptionDetails) throw new Error(response.exceptionDetails.exception?.description || response.exceptionDetails.text);
    return response.result?.value;
}

const textOf = id => evaluate(`document.querySelector(${JSON.stringify("#" + id)})?.textContent?.trim() ?? null`);
const focusCell = (wrapperId, idx) => evaluate(`(() => { const el = document.querySelector("#${wrapperId} .otp-cell-input[data-idx='${idx}']"); if (!el || el.disabled) return false; el.scrollIntoView({block:'center'}); el.focus(); return document.activeElement === el; })()`);
const activeCellIdx = wrapperId => evaluate(`(() => { const el = document.activeElement; return el && el.closest("#${wrapperId}") ? el.getAttribute("data-idx") : null; })()`);

async function key(keyName, code, virtualKey) {
    const params = { key: keyName, code, windowsVirtualKeyCode: virtualKey, nativeVirtualKeyCode: virtualKey };
    await send("Input.dispatchKeyEvent", { ...params, type: "keyDown" });
    await send("Input.dispatchKeyEvent", { ...params, type: "keyUp" });
    await delay(100);
}

async function insertText(text) {
    await send("Input.insertText", { text });
    await delay(120);
}

try {
    browser = spawn(browserPath, [
        "--headless=new", "--no-sandbox", "--disable-gpu", "--no-first-run",
        "--disable-extensions", "--disable-background-networking", "--disable-crash-reporter",
        "--remote-debugging-port=0", "--remote-allow-origins=*", "--user-data-dir=" + profile, "about:blank"
    ], { stdio: "ignore", windowsHide: true });

    const port = await poll(async () => (await readFile(join(profile, "DevToolsActivePort"), "utf8")).trim().split(/\r?\n/)[0], "DevTools endpoint", 60000);
    const targets = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
    const target = targets.find(entry => entry.type === "page" && entry.webSocketDebuggerUrl);
    if (!target) throw new Error("Browser did not expose a page target.");

    socket = new WebSocket(target.webSocketDebuggerUrl);
    await new Promise((resolve, reject) => {
        socket.addEventListener("open", resolve, { once: true });
        socket.addEventListener("error", reject, { once: true });
    });

    socket.addEventListener("message", event => {
        const message = JSON.parse(String(event.data));
        if (message.method === "Runtime.exceptionThrown") errors.push(message.params.exceptionDetails?.exception?.description || message.params.exceptionDetails?.text || "Runtime exception");
        if (message.method === "Runtime.consoleAPICalled" && message.params.type === "error") errors.push((message.params.args || []).map(arg => arg.value || arg.description || "").join(" "));
        if (message.method === "Network.loadingFailed" && !String(message.params.errorText || "").includes("ERR_ABORTED")) {
            networkFailures.push(message.params.errorText || "Network failure");
        }
        if (message.id && pending.has(message.id)) {
            const h = pending.get(message.id);
            pending.delete(message.id);
            if (message.error) h.reject(new Error(message.error.message));
            else h.resolve(message.result);
        }
    });

    await send("Page.enable");
    await send("Runtime.enable");
    await send("Network.enable");
    await send("Emulation.setDeviceMetricsOverride", { width: 1280, height: 900, deviceScaleFactor: 1, mobile: false });

    await send("Page.navigate", { url: origin + route });
    await poll(() => evaluate(`document.querySelector("#otpfield-probe-ready")?.getAttribute("data-ready") === "true"`), "probe interactive ready", 30000);
    await delay(300);

    // 1. Initial render: zero synthetic binding events & no false AutoSubmit on pre-populated complete value
    check("initial_render_no_synthetic_events", (await textOf("otp-probe-basic-events")) === "0", await textOf("otp-probe-basic-events"));
    check("prepopulated_autosubmit_does_not_fire_on_init", (await textOf("otp-probe-prepop-submits")) === "0", await textOf("otp-probe-prepop-submits"));

    // 2. Typing digits with leading zero + auto-advance + single event per keystroke
    await focusCell("otp-probe-basic", 0);
    await insertText("0");
    await insertText("4");
    await insertText("8");
    await insertText("2");
    await poll(async () => (await textOf("otp-probe-basic-value")) === "0482", "basic value 0482");
    check("typing_preserves_leading_zero_and_advances", (await textOf("otp-probe-basic-value")) === "0482", await textOf("otp-probe-basic-value"));
    check("typing_dispatches_one_event_per_digit", (await textOf("otp-probe-basic-events")) === "4", await textOf("otp-probe-basic-events"));

    // 3. Keyboard navigation: Home, End, ArrowLeft, ArrowRight
    await key("Home", "Home", 36);
    check("keyboard_home_focuses_first_cell", (await activeCellIdx("otp-probe-basic")) === "0", await activeCellIdx("otp-probe-basic"));
    await key("End", "End", 35);
    check("keyboard_end_focuses_last_cell", (await activeCellIdx("otp-probe-basic")) === "3", await activeCellIdx("otp-probe-basic"));
    await key("ArrowLeft", "ArrowLeft", 37);
    check("keyboard_arrow_left_moves_previous", (await activeCellIdx("otp-probe-basic")) === "2", await activeCellIdx("otp-probe-basic"));
    await key("ArrowRight", "ArrowRight", 39);
    check("keyboard_arrow_right_moves_next", (await activeCellIdx("otp-probe-basic")) === "3", await activeCellIdx("otp-probe-basic"));

    // 4. Backspace on non-empty then empty cell (single event each)
    const beforeBs = Number(await textOf("otp-probe-basic-events"));
    await key("Backspace", "Backspace", 8);
    await poll(async () => (await textOf("otp-probe-basic-value")) === "048", "backspace non-empty");
    check("backspace_non_empty_single_event", Number(await textOf("otp-probe-basic-events")) === beforeBs + 1, await textOf("otp-probe-basic-events"));
    await key("Backspace", "Backspace", 8);
    await poll(async () => (await textOf("otp-probe-basic-value")) === "04", "backspace empty moves back");
    check("backspace_empty_clears_previous_and_focuses", (await activeCellIdx("otp-probe-basic")) === "2" && Number(await textOf("otp-probe-basic-events")) === beforeBs + 2, {
        idx: await activeCellIdx("otp-probe-basic"),
        events: await textOf("otp-probe-basic-events")
    });

    // 5. Paste with mixed Persian + Arabic-Indic + ASCII + punctuation -> single event update
    const beforePaste = Number(await textOf("otp-probe-basic-events"));
    await evaluate(`(() => {
        const el = document.querySelector("#otp-probe-basic .otp-cell-input[data-idx='0']");
        el.focus();
        const dt = new DataTransfer();
        dt.setData("text/plain", "۰۹-٤٢");
        el.dispatchEvent(new ClipboardEvent("paste", { clipboardData: dt, bubbles: true, cancelable: true }));
    })()`);
    await poll(async () => (await textOf("otp-probe-basic-value")) === "0942", "paste normalized");
    check("paste_normalizes_persian_arabic_indic_single_event", (await textOf("otp-probe-basic-value")) === "0942" && Number(await textOf("otp-probe-basic-events")) === beforePaste + 1, {
        value: await textOf("otp-probe-basic-value"),
        events: await textOf("otp-probe-basic-events"),
        expectedEvents: beforePaste + 1
    });

    // 6. User-driven AutoSubmit triggers once
    await focusCell("otp-probe-autosubmit", 0);
    await insertText("1");
    await insertText("2");
    await insertText("3");
    await insertText("4");
    await poll(async () => (await textOf("otp-probe-autosubmit-count")) === "1", "autosubmit count 1");
    await delay(250);
    check("autosubmit_fires_once_on_user_completion", (await textOf("otp-probe-autosubmit-count")) === "1" && (await textOf("otp-probe-autosubmit-value")) === "1234", {
        count: await textOf("otp-probe-autosubmit-count"),
        value: await textOf("otp-probe-autosubmit-value")
    });

    // 7. Dynamic length update (4 -> 6) and newly rendered cells work
    await evaluate(`document.querySelector("#otp-probe-grow-btn").click()`);
    await poll(() => evaluate(`document.querySelector("#otp-probe-dynamic .otp")?.getAttribute("data-otp-synced-length") === "6"`), "dynamic length synced to 6");
    await focusCell("otp-probe-dynamic", 0);
    for (const d of ["1", "2", "3", "4", "7", "9"]) {
        await insertText(d);
    }
    await poll(async () => (await textOf("otp-probe-dynamic-value")) === "123479", "dynamic cell input 123479");
    check("dynamic_length_syncs_new_cells", (await textOf("otp-probe-dynamic-value")) === "123479", await textOf("otp-probe-dynamic-value"));

    // 8. Disposal & remount lifecycle
    await evaluate(`document.querySelector("#otp-probe-toggle-btn").click()`);
    await poll(() => evaluate(`document.querySelector("#otp-probe-disposable") === null`), "unmounted");
    await evaluate(`document.querySelector("#otp-probe-toggle-btn").click()`);
    await poll(() => evaluate(`document.querySelector("#otp-probe-disposable .otp")?.__otpInited === true`), "remounted");
    check("disposal_and_remount_clean", true);

    // 9. Disabled & Validation
    const disabledOk = await evaluate(`Array.from(document.querySelectorAll("#otp-probe-disabled .otp-cell-input")).every(i => i.disabled)`);
    check("disabled_forwarded_to_all_cell_inputs", disabledOk);
    await evaluate(`document.querySelector("#otp-probe-validate-submit").click()`);
    await poll(() => evaluate(`document.querySelector("#otp-probe-validation")?.classList.contains("invalid")`), "validation invalid");
    const ariaInvalidOk = await evaluate(`document.querySelector("#otp-probe-validation .otp")?.getAttribute("aria-invalid") === "true" && Array.from(document.querySelectorAll("#otp-probe-validation .otp-cell-input")).every(i => i.getAttribute("aria-invalid") === "true")`);
    check("validation_sets_invalid_class_and_aria_invalid", ariaInvalidOk);

    // 10. Persian RTL typing normalization & arrow key LTR direction
    await focusCell("otp-probe-rtl", 0);
    await insertText("۰");
    await insertText("۵");
    await insertText("٣");
    await poll(async () => (await textOf("otp-probe-rtl-value")) === "053", "rtl persian typing");
    check("rtl_persian_arabic_digit_typing", (await textOf("otp-probe-rtl-value")) === "053", await textOf("otp-probe-rtl-value"));

    // 11. Verify reduced motion and actual system-color resolution under emulated forced-colors.
    const normalBorderColor = await evaluate(`getComputedStyle(document.querySelector("#otp-probe-basic .otp-cell")).borderTopColor`);
    await send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }, { name: "forced-colors", value: "active" }] });
    await delay(150);
    const mediaOk = await evaluate(`(() => {
        const cell = document.querySelector("#otp-probe-basic .otp-cell");
        const after = getComputedStyle(cell, "::after");
        const probe = document.createElement("span");
        probe.style.color = "CanvasText";
        document.body.appendChild(probe);
        const systemTextColor = getComputedStyle(probe).color;
        probe.remove();
        return {
            transitionDuration: after.transitionDuration,
            borderStyle: getComputedStyle(cell).borderStyle,
            forcedColorsActive: matchMedia("(forced-colors: active)").matches,
            borderTopColor: getComputedStyle(cell).borderTopColor,
            systemTextColor
        };
    })()`);
    check("reduced_motion_applies_zero_transition", mediaOk.transitionDuration === "0s", mediaOk);
    check("forced_colors_media_query_is_active", mediaOk.forcedColorsActive === true, mediaOk);
    check("forced_colors_border_uses_system_canvas_text",
        mediaOk.forcedColorsActive === true &&
        mediaOk.borderTopColor === mediaOk.systemTextColor &&
        mediaOk.borderTopColor !== normalBorderColor,
        { ...mediaOk, normalBorderColor });
    await send("Emulation.setEmulatedMedia", { features: [] });

    // 12. 320px narrow viewport no horizontal overflow (6-digit and 8-digit)
    await send("Emulation.setDeviceMetricsOverride", { width: 320, height: 900, deviceScaleFactor: 1, mobile: true });
    await delay(200);
    const overflowMetrics = await evaluate(`(() => {
        const c = document.querySelector("#otp-probe-narrow");
        const r6 = document.querySelector("#otp-probe-narrow-6 .otp");
        const r8 = document.querySelector("#otp-probe-narrow-8 .otp");
        return {
            cWidth: c.clientWidth,
            cScroll: c.scrollWidth,
            r6Scroll: r6.scrollWidth,
            r6Client: r6.clientWidth,
            r8Scroll: r8.scrollWidth,
            r8Client: r8.clientWidth
        };
    })()`);
    check("narrow_320px_no_horizontal_overflow_6_and_8_digits",
        overflowMetrics.r6Scroll <= overflowMetrics.r6Client + 1 && overflowMetrics.r8Scroll <= overflowMetrics.r8Client + 1,
        overflowMetrics);

    // Capture showcase screenshot at desktop width
    await send("Emulation.setDeviceMetricsOverride", { width: 1280, height: 900, deviceScaleFactor: 1, mobile: false });
    await send("Page.navigate", { url: origin + "/components/otp-fields" });
    await poll(() => evaluate(`document.querySelector("#otp-demo-6 .otp-cell-input") !== null`), "showcase loaded", 20000);
    await delay(400);
    await mkdir(evidenceDir, { recursive: true });
    const shot = await send("Page.captureScreenshot", { format: "png" });
    await writeFile(join(evidenceDir, "otpfield-showcase.png"), Buffer.from(shot.data, "base64"));

    const report = {
        browser: browserName,
        renderMode: mode,
        route,
        timestamp: new Date().toISOString(),
        passed: checks.filter(c => c.passed).length,
        total: checks.length,
        failures,
        errors,
        networkFailures,
        checks
    };
    await writeFile(join(evidenceDir, "otpfield-probe.json"), JSON.stringify(report, null, 2));
    console.log(`SUMMARY ${browserName}/${mode}: ${report.passed}/${report.total} passed, errors=${errors.length}, networkFailures=${networkFailures.length}`);
    if (failures.length > 0 || errors.length > 0 || networkFailures.length > 0) {
        process.exitCode = 1;
    }
} finally {
    try { socket?.close(); } catch { }
    try { browser?.kill("SIGKILL"); } catch { }
    await delay(300);
    try { await rm(profile, { recursive: true, force: true }); } catch { }
}
