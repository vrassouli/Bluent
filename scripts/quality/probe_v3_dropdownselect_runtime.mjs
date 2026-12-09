#!/usr/bin/env node
import { spawn } from 'node:child_process';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync, existsSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { createServer } from 'node:net';
import { fileURLToPath } from 'node:url';

const root = resolve(fileURLToPath(new URL('../../', import.meta.url)));
const mode = process.env.BLUENT_V3_DROPDOWNSELECT_MODE === 'Server' ? 'Server' : 'WebAssembly';
const route = mode === 'Server' ? '/compatibility/dropdown-selects-server' : '/components/dropdown-selects';
const modeKey = mode === 'Server' ? 'server' : 'wasm';const browserExe = process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const browserName = /msedge/i.test(browserExe) ? 'Edge' : 'Chrome';
if (!existsSync(browserExe)) throw new Error(`${browserName} executable not found: ${browserExe}`);
const suppliedOrigin = process.argv[2]?.replace(/\/+$/, '') || null;
const runId = `bluent-v3-463-${browserName.toLowerCase()}-${mode.toLowerCase()}-${process.pid}-${Date.now()}`;
const work = mkdtempSync(join(tmpdir(), `${runId}-`));
const profile = join(work, 'browser-profile');
const evidence = resolve(join(root, 'docs/v3/quality/evidence/issue-463', `${browserName.toLowerCase()}-${modeKey}`));mkdirSync(evidence, { recursive: true });
const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
const checks = [];
let host, browser, cdp;
function launch(exe, args, cwd) {
  const child = spawn(exe, args, { cwd, windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'] });
  let tail = '';
  for (const stream of [child.stdout, child.stderr]) stream.on('data', chunk => { tail = (tail + String(chunk)).slice(-8000); });
  child.tail = () => tail;
  return child;
}
function record(name, pass, details = null) { checks.push({ name, pass: !!pass, details }); }
async function freePort() {
  const server = createServer();
  await new Promise((resolve, reject) => server.listen(0, '127.0.0.1', resolve).once('error', reject));
  const value = server.address().port;
  await new Promise(resolve => server.close(resolve));
  return value;
}
async function until(fn, label, timeout = 90000) {
  const end = Date.now() + timeout;
  let last = '';
  while (Date.now() < end) {
    try { const result = await fn(); if (result) return result; } catch (error) { last = String(error); }
    await wait(250);
  }
  throw new Error(`Timeout waiting for ${label}: ${last}`);
}
class CDP {
  constructor(url) { this.ws = new WebSocket(url); this.next = 0; this.pending = new Map(); this.exceptions = []; }
  async open() {
    await new Promise((resolve, reject) => { this.ws.addEventListener('open', resolve, { once: true }); this.ws.addEventListener('error', reject, { once: true }); });
    this.ws.addEventListener('message', event => {
      const message = JSON.parse(String(event.data));
      if (message.method === 'Runtime.exceptionThrown') { this.exceptions.push(message.params.exceptionDetails.exception?.description || message.params.exceptionDetails.text); return; }
      const pending = this.pending.get(message.id); if (!pending) return;
      clearTimeout(pending.timer); this.pending.delete(message.id);
      message.error ? pending.reject(new Error(JSON.stringify(message.error))) : pending.resolve(message.result || {});
    });
  }
  send(method, params = {}) {
    const id = ++this.next;
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => { this.pending.delete(id); reject(new Error(`CDP timeout: ${method}`)); }, 20000);
      this.pending.set(id, { resolve, reject, timer }); this.ws.send(JSON.stringify({ id, method, params }));
    });
  }
  async js(expression) {
    const response = await this.send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    if (response.exceptionDetails) throw new Error(JSON.stringify(response.exceptionDetails));
    return response.result?.value;
  }
  close() { this.ws?.close(); }
}
async function press(key, code, windowsVirtualKeyCode) {
  await cdp.send('Input.dispatchKeyEvent', { type: 'keyDown', key, code, windowsVirtualKeyCode });
  await cdp.send('Input.dispatchKeyEvent', { type: 'keyUp', key, code, windowsVirtualKeyCode });
}

