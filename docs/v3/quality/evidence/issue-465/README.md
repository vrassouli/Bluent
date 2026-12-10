# TabList #465 — current local browser evidence

- Branch: `v3/issue-465-tablist`
- Source commit: `f257262aad3e35565c98b682eeae06d2324ef0dc` (component and browser-evidence commit; documentation follows in a later commit)
- Browser: Chrome headless via DevTools Protocol on MacBook3
- TabList host: local Blazor WebAssembly Debug host using the root base path; route `/components/tablists`
- TabList captured: `2026-12-10T10:07:28.668Z`
- Result: **35/35 assertions passed; 0 failed**

## Base synchronization and current-merge validation — 2026-12-10

The TabList task branch was synchronized with the then-current `bluent-v3` head (`2335279a`, BreadcrumbItem #511) in merge commit `f79667be`. The merge preserves the BreadcrumbItem implementation, demo, docs, migration M54, tests and native-browser evidence alongside TabList M53. The generated component CSS was rebuilt from the combined SCSS inputs; both the unminified and minified bundles contain the TabList and Breadcrumb selectors and no merge markers.

Validation on the merged source `f79667be` / local MacBook3 workspace:

- Release solution build with warnings as errors: **0 warnings / 0 errors**.
- Full Release solution suite: **522/522 passed**.
- Focused TabList renderer semantics: **7/7 passed**.
- Quality-gate Python contract suite: **51/51 passed**.
- v3 quality source gate, docs contract and Skills contract: **PASS (0 findings / 0 errors)**; Markdown links checked across **351 files**.
- Fresh Chrome / actual local Blazor WebAssembly route probe: **35/35 assertions passed**, 0 browser runtime/console/HTTP errors. Pointer trigger and overflow MenuItem activation both used **CDP pointer input**; no DOM-click fallback was used.
- The regenerated `components.css` and `bluent.ui.components.min.css` contain both `.bui-tab-list` and `.bui-breadcrumb` styles and zero conflict markers.

Native Windows High Contrast Black/White and NVDA evidence remains tied to the exact TabList source commit `4916d47db38cfeff0d920270318929b3072ebdd5` (the merge did not change TabList implementation files). Each native theme run passed 35/35, and NVDA 2026.3.2 speech events/transcript were captured. The host had no audio output; audible device playback is not claimed. A TabList-specific production InteractiveServer/Edge interaction matrix is not separately claimed; shared Menu Runtime and MenuList production InteractiveServer regressions are separately covered below. No pixel-diff certification or independent human designer signature is claimed.

## TabList assertions

- PASS — Panel composition exposes tablist and an accessible name
- PASS — Panel tabs expose reciprocal tab/panel relationships
- PASS — Panel selection has exactly one selected visible panel
- PASS — Selected panels expose a sequential focus target
- PASS — Href items remain accessible native anchors, not panel tabs
- PASS — Horizontal ArrowRight moves focus without activating a tab
- PASS — Enter manually activates focused panel tab
- PASS — Interactive panel is not an extra sequential focus stop
- PASS — Tab from a selected tab with interactive content enters its first child control
- PASS — Shift+Tab from a panel control returns to its selected tab
- PASS — End moves focus to the last enabled tab without selecting it
- PASS — Home moves focus to the first enabled tab
- PASS — Space manually activates the focused panel tab
- PASS — Tab from the selected tab enters its active panel
- PASS — Shift+Tab re-enters on the selected tab, not the last focused unselected tab
- PASS — Vertical TabList declares vertical orientation
- PASS — Vertical ArrowDown moves focus to the next visible tab
- PASS — Disabled tabs are skipped by arrow navigation
- PASS — RTL TabList reports RTL direction and tab semantics
- PASS — RTL ArrowLeft moves to the next visual tab
- PASS — 320px TabList moves excess tabs into overflow and shows trigger
- PASS — Overflow trigger is a named menu button with a valid optional controls IDREF
- PASS — Overflow leaves a visible tab navigation entry point
- PASS — Overflow trigger opens the shared Popover/MenuList surface
- PASS — Overflow menu opening updates aria-expanded to true
- PASS — Open menu disclosure IDREF resolves to its live Popover surface when present
- PASS — Selecting an overflow MenuItem selects and reveals its original panel
- PASS — Selecting an overflow MenuItem dismisses its Popover and restores focus to the trigger
- PASS — Overflow menu dismissal updates aria-expanded to false
- PASS — Browser dark color-scheme emulation is active
- PASS — Browser forced-colors emulation is active
- PASS — Native Tab navigation exposes a visible tab focus ring in forced-colors emulation
- PASS — 320px viewport does not create document-level horizontal scroll
- PASS — 320px TabList still exposes overflow trigger and hidden tabs
- PASS — No unexpected browser runtime, console, or HTTP errors

## Shared menu/consumer regression evidence

The shared Menu Runtime and MenuList consumer fixtures were rerun with the current Overflow trigger implementation (no Tooltip on the same trigger):

- Menu Runtime, Chrome / Blazor WebAssembly: **40/40 assertions passed**.
- Menu Runtime, Chrome / production-published InteractiveServer: **40/40 assertions passed**.
- MenuList consumers, Chrome / Blazor WebAssembly: **24/24 assertions passed**.
- MenuList consumers, Chrome / production-published InteractiveServer: **24/24 assertions passed**.

The consumer test is an A/B-confirmed regression fix. With both `Tooltip` and the owning menu `Popover` registered on the same icon-only trigger, the real CDP pointer press timed out at `mousePressed`. Removing only the `Tooltip` parameter from the Overflow trigger made the same Chrome/InteractiveServer test pass 24/24; its `aria-label="More tabs"`, menu popup semantics and Popover-managed state remain. The Tooltip base capability is not removed from TabList or other Bluent components; only this trigger avoids registering a second Popover on itself.

These shared fixtures are not a substitute for a TabList-specific production InteractiveServer or Edge result. The TabList-specific probe above exercises the actual WASM demo page and covers roles/IDREFs, keyboard focus/activation, vertical and RTL navigation, Href anchors, overflow measurement and selection, menu dismissal/focus return, 320px layout, dark scheme and browser-emulated forced colors.

## Artifacts

- `chrome-wasm-report.json` — full structured TabList assertion evidence and diagnostics.
- `chrome-wasm-desktop.png` — desktop composition and open-overflow diagnostic capture.
- `chrome-wasm-overflow-selection.png` — selected original panel after choosing the overflow menu item.
- `chrome-wasm-dark-scheme.png` — browser `prefers-color-scheme: dark` emulation.
- `chrome-wasm-forced-colors.png` — browser `forced-colors: active` emulation and keyboard focus ring.
- `chrome-wasm-mobile-320.png` — 320px viewport, no document-level horizontal scroll.

## Scope and limitations

The TabList run uses a local Debug WASM host with a root base href; it is not the published Release host. Menu Runtime and MenuList consumers separately pass on production-published InteractiveServer as stated above. Color-scheme and forced-colors checks are browser emulation only. This evidence is not a pixel-diff approval, native Windows Contrast Themes verification on the current source commit, spoken Narrator/NVDA/VoiceOver acceptance, Edge TabList result, or exact-head hosted CI result. Those acceptance gates remain separate.

## Native Windows 11 High Contrast evidence — 2026-12-10

- Code-bearing task head: `705c093f5f7681f97840cbe4f99e2725d002d2e2` (no component-source changes after that commit).
- Host: Windows 11 Pro, build 28000.
- Browser: Microsoft Edge 158.0.4370.61, visible foreground page (`document.hasFocus=true`, `visibilityState=visible`).
- Native theme: **High Contrast Black**, enabled through the Windows accessibility API. The browser's `forced-colors` media feature was **not** emulated through DevTools.
- Result: **33/33 assertions passed; 0 failed**.
- Verified native forced-colors activation and focus ring: `:focus-visible=true`, 2px solid outline, system high-contrast color `rgb(142, 227, 240)`.
- Also exercised panel/ARIA relationships, Arrow/Home/End/Enter/Space/Tab/Shift+Tab, vertical navigation, disabled-tab skipping, RTL ordering, shared Popover/MenuList overflow selection and focus restoration, and 320px reflow without horizontal document scrolling.
- Windows accessibility state was restored after the run. Post-test readback: `flags=126`, `enabled=false`, remembered scheme `High Contrast Black` (the theme is off).

Artifacts: `windows-edge-native-hc-report.json` and the five `windows-edge-native-hc-*.png` screenshots. The separate spoken Narrator/NVDA/VoiceOver acceptance and product-owner design approval are not asserted by this native contrast run.
## Current-head native Windows and screen-reader evidence — 2026-12-10

This section supersedes the older historical single-theme/older-commit checkpoint above. The evidence below was captured against exact task source commit `4916d47db38cfeff0d920270318929b3072ebdd5` on the isolated `v3/issue-465-tablist` branch.

### Native Windows Contrast Themes

- Host: Windows 11 Pro, version 10.0.28000, build 28000; Microsoft Edge 158.0.4370.61.
- The operating-system Contrast Themes setting was switched through the native Windows accessibility API and read back before the browser session. Edge reported both `forced-colors: active` and `prefers-contrast: more`. DevTools `Emulation.setEmulatedMedia` was not used for forced-colors.
- **High Contrast Black: 35/35 assertions passed. High Contrast White: 35/35 assertions passed.** Each report contains the exact source SHA, per-assertion detail and runtime error ledger.
- Coverage includes tab/panel semantics and reciprocal IDREFs, keyboard activation, disabled-tab skipping, vertical/RTL navigation, the actual Overflow menu surface and original-panel selection, visible 2px system-colored focus outline, and 320px layout without document-level horizontal scroll.
- The runner restores the original Windows accessibility flags and theme in `finally`, then reads them back. Both runs restored the original state exactly: flags `126`, High Contrast disabled, remembered scheme `High Contrast White`.
- Repeat with `powershell -NoProfile -ExecutionPolicy Bypass -File scripts/quality/run_v3_tablist_native_highcontrast.ps1 -Scheme Black` and `-Scheme White`.
- Reports: `windows-edge-native-hc-black-report.json`, `windows-edge-native-hc-white-report.json`. Each has five paired screenshots (`desktop`, `overflow-selection`, `dark-scheme`, `forced-colors`, `mobile-320`).

### Real NVDA speech-engine evidence

- Host/browser: same Windows 11 Pro build 28000 and Edge 158.0.4370.61; NVDA 2026.3.2 (`nvda_noUIAccess`). Source SHA: `4916d47db38cfeff0d920270318929b3072ebdd5`.
- A live local Debug WebAssembly demo page was opened in Edge. Native Windows UI Automation focused/selected the TabList items; the `More tabs` button was opened with actual keyboard Space; the overflow `Conditions` menu item was invoked and its original tab selected. NVDA `speech.speech.speak` debug output was captured from the running screen reader, not inferred from DOM snapshots.
- The transcript records `Flight information` as a tab control; `Arrivals` and `Departures` with their tab positions and selected state; `More tabs` as a menu button; the popup as a menu; and `Conditions` announced as the selected third tab after overflow selection.
- `windows-edge-nvda-tablist-report.json` and `windows-edge-nvda-tablist-speech.txt` are the structured report and recorded spoken-event transcript.
- The Windows test agent exposes no default audio device. NVDA speech generation and the screen-reader event stream were observed; **audible playback through speakers/headphones is not validated**. The report states this explicitly. NVDA usage-data collection was declined.

Native Windows contrast and screen-reader evidence are now present for the exact prior task head. Exact-head hosted CI on that same SHA was 68/68 green; adding these documentation/artifact-only updates creates a new SHA and requires its own CI result. Native tests do not imply an independent human design signature or pixel-diff approval.
