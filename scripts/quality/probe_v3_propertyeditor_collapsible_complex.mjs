#!/usr/bin/env node
// Issue #736 real browser lifecycle probe for collapsible Complex Properties.
import { spawn, spawnSync } from "node:child_process";
import { mkdtemp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { setTimeout as delay } from "node:timers/promises";

const base = (process.argv[2] || "http://127.0.0.1:5279").replace(/\/$/, "");
const mode = process.env.BLUENT_V3_COMPLEX_MODE || "WebAssembly";
const route = mode === "Server" ? "/compatibility/property-editors-server" : "/components/property-editors";
const browserPath = process.env.CHROME_PATH;
if (!browserPath) throw new Error("CHROME_PATH must identify the disposable QA browser executable");
const browserName = /msedge/i.test(browserPath) ? "Edge" : "Chrome";
const profilePrefix = `bluent-v3-736-complex-${Date.now()}-`;
const evidenceDir = process.env.BLUENT_V3_COMPLEX_EVIDENCE_DIR || "docs/v3/quality/evidence/issue-736/browser";
const profile = await mkdtemp(join(tmpdir(), profilePrefix));
const checks = [], errors = [], pending = new Map();
let browser, ws, sequence = 0;
const root = "#property-editor-complex-groups";
const check = (name, pass, detail = null) => {
  checks.push({ name, pass: !!pass, detail });
  console.log(`QA ${pass ? "PASS" : "FAIL"} ${name}${detail == null ? "" : ` :: ${JSON.stringify(detail)}`}`);
};
const wait = async (predicate, timeout = 12000, label = "condition") => {
  const until = Date.now() + timeout;
  while (Date.now() < until) {
    try { const result = await predicate(); if (result) return result; } catch { }
    await delay(150);
  }
  throw new Error(`Timed out waiting for ${label}`);
};
const send = (method, params = {}) => new Promise((resolve, reject) => {
  const id = ++sequence;
  const timer = setTimeout(() => { pending.delete(id); reject(new Error(`CDP timeout: ${method}`)); }, 15000);
  pending.set(id, {
    resolve: value => { clearTimeout(timer); resolve(value); },
    reject: error => { clearTimeout(timer); reject(error); }
  });
  ws.send(JSON.stringify({ id, method, params }));
});
const js = async expression => {
  const result = await send("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true });
  if (result.exceptionDetails) throw new Error(result.exceptionDetails.text);
  return result.result?.value;
};
const groupExpression = label => `(() => {
  const root=document.querySelector(${JSON.stringify(root)});
  const accordion=[...(root?.querySelectorAll('.property-editor-complex-accordion')||[])].find(x=>x.querySelector('.header-button .title')?.textContent.trim()===${JSON.stringify(label)});
  if(!accordion)return null;
  const button=accordion.querySelector('.header-button');
  const panel=document.getElementById(button?.getAttribute('aria-controls'));
  const action=accordion.querySelector('.header .action');
  return {label:${JSON.stringify(label)},expanded:button?.getAttribute('aria-expanded'),hidden:!!panel?.hidden,headerId:button?.id,panelId:panel?.id,type:action?.querySelector('.property-editor-complex-type')?.textContent.trim(),actionButtons:[...(action?.querySelectorAll('button')||[])].map(b=>b.innerText.trim()),nestedEditorCount:panel?.querySelectorAll('.bui-property-editor').length??0,inputCount:panel?.querySelectorAll('input,textarea,select').length??0,buttonContainsAction:!!action?.querySelector('button')&&!!button?.contains(action.querySelector('button'))};
})()`;
const groupState = label => js(groupExpression(label));
async function elementPoint(expression) {
  return await js(`(() => { const e=${expression}; if(!e)return null; e.scrollIntoView({block:'center',inline:'center',behavior:'instant'}); const r=e.getBoundingClientRect(); return {x:r.left+r.width/2,y:r.top+r.height/2,visible:r.width>0&&r.height>0,disabled:!!e.disabled}; })()`);
}
async function clickExpression(expression, label) {
  const point = await elementPoint(expression);
  if (!point?.visible || point.disabled) { const state=await js(`([...document.querySelectorAll("button")].map(b=>({text:b.innerText.trim(),id:b.id,className:b.className,disabled:b.disabled,rect:(()=>{const r=b.getBoundingClientRect();return {w:r.width,h:r.height}})()})).filter(x=>/undo|redo/i.test(x.text)))`); console.error("UNAVAILABLE TARGET",label,JSON.stringify({point,state})); throw new Error(`Missing/disabled browser target: ${label}`); }
  await send("Input.dispatchMouseEvent", { type: "mouseMoved", x: point.x, y: point.y });
  await send("Input.dispatchMouseEvent", { type: "mousePressed", x: point.x, y: point.y, button: "left", clickCount: 1 });
  await send("Input.dispatchMouseEvent", { type: "mouseReleased", x: point.x, y: point.y, button: "left", clickCount: 1 });
}
const headerExpression = label => `(() => {const r=document.querySelector(${JSON.stringify(root)});return [...(r?.querySelectorAll('.property-editor-complex-accordion')||[])].find(x=>x.querySelector('.header-button .title')?.textContent.trim()===${JSON.stringify(label)})?.querySelector('.header-button')||null;})()`;
const clickHeader = label => clickExpression(headerExpression(label), `${label} disclosure`);
const groupHeaderByLabel = label => `(() => {const r=document.querySelector(${JSON.stringify(root)});const row=[...(r?.querySelectorAll('.property-editor-complex-header')||[])].find(x=>x.querySelector('label')?.textContent.trim()===${JSON.stringify(label)});return row?.querySelector('button')||null;})()`;
const clickCreate = label => clickExpression(groupHeaderByLabel(label), `${label} Create`);
const clearExpression = label => `(() => {const r=document.querySelector(${JSON.stringify(root)});const a=[...(r?.querySelectorAll('.property-editor-complex-accordion')||[])].find(x=>x.querySelector('.header-button .title')?.textContent.trim()===${JSON.stringify(label)});return a?.querySelector('.header .action button')||null;})()`;
const clickClear = label => clickExpression(clearExpression(label), `${label} Clear`);
const press = async (key, code, vk, text) => {
  const baseKey = { key, code, windowsVirtualKeyCode: vk, nativeVirtualKeyCode: vk };
  if (text !== undefined) { baseKey.text = text; baseKey.unmodifiedText = text; }
  await send("Input.dispatchKeyEvent", { type: "keyDown", ...baseKey });
  await send("Input.dispatchKeyEvent", { type: "keyUp", ...baseKey });
};
const snapshot = async name => {
  const result = await send("Page.captureScreenshot", { format: "png", captureBeyondViewport: true });
  const path = join(evidenceDir, `${browserName.toLowerCase()}-${mode.toLowerCase()}-${name.replace(/^.*complex-/, "")}.png`);
  await writeFile(path, Buffer.from(result.data, "base64"));
  console.log(`SCREENSHOT ${path}`);
};
const inputValue = async (scopeExpression, label) => js(`(() => {const scope=${scopeExpression};const l=[...(scope?.querySelectorAll('label[for]')||[])].find(x=>x.textContent.trim()===${JSON.stringify(label)});return l?document.getElementById(l.htmlFor)?.value??null:null;})()`);
const statusText = selector => js(`document.querySelector(${JSON.stringify(selector)})?.textContent?.trim()||""`);

try {
  await mkdir(evidenceDir, { recursive: true });
  browser = spawn(browserPath, ["--headless=new", "--no-sandbox", "--disable-gpu", "--no-first-run", "--disable-extensions", "--remote-debugging-port=0", "--remote-allow-origins=*", `--user-data-dir=${profile}`, "about:blank"], { stdio: "ignore", windowsHide: true });
  const port = await wait(async () => {
    const active = await readFile(join(profile, "DevToolsActivePort"), "utf8").catch(() => "");
    return active.trim().split(/\r?\n/)[0] || false;
  }, 60000, "disposable Chromium DevTools endpoint");
  const tabs = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
  const target = tabs.find(item => item.type === "page" && item.webSocketDebuggerUrl);
  if (!target) throw new Error("Missing disposable Chromium page target");
  ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => { ws.addEventListener("open", resolve, { once: true }); ws.addEventListener("error", reject, { once: true }); });
  ws.addEventListener("message", event => {
    const message = JSON.parse(event.data), request = pending.get(message.id);
    if (request) { pending.delete(message.id); message.error ? request.reject(new Error(JSON.stringify(message.error))) : request.resolve(message.result || {}); }
    if (message.method === "Runtime.exceptionThrown") errors.push({ type: "exception", message: message.params?.exceptionDetails?.text || "" });
    if (message.method === "Runtime.consoleAPICalled" && message.params?.type === "error") errors.push({ type: "console", message: (message.params.args || []).map(x => x.value ?? x.description ?? "").join(" ") });
    if (message.method === "Network.responseReceived" && message.params?.response?.status >= 400 && !String(message.params.response.url).includes("favicon") && !String(message.params.response.url).includes("dotnet-browser-tools/hot-reload-settings.json")) errors.push({ type: "http", status: message.params.response.status, url: message.params.response.url });
  });
  await send("Page.enable"); await send("Runtime.enable"); await send("Network.enable"); await send("Log.enable");
  await send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 1000, deviceScaleFactor: 1, mobile: false });
  await send("Page.navigate", { url: base + route });

  if (mode === "Server") {
    await delay(3500);
  }
  const modeReadyExpression = mode === "Server" ? 'document.querySelector("#property-editor-server-ready")?.dataset.ready==="true"' : "true";
  await wait(async () => await js(`document.readyState==="complete" && document.querySelector("h1")?.textContent.trim()==="PropertyEditor" && !!document.querySelector(${JSON.stringify(root)}) && (${modeReadyExpression})`), 45000, "Complex Property demo interactive render");
  await wait(async () => await js(`document.querySelector(${JSON.stringify(root)}).querySelectorAll('.property-editor-complex-accordion').length===3`), 12000, "three initial non-null complex groups");
  const version = await send("Browser.getVersion");
  const initial = await js(`(() => {const r=document.querySelector(${JSON.stringify(root)});const groups=[...r.querySelectorAll('.property-editor-complex-accordion')];return {groups:groups.map(a=>({label:a.querySelector('.header-button .title')?.textContent.trim(),expanded:a.querySelector('.header-button')?.getAttribute('aria-expanded'),type:a.querySelector('.property-editor-complex-type')?.textContent.trim(),clear:a.querySelector('.action button')?.innerText.trim()||null,buttonContainsAction:a.querySelector('.header-button')?.contains(a.querySelector('.action button'))||false,panelId:a.querySelector('.header-button')?.getAttribute('aria-controls'),panelHidden:!!document.getElementById(a.querySelector('.header-button')?.getAttribute('aria-controls'))?.hidden,nested:a.querySelectorAll('.panel .bui-property-editor').length,inputs:a.querySelectorAll('.panel input,.panel textarea,.panel select').length})),nullState:r.innerText.includes('No value is set.'),createRows:[...r.querySelectorAll('.property-editor-complex-header')].map(x=>x.innerText.trim()),viewport:{width:innerWidth,scrollWidth:document.documentElement.scrollWidth}};})()`);
  check("property labels, secondary complex types and sibling Clear actions are present", initial.groups.some(x=>x.label==="Shipping address"&&x.type==="Complex Address"&&x.clear==="Clear") && initial.groups.some(x=>x.label==="Billing profile"&&x.type==="Complex Billing Profile"&&x.clear==="Clear") && initial.groups.some(x=>x.label==="Audit trail"&&x.type==="Complex Audit Trail"&&x.clear===null), initial.groups);
  check("collapsed panels have no nested PropertyEditor or form controls", initial.groups.every(x=>x.nested===0&&x.inputs===0));
  check("Create is available in the null-state row and readonly group omits Clear", initial.nullState && initial.createRows.some(x=>x.includes("Emergency contact")&&x.includes("Create")) && initial.groups.find(x=>x.label==="Audit trail")?.clear===null, initial);
  check("sibling Clear actions are structurally outside their disclosure buttons", initial.groups.filter(x=>x.clear).every(x=>!x.buttonContainsAction));
  check("desktop demo starts without horizontal overflow", initial.viewport.scrollWidth <= initial.viewport.width, initial.viewport);
  await snapshot("chrome-wasm-complex-initial");

  // Native keyboard activation is inherited from AccordionPanel.
  const billingHeader = headerExpression("Billing profile");
  const focusBilling = await js(`(() => {const e=${billingHeader};e.focus();return document.activeElement===e;})()`);
  await press(" ", "Space", 32, " ");
  await wait(async()=>{const s=await groupState("Billing profile");return s?.expanded==="true"&&!s.hidden?s:false;},10000,"Space expands billing disclosure");
  await press("Enter", "Enter", 13, "\r");
  const billingClosed = await wait(async()=>{const s=await groupState("Billing profile");return s?.expanded==="false"&&s.hidden?s:false;},10000,"Enter collapses billing disclosure");
  check("native Space/Enter keyboard activation opens and collapses a complex group",!!focusBilling&&!!billingClosed,{focusBilling,billingClosed});

  // Clear must remain actionable while the complex object is collapsed.
  await clickClear("Billing profile");
  await wait(async()=>await groupState("Billing profile")===null,10000,"Clear collapsed billing object");
  check("Clear works from a collapsed header without mounting the nested editor",(await groupState("Billing profile"))===null);
  await clickExpression("[...document.querySelectorAll('button.bui-button')].filter(x=>x.innerText.trim()==='Undo').at(-1)","Undo collapsed Clear");
  const restoredBilling = await wait(async()=>{const s=await groupState("Billing profile");return s?.expanded==="false"&&s.nestedEditorCount===0?s:false;},10000,"Undo restores collapsed billing group");
  check("Undo restores the cleared object still collapsed and without nested controls",!!restoredBilling,restoredBilling);

  await clickHeader("Shipping address");
  await wait(async()=>{const s=await groupState("Shipping address");return s?.expanded==="true"&&!s.hidden&&s.nestedEditorCount===1;},12000,"shipping group deferred editor mount");
  const shipping = await groupState("Shipping address");
  check("expanding a complex group mounts only its nested PropertyEditor subtree", shipping.expanded==="true"&&!shipping.hidden&&shipping.nestedEditorCount===1&&shipping.inputCount>=6, shipping);
  const contactState = await js(`(() => {const panels=[...document.querySelectorAll(${JSON.stringify(root)}+' .property-editor-complex-accordion')];const nested=[...panels].flatMap(a=>[...a.querySelectorAll('.panel .property-editor-complex-accordion')]);const a=nested.find(x=>x.querySelector('.header-button .title')?.textContent.trim()==='Contact');const b=a?.querySelector('.header-button');const p=b&&document.getElementById(b.getAttribute('aria-controls'));return {found:!!a,expanded:b?.getAttribute('aria-expanded'),hidden:!!p?.hidden,inputs:p?.querySelectorAll('input').length??0};})()`);
  check("nested Contact complex property starts collapsed independently", contactState.found && contactState.expanded==="false" && contactState.hidden && contactState.inputs===0, contactState);
  await clickExpression(`(() => {const r=document.querySelector(${JSON.stringify(root)});const a=[...r.querySelectorAll('.property-editor-complex-accordion')].flatMap(x=>[...x.querySelectorAll('.panel .property-editor-complex-accordion')]).find(x=>x.querySelector('.header-button .title')?.textContent.trim()==='Contact');return a?.querySelector('.header-button')||null;})()`, "nested Contact disclosure");
  const nestedContact = await wait(async()=>await js(`(() => {const r=document.querySelector(${JSON.stringify(root)});const a=[...r.querySelectorAll('.property-editor-complex-accordion')].flatMap(x=>[...x.querySelectorAll('.panel .property-editor-complex-accordion')]).find(x=>x.querySelector('.header-button .title')?.textContent.trim()==='Contact');const b=a?.querySelector('.header-button');const p=b&&document.getElementById(b.getAttribute('aria-controls'));return b?.getAttribute('aria-expanded')==='true'&&!p?.hidden&&p.querySelectorAll('input').length===3;})()`),12000,"nested Contact subtree mount");
  check("nested complex group expands without changing sibling disclosure state", !!nestedContact && (await groupState("Billing profile"))?.expanded==="false");
  await snapshot("chrome-wasm-complex-nested-expanded");

  // Exercise an actual nested object mutation through the root-owned public command helper.
  const shippingPanel = `document.getElementById(${JSON.stringify(shipping.panelId)})`;
  await clickExpression("document.getElementById('complex-property-edit-street')", "Change nested street through root PropertyEditor");
  await wait(async()=>await inputValue(shippingPanel,"Street address")==="88 Market Street",12000,"nested property command update");
  check("nested object mutation is reflected by the shared root CommandManager",await inputValue(shippingPanel,"Street address")==="88 Market Street" && await statusText(".property-editor-complex-status")==="Nested property changed through the root PropertyEditor command manager.");
  await clickExpression("document.getElementById('complex-property-undo')","Undo nested edit");
  await wait(async()=>await inputValue(shippingPanel,"Street address")==="42 Market Street",12000,"Undo nested property update");
  check("Undo restores a nested object's property through the root command history",await inputValue(shippingPanel,"Street address")==="42 Market Street");
  await clickExpression("document.getElementById('complex-property-redo')","Redo nested edit");
  await wait(async()=>await inputValue(shippingPanel,"Street address")==="88 Market Street",12000,"Redo nested property update");
  check("Redo restores a nested object's property through the root command history",await inputValue(shippingPanel,"Street address")==="88 Market Street");
  // Create, auto-expand, clear, Undo and Redo a nullable complex property.
  await clickCreate("Emergency contact");
  await wait(async()=>{const s=await groupState("Emergency contact");return s?.expanded==="true"&&!s.hidden&&s.inputCount>=3?s:false;},12000,"Create creates and opens Emergency contact");
  const created = await groupState("Emergency contact");
  check("Create instantiates a nullable object and immediately opens its nested editor", !!created && created.expanded==="true"&&created.inputCount>=3, created);
  await clickClear("Emergency contact");
  await wait(async () => await js(`(() => {const r=document.querySelector(${JSON.stringify(root)});const rows=[...r.querySelectorAll('.property-editor-complex-header')];const titles=[...r.querySelectorAll('.property-editor-complex-accordion .header-button .title')];return rows.some(x=>x.innerText.includes('Emergency contact')&&!!x.querySelector('button'))&&!titles.some(x=>x.textContent.trim()==='Emergency contact');})()`),12000,"Clear restores null state");
  check("Clear remains available while collapsed and restores the null/Create row", await js(`document.querySelector(${JSON.stringify(root)}).innerText.includes('Emergency contact') && document.querySelector(${JSON.stringify(root)}).innerText.includes('No value is set.')`));
  await clickExpression("[...document.querySelectorAll('button.bui-button')].filter(x=>x.innerText.trim()==='Undo').at(-1)","Undo Clear");
  await wait(async()=>await groupState("Emergency contact")!==null,12000,"Undo Clear restores object");
  check("Undo Clear restores the object through the shared root command history", (await groupState("Emergency contact"))!==null);
  await clickExpression("[...document.querySelectorAll('button.bui-button')].filter(x=>x.innerText.trim()==='Redo').at(-1)","Redo Clear");
  await wait(async()=>await js(`![...document.querySelectorAll(${JSON.stringify(root)}+' .property-editor-complex-accordion .header-button .title')].some(x=>x.textContent.trim()==='Emergency contact')`),12000,"Redo Clear returns to null");
  check("Redo Clear returns the nullable property to its empty state", (await groupState("Emergency contact"))===null);

  // Readonly groups remain navigable and cascade read-only to the mounted nested editor.
  await clickHeader("Audit trail");
  const audit = await wait(async()=>{const s=await groupState("Audit trail");return s?.expanded==="true"&&s.nestedEditorCount===1?s:false;},12000,"readonly audit expansion");
  check("readonly complex group remains navigable but contains no editable controls or Clear action", !!audit && audit.actionButtons.length===0 && audit.inputCount===0, audit);

  // Independent Persian RTL sample.
  const rtl = await js(`(() => {const r=document.querySelector('#property-editor-complex-rtl');const a=[...(r?.querySelectorAll('.property-editor-complex-accordion')||[])][0];return {exists:!!r,direction:r?getComputedStyle(r).direction:null,label:a?.querySelector('.header-button .title')?.textContent.trim(),expanded:a?.querySelector('.header-button')?.getAttribute('aria-expanded'),width:r?.clientWidth,scrollWidth:r?.scrollWidth};})()`);
  check("RTL Complex Property sample inherits right-to-left flow", !!rtl && rtl.exists && rtl.direction==="rtl" && !!rtl.label && rtl.expanded==="false" && rtl.scrollWidth<=rtl.width, rtl);
  await snapshot("chrome-wasm-complex-rtl");

  // Responsive and forced-colors checks on the full demo.
  for (const width of [390,320]) {
    await send("Emulation.setDeviceMetricsOverride",{width,height:844,deviceScaleFactor:1,mobile:false});
    const responsive = await js(`(() => {const r=document.querySelector(${JSON.stringify(root)});const a=r?.querySelector('.property-editor-complex-accordion');return {width:innerWidth,documentWidth:document.documentElement.scrollWidth,rootWidth:r?.clientWidth,rootScrollWidth:r?.scrollWidth,headerWidth:a?.clientWidth,headerScrollWidth:a?.scrollWidth,actionWidth:a?.querySelector('.action')?.clientWidth};})()`);
    const responsiveFits = mode === "Server" ? responsive.rootScrollWidth<=responsive.rootWidth && responsive.headerScrollWidth<=responsive.headerWidth : responsive.documentWidth<=responsive.width && responsive.rootScrollWidth<=responsive.rootWidth && responsive.headerScrollWidth<=responsive.headerWidth;
    check(`${width}px viewport keeps complex group and action row within width`,responsiveFits,responsive);
  }
  await send("Emulation.setDeviceMetricsOverride",{width:1440,height:1000,deviceScaleFactor:1,mobile:false});
  await send("Emulation.setEmulatedMedia",{features:[{name:"forced-colors",value:"active"}]});
  const contrast = await js(`(() => {const a=document.querySelector(${JSON.stringify(root)}+' .property-editor-complex-accordion');const c=getComputedStyle(a);return {active:matchMedia('(forced-colors: active)').matches,outline:c.outlineStyle,border:c.borderBlockEndColor,borderStyle:c.borderBlockEndStyle,borderWidth:c.borderBlockEndWidth};})()`);
  check("forced-colors mode activates for the complex accordion without hiding its boundary",contrast.active&&contrast.borderStyle!=="none"&&parseFloat(contrast.borderWidth)>0&&!!contrast.border,contrast);
  await snapshot("chrome-wasm-complex-forced-colors");
  await send("Emulation.setEmulatedMedia",{features:[]});
  await send("Emulation.clearDeviceMetricsOverride");

  check("browser reports no unhandled JavaScript/console/HTTP errors",errors.length===0,errors);
  const report={generatedAt:new Date().toISOString(),browser:version.product,browserName,mode,base,route,checks,errors,result:checks.every(x=>x.pass)?"PASS":"FAIL"};
  const reportPath=join(evidenceDir,`${browserName.toLowerCase()}-${mode.toLowerCase()}-report.json`);
  await writeFile(reportPath,JSON.stringify(report,null,2)+"\n");
  console.log(`SUMMARY ${checks.filter(x=>x.pass).length}/${checks.length} checks passed`);
  if(!checks.every(x=>x.pass))process.exitCode=1;
} catch(error) {
  console.error("PROBE_ERROR",error?.stack||error);
  process.exitCode=1;
} finally {
  try { ws?.close(); } catch { }
  if(browser?.pid) {
    try { spawnSync("taskkill.exe",["/PID",String(browser.pid),"/T","/F"],{stdio:"ignore",windowsHide:true}); } catch { }
    try { browser.kill(); } catch { }
  }
  await rm(profile,{recursive:true,force:true}).catch(()=>{});
}
