#!/usr/bin/env node
import { spawn } from "node:child_process";
import { mkdtemp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { setTimeout as wait } from "node:timers/promises";

const root = resolve(fileURLToPath(new URL("../../", import.meta.url)));
const route = "/components/charts";
const origin = "http://127.0.0.1:5089";
const browserPath = process.env.BLUENT_CHART_BROWSER_PATH || "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const evidenceDir = join(root, "docs/v3/quality/evidence/issue-509/runtime");
const profile = await mkdtemp(join(tmpdir(), "bluent-v3-509-edge-"));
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
  for (const stream of [child.stdout, child.stderr]) stream.on("data", chunk => { tail = (tail + String(chunk)).slice(-6000); });
  child.tail = () => tail;
  return child;
}
function send(method, params = {}) {
  return new Promise((resolve, reject) => {
    const id = ++requestId;
    const timer = setTimeout(() => { pending.delete(id); reject(new Error("CDP timeout: " + method)); }, 20000);
    pending.set(id, { resolve: value => { clearTimeout(timer); resolve(value); }, reject: error => { clearTimeout(timer); reject(error); } });
    socket.send(JSON.stringify({ id, method, params }));
  });
}
async function evaluate(expression) {
  const response = await send("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true });
  if (response.exceptionDetails) throw new Error(response.result?.description || response.exceptionDetails.text);
  return response.result?.value;
}
async function until(fn, label, timeout = 120000) {
  const end = Date.now() + timeout;
  let last = "";
  while (Date.now() < end) {
    try { const value = await fn(); if (value) return value; } catch (error) { last = String(error); }
    await wait(250);
  }
  throw new Error("Timeout waiting for " + label + ": " + last);
}

try {
  await mkdir(evidenceDir, { recursive: true });
  host = launch("dotnet", ["run", "--project", "src/Bluent.UI.Demo/Bluent.UI.Demo.csproj", "-c", "Debug", "--no-launch-profile", "--urls", origin], root);
  await until(async () => {
    if (host.exitCode !== null) throw new Error("Demo host exited: " + host.tail());
    const response = await fetch(origin + route, { signal: AbortSignal.timeout(1500) });
    return response.status === 200;
  }, "Charts WebAssembly demo host");

  browser = launch(browserPath, [
    "--headless=new", "--no-sandbox", "--disable-gpu", "--no-first-run",
    "--no-default-browser-check", "--disable-extensions", "--remote-debugging-port=0",
    "--remote-allow-origins=*", "--user-data-dir=" + profile, "about:blank"
  ], root);
  const portFile = join(profile, "DevToolsActivePort");
  const port = await until(async () => {
    try { return Number((await readFile(portFile, "utf8")).trim().split(/\r?\n/)[0]); } catch { return false; }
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
    if (message.method === "Runtime.exceptionThrown") exceptions.push(message.params?.exceptionDetails?.text || "runtime exception");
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
  await send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 1100, deviceScaleFactor: 1, mobile: false });
  await send("Page.navigate", { url: origin + route });
  await until(() => evaluate("document.readyState === 'complete'"), "document ready state");
  await until(() => evaluate("document.getElementById('dataset-key-alignment') !== null"), "Dataset key-alignment demo section", 150000);
  await until(() => evaluate("document.getElementById('dataset-key-alignment')?.querySelector('canvas')?.width > 0"), "Dataset Chart.js canvas", 45000);

  const initial = await evaluate(`(() => {
    const section = document.getElementById("dataset-key-alignment");
    const canvas = section?.querySelector("canvas");
    const table = section?.querySelector("table");
    const rows = table ? [...table.querySelectorAll("tbody tr")].map(row => [...row.cells].map(cell => cell.textContent.trim())) : [];
    const headers = table ? [...table.querySelectorAll("thead th")].map(cell => cell.textContent.trim()) : [];
    const chartRect = canvas?.getBoundingClientRect();
    const button = [...(section?.querySelectorAll("button") || [])].find(x => x.innerText.trim() === "Update dataset values");
    return {
      section: !!section, canvas: canvas ? { width: canvas.width, height: canvas.height, clientWidth: chartRect.width, role: canvas.getAttribute("role"), label: canvas.getAttribute("aria-label"), tabIndex: canvas.tabIndex } : null,
      headers, rows, button: !!button, tableCaption: table?.querySelector("caption")?.textContent.trim() ?? null,
      missingCellCount: rows.flat().filter(x => x === "—").length, datasetChildNodes: section?.querySelectorAll("dataset, .bui-dataset").length ?? -1
    };
  })()`);
  record("Dedicated Dataset section renders a live non-empty Chart canvas", initial.section && initial.canvas?.width > 0 && initial.canvas?.height > 0 && initial.canvas?.clientWidth > 0, initial);
  record("Canvas exposes the supplied accessible name and remains Chart-owned", initial.canvas?.role === "img" && !!initial.canvas?.label && initial.canvas?.tabIndex === 0 && initial.datasetChildNodes === 0, initial.canvas);
  record("Native companion table exposes month, Actual and Forecast columns", JSON.stringify(initial.headers) === JSON.stringify(["Month", "Actual · USD thousands", "Forecast · USD thousands"]) && initial.rows.length === 4, { headers: initial.headers, rows: initial.rows });
  record("Missing category keys render as gaps and em dashes in the table", initial.missingCellCount === 2 && initial.rows[1]?.[2] === "—" && initial.rows[2]?.[1] === "—", { rows: initial.rows, missingCellCount: initial.missingCellCount });
  record("Update action is a native button with a semantic table caption", initial.button && initial.tableCaption === "Actual and forecast revenue by reporting month", { button: initial.button, tableCaption: initial.tableCaption });

  await evaluate(`(() => { const section = document.getElementById("dataset-key-alignment"); const button = [...section.querySelectorAll("button")].find(x => x.innerText.trim() === "Update dataset values"); button.click(); return true; })()`);
  await until(() => evaluate(`(() => { const cells = [...document.querySelectorAll("#dataset-key-alignment tbody tr")].map(row => [...row.cells].map(cell => cell.textContent.trim())); return cells[0]?.[1] === "13.0" && cells[0]?.[2] === "12.7" && cells[1]?.[1] === "12.6" && cells[2]?.[2] === "14.4"; })()`), "updated values in companion table", 15000);
  const updated = await evaluate(`(() => [...document.querySelectorAll("#dataset-key-alignment tbody tr")].map(row => [...row.cells].map(cell => cell.textContent.trim())))()`);
  record("Update action replaces both typed dataset snapshots and refreshes the companion table", updated[0]?.[1] === "13.0" && updated[0]?.[2] === "12.7" && updated[1]?.[1] === "12.6" && updated[2]?.[2] === "14.4", updated);

  await evaluate("window.scrollTo({ top: document.getElementById('dataset-key-alignment').offsetTop, behavior: 'instant' })");
  await send("Emulation.setDeviceMetricsOverride", { width: 320, height: 900, deviceScaleFactor: 1, mobile: false });
  const narrow = await evaluate(`(() => {
    const section = document.getElementById("dataset-key-alignment");
    const table = section.querySelector("table");
    return { viewport: innerWidth, documentWidth: document.documentElement.scrollWidth, bodyWidth: document.body.scrollWidth,
      sectionWidth: section.getBoundingClientRect().width, tableClientWidth: table.clientWidth, tableScrollWidth: table.scrollWidth,
      canvasWidth: section.querySelector("canvas")?.getBoundingClientRect().width ?? 0 };
  })()`);
  record("Dataset example does not create page-level horizontal overflow at 320px", narrow.documentWidth <= 321 && narrow.bodyWidth <= 321, narrow);
  const screenshot = await send("Page.captureScreenshot", { format: "png", captureBeyondViewport: false, fromSurface: true });
  await writeFile(join(evidenceDir, "edge-webassembly-dataset-key-alignment.png"), Buffer.from(screenshot.data, "base64"));

  const report = {
    issue: 509, branch: "v3/issue-509-chart-dataset",
    browser: "Microsoft Edge headless CDP", renderMode: "Blazor WebAssembly Debug demo host",
    url: origin + route, capturedAt: new Date().toISOString(), assertions: checks,
    passed: checks.filter(item => item.passed).length, failed: checks.filter(item => !item.passed).length,
    runtimeExceptions: exceptions, hostLogTail: host.tail().slice(-2500)
  };
  await writeFile(join(evidenceDir, "edge-webassembly-dataset-key-alignment.json"), JSON.stringify(report, null, 2));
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
  await wait(1200);
  try {
    if (process.platform === "win32") {
      const child = spawn("powershell.exe", ["-NoProfile", "-NonInteractive", "-Command",
        "$p=$env:BLUENT_509_PROFILE; if(-not $p -or $p.IndexOf('bluent-v3-509-edge-') -lt 0){throw 'Unsafe profile scope'}; Get-CimInstance Win32_Process -Filter \"Name='msedge.exe'\" | Where-Object {$_.CommandLine -and $_.CommandLine.Contains($p)} | ForEach-Object {Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue}"],
        { env: { ...process.env, BLUENT_509_PROFILE: profile }, windowsHide: true, stdio: "ignore" });
      await new Promise(resolve => child.once("close", resolve));
    }
  } catch {}
  await rm(profile, { recursive: true, force: true }).catch(() => {});
}
