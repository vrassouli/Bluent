import { spawn, execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync, mkdirSync, rmSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { setTimeout as sleep } from "node:timers/promises";

const root = resolve(fileURLToPath(new URL("../../", import.meta.url)));
const base = (process.argv[2] || "http://127.0.0.1:5080").replace(/\/$/, "");
const browser = process.env.BLUENT_TOOLTIP_BROWSER || "Chrome";
const mode = process.env.BLUENT_TOOLTIP_MODE || "WebAssembly";
const route = process.env.BLUENT_TOOLTIP_ROUTE || "/components/tooltips";
const exe = process.env.CHROME_PATH;
const out = resolve(process.env.BLUENT_TOOLTIP_EVIDENCE_DIR || join(root, "docs/v3/quality/evidence/issue-656"));
if (!exe || !existsSync(exe)) throw Error("CHROME_PATH must identify Chrome or Edge.");
mkdirSync(out, { recursive: true });

const profile = mkdtempSync(join(tmpdir(), "bluent-tooltip-656-"));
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
async function buttonPoint(label) {
  return evaluate("(() => { const e=[...document.querySelectorAll('button')].find(x=>x.innerText.trim()===" + JSON.stringify(label) + "); if(!e)return null; e.scrollIntoView({block:'center'}); const r=e.getBoundingClientRect(); return {id:e.id,x:r.left+r.width/2,y:r.top+r.height/2}; })()");
}
async function hover(label) {
  await evaluate("(() => { const e=[...document.querySelectorAll('button')].find(x=>x.innerText.trim()===" + JSON.stringify(label) + "); e?.scrollIntoView({block:'center',behavior:'instant'}); return !!e; })()");
  for (let attempt = 0; attempt < 5; attempt++) {
    const point = await buttonPoint(label);
    if (!point) throw Error("Missing button: " + label);
    await cdp("Input.dispatchMouseEvent", { type:"mouseMoved", x:Math.round(point.x), y:Math.round(point.y), button:"none", buttons:0 });
    await pause(180);
    const verified = await evaluate("(() => { const e=document.getElementById(" + JSON.stringify(point.id) + "); if(!e)return null; const r=e.getBoundingClientRect(),x=Math.round(r.left+r.width/2),y=Math.round(r.top+r.height/2),hit=document.elementFromPoint(x,y); return hit===e||e.contains(hit)?{id:e.id,x,y}:null; })()");
    if (verified) return verified;
  }
  throw Error("Could not stabilize pointer over Tooltip trigger: " + label);
}async function click(label) {
  const p = await buttonPoint(label);
  if (!p) throw Error("Missing button: " + label);
  await cdp("Input.dispatchMouseEvent", { type: "mouseMoved", x: p.x, y: p.y });
  await cdp("Input.dispatchMouseEvent", { type: "mousePressed", x: p.x, y: p.y, button: "left", clickCount: 1 });
  await cdp("Input.dispatchMouseEvent", { type: "mouseReleased", x: p.x, y: p.y, button: "left", clickCount: 1 });
  await pause(300);
}
async function escape(triggerId) {
  await cdp("Input.dispatchKeyEvent", { type: "keyDown", key: "Escape", code: "Escape", windowsVirtualKeyCode: 27 });
  await cdp("Input.dispatchKeyEvent", { type: "keyUp", key: "Escape", code: "Escape", windowsVirtualKeyCode: 27 });
  if (triggerId)
    await until(async () => !(await surfaceInfo(triggerId)).visible, "Escape Tooltip hide", 12);
  else
    await pause(520);
}
async function surfaceInfo(id) {
  return evaluate("(() => { const t=document.getElementById(" + JSON.stringify(id) + "); const e=document.getElementById(" + JSON.stringify(id + "_surface") + "); if(!e)return {trigger:!!t,surface:false,describedBy:t?.getAttribute('aria-describedby')||null}; const r=e.getBoundingClientRect(),s=getComputedStyle(e); return {trigger:!!t,surface:true,visible:!e.classList.contains('hidden')&&r.width>0&&r.height>0,role:e.getAttribute('role'),className:e.className,text:e.innerText.trim(),describedBy:t?.getAttribute('aria-describedby')||null,rect:{x:r.x,y:r.y,width:r.width,height:r.height},maxWidth:s.maxWidth,transition:s.transitionDuration,transitionProperty:s.transitionProperty,transformOrigin:e.style.transformOrigin,inlineLeft:e.style.left,inlineTop:e.style.top}; })()");
}
async function capture(name) {
  const shot = await cdp("Page.captureScreenshot", { format: "png", fromSurface: true });
  writeFileSync(join(out, name + ".png"), Buffer.from(shot.data, "base64"));
}
async function ax(selector) {
  const item = await cdp("Runtime.evaluate", { expression: "document.querySelector(" + JSON.stringify(selector) + ")", returnByValue: false });
  if (!item.result?.objectId) throw Error("Missing accessibility node: " + selector);
  try {
    const tree = await cdp("Accessibility.getPartialAXTree", { objectId: item.result.objectId, fetchRelatives: false });
    const node = tree.nodes[0];
    return { role: node?.role?.value, name: node?.name?.value, description: node?.description?.value };
  } finally { await cdp("Runtime.releaseObject", { objectId: item.result.objectId }); }
}
try {
  browserProcess = spawn(exe, [
    "--headless=new","--no-sandbox","--disable-gpu","--disable-extensions",
    "--no-first-run","--no-default-browser-check","--remote-debugging-port=0",
    "--remote-allow-origins=*","--user-data-dir=" + profile,"about:blank"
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
      const w = pending.get(m.id); pending.delete(m.id);
      m.error ? w.reject(Error(JSON.stringify(m.error))) : w.resolve(m.result || {});
    }
  });
  ws.addEventListener("message", event => {
    const m = JSON.parse(String(event.data));
    if (m.method === "Runtime.exceptionThrown")
      runtime.push({ kind: "exception", message: m.params.exceptionDetails?.text });
    if (m.method === "Log.entryAdded" && m.params.entry?.level === "error") {
      const e = m.params.entry;
      if (!(e.url || "").includes("/_framework/dotnet-browser-tools/hot-reload-settings.json"))
        runtime.push({ kind: "console-error", message: e.text, url: e.url });
    }

    if (m.method === "Network.responseReceived" && m.params.response.status >= 400) {
      const r = m.params.response;
      if (!(r.status === 404 && r.url.includes("/_framework/dotnet-browser-tools/hot-reload-settings.json")) && !r.url.endsWith("/favicon.ico"))
        network.push({ url: r.url, status: r.status });
    }
  });
  for (const domain of ["Page","Runtime","Accessibility","Log","Network"]) await cdp(domain + ".enable");
  await cdp("Emulation.setDeviceMetricsOverride", { width: 1440, height: 1000, deviceScaleFactor: 1, mobile: false });
  await cdp("Emulation.setEmulatedMedia", { features:[{name:"prefers-reduced-motion", value:"no-preference"}] });
  await cdp("Page.navigate", { url: base + route });
  await until(() => evaluate('document.readyState==="complete" && document.querySelector("h1")?.textContent.trim()==="Tooltip" && [...document.querySelectorAll("button")].some(b=>b.innerText.trim()==="Text tooltip")'), "Tooltip route render");
  await pause(5000);

  const coverage = await evaluate('({buttons:document.querySelectorAll("button").length, placements:[...document.querySelectorAll("button")].filter(b=>["Top","TopStart","TopEnd","Right","RightStart","RightEnd","Bottom","BottomStart","BottomEnd","Left","LeftStart","LeftEnd"].includes(b.innerText.trim())).map(b=>b.innerText.trim()), appearances:[...document.querySelectorAll("button")].filter(b=>["Default","Brand","Inverted"].includes(b.innerText.trim())).map(b=>b.innerText.trim())})');
  check("Showcase contains all 12 unique placement values and three appearances", new Set(coverage.placements).size === 12 && coverage.appearances.length === 3, coverage);

  const baselinePoint = await hover("Text tooltip");
  await until(async () => (await surfaceInfo(baselinePoint.id)).visible, "initial pointer Tooltip");
  await evaluate("document.getElementById(" + JSON.stringify(baselinePoint.id) + ").focus()");
  await pause(500);
  await evaluate("document.getElementById(" + JSON.stringify(baselinePoint.id) + ").blur()");
  await cdp("Input.dispatchMouseEvent", { type:"mouseMoved", x:8, y:8, button:"none", buttons:0 });
  await pause(240);

  // Capture the first animation frames for every physical/logical placement.
  const placementLabels = [
    "Top", "TopStart", "TopEnd",
    "Right", "RightStart", "RightEnd",
    "Bottom", "BottomStart", "BottomEnd",
    "Left", "LeftStart", "LeftEnd"
  ];
  for (const label of placementLabels) {
    const point = await hover(label);
    if (!point?.id) throw Error("Placement trigger missing: " + label);
    const samples = await evaluate("(async () => { const frames=[]; const id=" + JSON.stringify(point.id + "_surface") + "; for(let i=0;i<24;i++){ await new Promise(requestAnimationFrame); const e=document.getElementById(id); if(e?.classList.contains('show')){ const r=e.getBoundingClientRect(); frames.push({x:r.x,y:r.y,right:r.right,bottom:r.bottom,opacity:getComputedStyle(e).opacity}); } } return frames; })()");
    const info = await until(async () => { const value = await surfaceInfo(point.id); return value.visible ? value : null; }, "placement Tooltip " + label);
    const triggerRect = await evaluate("(() => {const r=document.getElementById(" + JSON.stringify(point.id) + ").getBoundingClientRect();return {x:r.x,y:r.y,right:r.right,bottom:r.bottom,cx:r.x+r.width/2,cy:r.y+r.height/2};})()");
    const actualPlacement = info.className.split(/\s+/).find(x => ["top","right","bottom","left"].some(side => x === side || x.startsWith(side + "-")));
    const side = actualPlacement?.split("-")[0];
    const rect = info.rect;
    const gap = side === "top" ? triggerRect.y - (rect.y + rect.height)
      : side === "bottom" ? rect.y - triggerRect.bottom
      : side === "left" ? triggerRect.x - (rect.x + rect.width)
      : rect.x - triggerRect.right;
    const centerDistance = Math.hypot((rect.x + rect.width / 2) - triggerRect.cx, (rect.y + rect.height / 2) - triggerRect.cy);
    const first = samples[0];
    const frameOriginNearTrigger = !!first && Math.hypot((first.x + rect.width / 2) - triggerRect.cx, (first.y + rect.height / 2) - triggerRect.cy) < 400;
    check("Placement " + label + " resolves near trigger and never animates from viewport origin", !!side && Math.abs(gap - 6) <= 24 && centerDistance < 400 && frameOriginNearTrigger && info.transitionProperty.includes("opacity") && info.transitionProperty.includes("transform") && !info.transitionProperty.includes("left") && !info.transitionProperty.includes("top"), { requested:label, actualPlacement, gap, centerDistance, firstFrame:first, triggerRect, rect, transitionProperty:info.transitionProperty, transformOrigin:info.transformOrigin, sampleCount:samples.length });
    await evaluate("document.getElementById(" + JSON.stringify(point.id) + ").blur()");
    await cdp("Input.dispatchMouseEvent", { type:"mouseMoved", x:8, y:8, button:"none", buttons:0 });
    await pause(180);
    await until(async () => !(await surfaceInfo(point.id)).visible, "placement hide " + label, 60);
  }
  const textPoint = await buttonPoint("Text tooltip");
  if (!textPoint?.id) throw Error("Text tooltip trigger has no generated id.");
  const triggerId = textPoint.id;
  await evaluate("document.getElementById(" + JSON.stringify(triggerId) + ").setAttribute('aria-describedby','demo-description-a demo-description-b')");
  await hover("Text tooltip");
  await until(async () => (await surfaceInfo(triggerId)).visible, "text Tooltip surface");
  let info = await surfaceInfo(triggerId);
  check("Text tooltip renders role=tooltip and links its trigger with aria-describedby", info.visible && info.role === "tooltip" && (info.describedBy || "").includes(triggerId + "_surface"), info);
  check("Tooltip applies dedicated class and constrained CSS width", info.className.includes("bui-tooltip") && info.maxWidth.includes("240px"), info);
  check("Existing aria-describedby references are preserved while Tooltip is visible", (info.describedBy || "").includes("demo-description-a") && (info.describedBy || "").includes("demo-description-b"), info);
  await capture("01-tooltip-open");

  await cdp("Input.dispatchMouseEvent", { type:"mouseMoved", x:info.rect.x + info.rect.width / 2, y:info.rect.y + info.rect.height / 2, button:"none", buttons:0 });
  await pause(260);
  info = await surfaceInfo(triggerId);
  check("Pointer can move from trigger into tooltip surface without dismissal", info.visible, info);

  await evaluate("document.getElementById(" + JSON.stringify(baselinePoint.id) + ").blur()");
  await cdp("Input.dispatchMouseEvent", { type:"mouseMoved", x:8, y:8, button:"none", buttons:0 });
  await until(async () => !(await surfaceInfo(triggerId)).visible, "pointer hide", 50);
  info = await surfaceInfo(triggerId);
  check("Tooltip hide removes only its own aria-describedby reference", !info.visible && (info.describedBy || "").includes("demo-description-a") && (info.describedBy || "").includes("demo-description-b") && !(info.describedBy || "").includes(triggerId + "_surface"), info);

  await evaluate("document.getElementById(" + JSON.stringify(triggerId) + ").focus()");
  await until(async () => (await surfaceInfo(triggerId)).visible, "focus Tooltip");
  info = await surfaceInfo(triggerId);
  check("Keyboard focus opens the Tooltip surface", info.visible && info.role === "tooltip", info);
  await escape(triggerId);
  info = await surfaceInfo(triggerId);
  const focusState = await evaluate("({active:document.activeElement?.id,trigger:" + JSON.stringify(triggerId) + "})");
  check("Escape hides Tooltip without stealing trigger focus", !info.visible && focusState.active === triggerId, { info, focusState });

  await hover("Brand");
  const brandId = await buttonPoint("Brand");
  const brandInfo = await until(async () => { const s = await surfaceInfo(brandId.id); return s.visible ? s : null; }, "Brand appearance");
  check("Brand appearance uses shared Brand class", brandInfo.className.includes("brand"), brandInfo);
  await evaluate("document.getElementById(" + JSON.stringify(baselinePoint.id) + ").blur()");
  await cdp("Input.dispatchMouseEvent", { type:"mouseMoved", x:8, y:8, button:"none", buttons:0 });
  await pause(240);
  await hover("Inverted");
  const invertedId = await buttonPoint("Inverted");
  const invertedInfo = await until(async () => { const s = await surfaceInfo(invertedId.id); return s.visible ? s : null; }, "Inverted appearance");
  check("Inverted appearance uses shared Inverted class", invertedInfo.className.includes("inverted"), invertedInfo);
  await evaluate("document.getElementById(" + JSON.stringify(baselinePoint.id) + ").blur()");
  await cdp("Input.dispatchMouseEvent", { type:"mouseMoved", x:8, y:8, button:"none", buttons:0 });
  await pause(240);

  await hover("Dynamic tooltip");
  const dynamicId = await buttonPoint("Dynamic tooltip");
  let dynamicInfo = await until(async () => { const s = await surfaceInfo(dynamicId.id); return s.visible ? s : null; }, "dynamic Tooltip initial");
  check("Dynamic Tooltip shows initial text", dynamicInfo.text === "Initial tooltip text.", dynamicInfo);
  await evaluate("document.getElementById(" + JSON.stringify(baselinePoint.id) + ").blur()");
  await cdp("Input.dispatchMouseEvent", { type:"mouseMoved", x:8, y:8, button:"none", buttons:0 });
  await pause(240);
  await click("Change configuration");
  await hover("Dynamic tooltip");
  dynamicInfo = await until(async () => { const s = await surfaceInfo(dynamicId.id); return s.visible && s.text.includes("Updated tooltip content") ? s : null; }, "dynamic Tooltip updated");
  check("Live parameter changes refresh content, appearance and placement", dynamicInfo.text.includes("Updated tooltip content") && dynamicInfo.className.includes("brand") && dynamicInfo.className.includes("bottom-end"), dynamicInfo);
  check("Updated Tooltip shows its decorative arrow", await evaluate("!!document.getElementById(" + JSON.stringify(dynamicId.id + "_surface") + ")?.querySelector('.arrow[aria-hidden=true]')"), dynamicInfo);
  await capture("02-tooltip-dynamic-brand");

  await evaluate("document.getElementById(" + JSON.stringify(baselinePoint.id) + ").blur()");
  await cdp("Input.dispatchMouseEvent", { type:"mouseMoved", x:8, y:8, button:"none", buttons:0 });
  await pause(240);
  await cdp("Emulation.setDeviceMetricsOverride", { width: 320, height: 844, deviceScaleFactor: 1, mobile: false });
  const longPoint = await buttonPoint("Long content");
  const longId = longPoint;
  await evaluate("document.getElementById(" + JSON.stringify(longId.id) + ").focus()");
  const longInfo = await until(async () => { const state = await surfaceInfo(longId.id); return state.visible ? state : null; }, "focused long Tooltip at 320px");
  check("Long Tooltip is constrained within a narrow viewport", longInfo.rect.width <= 304 && longInfo.rect.x >= 0 && longInfo.rect.x + longInfo.rect.width <= 320, longInfo);
  await capture("03-tooltip-mobile-320");

  await evaluate("document.getElementById(" + JSON.stringify(baselinePoint.id) + ").blur()");
  await cdp("Input.dispatchMouseEvent", { type:"mouseMoved", x:8, y:8, button:"none", buttons:0 });
  await pause(240);
  const rtl = await evaluate('(() => { const e=document.querySelector("[dir=rtl]"); return {dir:e?.dir,direction:e?getComputedStyle(e).direction:null}; })()');
  check("RTL showcase section inherits RTL direction", rtl.dir === "rtl" && rtl.direction === "rtl", rtl);

  await cdp("Emulation.setDeviceMetricsOverride", { width: 1440, height: 1000, deviceScaleFactor: 1, mobile: false });
  await cdp("Emulation.setEmulatedMedia", { features:[{name:"prefers-reduced-motion", value:"no-preference"}] });
  await cdp("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }] });
  await hover("Text tooltip");
  const reducedInfo = await until(async () => { const s = await surfaceInfo(triggerId); return s.visible ? s : null; }, "reduced motion Tooltip");
  check("Reduced-motion preference suppresses Tooltip transition", reducedInfo.transition.split(",").every(x => parseFloat(x) === 0), reducedInfo);

  await evaluate("document.getElementById(" + JSON.stringify(baselinePoint.id) + ").blur()");
  await cdp("Input.dispatchMouseEvent", { type:"mouseMoved", x:8, y:8, button:"none", buttons:0 });
  await cdp("Emulation.setEmulatedMedia", { features: [{ name: "forced-colors", value: "active" }] });
  await hover("Text tooltip");
  const forced = await evaluate("(() => { const s=getComputedStyle(document.getElementById(" + JSON.stringify(triggerId + "_surface") + ")); return {active:matchMedia('(forced-colors: active)').matches,bg:s.backgroundColor,color:s.color,border:s.borderColor,shadow:s.boxShadow}; })()");
  check("Forced-colors emulation exposes system color border", forced.active && forced.border !== "rgba(0, 0, 0, 0)", forced);
  await capture("04-tooltip-forced-colors");

  check("No unhandled browser runtime errors", runtime.length === 0, runtime);
  check("No unexpected failed network requests", network.length === 0, network);
  const report = {
    issue: 656, component: "Tooltip", browser, renderMode: mode,
    url: base + route, generatedAt: new Date().toISOString(),
    classification: "Real browser CDP test. Reduced-motion and forced-colors are Chromium emulation, not native OS or spoken assistive technology certification.",
    passed: checks.filter(x => x.passed).length,
    failed: checks.filter(x => !x.passed).length, runtime, network, checks
  };
  writeFileSync(join(out, "BLUENT-TOOLTIP-656-" + browser + "-" + mode + "-2026-12-20.json"), JSON.stringify(report, null, 2));
  console.log(JSON.stringify({ browser, mode, passed: report.passed, failed: report.failed, failures: checks.filter(x => !x.passed), evidence: out }, null, 2));
  if (report.failed) process.exitCode = 1;
} catch (error) {
  console.error(error.stack || error);
  process.exitCode = 1;
} finally {
  try { ws?.close(); } catch {}
  if (process.platform === "win32") {
    try {
      const quote = "'" + profile.replace(/'/g, "''") + "'";
      const script = "$profile=" + quote + ";if(-not $profile.Contains('bluent-tooltip-656-')){throw 'Unsafe browser cleanup'};$names=@('chrome.exe','msedge.exe');Get-CimInstance Win32_Process|Where-Object{$_.Name -in $names -and $_.CommandLine -and $_.CommandLine.Contains($profile)}|ForEach-Object{Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue}";
      execFileSync("powershell.exe", ["-NoProfile","-NonInteractive","-Command",script], { windowsHide: true, timeout: 20000 });
    } catch (error) { console.error("Owned browser cleanup:", error.message); }
  }
  try { browserProcess?.kill(); } catch {}
  try { rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 250 }); } catch {}
}
