import { spawn } from "node:child_process";
import { mkdtemp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { setTimeout as wait } from "node:timers/promises";

const root = resolve(fileURLToPath(new URL("../../", import.meta.url)));
const origin = "http://127.0.0.1:5204";
const route = "/components/diagrams";
const browserPath = process.env.BLUENT_FIT_BROWSER_PATH ||
  "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const evidenceDir = join(root, "docs/v3/quality/evidence/issue-503/runtime");
const profile = await mkdtemp(join(tmpdir(), "bluent-v3-503-edge-"));
const checks = [];
const exceptions = [];
let host, browser, socket, requestId = 0;
const pending = new Map();

function record(name, passed, detail = null) {
  checks.push({ name, passed: !!passed, detail });
  console.log((passed ? "PASS " : "FAIL ") + name);
}
function launch(exe, args, cwd) {
  const child = spawn(exe, args, { cwd, windowsHide: true, stdio: ["ignore", "pipe", "pipe"] });
  let tail = "";
  for (const stream of [child.stdout, child.stderr]) {
    stream.on("data", chunk => { tail = (tail + String(chunk)).slice(-8000); });
  }
  child.tail = () => tail;
  return child;
}
function send(method, params = {}) {
  return new Promise((resolve, reject) => {
    const id = ++requestId;
    const timer = setTimeout(() => {
      pending.delete(id);
      reject(new Error("CDP timeout: " + method));
    }, 20000);
    pending.set(id, {
      resolve: value => { clearTimeout(timer); resolve(value); },
      reject: error => { clearTimeout(timer); reject(error); }
    });
    socket.send(JSON.stringify({ id, method, params }));
  });
}
async function evaluate(expression) {
  const response = await send("Runtime.evaluate", {
    expression, returnByValue: true, awaitPromise: true
  });
  if (response.exceptionDetails) {
    throw new Error(response.result?.description || response.exceptionDetails.text);
  }
  return response.result?.value;
}
async function until(fn, label, timeout = 120000) {
  const end = Date.now() + timeout;
  let last = "";
  while (Date.now() < end) {
    try { const value = await fn(); if (value) return value; }
    catch (error) { last = String(error); }
    await wait(250);
  }
  throw new Error("Timeout waiting for " + label + ": " + last);
}
async function snapshot(label) {
  await until(() => evaluate("document.querySelector('[aria-label=\"Interactive diagram editor\"] svg')?.getBoundingClientRect().width > 0"),
    label + " SVG size", 20000);
  return evaluate("(() => {" +
    "const host=document.querySelector('[aria-label=\"Interactive diagram editor\"]');" +
    "const svg=host?.querySelector('svg');" +
    "const group=svg && [...svg.children].find(x=>x.tagName.toLowerCase()==='g' && x.hasAttribute('transform'));" +
    "if(!svg||!group)return null;" +
    "const box=group.getBBox(), matrix=group.getScreenCTM(), rect=svg.getBoundingClientRect();" +
    "const points=[[box.x,box.y],[box.x+box.width,box.y],[box.x,box.y+box.height],[box.x+box.width,box.y+box.height]].map(([x,y])=>new DOMPoint(x,y).matrixTransform(matrix));" +
    "const graph={left:Math.min(...points.map(x=>x.x)),top:Math.min(...points.map(x=>x.y)),right:Math.max(...points.map(x=>x.x)),bottom:Math.max(...points.map(x=>x.y))};" +
    "const button=document.querySelector('button[aria-label=\"Fit diagram to viewport\"]');" +
    "const status=document.querySelector('[role=\"status\"][aria-live=\"polite\"]');" +
    "return {svg:{left:rect.left,top:rect.top,right:rect.right,bottom:rect.bottom,width:rect.width,height:rect.height},graph,transform:group.getAttribute('transform'),button:!!button,buttonTabIndex:button?.tabIndex,buttonName:button?.getAttribute('aria-label'),status:status?.textContent.trim(),documentWidth:document.documentElement.scrollWidth};" +
    "})()");
}
function withinPadding(value, padding = 40, tolerance = 3) {
  return !!value &&
    value.graph.left >= value.svg.left + padding - tolerance &&
    value.graph.top >= value.svg.top + padding - tolerance &&
    value.graph.right <= value.svg.right - padding + tolerance &&
    value.graph.bottom <= value.svg.bottom - padding + tolerance;
}
async function setViewport(width, height, mobile = false) {
  await send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1, mobile });
  await wait(900);
}

