#!/usr/bin/env node
// #524 real-browser ListItem probe. Emulated forced-colors is not native Windows Contrast Themes;
// Chromium accessibility-tree output is diagnostic, not spoken screen-reader certification.
import {spawn} from "node:child_process";
import {mkdir, mkdtemp, readFile, writeFile} from "node:fs/promises";
import {tmpdir} from "node:os";
import {join} from "node:path";
import {setTimeout as wait} from "node:timers/promises";

const base = (process.argv[2] || "http://127.0.0.1:5016").replace(/\/$/, "");
const mode = process.env.BLUENT_V3_LIST_MODE === "Server" ? "Server" : "WebAssembly";
const route = process.env.BLUENT_V3_LIST_ROUTE || "/components/lists";
const browserPath = process.env.CHROME_PATH || "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const browserName = /msedge/i.test(browserPath) ? "Edge" : "Chrome";
const prefix = process.env.BLUENT_V3_LIST_PROFILE_PREFIX || "";
if (!/^bluent-v3-524-listitem-[a-f0-9]{32}-$/.test(prefix)) throw new Error("Unsafe QA profile prefix");

const profile = await mkdtemp(join(tmpdir(), prefix));
const evidence = join(process.cwd(), "docs", "v3", "quality", "evidence", "issue-524", "runtime");
await mkdir(evidence, {recursive: true});
const checks = [], errors = [], pending = new Map();
let browser, socket, sequence = 0, failed = 0;

function check(name, pass, detail = null) {
  checks.push({name, pass: !!pass, detail});
  console.log("QA " + (pass ? "PASS " : "FAIL ") + name);
  if (!pass) failed++;
}
async function poll(fn, milliseconds, message) {
  const end = Date.now() + milliseconds;
  while (Date.now() < end) {
    try { const result = await fn(); if (result) return result; } catch {}
    await wait(250);
  }
  throw new Error(message);
}
function send(method, params = {}) {
  return new Promise((resolve, reject) => {
    const id = ++sequence;
    const timer = setTimeout(() => { pending.delete(id); reject(new Error("CDP timeout " + method)); }, 15000);
    pending.set(id, {
      resolve: value => { clearTimeout(timer); resolve(value); },
      reject: error => { clearTimeout(timer); reject(error); }
    });
    socket.send(JSON.stringify({id, method, params}));
  });
}
async function evaluate(expression) {
  const response = await send("Runtime.evaluate", {expression, returnByValue: true, awaitPromise: true});
  if (response.exceptionDetails) throw new Error(response.exceptionDetails.text);
  return response.result?.value;
}
async function dispatchKey(key, code) {
  const expression = `document.activeElement?.dispatchEvent(new KeyboardEvent('keydown', {key: ${JSON.stringify(key)}, code: ${JSON.stringify(code)}, bubbles: true, cancelable: true}))`;
  return evaluate(expression);
}
async function screenshot(label) {
  const response = await send("Page.captureScreenshot", {format: "png", fromSurface: true, captureBeyondViewport: true});
  const path = join(evidence, browserName.toLowerCase() + "-" + mode.toLowerCase() + "-" + label + ".png");
  await writeFile(path, Buffer.from(response.data, "base64"));
  console.log("LIST_SCREENSHOT " + path);
}
function result() {
  return {
    issue: 524,
    capturedAt: new Date().toISOString(),
    browser: browserName,
    mode,
    route,
    passed: checks.filter(item => item.pass).length,
    failed,
    checks,
    errors
  };
}

