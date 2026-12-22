import { spawn, execFileSync } from "node:child_process";
import { mkdir, mkdtemp, readFile, writeFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { setTimeout as wait } from "node:timers/promises";

const base = (process.argv[2] || "http://127.0.0.1:5080").replace(/\/$/, "");
const browserPath = process.env.BLUENT_BROWSER_PATH || process.env.BLUENT_DEMO_NAV_BROWSER_PATH || "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const browserName = process.env.BLUENT_BROWSER_LABEL || (browserPath.toLowerCase().includes("chrome") ? "Chrome" : "Edge");
const profile = await mkdtemp(join(tmpdir(), "bluent-v3-742-demo-nav-"));
const evidenceDir = join(process.cwd(), "docs", "v3", "quality", "evidence", "issue-742", "runtime");
await mkdir(evidenceDir, { recursive: true });

const checks = [];
const errors = [];
const networkFailures = [];
const pending = new Map();
const requestUrls = new Map();
let browser, socket, sequence = 0;

function check(name, passed, detail = null) {
  checks.push({ name, passed: !!passed, detail });
  console.log(`${passed ? "PASS" : "FAIL"} ${name}`);
}
async function poll(fn, timeout, message) {
  const end = Date.now() + timeout;
  while (Date.now() < end) {
    try { const value = await fn(); if (value) return value; } catch {}
    await wait(200);
  }
  throw new Error(message);
}
function send(method, params = {}) {
  return new Promise((resolve, reject) => {
    const id = ++sequence;
    const timer = setTimeout(() => { pending.delete(id); reject(new Error(`CDP timeout: ${method}`)); }, 20000);
    pending.set(id, {
      resolve: value => { clearTimeout(timer); resolve(value); },
      reject: error => { clearTimeout(timer); reject(error); }
    });
    socket.send(JSON.stringify({ id, method, params }));
  });
}
async function evaluate(expression) {
  const result = await send("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true });
  if (result.exceptionDetails) throw new Error(result.result?.description || result.exceptionDetails.text);
  return result.result?.value;
}
async function screenshot(label) {
  const result = await send("Page.captureScreenshot", { format: "png", fromSurface: true, captureBeyondViewport: true });
  const path = join(evidenceDir, `${browserName.toLowerCase()}-${label}.png`);
  await writeFile(path, Buffer.from(result.data, "base64"));
  return path;
}
async function waitForCharts() {
  await poll(() => evaluate(`(() => {
    const canvases = [...document.querySelectorAll("canvas")];
    const gauge = [...document.querySelectorAll("[aria-label]")].find(x => (x.getAttribute("aria-label") || "").startsWith("Service availability"));
    const builder = [...document.querySelectorAll("h2,h3")].some(x => x.textContent.trim() === "Dynamic Chart Builder");
    return document.querySelector("h1")?.textContent.trim() === "Charts" && builder && canvases.length >= 13 && canvases.every(c => c.width > 0 && c.height > 0 && c.getBoundingClientRect().width > 0) && !!gauge && !!gauge.querySelector("svg");
  })()`), 120000, "Charts, chart canvases or Gauge did not initialize.");
  return evaluate(`(() => {
    const canvases = [...document.querySelectorAll("canvas")];
    const transition = document.querySelector(".demo-page-transition-content");
    const gauge = [...document.querySelectorAll("[aria-label]")].find(x => (x.getAttribute("aria-label") || "").startsWith("Service availability"));
    const errorUi = document.querySelector("#blazor-error-ui");
    return {
      title: document.querySelector("h1")?.textContent.trim() || null,
      canvasCount: canvases.length,
      visibleCanvasCount: canvases.filter(c => c.getBoundingClientRect().width > 0 && c.getBoundingClientRect().height > 0).length,
      allCanvasIds: canvases.map(c => c.id),
      gaugeLabel: gauge?.getAttribute("aria-label") || null,
      gaugeValue: gauge?.getAttribute("aria-valuenow") || null,
      transitionPresent: !!transition,
      transitionStable: !!window.__v3DemoTransition && window.__v3DemoTransition === transition,
      errorUiVisible: !!errorUi && getComputedStyle(errorUi).display !== "none" && errorUi.getBoundingClientRect().height > 0
    };
  })()`);
}
async function clickRoute(route) {
  const result = await evaluate(`(() => {
    const wanted = ${JSON.stringify(route)};
    const anchor = [...document.querySelectorAll("a[href]")].find(a => {
      try { return new URL(a.href, location.href).pathname.replace(/\\/$/, "") === wanted && a.getClientRects().length > 0; }
      catch { return false; }
    });
    if (!anchor) return false;
    anchor.click();
    return true;
  })()`);
  if (!result) throw new Error(`Could not find visible navigation link for ${route}.`);
  await poll(() => evaluate(`location.pathname.replace(/\\/$/, "") === ${JSON.stringify(route)}`), 15000, `Route did not change to ${route}.`);
}
async function waitForShowcase(route, heading, markerSelector, minMarkerCount = 1) {
  await poll(() => evaluate(`(() => {
    const markers = [...document.querySelectorAll(${JSON.stringify(markerSelector)})]
      .filter(element => element.getClientRects().length > 0);
    return location.pathname === ${JSON.stringify(route)} &&
      document.querySelector("h1")?.textContent.trim() === ${JSON.stringify(heading)} &&
      markers.length >= ${minMarkerCount};
  })()`), 90000, `${route} did not finish rendering its showcase content.`);

  return evaluate(`(() => {
    const markers = [...document.querySelectorAll(${JSON.stringify(markerSelector)})]
      .filter(element => element.getClientRects().length > 0);
    const transition = document.querySelector(".demo-page-transition-content");
    const errorUi = document.querySelector("#blazor-error-ui");
    return {
      route: location.pathname,
      heading: document.querySelector("h1")?.textContent.trim() || null,
      markerCount: markers.length,
      transitionPresent: !!transition,
      transitionStable: !!window.__v3DemoTransition && window.__v3DemoTransition === transition,
      fatalErrorVisible: !!errorUi && getComputedStyle(errorUi).display !== "none" && errorUi.getBoundingClientRect().height > 0
    };
  })()`);
}

function clearObservedErrors() { errors.length = 0; networkFailures.length = 0; }
function assertNoObservedRuntimeErrors(scope) {
  check(`${scope}: no unhandled JavaScript/Blazor errors`, errors.length === 0, [...errors]);
  const unexpected = networkFailures.filter(x => !x.url.includes("dotnet-browser-tools/hot-reload-settings.json"));
  check(`${scope}: no unexpected HTTP/network failures`, unexpected.length === 0, unexpected);
}

const report = {
  issue: 742,
  browser: browserName,
  renderMode: "WebAssembly",
  base,
  capturedAt: new Date().toISOString(),
  commit: execFileSync("git", ["rev-parse", "HEAD"], { encoding: "utf8" }).trim(),
  checks,
  errors,
  networkFailures,
  screenshots: []
};

try {
  browser = spawn(browserPath, [
    "--headless=new", "--no-sandbox", "--disable-gpu", "--no-first-run",
    "--no-default-browser-check", "--disable-extensions", "--remote-debugging-port=0",
    "--remote-allow-origins=*", `--user-data-dir=${profile}`, "about:blank"
  ], { stdio: "ignore", windowsHide: true });
  const port = await poll(async () => {
    const value = await readFile(join(profile, "DevToolsActivePort"), "utf8");
    return Number(value.trim().split(/\r?\n/)[0]);
  }, 60000, "Browser DevToolsActivePort was not created.");
  const tabs = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
  const target = tabs.find(tab => tab.type === "page" && tab.webSocketDebuggerUrl);
  if (!target) throw new Error("No browser page target.");
  socket = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => {
    socket.addEventListener("open", resolve, { once: true });
    socket.addEventListener("error", reject, { once: true });
  });
  socket.addEventListener("message", event => {
    const message = JSON.parse(String(event.data));
    if (message.id) {
      const waiter = pending.get(message.id);
      if (waiter) {
        pending.delete(message.id);
        message.error ? waiter.reject(new Error(JSON.stringify(message.error))) : waiter.resolve(message.result || {});
      }
    }
    if (message.method === "Runtime.exceptionThrown") {
      errors.push({ kind: "exception", text: message.params?.exceptionDetails?.exception?.description || message.params?.exceptionDetails?.text || "" });
    }
    if (message.method === "Runtime.consoleAPICalled" && message.params?.type === "error") {
      errors.push({ kind: "console", text: (message.params.args || []).map(arg => arg.value || arg.description || "").join(" ") });
    }
    if (message.method === "Network.requestWillBeSent") requestUrls.set(message.params.requestId, message.params.request?.url || "");
    if (message.method === "Network.loadingFailed" && !String(message.params?.errorText || "").includes("ERR_ABORTED")) {
      const url = requestUrls.get(message.params.requestId) || "";
      networkFailures.push({ kind: "failed", url, text: message.params?.errorText || "" });
    }
    if (message.method === "Network.responseReceived" && message.params?.response?.status >= 400) {
      networkFailures.push({ kind: "http", status: message.params.response.status, url: message.params.response.url });
    }
  });

  await send("Page.enable");
  await send("Runtime.enable");
  await send("Network.enable");
  await send("Log.enable");
  await send("Accessibility.enable");
  await send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 1100, deviceScaleFactor: 1, mobile: false });

  await send("Page.navigate", { url: `${base}/` });
  await poll(() => evaluate("document.readyState === 'complete'"), 30000, "Home document did not finish loading.");
  await poll(() => evaluate("[...document.querySelectorAll('a[href]')].some(a => { try { return new URL(a.href,location.href).pathname.replace(/\\/$/,'') === '/components/charts' && a.getClientRects().length > 0; } catch { return false; } })"), 60000, "Home navigation did not render.");
  await evaluate("window.__v3DemoTransition = document.querySelector('.demo-page-transition-content')");
  check("Home route has the stable transition wrapper", await evaluate("!!window.__v3DemoTransition"));

  clearObservedErrors();
  await clickRoute("/components/charts");
  const firstCharts = await waitForCharts();
  check("Home → Charts renders 13+ initialized canvases and Gauge", firstCharts.canvasCount >= 13 && firstCharts.canvasCount === firstCharts.visibleCanvasCount && !!firstCharts.gaugeLabel, firstCharts);
  check("Home → Charts retains the same transition wrapper", firstCharts.transitionStable, firstCharts.transitionStable);
  check("Charts does not display the Blazor fatal error UI", !firstCharts.errorUiVisible, firstCharts.errorUiVisible);
  report.screenshots.push(await screenshot("charts-after-home-navigation"));
  assertNoObservedRuntimeErrors("Home → Charts");

  // The transition wrapper is shared by every public component showcase. Verify
  // the affected pages themselves, not merely that the router changed its URL.
  const affectedShowcases = [
    { route: "/components/sliders", heading: "Slider", marker: "[role=\"slider\"]", minMarkers: 5, label: "Sliders" },
    { route: "/components/trees", heading: "Trees", marker: "[role=\"tree\"]", minMarkers: 1, label: "Trees" },
    { route: "/components/tree-items", heading: "TreeItem", marker: "#treeitem-last-activated", minMarkers: 1, label: "TreeItem" },
    { route: "/components/dock-panels", heading: "DockPanel", marker: ".dock-demo-shell .bui-split-panel", minMarkers: 2, label: "DockPanel" },
    { route: "/components/split-panels", heading: "SplitPanel", marker: ".bui-split-panel", minMarkers: 3, label: "SplitPanel" }
  ];

  for (const showcase of affectedShowcases) {
    clearObservedErrors();
    await clickRoute(showcase.route);
    const state = await waitForShowcase(showcase.route, showcase.heading, showcase.marker, showcase.minMarkers);
    await wait(800);
    check(`${showcase.label}: showcase content rendered`, state.markerCount >= showcase.minMarkers, state);
    check(`${showcase.label}: shared transition wrapper kept the same DOM identity`, state.transitionStable, state.transitionStable);
    check(`${showcase.label}: no Blazor fatal error UI`, !state.fatalErrorVisible, state.fatalErrorVisible);
    assertNoObservedRuntimeErrors(`${showcase.label} navigation`);
    report.screenshots.push(await screenshot(`${showcase.label.toLowerCase()}-after-navigation`));
  }

  clearObservedErrors();
  await clickRoute("/components/charts");
  const chartsAfterAffectedPages = await waitForCharts();
  check("Returning from all affected pages restores the Charts gallery", chartsAfterAffectedPages.canvasCount >= 13 && chartsAfterAffectedPages.canvasCount === chartsAfterAffectedPages.visibleCanvasCount, chartsAfterAffectedPages);
  check("Returning from all affected pages retains the stable transition wrapper", chartsAfterAffectedPages.transitionStable, chartsAfterAffectedPages.transitionStable);
  check("Returning from all affected pages has no Blazor fatal error UI", !chartsAfterAffectedPages.errorUiVisible, chartsAfterAffectedPages.errorUiVisible);
  assertNoObservedRuntimeErrors("Return to Charts after affected pages");

  for (let cycle = 1; cycle <= 3; cycle++) {
    clearObservedErrors();
    await clickRoute("/components/diagrams");
    const diagrams = await poll(() => evaluate("document.querySelector('h1')?.textContent.trim() === 'Diagrams'"), 20000, `Diagrams did not render in cycle ${cycle}.`);
    check(`Charts → Diagrams cycle ${cycle} navigates`, !!diagrams);
    check(`Diagrams retains the stable transition wrapper cycle ${cycle}`, await evaluate("!!window.__v3DemoTransition && window.__v3DemoTransition === document.querySelector('.demo-page-transition-content')"));
    assertNoObservedRuntimeErrors(`Charts → Diagrams cycle ${cycle}`);

    clearObservedErrors();
    await clickRoute("/components/charts");
    const charts = await waitForCharts();
    check(`Diagrams → Charts cycle ${cycle} initializes every chart`, charts.canvasCount >= 13 && charts.canvasCount === charts.visibleCanvasCount && !!charts.gaugeLabel, charts);
    check(`Diagrams → Charts cycle ${cycle} retains stable wrapper`, charts.transitionStable, charts.transitionStable);
    check(`Diagrams → Charts cycle ${cycle} has no fatal Blazor UI`, !charts.errorUiVisible, charts.errorUiVisible);
    assertNoObservedRuntimeErrors(`Diagrams → Charts cycle ${cycle}`);
  }
  report.screenshots.push(await screenshot("charts-after-repeated-navigation"));

  clearObservedErrors();
  await send("Page.navigate", { url: `${base}/components/charts` });
  await poll(() => evaluate("document.readyState === 'complete' && document.querySelector('h1')?.textContent.trim() === 'Charts'"), 60000, "Direct Charts URL did not load.");
  const directCharts = await waitForCharts();
  check("Direct Charts URL renders the chart gallery", directCharts.canvasCount >= 13 && directCharts.canvasCount === directCharts.visibleCanvasCount, directCharts);
  check("Direct Charts URL has no Blazor fatal error UI", !directCharts.errorUiVisible, directCharts.errorUiVisible);
  assertNoObservedRuntimeErrors("Direct Charts URL");

  clearObservedErrors();
  await send("Page.reload", { ignoreCache: true });
  await poll(() => evaluate("document.readyState === 'complete' && document.querySelector('h1')?.textContent.trim() === 'Charts'"), 60000, "Charts refresh did not load.");
  const refreshedCharts = await waitForCharts();
  check("Charts browser refresh still renders the chart gallery", refreshedCharts.canvasCount >= 13 && refreshedCharts.canvasCount === refreshedCharts.visibleCanvasCount, refreshedCharts);
  check("Charts refresh has no Blazor fatal error UI", !refreshedCharts.errorUiVisible, refreshedCharts.errorUiVisible);
  assertNoObservedRuntimeErrors("Charts refresh");
  report.screenshots.push(await screenshot("charts-after-direct-refresh"));
} catch (error) {
  errors.push({ kind: "probe", text: error?.stack || String(error) });
  console.error(error);
} finally {
  try { socket?.close(); } catch {}
  try { browser?.kill(); } catch {}
  if (process.platform === "win32") {
    const psCommand = `$items = Get-CimInstance Win32_Process | Where-Object { $_.ProcessId -ne $PID -and $_.Name -in @('msedge.exe','chrome.exe') -and $_.CommandLine -like '*${profile}*' }; $items | ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue }`;
    try { execFileSync("powershell.exe", ["-NoProfile", "-NonInteractive", "-Command", psCommand], { stdio: "ignore" }); } catch {}
  }
  await wait(800);
  let profileRemoved = false;
  for (let attempt = 0; attempt < 6 && !profileRemoved; attempt++) {
    try {
      await rm(profile, { recursive: true, force: true, maxRetries: 1, retryDelay: 200 });
      profileRemoved = true;
    } catch (cleanupError) {
      if (attempt === 5) {
        report.cleanupError = String(cleanupError);
        console.error("Browser profile cleanup failed:", cleanupError);
      } else {
        await wait(500);
      }
    }
  }
  report.finishedAt = new Date().toISOString();
  report.cleanup = { profileRemoved };
  report.passed = checks.length > 0 && checks.every(x => x.passed) && errors.length === 0 && profileRemoved;
  const reportPath = join(evidenceDir, `BLUENT-ISSUE-742-${browserName.toUpperCase()}-WASM.json`);
  await writeFile(reportPath, JSON.stringify(report, null, 2));
  console.log(JSON.stringify({ reportPath, passed: report.passed, checks: `${checks.filter(x => x.passed).length}/${checks.length}`, errors, networkFailures, cleanup: report.cleanup }, null, 2));
  if (!report.passed) process.exitCode = 1;
}