try {
  await mkdir(evidenceDir, { recursive: true });
  host = launch("dotnet", [
    "run", "--project", "src/Bluent.UI.Demo/Bluent.UI.Demo.csproj",
    "-c", "Debug", "--no-launch-profile", "--urls", origin
  ], root);
  await until(async () => {
    if (host.exitCode !== null) throw new Error("Demo host exited: " + host.tail());
    const response = await fetch(origin + route, { signal: AbortSignal.timeout(1500) });
    return response.status === 200;
  }, "Diagram WebAssembly demo host");

  browser = launch(browserPath, [
    "--headless=new", "--no-sandbox", "--disable-gpu", "--no-first-run",
    "--no-default-browser-check", "--disable-extensions", "--remote-debugging-port=0",
    "--remote-allow-origins=*", "--user-data-dir=" + profile, "about:blank"
  ], root);
  const portFile = join(profile, "DevToolsActivePort");
  const port = await until(async () => {
    try { return Number((await readFile(portFile, "utf8")).trim().split(/\r?\n/)[0]); }
    catch { return false; }
  }, "Edge DevTools port", 45000);
  const tabs = await (await fetch("http://127.0.0.1:" + port + "/json/list")).json();
  const target = tabs.find(tab => tab.type === "page" && tab.webSocketDebuggerUrl);
  if (!target) throw new Error("No Edge CDP page available.");

  socket = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => {
    socket.addEventListener("open", resolve, { once: true });
    socket.addEventListener("error", reject, { once: true });
  });
  socket.addEventListener("message", event => {
    const message = JSON.parse(String(event.data));
    if (message.method === "Runtime.exceptionThrown") {
      exceptions.push(message.params?.exceptionDetails?.text || "runtime exception");
    }
    if (!message.id) return;
    const waiter = pending.get(message.id);
    if (!waiter) return;
    pending.delete(message.id);
    message.error ? waiter.reject(new Error(JSON.stringify(message.error))) : waiter.resolve(message.result || {});
  });

  await send("Page.enable");
  await send("Runtime.enable");
  await send("Network.enable");
  await send("Accessibility.enable");
  await send("Page.navigate", { url: origin + route });
  await until(() => evaluate("document.readyState === 'complete'"), "document ready state");
  await until(() => evaluate("document.querySelector('[aria-label=\"Interactive diagram editor\"] svg') !== null"),
    "Diagram SVG", 150000);
  await until(() => evaluate("document.querySelector('button[aria-label=\"Fit diagram to viewport\"]') !== null"),
    "Fit action", 30000);
  await until(() => evaluate("document.querySelector('[role=\"status\"][aria-live=\"polite\"]')?.textContent.includes('fitted')"),
    "initial auto-fit status", 45000);

  await setViewport(1440, 1000, false);
  const desktop = await snapshot("desktop 1440");
  record("Desktop 1440 full graph fits the SVG viewport with 40px inset", withinPadding(desktop), desktop);
  const toolbar = await evaluate("(() => {const root=document.querySelector('[role=toolbar]');const controls=root?[...root.querySelectorAll('button,a[href]')].filter(x=>x.getClientRects().length && !x.disabled && x.getAttribute('aria-disabled')!=='true'):[];return {present:!!root,controls:controls.map(x=>({name:x.getAttribute('aria-label')||x.textContent.trim(),tabIndex:x.tabIndex})),tabStops:controls.filter(x=>x.tabIndex===0).length,fit:controls.find(x=>x.getAttribute('aria-label')==='Fit diagram to viewport')?.tabIndex??null}})()");
  record("Fit action is a named member of an accessible Toolbar with one roving Tab stop", !!toolbar.present && toolbar.tabStops === 1 && toolbar.fit !== null, toolbar);

  await setViewport(390, 844, false);
  const mobile390 = await snapshot("mobile 390");
  record("Mobile 390 full graph fits the resized SVG viewport", withinPadding(mobile390), mobile390);

  await setViewport(320, 844, false);
  const mobile320 = await snapshot("mobile 320");
  record("Mobile 320 full graph fits the resized SVG viewport", withinPadding(mobile320), mobile320);
  record("Mobile 320 document has no page-level horizontal overflow", mobile320.documentWidth <= 321, mobile320);

  await setViewport(1440, 1000, false);
  const keyboardStart = await evaluate("(() => {const root=document.querySelector('.bui-toolbar[role=toolbar]');const controls=root?[...root.querySelectorAll('button,a[href]')].filter(x=>x.tabIndex===0 && x.getClientRects().length):[];controls[0]?.focus();return {inside:!!root && root.contains(document.activeElement),active:document.activeElement?.getAttribute('aria-label'),count:controls.length}})()");
  record("Toolbar exposes exactly one roving Tab stop for keyboard entry", keyboardStart.inside && keyboardStart.count === 1, keyboardStart);
  for (let i = 0; i < toolbar.controls.length; i++) {
    const activeName = await evaluate("document.activeElement?.getAttribute('aria-label')");
    if (activeName === "Fit diagram to viewport") break;
    await send("Input.dispatchKeyEvent", { type: "keyDown", key: "ArrowRight", code: "ArrowRight", windowsVirtualKeyCode: 39 });
    await send("Input.dispatchKeyEvent", { type: "keyUp", key: "ArrowRight", code: "ArrowRight", windowsVirtualKeyCode: 39 });
  }
  const buttonFocus = await evaluate("({inside:document.querySelector('.bui-toolbar[role=toolbar]')?.contains(document.activeElement) ?? false,active:document.activeElement?.getAttribute('aria-label'),tabIndex:document.activeElement?.tabIndex,visible:document.activeElement?.matches(':focus-visible') ?? false})");
  record("ArrowRight roving focus reaches the Fit action with visible keyboard focus",
    buttonFocus.inside && buttonFocus.active === "Fit diagram to viewport" && buttonFocus.visible, buttonFocus);

  const svgPoint = await evaluate("(() => {const r=document.querySelector('[aria-label=\"Interactive diagram editor\"] svg').getBoundingClientRect();return {x:r.left+r.width*.08,y:r.top+r.height*.08}})()");
  const beforePan = await snapshot("before manual pan");
  await send("Input.dispatchMouseEvent", { type: "mouseMoved", x: svgPoint.x, y: svgPoint.y });
  await send("Input.dispatchMouseEvent", { type: "mousePressed", x: svgPoint.x, y: svgPoint.y, button: "left", buttons: 1 });
  // DiagramDragTool establishes its pan origin on the first captured move.
  await send("Input.dispatchMouseEvent", { type: "mouseMoved", x: svgPoint.x + 4, y: svgPoint.y + 2, button: "left", buttons: 1 });
  await send("Input.dispatchMouseEvent", { type: "mouseMoved", x: svgPoint.x + 55, y: svgPoint.y + 25, button: "left", buttons: 1 });
  await send("Input.dispatchMouseEvent", { type: "mouseReleased", x: svgPoint.x + 55, y: svgPoint.y + 25, button: "left", buttons: 0 });
  await wait(350);
  const afterPan = await snapshot("after manual pan");
  await setViewport(390, 844, false);
  const afterPanResize = await snapshot("manual pan retained after resize");
  record("Manual pan changes the shared viewport transform", beforePan.transform !== afterPan.transform,
    { before: beforePan.transform, after: afterPan.transform });
  record("Manual pan exits auto-fit and is not overwritten by a subsequent resize",
    afterPanResize.transform === afterPan.transform, { afterPan: afterPan.transform, afterResize: afterPanResize.transform });

  await evaluate("document.querySelector('button[aria-label=\"Fit diagram to viewport\"]').click()");
  await wait(450);
  const refit = await snapshot("explicit refit after manual pan");
  record("Explicit Fit re-enables auto-fit and centers the graph again", withinPadding(refit), refit);

  const rtlResult = await evaluate("(() => {const host=document.querySelector('[aria-label=\"Interactive diagram editor\"]');host.setAttribute('dir','rtl');return {dir:host.getAttribute('dir'),width:host.getBoundingClientRect().width}})()");
  await wait(200);
  const rtl = await snapshot("RTL");
  record("Fit remains inside the viewport under RTL direction", rtlResult.dir === "rtl" && withinPadding(rtl),
    { direction: rtlResult, ...rtl });

  await send("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 1 });
  const fitCenter = await evaluate("(() => {const r=document.querySelector('button[aria-label=\"Fit diagram to viewport\"]').getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2}})()");
  await send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: fitCenter.x, y: fitCenter.y, id: 1 }] });
  await send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  await wait(400);
  const touch = await snapshot("touch activated fit");
  record("Touch-emulated activation invokes the Fit button", withinPadding(touch), touch);

  const screenshot = await send("Page.captureScreenshot", { format: "png", captureBeyondViewport: false, fromSurface: true });
  await writeFile(join(evidenceDir, "edge-wasm-fit-to-viewport.png"), Buffer.from(screenshot.data, "base64"));
  const report = {
    issue: 503, branch: "v3/issue-503-fit-to-viewport",
    browser: "Microsoft Edge headless CDP", renderMode: "Blazor WebAssembly Debug demo host",
    url: origin + route, capturedAt: new Date().toISOString(),
    checks, passed: checks.filter(x => x.passed).length, failed: checks.filter(x => !x.passed).length,
    snapshots: { desktop, mobile390, mobile320, beforePan, afterPan, afterPanResize, refit, rtl, touch },
    runtimeExceptions: exceptions, hostLogTail: host.tail().slice(-3000),
    limits: "Edge WebAssembly only; touch is Chromium emulation, not physical-device touch. This probe is not spoken AT, native contrast or pixel-diff certification."
  };
  await writeFile(join(evidenceDir, "edge-wasm-fit-to-viewport.json"), JSON.stringify(report, null, 2));
  console.log(JSON.stringify({ evidenceDir, passed: report.passed, failed: report.failed, checks, runtimeExceptions: exceptions }, null, 2));
  if (report.failed || exceptions.length) process.exitCode = 1;
} catch (error) {
  console.error(error);
  console.error("Host log tail:", host?.tail?.());
  process.exitCode = 1;
} finally {
  socket?.close();
  if (browser && browser.exitCode === null) browser.kill();
  if (host && host.exitCode === null) host.kill();
  await wait(700);
  if (process.platform === "win32") {
    const cleanupHost = spawn("powershell.exe", [
      "-NoProfile", "-NonInteractive", "-Command",
      "$url='http://127.0.0.1:5204'; Get-CimInstance Win32_Process | Where-Object {$_.Name -eq 'dotnet.exe' -and $_.CommandLine -and $_.CommandLine.Contains('--urls') -and $_.CommandLine.Contains($url) -and $_.CommandLine.Contains('Bluent.UI.Demo.dll')} | ForEach-Object {Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue}"
    ], { windowsHide: true, stdio: "ignore" });
    await new Promise(resolve => cleanupHost.once("close", resolve));
  }
  await wait(500);
  if (process.platform === "win32" && profile.includes("bluent-v3-503-edge-")) {
    const cleanup = spawn("powershell.exe", [
      "-NoProfile", "-NonInteractive", "-Command",
      "$p=$env:BLUENT_FIT_PROFILE; if(-not $p -or $p.IndexOf('bluent-v3-503-edge-') -lt 0){throw 'Unsafe profile scope'}; Get-CimInstance Win32_Process | Where-Object {$_.Name -eq 'msedge.exe' -and $_.CommandLine -and $_.CommandLine.Contains($p)} | ForEach-Object {Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue}"
    ], { env: { ...process.env, BLUENT_FIT_PROFILE: profile }, windowsHide: true, stdio: "ignore" });
    await new Promise(resolve => cleanup.once("close", resolve));
  }
  await rm(profile, { recursive: true, force: true }).catch(() => {});
}
