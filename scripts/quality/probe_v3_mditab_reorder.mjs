#!/usr/bin/env node
// Issue #540: production-published InteractiveServer MDI acceptance probe.
// Chrome DevTools Protocol only; no extra browser automation dependency.
import { execFileSync, spawn } from "node:child_process";
import { createServer } from "node:net";
import { mkdtemp, mkdir, readFile, writeFile, rm } from "node:fs/promises";
import { existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { setTimeout as delay } from "node:timers/promises";

const root = fileURLToPath(new URL("../../", import.meta.url));
const chromePath = process.env.CHROME_PATH || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const project = "src/Bluent.UI.Demo.SSR/Bluent.UI.Demo.SSR.csproj";
const route = process.env.MDI_ROUTE || "/compatibility/mdi-server";
const runtimeMode = process.env.MDI_MODE || "Release-published ASP.NET Core InteractiveServer; ASPNETCORE_ENVIRONMENT=Production";
const browserLabel = process.env.MDI_BROWSER_LABEL || "Chrome headless via DevTools Protocol";
const readySelector = process.env.MDI_READY_SELECTOR || "#mdi-server-ready";
const reportFilename = process.env.MDI_REPORT_FILENAME || "chrome-production-interactive-server-reorder-report.json";
const artifactPrefix = process.env.MDI_ARTIFACT_PREFIX || "chrome-production-server";
const evidenceDir = join(root, "docs/v3/quality/evidence/issue-540");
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
  if (result.exceptionDetails) throw new Error(result.exceptionDetails.text || "Runtime evaluation failed");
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
    + "e.scrollIntoView({block:'center',inline:'center'});const r=e.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2,h=document.elementFromPoint(x,y);"
    + "return {x,y,html:e.outerHTML.slice(0,300),hitTag:h?.tagName,hitText:h?.innerText?.trim(),hitHtml:h?.outerHTML?.slice(0,250),isTarget:h===e||e.contains(h)};})()";
  const point = await evaluate(expression);
  if (!point) throw new Error("Visible/enabled element not found: " + selector);
  await clickAt(point);
  return point;
}
async function waitFor(expression, message, timeout = 15000) {
  return await poll(() => evaluate(expression), timeout, message);
}
async function press(key) {
  const keys = { Escape: ["Escape", 27], Enter: ["Enter", 13], Tab: ["Tab", 9] };
  const pair = keys[key];
  await send("Input.dispatchKeyEvent", { type: "keyDown", key, code: pair[0], windowsVirtualKeyCode: pair[1], nativeVirtualKeyCode: pair[1] });
  await send("Input.dispatchKeyEvent", { type: "keyUp", key, code: pair[0], windowsVirtualKeyCode: pair[1], nativeVirtualKeyCode: pair[1] });
  await delay(250);
}
async function screenshot(name) {
  const image = await send("Page.captureScreenshot", { format: "png", fromSurface: true, captureBeyondViewport: true });
  await writeFile(join(evidenceDir, artifactPrefix + "-" + name + ".png"), Buffer.from(image.data, "base64"));
}
const tabCount = 'document.querySelectorAll("[role=tab]").length';
const selected = '(() => {const t=document.querySelector("[role=tab][aria-selected=true]");const p=t?.getAttribute("aria-controls")?document.getElementById(t.getAttribute("aria-controls")):null;return {id:t?.id,text:t?.innerText.trim(),panel:p?.innerText??null};})()';

