import { spawn, execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync, mkdirSync, rmSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { setTimeout as sleep } from "node:timers/promises";

const root = resolve(fileURLToPath(new URL("../../", import.meta.url)));
const base = (process.argv[2] || "http://127.0.0.1:5080").replace(/\/$/, "");
const browser = process.env.BLUENT_CARD_BROWSER || "Chrome";
const mode = process.env.BLUENT_CARD_RENDER_MODE || "WebAssembly";
const route = process.env.BLUENT_CARD_ROUTE || "/components/card-contents";
const exe = process.env.CHROME_PATH;
const out = resolve(process.env.BLUENT_CARD_EVIDENCE_DIR || join(root, "docs/v3/quality/evidence/issue-513/local"));
if (!exe || !existsSync(exe)) throw Error("CHROME_PATH must identify Chrome or Edge");
mkdirSync(out, { recursive: true });

const profile = mkdtempSync(join(tmpdir(), "bluent-cardcontent-513-"));
let browserProcess, ws, sequence = 0;
const pending = new Map(), checks = [], runtime = [], network = [];
const pause = ms => sleep(ms);
function check(name, passed, details) { checks.push({ name, passed: !!passed, details }); }
async function until(fn, label, max = 160) {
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
async function click(selector) {
  const point = await evaluate("(() => { const e=document.querySelector(" + JSON.stringify(selector) + "); if(!e)return null; e.scrollIntoView({block:'center'}); const r=e.getBoundingClientRect(); return {x:r.left+r.width/2,y:r.top+r.height/2,disabled:!!e.disabled}; })()");
  if (!point || point.disabled) throw Error("Missing or disabled click target " + selector);
  await cdp("Input.dispatchMouseEvent", { type: "mouseMoved", x: point.x, y: point.y });
  await cdp("Input.dispatchMouseEvent", { type: "mousePressed", x: point.x, y: point.y, button: "left", clickCount: 1 });
  await cdp("Input.dispatchMouseEvent", { type: "mouseReleased", x: point.x, y: point.y, button: "left", clickCount: 1 });
  await pause(350);
}
async function press(key, code, vk) {
  const shared = { key, code, windowsVirtualKeyCode: vk, nativeVirtualKeyCode: vk };
  const text = key === "Enter" ? "\r" : key === " " ? " " : undefined;
  await cdp("Input.dispatchKeyEvent", { type: "keyDown", ...shared, ...(text ? { text, unmodifiedText: text } : {}) });
  await cdp("Input.dispatchKeyEvent", { type: "keyUp", ...shared });
  await pause(250);
}
async function screenshot(name) {
  const shot = await cdp("Page.captureScreenshot", { format: "png", fromSurface: true, captureBeyondViewport: false });
  writeFileSync(join(out, name + ".png"), Buffer.from(shot.data, "base64"));
}
try {
  browserProcess = spawn(exe, [
    "--headless=new", "--no-sandbox", "--disable-gpu", "--disable-extensions",
    "--no-first-run", "--no-default-browser-check", "--remote-debugging-port=0",
    "--remote-allow-origins=*", "--user-data-dir=" + profile, "about:blank"
  ], { windowsHide: true, stdio: "ignore" });
  const port = Number(await until(() => readFileSync(join(profile, "DevToolsActivePort"), "utf8").trim().split(/\r?\n/)[0], "DevToolsActivePort", 120));
  const targets = await (await fetch("http://127.0.0.1:" + port + "/json/list")).json();
  const page = targets.find(item => item.type === "page");
  if (!page) throw Error("Browser page target missing");
  ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => {
    ws.addEventListener("open", resolve, { once: true });
    ws.addEventListener("error", reject, { once: true });
  });
  ws.addEventListener("message", event => {
    const message = JSON.parse(String(event.data));
    if (message.id && pending.has(message.id)) {
      const waiter = pending.get(message.id); pending.delete(message.id);
      message.error ? waiter.reject(Error(JSON.stringify(message.error))) : waiter.resolve(message.result || {});
    }
  });
  ws.addEventListener("message", event => {
    const message = JSON.parse(String(event.data));
    if (message.method === "Runtime.exceptionThrown") runtime.push({ kind: "exception", message: message.params.exceptionDetails?.text });
    if (message.method === "Log.entryAdded" && message.params.entry?.level === "error") {
      const url = message.params.entry.url || "";
      if (!(mode === "WebAssembly" && url.includes("/_framework/dotnet-browser-tools/hot-reload-settings.json")))
        runtime.push({ kind: "console-error", message: message.params.entry.text, url });
    }
    if (message.method === "Network.responseReceived" && message.params.response.status >= 400 &&
        !message.params.response.url.endsWith("/favicon.ico") &&
        !(mode === "WebAssembly" && message.params.response.url.includes("/_framework/dotnet-browser-tools/hot-reload-settings.json")))
      network.push({ url: message.params.response.url, status: message.params.response.status });
  });
  for (const domain of ["Page", "Runtime", "Accessibility", "Log", "Network"]) await cdp(domain + ".enable");
  await cdp("Emulation.setDeviceMetricsOverride", { width: 1440, height: 1000, deviceScaleFactor: 1, mobile: false });
  await cdp("Page.navigate", { url: base + route });
  await until(() => evaluate("document.readyState === 'complete' && document.querySelector('h1')?.textContent.trim() === 'CardContent' && !!document.querySelector('[data-card-content=\"rich\"]')"), "CardContent showcase");
  if (mode === "InteractiveServer")
    await until(() => evaluate("document.querySelector('#card-content-server-ready')?.dataset.ready === 'true'"), "InteractiveServer circuit");
  await pause(700);

  const structure = await evaluate("(() => { const body=document.querySelector('[data-card-content=\"rich\"]'), card=body?.closest('.bui-card'), button=body?.querySelector('[data-card-content-action=\"open\"]'), link=body?.querySelector('a[href=\"#card-content-composition\"]'), empty=document.querySelector('[data-card-content=\"empty\"]'); return {cardRole:card?.getAttribute('role'),cardName:card?.getAttribute('aria-label'),bodyTag:body?.tagName,bodyClass:body?.className,bodyRole:body?.getAttribute('role'),bodyTabIndex:body?.getAttribute('tabindex'),buttonTag:button?.tagName,buttonText:button?.innerText.trim(),linkTag:link?.tagName,emptyExists:!!empty,emptyText:empty?.textContent.trim()}; })()");
  check("Static Card owns the group semantics; CardContent is a plain wrapper", structure.cardRole === "group" && structure.cardName === "Service request summary" && structure.bodyTag === "DIV" && structure.bodyClass.includes("card-content") && structure.bodyRole === null && structure.bodyTabIndex === null, structure);
  check("Rich body keeps its independent native Button and Link", structure.buttonTag === "BUTTON" && structure.buttonText === "Open request" && structure.linkTag === "A", structure);
  check("Empty ChildContent remains an empty wrapper without placeholder content", structure.emptyExists && structure.emptyText === "", structure);
  const parentModes = await evaluate("(() => { const selectable=document.querySelector('[data-card-content=\"selectable\"]'), selectableRoot=selectable?.closest('.bui-card'), linked=document.querySelector('[data-card-content=\"link-parent\"]'), linkedRoot=linked?.closest('.bui-card'), disabled=document.querySelector('[data-card-content=\"disabled\"]'), disabledRoot=disabled?.closest('.bui-card'), disabledLink=document.querySelector('[data-card-content=\"disabled-link\"]'), disabledLinkRoot=disabledLink?.closest('.bui-card'); return {selectable:{tag:selectableRoot?.tagName,role:selectableRoot?.getAttribute('role'),interaction:selectableRoot?.getAttribute('data-bui-card-interaction'),checked:selectableRoot?.getAttribute('aria-checked'),tabIndex:selectableRoot?.getAttribute('tabindex'),bodyRole:selectable?.getAttribute('role'),bodyTabIndex:selectable?.getAttribute('tabindex')},link:{tag:linkedRoot?.tagName,href:linkedRoot?.getAttribute('href'),bodyTag:linked?.tagName,bodyRole:linked?.getAttribute('role'),bodyTabIndex:linked?.getAttribute('tabindex')},disabled:{tag:disabledRoot?.tagName,role:disabledRoot?.getAttribute('role'),disabled:disabledRoot?.getAttribute('aria-disabled'),tabIndex:disabledRoot?.getAttribute('tabindex'),bodyRole:disabled?.getAttribute('role'),bodyDisabled:disabled?.getAttribute('aria-disabled'),bodyTabIndex:disabled?.getAttribute('tabindex')},disabledLink:{tag:disabledLinkRoot?.tagName,role:disabledLinkRoot?.getAttribute('role'),href:disabledLinkRoot?.getAttribute('href'),disabled:disabledLinkRoot?.getAttribute('aria-disabled'),tabIndex:disabledLinkRoot?.getAttribute('tabindex'),bodyRole:disabledLink?.getAttribute('role'),bodyDisabled:disabledLink?.getAttribute('aria-disabled'),bodyTabIndex:disabledLink?.getAttribute('tabindex')}}; })()");
  check("Selectable parent owns checkbox semantics; CardContent stays presentational", parentModes.selectable.tag === "DIV" && parentModes.selectable.role === "checkbox" && parentModes.selectable.interaction === "checkbox" && parentModes.selectable.checked === "false" && parentModes.selectable.tabIndex === "0" && parentModes.selectable.bodyRole === null && parentModes.selectable.bodyTabIndex === null, parentModes.selectable);
  check("Link parent owns a native anchor and CardContent has no nested navigation semantics", parentModes.link.tag === "A" && parentModes.link.href === "/components/cards" && parentModes.link.bodyTag === "DIV" && parentModes.link.bodyRole === null && parentModes.link.bodyTabIndex === null, parentModes.link);
  check("Disabled action state and focus exclusion belong to the Card root", parentModes.disabled.tag === "DIV" && parentModes.disabled.role === "button" && parentModes.disabled.disabled === "true" && parentModes.disabled.tabIndex === "-1" && parentModes.disabled.bodyRole === null && parentModes.disabled.bodyDisabled === null && parentModes.disabled.bodyTabIndex === null, parentModes.disabled);
  check("Disabled link retains link identity without href or slot-owned state", parentModes.disabledLink.tag === "DIV" && parentModes.disabledLink.role === "link" && parentModes.disabledLink.href === null && parentModes.disabledLink.disabled === "true" && parentModes.disabledLink.tabIndex === "-1" && parentModes.disabledLink.bodyRole === null && parentModes.disabledLink.bodyDisabled === null && parentModes.disabledLink.bodyTabIndex === null, parentModes.disabledLink);

  const axTree = await cdp("Accessibility.getFullAXTree");
  const axNodes = (axTree.nodes || []).map(node => ({ role: node.role?.value, name: node.name?.value }));
  const axGroup = axNodes.some(node => node.role === "group" && node.name === "Service request summary");
  const axCheckbox = axNodes.some(node => node.role === "checkbox" && node.name === "Selectable service summary");
  const axLink = axNodes.some(node => node.role === "link" && node.name === "Linked Card example");
  const axDisabledAction = axNodes.some(node => node.role === "button" && node.name === "Disabled Card action");
  check("Browser accessibility tree exposes Card parent roles and accessible names", axGroup && axCheckbox && axLink && axDisabledAction, { group: axGroup, checkbox: axCheckbox, link: axLink, disabledAction: axDisabledAction });
  await screenshot("01-card-content-desktop");

  const rtl = await evaluate("(() => { const e=document.querySelector('[data-card-content=\"rtl\"]'); return {dir:e?.getAttribute('dir'),lang:e?.getAttribute('lang'),computed:getComputedStyle(e).direction,text:e?.textContent.trim()}; })()");
  check("Persian body preserves RTL direction and language", rtl.dir === "rtl" && rtl.lang === "fa" && rtl.computed === "rtl" && rtl.text.includes("متن فارسی"), rtl);
  await screenshot("02-card-content-rtl");

  const grid = await evaluate("Array.from(document.querySelectorAll('.card-content-demo-grid .bui-card')).map(e => e.className)");
  const hasSmall = grid.some(value => value.includes(" small "));
  const hasLarge = grid.some(value => value.includes(" large "));
  const hasAlt = grid.some(value => value.includes(" filled-alternative "));
  const hasOutline = grid.some(value => value.includes(" outline "));
  const hasSubtle = grid.some(value => value.includes(" subtle "));
  check("CardContent inherits existing parent size and appearance variants", hasSmall && hasLarge && hasAlt && hasOutline && hasSubtle, grid);

  await click('[data-card-content-action="open"]');
  await until(() => evaluate("document.querySelector('.card-content-demo-status')?.textContent.trim()").then(value => value === "Body action activated 1 time(s)."), "Blazor child action click");
  let status = await evaluate("document.querySelector('.card-content-demo-status')?.textContent.trim()");
  check("Independent child Button invokes the Blazor callback", status === "Body action activated 1 time(s).", { status });
  await evaluate("document.querySelector('[data-card-content-action=\"open\"]').focus()");
  await press("Enter", "Enter", 13);
  await until(() => evaluate("document.querySelector('.card-content-demo-status')?.textContent.trim()").then(value => value === "Body action activated 2 time(s)."), "Enter keyboard activation");
  status = await evaluate("document.querySelector('.card-content-demo-status')?.textContent.trim()");
  check("Native child Button activates with Enter", status === "Body action activated 2 time(s).", { status });
  await evaluate("document.querySelector('[data-card-content-action=\"open\"]').focus()");
  await press(" ", "Space", 32);
  await until(() => evaluate("document.querySelector('.card-content-demo-status')?.textContent.trim()").then(value => value === "Body action activated 3 time(s)."), "Space keyboard activation");
  status = await evaluate("document.querySelector('.card-content-demo-status')?.textContent.trim()");
  check("Native child Button activates with Space", status === "Body action activated 3 time(s).", { status });
  await click('[data-card-content="selectable"]');
  await until(() => evaluate("document.querySelector('[data-card-content=\"selectable\"]')?.closest('.bui-card')?.getAttribute('aria-checked')").then(value => value === "true"), "pointer selection");
  let selectedState = await evaluate("(() => ({checked:document.querySelector('[data-card-content=\"selectable\"]')?.closest('.bui-card')?.getAttribute('aria-checked'),status:document.querySelector('[data-card-selection-status]')?.textContent.trim()}))()");
  check("Pointer activation toggles the selectable parent and reports its state", selectedState.checked === "true" && selectedState.status === "Selectable Card is selected.", selectedState);

  await evaluate("document.querySelector('[data-card-content=\"selectable\"]')?.closest('.bui-card')?.focus()");
  await press(" ", "Space", 32);
  await until(() => evaluate("document.querySelector('[data-card-content=\"selectable\"]')?.closest('.bui-card')?.getAttribute('aria-checked')").then(value => value === "false"), "Space checkbox activation");
  selectedState = await evaluate("(() => ({checked:document.querySelector('[data-card-content=\"selectable\"]')?.closest('.bui-card')?.getAttribute('aria-checked'),status:document.querySelector('[data-card-selection-status]')?.textContent.trim()}))()");
  check("Space keyboard activation toggles the Card checkbox parent", selectedState.checked === "false" && selectedState.status === "Selectable Card is not selected.", selectedState);

  await cdp("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 1 });
  const selectableTouch = await evaluate("(() => { const e=document.querySelector('[data-card-content=\"selectable\"]'),r=e.getBoundingClientRect();return{x:r.left+r.width/2,y:r.top+r.height/2};})()");
  await cdp("Input.dispatchTouchEvent", { type:"touchStart", touchPoints:[{id:1,x:selectableTouch.x,y:selectableTouch.y,radiusX:4,radiusY:4,force:1}] });
  await cdp("Input.dispatchTouchEvent", { type:"touchEnd", touchPoints:[] });
  await until(() => evaluate("document.querySelector('[data-card-content=\"selectable\"]')?.closest('.bui-card')?.getAttribute('aria-checked')").then(value => value === "true"), "touch checkbox activation");
  selectedState = await evaluate("(() => ({checked:document.querySelector('[data-card-content=\"selectable\"]')?.closest('.bui-card')?.getAttribute('aria-checked'),status:document.querySelector('[data-card-selection-status]')?.textContent.trim()}))()");
  check("Emulated touch activation toggles the Card checkbox parent", selectedState.checked === "true" && selectedState.status === "Selectable Card is selected.", selectedState);

  const disabledBefore = await evaluate("document.querySelector('[data-disabled-action-status]')?.textContent.trim()");
  await click('[data-card-content="disabled"]');
  const disabledAfter = await evaluate("document.querySelector('[data-disabled-action-status]')?.textContent.trim()");
  check("Disabled parent action never invokes its callback from a body click", disabledBefore === disabledAfter && disabledAfter === "Disabled Card action has not been activated.", { before:disabledBefore, after:disabledAfter });

  const currentPath = await evaluate("location.pathname");
  await click('[data-card-content="disabled-link"]');
  const disabledLinkPath = await evaluate("location.pathname");
  check("Disabled link parent has no navigation action", currentPath === disabledLinkPath, { currentPath, disabledLinkPath });
  await cdp("Emulation.setTouchEmulationEnabled", { enabled: false });  await screenshot("03-card-content-child-action");

  await cdp("Emulation.setDeviceMetricsOverride", { width: 320, height: 844, deviceScaleFactor: 1, mobile: false });
  await pause(350);
  const narrow = await evaluate("(() => { const root=document.querySelector('[data-card-content=\"long-token\"]'), p=root?.querySelector('p'); const r=root?.getBoundingClientRect(); return {viewport:innerWidth,documentWidth:document.documentElement.scrollWidth,bodyWidth:document.body.scrollWidth,rootWidth:r?.width,textScrollWidth:p?.scrollWidth,textClientWidth:p?.clientWidth}; })()");
  check("320px viewport wraps a long unbroken token without page overflow", narrow.viewport === 320 && narrow.documentWidth <= 320 && narrow.bodyWidth <= 320 && narrow.textScrollWidth <= narrow.textClientWidth, narrow);
  await screenshot("04-card-content-320");

  const themeSnapshots = await evaluate("(() => Array.from(document.querySelectorAll('[data-card-content-theme]')).map(host => { const card=host.querySelector('.bui-card'),body=host.querySelector('.card-content'),link=host.querySelector('.card-content-theme-brand-link');const cs=card?getComputedStyle(card):null,bs=body?getComputedStyle(body):null,ls=link?getComputedStyle(link):null;return {theme:host.getAttribute('data-card-content-theme'),mode:host.getAttribute('data-bui-theme'),brand:host.getAttribute('data-bui-brand'),hostBackground:getComputedStyle(host).getPropertyValue('--colorNeutralBackground1').trim(),brandLinkToken:getComputedStyle(host).getPropertyValue('--bui-v3-semantic-link-foreground-rest').trim(),cardBackground:cs?.backgroundColor,cardColor:cs?.color,bodyColor:bs?.color,bodyBackground:bs?.backgroundColor,brandLinkColor:ls?.color};}))()");
  const lightTheme = themeSnapshots.find(theme => theme.theme === "default-light");
  const darkTheme = themeSnapshots.find(theme => theme.theme === "default-dark");
  const excelTheme = themeSnapshots.find(theme => theme.theme === "excel-dark");
  check("Light/Dark parent Card surfaces follow the real Bluent theme token scopes", !!lightTheme && !!darkTheme && lightTheme.cardBackground !== darkTheme.cardBackground && lightTheme.cardColor === lightTheme.bodyColor && darkTheme.cardColor === darkTheme.bodyColor, themeSnapshots);
  check("Excel brand token scope changes the caller-owned link foreground while CardContent inherits the dark parent foreground", !!excelTheme && excelTheme.mode === "dark" && excelTheme.brand === "excel" && !!excelTheme.brandLinkToken && excelTheme.cardColor === excelTheme.bodyColor && !!excelTheme.brandLinkColor && excelTheme.brandLinkColor !== darkTheme.brandLinkColor, themeSnapshots);

  await cdp("Emulation.setEmulatedMedia", { features: [{ name: "forced-colors", value: "active" }, { name: "prefers-reduced-motion", value: "reduce" }] });
  const forcedMotion = await evaluate("(() => { const card=document.querySelector('[data-card-content=\"rich\"]')?.closest('.bui-card'),button=card?.querySelector('button'),cs=card&&getComputedStyle(card);return {forced:matchMedia('(forced-colors: active)').matches,reduced:matchMedia('(prefers-reduced-motion: reduce)').matches,cardBackground:cs?.backgroundColor,cardColor:cs?.color,cardShadow:cs?.boxShadow,cardTransition:cs?.transitionDuration,buttonTransition:button&&getComputedStyle(button).transitionDuration,focusColor:card&&getComputedStyle(card).outlineColor};})()");
  check("Forced-colors uses system color roles and reduced motion disables Card transition", forcedMotion.forced && forcedMotion.reduced && forcedMotion.cardShadow === "none" && forcedMotion.cardTransition === "0s", forcedMotion);
  await cdp("Emulation.setEmulatedMedia", { features: [] });
  check("No unhandled runtime or console errors", runtime.length === 0, runtime);
  check("No unexpected failed network responses", network.length === 0, network);
  const report = {
    issue: 513, component: "CardContent", browser, renderMode: mode, url: base + route,
    classification: "Real browser CDP checks of the live app. This report does not claim native OS contrast-theme certification, physical touch-device validation or spoken assistive technology acceptance.",
    generatedAt: new Date().toISOString(),
    passed: checks.filter(item => item.passed).length,
    failed: checks.filter(item => !item.passed).length,
    runtime, network, checks
  };
  writeFileSync(join(out, "BLUENT-CARDCONTENT-" + browser + "-" + mode + "-issue-513.json"), JSON.stringify(report, null, 2));
  console.log(JSON.stringify({ browser, mode, passed: report.passed, failed: report.failed, failures: checks.filter(item => !item.passed), evidence: out }, null, 2));
  if (report.failed) process.exitCode = 1;
} catch (error) {
  console.error(error.stack || error);
  process.exitCode = 1;
} finally {
  try { ws?.close(); } catch {}
  if (process.platform === "win32") {
    try {
      const quoted = "'" + profile.replace(/'/g, "''") + "'";
      const cleanup = "$profile=" + quoted + ";if(-not $profile.Contains('bluent-cardcontent-513-')){throw 'Unsafe browser cleanup'};$names=@('chrome.exe','msedge.exe');Get-CimInstance Win32_Process|Where-Object{$_.Name -in $names -and $_.CommandLine -and $_.CommandLine.Contains($profile)}|ForEach-Object{Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue}";
      execFileSync("powershell.exe", ["-NoProfile", "-NonInteractive", "-Command", cleanup], { windowsHide: true, timeout: 20000 });
    } catch (error) { console.error("Owned browser cleanup:", error.message); }
  }
  try { browserProcess?.kill(); } catch {}
  try { rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 250 }); } catch {}
}
