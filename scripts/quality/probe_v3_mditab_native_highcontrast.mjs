#!/usr/bin/env node
// Issue #492: headed Microsoft Edge native Windows High Contrast MDI acceptance probe.
// Uses native Windows Contrast Themes; forced-colors is never emulated with DevTools.
import { execFileSync, spawn } from "node:child_process";
import { createServer } from "node:net";
import { mkdtemp, mkdir, readFile, writeFile, rm } from "node:fs/promises";
import { existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { setTimeout as delay } from "node:timers/promises";

const root = fileURLToPath(new URL("../../", import.meta.url));
const chromePath = process.env.CHROME_PATH || "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe";
const nativeHighContrast = process.env.BLUENT_MDITAB_NATIVE_HC === "1";
const nativeScheme = process.env.BLUENT_NATIVE_HC_SCHEME || "";
const profilePrefix = process.env.BLUENT_MDITAB_PROFILE_PREFIX || "bluent-mdi492-edge-hc-";
const reportFile = "windows-edge-native-hc-" + nativeScheme.toLowerCase() + "-report.json";
const project = "src/Bluent.UI.Demo.SSR/Bluent.UI.Demo.SSR.csproj";
const route = "/compatibility/mdi-server";
const evidenceDir = join(root, "docs/v3/quality/evidence/issue-492");
const checks = [];
const runtimeErrors = [];
const children = [];
const tempDirs = [];
const pending = new Map();
let socket;
let serial = 0;

function check(name, pass, detail = null) {
  checks.push({ name, pass: Boolean(pass), detail });
  console.log((pass ? "PASS " : "FAIL ") + name + (pass || detail === null ? "" : "\n  " + JSON.stringify(detail)));
}
function start(command, args, options = {}) {
  const child = spawn(command, args, { cwd: root, windowsHide: true, stdio: ["ignore", "pipe", "pipe"], ...options });
  let output = "";
  for (const stream of [child.stdout, child.stderr])
    stream?.on("data", chunk => { output = (output + String(chunk)).slice(-24000); });
  child.tail = () => output;
  children.push(child);
  return child;
}
async function run(command, args, options = {}) {
  const child = spawn(command, args, { cwd: root, windowsHide: true, stdio: ["ignore", "pipe", "pipe"], ...options });
  let output = "";
  for (const stream of [child.stdout, child.stderr])
    stream?.on("data", chunk => { output = (output + String(chunk)).slice(-30000); });
  const code = await new Promise((resolveExit, reject) => {
    child.once("error", reject);
    child.once("close", resolveExit);
  });
  if (code !== 0) throw new Error(command + " exited " + code + "\n" + output);
  return output;
}
async function allocateOrigin() {
  return await new Promise((resolvePort, reject) => {
    const server = createServer();
    server.once("error", reject);
    server.listen(0, "127.0.0.1", () => {
      const port = server.address()?.port;
      server.close(error => error ? reject(error) : resolvePort("http://127.0.0.1:" + port));
    });
  });
}
async function poll(fn, timeout = 60000, message = "Timed out") {
  const end = Date.now() + timeout;
  let last = "";
  while (Date.now() < end) {
    try {
      const result = await fn();
      if (result) return result;
    } catch (error) { last = String(error); }
    await delay(250);
  }
  throw new Error(message + "; " + last);
}
function send(method, params = {}) {
  const id = ++serial;
  return new Promise((resolveMessage, reject) => {
    const timeoutMs = method === "Runtime.evaluate" ? 60000 : 15000;
    const timer = setTimeout(() => {
      pending.delete(id);
      reject(new Error("CDP timeout after " + timeoutMs + "ms: " + method));
    }, timeoutMs);
    pending.set(id, {
      resolve: value => { clearTimeout(timer); resolveMessage(value); },
      reject: error => { clearTimeout(timer); reject(error); }
    });
    socket.send(JSON.stringify({ id, method, params }));
  });
}
async function evaluate(expression) {
  const result = await send("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true, userGesture: true });
  if (result.exceptionDetails) throw new Error("Runtime evaluation failed: " + JSON.stringify(result.exceptionDetails));
  return result.result?.value;
}
async function clickAt(point) {
  await send("Input.dispatchMouseEvent", { type: "mouseMoved", x: point.x, y: point.y });
  await send("Input.dispatchMouseEvent", { type: "mousePressed", x: point.x, y: point.y, button: "left", clickCount: 1 });
  await send("Input.dispatchMouseEvent", { type: "mouseReleased", x: point.x, y: point.y, button: "left", clickCount: 1 });
  await delay(500);
}
async function clickButton(text, contains = false) {
  const expression = "(() => {const e=[...document.querySelectorAll('button')].find(x => x.getClientRects().length && "
    + (contains ? "x.innerText.trim().includes(" : "x.innerText.trim() === ")
    + JSON.stringify(text) + ");if(!e||e.disabled)return null;e.scrollIntoView({block:'center',inline:'center'});"
    + "const r=e.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2,text:e.innerText.trim()};})()";
  const point = await evaluate(expression);
  if (!point) throw new Error("Button not found or disabled: " + text);
  await clickAt(point);
  return point;
}
async function clickSelector(selector) {
  const expression = "(() => {const e=document.querySelector(" + JSON.stringify(selector)
    + ");if(!e||!e.getClientRects().length||e.disabled)return null;"
    + "e.scrollIntoView({block:'center',inline:'center'});const r=e.getBoundingClientRect();"
    + "return {x:r.x+r.width/2,y:r.y+r.height/2,html:e.outerHTML.slice(0,300)};})()";
  const point = await evaluate(expression);
  if (!point) throw new Error("Visible/enabled element not found: " + selector);
  await clickAt(point);
  return point;
}
async function waitFor(expression, message, timeout = 15000) {
  return await poll(() => evaluate(expression), timeout, message);
}
async function press(key) {
  const keys = { Escape: ["Escape", 27, 0], Enter: ["Enter", 13, 0], Tab: ["Tab", 9, 0], "Shift+Tab": ["Tab", 9, 8] };
  const pair = keys[key];
  await send("Input.dispatchKeyEvent", { type: "keyDown", key: pair[0], code: pair[0], windowsVirtualKeyCode: pair[1], nativeVirtualKeyCode: pair[1], modifiers: pair[2] });
  await send("Input.dispatchKeyEvent", { type: "keyUp", key: pair[0], code: pair[0], windowsVirtualKeyCode: pair[1], nativeVirtualKeyCode: pair[1], modifiers: pair[2] });
  await delay(250);
}
async function screenshot(name) {
  const image = await send("Page.captureScreenshot", { format: "png", fromSurface: true, captureBeyondViewport: true });
  const outputName = name.replace("chrome-production-mdi-", "edge-native-hc-" + nativeScheme.toLowerCase() + "-");
  await writeFile(join(evidenceDir, outputName + ".png"), Buffer.from(image.data, "base64"));
}
const tabCount = 'document.querySelectorAll("[role=tab]").length';
const selected = '(() => {const t=document.querySelector("[role=tab][aria-selected=true]");const p=t?.getAttribute("aria-controls")?document.getElementById(t.getAttribute("aria-controls")):null;return {id:t?.id,text:t?.innerText.trim(),panel:p?.innerText??null};})()';

try {
  await mkdir(evidenceDir, { recursive: true });
  if (Number(process.versions.node.split(".")[0]) < 22) throw new Error("Node 22+ is required for global WebSocket support.");
  if (!nativeHighContrast || !["Black", "White"].includes(nativeScheme)) throw new Error("This probe requires a native Windows High Contrast Black or White session.");
  if (!existsSync(chromePath)) throw new Error("Edge executable not found: " + chromePath);

  const publishDir = await mkdtemp(join(tmpdir(), "bluent-mdi492-publish-"));
  const profileDir = await mkdtemp(join(tmpdir(), profilePrefix));
  tempDirs.push(publishDir, profileDir);
  const origin = await allocateOrigin();

  console.log("Publishing SSR host in Release configuration...");
  await run("dotnet", ["publish", project, "--configuration", "Release", "--no-restore", "--output", publishDir, "--nologo"]);

  const app = start("dotnet", [join(publishDir, "Bluent.UI.Demo.SSR.dll"), "--urls", origin], {
    cwd: publishDir,
    env: { ...process.env, ASPNETCORE_ENVIRONMENT: "Production" }
  });
  await poll(async () => {
    if (app.exitCode !== null) throw new Error(app.tail());
    return (await fetch(origin + route, { signal: AbortSignal.timeout(1500) })).ok;
  }, 90000, "Production SSR host did not become ready");

  const browser = start(chromePath, [
    ...(nativeHighContrast ? [] : ["--headless=new"]), "--window-size=1440,1000", "--no-sandbox", "--disable-gpu", "--js-flags=--expose-gc", "--disable-extensions",
    "--no-first-run", "--no-default-browser-check", "--remote-debugging-port=0",
    "--remote-allow-origins=*", "--user-data-dir=" + profileDir, "about:blank"
  ]);
  const port = await poll(async () => {
    if (browser.exitCode !== null && browser.exitCode !== 0) throw new Error(browser.tail());
    try { return (await readFile(join(profileDir, "DevToolsActivePort"), "utf8")).trim().split(/\r?\n/)[0]; }
    catch { return null; }
  }, 60000, "Chrome DevTools port not available");

  const pages = await (await fetch("http://127.0.0.1:" + port + "/json/list")).json();
  const page = pages.find(item => item.type === "page" && item.webSocketDebuggerUrl);
  if (!page) throw new Error("No Chrome page target");
  socket = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((resolveSocket, reject) => {
    socket.addEventListener("open", resolveSocket, { once: true });
    socket.addEventListener("error", reject, { once: true });
  });
  socket.addEventListener("message", event => {
    const message = JSON.parse(String(event.data));
    if (message.id && pending.has(message.id)) {
      const waiter = pending.get(message.id);
      pending.delete(message.id);
      if (message.error) waiter.reject(new Error(JSON.stringify(message.error)));
      else waiter.resolve(message.result || {});
      return;
    }
    if (message.method === "Runtime.exceptionThrown")
      runtimeErrors.push(message.params?.exceptionDetails?.text || "runtime exception");
    if (message.method === "Runtime.consoleAPICalled" && message.params?.type === "error")
      runtimeErrors.push((message.params.args || []).map(arg => arg.value || arg.description || "").join(" "));
    if (message.method === "Network.responseReceived" && message.params?.response?.status >= 400)
      runtimeErrors.push({ status: message.params.response.status, url: message.params.response.url });
  });

  await send("Page.enable");
  await send("Runtime.enable");
  await send("Network.enable");
  await send("Log.enable");
  await send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 1000, deviceScaleFactor: 1, mobile: false });
  await send("Page.navigate", { url: origin + route });
  await waitFor('document.readyState==="complete" && document.body.innerText.includes("Multi-document workspace") && !!document.querySelector("#mdi-server-ready")',
    "Production SSR MDI route did not render", 120000);
  await waitFor('document.querySelector("#mdi-server-ready")?.dataset.ready === "true"',
    "MDI InteractiveServer readiness marker did not activate", 60000);
  await delay(1000);

  check("Production-published InteractiveServer renders MDI acceptance route and readiness marker", true, { route, environment: "Production" });
  await clickButton("Open Document 1");

  await waitFor(tabCount + "===1", "Fixed-ID doc did not open");
  await waitFor(`(() => { const tab=document.querySelector("[role=tab][aria-selected=true]"); const panelId=tab?.getAttribute("aria-controls"); return !!panelId && document.getElementById(panelId)?.innerText.includes("Counter: 0") === true; })()`, "Fixed-ID document content did not finish loading");
  check("Fixed-ID document opens and is selected through an interactive Blazor event", (await evaluate(selected)).text === "Document 1");
  await clickButton("Open Document 1");
  await waitFor(tabCount + "===1", "Fixed-ID duplicate opened unexpectedly");
  check("Reopening same fixed ID selects existing tab, no duplicate", (await evaluate(tabCount)) === 1);

  await clickButton("New Document 1");
  await waitFor(tabCount + "===2", "Second document did not open");
  const twoDocIds = await evaluate(`(() => [...document.querySelectorAll("[role=tab]")].map(e => e.id))()`);
  check("Two same-type documents get distinct stable tab elements", twoDocIds.length === 2 && twoDocIds[0] !== twoDocIds[1], twoDocIds);
  await clickButton("New Document 2");
  await waitFor(tabCount + "===3", "Third document did not open");
  await clickButton("Open parameterized");
  await waitFor(tabCount + "===4", "Parameterized document did not open");
  await waitFor('document.body.innerText.includes("Parameterized document")', "Document failed to load");
  check("Four separate documents remain concurrently open", (await evaluate(tabCount)) === 4);

  await clickButton("Change parameters");
  await waitFor('document.body.innerText.includes("Parameterized document · revision 1")', "Parameter change did not render");
  check("Dynamic parameter update propagates to open document", (await evaluate(selected)).panel?.includes("Parameterized document · revision 1"));

  await clickButton("Increase");
  const countBefore = await evaluate('(() => {const t=document.querySelector("[role=tab][aria-selected=true]");const p=document.getElementById(t?.getAttribute("aria-controls")||"");return p?.innerText.match(/Counter:\\s*(\\d+)/)?.[1]??null;})()');
  await clickButton("Replace command manager");
  const countAfterSwap = await evaluate('(() => {const t=document.querySelector("[role=tab][aria-selected=true]");const p=document.getElementById(t?.getAttribute("aria-controls")||"");return p?.innerText.match(/Counter:\\s*(\\d+)/)?.[1]??null;})()');
  check("Manager replacement preserves document instance state", countBefore !== null && countAfterSwap === countBefore, { countBefore, countAfterSwap });
  await clickButton("Increase");
  const countAfterCommand = await evaluate('(() => {const t=document.querySelector("[role=tab][aria-selected=true]");const p=document.getElementById(t?.getAttribute("aria-controls")||"");return p?.innerText.match(/Counter:\\s*(\\d+)/)?.[1]??null;})()');
  check("Document command still works after manager replacement", countAfterCommand !== null && countAfterCommand !== countAfterSwap, { countAfterSwap, countAfterCommand });
  await screenshot("chrome-production-mdi-desktop");

  await send("Emulation.setDeviceMetricsOverride", { width: 320, height: 900, deviceScaleFactor: 1, mobile: false });
  await delay(1600);
  const narrow = await evaluate(`(() => {
    const host=document.querySelector(".bui-tab-list.mdi-document-tabs");
    const overflow=host?.querySelector(".bui-overflow");
    const items=overflow?.querySelector(":scope > .overflow-items");
    const trigger=overflow?.querySelector(".overflow-button");
    const source=[...(items?.children??[])];
    const overflowing=source.filter(e=>e.classList.contains("overflowing"));
    return {
      width:innerWidth, documentWidth:document.documentElement.scrollWidth,
      clientWidth:document.documentElement.clientWidth,
      host:host?{width:host.getBoundingClientRect().width,scrollWidth:host.scrollWidth}:null,
      overflow:overflow?{width:overflow.getBoundingClientRect().width,scrollWidth:overflow.scrollWidth}:null,
      items:items?{width:items.getBoundingClientRect().width,scrollWidth:items.scrollWidth,count:source.length,children:source.map(e=>({class:e.className,width:e.getBoundingClientRect().width,display:getComputedStyle(e).display,text:e.innerText.trim(),html:e.outerHTML.slice(0,90)}))}:null,
      trigger:trigger?{display:getComputedStyle(trigger).display,visible:trigger.getClientRects().length>0,label:trigger.getAttribute("aria-label")}:null,
      overflowing:overflowing.map(e=>({class:e.className,text:e.innerText.trim(),display:getComputedStyle(e).display})),
      tabs:[...document.querySelectorAll(".bui-tab-list.mdi-document-tabs [role=tab]")].map(e=>({id:e.id,text:e.innerText.trim(),rect:e.getBoundingClientRect().width,display:getComputedStyle(e).display}))
    };
  })()`);
  const triggerVisible = narrow.trigger?.visible === true;
  const hiddenCount = narrow.overflowing?.length ?? 0;
  check("320px viewport keeps tab items in More without document horizontal scroll",
    triggerVisible && hiddenCount > 0 && narrow.documentWidth <= narrow.clientWidth + 1, narrow);
  if (triggerVisible) {
    const moreTriggerDiagnostic = await evaluate(`(() => {
      const e=document.querySelector(".bui-tab-list.mdi-document-tabs .bui-overflow .overflow-button");
      if(!e)return null;
      const r=e.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2,hit=document.elementFromPoint(x,y);
      const surfaceId=e.getAttribute("aria-controls");
      return {html:e.outerHTML,rect:{x:r.x,y:r.y,width:r.width,height:r.height},centerHit:hit?.outerHTML?.slice(0,500),centerHitIsTrigger:hit===e||e.contains(hit),disabled:e.disabled,expanded:e.getAttribute("aria-expanded"),haspopup:e.getAttribute("aria-haspopup"),controls:surfaceId,surface:surfaceId?document.getElementById(surfaceId)?.outerHTML?.slice(0,1200):null,pointerEvents:getComputedStyle(e).pointerEvents,zIndex:getComputedStyle(e).zIndex};
    })()`);
    const triggerFocused = await evaluate(`(() => { const e=document.querySelector(".bui-tab-list.mdi-document-tabs .bui-overflow .overflow-button"); e?.focus(); return !!e && document.activeElement===e; })()`);
    check("More tabs trigger is keyboard focusable", triggerFocused);
    await press("Enter");
    await waitFor(`!!(document.querySelector(".bui-tab-list.mdi-document-tabs [role=menu] [role=menuitem]") || document.querySelector("[role=menu] [role=menuitem]"))`, "More tabs menu failed to open");
    const menu = await evaluate(`(() => {
      const trigger=document.querySelector(".bui-tab-list.mdi-document-tabs .bui-overflow .overflow-button");
      const menu=[...document.querySelectorAll("[role=menu]")].find(e=>e.getClientRects().length>0 && e.innerText.trim());
      return {items:[...(menu?.querySelectorAll("[role=menuitem]")??[])].map(e=>e.innerText.trim()),expanded:trigger?.getAttribute("aria-expanded"),menuText:menu?.innerText.trim()};
    })()`);
    const menuOpened = menu.items.length > 0 && menu.expanded === "true";
    check("More tabs menu exposes overflowed document tabs", menuOpened, { ...menu, triggerDiagnostic: moreTriggerDiagnostic });
    if (menuOpened) {
      await press("Escape");
      await waitFor(`document.querySelector(".bui-tab-list.mdi-document-tabs .bui-overflow .overflow-button")?.getAttribute("aria-expanded") !== "true"`, "Escape failed to dismiss More tabs menu");
      const focusRestored = await evaluate(`(() => { const e=document.querySelector(".bui-tab-list.mdi-document-tabs .bui-overflow .overflow-button"); return !!e && document.activeElement===e; })()`);
      check("Escape dismisses More tabs menu and restores focus", focusRestored);
    } else {
      check("Escape dismisses More tabs menu after open", false, { reason: "The menu did not open, so Escape dismissal cannot be verified." });
    }
  } else check("More tabs trigger is visible at narrow viewport", false, narrow);
  await screenshot("chrome-production-mdi-mobile-320");

  await send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 1000, deviceScaleFactor: 1, mobile: false });
  await delay(500);
  const closeState = await evaluate('(() => {const t=document.querySelector("[role=tab][aria-selected=true]");const a=t?.closest(".tab-item-container")?.querySelector(".tab-item-actions button");if(!a)return null;a.focus();return {label:a.getAttribute("aria-label"),focusedBefore:document.activeElement===a};})()');
  if (closeState?.focusedBefore) {
    await clickSelector(".tab-item-container .tab-item-actions button");
    await waitFor(tabCount + "===3", "Active tab close did not remove the tab");
    await delay(250);
    const focusState = await evaluate('(() => {const t=document.querySelector("[role=tab][aria-selected=true]");return {selectedId:t?.id,focusedId:document.activeElement?.id,selectedText:t?.innerText.trim(),activeRole:document.activeElement?.getAttribute("role"),restored:!!t&&document.activeElement===t};})()');
    check("Closing active tab restores DOM focus to newly selected tab", focusState.restored, { closeState, focusState });
  } else check("Selected tab close action receives focus before close", false, closeState);
  const nativeMedia = await evaluate('({ forcedColors: matchMedia("(forced-colors: active)").matches, prefersContrastMore: matchMedia("(prefers-contrast: more)").matches, scheme: getComputedStyle(document.documentElement).colorScheme })');
  check("Native Windows High Contrast is active in headed Edge without DevTools emulation", nativeMedia.forcedColors, { requestedScheme: nativeScheme, ...nativeMedia });

  const tabFocusPrep = await evaluate("(() => { const tab=document.querySelector('[role=tab][aria-selected=true]'); if (!tab) return {ok:false,reason:'selected MDI tab not found'}; tab.focus(); return {ok:document.activeElement===tab}; })()");
  if (tabFocusPrep.ok) await press("Tab");
  const closeFocus = await evaluate("(() => { const selected=document.querySelector('[role=tab][aria-selected=true]'); const wrapper=selected?.closest('.tab-item-container'); const e=wrapper?.querySelector('.tab-item-actions button'); if(!e) return {selectedId:selected?.id,selectedText:selected?.innerText,selectedTabIndex:selected?.tabIndex,wrapperFound:!!wrapper,actionCount:wrapper?.querySelectorAll('.tab-item-actions button').length??0}; const s=getComputedStyle(e); return {selectedId:selected?.id,selectedText:selected?.innerText,selectedTabIndex:selected?.tabIndex,wrapperFound:!!wrapper,closeHtml:e.outerHTML,closeTabIndex:e.tabIndex,closeFocused:document.activeElement===e,activeHtml:document.activeElement?.outerHTML?.slice(0,300),disabled:e.disabled,display:s.display,visibility:s.visibility,opacity:s.opacity,focusVisible:e.matches(':focus-visible'),outlineStyle:s.outlineStyle,outlineWidth:s.outlineWidth,outlineColor:s.outlineColor,label:e.getAttribute('aria-label'),forcedColors:matchMedia('(forced-colors: active)').matches}; })()");
  const closeFocusVisible = Boolean(closeFocus?.closeFocused && closeFocus.focusVisible && closeFocus.outlineStyle!=="none" && parseFloat(closeFocus.outlineWidth)>=2 && !["transparent","rgba(0, 0, 0, 0)"].includes(closeFocus.outlineColor));
  check("MDI close action keeps a visible keyboard focus ring in native High Contrast", closeFocusVisible, { tabFocusPrep, closeFocus });

  await press("Shift+Tab");
  const tabFocus = await evaluate("(() => { const e=document.querySelector('[role=tab][aria-selected=true]'); if(!e) return null; const s=getComputedStyle(e); return {focused:document.activeElement===e,focusVisible:e.matches(':focus-visible'),outlineStyle:s.outlineStyle,outlineWidth:s.outlineWidth,outlineColor:s.outlineColor,color:s.color,backgroundColor:s.backgroundColor,forcedColors:matchMedia('(forced-colors: active)').matches}; })()");
  const tabFocusVisible = Boolean(tabFocus?.focused && tabFocus.focusVisible && tabFocus.outlineStyle!=="none" && parseFloat(tabFocus.outlineWidth)>=2 && !["transparent","rgba(0, 0, 0, 0)"].includes(tabFocus.outlineColor));
  check("Selected MDI tab keeps a visible keyboard focus ring in native High Contrast", tabFocusVisible, { tabFocus });
  await screenshot("chrome-production-mdi-after-close");

  // Bounded lifecycle soak: warm up 3 cycles, then time 30 real Blazor open/close cycles.
  await evaluate('window.gc?.()');
  const soakBaseline = await evaluate('({ tabs: document.querySelectorAll("[role=tab]").length, nodes: document.getElementsByTagName("*").length, heap: performance.memory?.usedJSHeapSize ?? null })');
  const soakDurations = [];
  for (let i = 0; i < 33; i++) {
    const started = Date.now();
    await clickButton("New Document 1");
    await waitFor(tabCount + "===4", "Soak open did not create a fourth tab");
    const closePoint = await evaluate(`(() => { const t=document.querySelector("[role=tab][aria-selected=true]"); const b=t?.closest(".tab-item-container")?.querySelector(".tab-item-actions button"); if(!b||b.disabled)return null; b.scrollIntoView({block:"center",inline:"center"}); const r=b.getBoundingClientRect(); return {x:r.x+r.width/2,y:r.y+r.height/2}; })()`);
    if (!closePoint) throw new Error("Selected MDI close action was not visible/enabled during soak");
    await clickAt(closePoint);
    await waitFor(tabCount + "===3", "Soak close did not return to three tabs");
    if (i >= 3) soakDurations.push(Date.now() - started);
  }
  await evaluate('window.gc?.()');
  await delay(500);
  const soakAfter = await evaluate('({ tabs: document.querySelectorAll("[role=tab]").length, nodes: document.getElementsByTagName("*").length, heap: performance.memory?.usedJSHeapSize ?? null })');
  const sortedSoak = [...soakDurations].sort((a, b) => a - b);
  const soakP95 = sortedSoak[Math.ceil(sortedSoak.length * 0.95) - 1];
  check("30-cycle production open/close soak returns to stable tab and DOM counts", soakAfter.tabs === soakBaseline.tabs && soakAfter.nodes <= soakBaseline.nodes + 30, {
    cycles: soakDurations.length, warmupCycles: 3, baseline: soakBaseline, after: soakAfter,
    durationMs: { min: Math.min(...soakDurations), median: sortedSoak[Math.floor(sortedSoak.length / 2)], p95: soakP95, max: Math.max(...soakDurations) }
  });
  const errors = runtimeErrors.filter(error =>
    !(typeof error === "object" && String(error.url || "").includes("dotnet-browser-tools/hot-reload-settings.json"))
  );
  check("No uncaught JS, console, or HTTP errors", errors.length === 0, errors);
  const report = {
    issue: 492, sourceCommit: execFileSync("git", ["rev-parse", "HEAD"], { cwd: root, encoding: "utf8" }).trim(),
    browser: "Microsoft Edge headed via DevTools Protocol (native Windows High Contrast; no DevTools forced-colors emulation)",
    mode: "Release-published ASP.NET Core InteractiveServer; ASPNETCORE_ENVIRONMENT=Production; native Windows High Contrast " + nativeScheme,
    route, viewports: ["1440x1000", "320x900"], nativeWindowsHighContrast: nativeMedia, checks, runtimeErrors: errors,
    passed: checks.filter(item => item.pass).length,
    failed: checks.filter(item => !item.pass).length,
    capturedAt: new Date().toISOString()
  };
  await writeFile(join(evidenceDir, reportFile), JSON.stringify(report, null, 2));
  console.log(JSON.stringify({ passed: report.passed, failed: report.failed, checks }, null, 2));
  if (report.failed) process.exitCode = 1;
} catch (error) {
  const report = {
    issue: 492,
    sourceCommit: execFileSync("git", ["rev-parse", "HEAD"], { cwd: root, encoding: "utf8" }).trim(),
    browser: "Microsoft Edge headed via DevTools Protocol (native Windows High Contrast; no DevTools forced-colors emulation)",
    mode: "Release-published ASP.NET Core InteractiveServer; ASPNETCORE_ENVIRONMENT=Production; native Windows High Contrast " + nativeScheme,
    route, nativeScheme, checks, runtimeErrors,
    failure: error?.stack || String(error),
    passed: checks.filter(item => item.pass).length,
    failed: checks.filter(item => !item.pass).length,
    capturedAt: new Date().toISOString()
  };
  await writeFile(join(evidenceDir, reportFile), JSON.stringify(report, null, 2));
  console.error(JSON.stringify({ passed: report.passed, failed: report.failed, failure: report.failure }, null, 2));
  process.exitCode = 1;
} finally {
  try { socket?.close(); } catch {}
  for (const child of children.reverse()) if (child.exitCode === null) child.kill("SIGTERM");
  for (const dir of tempDirs) await rm(dir, { recursive: true, force: true }).catch(() => {});
}