try {
  await mkdir(evidenceDir, { recursive: true });
  if (Number(process.versions.node.split(".")[0]) < 22) throw new Error("Node 22+ is required for global WebSocket support.");
  if (!existsSync(chromePath)) throw new Error("Chrome executable not found: " + chromePath);

  const publishDir = await mkdtemp(join(tmpdir(), "bluent-mdi540-publish-"));
  const profileDir = await mkdtemp(join(tmpdir(), "bluent-mdi540-chrome-"));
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
    "--headless=new", "--no-sandbox", "--disable-gpu", "--js-flags=--expose-gc", "--disable-extensions",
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
  const readyExpression = 'document.querySelector(' + JSON.stringify(readySelector) + ')';
  await waitFor('document.readyState==="complete" && document.body.innerText.includes("Multi-document workspace") && !!(' + readyExpression + ')',
    "Production MDI route did not render", 120000);
  await waitFor(readyExpression + '?.dataset.ready === "true"',
    "MDI interactive readiness marker did not activate", 90000);
  await delay(1000);

  check("Production-published MDI runtime renders acceptance route and interactive readiness marker", true, { route, runtimeMode, environment: "Production" });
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

  // Issue #540: accessible reorder, controlled order and selected-document identity.
  const orderExpression = '(() => [...document.querySelectorAll(".mdi-document-tabs [role=tab]")].map(tab => tab.getAttribute("data-mdi-tab-id")))()';
  const originalOrder = await evaluate(orderExpression);
  const originalSelectedId = await evaluate('document.querySelector(".mdi-document-tabs [role=tab][aria-selected=true]")?.id');
  check("Reorder is opt-in and enabled in the MDI demo", await evaluate('document.querySelector(".bui-mdi-tab-list .mdi-tab-order-actions") !== null'), originalOrder);

  await clickButton("Reordering: Enabled");
  await waitFor('document.querySelector(".bui-mdi-tab-list .mdi-tab-order-actions") === null', "Reorder-off did not remove move controls");
  check("Reorderable=false removes move actions", await evaluate('document.querySelector(".bui-mdi-tab-list .mdi-tab-order-actions") === null'));
  await clickButton("Reordering: Disabled");
  await waitFor('document.querySelectorAll(".bui-mdi-tab-list .mdi-tab-order-actions button").length === 2', "Reorder-on did not restore move controls");

  const firstTabPoint = await evaluate('(() => { const t=document.querySelectorAll(".mdi-document-tabs [role=tab]")[0]; if(!t)return null; const r=t.getBoundingClientRect(); return {x:r.x+r.width/2,y:r.y+r.height/2,id:t.getAttribute("data-mdi-tab-id"),domId:t.id}; })()');
  if (!firstTabPoint) throw new Error("First document tab was not found for reorder probe");
  await clickAt(firstTabPoint);
  await waitFor('document.querySelector(".mdi-document-tabs [role=tab][aria-selected=true]")?.getAttribute("data-mdi-tab-id") === ' + JSON.stringify(firstTabPoint.id), "First tab did not become selected");
  const boundaryDisabled = await evaluate('document.querySelector(".mdi-tab-order-actions button:first-child")?.disabled === true');
  check("Move earlier is disabled at the first-tab boundary", boundaryDisabled);

  const selectedBeforeMove = await evaluate('document.querySelector(".mdi-document-tabs [role=tab][aria-selected=true]")?.id');
  const moveLaterButtonState = await evaluate('(() => {const b=document.querySelector(".mdi-tab-order-actions button:nth-child(2)");return b?{disabled:b.disabled,label:b.getAttribute("aria-label"),text:b.innerText}:null;})()');
  await clickSelector(".mdi-tab-order-actions button:nth-child(2)");
  await delay(900);
  const afterMove = await evaluate(orderExpression);
  const selectedAfterMove = await evaluate('document.querySelector(".mdi-document-tabs [role=tab][aria-selected=true]")?.id');
  check("Move later updates TabId order", afterMove[1] === firstTabPoint.id, {expected:firstTabPoint.id,afterMove,moveLaterButtonState});
  const announcement = await evaluate('document.querySelector(".bui-mdi-tab-list [role=status][aria-live=polite]")?.innerText.trim()');
  check("Move later reorders by TabId and preserves selection", afterMove[1] === firstTabPoint.id && selectedAfterMove === selectedBeforeMove, { originalOrder, afterMove, selectedBeforeMove, selectedAfterMove });
  check("Committed move is announced in the polite status region", !!announcement && /2/.test(announcement), announcement);

  await clickButton("Theme: light");
  await delay(400);
  const afterParentRender = await evaluate(orderExpression);
  check("Controlled TabOrder survives an unrelated parent rerender", afterParentRender[1] === firstTabPoint.id, afterParentRender);

  await clickSelector(".mdi-tab-order-actions button:first-child");
  await waitFor('(() => { const ids=' + orderExpression + '; return ids[0] === ' + JSON.stringify(firstTabPoint.id) + '; })()', "Move earlier did not restore the first tab");
  check("Move earlier returns the selected document to its original position", (await evaluate(orderExpression))[0] === firstTabPoint.id);

  const reorderActionSemantics = await evaluate('(() => { const g=document.querySelector(".mdi-tab-order-actions"); const buttons=[...(g?.querySelectorAll("button")??[])]; return {groupRole:g?.getAttribute("role"),outsideTabList:!!g && !g.closest("[role=tablist]"),buttonCount:buttons.length,named:buttons.every(b=>!!b.getAttribute("aria-label")),nativeButtons:buttons.every(b=>b.tagName==="BUTTON"),boundaryState:buttons.map(b=>b.disabled)}; })()');
  check("Move earlier/later are named native buttons outside the semantic tablist", reorderActionSemantics?.groupRole === "group" && reorderActionSemantics.outsideTabList && reorderActionSemantics.buttonCount === 2 && reorderActionSemantics.named && reorderActionSemantics.nativeButtons, reorderActionSemantics);

  await clickButton("Reset tab order");
  await waitFor('(' + orderExpression + ').join("|") === ' + JSON.stringify(originalOrder.join("|")), "Reset tab order did not restore opening sequence");
  check("Reset tab order restores opening order", (await evaluate(orderExpression)).join("|") === originalOrder.join("|"));
  const originalSelectedPoint = await evaluate('(() => { const e=document.getElementById(' + JSON.stringify(originalSelectedId) + '); if(!e)return null; const r=e.getBoundingClientRect(); return {x:r.x+r.width/2,y:r.y+r.height/2}; })()');
  const parameterizedTabPoint = await evaluate('(() => { const t=[...document.querySelectorAll(".mdi-document-tabs [role=tab]")].find(e=>e.getAttribute("data-mdi-tab-id")==="parameterized-doc"); if(!t)return null; const r=t.getBoundingClientRect(); return {x:r.x+r.width/2,y:r.y+r.height/2}; })()');
  if (!parameterizedTabPoint) throw new Error("Parameterized document tab was not found after reorder reset");
  await clickAt(parameterizedTabPoint);
  await waitFor('document.querySelector(".mdi-document-tabs [role=tab][aria-selected=true]")?.getAttribute("data-mdi-tab-id") === "parameterized-doc"', "Parameterized document could not be selected after reorder");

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
  await screenshot("mdi-reorder-desktop");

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

  // The probe starts wide, then emulates 320px. The demo layout evaluates its
  // narrow breakpoint only at first render, so isolate its shell sidebar for this
  // MDI-only overflow test while keeping the component viewport at 320px.
  const sidebarState = await evaluate('(() => { const nav=document.querySelector(".demo-nav"); const side=document.querySelector(".page > .content > .sidebar"); return {found:!!side,expanded:nav?.classList.contains("expanded"),width:side?.getBoundingClientRect().width}; })()');
  const sidebarIsolation = await evaluate('(() => { const side=document.querySelector(".page > .content > .sidebar") || document.querySelector(".demo-nav"); if(!side)return {found:false}; side.style.setProperty("display","none","important"); return {found:true,display:getComputedStyle(side).display}; })()');
  const sidebarAfterCollapse = await evaluate('(() => { const nav=document.querySelector(".demo-nav"); const side=document.querySelector(".page > .content > .sidebar"); return {expanded:nav?.classList.contains("expanded"),compact:nav?.classList.contains("compact"),width:nav?.getBoundingClientRect().width,sidebarDisplay:side ? getComputedStyle(side).display : null}; })()');
  check("Demo sidebar is isolated from the 320px MDI overflow probe", !sidebarState.found || sidebarIsolation.display === "none", {sidebarState,sidebarIsolation,sidebarAfterCollapse});
  await delay(250);

  if (triggerVisible) {
    const orderBeforeMoreSelection = await evaluate(orderExpression);
    await evaluate('(() => { const e=document.querySelector(".bui-tab-list.mdi-document-tabs .bui-overflow .overflow-button"); e?.focus(); return !!e; })()');
    await press("Enter");
    await waitFor('!![...document.querySelectorAll("[role=menu]")].find(e => e.getClientRects().length > 0)?.querySelector("[role=menuitem]")', "More menu did not reopen for reorder test");
    const firstMoreItemPoint = await evaluate('(() => { const m=[...document.querySelectorAll("[role=menu]")].find(e=>e.getClientRects().length>0); const e=[...(m?.querySelectorAll("[role=menuitem]")??[])].find(item=>{const r=item.getBoundingClientRect();return r.width>0&&r.height>0&&getComputedStyle(item).visibility!=="hidden";}); if(!e)return null; const r=e.getBoundingClientRect(); return {x:r.x+r.width/2,y:r.y+r.height/2,text:e.innerText.trim()}; })()');
    if (!firstMoreItemPoint) throw new Error("No overflowed item available for More-menu reorder test");
    await clickAt(firstMoreItemPoint);
    await waitFor('document.querySelector(".bui-tab-list.mdi-document-tabs .bui-overflow .overflow-button")?.getAttribute("aria-expanded") !== "true"', "Selecting More item did not close menu");
    const selectedFromMore = await evaluate('document.querySelector(".mdi-document-tabs [role=tab][aria-selected=true]")?.getAttribute("data-mdi-tab-id")');
    const selectedIndexFromMore = await evaluate('(() => [...document.querySelectorAll(".mdi-document-tabs [role=tab]")].findIndex(e=>e.getAttribute("aria-selected")==="true"))()');
    const moreMoveActions = await evaluate('[...document.querySelectorAll(".mdi-tab-order-actions button")].map(button=>({text:button.innerText,disabled:button.disabled,label:button.getAttribute("aria-label")}))');
    check("More menu selection resolves the stable source tab", !!selectedFromMore && selectedIndexFromMore > 0, { selectedFromMore, selectedIndexFromMore, firstMoreItemPoint, moreMoveActions });
    const moveEarlier = selectedIndexFromMore > 0;
    const moveActionSelector = moveEarlier ? ".mdi-tab-order-actions button:first-child" : ".mdi-tab-order-actions button:nth-child(2)";
    const moreMoveClickPoint = await clickSelector(moveActionSelector);
    let moreMoveActivation = "pointer";
    let moveActionFocused = false;
    if (!moreMoveClickPoint?.isTarget) {
      moveActionFocused = await evaluate('(() => { const e=document.querySelector(' + JSON.stringify(moveActionSelector) + '); e?.focus(); return !!e && document.activeElement===e; })()');
      moreMoveActivation = "keyboard-enter";
      if (!moveActionFocused) throw new Error("Move action could not receive keyboard focus after More selection");
      await press("Enter");
      await delay(700);
    }
    const moveActionHit = { hitTag: moreMoveClickPoint?.hitTag, hitText: moreMoveClickPoint?.hitText, isTarget: moreMoveClickPoint?.isTarget, activation: moreMoveActivation, focused: moveActionFocused };
    const orderAfterMoreMove = await evaluate(orderExpression);
    const selectedAfterMoreMove = await evaluate('document.querySelector(".mdi-document-tabs [role=tab][aria-selected=true]")?.getAttribute("data-mdi-tab-id")');
    const actionsAfterMoreMove = await evaluate('[...document.querySelectorAll(".mdi-tab-order-actions button")].map(button=>({text:button.innerText,disabled:button.disabled,label:button.getAttribute("aria-label")}))');
    const statusAfterMoreMove = await evaluate('document.querySelector(".bui-mdi-tab-list [role=status]")?.innerText.trim()');
    check("A document selected from More remains reorderable", !!selectedFromMore && selectedAfterMoreMove === selectedFromMore && orderBeforeMoreSelection.join("|") !== orderAfterMoreMove.join("|"), { orderBeforeMoreSelection, orderAfterMoreMove, selectedFromMore, selectedAfterMoreMove, selectedIndexFromMore, moreMoveActions, actionsAfterMoreMove, statusAfterMoreMove, moveActionHit, moreMoveClickPoint });
    await clickButton("Reset tab order");
    await waitFor('(' + orderExpression + ').join("|") === ' + JSON.stringify(originalOrder.join("|")), "More-menu reorder reset did not restore order");
    const restoreSelectedPoint = await evaluate('(() => { const e=document.getElementById(' + JSON.stringify(originalSelectedId) + '); if(!e)return null; const r=e.getBoundingClientRect(); return {x:r.x+r.width/2,y:r.y+r.height/2}; })()');
    if (restoreSelectedPoint) await clickAt(restoreSelectedPoint);
  }
  await screenshot("mdi-reorder-mobile-320");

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
  await screenshot("mdi-reorder-after-close");

  // Bounded lifecycle soak: warm up 3 cycles, then time 9 real Blazor open/close cycles.
  await evaluate('window.gc?.()');
  const soakBaseline = await evaluate('({ tabs: document.querySelectorAll("[role=tab]").length, nodes: document.getElementsByTagName("*").length, heap: performance.memory?.usedJSHeapSize ?? null })');
  const soakDurations = [];
  for (let i = 0; i < 12; i++) {
    const started = Date.now();
    await clickButton("New Document 1");
    await waitFor(tabCount + "===4", `Soak open did not create a fourth tab (cycle ${i + 1})`);
    const closeResult = await evaluate(`(() => { const t=document.querySelector("[role=tab][aria-selected=true]"); const b=t?.closest(".tab-item-container")?.querySelector(".tab-item-actions button"); if(!b||b.disabled)return {found:false,selected:t?.innerText.trim(),container:t?.closest(".tab-item-container")?.outerHTML.slice(0,500)}; const result={found:true,selected:t.getAttribute("data-mdi-tab-id"),label:b.getAttribute("aria-label"),disabled:b.disabled}; b.click(); return result; })()`);
    if (!closeResult?.found) throw new Error(`Selected MDI close action was not visible/enabled during soak cycle ${i + 1}: ${JSON.stringify(closeResult)}`);
    await waitFor(tabCount + "===3", `Soak close did not return to three tabs (cycle ${i + 1}; selected ${closeResult.selected})`);
    if (i >= 3) soakDurations.push(Date.now() - started);
  }
  await evaluate('window.gc?.()');
  await delay(500);
  const soakAfter = await evaluate('({ tabs: document.querySelectorAll("[role=tab]").length, nodes: document.getElementsByTagName("*").length, heap: performance.memory?.usedJSHeapSize ?? null })');
  const sortedSoak = [...soakDurations].sort((a, b) => a - b);
  const soakP95 = sortedSoak[Math.ceil(sortedSoak.length * 0.95) - 1];
  check("12-cycle production open/close soak returns to stable tab and DOM counts", soakAfter.tabs === soakBaseline.tabs && soakAfter.nodes <= soakBaseline.nodes + 30, {
    cycles: 12, measuredCycles: soakDurations.length, warmupCycles: 3, baseline: soakBaseline, after: soakAfter,
    durationMs: { min: Math.min(...soakDurations), median: sortedSoak[Math.floor(sortedSoak.length / 2)], p95: soakP95, max: Math.max(...soakDurations) }
  });
  const errors = runtimeErrors.filter(error =>
    !(typeof error === "object" && String(error.url || "").includes("dotnet-browser-tools/hot-reload-settings.json"))
  );
  check("No uncaught JS, console, or HTTP errors", errors.length === 0, errors);
  const report = {
    issue: 540, sourceCommit: execFileSync("git", ["rev-parse", "HEAD"], { cwd: root, encoding: "utf8" }).trim(),
    browser: browserLabel,
    mode: runtimeMode,
    route, viewports: ["1440x1000", "320x900"], checks, runtimeErrors: errors,
    passed: checks.filter(item => item.pass).length,
    failed: checks.filter(item => !item.pass).length,
    capturedAt: new Date().toISOString()
  };
  await writeFile(join(evidenceDir, reportFilename), JSON.stringify(report, null, 2));
  console.log(JSON.stringify({ passed: report.passed, failed: report.failed, checks }, null, 2));
  if (report.failed) process.exitCode = 1;
} catch (error) {
  const report = {
    issue: 540,
    sourceCommit: execFileSync("git", ["rev-parse", "HEAD"], { cwd: root, encoding: "utf8" }).trim(),
    browser: browserLabel,
    mode: runtimeMode,
    route, checks, runtimeErrors,
    failure: error?.stack || String(error),
    passed: checks.filter(item => item.pass).length,
    failed: checks.filter(item => !item.pass).length,
    capturedAt: new Date().toISOString()
  };
  await writeFile(join(evidenceDir, reportFilename), JSON.stringify(report, null, 2));
  console.error(JSON.stringify({ passed: report.passed, failed: report.failed, failure: report.failure }, null, 2));
  process.exitCode = 1;
} finally {
  try { socket?.close(); } catch {}
  for (const child of children.reverse()) if (child.exitCode === null) child.kill("SIGTERM");
  for (const dir of tempDirs) await rm(dir, { recursive: true, force: true }).catch(() => {});
}
