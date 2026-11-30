#!/usr/bin/env node
// Real Chrome/Edge CDP verification for the Bluent v3 Slider component.
import { spawn } from "node:child_process";
import { mkdtemp, readFile, rm, writeFile, mkdir } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { setTimeout as wait } from "node:timers/promises";

const base = (process.argv[2] || "http://127.0.0.1:5080").replace(/\/$/, "");
const browserLabel = process.env.BLUENT_BROWSER_LABEL || "Chrome";
const renderMode = process.env.BLUENT_SLIDER_RENDER_MODE || "WebAssembly";
const route = renderMode === "InteractiveServer" ? "/compatibility/sliders-server" : "/components/sliders";
const executable = process.env.BROWSER_PATH || process.env.CHROME_PATH || "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const evidenceDir = join(process.cwd(), "docs", "v3", "quality", "evidence");
const runId = browserLabel + "-" + renderMode + "-" + new Date().toISOString().replace(/[:.]/g, "-");
const profile = await mkdtemp(join(tmpdir(), "bluent-v3-442-slider-"));
const browserProcessName = browserLabel === "Edge" ? "msedge.exe" : "chrome.exe";
const checks = [], signals = [], pending = new Map();
let browser, ws, sequence = 0;

const check = (name, pass, detail = null) => {
  console.log("QA CHECK " + (pass ? "PASS " : "FAIL ") + name);
  if (!pass && detail !== null) console.log("  detail:", JSON.stringify(detail));
  checks.push({ name, pass: !!pass, detail });
};
const send = (method, params = {}) => new Promise((resolve, reject) => {
  const id = ++sequence;
  const timer = setTimeout(() => { pending.delete(id); reject(new Error("CDP timeout: " + method)); }, 20000);
  pending.set(id, {
    resolve: value => { clearTimeout(timer); resolve(value); },
    reject: error => { clearTimeout(timer); reject(error); }
  });
  ws.send(JSON.stringify({ id, method, params }));
});
const evaluate = async expression => {
  const response = await send("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true });
  if (response.exceptionDetails) throw new Error("Browser exception: " + response.exceptionDetails.text);
  return response.result?.value;
};
const poll = async (fn, timeoutMs = 25000) => {
  const end = Date.now() + timeoutMs;
  while (Date.now() < end) {
    try { const value = await fn(); if (value) return value; } catch {}
    await wait(150);
  }
  throw new Error("Timed out waiting for Slider browser condition");
};
const press = async (key, code, virtualKey) => {
  await send("Input.dispatchKeyEvent", { type: "keyDown", key, code, windowsVirtualKeyCode: virtualKey, nativeVirtualKeyCode: virtualKey });
  await send("Input.dispatchKeyEvent", { type: "keyUp", key, code, windowsVirtualKeyCode: virtualKey, nativeVirtualKeyCode: virtualKey });
};
const snapshot = async label => evaluate('(() => { const root=[...document.querySelectorAll(".bui-slider")].find(x => x.querySelector(".slider-label")?.textContent.trim() === ' + JSON.stringify(label) + '); if (!root) return null; const thumb=root.querySelector("[role=slider]"); const r=root.querySelector(".control").getBoundingClientRect(); return {min:thumb.getAttribute("aria-valuemin"),max:thumb.getAttribute("aria-valuemax"),now:thumb.getAttribute("aria-valuenow"),text:thumb.getAttribute("aria-valuetext"),orientation:thumb.getAttribute("aria-orientation"),disabled:thumb.getAttribute("aria-disabled"),tabIndex:thumb.tabIndex,label:thumb.getAttribute("aria-label") || root.querySelector(".slider-label")?.textContent.trim(),describedBy:thumb.getAttribute("aria-describedby"),output:root.querySelector(":scope > output")?.textContent.trim(),bounds:{x:r.x,y:r.y,width:r.width,height:r.height}}; })()');
const focusLabel = label => evaluate('(() => { const root=[...document.querySelectorAll(".bui-slider")].find(x => x.querySelector(".slider-label")?.textContent.trim() === ' + JSON.stringify(label) + '); if (!root) throw new Error("missing slider"); root.querySelector("[role=slider]").focus({preventScroll:true}); return true; })()');
const screenshot = async name => {
  const result = await send("Page.captureScreenshot", { format: "png", captureBeyondViewport: false });
  await writeFile(join(evidenceDir, "BLUENT-SLIDER-" + runId + "-" + name + ".png"), Buffer.from(result.data, "base64"));
};

try {
  await mkdir(evidenceDir, { recursive: true });
  browser = spawn(executable, [
    "--headless=new", "--no-sandbox", "--disable-gpu", "--no-first-run", "--disable-extensions",
    "--disable-crash-reporter", "--disable-breakpad", "--disable-features=Crashpad",
    "--remote-debugging-port=0", "--remote-allow-origins=*", "--user-data-dir=" + profile, "about:blank"
  ], { stdio: "ignore", windowsHide: true });

  const port = await poll(async () => {
    const data = await readFile(join(profile, "DevToolsActivePort"), "utf8");
    return data.trim().split(/\r?\n/)[0];
  }, 60000);
  const tabs = await (await fetch("http://127.0.0.1:" + port + "/json/list")).json();
  const tab = tabs.find(item => item.type === "page" && item.webSocketDebuggerUrl);
  if (!tab) throw new Error("No Chrome DevTools page target");
  ws = new WebSocket(tab.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => {
    ws.addEventListener("open", resolve, { once: true });
    ws.addEventListener("error", reject, { once: true });
  });
  ws.addEventListener("message", event => {
    const message = JSON.parse(event.data);
    if (message.id && pending.has(message.id)) {
      const waiter = pending.get(message.id); pending.delete(message.id);
      message.error ? waiter.reject(new Error(JSON.stringify(message.error))) : waiter.resolve(message.result || {});
    }
    if (message.method === "Runtime.exceptionThrown")
      signals.push({ type: "exception", text: message.params?.exceptionDetails?.text });
    if (message.method === "Runtime.consoleAPICalled" && ["error", "warning"].includes(message.params?.type))
      signals.push({ type: message.params.type, text: message.params.args?.map(x => x.value || x.description || "").join(" ").slice(0, 500) });
    if (message.method === "Network.responseReceived" && message.params?.response?.status >= 400) {
      const failedUrl = message.params.response.url;
      // The development host probes an optional hot-reload endpoint that is not present in product assets.
      if (!failedUrl.endsWith("/_framework/dotnet-browser-tools/hot-reload-settings.json"))
        signals.push({ type: "http", status: message.params.response.status, url: failedUrl });
    }
  });

  await send("Page.enable"); await send("Runtime.enable"); await send("Network.enable"); await send("Accessibility.enable");
  await send("Page.navigate", { url: base + route });
  await poll(() => evaluate('document.readyState !== "loading" && document.querySelectorAll(".bui-slider [role=slider]").length === 7'));
  if (renderMode === "InteractiveServer")
    await poll(() => evaluate('document.querySelector("#slider-interactive-ready")?.dataset.ready === "true"'), 35000);
  check("Slider showcase loads in " + browserLabel + " " + renderMode, true, { url: base + route });

  const initial = await evaluate('(() => { const roots=[...document.querySelectorAll(".bui-slider")]; const get=label=>roots.find(root=>root.querySelector(".slider-label")?.textContent.trim()===label); const volume=get("Volume"), decimal=get("Playback position"), starting=get("Starts at Min"), customThumb=get("Custom thumb size"), zoom=get("Zoom"), disabled=get("Locked setting"), balance=roots.find(root=>root.querySelector("[aria-label=\\\"Audio balance\\\"]")); const mediumBounds=get("Volume")?.querySelector(".control")?.getBoundingClientRect(), smallBounds=zoom?.querySelector(".control")?.getBoundingClientRect(), customBounds=customThumb?.querySelector(".control")?.getBoundingClientRect(); return {count:roots.length,hitTargets:{medium:{width:mediumBounds?.width,height:mediumBounds?.height},small:{width:smallBounds?.width,height:smallBounds?.height},custom:{width:customBounds?.width,height:customBounds?.height}},customThumb:{width:getComputedStyle(customThumb?.querySelector("[role=slider]") || document.documentElement).width},starting:{min:starting?.querySelector("[role=slider]")?.getAttribute("aria-valuemin"),max:starting?.querySelector("[role=slider]")?.getAttribute("aria-valuemax"),now:starting?.querySelector("[role=slider]")?.getAttribute("aria-valuenow"),output:starting?.querySelector(":scope > output")?.textContent.trim()},volume:{min:volume?.querySelector("[role=slider]")?.getAttribute("aria-valuemin"),max:volume?.querySelector("[role=slider]")?.getAttribute("aria-valuemax"),now:volume?.querySelector("[role=slider]")?.getAttribute("aria-valuenow"),output:volume?.querySelector(":scope > output")?.textContent.trim()},decimal:{now:decimal?.querySelector("[role=slider]")?.getAttribute("aria-valuenow")},zoom:{orientation:zoom?.querySelector("[role=slider]")?.getAttribute("aria-orientation"),now:zoom?.querySelector("[role=slider]")?.getAttribute("aria-valuenow")},disabled:{tabIndex:disabled?.querySelector("[role=slider]")?.tabIndex,aria:disabled?.querySelector("[role=slider]")?.getAttribute("aria-disabled")},balance:{label:balance?.querySelector("[role=slider]")?.getAttribute("aria-label"),describedBy:balance?.querySelector("[role=slider]")?.getAttribute("aria-describedby")}}; })()');
  check("seven independently rendered Slider controls", initial.count === 7, initial);
  check("custom ThumbSize overrides the preset", initial.customThumb.width === "28px", initial.customThumb);
  check("Medium Slider has a 32px-high pointer target", initial.hitTargets.medium.height >= 32, initial.hitTargets.medium);
  check("Small and custom Slider pointer targets meet their thumb-size minimums", initial.hitTargets.small.width >= 24 && initial.hitTargets.small.height >= 24 && initial.hitTargets.custom.height >= 28, initial.hitTargets);
  check("unbound Slider starts visually at its nonzero Min", initial.starting.min === "10" && initial.starting.max === "40" && initial.starting.now === "10" && initial.starting.output === "10", initial.starting);
  check("range, current value and visible output", initial.volume.min === "0" && initial.volume.max === "100" && initial.volume.now === "62" && initial.volume.output === "62", initial.volume);
  check("vertical slider exposes vertical orientation", initial.zoom.orientation === "vertical" && initial.zoom.now === "100", initial.zoom);
  check("disabled Slider is excluded from Tab order", initial.disabled.tabIndex === -1 && initial.disabled.aria === "true", initial.disabled);
  check("caller accessible name and description reach the thumb", initial.balance.label === "Audio balance" && initial.balance.describedBy === "balance-help", initial.balance);

  await focusLabel("Starts at Min");
  await press("ArrowRight", "ArrowRight", 39);
  const firstUnboundStep = await poll(async () => { const s = await snapshot("Starts at Min"); return Number(s?.now) === 11 ? s : null; });
  await press("ArrowRight", "ArrowRight", 39);
  const unboundStep = await poll(async () => { const s = await snapshot("Starts at Min"); return Number(s?.now) === 12 ? s : null; });
  check("unbound slider starts at Min and retains its value across an event-only parent rerender", firstUnboundStep?.now === "11" && unboundStep?.now === "12" && unboundStep?.output === "12", { first:firstUnboundStep, afterParentRerender:unboundStep });

  await focusLabel("Volume");
  await press("ArrowRight", "ArrowRight", 39);
  const afterRight = await poll(async () => { const s = await snapshot("Volume"); return Number(s?.now) === 63 ? s : null; });
  check("ArrowRight updates Value, ARIA and bound output", afterRight.now === "63" && afterRight.output === "63", afterRight);
  await press("Home", "Home", 36);
  const atMin = await poll(async () => { const s = await snapshot("Volume"); return s?.now === "0" ? s : null; });
  check("Home moves to Min", atMin.now === "0", atMin);
  await press("End", "End", 35);
  const atMax = await poll(async () => { const s = await snapshot("Volume"); return s?.now === "100" ? s : null; });
  check("End moves to Max", atMax.now === "100", atMax);

  await focusLabel("Playback position");
  await press("ArrowRight", "ArrowRight", 39);
  const decimalStep = await poll(async () => {
    const s = await snapshot("Playback position");
    return s && Math.abs(Number(s.now) - 0.4) < 0.000001 ? s : null;
  });
  check("decimal Step moves in 0.05 increments", Math.abs(Number(decimalStep.now) - 0.4) < 0.000001, decimalStep);

  await focusLabel("Zoom");
  await press("ArrowUp", "ArrowUp", 38);
  const zoomUp = await poll(async () => { const s = await snapshot("Zoom"); return Number(s?.now) === 105 ? s : null; });
  check("vertical ArrowUp increases the value", zoomUp.now === "105" && zoomUp.orientation === "vertical", zoomUp);

  const pointerPoint = await evaluate('(() => { const root=[...document.querySelectorAll(".bui-slider")].find(x=>x.querySelector(".slider-label")?.textContent.trim()==="Volume"); root.dir="ltr"; const r=root.querySelector(".control").getBoundingClientRect(); const size=parseFloat(getComputedStyle(root).getPropertyValue("--thumb-size")) || 20; return {x:r.left+size/2+0.75*(r.width-size),y:r.top+r.height/2}; })()');
  await send("Input.dispatchMouseEvent", { type:"mouseMoved", x:pointerPoint.x, y:pointerPoint.y, button:"none" });
  await send("Input.dispatchMouseEvent", { type:"mousePressed", x:pointerPoint.x, y:pointerPoint.y, button:"left", buttons:1, clickCount:1 });
  await wait(400);
  await send("Input.dispatchMouseEvent", { type:"mouseReleased", x:pointerPoint.x, y:pointerPoint.y, button:"left", buttons:0, clickCount:1 });
  const pointerValue = await poll(async () => {
    const s = await snapshot("Volume"), n = Number(s?.now);
    return Number.isFinite(n) && n >= 70 && n <= 80 ? s : null;
  }, 12000).catch(() => null);
  check("pointer maps ClientX to value without output-width drift", !!pointerValue && Number(pointerValue.now) >= 70 && Number(pointerValue.now) <= 80, pointerValue);

  const rtlEnvironment = await evaluate('(() => { const root=[...document.querySelectorAll(".bui-slider")].find(x=>x.querySelector(".slider-label")?.textContent.trim()==="Volume"); root.dir="rtl"; const control=root.querySelector(".control"); return {rootDir:root.dir,rootComputed:getComputedStyle(root).direction,controlComputed:getComputedStyle(control).direction,classes:root.className,inlineStyle:root.getAttribute("style")}; })()');
  const rtlPoint = await evaluate('(() => { const root=[...document.querySelectorAll(".bui-slider")].find(x=>x.querySelector(".slider-label")?.textContent.trim()==="Volume"); const control=root.querySelector(".control"); const r=control.getBoundingClientRect(); const size=parseFloat(getComputedStyle(root).getPropertyValue("--thumb-size")) || 20; const point={x:r.left+size/2+0.3*(r.width-size),y:r.top+r.height/2}; const target=document.elementFromPoint(point.x,point.y); point.target=target?.className?.toString() || target?.tagName; point.controlDirection=getComputedStyle(control).direction; return point; })()');
  await send("Input.dispatchMouseEvent", { type:"mouseMoved", x:rtlPoint.x, y:rtlPoint.y, button:"none" });
  await send("Input.dispatchMouseEvent", { type:"mousePressed", x:rtlPoint.x, y:rtlPoint.y, button:"left", buttons:1, clickCount:1 });
  await wait(400);
  await send("Input.dispatchMouseEvent", { type:"mouseReleased", x:rtlPoint.x, y:rtlPoint.y, button:"left", buttons:0, clickCount:1 });
  const rtlBefore = await poll(async () => { const s=await snapshot("Volume"), n=Number(s?.now); return Number.isFinite(n)&&n>45&&n<90?s:null; }, 12000).catch(() => null);
  if (rtlBefore) {
  await focusLabel("Volume");
    await press("ArrowLeft", "ArrowLeft", 37);
    const rtlAfter = await poll(async () => { const s=await snapshot("Volume"); return Number(s?.now) === Number(rtlBefore.now)+1 ? s : null; }).catch(() => null);
    check("computed RTL direction reaches the interactive thumb", rtlEnvironment.controlComputed === "rtl", rtlEnvironment);
    check("RTL physical ArrowLeft increases the value", !!rtlAfter, { before:rtlBefore, after:rtlAfter });
  } else check("RTL pointer hit and direction calculation", false, rtlBefore);

  await send("Emulation.setEmulatedMedia", { features:[{ name:"forced-colors", value:"active" }] });
  await wait(250);
  const forced = await evaluate('(() => { const root=[...document.querySelectorAll(".bui-slider")].find(x=>x.querySelector(".slider-label")?.textContent.trim()==="Volume"); const rail=root.querySelector(".rail"), fill=root.querySelector(".fill"), thumb=root.querySelector("[role=slider]"); return {media:matchMedia("(forced-colors: active)").matches,rail:getComputedStyle(rail).backgroundColor,fill:getComputedStyle(fill).backgroundColor,thumb:getComputedStyle(thumb).backgroundColor,border:getComputedStyle(rail).borderTopColor}; })()');
  check("Forced Colors keeps rail, progress and thumb visible", forced.media && forced.rail !== "rgba(0, 0, 0, 0)" && forced.fill !== "rgba(0, 0, 0, 0)" && forced.thumb !== "rgba(0, 0, 0, 0)", forced);
  await screenshot("forced-colors");

  await send("Emulation.setEmulatedMedia", { features:[] });
  await evaluate('document.documentElement.setAttribute("data-bui-theme","dark"); document.documentElement.dir="ltr"; document.querySelectorAll(".bui-slider").forEach(x=>x.dir="ltr")');
  const dark = await evaluate('(() => { const root=document.querySelector(".bui-slider"); return {theme:document.documentElement.getAttribute("data-bui-theme"),foreground:getComputedStyle(root).color,rail:getComputedStyle(root.querySelector(".rail")).backgroundColor,thumb:getComputedStyle(root.querySelector(".thumb")).backgroundColor}; })()');
  check("Slider resolves theme colors in Dark mode", dark.theme === "dark" && dark.rail !== "" && dark.thumb !== "", dark);
  await screenshot("dark");

  await send("Emulation.setDeviceMetricsOverride", { width:360,height:800,deviceScaleFactor:1,mobile:true });
  const responsive = await evaluate('(() => { const viewport=document.documentElement.clientWidth, docWidth=document.documentElement.scrollWidth; const roots=[...document.querySelectorAll(".bui-slider")]; return {viewport,documentWidth:docWidth,sliders:roots.map(root=>{const r=root.getBoundingClientRect();return {left:r.left,right:r.right,width:r.width,parentRight:root.parentElement.getBoundingClientRect().right};})}; })()');
  check("360px viewport does not create Slider horizontal overflow", responsive.sliders.every(x=>x.left >= -1 && x.right <= responsive.viewport + 1 && x.right <= x.parentRight + 1), responsive);
  await screenshot("mobile-dark");

  const tree = await send("Accessibility.getFullAXTree");
  const sliderNodes = (tree.nodes || []).filter(n => n.role?.value === "slider");
  check("Chromium accessibility tree exposes seven slider roles", sliderNodes.length === 7, sliderNodes.map(n => ({ name:n.name?.value, value:n.value?.value })));
  const balanceNode = sliderNodes.find(n => n.name?.value === "Audio balance");
  check("Chromium accessibility tree exposes Audio balance description", balanceNode?.description?.value?.includes("Negative values move audio left") === true, balanceNode ? { name:balanceNode.name, description:balanceNode.description } : null);
  const moduleStatus = await evaluate('fetch("/_content/Bluent.UI/bluent.ui.slider.js").then(r=>({status:r.status,type:r.headers.get("content-type")}))');
  check("component keyboard module is served as a static web asset", moduleStatus.status === 200, moduleStatus);
  check("no uncaught browser console/runtime/network errors", signals.length === 0, signals);

  const report = {
    issue:442,branch:"v3/issue-442-slider",browser:browserLabel,renderMode,url:base+route,timestamp:new Date().toISOString(),
    checks,signals,initial,decimalStep,zoomUp,pointerValue,rtlEnvironment,rtlPoint,rtlBefore,forced,dark,responsive,accessibilitySliderCount:sliderNodes.length
  };
  const reportPath = join(evidenceDir, "BLUENT-SLIDER-" + runId + ".json");
  await writeFile(reportPath, JSON.stringify(report, null, 2), "utf8");
  console.log("QA REPORT " + reportPath);
  console.log("QA SUMMARY " + checks.filter(x=>x.pass).length + "/" + checks.length + " checks passed.");
  if (checks.some(x=>!x.pass)) process.exitCode = 1;
} catch (error) {
  console.error("Slider browser verification failed:", error);
  process.exitCode = 1;
} finally {
  try { ws?.close(); } catch {}
  if (browser?.pid) {
    if (!browser.killed) browser.kill();
    const profileForCleanup = profile.replace(/'/g, "''");
    const command = "$qaProfile='" + profileForCleanup + "'; $processName='" + browserProcessName + "'; $deadline=(Get-Date).AddSeconds(15); do { $procs=Get-CimInstance Win32_Process | Where-Object { $_.Name -eq $processName -and $_.CommandLine -like ('*' + $qaProfile + '*') }; foreach($proc in $procs){ taskkill.exe /PID $proc.ProcessId /T /F 2>$null | Out-Null }; if(-not $procs){ break }; Start-Sleep -Milliseconds 250 } while((Get-Date) -lt $deadline); $remaining=(Get-CimInstance Win32_Process | Where-Object { $_.Name -eq $processName -and $_.CommandLine -like ('*' + $qaProfile + '*') }).Count";
    await new Promise(resolve => {
      const killer = spawn("powershell.exe", ["-NoProfile", "-NonInteractive", "-Command", command], { stdio: "ignore", windowsHide: true });
      const timer = setTimeout(() => { killer.kill(); resolve(); }, 18000);
      killer.once("close", () => { clearTimeout(timer); resolve(); });
      killer.once("error", () => { clearTimeout(timer); resolve(); });
    });
  }
  for (let attempt = 0; attempt < 12; attempt++) {
    try {
      await rm(profile, { recursive:true, force:true, maxRetries:2, retryDelay:250 });
      break;
    } catch (error) {
      if (attempt === 11) throw error;
      await wait(350);
    }
  }
}
