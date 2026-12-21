import { spawn, execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync, mkdirSync, rmSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { setTimeout as sleep } from "node:timers/promises";

const root = resolve(fileURLToPath(new URL("../../", import.meta.url)));
const base = (process.argv[2] || "http://127.0.0.1:5080").replace(/\/$/, "");
const browser = process.env.BLUENT_TOOLBAR_TOOLTIP_BROWSER || "Chrome";
const mode = process.env.BLUENT_TOOLBAR_TOOLTIP_MODE || "WebAssembly";
const route = process.env.BLUENT_TOOLBAR_TOOLTIP_ROUTE || "/components/toolbars";
const exe = process.env.CHROME_PATH;
const out = resolve(process.env.BLUENT_TOOLBAR_TOOLTIP_EVIDENCE_DIR || join(root, "docs/v3/quality/evidence/issue-655"));
if (!exe || !existsSync(exe)) throw Error("CHROME_PATH must identify Chrome or Edge.");
mkdirSync(out, { recursive: true });

const profile = mkdtempSync(join(tmpdir(), "bluent-tooltip-655-"));
let browserProcess, ws, sequence = 0;
const pending = new Map(), checks = [], runtime = [], network = [];
const pause = ms => sleep(ms);
const check = (name, passed, details) => checks.push({ name, passed: !!passed, details });
async function until(fn, label, max = 120) {
  let last;
  for (let i = 0; i < max; i++) {
    try { const value = await fn(); if (value) return value; } catch (error) { last = String(error); }
    await pause(250);
  }
  throw Error("Timeout waiting for " + label + (last ? " / " + last : ""));
}
function cdp(method, params = {}) {
  const id = ++sequence;
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => { pending.delete(id); reject(Error("CDP timeout: " + method)); }, 15000);
    pending.set(id, {
      resolve: value => { clearTimeout(timer); resolve(value); },
      reject: error => { clearTimeout(timer); reject(error); }
    });
    ws.send(JSON.stringify({ id, method, params }));
  });
}
async function evaluate(expression) {
  const result = await cdp("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true });
  if (result.exceptionDetails) throw Error(result.exceptionDetails.exception?.description || result.exceptionDetails.text);
  return result.result?.value;
}
async function buttonInfo(label, scopeSelector = null) {
  const point = await evaluate(`(async () => {
    const scope = ${JSON.stringify(scopeSelector)} ? document.querySelector(${JSON.stringify(scopeSelector)}) : document;
    if (!scope) return { id: null, label: ${JSON.stringify(label)}, scopeFound: false, scopeSelector: ${JSON.stringify(scopeSelector)} };
    const matches = [...scope.querySelectorAll("button")].filter(element =>
      element.getAttribute("aria-label") === ${JSON.stringify(label)} || element.innerText.trim() === ${JSON.stringify(label)}
    );
    const visibleCandidates = matches.filter(element => {
      const rect = element.getBoundingClientRect();
      const style = getComputedStyle(element);
      return element.getClientRects().length > 0 && rect.width > 0 && rect.height > 0 &&
        style.display !== "none" && style.visibility !== "hidden" && Number(style.opacity) > 0;
    });
    const element = visibleCandidates[0];
    if (!element) return {
      id: null, label: ${JSON.stringify(label)}, scopeSelector: ${JSON.stringify(scopeSelector)},
      scopeFound: true, matchCount: matches.length, visibleMatchCount: 0,
      candidates: matches.map(candidate => {
        const rect = candidate.getBoundingClientRect();
        const style = getComputedStyle(candidate);
        const ancestors = [];
        for (let parent = candidate; parent && ancestors.length < 8; parent = parent.parentElement) {
          const parentStyle = getComputedStyle(parent);
          const box = parent.getBoundingClientRect();
          ancestors.push({
            tag: parent.tagName, id: parent.id || null, className: String(parent.className || "").slice(0, 160),
            role: parent.getAttribute("role"), ariaLabel: parent.getAttribute("aria-label"),
            ariaHidden: parent.getAttribute("aria-hidden"), hidden: parent.hidden, inert: parent.inert,
            display: parentStyle.display, visibility: parentStyle.visibility, opacity: parentStyle.opacity,
            pointerEvents: parentStyle.pointerEvents,
            rect: { x: box.x, y: box.y, width: box.width, height: box.height }
          });
        }
        return {
          id: candidate.id, ariaLabel: candidate.getAttribute("aria-label"), text: candidate.innerText.trim(),
          disabled: candidate.disabled, clientRects: candidate.getClientRects().length,
          display: style.display, visibility: style.visibility, opacity: style.opacity, pointerEvents: style.pointerEvents,
          rect: { x: rect.x, y: rect.y, width: rect.width, height: rect.height },
          toolbarLabel: candidate.closest('[role="toolbar"]')?.getAttribute("aria-label") || null,
          ancestors
        };
      })
    };
    element.scrollIntoView({ block: "center", inline: "center", behavior: "instant" });
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    const rect = element.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;
    const viewport = { width: innerWidth, height: innerHeight };
    const geometryVisible = rect.width > 0 && rect.height > 0 && x >= 0 && y >= 0 && x < viewport.width && y < viewport.height;
    const hitTarget = geometryVisible ? document.elementFromPoint(x, y) : null;
    const hitTest = !!hitTarget && (hitTarget === element || element.contains(hitTarget));
    return {
      id: element.id, label: element.getAttribute("aria-label"), text: element.innerText.trim(),
      x, y, dir: getComputedStyle(element).direction, visible: geometryVisible && hitTest,
      geometryVisible, hitTest, hitTag: hitTarget?.tagName || null,
      rect: { x: rect.x, y: rect.y, width: rect.width, height: rect.height },
      viewport, scopeSelector: ${JSON.stringify(scopeSelector)}, scopeLabel: scope === document ? null : scope.getAttribute("aria-label"),
      matchCount: matches.length, visibleMatchCount: visibleCandidates.length,
      candidates: matches.map(candidate => {
        const box = candidate.getBoundingClientRect();
        const style = getComputedStyle(candidate);
        return {
          id: candidate.id, ariaLabel: candidate.getAttribute("aria-label"), text: candidate.innerText.trim(),
          disabled: candidate.disabled, toolbarLabel: candidate.closest('[role="toolbar"]')?.getAttribute("aria-label") || null,
          visible: candidate.getClientRects().length > 0 && box.width > 0 && box.height > 0 && style.display !== "none" && style.visibility !== "hidden" && Number(style.opacity) > 0,
          rect: { x: box.x, y: box.y, width: box.width, height: box.height }
        };
      })
    };
  })()`);
  if (!point?.id || !point.visible) throw Error(`No visible in-viewport Toolbar button matched "${label}": ${JSON.stringify(point)}`);
  return point;
}
async function move(x, y) {
  await cdp("Input.dispatchMouseEvent", { type: "mouseMoved", x: Math.round(x), y: Math.round(y), button: "none", buttons: 0 });
}
async function hover(label) {
  const point = await buttonInfo(label);
  if (!point?.id) throw Error("Missing Tooltip trigger: " + label);
  await move(point.x, point.y);
  return point;
}
async function surfaceInfo(id) {
  return evaluate("(() => { const t=document.getElementById(" + JSON.stringify(id) + "); const e=document.getElementById(" + JSON.stringify(id + "_surface") + "); if(!e)return {trigger:!!t,surface:false,describedBy:t?.getAttribute('aria-describedby')||null}; const r=e.getBoundingClientRect(); return {trigger:!!t,surface:true,visible:!e.classList.contains('hidden')&&r.width>0&&r.height>0,role:e.getAttribute('role'),className:e.className,text:e.innerText.trim(),describedBy:t?.getAttribute('aria-describedby')||null,rect:{x:r.x,y:r.y,width:r.width,height:r.height}}; })()");
}
async function waitVisible(id, name) { return until(async () => { const value=await surfaceInfo(id); return value.visible ? value : null; }, name); }
async function waitHidden(id, name) { return until(async () => { const value=await surfaceInfo(id); return !value.visible ? value : null; }, name, 80); }
async function capture(name) {
  const shot = await cdp("Page.captureScreenshot", { format: "png", fromSurface: true });
  writeFileSync(join(out, name + ".png"), Buffer.from(shot.data, "base64"));
}
async function escape() {
  await cdp("Input.dispatchKeyEvent", { type: "keyDown", key: "Escape", code: "Escape", windowsVirtualKeyCode: 27 });
  await cdp("Input.dispatchKeyEvent", { type: "keyUp", key: "Escape", code: "Escape", windowsVirtualKeyCode: 27 });
}
try {
  browserProcess = spawn(exe, [
    "--headless=new", "--no-sandbox", "--disable-gpu", "--disable-extensions",
    "--no-first-run", "--no-default-browser-check", "--remote-debugging-port=0",
    "--remote-allow-origins=*", "--user-data-dir=" + profile, "about:blank"
  ], { windowsHide: true, stdio: "ignore" });
  const debugPort = Number(await until(
    () => readFileSync(join(profile, "DevToolsActivePort"), "utf8").trim().split(/\r?\n/)[0],
    "DevToolsActivePort", 120));
  const targets = await (await fetch("http://127.0.0.1:" + debugPort + "/json/list")).json();
  const page = targets.find(t => t.type === "page");
  if (!page) throw Error("Browser page target missing.");
  ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => {
    ws.addEventListener("open", resolve, { once: true });
    ws.addEventListener("error", reject, { once: true });
  });
  ws.addEventListener("message", event => {
    const m = JSON.parse(String(event.data));
    if (m.id && pending.has(m.id)) {
      const waiter = pending.get(m.id); pending.delete(m.id);
      m.error ? waiter.reject(Error(JSON.stringify(m.error))) : waiter.resolve(m.result || {});
    }
  });
  ws.addEventListener("message", event => {
    const m = JSON.parse(String(event.data));
    if (m.method === "Runtime.exceptionThrown") runtime.push({ kind: "exception", message: m.params.exceptionDetails?.text });
    if (m.method === "Log.entryAdded" && m.params.entry?.level === "error") {
      const entry = m.params.entry;
      if (!(entry.url || "").includes("/_framework/dotnet-browser-tools/hot-reload-settings.json")) runtime.push({ kind: "console-error", message: entry.text, url: entry.url });
    }
    if (m.method === "Network.responseReceived" && m.params.response.status >= 400) {
      const response = m.params.response;
      if (!(response.status === 404 && response.url.includes("/_framework/dotnet-browser-tools/hot-reload-settings.json")) && !response.url.endsWith("/favicon.ico")) network.push({ url: response.url, status: response.status });
    }
  });
  for (const domain of ["Page", "Runtime", "Log", "Network"]) await cdp(domain + ".enable");
  await cdp("Emulation.setDeviceMetricsOverride", { width: 1920, height: 1080, deviceScaleFactor: 1, mobile: false });
  await cdp("Page.navigate", { url: base + route });
  await until(() => evaluate('document.readyState === "complete" && document.querySelector("h1")?.textContent.trim() === "Toolbars" && [...document.querySelectorAll("button")].some(b => b.getAttribute("aria-label") === "واگرد")'), "Toolbars route render", 240);
  await pause(2500);
  if (mode === "InteractiveServer") {
    await until(() => evaluate('document.getElementById("toolbar-server-ready")?.dataset.ready === "true"'), "InteractiveServer circuit-ready marker", 160);
  }

  const rtl = await evaluate("(() => { const e=document.querySelector('section[dir=rtl]'); return {dir:e?.dir,direction:e?getComputedStyle(e).direction:null}; })()");
  check("Toolbars RTL section is rendered with RTL direction", rtl.dir === "rtl" && rtl.direction === "rtl", rtl);

  for (const [label, expectedText, name] of [["واگرد", "واگرد", "undo"], ["ازنو", "ازنو", "redo"]]) {
    const point = await buttonInfo(label);
    if (!point?.id) throw Error("RTL Toolbar trigger not found: " + label);
    const before = await surfaceInfo(point.id);
    check(name + " Tooltip is initially hidden", !before.visible, before);
    await hover(label);
    const info = await waitVisible(point.id, name + " Tooltip open on hover");
    check(name + " Tooltip opens on pointer hover without clicking", info.visible && info.role === "tooltip" && info.text.includes(expectedText), info);
    check(name + " trigger is associated through aria-describedby", (info.describedBy || "").split(/\s+/).includes(point.id + "_surface"), info);
    await capture("01-rtl-" + name + "-hover");
    await move(8, 8);
    const hidden = await waitHidden(point.id, name + " Tooltip hides after pointer leaves");
    check(name + " Tooltip hides after pointer leaves the interaction region", !hidden.visible && !(hidden.describedBy || "").includes(point.id + "_surface"), hidden);
  }

  const undo = await buttonInfo("واگرد");
  await move(8, 8);
  await evaluate("document.getElementById(" + JSON.stringify(undo.id) + ").focus()");
  const focusInfo = await waitVisible(undo.id, "focus-triggered Tooltip");
  check("Keyboard focus opens the RTL Undo Tooltip", focusInfo.visible && focusInfo.role === "tooltip", focusInfo);
  await evaluate("document.getElementById(" + JSON.stringify(undo.id) + ").blur()");
  const blurInfo = await waitHidden(undo.id, "Tooltip hides on blur");
  check("Blur hides the Tooltip", !blurInfo.visible, blurInfo);

  await evaluate("document.getElementById(" + JSON.stringify(undo.id) + ").focus()");
  await waitVisible(undo.id, "Tooltip reopened by focus before Escape");
  await escape();
  const escaped = await waitHidden(undo.id, "Escape hides Tooltip");
  const focusState = await evaluate("({active:document.activeElement?.id,expected:" + JSON.stringify(undo.id) + "})");
  check("Escape dismisses Tooltip without moving trigger focus", !escaped.visible && focusState.active === focusState.expected, { escaped, focusState });

  const widthSetup = await evaluate(`(() => {
    const heading = [...document.querySelectorAll("h3")].find(element => element.textContent.includes("Horizontal"));
    const section = heading?.nextElementSibling;
    const input = section?.querySelector('input[type="number"]') || section?.querySelector("input");
    if (!input) return { applied: false, reason: "Horizontal Toolbar width NumericField was not found", headingFound: !!heading };
    const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set;
    setter.call(input, "1300");
    input.dispatchEvent(new Event("input", { bubbles: true }));
    input.dispatchEvent(new Event("change", { bubbles: true }));
    return { applied: true, value: input.value, type: input.type, label: input.labels?.[0]?.textContent?.trim() || null };
  })()`);
  if (!widthSetup.applied) throw Error(`Could not expand callback-enabled Document actions Toolbar: ${JSON.stringify(widthSetup)}`);
  await until(async () => evaluate(`(() => {
    const toolbar = document.querySelector('[aria-label="Document actions"]');
    const button = [...(toolbar?.querySelectorAll("button") || [])].find(element => element.getAttribute("aria-label") === "Cut");
    if (!toolbar || !button) return null;
    const rect = button.getBoundingClientRect();
    const style = getComputedStyle(button);
    return rect.width > 0 && rect.height > 0 && style.display !== "none" && style.visibility !== "hidden" && Number(style.opacity) > 0
      ? { width: toolbar.getBoundingClientRect().width, cut: { x: rect.x, y: rect.y, width: rect.width, height: rect.height }, style: { display: style.display, visibility: style.visibility, opacity: style.opacity } }
      : null;
  })()`), "Document actions Cut command becomes visible after expanding the Toolbar", 120);
  await pause(500);
  const cut = await buttonInfo("Cut", '[aria-label="Document actions"]');
  await move(8, 8);
  const cutBefore = await surfaceInfo(cut.id);
  check("Tooltip-enabled Cut command is initially hidden", !cutBefore.visible, { point: cut, tooltip: cutBefore });
  await move(cut.x, cut.y);
  const cutHover = await waitVisible(cut.id, "Cut Tooltip opens on pointer hover before click");
  check("Cut Tooltip opens from pointer hover before any click", cutHover.visible && cutHover.role === "tooltip" && cutHover.text.includes("Cut"), { point: cut, tooltip: cutHover });
  const cutHit = await evaluate(`(() => {
    const target = document.getElementById(${JSON.stringify(cut.id)});
    const actual = document.elementFromPoint(${cut.x}, ${cut.y});
    return {
      target: !!target, hit: !!target && (actual === target || target.contains(actual)),
      actualTag: actual?.tagName || null, actualId: actual?.id || null,
      actualButtonId: actual?.closest("button")?.id || null,
      toolbarLabel: target?.closest('[role="toolbar"]')?.getAttribute("aria-label") || null,
      targetHtml: target?.outerHTML || null
    };
  })()`);
  if (!cutHit.hit || cutHit.toolbarLabel !== "Document actions") throw Error(`Pointer click target is not the visible Cut button in the callback-enabled Document actions toolbar: ${JSON.stringify({ cut, cutHit })}`);

  const clickDiagnostics = await evaluate(`(() => {
    const target = document.getElementById(${JSON.stringify(cut.id)});
    const events = [];
    const record = event => events.push({
      type: event.type, trusted: event.isTrusted, targetTag: event.target?.tagName || null,
      targetId: event.target?.id || null, targetButtonId: event.target?.closest("button")?.id || null,
      currentTargetId: event.currentTarget?.id || null, button: event.button, buttons: event.buttons,
      clientX: event.clientX, clientY: event.clientY, defaultPrevented: event.defaultPrevented,
      activeElementId: document.activeElement?.id || null
    });
    for (const type of ["pointerdown", "mousedown", "pointerup", "mouseup", "click", "focus", "blur"]) target.addEventListener(type, record, true);
    document.addEventListener("click", record, true);
    window.__bluentIssue655CutEvents = events;
    return { id: target.id, disabled: target.disabled, html: target.outerHTML, toolbarLabel: target.closest('[role="toolbar"]')?.getAttribute("aria-label"), rect: (() => { const r=target.getBoundingClientRect(); return {x:r.x,y:r.y,width:r.width,height:r.height}; })() };
  })()`);

  // Dispatch a genuine CDP mouse sequence at the verified center, retaining fractional CSS pixels.
  await cdp("Input.dispatchMouseEvent", { type: "mouseMoved", x: cut.x, y: cut.y, button: "none", buttons: 0, pointerType: "mouse" });
  await cdp("Input.dispatchMouseEvent", { type: "mousePressed", x: cut.x, y: cut.y, button: "left", buttons: 1, clickCount: 1, pointerType: "mouse" });
  await cdp("Input.dispatchMouseEvent", { type: "mouseReleased", x: cut.x, y: cut.y, button: "left", buttons: 0, clickCount: 1, pointerType: "mouse" });
  const cutClickResult = await (async () => {
    try {
      return await until(async () => {
        const value = await evaluate(`(() => ({
          status: [...document.querySelectorAll('[role=status]')].map(element => ({ text: element.textContent.trim(), html: element.outerHTML })),
          button: [...document.querySelectorAll('button')].filter(element => element.id === ${JSON.stringify(cut.id)}).map(element => ({ text: element.innerText, disabled: element.disabled, aria: element.getAttribute('aria-label'), title: element.title }))
        }))()`);
        return value.status.some(item => item.text.includes("Cut clicked.")) ? value : null;
      }, "real pointer Cut command callback", 120);
    } catch (error) {
      const trace = await evaluate(`(() => ({
        events: window.__bluentIssue655CutEvents || [],
        status: [...document.querySelectorAll('[role=status]')].map(element => ({ text: element.textContent.trim(), html: element.outerHTML })),
        activeElement: { id: document.activeElement?.id || null, tag: document.activeElement?.tagName || null },
        target: (() => { const e=document.getElementById(${JSON.stringify(cut.id)}); return e ? { html:e.outerHTML, disabled:e.disabled, rect:(()=>{const r=e.getBoundingClientRect();return{x:r.x,y:r.y,width:r.width,height:r.height};})() } : null; })()
      }))()`);
      throw Error(`${error.message}; click diagnostics=${JSON.stringify({ cut, cutHit, clickDiagnostics, trace })}`);
    }
  })();
  const cutMessage = (cutClickResult.status || []).map(item => item.text).join(" ");
  const cutAfterClick = await surfaceInfo(cut.id);
  check("Host click callback executes after real mouse press and release", cutMessage.includes("Cut clicked."), { point: cut, hit: cutHit, clickResult: cutClickResult });
  check("Click does not replace the already hover-opened Tooltip state", cutAfterClick.visible && cutAfterClick.role === "tooltip" && (cutAfterClick.describedBy || "").split(/\s+/).includes(cut.id + "_surface"), cutAfterClick);
  await move(8, 8);
  const cutAfterLeave = await waitVisible(cut.id, "Cut Tooltip remains open while clicked trigger keeps focus");
  const clickFocus = await evaluate(`({ active: document.activeElement?.id, expected: ${JSON.stringify(cut.id)} })`);
  check("Tooltip remains available after pointer leave while the clicked trigger retains focus", cutAfterLeave.visible && clickFocus.active === clickFocus.expected, { tooltip: cutAfterLeave, focus: clickFocus });
  await evaluate(`document.getElementById(${JSON.stringify(cut.id)}).blur()`);
  const cutAfterBlur = await waitHidden(cut.id, "Cut Tooltip hides after focus leaves following pointer leave");
  check("Tooltip hides after the clicked trigger loses focus", !cutAfterBlur.visible && !(cutAfterBlur.describedBy || "").includes(cut.id + "_surface"), cutAfterBlur);

  check("No unhandled browser runtime errors", runtime.length === 0, runtime);
  check("No unexpected failed network requests", network.length === 0, network);
  const report = {
    issue: 655, component: "Tooltip", scenario: "RTL Toolbar Undo/Redo",
    browser, renderMode: mode, url: base + route, generatedAt: new Date().toISOString(),
    classification: "Real browser CDP test. Pointer hover uses mouseMoved; the Tooltip-enabled Cut command is hovered before its host click callback is invoked via mousePressed and mouseReleased on a validated visible hit target. The Tooltip remains while the clicked trigger retains focus after pointer leave, then hides on blur. Focus/Escape are also exercised in Chromium. This is not native Windows Contrast Themes or spoken assistive technology certification.",
    passed: checks.filter(item => item.passed).length,
    failed: checks.filter(item => !item.passed).length,
    runtime, network, checks
  };
  writeFileSync(join(out, "BLUENT-TOOLTIP-655-" + browser + "-" + mode + "-2026-12-20.json"), JSON.stringify(report, null, 2));
  console.log(JSON.stringify({ browser, mode, passed: report.passed, failed: report.failed, failures: checks.filter(item => !item.passed), evidence: out }, null, 2));
  if (report.failed) process.exitCode = 1;
} catch (error) {
  const report = {
    issue: 655, component: "Tooltip", scenario: "RTL Toolbar Undo/Redo",
    browser, renderMode: mode, url: base + route, generatedAt: new Date().toISOString(),
    classification: "Real browser CDP test. Failure diagnostics are retained even when a run aborts. This is not native Windows Contrast Themes or spoken assistive technology certification.",
    passed: checks.filter(item => item.passed).length,
    failed: checks.filter(item => !item.passed).length + 1,
    runtime, network, checks: [...checks, { name: "Probe completes without an uncaught error", passed: false, details: { error: error.message, stack: error.stack || null } }],
    error: { message: error.message, stack: error.stack || null }
  };
  try { writeFileSync(join(out, "BLUENT-TOOLTIP-655-" + browser + "-" + mode + "-2026-12-20.json"), JSON.stringify(report, null, 2)); } catch (writeError) { console.error("Could not persist failure diagnostics:", writeError.message); }
  try { if (ws) await capture("failure-diagnostic"); } catch {}
  console.error(error.stack || error);
  process.exitCode = 1;
} finally {
  try { ws?.close(); } catch {}
  if (process.platform === "win32") {
    try {
      const quote = "'" + profile.replace(/'/g, "''") + "'";
      const script = "$profile=" + quote + ";if(-not $profile.Contains('bluent-tooltip-655-')){throw 'Unsafe browser cleanup'};$names=@('chrome.exe','msedge.exe');Get-CimInstance Win32_Process|Where-Object{$_.Name -in $names -and $_.CommandLine -and $_.CommandLine.Contains($profile)}|ForEach-Object{Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue}";
      execFileSync("powershell.exe", ["-NoProfile", "-NonInteractive", "-Command", script], { windowsHide: true, timeout: 20000 });
    } catch (error) { console.error("Owned browser cleanup:", error.message); }
  }
  try { browserProcess?.kill(); } catch {}
  try { rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 250 }); } catch {}
}
