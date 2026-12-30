import { spawn } from "node:child_process";
import { mkdtemp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { setTimeout as delay } from "node:timers/promises";

const [baseArg, browserPath, browserName = "Chrome", outputArg = "docs/v3/quality/evidence/issue-662/browser-production"] = process.argv.slice(2);
const base = (baseArg || "").replace(/\/$/, "");
if (!base || !browserPath) throw new Error("Usage: probe_v3_dockcontainer_contrast.mjs <baseUrl> <browserPath> [browserName] [outputDirectory]");
const outputDirectory = outputArg;
await mkdir(outputDirectory, { recursive: true });
const themeCss = (await readFile("src/Bluent.UI/wwwroot/bluent.ui.theme.default.min.css", "utf8")).replace(/^@import[^;]+;/, "");
const componentCss = await readFile("src/Bluent.UI/wwwroot/bluent.ui.components.min.css", "utf8");
const builtCssBundle = `${themeCss}\n${componentCss}`;
const profile = await mkdtemp(join(tmpdir(), "bluent-v3-662-contrast-"));
const reportPath = join(outputDirectory, `${browserName.toLowerCase()}-report.json`);
const checks = [], failures = [], runtimeErrors = [], httpFailures = [], pending = new Map();
let browser, ws, sequence = 0, version, readyMarker = null, cleanup = null;

function check(name, passed, detail = null) {
  checks.push({ name, passed: !!passed, detail });
  console.log(`QA ${passed ? "PASS" : "FAIL"} ${name}`);
  if (!passed) failures.push(name);
}
async function waitFor(fn, timeoutMs = 30000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    try { const result = await fn(); if (result) return result; } catch { }
    await delay(150);
  }
  throw new Error("Timed out waiting for browser state");
}
function send(method, params = {}) {
  const id = ++sequence;
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => { pending.delete(id); reject(new Error(`CDP timeout: ${method}`)); }, 20000);
    pending.set(id, {
      resolve: result => { clearTimeout(timer); resolve(result); },
      reject: error => { clearTimeout(timer); reject(error); }
    });
    ws.send(JSON.stringify({ id, method, params }));
  });
}
async function evaluate(expression) {
  const response = await send("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true, userGesture: true });
  if (response.exceptionDetails) throw new Error(`Browser exception: ${response.exceptionDetails.text}`);
  return response.result?.value;
}
async function screenshot(name) {
  const result = await send("Page.captureScreenshot", { format: "png", fromSurface: true, captureBeyondViewport: true });
  await writeFile(join(outputDirectory, name), Buffer.from(result.data, "base64"));
}
const snapshotExpression = String.raw`(() => {
  const parse = value => {
    const parts = value.match(/[\d.]+/g)?.map(Number) || [];
    if (parts.length < 3) return null;
    return parts.slice(0, 3).map(x => x / 255);
  };
  const luminance = value => {
    const rgb = parse(value);
    if (!rgb) return null;
    const linear = rgb.map(x => x <= 0.04045 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4));
    return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
  };
  const shell = document.querySelector('.dock-demo-shell');
  const roots = [...document.querySelectorAll('.dock-demo-shell .bui-dock-container')];
  const panels = roots.map((root, index) => {
    const header = [...root.children].find(x => x.classList.contains('header'));
    const title = header?.querySelector(':scope > .title');
    if (!title || !title.getClientRects().length) return { index, missingTitle: true };
    const foreground = getComputedStyle(title).color;
    const background = getComputedStyle(header).backgroundColor;
    const fg = luminance(foreground), bg = luminance(background);
    const ratio = fg === null || bg === null ? null : (Math.max(fg, bg) + 0.05) / (Math.min(fg, bg) + 0.05);
    return { index, title: title.textContent.trim(), foreground, background, ratio: ratio === null ? null : Number(ratio.toFixed(2)), direction: getComputedStyle(root).direction, width: Math.round(root.getBoundingClientRect().width) };
  });
  return { theme: shell?.dataset.buiTheme, direction: shell?.dir, count: roots.length, clientWidth: shell?.clientWidth, scrollWidth: shell?.scrollWidth, panels };
})()`;
function meets(snapshot, foreground, background) {
  return snapshot.count >= 4 && snapshot.panels.every(x => !x.missingTitle && x.ratio >= 4.5 && x.foreground === foreground && x.background === background);
}

try {
  browser = spawn(browserPath, [
    "--headless=new", "--no-sandbox", "--disable-gpu", "--no-first-run", "--disable-extensions",
    "--disable-crash-reporter", "--disable-breakpad", "--remote-debugging-port=0", "--remote-allow-origins=*",
    "--window-size=1440,1200", "--force-device-scale-factor=1", `--user-data-dir=${profile}`, "about:blank"
  ], { stdio: "ignore", windowsHide: true });
  const port = await waitFor(async () => {
    const content = await readFile(join(profile, "DevToolsActivePort"), "utf8");
    const value = Number(content.trim().split(/\r?\n/)[0]);
    return Number.isInteger(value) && value > 0 ? value : null;
  }, 60000);
  const tabs = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
  const tab = tabs.find(x => x.type === "page" && x.webSocketDebuggerUrl);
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
    if (message.method === "Runtime.exceptionThrown") runtimeErrors.push(message.params?.exceptionDetails?.text || "runtime exception");
    if (message.method === "Runtime.consoleAPICalled" && message.params?.type === "error") runtimeErrors.push((message.params?.args || []).map(x => x.value || x.description || "").join(" ").slice(0, 400));
    if (message.method === "Network.responseReceived" && message.params?.response?.status >= 400) httpFailures.push({ status: message.params.response.status, url: message.params.response.url });
  });

  await send("Page.enable");
  await send("Runtime.enable");
  await send("Network.enable");
  await send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 1100, deviceScaleFactor: 1, mobile: false });
  version = await send("Browser.getVersion");
  await send("Page.navigate", { url: `${base}/compatibility/dock-panels-server` });
  await waitFor(() => evaluate("document.readyState !== 'loading' && !!document.querySelector('.dock-demo-shell') && document.querySelectorAll('.dock-demo-shell .bui-dock-container').length >= 4"), 60000);
  readyMarker = await evaluate("document.querySelector('#dockpanel-server-ready')?.dataset.ready ?? null");
  const styleInjection = await evaluate(`(() => { const style=document.createElement('style'); style.id='bluent-built-css-under-test'; style.textContent=${JSON.stringify(builtCssBundle)}; document.head.appendChild(style); return {bytes:style.textContent.length, rules:style.sheet?.cssRules?.length ?? 0, nativeLinks:[...document.querySelectorAll('link[rel=stylesheet]')].map(x=>({href:x.href,disabled:x.disabled,loaded:!!x.sheet,ruleCount:(()=>{try{return x.sheet?.cssRules?.length ?? 0}catch{return -1}})()}))}; })()`);
  check("Browser parses the generated Bluent theme and component CSS bundles", styleInjection.bytes > 300000 && styleInjection.rules > 100, styleInjection);
  const light = await evaluate(snapshotExpression);
  check("Production SSR markup exposes four visible DockContainer titles", light.count >= 4 && light.panels.every(x => !x.missingTitle), light);
  check("Light theme title foreground meets WCAG AA against the actual header surface", light.theme === "light" && meets(light, "rgb(36, 36, 36)", "rgb(250, 250, 250)"), light);
  await screenshot(`${browserName.toLowerCase()}-dockcontainer-light-1440.png`);

  await evaluate("(() => { const shell=document.querySelector('.dock-demo-shell'); shell.dataset.buiTheme='dark'; shell.dir='rtl'; return true; })()");
  await waitFor(() => evaluate("document.querySelector('.dock-demo-shell')?.dataset.buiTheme === 'dark' && getComputedStyle(document.querySelector('.dock-demo-shell')).direction === 'rtl'"));
  const darkRtl = await evaluate(snapshotExpression);
  check("Dark RTL theme applies white semantic foreground to all visible independent and nested titles", darkRtl.theme === "dark" && darkRtl.direction === "rtl" && darkRtl.panels.every(x => x.direction === "rtl") && meets(darkRtl, "rgb(255, 255, 255)", "rgb(31, 31, 31)"), darkRtl);
  await screenshot(`${browserName.toLowerCase()}-dockcontainer-dark-rtl-1440.png`);

  await send("Emulation.setDeviceMetricsOverride", { width: 390, height: 844, deviceScaleFactor: 1, mobile: false });
  const narrow390 = await evaluate(snapshotExpression);
  check("Dark RTL title contrast remains correct at 390px", meets(narrow390, "rgb(255, 255, 255)", "rgb(31, 31, 31)"), narrow390);
  check("390px showcase shell has no local horizontal overflow", narrow390.scrollWidth <= narrow390.clientWidth + 1, { clientWidth: narrow390.clientWidth, scrollWidth: narrow390.scrollWidth });
  await screenshot(`${browserName.toLowerCase()}-dockcontainer-dark-rtl-390.png`);

  await send("Emulation.setDeviceMetricsOverride", { width: 320, height: 780, deviceScaleFactor: 1, mobile: false });
  const narrow320 = await evaluate(snapshotExpression);
  check("Dark RTL title contrast remains correct at 320px", meets(narrow320, "rgb(255, 255, 255)", "rgb(31, 31, 31)"), narrow320);
  check("320px showcase shell has no local horizontal overflow", narrow320.scrollWidth <= narrow320.clientWidth + 1, { clientWidth: narrow320.clientWidth, scrollWidth: narrow320.scrollWidth });
  await screenshot(`${browserName.toLowerCase()}-dockcontainer-dark-rtl-320.png`);

  await send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 1100, deviceScaleFactor: 1, mobile: false });
  const focus = await evaluate("(() => { const root=document.querySelector('.dock-demo-shell .bui-dock-container'); const title=root?.querySelector(':scope > .header > .title'); const action=root?.querySelector('button[aria-label=\"More actions\"]'); if(action) action.focus(); return { found:!!action, focused:document.activeElement===action, titleColor:title?getComputedStyle(title).color:null, actionName:action?.getAttribute('aria-label') }; })()");
  check("More actions remains keyboard-focusable without changing title contrast", focus.found && focus.focused && focus.titleColor === "rgb(255, 255, 255)", focus);

  const report = {
    issue: 662, browser: browserName, version, base, route: "/compatibility/dock-panels-server", rendererEvidence: "production-published SSR DOM; this local run did not reach the InteractiveServer ready marker",
    interactiveReadyMarker: readyMarker, styleInjection, titleContrast: { light, darkRtl, narrow390, narrow320, focus },
    checks, passed: checks.filter(x => x.passed).length, failed: failures, runtimeErrors, httpFailures,
    limitations: ["The local InteractiveServer marker remained false; assertions cover the real production SSR DOM and computed CSS, not live SignalR interactions.", "Browser-emulated viewport is not a native device test.", "No native Windows Contrast Themes or spoken Narrator/NVDA/VoiceOver output was captured."]
  };
  await writeFile(reportPath, JSON.stringify(report, null, 2));
  console.log(JSON.stringify({ browser: browserName, passed: report.passed, failed: failures, runtimeErrors, httpFailures, interactiveReadyMarker: readyMarker }, null, 2));
  if (failures.length || runtimeErrors.length || httpFailures.length) process.exitCode = 1;
} catch (error) {
  console.error(error);
  process.exitCode = 1;
  try { await writeFile(reportPath, JSON.stringify({ issue: 662, browser: browserName, version, base, checks, passed: checks.filter(x => x.passed).length, failed: failures, runtimeErrors, httpFailures, error: error?.stack || String(error) }, null, 2)); } catch { }
} finally {
  for (const waiter of pending.values()) waiter.reject(new Error("probe cleanup"));
  try { ws?.close(); } catch { }
  if (browser && !browser.killed) {
    browser.kill();
    await delay(300);
    cleanup = { remaining: 0, method: "direct-child" };
  }
  for (let attempt = 0; attempt < 8; attempt++) {
    try { await rm(profile, { recursive: true, force: true }); break; }
    catch { if (attempt === 7) { cleanup = { ...(cleanup || {}), profileRemoved: false }; process.exitCode = 1; } else await delay(300); }
  }
  if (cleanup) {
    console.log("OWNED BROWSER CLEANUP " + JSON.stringify(cleanup));
    try { const report = JSON.parse(await readFile(reportPath, "utf8")); report.cleanup = cleanup; await writeFile(reportPath, JSON.stringify(report, null, 2)); } catch { }
  }
}