try {
  const port = await freePort();
  const origin = suppliedOrigin || `http://127.0.0.1:${port}`;
  const url = origin + route;
  if (!suppliedOrigin) {
    if (mode === 'Server') throw new Error('InteractiveServer mode requires the production-published host from run_v3_dropdownselect.ps1.');
    host = launch('dotnet', ['run', '--project', 'src/Bluent.UI.Demo/Bluent.UI.Demo.csproj', '-c', 'Debug', '--no-launch-profile', '--urls', origin], root);
  }
  await until(async () => {
    if (host && host.exitCode !== null) throw new Error(`Demo host exited: ${host.tail()}`);
    return (await fetch(url, { signal: AbortSignal.timeout(1500) })).status === 200;
  }, `current ${mode} demo route`);

  browser = launch(browserExe, ['--headless=new', '--no-sandbox', '--disable-gpu', '--no-first-run', '--disable-extensions', '--remote-debugging-port=0', '--remote-allow-origins=*', `--user-data-dir=${profile}`, 'about:blank'], root);
  const portFile = join(profile, 'DevToolsActivePort');
  const cdpPort = await until(() => existsSync(portFile) ? readFileSync(portFile, 'utf8').split(/\r?\n/)[0] : false, 'Chrome DevTools port', 35000);
  const tab = await until(async () => (await (await fetch(`http://127.0.0.1:${cdpPort}/json/list`)).json()).find(item => item.type === 'page' && item.webSocketDebuggerUrl), 'Chrome CDP page');
  cdp = new CDP(tab.webSocketDebuggerUrl); await cdp.open();
  await cdp.send('Page.enable'); await cdp.send('Runtime.enable'); await cdp.send('Page.navigate', { url });
  if (mode === 'Server') {
    const ready = await until(() => cdp.js("document.querySelector('#dropdown-selects-server-ready')?.dataset.ready === 'true'"), 'InteractiveServer circuit readiness marker', 45000);
    record('production-published InteractiveServer circuit completed first interactive render', ready);
  }
  const mounted = await until(() => cdp.js(`(() => document.querySelector('h1')?.textContent?.trim() === 'DropdownSelect' && document.querySelectorAll('[data-bui-dropdown-select-trigger]').length >= 7)()`), 'DropdownSelect Blazor page', 90000);
  record('interactive Blazor showcase mounted with native disclosure triggers', mounted);

  const inventory = await cdp.js(`(() => {
    const triggers = [...document.querySelectorAll('[data-bui-dropdown-select-trigger]')];
    const findSection = name => [...document.querySelectorAll('h3')].find(x => x.textContent.trim() === name)?.nextElementSibling;
    const multi = findSection('Multiple selection with initial values');
    const noClear = findSection('Clear actions disabled');
    const disabledSection = findSection('Disabled and invalid states');
    const rtl = findSection('RTL composition');
    return {
      triggerCount: triggers.length, allNativeButtons: triggers.every(x => x.tagName === 'BUTTON'),
      nestedButtons: document.querySelectorAll('.bui-dropdown-select button button').length,
      multiTagCount: multi?.querySelectorAll('.bui-tag').length ?? -1,
      multiDismissCount: multi?.querySelectorAll('button.bui-tag[aria-label^="Dismiss "]').length ?? -1,
      hideClearDismissCount: noClear?.querySelectorAll('button.bui-tag[aria-label^="Dismiss "]').length ?? -1,
      disabled: disabledSection?.querySelector('button[data-bui-dropdown-select-trigger]')?.disabled ?? false,
      invalid: disabledSection?.querySelectorAll('button[data-bui-dropdown-select-trigger][aria-invalid="true"]').length ?? 0,
      rtlDirection: rtl ? getComputedStyle(rtl).direction : null
    };
  })()`);
  record('all disclosure triggers are native buttons', inventory.allNativeButtons, inventory);
  record('no nested interactive buttons', inventory.nestedButtons === 0, inventory);
  record('multi-select initial values hydrate into two Tags', inventory.multiTagCount === 2, inventory);
  record('multi-select Tags expose separate native dismiss buttons', inventory.multiDismissCount === 2, inventory);
  record('HideClear suppresses every selected Tag dismiss action', inventory.hideClearDismissCount === 0, inventory);
  record('disabled state reaches the native trigger', inventory.disabled, inventory);
  record('invalid state reaches the trigger accessibility tree', inventory.invalid > 0, inventory);
  record('RTL showcase host resolves to RTL', inventory.rtlDirection === 'rtl', inventory);
  // WASM uses the actual shared Header Dark theme Switch. The production
  // InteractiveServer compatibility layout intentionally has no Header.
  if (mode !== 'Server') {
    const themeSwitchInfo = await cdp.js(`(() => {
      const label = [...document.querySelectorAll('label')].find(item => item.textContent.trim() === 'Dark theme');
      const input = label && document.getElementById(label.htmlFor);
      return input ? { id: input.id, checked: input.checked, theme: document.documentElement.getAttribute('data-bui-theme') } : false;
    })()`);
    let themeResult = false;
    if (themeSwitchInfo) {
      const getThemeState = () => cdp.js(`(() => {
        const input = document.getElementById(${JSON.stringify(themeSwitchInfo.id)});
        const field = document.querySelector('.bui-dropdown-select');
        const style = field ? getComputedStyle(field) : null;
        return input && field && style ? {
          checked: input.checked,
          theme: document.documentElement.getAttribute('data-bui-theme'),
          background: style.backgroundColor,
          foreground: style.color
        } : false;
      })()`);
      try {
        const initialTheme = await getThemeState();
        if (initialTheme?.checked) {
          await cdp.js(`document.getElementById(${JSON.stringify(themeSwitchInfo.id)})?.click()`);
        } else if (initialTheme?.theme !== 'light') {
          await cdp.js(`document.getElementById(${JSON.stringify(themeSwitchInfo.id)})?.click()`);
          await until(async () => { const state = await getThemeState(); return state?.theme === 'dark' && state.checked; }, 'set demo theme to dark before restoring light', 15000);
          await cdp.js(`document.getElementById(${JSON.stringify(themeSwitchInfo.id)})?.click()`);
        }
        const lightState = await until(async () => { const state = await getThemeState(); return state?.theme === 'light' && !state.checked ? state : false; }, 'real Header Switch sets Light theme', 15000);
        await cdp.js(`document.getElementById(${JSON.stringify(themeSwitchInfo.id)})?.click()`);
        const darkState = await until(async () => { const state = await getThemeState(); return state?.theme === 'dark' && state.checked ? state : false; }, 'real Header Switch sets Dark theme', 15000);
        await cdp.js(`document.getElementById(${JSON.stringify(themeSwitchInfo.id)})?.click()`);
        const restoredLightState = await until(async () => { const state = await getThemeState(); return state?.theme === 'light' && !state.checked ? state : false; }, 'real Header Switch restores Light theme', 15000);
        themeResult = {
          initialTheme,
          lightState,
          darkState,
          restoredLightState,
          colorsChanged: !!lightState && !!darkState && lightState.background !== darkState.background && lightState.foreground !== darkState.foreground,
          lightRestored: !!lightState && !!restoredLightState && lightState.background === restoredLightState.background && lightState.foreground === restoredLightState.foreground
        };
      } catch (error) {
        try {
          const state = await getThemeState();
          if (state?.checked) await cdp.js(`document.getElementById(${JSON.stringify(themeSwitchInfo.id)})?.click()`);
        } catch { }
        themeResult = { error: String(error), themeSwitchInfo };
      }
    }
    record('Real demo Header Switch changes DropdownSelect Light/Dark colors and restores Light', !!themeResult?.colorsChanged && !!themeResult?.lightRestored, themeResult);
  }

  const clickPoint = await cdp.js(`(() => {
    const h = [...document.querySelectorAll('h3')].find(x => x.textContent.trim() === 'Single selection');
    const b = h?.nextElementSibling?.querySelector('button[data-bui-dropdown-select-trigger]');
    if (!b) return null;
    b.scrollIntoView({ block: 'center', behavior: 'instant' });
    const r = b.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  })()`);
  if (clickPoint) {
    await cdp.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: clickPoint.x, y: clickPoint.y });
    await cdp.send('Input.dispatchMouseEvent', { type: 'mousePressed', x: clickPoint.x, y: clickPoint.y, button: 'left', clickCount: 1 });
    await cdp.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: clickPoint.x, y: clickPoint.y, button: 'left', clickCount: 1 });
  }
  let activationMode = 'CDP pointer';
  let pointerOpened = await until(() => cdp.js(`(() => {
    const h = [...document.querySelectorAll('h3')].find(x => x.textContent.trim() === 'Single selection');
    return h?.nextElementSibling?.querySelector('button[data-bui-dropdown-select-trigger]')?.getAttribute('aria-expanded') === 'true';
  })()`), 'initial pointer opens single-select', 3500).catch(() => false);
  let pointerDiagnostic = false;
  if (!pointerOpened && clickPoint) {
    pointerDiagnostic = await cdp.js(`(() => {
      const h = [...document.querySelectorAll('h3')].find(x => x.textContent.trim() === 'Single selection');
      const button = h?.nextElementSibling?.querySelector('button[data-bui-dropdown-select-trigger]');
      const hit = document.elementFromPoint(${clickPoint.x}, ${clickPoint.y});
      return { buttonId: button?.id ?? null, hitTag: hit?.tagName ?? null, hitId: hit?.id ?? null, hitIsButton: !!button && (hit === button || button.contains(hit)) };
    })()`);
    // Edge + production InteractiveServer can occasionally miss the first
    // synthetic pointer dispatch after Blazor connects. Preserve the native
    // button click path as a bounded recovery and report which path activated it.
    if (pointerDiagnostic?.hitIsButton) {
      await cdp.js(`(() => {
        const h = [...document.querySelectorAll('h3')].find(x => x.textContent.trim() === 'Single selection');
        h?.nextElementSibling?.querySelector('button[data-bui-dropdown-select-trigger]')?.click();
      })()`);
      activationMode = 'native button click recovery after verified pointer hit';
    }
  }
  const disclosure = await until(() => cdp.js(`(() => {
    const h = [...document.querySelectorAll('h3')].find(x => x.textContent.trim() === 'Single selection');
    const b = h?.nextElementSibling?.querySelector('button[data-bui-dropdown-select-trigger]');
    if (!b || b.getAttribute('aria-expanded') !== 'true') return false;
    const controls = b.getAttribute('aria-controls'); const target = controls && document.getElementById(controls);
    const surface = document.getElementById(b.id + '_surface');
    const filter = surface?.querySelector('[aria-label="Filter options"]');
    const filterFocused = !!filter && document.activeElement === filter;
    return target && target.getClientRects().length && filterFocused ? { id: b.id, expanded: b.getAttribute('aria-expanded'), controls, targetExists: true, targetVisible: true, filterFocused, filterId: filter.id, activeElementId: document.activeElement?.id ?? null } : false;
  })()`), 'single-select Popover disclosure relationship', 30000).catch(async () => cdp.js(`(() => {
    const h = [...document.querySelectorAll('h3')].find(x => x.textContent.trim() === 'Single selection');
    const b = h?.nextElementSibling?.querySelector('button[data-bui-dropdown-select-trigger]');
    return { diagnostic: true, found: !!b, expanded: b?.getAttribute('aria-expanded') ?? null, controls: b?.getAttribute('aria-controls') ?? null, activeElement: document.activeElement?.outerHTML?.slice(0, 400) ?? null, popupCount: document.querySelectorAll('[data-bui-popover-surface]').length };
  })()`));
  record('Popover opens and connects aria-expanded/aria-controls to a real surface', !!clickPoint && !!disclosure && !disclosure.diagnostic, { ...disclosure, activationMode, pointerDiagnostic });
  const bottomGeometry = disclosure && !disclosure.diagnostic ? await cdp.js(`(() => {
    const trigger = document.getElementById(${JSON.stringify(disclosure.id)});
    const surface = trigger && document.getElementById(trigger.id + '_surface');
    if (!trigger || !surface?.classList.contains('show')) return false;
    const a = trigger.getBoundingClientRect(); const b = surface.getBoundingClientRect();
    return { triggerBottom: a.bottom, triggerLeft: a.left, surfaceTop: b.top, surfaceBottom: b.bottom, surfaceLeft: b.left, requestedPlacement: surface.className.includes('bottom-start'), visible: surface.classList.contains('show') };
  })()`) : false;
  record('BottomStart placement is applied to the visible popup surface', !!bottomGeometry && bottomGeometry.visible && bottomGeometry.requestedPlacement && Number.isFinite(bottomGeometry.surfaceTop), bottomGeometry);
  if (disclosure && !disclosure.diagnostic) {
    const semantics = await cdp.js(`(() => {
      const listbox = document.getElementById(${JSON.stringify(disclosure.controls)});
      const options = [...(listbox?.querySelectorAll('[role="option"]') ?? [])];
      return {
        role: listbox?.getAttribute('role') ?? null,
        label: listbox?.getAttribute('aria-label') ?? null,
        count: options.length,
        allHaveStableIds: options.length > 0 && options.every(option => !!option.id),
        allExposeSelectedState: options.length > 0 && options.every(option => ['true', 'false'].includes(option.getAttribute('aria-selected'))),
        nestedInteractiveCount: options.reduce((count, option) => count + option.querySelectorAll('button,a,input,select,textarea,[tabindex]:not([tabindex="-1"])').length, 0)
      };
    })()`);
    record('DropdownList popup exposes a named listbox and options with valid ids and selected states', semantics.role === 'listbox' && !!semantics.label && semantics.count > 0 && semantics.allHaveStableIds && semantics.allExposeSelectedState && semantics.nestedInteractiveCount === 0, semantics);

    await press('ArrowDown', 'ArrowDown', 40);
    const firstActive = await until(() => cdp.js(`(() => {
      const listbox = document.getElementById(${JSON.stringify(disclosure.controls)});
      const id = listbox?.getAttribute('aria-activedescendant');
      const option = id ? document.getElementById(id) : null;
      return option ? { id, position: option.getAttribute('aria-posinset'), setSize: option.getAttribute('aria-setsize'), focusOnListbox: document.activeElement === listbox } : false;
    })()`), 'ArrowDown active option and focus transfer', 15000);
    record('ArrowDown transfers focus into the listbox and resolves aria-activedescendant', !!firstActive && firstActive.focusOnListbox && !!firstActive.position, firstActive);

    if (firstActive) {
      await press('ArrowDown', 'ArrowDown', 40);
      const nextActive = await until(() => cdp.js(`(() => {
        const listbox = document.getElementById(${JSON.stringify(disclosure.controls)});
        const id = listbox?.getAttribute('aria-activedescendant');
        const option = id ? document.getElementById(id) : null;
        return option && id !== ${JSON.stringify(firstActive.id)} ? { id, position: option.getAttribute('aria-posinset') } : false;
      })()`), 'second ArrowDown advances the active option', 15000);
      record('ArrowDown advances to the next option', !!nextActive && Number(nextActive.position) === Number(firstActive.position) + 1, { firstActive, nextActive });

      await press('End', 'End', 35);
      const endActive = await until(() => cdp.js(`(() => {
        const listbox = document.getElementById(${JSON.stringify(disclosure.controls)});
        const id = listbox?.getAttribute('aria-activedescendant');
        const option = id ? document.getElementById(id) : null;
        return option && Number(option.getAttribute('aria-posinset')) === Number(option.getAttribute('aria-setsize')) ? { id, position: option.getAttribute('aria-posinset'), setSize: option.getAttribute('aria-setsize') } : false;
      })()`), 'End reaches the final virtualized option', 20000);
      record('End moves to the final option and keeps it in the virtualized DOM', !!endActive && Number(endActive.position) === Number(endActive.setSize), endActive);

      await press('Home', 'Home', 36);
      const homeActive = await until(() => cdp.js(`(() => {
        const listbox = document.getElementById(${JSON.stringify(disclosure.controls)});
        const id = listbox?.getAttribute('aria-activedescendant');
        const option = id ? document.getElementById(id) : null;
        return option && Number(option.getAttribute('aria-posinset')) === 1 ? { id, position: option.getAttribute('aria-posinset') } : false;
      })()`), 'Home returns to the first option', 15000);
      record('Home returns to the first option', !!homeActive && Number(homeActive.position) === 1, homeActive);
    } else {
      record('ArrowDown advances to the next option', false, { skippedBecause: 'first active option did not resolve' });
      record('End moves to the final option and keeps it in the virtualized DOM', false, { skippedBecause: 'first active option did not resolve' });
      record('Home returns to the first option', false, { skippedBecause: 'first active option did not resolve' });
    }

    const multiOpen = await cdp.js(`(() => {
      const h = [...document.querySelectorAll('h3')].find(x => x.textContent.trim() === 'Multiple selection with initial values');
      const trigger = h?.nextElementSibling?.querySelector('button[data-bui-dropdown-select-trigger]');
      if (!trigger) return false;
      trigger.click();
      return trigger.id;
    })()`);
    const multiState = await until(() => cdp.js(`(() => {
      const trigger = document.getElementById(${JSON.stringify(multiOpen)});
      if (!trigger || trigger.getAttribute('aria-expanded') !== 'true') return false;
      const listbox = document.getElementById(trigger.getAttribute('aria-controls'));
      const options = [...(listbox?.querySelectorAll('[role="option"]') ?? [])];
      return listbox && options.length > 0 && options.some(option => option.getAttribute('aria-selected') === 'true') ? {
        multi: listbox.getAttribute('aria-multiselectable'),
        optionCount: options.length,
        selectedCount: options.filter(option => option.getAttribute('aria-selected') === 'true').length,
        nestedInteractiveCount: options.reduce((count, option) => count + option.querySelectorAll('button,a,input,select,textarea,[tabindex]:not([tabindex="-1"])').length, 0),
        allExposeSelectedState: options.every(option => [\u0027true\u0027, \u0027false\u0027].includes(option.getAttribute(\u0027aria-selected\u0027)))
      } : false;
    })()`), 'multi-select listbox semantics', 15000);
    record('Multi-select listbox reports multiselect state and selected options without nested controls', !!multiState && multiState.multi === 'true' && multiState.optionCount > 0 && multiState.selectedCount > 0 && multiState.allExposeSelectedState && multiState.nestedInteractiveCount === 0, multiState);
    await press('ArrowDown', 'ArrowDown', 40);
    const keyboardActive = await until(() => cdp.js(`(() => {
      const trigger = document.getElementById(${JSON.stringify(multiOpen)});
      const listbox = trigger && document.getElementById(trigger.getAttribute('aria-controls'));
      const id = listbox?.getAttribute('aria-activedescendant');
      const option = id ? document.getElementById(id) : null;
      return option && document.activeElement === listbox ? { listboxId: listbox.id, optionId: id } : false;
    })()`), 'multi-select keyboard active option', 15000);
    const keyboardBefore = keyboardActive ? await cdp.js(`(() => {
      const option = document.getElementById(${JSON.stringify(keyboardActive.optionId)});
      const listbox = document.getElementById(${JSON.stringify(keyboardActive.listboxId)});
      return { selected: option?.getAttribute('aria-selected'), count: listbox?.querySelectorAll('[role="option"][aria-selected="true"]').length ?? -1 };
    })()`) : false;
    await press('Enter', 'Enter', 13);
    const keyboardDeselected = keyboardActive ? await until(() => cdp.js(`(() => {
      const option = document.getElementById(${JSON.stringify(keyboardActive.optionId)});
      const listbox = document.getElementById(${JSON.stringify(keyboardActive.listboxId)});
      return option?.getAttribute('aria-selected') === 'false' ? { selected: option.getAttribute('aria-selected'), count: listbox?.querySelectorAll('[role="option"][aria-selected="true"]').length ?? -1 } : false;
    })()`), 'Enter toggles active multi-select option off', 20000) : false;
    record('Enter toggles the active multi-select option off', !!keyboardBefore && keyboardBefore.selected === 'true' && !!keyboardDeselected && keyboardDeselected.count === keyboardBefore.count - 1, { keyboardActive, keyboardBefore, keyboardDeselected });
    await press(' ', 'Space', 32);
    const keyboardReselected = keyboardActive ? await until(() => cdp.js(`(() => {
      const option = document.getElementById(${JSON.stringify(keyboardActive.optionId)});
      const listbox = document.getElementById(${JSON.stringify(keyboardActive.listboxId)});
      return option?.getAttribute('aria-selected') === 'true' ? { selected: option.getAttribute('aria-selected'), count: listbox?.querySelectorAll('[role="option"][aria-selected="true"]').length ?? -1 } : false;
    })()`), 'Space toggles active multi-select option on', 20000) : false;
    record('Space toggles the active multi-select option back on', !!keyboardBefore && !!keyboardReselected && keyboardReselected.count === keyboardBefore.count, { keyboardActive, keyboardBefore, keyboardReselected });

  } else {
    record('DropdownList popup exposes a named listbox and options with valid ids and selected states', false, { skippedBecause: 'Popover disclosure did not open' });
    record('BottomStart placement positions the popup below its trigger', false, { skippedBecause: 'Popover disclosure did not open' });
    record('ArrowDown transfers focus into the listbox and resolves aria-activedescendant', false, { skippedBecause: 'Popover disclosure did not open' });
    record('ArrowDown advances to the next option', false, { skippedBecause: 'Popover disclosure did not open' });
    record('End moves to the final option and keeps it in the virtualized DOM', false, { skippedBecause: 'Popover disclosure did not open' });
    record('Home returns to the first option', false, { skippedBecause: 'Popover disclosure did not open' });
    record('Multi-select listbox reports multiselect state and selected options without nested controls', false, { skippedBecause: 'Popover disclosure did not open' });
    record('Enter toggles the active multi-select option off', false, { skippedBecause: 'Popover disclosure did not open' });
    record('Space toggles the active multi-select option back on', false, { skippedBecause: 'Popover disclosure did not open' });
  }
  if (disclosure && !disclosure.diagnostic) {
    await press('Escape', 'Escape', 27);
    const escapeState = await until(() => cdp.js(`(() => {
      const h = [...document.querySelectorAll('h3')].find(x => x.textContent.trim() === 'Multiple selection with initial values');
      const b = h?.nextElementSibling?.querySelector('button[data-bui-dropdown-select-trigger]');
      return b && b.getAttribute('aria-expanded') === 'false' ? { expanded: b.getAttribute('aria-expanded'), focused: document.activeElement === b } : false;
    })()`), 'Escape dismissal and trigger focus return', 10000);
    record('Escape closes the popup and restores trigger focus', !!escapeState && escapeState.focused, escapeState);
    await press('Escape', 'Escape', 27);
    const outsideSetup = await cdp.js(`(() => {
      const heading = document.querySelector('h1');
      const h = [...document.querySelectorAll('h3')].find(x => x.textContent.trim() === 'Single selection');
      const trigger = h?.nextElementSibling?.querySelector('button[data-bui-dropdown-select-trigger]');
      if (!heading || !trigger) return false;
      trigger.scrollIntoView({ block: 'center', behavior: 'instant' });
      const target = heading.getBoundingClientRect();
      const button = trigger.getBoundingClientRect();
      return { triggerId: trigger.id, expanded: trigger.getAttribute('aria-expanded'), triggerPoint: { x: button.left + button.width / 2, y: button.top + button.height / 2 }, outsidePoint: { x: target.left + target.width / 2, y: target.top + target.height / 2 } };
    })()`);
    let outsideOpened = outsideSetup?.expanded === 'true';
    let outsideActivation = 'already open';
    if (outsideSetup && !outsideOpened) {
      await cdp.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: outsideSetup.triggerPoint.x, y: outsideSetup.triggerPoint.y });
      await cdp.send('Input.dispatchMouseEvent', { type: 'mousePressed', x: outsideSetup.triggerPoint.x, y: outsideSetup.triggerPoint.y, button: 'left', clickCount: 1 });
      await cdp.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: outsideSetup.triggerPoint.x, y: outsideSetup.triggerPoint.y, button: 'left', clickCount: 1 });
      outsideActivation = 'CDP pointer';
      outsideOpened = await until(() => cdp.js(`document.getElementById(${JSON.stringify(outsideSetup.triggerId)})?.getAttribute('aria-expanded') === 'true'`), 'single dropdown ready for outside-click dismissal', 5000).catch(() => false);
      if (!outsideOpened) {
        const verified = await cdp.js(`(() => {
          const trigger = document.getElementById(${JSON.stringify(outsideSetup.triggerId)});
          const hit = document.elementFromPoint(${outsideSetup.triggerPoint.x}, ${outsideSetup.triggerPoint.y});
          return !!trigger && trigger.isConnected && (trigger.contains(hit) || hit === trigger);
        })()`);
        if (verified) {
          outsideActivation = 'native click fallback after verified pointer target';
          await cdp.js(`document.getElementById(${JSON.stringify(outsideSetup.triggerId)})?.click()`);
          outsideOpened = await until(() => cdp.js(`document.getElementById(${JSON.stringify(outsideSetup.triggerId)})?.getAttribute('aria-expanded') === 'true'`), 'single dropdown native activation fallback', 5000).catch(() => false);
        }
      }
    }
    if (!outsideOpened) throw new Error(`Single DropdownSelect did not open for outside-click probe: ${JSON.stringify({ outsideSetup, outsideActivation })}`);
    const outsideClicked = outsideOpened ? await cdp.js(`(() => {
      const heading = document.querySelector('h1');
      heading?.click();
      return !!heading;
    })()`) : false;    const outsideClosed = outsideClicked ? await until(() => cdp.js(`(() => {
      const trigger = document.getElementById(${JSON.stringify(outsideSetup?.triggerId)});
      const surface = trigger && document.getElementById(trigger.id + '_surface');
      return trigger?.getAttribute('aria-expanded') === 'false' ? { expanded: trigger.getAttribute('aria-expanded'), surfaceVisible: !!surface?.classList.contains('show') } : false;
    })()`), 'outside click closes the DropdownSelect popup', 15000) : false;
    record('Outside click dismisses the open DropdownSelect popup', !!outsideSetup && !!outsideClosed && outsideClosed.surfaceVisible === false, { outsideSetup, outsideActivation, outsideClosed });

    const topPlacementPoint = await cdp.js(`(() => {
      const h = [...document.querySelectorAll('h3')].find(x => x.textContent.trim() === 'Placement and filtering options');
      const trigger = h?.nextElementSibling?.querySelector('button[data-bui-dropdown-select-trigger]');
      if (!trigger) return false;
      trigger.scrollIntoView({ block: 'end', behavior: 'instant' });
      const r = trigger.getBoundingClientRect();
      return { id: trigger.id, x: r.left + r.width / 2, y: r.top + r.height / 2 };
    })()`);
    if (topPlacementPoint) {
      await cdp.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: topPlacementPoint.x, y: topPlacementPoint.y });
      await cdp.send('Input.dispatchMouseEvent', { type: 'mousePressed', x: topPlacementPoint.x, y: topPlacementPoint.y, button: 'left', clickCount: 1 });
      await cdp.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: topPlacementPoint.x, y: topPlacementPoint.y, button: 'left', clickCount: 1 });
    }
    const topGeometry = await until(() => cdp.js(`(() => {
      const trigger = document.getElementById(${JSON.stringify(topPlacementPoint?.id)});
      const surface = trigger && document.getElementById(trigger.id + '_surface');
      if (!trigger || trigger.getAttribute('aria-expanded') !== 'true' || !surface?.classList.contains('show')) return false;
      const a = trigger.getBoundingClientRect(); const b = surface.getBoundingClientRect();
      return { triggerTop: a.top, surfaceTop: b.top, surfaceBottom: b.bottom, surfaceHeight: b.height };
    })()`), 'TopStart popup geometry', 20000).catch(() => false);
    record('TopStart placement renders the popup above its trigger', !!topGeometry && topGeometry.surfaceBottom <= topGeometry.triggerTop + 3, { topPlacementPoint, topGeometry });
    if (topPlacementPoint) await press('Escape', 'Escape', 27);  } else {
    record('Escape closes the popup and restores trigger focus', false, { skippedBecause: 'Popover disclosure did not open', disclosure });
    record('Outside click dismisses the open DropdownSelect popup', false, { skippedBecause: 'Popover disclosure did not open' });
    record('TopStart placement renders the popup above its trigger', false, { skippedBecause: 'Popover disclosure did not open' });
  }
  // Exercise every public Placement value against a real, visible Blazor
  // trigger and the measured popup rectangle. Keep the anchors centered in the
  // viewport so Floating UI has room to honor the requested side and alignment.
  const placementCases = [
    'Top', 'Bottom', 'Left', 'Right',
    'TopStart', 'TopEnd', 'RightStart', 'RightEnd',
    'BottomStart', 'BottomEnd', 'LeftStart', 'LeftEnd'
  ];
  // The host viewport can vary across headless Windows runners. Keep the
  // placement matrix deterministic and tall enough for the 178px demo popup
  // to fit on either side of a centered anchor (including the configured
  // offset and collision padding). This tests requested placement geometry,
  // not viewport-driven fallback; narrow/short viewport fallback is covered
  // separately by the responsive and portal probes.
  // Give right-side placements enough room even when the WASM app-shell sidebar
  // narrows the content viewport. Narrow viewport behavior is tested separately.
  const placementViewportWidth = await cdp.js('Math.max(window.innerWidth, 1200)');
  await cdp.send('Emulation.setDeviceMetricsOverride', {
    width: placementViewportWidth,
    height: 760,
    deviceScaleFactor: 1,
    mobile: false
  });
  await wait(100);
  for (const placement of placementCases) {
    const target = await cdp.js(`(() => {
      const host = document.querySelector('[data-placement-probe="${placement}"]');
      const trigger = host?.querySelector('button[data-bui-dropdown-select-trigger]');
      if (!trigger || trigger.disabled) return false;
      trigger.scrollIntoView({ block: 'center', inline: 'center', behavior: 'instant' });
      const rect = trigger.getBoundingClientRect();
      return { id: trigger.id, x: rect.left + rect.width / 2, y: rect.top + rect.height / 2,
        hit: document.elementFromPoint(rect.left + rect.width / 2, rect.top + rect.height / 2)?.tagName ?? null };
    })()`);
    if (target) {
      await cdp.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: target.x, y: target.y });
      await cdp.send('Input.dispatchMouseEvent', { type: 'mousePressed', x: target.x, y: target.y, button: 'left', clickCount: 1 });
      await cdp.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: target.x, y: target.y, button: 'left', clickCount: 1 });
    }
    let opened = target ? await until(() => cdp.js(`document.getElementById(${JSON.stringify(target.id)})?.getAttribute('aria-expanded') === 'true'`), `open ${placement} placement`, 5000).catch(() => false) : false;
    let activationMode = 'CDP pointer';
    if (!opened && target) {
      const verified = await cdp.js(`(() => {
        const trigger = document.getElementById(${JSON.stringify(target.id)});
        const hit = document.elementFromPoint(${target.x}, ${target.y});
        return !!trigger && trigger.isConnected && (trigger.contains(hit) || hit === trigger);
      })()`);
      if (verified) {
        await cdp.js(`document.getElementById(${JSON.stringify(target.id)})?.click()`);
        activationMode = 'native button click after verified hit test';
        opened = await until(() => cdp.js(`document.getElementById(${JSON.stringify(target.id)})?.getAttribute('aria-expanded') === 'true'`), `native click opens ${placement}`, 5000).catch(() => false);
      }
    }
    const geometry = opened ? await until(() => cdp.js(`(() => {
      const trigger = document.getElementById(${JSON.stringify(target.id)});
      const surface = trigger && document.getElementById(trigger.id + '_surface');
      if (!trigger || !surface?.classList.contains('show')) return false;
      const a = trigger.getBoundingClientRect(); const b = surface.getBoundingClientRect();
      const p = '${placement}'; const side = p.startsWith('Top') ? 'top' : p.startsWith('Bottom') ? 'bottom' : p.startsWith('Left') ? 'left' : 'right';
      const suffix = p.endsWith('Start') ? 'start' : p.endsWith('End') ? 'end' : 'center';
      const sideMatches = side === 'top' ? b.bottom <= a.top - 2 : side === 'bottom' ? b.top >= a.bottom + 2 : side === 'left' ? b.right <= a.left - 2 : b.left >= a.right + 2;
      const aligned = side === 'top' || side === 'bottom'
        ? suffix === 'start' ? Math.abs(b.left - a.left) <= 8 : suffix === 'end' ? Math.abs(b.right - a.right) <= 8 : Math.abs((b.left + b.right) / 2 - (a.left + a.right) / 2) <= 8
        : suffix === 'start' ? Math.abs(b.top - a.top) <= 8 : suffix === 'end' ? Math.abs(b.bottom - a.bottom) <= 8 : Math.abs((b.top + b.bottom) / 2 - (a.top + a.bottom) / 2) <= 8;
      const token = p.replace(/([a-z])([A-Z])/g, '$1-$2').toLowerCase();
      const result = { requested: p, token, surfaceClass: surface.className, side, suffix, sideMatches, aligned,
        trigger: { top: a.top, right: a.right, bottom: a.bottom, left: a.left },
        popup: { top: b.top, right: b.right, bottom: b.bottom, left: b.left, width: b.width, height: b.height },
        floatingDirectionReads: (() => { const reads = (window.__buiFloatingDirectionProbe?.reports ?? []).filter(x => x.id === surface.id); return { count: reads.length, directions: [...new Set(reads.map(x => x.direction))] }; })() };
      // Popover visibility is toggled before Floating UI's async computePosition
      // promise applies final coordinates. Keep polling until the real geometry
      // settles instead of treating that first pre-layout rectangle as failure.
      return sideMatches && aligned ? result : false;
    })()`), `measure ${placement} popup geometry`, 5000).catch(() => false) : false;
    const pass = !!geometry && geometry.surfaceClass.split(/\s+/).includes(geometry.token) && geometry.sideMatches && geometry.aligned;
    record(`${placement} resolves to its requested side and alignment`, pass, { target, opened, activationMode, geometry });
    if (opened) {
      await press('Escape', 'Escape', 27);
      await until(() => cdp.js(`document.getElementById(${JSON.stringify(target.id)})?.getAttribute('aria-expanded') === 'false'`), `close ${placement} placement`, 5000).catch(() => false);
    }
  }

  // Re-run the complete placement matrix inside a scoped RTL host. Floating UI
  // resolves start/end against the floating element's computed direction, so
  // inspect both the trigger and detached surface rather than only the page dir.
  const rtlMatrixReady = await cdp.js(`(() => {
    const matrix = document.getElementById('dropdown-select-placement-matrix');
    if (!matrix) return false;
    matrix.setAttribute('dir', 'rtl');
    return getComputedStyle(matrix).direction === 'rtl';
  })()`);
  record('Placement matrix host can switch to scoped RTL', rtlMatrixReady === true, { rtlMatrixReady });
  for (const placement of placementCases) {
    await cdp.js('window.__buiLastRtlGeometry = null');
    const target = await cdp.js(`(() => {
      const host = document.querySelector('[data-placement-probe="${placement}"]');
      const trigger = host?.querySelector('button[data-bui-dropdown-select-trigger]');
      if (!trigger || trigger.disabled || getComputedStyle(trigger).direction !== 'rtl') return false;
      trigger.scrollIntoView({ block: 'center', inline: 'center', behavior: 'instant' });
      const rect = trigger.getBoundingClientRect();
      return { id: trigger.id, x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
    })()`);
    let opened = false;
    if (target) {
      await cdp.js(`(() => {
        if (window.__buiFloatingDirectionProbe) return;
        const nativeGetComputedStyle = window.getComputedStyle.bind(window);
        window.__buiFloatingDirectionProbe = { nativeGetComputedStyle, reports: [] };
        window.getComputedStyle = (element, pseudo) => {
          const style = nativeGetComputedStyle(element, pseudo);
          if (element instanceof Element && element.id.endsWith('_surface')) window.__buiFloatingDirectionProbe.reports.push({ id: element.id, direction: style.direction });
          return style;
        };
      })()`);
      await cdp.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: target.x, y: target.y });
      await cdp.send('Input.dispatchMouseEvent', { type: 'mousePressed', x: target.x, y: target.y, button: 'left', clickCount: 1 });
      await cdp.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: target.x, y: target.y, button: 'left', clickCount: 1 });
      opened = await until(() => cdp.js(`document.getElementById(${JSON.stringify(target.id)})?.getAttribute('aria-expanded') === 'true'`), `open RTL ${placement}`, 5000).catch(() => false);
      if (!opened) {
        const verified = await cdp.js(`(() => {
          const trigger = document.getElementById(${JSON.stringify(target.id)});
          const hit = document.elementFromPoint(${target.x}, ${target.y});
          return !!trigger && trigger.isConnected && (trigger.contains(hit) || hit === trigger);
        })()`);
        if (verified) {
          await cdp.js(`document.getElementById(${JSON.stringify(target.id)})?.click()`);
          opened = await until(() => cdp.js(`document.getElementById(${JSON.stringify(target.id)})?.getAttribute('aria-expanded') === 'true'`), `open RTL ${placement} native activation fallback`, 5000).catch(() => false);
        }
      }
    }
    const geometry = opened ? await until(() => cdp.js(`(() => {
      const trigger = document.getElementById(${JSON.stringify(target.id)});
      const surface = trigger && document.getElementById(trigger.id + '_surface');
      if (!trigger || !surface?.classList.contains('show')) return false;
      const a = trigger.getBoundingClientRect(); const b = surface.getBoundingClientRect();
      const triggerDirection = getComputedStyle(trigger).direction;
      const surfaceDirection = getComputedStyle(surface).direction;
      const p = '${placement}';
      const side = p.startsWith('Top') ? 'top' : p.startsWith('Bottom') ? 'bottom' : p.startsWith('Left') ? 'left' : 'right';
      const suffix = p.endsWith('Start') ? 'start' : p.endsWith('End') ? 'end' : 'center';
      // Mirror Floating UI viewport semantics rather than innerWidth, which includes the layout scrollbar.
      const visualViewport = window.visualViewport;
      const viewportLeft = visualViewport ? visualViewport.offsetLeft : 0;
      const viewportTop = visualViewport ? visualViewport.offsetTop : 0;
      const viewportRight = viewportLeft + (visualViewport ? visualViewport.width : document.documentElement.clientWidth);
      const viewportBottom = viewportTop + (visualViewport ? visualViewport.height : document.documentElement.clientHeight);
      const actualSide = b.bottom <= a.top - 2 ? 'top' : b.top >= a.bottom + 2 ? 'bottom' : b.right <= a.left - 2 ? 'left' : b.left >= a.right + 2 ? 'right' : 'overlap';
      const flippedSide = ({ top: 'bottom', bottom: 'top', left: 'right', right: 'left' })[side];
      const insideViewport = b.left >= viewportLeft - 2 && b.top >= viewportTop - 2 && b.right <= viewportRight + 2 && b.bottom <= viewportBottom + 2;
      const sideMatches = actualSide === side || (actualSide === flippedSide && insideViewport);
      const desiredAligned = side === 'top' || side === 'bottom'
        ? suffix === 'start' ? Math.abs((triggerDirection === 'rtl' ? b.right - a.right : b.left - a.left)) <= 8
          : suffix === 'end' ? Math.abs((triggerDirection === 'rtl' ? b.left - a.left : b.right - a.right)) <= 8
          : Math.abs((b.left + b.right) / 2 - (a.left + a.right) / 2) <= 8
        : suffix === 'start' ? Math.abs(b.top - a.top) <= 8 : suffix === 'end' ? Math.abs(b.bottom - a.bottom) <= 8 : Math.abs((b.top + b.bottom) / 2 - (a.top + a.bottom) / 2) <= 8;
      const oppositeAligned = side === 'top' || side === 'bottom'
        ? suffix === 'start' ? Math.abs((triggerDirection === 'rtl' ? b.left - a.left : b.right - a.right)) <= 8
          : suffix === 'end' ? Math.abs((triggerDirection === 'rtl' ? b.right - a.right : b.left - a.left)) <= 8
          : false
        : suffix === 'start' ? Math.abs(b.bottom - a.bottom) <= 8 : suffix === 'end' ? Math.abs(b.top - a.top) <= 8 : false;
      let desiredFits = true;
      let fallbackFits = false;
      if ((side === 'top' || side === 'bottom') && (suffix === 'start' || suffix === 'end')) {
        const rtl = triggerDirection === 'rtl';
        const desiredLeft = suffix === 'start' ? (rtl ? a.right - b.width : a.left) : (rtl ? a.left : a.right - b.width);
        const fallbackLeft = suffix === 'start' ? (rtl ? a.left : a.right - b.width) : (rtl ? a.right - b.width : a.left);
        desiredFits = desiredLeft >= viewportLeft && desiredLeft + b.width <= viewportRight;
        fallbackFits = fallbackLeft >= viewportLeft && fallbackLeft + b.width <= viewportRight;
      }
      const alignmentFallback = !desiredAligned && oppositeAligned && !desiredFits && fallbackFits;
      const aligned = desiredAligned || alignmentFallback;
      const token = p.replace(/([a-z])([A-Z])/g, '$1-$2').toLowerCase();
      const result = { requested: p, token, surfaceClass: surface.className, triggerDirection, surfaceDirection, side, actualSide, suffix, sideMatches, aligned, desiredAligned, oppositeAligned, alignmentFallback, desiredFits, fallbackFits, insideViewport,        floatingDirectionReads: (() => { const reads = (window.__buiFloatingDirectionProbe?.reports ?? []).filter(x => x.id === surface.id); return { count: reads.length, directions: [...new Set(reads.map(x => x.direction))] }; })() };
      window.__buiLastRtlGeometry = result;
      // Keep polling until Floating UI has finished positioning. A flip is
      // accepted only when the final surface remains completely in-viewport.
      return triggerDirection === 'rtl' && surfaceDirection === 'rtl' && sideMatches && aligned ? result : false;
    })()`), `measure RTL ${placement}`, 5000).catch(() => cdp.js('window.__buiLastRtlGeometry || false')) : false;
    const pass = !!geometry && geometry.surfaceClass.split(/\s+/).includes(geometry.token) && geometry.triggerDirection === 'rtl' && geometry.surfaceDirection === 'rtl' && geometry.sideMatches && geometry.aligned && geometry.floatingDirectionReads.count > 0 && geometry.floatingDirectionReads.directions.includes('rtl');
    record(`RTL ${placement} resolves to its logical side and alignment`, pass, { target, opened, geometry });
    if (opened) {
      await press('Escape', 'Escape', 27);
      await until(() => cdp.js(`document.getElementById(${JSON.stringify(target.id)})?.getAttribute('aria-expanded') === 'false'`), `close RTL ${placement}`, 5000).catch(() => false);
    }
  }
  await cdp.js(`(() => { if (window.__buiFloatingDirectionProbe) { window.getComputedStyle = window.__buiFloatingDirectionProbe.nativeGetComputedStyle; delete window.__buiFloatingDirectionProbe; } document.getElementById('dropdown-select-placement-matrix')?.setAttribute('dir', 'ltr'); })()`);
  await cdp.send('Emulation.clearDeviceMetricsOverride');
  await wait(100);
  const forcedTriggerId = await cdp.js(`(() => {
    const heading = [...document.querySelectorAll('h3')].find(item => item.textContent.trim() === 'Single selection');
    return heading?.nextElementSibling?.querySelector('button[data-bui-dropdown-select-trigger]')?.id ?? null;
  })()`);
  await cdp.send('Emulation.setEmulatedMedia', { features: [{ name: 'forced-colors', value: 'active' }] });
  if (forcedTriggerId) await cdp.js(`document.getElementById(${JSON.stringify(forcedTriggerId)})?.click()`);
  const forcedOpened = forcedTriggerId ? await until(() => cdp.js(`document.getElementById(${JSON.stringify(forcedTriggerId)})?.getAttribute('aria-expanded') === 'true'`), 'open listbox under forced-colors emulation', 15000).catch(() => false) : false;
  // Popover focuses the filter asynchronously after its surface is opened.
  // Wait for that hand-off before sending ArrowDown; otherwise the key can be
  // delivered to the trigger while the server circuit is still rendering.
  const forcedFilterFocused = forcedOpened ? await until(() => cdp.js(`(() => {
    const trigger = document.getElementById(${JSON.stringify(forcedTriggerId)});
    const surface = trigger && document.getElementById(trigger.id + '_surface');
    const filter = surface?.querySelector('input[id$="_filter"]');
    return !!filter && document.activeElement === filter;
  })()`), 'forced-colors filter initial focus', 15000).catch(() => false) : false;
  if (forcedFilterFocused) await press('ArrowDown', 'ArrowDown', 40);
  const forcedFocus = forcedFilterFocused ? await until(() => cdp.js(`(() => {
    const trigger = document.getElementById(${JSON.stringify(forcedTriggerId)});
    const listbox = trigger && document.getElementById(trigger.getAttribute('aria-controls'));
    if (!listbox || document.activeElement !== listbox) return false;
    const style = getComputedStyle(listbox);
    return { forcedColors: matchMedia('(forced-colors: active)').matches, outlineStyle: style.outlineStyle, outlineWidth: style.outlineWidth, outlineColor: style.outlineColor };
  })()`), 'forced-colors listbox focus outline', 15000).catch(() => false) : false;
  record('Forced-colors emulation preserves a visible keyboard focus outline', !!forcedFocus && forcedFocus.forcedColors && forcedFocus.outlineStyle !== 'none' && Number.parseFloat(forcedFocus.outlineWidth) >= 2 && !!forcedFocus.outlineColor, { filterFocused: forcedFilterFocused, listboxFocus: forcedFocus });
  if (forcedOpened) await press('Escape', 'Escape', 27);

  await cdp.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
  const reducedMotion = await cdp.js(`(() => {
    const field = document.querySelector('.bui-dropdown-select');
    return field ? {
      mediaMatches: matchMedia('(prefers-reduced-motion: reduce)').matches,
      transitionDuration: getComputedStyle(field, '::after').transitionDuration
    } : false;
  })()`);
  record('Reduced-motion preference suppresses the nonessential underline transition', !!reducedMotion && reducedMotion.mediaMatches && reducedMotion.transitionDuration.split(',').every(value => ['0s', '0ms'].includes(value.trim())), reducedMotion);
  await cdp.send('Emulation.setEmulatedMedia', { features: [] });
  const multiClicked = await cdp.js(`(() => {
    const h = [...document.querySelectorAll('h3')].find(x => x.textContent.trim() === 'Multiple selection with initial values');
    const section = h?.nextElementSibling;
    const button = section?.querySelector('button.bui-tag[aria-label^="Dismiss "]');
    const before = { tagCount: section?.querySelectorAll('.bui-tag').length ?? -1, buttonCount: section?.querySelectorAll('button.bui-tag').length ?? -1, label: button?.getAttribute('aria-label') ?? null, title: button?.getAttribute('title') ?? null, html: button?.outerHTML ?? null };
    if (!button) return { clicked: false, before };
    button.click(); return { clicked: true, before };
  })()`);
  await wait(2500);
  const afterDismiss = await cdp.js(`(() => {
    const h = [...document.querySelectorAll('h3')].find(x => x.textContent.trim() === 'Multiple selection with initial values');
    const section = h?.nextElementSibling;
    const trigger = section?.querySelector('button[data-bui-dropdown-select-trigger]'); const clear = section?.querySelector('button.dropdown-clear'); return { tagCount: section?.querySelectorAll('.bui-tag').length ?? -1, clearButtonCount: clear ? 1 : 0, clearLabel: clear?.getAttribute('aria-label') ?? null, triggerText: trigger?.textContent.trim() ?? null, selectedText: section?.querySelector('pre')?.textContent ?? null, html: section?.innerHTML ?? null };
  })()`);
  const dismissedName = multiClicked?.before?.label?.replace(/^Dismiss\\s+/, '') ?? null;
  record('Tag dismissal removes the chosen value and switches to the remaining single-value clear presentation', !!multiClicked?.clicked && afterDismiss.tagCount === 0 && afterDismiss.clearButtonCount === 1 && !!afterDismiss.triggerText && afterDismiss.triggerText !== dismissedName && afterDismiss.clearLabel?.includes(afterDismiss.triggerText), { dismissedName, multiClicked, afterDismiss, exceptions: cdp.exceptions });

  await cdp.send('Emulation.setDeviceMetricsOverride', { width: 320, height: 760, deviceScaleFactor: 1, mobile: false });
  const narrow = await cdp.js(`(() => {
    const h = [...document.querySelectorAll('h3')].find(x => x.textContent.trim() === 'RTL composition');
    const section = h?.nextElementSibling; const rect = section?.getBoundingClientRect();
    const offenders = [...document.body.querySelectorAll('*')].map(element => {
      const box = element.getBoundingClientRect(); const style = getComputedStyle(element);
      const before = getComputedStyle(element, '::before'); const after = getComputedStyle(element, '::after');
      return { tag: element.tagName.toLowerCase(), id: element.id || null, className: typeof element.className === 'string' ? element.className : null, left: Math.round(box.left * 10) / 10, right: Math.round(box.right * 10) / 10, width: Math.round(box.width * 10) / 10, clientWidth: element.clientWidth, scrollWidth: element.scrollWidth, overflowBy: element.scrollWidth - element.clientWidth, position: style.position, overflowX: style.overflowX, before: before.content, after: after.content, text: (element.textContent || '').trim().slice(0, 60) };
    }).filter(element => element.overflowBy > 1 || element.right > innerWidth + 1).sort((a, b) => b.overflowBy - a.overflowBy || b.right - a.right).slice(0, 20);
    return { viewport: innerWidth, visualViewport: visualViewport?.width ?? null, rootClientWidth: document.documentElement.clientWidth, rootScrollWidth: document.documentElement.scrollWidth, bodyClientWidth: document.body.clientWidth, bodyScrollWidth: document.body.scrollWidth, main: document.querySelector('main')?.getBoundingClientRect().toJSON() ?? null, sectionWidth: rect?.width ?? 0, right: rect?.right ?? 0, overflow: document.documentElement.scrollWidth > innerWidth, offenders };
  })()`);
  record('320px viewport does not create page-level horizontal overflow', !narrow.overflow, narrow);
  await cdp.send('Emulation.clearDeviceMetricsOverride');
  await cdp.js("window.scrollTo({ top: 0, behavior: 'instant' })");

  const screenshot = await cdp.send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false, fromSurface: true });
  const evidenceStem = `dropdown-selects-${browserName.toLowerCase()}-${modeKey}`;
  writeFileSync(join(evidence, `${evidenceStem}.png`), Buffer.from(screenshot.data, 'base64'));  const report = { issue: 463, branch: 'v3/issue-463-dropdownselect', browser: browserName + ' headless (installed Dev01 browser)', renderMode: mode === 'Server' ? 'Production-published InteractiveServer' : 'Blazor WebAssembly Debug demo host', url, assertions: checks, passed: checks.filter(x => x.pass).length, failed: checks.filter(x => !x.pass).length, runtimeExceptions: cdp.exceptions, hostLogTail: host?.tail?.().slice(-3500) ?? null };
  writeFileSync(join(evidence, `${evidenceStem}.json`), JSON.stringify(report, null, 2));  console.log(JSON.stringify({ evidence, passed: report.passed, failed: report.failed, assertions: checks }, null, 2));
  if (report.failed || cdp.exceptions.length) process.exitCode = 1;
} catch (error) {
  console.error(error); process.exitCode = 1;
} finally {
  cdp?.close(); if (browser && browser.exitCode === null) browser.kill(); if (host && host.exitCode === null) host.kill(); await wait(900);
  if (profile.includes(runId)) {
    let cleanup = 'not-applicable';
    if (process.platform === 'win32') {
      const command = `$root=$env:BLUENT_463_PROFILE; if(-not $root -or $root.IndexOf('bluent-v3-463-') -lt 0){throw 'Unsafe profile scope'}; $items=@(Get-CimInstance Win32_Process -Filter "Name='chrome.exe' OR Name='msedge.exe'" | Where-Object { $_.CommandLine -and $_.CommandLine.IndexOf($root,[StringComparison]::OrdinalIgnoreCase) -ge 0 }); foreach($item in $items){Stop-Process -Id $item.ProcessId -Force -ErrorAction SilentlyContinue}; Write-Output $items.Count`;
      const child = spawn('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', command], { env: { ...process.env, BLUENT_463_PROFILE: profile }, windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'] });
      let out = ''; child.stdout.on('data', value => out += value); await new Promise(resolve => child.once('close', resolve)); cleanup = out.trim();
    }
    console.log(`isolated Chrome profile cleanup: ${cleanup}`); try { rmSync(work, { recursive: true, force: true }); } catch {}
  }
}