try {
  browser = spawn(browserPath, [
    "--headless=new", "--no-sandbox", "--disable-gpu", "--no-first-run",
    "--disable-extensions", "--remote-debugging-port=0", "--remote-allow-origins=*",
    "--user-data-dir=" + profile, "about:blank"
  ], {stdio: "ignore", windowsHide: true});

  const port = await poll(async () => {
    const value = await readFile(join(profile, "DevToolsActivePort"), "utf8");
    return value.trim().split(/\r?\n/)[0];
  }, 60000, "DevToolsActivePort did not appear");

  const tabs = await (await fetch("http://127.0.0.1:" + port + "/json/list")).json();
  const tab = tabs.find(item => item.type === "page" && item.webSocketDebuggerUrl);
  if (!tab) throw new Error("No browser page was created");

  socket = new WebSocket(tab.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => {
    socket.addEventListener("open", resolve, {once: true});
    socket.addEventListener("error", reject, {once: true});
  });

  socket.addEventListener("message", event => {
    const message = JSON.parse(event.data);
    const waiter = pending.get(message.id);
    if (waiter) {
      pending.delete(message.id);
      if (message.error) waiter.reject(new Error(JSON.stringify(message.error)));
      else waiter.resolve(message.result || {});
    }
    if (message.method === "Runtime.exceptionThrown")
      errors.push({kind: "exception", detail: message.params?.exceptionDetails?.text});
    if (message.method === "Runtime.consoleAPICalled" && message.params?.type === "error")
      errors.push({kind: "console", detail: (message.params.args || []).map(arg => arg.value || arg.description || "").join(" ")});
    if (message.method === "Network.loadingFailed" &&
        !String(message.params?.errorText || "").includes("ERR_ABORTED"))
      errors.push({kind: "network", detail: message.params?.errorText});
    if (message.method === "Network.responseReceived" && message.params?.response?.status >= 400) {
      const response = message.params.response;
      if (!response.url.includes("/dotnet-browser-tools/hot-reload-settings.json") &&
          !response.url.endsWith("/favicon.ico"))
        errors.push({kind: "http", status: response.status, url: response.url});
    }
  });

  await send("Page.enable");
  await send("Runtime.enable");
  await send("Network.enable");
  await send("Log.enable");
  await send("Accessibility.enable");
  await send("Emulation.setDeviceMetricsOverride", {width: 1440, height: 1100, deviceScaleFactor: 1, mobile: false});
  await send("Page.navigate", {url: base + route});
  await poll(() => evaluate("document.readyState === 'complete'"), 30000, "Document did not load");
  if (mode === "Server") {
    await poll(() => evaluate("document.querySelector('#list-server-ready')?.dataset.ready === 'true'"), 60000, "InteractiveServer circuit did not become ready");
  }
  await poll(() => evaluate("document.querySelector('h1')?.textContent?.trim() === 'Lists' && document.querySelectorAll('.bui-list').length >= 5"),
    mode === "Server" ? 60000 : 120000, "List showcase did not hydrate/render");

  const overview = await evaluate(`(() => {
    const lists = [...document.querySelectorAll('.bui-list')];
    const listboxes = lists.filter(x => x.getAttribute('role') === 'listbox');
    const nativeLists = lists.filter(x => x.tagName === 'UL' && x.getAttribute('role') === 'list');
    const describe = x => ({
      tag: x.tagName,
      label: x.getAttribute('aria-label') || x.getAttribute('aria-labelledby'),
      role: x.getAttribute('role'),
      children: x.querySelectorAll(':scope > .listitem').length,
      options: x.querySelectorAll(':scope > .listitem[role="option"]').length,
      links: x.querySelectorAll(':scope > .listitem > a[href]').length,
      buttons: x.querySelectorAll(':scope > .listitem > button').length,
      tabStops: x.querySelectorAll(':scope > .listitem[tabindex="0"]').length
    });
    return {
      title: document.querySelector('h1')?.textContent?.trim(),
      lists: lists.length,
      listboxes: listboxes.map(describe),
      nativeLists: nativeLists.map(describe),
      selectionLabels: listboxes.map(x => x.getAttribute('aria-label')),
      activeRoute: document.querySelector('.bui-list[aria-label="External and internal destinations"] a[aria-current="page"]')?.textContent?.trim() || null,
      pageWidth: document.documentElement.scrollWidth,
      viewport: document.documentElement.clientWidth
    };
  })()`);

  check("real List showcase is hydrated", overview.title === "Lists" && overview.lists >= 5, overview);
  const directListboxes = overview.listboxes.filter(x => x.label !== "People records");
  check("direct selectable examples use named listboxes", directListboxes.length >= 4 &&
    directListboxes.every(x => !!x.label && x.options === x.children && x.options > 0), directListboxes);
  check("each selection example exposes exactly one roving Tab stop", directListboxes.every(x => x.tabStops === 1), directListboxes);
  check("navigation and None examples use native ul/li semantics", overview.nativeLists.length >= 3 &&
    overview.nativeLists.every(x => x.tag === "UL" && x.role === "list"), overview.nativeLists);
  check("navigation examples retain native anchors and current route", (mode === "Server" ? overview.activeRoute === null : !!overview.activeRoute) &&
    overview.nativeLists.some(x => x.links >= 7), {activeRoute: overview.activeRoute, nativeLists: overview.nativeLists});
  check("None mode exposes the action as a native button", overview.nativeLists.some(x => x.buttons >= 1), overview.nativeLists);
  const variants = await evaluate(`(() => {
    const root = document.querySelector('.bui-list[aria-label="List item size and appearance examples"]');
    if (!root) return {missing: true};
    const rows = [...root.querySelectorAll(':scope > .listitem')];
    const find = label => rows.find(row => row.textContent.includes(label));
    const content = row => row?.querySelector('.content');
    const small = rows[0];
    const medium = rows[1];
    const large = rows[2];
    const subtle = content(rows[4]);
    const outlined = content(rows[7]);
    const disabled = rows[9]?.querySelector('a');
    return {
      rowCount: rows.length,\n      rowSamples: rows.map(row => ({text: row.textContent.trim(), className: row.className, childClass: row.firstElementChild?.className ?? null})),
      sizes: [small, medium, large].map(row => ({
        small: row?.classList.contains('small') ?? false,
        large: row?.classList.contains('large') ?? false,
        minHeight: content(row) ? getComputedStyle(content(row)).minHeight : null,
        height: content(row)?.getBoundingClientRect().height ?? null
      })),
      appearanceClasses: [rows[4]?.classList.contains('subtle') ?? false, rows[7]?.classList.contains('outlined') ?? false],
      subtleBackground: subtle ? getComputedStyle(subtle).backgroundColor : null,
      outlinedBorder: outlined ? getComputedStyle(outlined).borderTopWidth : null,
      disabled: disabled ? {href: disabled.getAttribute('href'), role: disabled.getAttribute('role'), ariaDisabled: disabled.getAttribute('aria-disabled'), tabIndex: disabled.tabIndex} : null
    };
  })()`);
  check("ListItem exposes Small/Medium/Large dimensions", variants.rowCount === 10 &&
    variants.sizes.map(x => x.minHeight).join(',') === '32px,40px,48px' &&
    variants.sizes.map(x => x.height).join(',') === '32,40,48', variants);
  check("ListItem exposes independent Subtle and Outlined appearances", variants.appearanceClasses.every(Boolean) &&
    variants.subtleBackground !== 'rgba(0, 0, 0, 0)' && variants.outlinedBorder === '1px', variants);
  check("disabled ListItem destination is discoverable but cannot navigate", variants.disabled?.href === null &&
    variants.disabled.role === 'link' && variants.disabled.ariaDisabled === 'true' && variants.disabled.tabIndex === -1, variants.disabled);  await screenshot("desktop-light");

  const single = await evaluate(`(() => {
    const root = document.querySelector('.bui-list[role="listbox"][aria-label="Workspace sections"]');
    const options = [...root.querySelectorAll(':scope > .listitem[role="option"]')];
    const active = options.find(x => x.tabIndex === 0);
    active?.focus();
    return {count: options.length, activeText: active?.textContent?.trim(), activeIndex: options.indexOf(active)};
  })()`);
  check("single-select list starts with one active option", single.count === 4 && single.activeIndex >= 0, single);
  await dispatchKey("ArrowDown", "ArrowDown");
  await wait(200);
  const singleAfterArrow = await evaluate(`(() => {
    const root = document.querySelector('.bui-list[role="listbox"][aria-label="Workspace sections"]');
    const options = [...root.querySelectorAll(':scope > .listitem[role="option"]')];
    return {
      activeIndex: options.indexOf(document.activeElement),
      activeTabIndex: document.activeElement?.tabIndex,
      tabStops: options.filter(x => x.tabIndex === 0).length,
      selected: options.map(x => x.getAttribute('aria-selected')),
      text: document.activeElement?.textContent?.trim()
    };
  })()`);
  check("single ArrowDown moves focus, the roving Tab stop and selection", singleAfterArrow.activeIndex >= 0 &&
    singleAfterArrow.activeTabIndex === 0 && singleAfterArrow.tabStops === 1 &&
    singleAfterArrow.selected[singleAfterArrow.activeIndex] === "true" &&
    singleAfterArrow.selected.filter(value => value === "true").length === 1, singleAfterArrow);

  const multi = await evaluate(`(() => {
    const root = document.querySelector('.bui-list[role="listbox"][aria-label="Choose categories"]');
    const options = [...root.querySelectorAll(':scope > .listitem[role="option"]')];
    const active = options.find(x => x.tabIndex === 0);
    active?.focus();
    return {count: options.length, activeIndex: options.indexOf(active), selected: options.map(x => x.getAttribute('aria-selected'))};
  })()`);
  const hasMultiSelectSemantics = await evaluate("document.querySelector('.bui-list[role=\"listbox\"][aria-multiselectable=\"true\"]') !== null");
  check("multiple-selection list declares multi-select semantics", multi.count === 4 && hasMultiSelectSemantics, multi);
  await dispatchKey("ArrowUp", "ArrowUp");
  await wait(180);
  const multiAfterArrow = await evaluate(`(() => {
    const root = document.querySelector('.bui-list[role="listbox"][aria-label="Choose categories"]');
    const options = [...root.querySelectorAll(':scope > .listitem[role="option"]')];
    return {activeIndex: options.indexOf(document.activeElement), tabStops: options.filter(x => x.tabIndex === 0).length,
      selected: options.map(x => x.getAttribute('aria-selected'))};
  })()`);
  check("multiple ArrowUp moves the active option without changing selection", multiAfterArrow.activeIndex >= 0 &&
    multiAfterArrow.tabStops === 1 && JSON.stringify(multiAfterArrow.selected) === JSON.stringify(multi.selected), multiAfterArrow);
  await dispatchKey(" ", "Space");
  await wait(180);
  const multiAfterSpace = await evaluate(`(() => {
    const root = document.querySelector('.bui-list[role="listbox"][aria-label="Choose categories"]');
    const options = [...root.querySelectorAll(':scope > .listitem[role="option"]')];
    const activeIndex = options.indexOf(document.activeElement);
    return {activeIndex, selected: options.map(x => x.getAttribute('aria-selected')),
      checkMarkers: root.querySelectorAll('.bui-list-option-check').length,
      nestedInputs: root.querySelectorAll('input,button,a,select,textarea').length};
  })()`);
  check("multiple Space toggles the focused option without nested interactive controls", multiAfterSpace.activeIndex >= 0 &&
    multiAfterSpace.selected[multiAfterSpace.activeIndex] === "true" &&
    multiAfterSpace.checkMarkers >= 2 && multiAfterSpace.selected.filter(value => value === "true").length === 2 &&
    multiAfterSpace.nestedInputs === 0, multiAfterSpace);

  const brand = await evaluate(`(() => {
    const root = document.querySelector('.bui-list[aria-label="Workspace sections"]');
    const selected = root?.querySelector('.listitem.selected');
    return {
      token: getComputedStyle(root).getPropertyValue('--colorCompoundBrandStroke').trim(),
      marker: selected ? getComputedStyle(selected, '::before').backgroundColor : null
    };
  })()`);
  check("selected ListItem retains the Fluent brand accent", !!brand.token && !!brand.marker &&
    brand.marker !== 'rgba(0, 0, 0, 0)', brand);
  const refreshBefore = await evaluate("document.body.innerText.match(/Refresh invoked:\\s*(\\d+)/)?.[1] || '0'");
  const actionClicked = await evaluate(`(() => {
    const root = document.querySelector('.bui-list[role="list"][aria-label="Available categories"]');
    const button = root?.querySelector(':scope > .listitem > button');
    if (!button) return false;
    button.click();
    return true;
  })()`);
  await poll(() => evaluate("document.body.innerText.includes('Refresh invoked: ' + (Number(" + JSON.stringify(refreshBefore) + ") + 1))"),
    8000, "Action callback did not update its demo counter");
  const refreshAfter = await evaluate("document.body.innerText.match(/Refresh invoked:\\s*(\\d+)/)?.[1] || '0'");
  check("None-mode action button invokes its Blazor callback", actionClicked && Number(refreshAfter) === Number(refreshBefore) + 1,
    {before: refreshBefore, after: refreshAfter});

  const touchTarget = await evaluate(`(() => {
    const button = document.querySelector('.bui-list[aria-label="Available categories"] > .listitem button.content');
    if (!button) return null;
    const rect = button.getBoundingClientRect();
    return {x: rect.left + rect.width / 2, y: rect.top + rect.height / 2};
  })()`);
  await send("Emulation.setTouchEmulationEnabled", {enabled: true, maxTouchPoints: 1});
  if (touchTarget) {
    await send("Input.dispatchTouchEvent", {type: "touchStart", touchPoints: [{id: 1, x: touchTarget.x, y: touchTarget.y, radiusX: 1, radiusY: 1, force: 1}]});
    await send("Input.dispatchTouchEvent", {type: "touchEnd", touchPoints: []});
  }
  const expectedTouchCount = Number(refreshAfter) + 1;
  await poll(() => evaluate("document.body.innerText.includes('Refresh invoked: ' + " + expectedTouchCount + ")"),
    8000, "Touch activation did not invoke the ListItem action callback");
  const refreshAfterTouch = await evaluate("document.body.innerText.match(/Refresh invoked:\\s*(\\d+)/)?.[1] || '0'");
  await send("Emulation.setTouchEmulationEnabled", {enabled: false});
  check("native ListItem action button activates through touch", !!touchTarget && Number(refreshAfterTouch) === expectedTouchCount,
    {target: touchTarget, before: refreshAfter, after: refreshAfterTouch});
  const navigation = await evaluate(`(() => {
    const root = document.querySelector('.bui-list[aria-label="External and internal destinations"]');
    const anchors = [...(root?.querySelectorAll('a[href]') || [])];
    return {rootTag: root?.tagName, anchors: anchors.length, current: anchors.filter(x => x.getAttribute('aria-current') === 'page').length,
      targetBlank: anchors.filter(x => x.target === '_blank').length,
      hasListboxOption: !!root?.querySelector('[role="option"]')};
  })()`);
  check("navigation items remain native anchors with current-route semantics", navigation.rootTag === "UL" &&
    navigation.anchors >= 7 && navigation.current === (mode === "Server" ? 0 : 1) && navigation.targetBlank >= 4 && !navigation.hasListboxOption, navigation);

  const persian = await evaluate(`(() => {
    const root = document.querySelector('#persian-list');
    return {
      tag: root?.tagName,
      dir: root?.getAttribute('dir'),
      lang: root?.getAttribute('lang'),
      direction: root ? getComputedStyle(root).direction : null,
      anchors: root?.querySelectorAll('a[href]').length ?? 0,
      texts: [...(root?.querySelectorAll('a') || [])].map(x => x.textContent.trim())
    };
  })()`);
  check("Persian RTL ListItem navigation preserves native links and direction", persian.tag === 'UL' &&
    persian.dir === 'rtl' && persian.lang === 'fa' && persian.direction === 'rtl' &&
    persian.anchors === 2 && persian.texts.includes('\u06AF\u0632\u0627\u0631\u0634\u200C\u0647\u0627\u06CC \u0645\u0627\u0644\u06CC'), persian);
  const responsive = [];
  for (const width of [320, 390]) {
    await send("Emulation.setDeviceMetricsOverride", {width, height: 900, deviceScaleFactor: 1, mobile: false});
    await wait(150);
    const data = await evaluate(`(() => ({viewport: document.documentElement.clientWidth, documentWidth: document.documentElement.scrollWidth,
      navWidth: document.querySelector('.bui-list[aria-label="External and internal destinations"]')?.clientWidth,
      listScrollWidth: document.querySelector('.bui-list[aria-label="External and internal destinations"]')?.scrollWidth}))()`);
    responsive.push({width, ...data});
    await screenshot("narrow-" + width);
  }
  check("320px and 390px pages do not introduce horizontal page overflow", responsive.every(x => x.documentWidth <= x.viewport), responsive);
  await send("Emulation.clearDeviceMetricsOverride");

  const rtl = await evaluate(`(() => {
    const old = document.documentElement.getAttribute('dir');
    document.documentElement.setAttribute('dir', 'rtl');
    const root = document.querySelector('.bui-list[role="listbox"]');
    return {old, direction: root ? getComputedStyle(root).direction : null};
  })()`);
  check("List inherits RTL direction without changing semantic markup", rtl.direction === "rtl", rtl);
  await screenshot("desktop-rtl");
  await evaluate(`(() => {
    const old = ${JSON.stringify(rtl.old)};
    if (old === null) document.documentElement.removeAttribute('dir');
    else document.documentElement.setAttribute('dir', old);
    return true;
  })()`);

  const themeBefore = await evaluate(`(() => {
    const host = document.querySelector('[data-bui-theme]') || document.documentElement;
    return {attribute: host.getAttribute('data-bui-theme'),
      background: getComputedStyle(host).getPropertyValue('--colorNeutralBackground1').trim(),
      focus: getComputedStyle(host).getPropertyValue('--colorStrokeFocus2').trim()};
  })()`);
  const themeAfter = await evaluate(`(() => {
    const host = document.querySelector('[data-bui-theme]') || document.documentElement;
    host.setAttribute('data-bui-theme', 'dark');
    return {background: getComputedStyle(host).getPropertyValue('--colorNeutralBackground1').trim(),
      focus: getComputedStyle(host).getPropertyValue('--colorStrokeFocus2').trim()};
  })()`);
  await wait(150);
  check("theme tokens remain defined when the host theme changes", !!themeBefore.background && !!themeAfter.background,
    {before: themeBefore, after: themeAfter});
  await screenshot("desktop-dark");
  await evaluate(`(() => {
    const host = document.querySelector('[data-bui-theme]') || document.documentElement;
    const old = ${JSON.stringify(themeBefore.attribute)};
    if (old === null) host.removeAttribute('data-bui-theme');
    else host.setAttribute('data-bui-theme', old);
    return true;
  })()`);

  await send("Emulation.setEmulatedMedia", {features: [{name: "forced-colors", value: "active"}]});
  const forced = await evaluate("({matches:matchMedia('(forced-colors: active)').matches, listCount:document.querySelectorAll('.bui-list').length})");
  check("forced-colors browser emulation is active for List review", forced.matches && forced.listCount >= 5, forced);  const forcedAppearance = await evaluate(`(() => {
    const root = document.querySelector('.bui-list[aria-label="List item size and appearance examples"]');
    const subtle = root?.children[4]?.querySelector('.content');
    const outlined = root?.children[7]?.querySelector('.content');
    return {
      subtleBackground: subtle ? getComputedStyle(subtle).backgroundColor : null,
      outlinedBorderWidth: outlined ? getComputedStyle(outlined).borderTopWidth : null,
      outlinedBorderColor: outlined ? getComputedStyle(outlined).borderTopColor : null
    };
  })()`);
  check("ListItem appearances retain system contrast in forced-colors", !!forcedAppearance.subtleBackground &&
    forcedAppearance.subtleBackground !== 'rgba(0, 0, 0, 0)' &&
    forcedAppearance.outlinedBorderWidth === '1px' &&
    forcedAppearance.outlinedBorderColor !== forcedAppearance.subtleBackground, forcedAppearance);
  await screenshot("forced-colors");
  await send("Emulation.setEmulatedMedia", {features: [{name: "prefers-reduced-motion", value: "reduce"}]});
  const motion = await evaluate("({matches:matchMedia('(prefers-reduced-motion: reduce)').matches, transition:getComputedStyle(document.querySelector('.bui-list')).transitionDuration})");
  check("reduced-motion browser emulation is active and List transition is disabled", motion.matches && (motion.transition === "0s" || motion.transition === "none"), motion);
  await screenshot("reduced-motion");
  await send("Emulation.setEmulatedMedia", {features: []});

  const ax = await send("Accessibility.getFullAXTree");
  const axNodes = ax.nodes || [];
  const axListbox = axNodes.filter(node => node.role?.value === "listbox").length;
  const axOptions = axNodes.filter(node => node.role?.value === "option").length;
  const axNavigation = axNodes.filter(node => node.role?.value === "list" || node.role?.value === "navigation").length;
  check("Chromium AX tree exposes listbox, option and list structures", axListbox >= 4 && axOptions >= 12 && axNavigation >= 1,
    {listboxes: axListbox, options: axOptions, listsOrNavigation: axNavigation});
  check("no unexpected browser exceptions, console errors or failed network requests", errors.length === 0, errors);

  const finalResult = result();
  const jsonPath = join(evidence, browserName.toLowerCase() + "-" + mode.toLowerCase() + ".json");
  await writeFile(jsonPath, JSON.stringify(finalResult, null, 2) + "\n", "utf8");
  console.log("LIST_RESULT " + JSON.stringify(finalResult));
  console.log("LIST_EVIDENCE " + jsonPath);
  if (failed) process.exitCode = 1;
} catch (error) {
  console.error("LIST_PROBE_FATAL " + (error?.stack || error));
  const finalResult = {...result(), fatal: error?.stack || String(error)};
  try {
    await writeFile(join(evidence, browserName.toLowerCase() + "-" + mode.toLowerCase() + ".json"),
      JSON.stringify(finalResult, null, 2) + "\n", "utf8");
  } catch {}
  process.exitCode = 1;
} finally {
  for (const waiter of pending.values()) waiter.reject(new Error("Probe ended"));
  socket?.close();
  if (browser && !browser.killed) browser.kill();
  await wait(350);
}
