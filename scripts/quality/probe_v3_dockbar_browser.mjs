import { spawn, spawnSync } from "node:child_process";
import { mkdtemp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { basename, join } from "node:path";
import { setTimeout as delay } from "node:timers/promises";

const args = process.argv.slice(2);
const base = (args[0] || "").replace(/\/$/, "");
const browserPath = args[1];
const browserName = args[2] || "Chrome";
const outputDirectory = args[3] || "docs/v3/quality/evidence/issue-545/browser-production";
const route = process.env.BLUENT_DOCKPANEL_ROUTE || "/compatibility/dock-panels-server";
if (!base || !browserPath) throw new Error("Usage: probe_v3_dockpanel_browser.mjs <baseUrl> <browserPath> [browserName] [outputDirectory]");
await mkdir(outputDirectory, { recursive: true });
const profile = await mkdtemp(join(tmpdir(), "bluent-v3-545-dockbar-"));
const checks = [], failures = [], runtimeErrors = [], httpFailures = [], pending = new Map();
let sequence = 0, ws, browser, version, reportPath = null, cleanupResult = null;
reportPath = join(outputDirectory, browserName.toLowerCase() + "-report.json");
const encoded = value => JSON.stringify(value);
function check(name, passed, detail = null) {
    checks.push({ name, passed: !!passed, detail });
    console.log("QA " + (passed ? "PASS " : "FAIL ") + name);
    if (!passed) failures.push(name);
}
async function waitFor(fn, timeoutMs = 30000) {
    const end = Date.now() + timeoutMs;
    while (Date.now() < end) {
        try { const result = await fn(); if (result) return result; } catch { }
        await delay(150);
    }
    throw new Error("Timed out waiting for browser state");
}
function send(method, params = {}) {
    const id = ++sequence;
    return new Promise((resolve, reject) => {
        const timer = setTimeout(() => { pending.delete(id); reject(new Error("CDP timeout: " + method)); }, 20000);
        pending.set(id, {
            resolve: result => { clearTimeout(timer); resolve(result); },
            reject: error => { clearTimeout(timer); reject(error); }
        });
        ws.send(JSON.stringify({ id, method, params }));
    });
}
async function evaluate(expression) {
    const response = await send("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true, userGesture: true });
    if (response.exceptionDetails) throw new Error("Browser exception: " + response.exceptionDetails.text);
    return response.result && response.result.value;
}
async function clickButton(selector, text) {
    const expression = "(() => { const root=document.querySelector(" + encoded(selector) + "); const b=[...(root || document).querySelectorAll('button')].find(x=>x.innerText.trim().includes(" + encoded(text) + ")); if(!b || b.disabled) return false; b.click(); return true; })()";
    return evaluate(expression);
}
async function clickNamedButton(selector, name) {
    const expression = "(() => { const root=document.querySelector(" + encoded(selector) + "); const b=root && root.querySelector('button[aria-label=' + " + encoded(encoded(name)) + " + ']'); if(!b || b.disabled) return false; b.click(); return true; })()";
    return evaluate(expression);
}
async function menuItemVisible(name) {
    return evaluate("!![...document.querySelectorAll('[role=menuitem],button')].find(e=>e.innerText.trim()===" + encoded(name) + " && e.getClientRects().length)");
}
async function clickMenuItem(name) {
    return evaluate("(() => { const e=[...document.querySelectorAll('[role=menuitem],button')].find(x=>x.innerText.trim()===" + encoded(name) + " && x.getClientRects().length); if(!e) return false; e.click(); return true; })()");
}
async function pressKey(keyName, code, virtualKeyCode) {
    const params = { key: keyName, code, windowsVirtualKeyCode: virtualKeyCode, nativeVirtualKeyCode: virtualKeyCode };
    await send("Input.dispatchKeyEvent", { type: "keyDown", ...params });
    if (keyName === " ") await send("Input.dispatchKeyEvent", { type: "char", key: keyName, code, text: " ", unmodifiedText: " " });
    await send("Input.dispatchKeyEvent", { type: "keyUp", ...params });
}
async function screenshot(name) {
    const image = await send("Page.captureScreenshot", { format: "png", fromSurface: true, captureBeyondViewport: true });
    await writeFile(join(outputDirectory, name), Buffer.from(image.data, "base64"));
}
try {
    browser = spawn(browserPath, [
        "--headless=new", "--no-sandbox", "--disable-gpu", "--no-first-run",
        "--disable-extensions", "--disable-crash-reporter", "--disable-breakpad",
        "--remote-debugging-port=0", "--remote-allow-origins=*",
        "--window-size=1440,1200", "--force-device-scale-factor=1",
        "--user-data-dir=" + profile, "about:blank"
    ], { stdio: "ignore", windowsHide: true });

    const port = await waitFor(async () => {
        const text = await readFile(join(profile, "DevToolsActivePort"), "utf8");
        const number = Number(text.trim().split(/\r?\n/)[0]);
        return Number.isInteger(number) && number > 0 ? number : null;
    }, 60000);

    const tabs = await (await fetch("http://127.0.0.1:" + port + "/json/list")).json();
    const tab = tabs.find(item => item.type === "page" && item.webSocketDebuggerUrl);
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
        if (message.method === "Runtime.exceptionThrown")
            runtimeErrors.push(message.params?.exceptionDetails?.text || "runtime exception");
        if (message.method === "Runtime.consoleAPICalled" && message.params?.type === "error")
            runtimeErrors.push((message.params?.args || []).map(x => x.value || x.description || "").join(" ").slice(0, 400));
        if (message.method === "Network.responseReceived" && message.params?.response?.status >= 400)
            httpFailures.push({ status: message.params.response.status, url: message.params.response.url });
    });

    await send("Page.enable");
    await send("Runtime.enable");
    await send("Network.enable");
    await send("DOM.enable");
    await send("Accessibility.enable");
    await send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 1100, deviceScaleFactor: 1, mobile: false });
    version = await send("Browser.getVersion");
    await send("Page.navigate", { url: base + route });

    await waitFor(() => evaluate("document.readyState!=='loading' && !!document.querySelector('#dockpanel-server-ready')"), 60000);
    await waitFor(() => evaluate("document.querySelector('#dockpanel-server-ready')?.dataset.ready==='true'"), 60000);
    await waitFor(() => evaluate("!!document.querySelector('.dock-demo-shell') && document.querySelectorAll('.dock-demo-split .bui-dock-container').length>=3"), 60000);

    const initial = await evaluate("(() => { const s=document.querySelector('.dock-demo-shell'); const groups=[...document.querySelectorAll('.dock-demo-workspace [role=group],.dock-demo-toolbar[role=group]')].map(e=>e.getAttribute('aria-label')); const bars=[...document.querySelectorAll('.dock-demo-workspace .bui-dock-bar')].map(e=>({label:e.getAttribute('aria-label'),buttons:[...e.querySelectorAll('button')].map(b=>({label:b.getAttribute('aria-label'),text:b.innerText.trim(),pressed:b.getAttribute('aria-pressed')}))})); const regions=[...document.querySelectorAll('.dock-demo-workspace [role=region]')].map(e=>e.getAttribute('aria-label')); return {ready:document.querySelector('#dockpanel-server-ready')?.dataset.ready,theme:s?.dataset.buiTheme,dir:s?.dir,density:s?.dataset.density,groups,bars,regions,overflow:document.documentElement.scrollWidth-innerWidth,viewport:innerWidth}; })()");
    check("Interactive DockPanel route hydrates", initial.ready === "true", initial.ready);
    check("Workspace has named groups", ["Workspace actions","Navigation panels","Inspector panels","Diagnostics panels"].every(x=>initial.groups.includes(x)), initial.groups);
    check("Icon-only navigation buttons have accessible names", initial.bars.filter(x=>x.label==="Navigation panels").flatMap(x=>x.buttons).every(x=>!!x.label), initial.bars);
    check("Active DockContainers are labelled regions", ["Explorer","Properties","Output"].every(x=>initial.regions.includes(x)), initial.regions);
    check("Default navigation panel exposes pressed=true", initial.bars.some(x=>x.buttons.some(b=>b.label==="Explorer" && b.pressed==="true")), initial.bars);

    const rotated = await evaluate("(() => { const bar=document.querySelector('.dock-demo-rotated-bar'); const button=bar && [...bar.querySelectorAll('button')].find(e=>e.innerText.trim()==='Command history'); const style=bar ? getComputedStyle(bar) : null; return {exists:!!bar,role:bar?.getAttribute('role'),label:bar?.getAttribute('aria-label'),className:bar?.className,display:style?.display,flexDirection:style?.flexDirection,text:button?.innerText.trim(),buttonLabel:button?.getAttribute('aria-label'),buttonClass:button?.className,pressed:button?.getAttribute('aria-pressed')}; })()");
    check("Rotated DockBar is a named vertical group", rotated.exists && rotated.role==="group" && rotated.label==="Rotated command panels" && rotated.className.includes("vertical") && rotated.display==="flex" && rotated.flexDirection==="column", rotated);
    check("DisplayTitle shows text without duplicate accessible name", rotated.text==="Command history" && rotated.buttonLabel===null, rotated);
    check("RotateItems reaches child Button", rotated.buttonClass?.includes("rotated") && rotated.buttonClass?.includes("vertical"), rotated);

    const nativeEnterReady = await evaluate("(() => { const b=document.createElement('button'); b.id='native-enter-probe'; b.type='button'; b.textContent='Native Enter probe'; window.__nativeEnterCount=0; b.addEventListener('click',()=>window.__nativeEnterCount++); document.body.appendChild(b); b.focus(); return document.activeElement===b; })()");
    await pressKey("Enter", "Enter", 13);
    await delay(150);
    const nativeEnter = await evaluate("({count:window.__nativeEnterCount,focused:document.activeElement?.id==='native-enter-probe'})");
    await evaluate("document.querySelector('#native-enter-probe')?.remove()");
    console.log("Native Enter CDP control", JSON.stringify({ focused: nativeEnterReady, ...nativeEnter }));

    const rotatedInitiallyPressed = await evaluate("document.querySelector('.dock-demo-rotated-bar button')?.getAttribute('aria-pressed')");
    if (rotatedInitiallyPressed === "true") {
        await clickButton(".dock-demo-rotated-bar", "Command history");
        await waitFor(() => evaluate("document.querySelector('.dock-demo-rotated-bar button')?.getAttribute('aria-pressed')==='false'"));
    }
    const rotatedActivated = await clickButton(".dock-demo-rotated-bar", "Command history");
    check("Rotated DockBar child Button accepts activation", rotatedActivated);
    const rotatedActive = await waitFor(() => evaluate("(() => { const bar=document.querySelector('.dock-demo-rotated-bar'); const button=bar && [...bar.querySelectorAll('button')].find(e=>e.innerText.trim()==='Command history'); const region=bar?.parentElement?.querySelector('.dock-demo-container[role=region]'); return button?.getAttribute('aria-pressed')==='true' && region?.getAttribute('aria-label')==='Command history' ? {pressed:button.getAttribute('aria-pressed'),region:region.getAttribute('aria-label')} : null; })()"), 10000);
    check("Rotated DockBar activates its named DockContainer region", rotatedActive?.pressed==="true" && rotatedActive?.region==="Command history", rotatedActive);
    const focusProbe = await evaluate("(() => { const b=document.querySelector('.dock-demo-rotated-bar button'); window.__dockbarOriginalButton=b; b.focus(); return document.activeElement===b; })()");
    check("Rotated DockBar Button receives keyboard focus", focusProbe);
    await pressKey(" ", "Space", 32);
    const afterSpace = await waitFor(() => evaluate("document.querySelector('.dock-demo-rotated-bar button')?.getAttribute('aria-pressed')==='false' ? 'false' : null"), 10000);
    check("Space toggles rotated DockPanel off", afterSpace==="false");
    const focusAfterSpace = await evaluate("document.activeElement===window.__dockbarOriginalButton");
    check("Space retains focus on the same DockBar Button", focusAfterSpace);
    await pressKey("Enter", "Enter", 13);
    await delay(250);
    const afterEnter = await evaluate("({pressed:document.querySelector('.dock-demo-rotated-bar button')?.getAttribute('aria-pressed'),focused:document.activeElement===window.__dockbarOriginalButton})");
    await screenshot(browserName.toLowerCase()+"-dockbar-rotated-active.png");
    await screenshot(browserName.toLowerCase()+"-dockpanel-initial.png");

    const add = await clickButton(".dock-demo-toolbar", "Add dynamic panel");
    check("Dynamic panel add command is reachable", add);
    await waitFor(() => evaluate("[...document.querySelectorAll('.dock-demo-end .bui-dock-bar button')].some(e=>e.innerText.trim()==='Activity')"));
    const activate = await clickButton(".dock-demo-toolbar", "Activate dynamic panel");
    check("Consumer can activate its dynamic panel reference", activate);
    await waitFor(() => evaluate("document.querySelector('.dock-demo-end [role=region]')?.getAttribute('aria-label')==='Activity'"));
    check("DockContainer switches to active dynamic panel", await evaluate("document.querySelector('.dock-demo-end [role=region]')?.getAttribute('aria-label')==='Activity'"));
    await screenshot(browserName.toLowerCase()+"-dockpanel-dynamic-active.png");
    const remove = await clickButton(".dock-demo-toolbar", "Remove dynamic panel");
    check("Dynamic panel remove command is reachable", remove);
    await waitFor(() => evaluate("![...document.querySelectorAll('.dock-demo-end .bui-dock-bar button')].some(e=>e.innerText.trim()==='Activity')"));
    check("Dispose unregisters the dynamic panel", await evaluate("![...document.querySelectorAll('.dock-demo-end .bui-dock-bar button')].some(e=>e.innerText.trim()==='Activity')"));

    const activity = await clickButton(".dock-demo-bottom .bui-dock-bar", "Activity feed");
    check("Virtualized activity feed panel is selectable", activity);
    await waitFor(() => evaluate("document.querySelector('.dock-demo-bottom [role=region]')?.getAttribute('aria-label')==='Activity feed'"));
    const virtualInitial = await waitFor(() => evaluate("(() => { const s=document.querySelector('.dock-demo-bottom .bui-dock-container .content'); const rows=[...(s?.querySelectorAll('[data-record-id]') || [])]; return s && rows.length ? {height:s.clientHeight,scrollHeight:s.scrollHeight,count:rows.length,first:Number(rows[0].dataset.recordId),last:Number(rows[rows.length-1].dataset.recordId)} : null; })()"), 30000);
    check("10,000 rows are virtualized inside DockPanel content", virtualInitial.height>0 && virtualInitial.scrollHeight>virtualInitial.height && virtualInitial.count>0 && virtualInitial.count<100, virtualInitial);
    await screenshot(browserName.toLowerCase()+"-dockpanel-virtualized.png");
    const scrollProbe = await evaluate("(() => { const s=document.querySelector('.dock-demo-bottom .bui-dock-container .content'); const r=s.getBoundingClientRect(); s.scrollTop=s.scrollHeight; s.dispatchEvent(new Event('scroll',{bubbles:true})); return {scrollTop:s.scrollTop,scrollHeight:s.scrollHeight,clientHeight:s.clientHeight,x:r.x+r.width/2,y:r.y+r.height/2}; })()");
    await send("Input.dispatchMouseEvent", { type: "mouseWheel", x: scrollProbe.x, y: scrollProbe.y, deltaX: 0, deltaY: 1200 });
    const virtualEnd = await waitFor(() => evaluate("(() => { const s=document.querySelector('.dock-demo-bottom .bui-dock-container .content'); const rows=[...s.querySelectorAll('[data-record-id]')]; return rows.length ? {count:rows.length,first:Number(rows[0].dataset.recordId),last:Number(rows[rows.length-1].dataset.recordId),scrollTop:s.scrollTop} : null; })()"), 30000);

    check("Shared DockName probe renders one action and two containers", await evaluate("document.querySelectorAll('.dock-mode-probe .bui-dock-container').length===2 && document.querySelectorAll('.dock-mode-probe [role=group][aria-label=\\\"Shared mode actions\\\"] button').length===1"));
    const openModeMenu = await clickNamedButton(".dock-mode-probe-a .bui-dock-container", "More actions");
    check("Shared DockContainer exposes More actions", openModeMenu);
    await waitFor(() => menuItemVisible("Floating"));
    check("Floating command is available in the real menu", await menuItemVisible("Floating"));
    const float = await clickMenuItem("Floating");
    check("Floating mode command activates", float);
    await waitFor(() => evaluate("document.querySelector('.dock-mode-probe-a .bui-dock-container')?.classList.contains('floating') && document.querySelector('.dock-mode-probe-b .bui-dock-container')?.classList.contains('floating')"), 20000);
    check("Floating mode synchronizes across both same-DockName containers", await evaluate("document.querySelector('.dock-mode-probe-a .bui-dock-container')?.classList.contains('floating') && document.querySelector('.dock-mode-probe-b .bui-dock-container')?.classList.contains('floating')"));
    await screenshot(browserName.toLowerCase()+"-dockpanel-shared-floating.png");
    const reopenModeMenu = await clickNamedButton(".dock-mode-probe-a .bui-dock-container", "More actions");
    check("Mode menu reopens", reopenModeMenu, await evaluate('(() => { const root=document.querySelector(".dock-mode-probe-a .bui-dock-container"); return {root:!!root,region:root?.getAttribute("aria-label"),classes:root?.className,buttons:[...(root?.querySelectorAll("button")||[])].map(b=>({label:b.getAttribute("aria-label"),disabled:b.disabled,rects:b.getClientRects().length}))}; })()'));
    await waitFor(() => menuItemVisible("Pinned"));
    const pin = await clickMenuItem("Pinned");
    check("Pinned mode command activates", pin);
    await waitFor(() => evaluate("!document.querySelector('.dock-mode-probe-a .bui-dock-container')?.classList.contains('floating') && !document.querySelector('.dock-mode-probe-b .bui-dock-container')?.classList.contains('floating')"), 20000);
    check("Pinned restoration also synchronizes both containers", await evaluate("!document.querySelector('.dock-mode-probe-a .bui-dock-container')?.classList.contains('floating') && !document.querySelector('.dock-mode-probe-b .bui-dock-container')?.classList.contains('floating')"));

    await clickButton(".dock-demo-center", "Activity");
    await waitFor(() => evaluate("document.querySelector('.dock-demo-center h2')?.textContent?.trim()==='Activity'"));
    await clickButton(".dock-demo-center", "Error");
    const errorState = await waitFor(() => evaluate("!!document.querySelector('.dock-demo-center [role=alert]')"), 15000);
    check("Consumer-owned error state is reachable", errorState);
    await clickButton(".dock-demo-center", "Retry");
    const recoveredState = await waitFor(() => evaluate("document.querySelector('.dock-demo-center [role=status]')?.textContent?.includes('Activity is up to date.')"), 15000);
    check("Consumer-owned status recovery is reachable", recoveredState);

    const direction = await clickButton(".dock-demo-toolbar", "Direction:");
    check("Direction setting is interactive", direction);
    await waitFor(() => evaluate("document.querySelector('.dock-demo-shell')?.dir==='rtl'"));
    check("RTL direction propagates to workspace", await evaluate("document.querySelector('.dock-demo-shell')?.dir==='rtl'"));
    const theme = await clickButton(".dock-demo-toolbar", "Theme:");
    check("Theme setting is interactive", theme);
    await waitFor(() => evaluate("document.querySelector('.dock-demo-shell')?.dataset.buiTheme==='dark'"));
    check("Dark theme setting propagates", await evaluate("document.querySelector('.dock-demo-shell')?.dataset.buiTheme==='dark'"));
    const density = await clickButton(".dock-demo-toolbar", "Density:");
    check("Density host setting is interactive", density);
    await waitFor(() => evaluate("document.querySelector('.dock-demo-shell')?.dataset.density==='compact'"));
    check("Compact density remains host-owned", await evaluate("document.querySelector('.dock-demo-shell')?.dataset.density==='compact'"));

    await send("Emulation.setDeviceMetricsOverride", { width: 390, height: 844, deviceScaleFactor: 1, mobile: false });
    await delay(350);
    const mobile390 = await evaluate("(() => { const width=innerWidth; const offenders=[...document.querySelectorAll('body *')].map(e=>{const r=e.getBoundingClientRect(),c=getComputedStyle(e);return {tag:e.tagName,id:e.id,className:typeof e.className==='string'?e.className:'',left:Math.round(r.left),right:Math.round(r.right),width:Math.round(r.width),clientWidth:e.clientWidth,scrollWidth:e.scrollWidth,overflowX:c.overflowX,display:c.display};}).filter(e=>e.right>width+1||e.left< -1||e.scrollWidth>e.clientWidth+1).sort((a,b)=>b.right-a.right).slice(0,16); return {width,scrollWidth:document.documentElement.scrollWidth,overflow:document.documentElement.scrollWidth-width,offenders}; })()");
    check("390px viewport has no page-level horizontal overflow", mobile390.overflow<=1, mobile390);
    await screenshot(browserName.toLowerCase()+"-dockpanel-mobile-390.png");
    await send("Emulation.setDeviceMetricsOverride", { width: 320, height: 720, deviceScaleFactor: 1, mobile: false });
    await delay(350);
    const mobile320 = await evaluate("(() => { const width=innerWidth; const offenders=[...document.querySelectorAll('body *')].map(e=>{const r=e.getBoundingClientRect(),c=getComputedStyle(e);return {tag:e.tagName,id:e.id,className:typeof e.className==='string'?e.className:'',left:Math.round(r.left),right:Math.round(r.right),width:Math.round(r.width),clientWidth:e.clientWidth,scrollWidth:e.scrollWidth,overflowX:c.overflowX,display:c.display};}).filter(e=>e.right>width+1||e.left< -1||e.scrollWidth>e.clientWidth+1).sort((a,b)=>b.right-a.right).slice(0,16); return {width,scrollWidth:document.documentElement.scrollWidth,overflow:document.documentElement.scrollWidth-width,offenders}; })()");
    check("320px viewport has no page-level horizontal overflow", mobile320.overflow<=1, mobile320);
    await screenshot(browserName.toLowerCase()+"-dockpanel-mobile-320.png");
    await send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 1100, deviceScaleFactor: 1, mobile: false });

    await send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }] });
    const reduced = await evaluate("({active:matchMedia('(prefers-reduced-motion: reduce)').matches,animation:getComputedStyle(document.querySelector('.dock-demo-end .bui-dock-container')).animationDuration})");
    check("Reduced-motion preference is emulated", reduced.active===true, reduced);
    await send("Emulation.setEmulatedMedia", { features: [{ name: "forced-colors", value: "active" }] });
    const forced = await evaluate("matchMedia('(forced-colors: active)').matches");
    check("Browser-emulated forced-colors activates", forced===true);
    await screenshot(browserName.toLowerCase()+"-dockpanel-forced-colors.png");
    await send("Emulation.setEmulatedMedia", { features: [] });

    const report = {
        browser: browserName, version, base, route,
        initial, virtualInitial, virtualEnd, checks, passed: checks.filter(x=>x.passed).length,
        failed: failures, runtimeErrors, httpFailures,
        limitations: ["Forced-colors is browser-emulated, not a native Windows Contrast Theme.","No spoken Narrator/NVDA/VoiceOver output was captured."]
    };
    await writeFile(reportPath, JSON.stringify(report,null,2));
    console.log(JSON.stringify({browser:browserName,passed:report.passed,failed:failures,runtimeErrors,httpFailures},null,2));
    if (failures.length || runtimeErrors.length || httpFailures.length) process.exitCode = 1;
} catch (error) {
    console.error(error);
    process.exitCode = 1;
    try {
        await writeFile(reportPath, JSON.stringify({ browser: browserName, version, base, route, checks, passed: checks.filter(x => x.passed).length, failed: failures, runtimeErrors, httpFailures, error: error?.stack || String(error) }, null, 2));
    } catch { }
} finally {
    for (const waiter of pending.values()) waiter.reject(new Error("probe cleanup"));
    try { ws?.close(); } catch { }
    if (browser && process.platform === "win32") {
        const imageName = basename(browserPath).toLowerCase();
        if (!["chrome.exe", "msedge.exe"].includes(imageName)) {
            cleanupResult = { error: "Executable is not on the Chrome/Edge cleanup allowlist.", remaining: null };
        } else {
            const profileToken = basename(profile);
            const ps = "$ErrorActionPreference = 'SilentlyContinue'\r\n" +
                "$profileToken = '" + profileToken.replace(/'/g, "''") + "'\r\n" +
                "$imageName = '" + imageName + "'\r\n" +
                "$deadline = (Get-Date).AddSeconds(20)\r\n" +
                "do {\r\n" +
                "  $owned = @(Get-CimInstance Win32_Process -Filter \"Name='$imageName'\" | Where-Object { $_.CommandLine -and $_.CommandLine.Contains($profileToken) })\r\n" +
                "  foreach ($process in $owned) { Stop-Process -Id $process.ProcessId -Force -ErrorAction SilentlyContinue }\r\n" +
                "  Start-Sleep -Milliseconds 250\r\n" +
                "  $remaining = @(Get-CimInstance Win32_Process -Filter \"Name='$imageName'\" | Where-Object { $_.CommandLine -and $_.CommandLine.Contains($profileToken) })\r\n" +
                "} while ($remaining.Count -gt 0 -and (Get-Date) -lt $deadline)\r\n" +
                "Write-Output (\"remaining=\" + $remaining.Count)\r\n" +
                "if ($remaining.Count -gt 0) { exit 1 }\r\n";
            const cleanup = spawnSync("powershell.exe", ["-NoProfile", "-NonInteractive", "-EncodedCommand", Buffer.from(ps, "utf16le").toString("base64")], { encoding: "utf8", windowsHide: true });
            const match = (cleanup.stdout || "").match(/remaining=(\\d+)/);
            const remaining = (cleanup.stdout || "").includes("remaining=") ? Number((cleanup.stdout || "").split("remaining=").at(-1).trim().split(/\s/)[0]) : null;
            cleanupResult = { remaining, status: cleanup.status, stdout: (cleanup.stdout || "").trim(), stderr: (cleanup.stderr || "").trim() };
            if (cleanup.status !== 0 || remaining !== 0) process.exitCode = 1;
        }
    } else if (browser && !browser.killed) {
        browser.kill();
        await delay(250);
        cleanupResult = { remaining: 0, method: "direct-child" };
    }
    for (let attempt = 0; attempt < 8; attempt++) {
        try {
            await rm(profile, { recursive: true, force: true });
            break;
        } catch {
            if (attempt === 7) {
                cleanupResult = { ...(cleanupResult || {}), profileRemoved: false };
                process.exitCode = 1;
            } else {
                await delay(300);
            }
        }
    }
    if (cleanupResult) {
        console.log("OWNED BROWSER CLEANUP " + JSON.stringify(cleanupResult));
        if (reportPath) {
            try {
                const report = JSON.parse(await readFile(reportPath, "utf8"));
                report.cleanup = cleanupResult;
                await writeFile(reportPath, JSON.stringify(report, null, 2));
            } catch { }
        }
    }
}
