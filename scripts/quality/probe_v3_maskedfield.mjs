#!/usr/bin/env node
import { spawn } from "node:child_process";
import { mkdtemp, readFile, rm, mkdir, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { setTimeout as delay } from "node:timers/promises";

const origin = (process.argv[2] || "http://127.0.0.1:5185").replace(/\/$/, "");
const mode = process.env.BLUENT_MASKEDFIELD_RENDER_MODE || "WebAssembly";
const browserName = process.env.BLUENT_MASKEDFIELD_BROWSER || "Chrome";
const route = process.env.BLUENT_MASKEDFIELD_ROUTE || (mode === "InteractiveServer" ? "/compatibility/maskedfield-server" : "/compatibility/maskedfield-probe");
const browserPath = process.env.BROWSER_PATH || (browserName === "Edge" ? "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe" : "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe");
const evidenceDir = process.env.BLUENT_MASKEDFIELD_EVIDENCE_DIR || join(process.cwd(), "docs/v3/quality/evidence", "BLUENT-MASKEDFIELD-" + browserName + "-" + mode + "-2026-11-28");
const profile = await mkdtemp(join(tmpdir(), "bluent-v3-440-maskedfield-"));
const checks = [], failures = [], errors = [], networkFailures = [], pending = new Map();
let browser, socket, sequence = 0;

function check(name, passed, details = null) {
    checks.push({ name, passed: !!passed, details });
    if (!passed) failures.push(name);
    console.log((passed ? "PASS " : "FAIL ") + name + (passed || details === null ? "" : " :: " + JSON.stringify(details)));
}

async function poll(predicate, description, timeoutMs = 20000) {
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

const selector = id => JSON.stringify("#" + id);
const inputValue = id => evaluate("document.querySelector(" + selector(id) + ")?.value ?? null");
const outputValue = id => evaluate("document.querySelector(" + selector(id) + ")?.textContent?.trim() ?? null");
const blur = id => evaluate("document.querySelector(" + selector(id) + ")?.blur()");
const focus = id => evaluate("(() => { const e=document.querySelector(" + selector(id) + "); if(!e||e.disabled)return false; e.scrollIntoView({block:'center'}); e.focus(); return document.activeElement===e; })()");

async function key(keyName, code, virtualKey, modifiers = 0) {
    const params = { key: keyName, code, modifiers, windowsVirtualKeyCode: virtualKey, nativeVirtualKeyCode: virtualKey };
    await send("Input.dispatchKeyEvent", { ...params, type: "keyDown" });
    await send("Input.dispatchKeyEvent", { ...params, type: "keyUp" });
}

async function clearInput(id) {
    if (!await focus(id)) throw new Error("Unable to focus " + id);
    await key("Control", "ControlLeft", 17);
    await key("a", "KeyA", 65, 2);
    await key("Control", "ControlLeft", 17);
    await key("Backspace", "Backspace", 8);
    await delay(250);
}

async function typeText(id, text) {
    await clearInput(id);
    await send("Input.insertText", { text });
}

async function typeCharacters(id, text) {
    await clearInput(id);
    for (const character of text) {
        await send("Input.insertText", { text: character });
        await delay(90);
    }
}

async function setSelection(id, start, end = start) {
    return evaluate("(() => { const e=document.querySelector(" + selector(id) + "); e.focus(); e.setSelectionRange(" + start + "," + end + "); return {start:e.selectionStart,end:e.selectionEnd}; })()");
}

try {
    browser = spawn(browserPath, [
        "--headless=new", "--no-sandbox", "--disable-gpu", "--no-first-run",
        "--disable-extensions", "--disable-background-networking", "--disable-crash-reporter",
        "--remote-debugging-port=0", "--remote-allow-origins=*", "--user-data-dir=" + profile, "about:blank"
    ], { stdio: "ignore", windowsHide: true });

    const port = await poll(async () => (await readFile(join(profile, "DevToolsActivePort"), "utf8")).trim().split(/\r?\n/)[0], "DevTools endpoint", 60000);
    const targets = await (await fetch("http://127.0.0.1:" + port + "/json/list")).json();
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
        if (message.method === "Network.loadingFailed" && !String(message.params.errorText || "").includes("ERR_ABORTED")) networkFailures.push(message.params.errorText);
        const waiter = pending.get(message.id);
        if (waiter) { pending.delete(message.id); message.error ? waiter.reject(new Error(JSON.stringify(message.error))) : waiter.resolve(message.result || {}); }
    });

    await send("Page.enable");
    await send("Runtime.enable");
    await send("Network.enable");
    await send("Accessibility.enable");
    await send("Page.navigate", { url: origin + route });
    await poll(() => evaluate("document.querySelector('#maskedfield-probe-ready')?.dataset.ready === 'true'"), "interactive MaskedField probe", 35000);
    check(browserName + " / " + mode + " probe route and Blazor interactivity", true, origin + route);

    const initial = await evaluate("(() => { const e=document.querySelector('#maskedfield-probe-phone'); return {type:e?.type,id:e?.id,describedBy:e?.getAttribute('aria-describedby'),label:document.querySelector('label[for=maskedfield-probe-phone]')?.textContent?.trim(),value:e?.value}; })()");
    check("native textbox, associated label and description", initial.type === "text" && initial.id === "maskedfield-probe-phone" && initial.describedBy === "maskedfield-probe-phone-help" && !!initial.label, initial);
    await typeText("maskedfield-probe-textfield", "AB۱۲۳");
    const textFieldAscii = await poll(async () => {
        const state = await evaluate("(() => { const e=document.querySelector('#maskedfield-probe-textfield'); return {value:e?.value,model:document.querySelector('#maskedfield-probe-textfield-value')?.textContent?.trim(),caret:e?.selectionStart}; })()");
        return state.value === "123" && state.model === "123" ? state : false;
    }, "TextField legacy selection-helper compatibility after normalization");
    check("TextField retains its original four-argument selection-helper behavior", textFieldAscii.caret === 3, textFieldAscii);

    await typeCharacters("maskedfield-probe-phone", "0");
    const prefixAfterZero = await poll(async () => (await inputValue("maskedfield-probe-phone")) === "09" ? "09" : false, "automatic prefix after zero");
    check("fixed prefix completes after the leading zero", prefixAfterZero === "09", prefixAfterZero);

    await send("Input.insertText", { text: "9" });
    const afterDuplicateNine = await poll(async () => {
        const state = await evaluate("(() => { const e=document.querySelector('#maskedfield-probe-phone'); return {value:e?.value,start:e?.selectionStart,model:document.querySelector('#maskedfield-probe-phone-value')?.textContent?.trim()}; })()");
        return state.value === "09" && state.model === "09" ? state : false;
    }, "typed fixed literal consumed and final DOM rendered", 10000);
    check("typing the expected fixed literal does not duplicate it", afterDuplicateNine.value === "09", afterDuplicateNine);

    for (const character of "123456789") { await send("Input.insertText", { text: character }); await delay(100); }
    const completePhone = await poll(async () => (await inputValue("maskedfield-probe-phone")) === "0912-345-6789" ? true : false, "complete phone mask");
    const completeModel = await outputValue("maskedfield-probe-phone-value");
    const caretAtEnd = await evaluate("document.querySelector('#maskedfield-probe-phone')?.selectionStart");
    check("typed phone formats once and preserves end caret", completePhone && completeModel === "0912-345-6789" && caretAtEnd === 13, { value: completeModel, caret: caretAtEnd });

await setSelection("maskedfield-probe-phone", 5);
    await send("Input.insertText", { text: "-" });
    const repeatedSeparator = await poll(async () => (await inputValue("maskedfield-probe-phone")) === "0912-345-6789" ? true : false, "typed separator consumed once");
    const repeatedSeparatorCaret = await evaluate("document.querySelector('#maskedfield-probe-phone')?.selectionStart");
    check("typing an already-present format separator does not duplicate it", repeatedSeparator && repeatedSeparatorCaret === 5, { value: await inputValue("maskedfield-probe-phone"), caret: repeatedSeparatorCaret });

    await setSelection("maskedfield-probe-phone", 4);
    await send("Input.insertText", { text: "-" });
    const repeatedSeparatorBefore = await poll(async () => (await inputValue("maskedfield-probe-phone")) === "0912-345-6789" ? true : false, "typed separator before existing literal consumed once");
    const repeatedSeparatorBeforeCaret = await evaluate("document.querySelector('#maskedfield-probe-phone')?.selectionStart");
    check("typing an existing format separator before its current position does not duplicate it", repeatedSeparatorBefore && repeatedSeparatorBeforeCaret === 5, { value: await inputValue("maskedfield-probe-phone"), caret: repeatedSeparatorBeforeCaret });


    await setSelection("maskedfield-probe-phone", 2, 4);
    await send("Input.insertText", { text: "77" });
    const selectionReplacement = await poll(async () => (await inputValue("maskedfield-probe-phone")) === "0977-345-6789" ? true : false, "selection replacement");
    const replacementCaret = await evaluate("document.querySelector('#maskedfield-probe-phone')?.selectionStart");
    check("replacing a selected editable span maps caret", selectionReplacement && replacementCaret === 4, { value: await inputValue("maskedfield-probe-phone"), caret: replacementCaret });

    await setSelection("maskedfield-probe-phone", 5);
    await key("Backspace", "Backspace", 8);
    await delay(500);
    const backspaceState = await evaluate("(() => { const e=document.querySelector('#maskedfield-probe-phone'); return {value:e?.value,start:e?.selectionStart,model:document.querySelector('#maskedfield-probe-phone-value')?.textContent?.trim()}; })()");
    const backspaceLiteral = backspaceState.value === "0973-456-789";
    check("Backspace on a literal deletes the previous editable character", backspaceLiteral && backspaceState.start === 3, backspaceState);

    await typeText("maskedfield-probe-phone", "09123456789");
    await poll(async () => (await inputValue("maskedfield-probe-phone")) === "0912-345-6789" ? true : false, "paste digit sequence");
    const pasteModel = await outputValue("maskedfield-probe-phone-value");
    check("pasting unformatted digits inserts mask literals", pasteModel === "0912-345-6789", pasteModel);

    await setSelection("maskedfield-probe-phone", 4);
    await key("Delete", "Delete", 46);
    const forwardDelete = await poll(async () => (await inputValue("maskedfield-probe-phone")) === "0912-456-789" ? true : false, "forward delete across separator");
    const forwardCaret = await evaluate("document.querySelector('#maskedfield-probe-phone')?.selectionStart");
    check("Delete on a literal deletes the next editable character", forwardDelete && forwardCaret === 5, { value: await inputValue("maskedfield-probe-phone"), caret: forwardCaret });

    const stableBeforeInvalid = await outputValue("maskedfield-probe-phone-value");
    await evaluate("(() => { const e=document.querySelector('#maskedfield-probe-phone'); e.focus(); e.setSelectionRange(e.value.length,e.value.length); })()");
    await send("Input.insertText", { text: "x" });
    await poll(async () => (await inputValue("maskedfield-probe-phone")) === stableBeforeInvalid ? true : false, "invalid character rollback");
    const invalidAfter = { input: await inputValue("maskedfield-probe-phone"), model: await outputValue("maskedfield-probe-phone-value") };
    check("invalid input rolls back without corrupting last accepted value", invalidAfter.input === stableBeforeInvalid && invalidAfter.model === stableBeforeInvalid, invalidAfter);

    await typeText("maskedfield-probe-delete", "09123456789");
    await poll(async () => (await outputValue("maskedfield-probe-delete-value")) === "0912-345-6789" ? true : false, "backspace test fixture");
    await setSelection("maskedfield-probe-delete", 5);
    await key("Backspace", "Backspace", 8);
    const deleteBackspace = await poll(async () => (await outputValue("maskedfield-probe-delete-value")) === "0913-456-789" ? true : false, "backspace before separator");
    check("Backspace over a literal preserves the remaining digit order", deleteBackspace, { value: await inputValue("maskedfield-probe-delete"), model: await outputValue("maskedfield-probe-delete-value") });

    await typeText("maskedfield-probe-onchange", "12345");
    const beforeChange = { input: await inputValue("maskedfield-probe-onchange"), model: await outputValue("maskedfield-probe-onchange-value") };
    check("default onchange does not commit while typing", beforeChange.input === "12345" && (!beforeChange.model || beforeChange.model === ""), beforeChange);
    await blur("maskedfield-probe-onchange");
    const afterChange = await poll(async () => (await outputValue("maskedfield-probe-onchange-value")) === "123-45" ? "123-45" : false, "onchange blur commit");
    check("default onchange formats and commits on blur", afterChange === "123-45" && (await inputValue("maskedfield-probe-onchange")) === "123-45", afterChange);

    await evaluate("document.querySelector('#maskedfield-probe-submit')?.click()");
    const requiredMessage = await poll(async () => {
        const text = await evaluate("document.querySelector('#maskedfield-probe-required-error')?.textContent?.trim()");
        return text && text.includes("required code") ? text : false;
    }, "EditForm required validation");
    const validationSemantics = await evaluate("(() => { const e=document.querySelector('#maskedfield-probe-required'); const label=document.querySelector('label[for=maskedfield-probe-required]'); return {invalid:e?.getAttribute('aria-invalid'),invalidCount:e?.getAttributeNames().filter(n=>n.toLowerCase()==='aria-invalid').length,describedBy:e?.getAttribute('aria-describedby'),label:label?.textContent?.trim(),className:e?.parentElement?.className,help:document.querySelector('#maskedfield-probe-required-help')?.textContent?.trim(),error:document.querySelector('#maskedfield-probe-required-error')?.textContent?.trim()}; })()");
    check("EditForm exposes one aria-invalid and linked helper/error", !!requiredMessage && validationSemantics.invalid === "true" && validationSemantics.invalidCount === 1 && validationSemantics.describedBy?.includes("maskedfield-probe-required-help") && validationSemantics.describedBy?.includes("maskedfield-probe-required-error") && validationSemantics.className?.includes("invalid") && !!validationSemantics.label, { requiredMessage, ...validationSemantics });

    const ax = await send("Accessibility.getFullAXTree");
    const textboxNode = (ax.nodes || []).find(node => node.role?.value === "textbox" && node.name?.value === "Required code");
    check("required field has a named native textbox in Chromium AX", !!textboxNode, textboxNode ? { role: textboxNode.role?.value, name: textboxNode.name?.value } : null);

    const rtl = await evaluate("(() => { const e=document.querySelector('#maskedfield-probe-rtl'); return {dir:e?.dir,sectionDir:e?.closest('section')?.dir,value:e?.value}; })()");
    check("RTL host keeps numeric identifier LTR", rtl.dir === "ltr" && rtl.sectionDir === "rtl", rtl);

    await send("Page.navigate", { url: origin + "/components/masked-fields" });
    await poll(() => evaluate("document.querySelector('h1')?.textContent?.trim() === 'MaskedField'"), "public showcase", 30000);
    await send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 1000, deviceScaleFactor: 1, mobile: false });
    await evaluate("document.activeElement?.blur(); window.scrollTo(0,0)");
    await delay(300);
    const showcase = await evaluate("(() => ({title:document.querySelector('h1')?.textContent?.trim(),phone:!!document.querySelector('#masked-phone'),reference:!!document.querySelector('#masked-reference'),small:!!document.querySelector('#masked-small'),disabled:document.querySelector('#masked-disabled')?.disabled,addons:!!document.querySelector('#masked-addons'),form:!!document.querySelector('#masked-validation-form'),rtl:document.querySelector('#masked-rtl')?.dir}))()");
    check("showcase covers patterns, sizes, addons, disabled, validation and RTL", showcase.title === "MaskedField" && showcase.phone && showcase.reference && showcase.small && showcase.disabled && showcase.addons && showcase.form && showcase.rtl === "ltr", showcase);

    const layout = await send("Page.getLayoutMetrics");
    const size = layout.cssContentSize || layout.contentSize;
    const screenshot = await send("Page.captureScreenshot", {
        format: "png", captureBeyondViewport: true,
        clip: { x: 0, y: 0, width: Math.min(1440, size.width), height: Math.min(4000, size.height), scale: 1 }
    });
    await mkdir(evidenceDir, { recursive: true });
    const screenshotPath = join(evidenceDir, "maskedfield-showcase.png");
    await writeFile(screenshotPath, Buffer.from(screenshot.data, "base64"));

    check("no unhandled browser console/runtime exceptions", errors.length === 0, errors);
    check("no failed browser network requests", networkFailures.length === 0, networkFailures);

    const report = {
        issue: 440, component: "MaskedField", browser: browserName, renderMode: mode,
        origin, probeRoute: route, showcaseRoute: "/components/masked-fields",
        date: "2026-11-28", passed: checks.filter(item => item.passed).length,
        total: checks.length, failures, errors, networkFailures, screenshot: screenshotPath, checks
    };
    await writeFile(join(evidenceDir, "maskedfield-probe.json"), JSON.stringify(report, null, 2));
    console.log(JSON.stringify(report, null, 2));
    if (failures.length) process.exitCode = 1;
} catch (error) {
    console.error(error?.stack || error);
    process.exitCode = 1;
} finally {
    try {
        if (socket?.readyState === WebSocket.OPEN) {
            try { await send("Browser.close"); } catch { }
            socket.close();
        }
    } catch { }
    if (browser && browser.exitCode === null) {
        try { browser.kill(); } catch { }
        await Promise.race([new Promise(resolve => browser.once("exit", resolve)), delay(4000)]);
    }
    await rm(profile, { recursive: true, force: true }).catch(() => { });
}
