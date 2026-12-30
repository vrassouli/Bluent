# MenuList #462 — local implementation evidence

Date: 2026-12-09 (final merged-head verification)
Task branch: `v3/issue-462-menulist-rebased`
Base: `bluent-v3` at `4ab6b03347a36cff769e13fb2e6305a8dce02e4b`
Status: replacement PR #611 merged to `bluent-v3` on 2026-12-09; Issue #462 closed as completed. This is the final task evidence; the older PR #607 and pre-rebase checkpoints below are historical/superseded.

## Final merged-head verification (2026-12-09)

This is the authoritative current checkpoint. Dated sections below are historical snapshots and are superseded wherever their status or counts differ.

### Source and build

- The 19-commit MenuList branch was replayed onto the current `bluent-v3` head. Popover's upstream general direction handling and MenuList's scoped direction/language ownership were reconciled; menu portals are excluded from the general direction observer.
- Hover-triggered submenus now require real pointer movement, preventing a stationary pointer from opening a submenu while keyboard navigation scrolls the menu.
- `MenuItem` awaits `Popover.CloseAsync`, flushes the close render with `InvokeAsync(StateHasChanged)`, then invokes the consumer callback. This avoids the WebAssembly callback/rerender race.
- Shared Popover first-open now routes every trigger event through the same complete `showSurface` lifecycle. When the detached surface has not yet been rendered, the path awaits `renderSurface`, then waits (bounded, up to 60 × 16ms) for the Blazor render batch to materialize the portal before disclosure/positioning. This fixes the CI-only InteractiveServer first-click race where `aria-expanded=true` appeared while the surface was still absent.
- Regression tests require the unified show path and awaited surface wait; Popover JS bundle suite is now **32/32**. DropdownSelect's shared-Popover first-open + placement probe passes **52/52** in Chrome/Edge × WebAssembly/InteractiveServer (**208/208 local**). This is supporting shared-infrastructure evidence; exact-head hosted CI remains the gate.
- Release solution build: **0 warnings / 0 errors**. Full Release test suite: **498/498**. Focused Menu renderer: **5/5**; focused MenuList renderer: **4/4**.
- Popover JS bundle contract/tests: **32/32**; Popover foundation compatibility: **8/8**. Docs contract: **0 findings**; Skill contract: **7 files / 0 errors**; Markdown links: **336 files**; public API inventory check passes; `git diff --check` passes.
- Migration ledger: MenuList #462 owns **M50**; DropdownSelect #463 owns M49; Drawer #460 owns M48.

[Machine-readable verification matrix](browser-matrix.json) records browser versions, all four renderer/browser combinations, consumer and viewport evidence, native High Contrast palette, and final local test totals.

### Browser runtime matrix

The Button-managed MenuList dropdown fixture was run against the published Production host using real CDP pointer and keyboard input. Each cell passed all 76 assertions:

| Browser | InteractiveServer | InteractiveWebAssembly |
| --- | ---: | ---: |
| Chrome | 76/76 | 76/76 |
| Edge | 76/76 | 76/76 |
| **Total** | **152/152** | **152/152** |

**Overall: 304/304.** This covers disclosure state, exactly-once leaf activation, close/focus return, disabled-item focus without activation, Arrow/Home/End navigation, nested submenu entry/return, LTR/RTL key behavior, Persian typeahead, Unicode normalization, repeat-character cycling, dynamic child updates and the hover/keyboard-scroll interaction.

### Real component consumers

The independent consumer fixture covers Menu, Toolbar, TabList Overflow, DockContainer and DrawingCanvas in all four browser/renderer combinations:

| Browser / renderer | Passed | Failed |
| --- | ---: | ---: |
| Chrome / WebAssembly | 24 | 0 |
| Chrome / InteractiveServer | 24 | 0 |
| Edge / WebAssembly | 24 | 0 |
| Edge / InteractiveServer | 24 | 0 |
| **Total** | **96** | **0** |

Detailed reports and PNG captures are under [consumers](consumers/).

### Nested submenu viewport regression

The viewport geometry probe passed **15/15 in each of Chrome/Edge × WebAssembly/InteractiveServer** (60/60 total). At 320px, 390px and 1200px, in LTR and RTL, both `overflowLeft` and `overflowRight` are **0px**. Per-cell reports and captures are under [submenu-viewport](submenu-viewport/). This closes the earlier 390px LTR right-edge overflow noted in the 2026-12-07 checkpoint.

### Forced colors and native Windows High Contrast

- Native Windows **High Contrast White** was enabled through the Win32 High Contrast API during the Edge headless Production InteractiveServer run. `matchMedia('(forced-colors: active)')` was true, `forced-color-adjust` remained `auto`, one semantic Menu surface remained visible, and the native palette overrode both app themes.
- The computed surface background `rgb(255, 250, 239)` and text `rgb(61, 61, 61)` matched the actual Win32 `Window` (`#FFFAEF`) and `WindowText` (`#3D3D3D`) colors. The focus outline `rgb(32, 32, 32)` matched the system `ButtonText` color. The earlier cream/brown screenshot was therefore the OS High Contrast palette, not leaked Bluent brand colors.
- Native Windows High Contrast Menu runtime: **40/40**, with no runtime exceptions or console errors. A separate browser-emulated forced-colors Chrome/WebAssembly run also passed **40/40**.
- The exact prior Windows setting was restored after the native test: flags `126`, High Contrast disabled, scheme `High Contrast White`.
- Native screenshot and JSON: [native-high-contrast/server-edge](native-high-contrast/server-edge/); emulated forced-colors evidence: [integration-menu](integration-menu/).

### Residual evidence limitations after merge

Narrator/NVDA/VoiceOver spoken output has **not** been independently tested. No independent third-party designer sign-off or pixel-diff certification is claimed. Native High Contrast evidence is limited to Windows High Contrast White on Edge Production InteractiveServer (40/40); High Contrast Black was not verified. These evidence limitations were explicitly recorded in the final PR #611 acceptance boundaries and do not imply a remaining hosted-CI or merge gate.

## Design provenance

Owned Penpot file **Bluent v3 Design System** (`b64f6665-c9ab-80b5-8008-c4ac99d9d000`), page **15 · Bluent native control drafts** (`07c521b9-e441-80bd-8008-c4d95657c458`). The three MenuList boards are titled **DESIGN ACCEPTED** under the maintainer's standing delegation for Fluent-based design:

- Anatomy/API: `6b3b1721-c479-8045-8009-0f0804fbaed7`
- Visual states/composition: `6b3b1721-c479-8045-8009-0f083fe9f268`
- Keyboard/accessibility/RTL: `6b3b1721-c479-8045-8009-0f085ae34f89`

This records task-level delegated design acceptance, not independent third-party human designer sign-off or pixel-diff certification. Native Windows High Contrast and spoken assistive-technology acceptance are tracked separately in Latest verification.

Post-implementation Penpot visual audit (2026-12-07) re-exported all three boards. The visual-states board was reflowed so the group note and theme review text remain inside their intended cards; the anatomy board review note was consolidated to remove overlapping duplicate footers; the keyboard board status footer was moved clear of the RTL panel. A geometry audit found no text extending outside its board. This corrects design-board layout only; it is not a runtime pixel-diff baseline or additional independent sign-off.

## Browser runtime

The fresh local Chrome run used a published Production ASP.NET Core host and real Chrome DevTools Protocol pointer/keyboard input. It exercised the Button-managed dropdown fixture in both interactive render modes. InteractiveServer completed a SignalR WebSocket HTTP 101 handshake.

| Browser / render mode | Assertions | Passed | Failed |
| --- | ---: | ---: | ---: |
| Google Chrome 158.0.8127.108 · Production InteractiveServer | 76 | 76 | 0 |
| Google Chrome 158.0.8127.108 · Production InteractiveWebAssembly | 76 | 76 | 0 |
| **Total** | **152** | **152** | **0** |

Reproduce on the same macOS host with:

```bash
CHROME_PATH='/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' \
  node scripts/quality/probe_v3_button_toggle_interactive_server.mjs chrome
```

The checks include the managed Button disclosure relationship, the single named `role="menu"` surface, nine stable direct menuitems plus a Blazor-controlled dynamic item, detached-surface Persian `lang` propagation, disabled-item focus and Enter/Space non-activation, ArrowUp/ArrowDown wrapping, Home/End, Latin typeahead, Persian Arabic Yeh/Kaf equivalence under `fa`, NFC-equivalent labels, exactly-once leaf activation, nested submenu entry/return, LTR/RTL submenu key mirroring, focus-visible ring computed styles for default theme, dark theme and browser-emulated forced-colors (including emulation restoration), repeat-character typeahead cycling, 700ms timeout reset, multi-character prefix matching, and dynamic Blazor child insert/reorder/remove with keyboard order revalidation. The full per-assertion report is [chrome-runtime.json](chrome-runtime.json).

**Evidence scope:** this original 76-check fixture is the Button-managed dropdown regression suite. It verifies live child add/reorder/remove and typeahead repeat/timeout behavior in both renderers. Independent consumer coverage is recorded below. This 2026-12-07 snapshot was captured on MacBook3 and is historical. The Windows Chrome/Edge matrix and native High Contrast are covered in Latest verification. Spoken Narrator/NVDA/VoiceOver and visual pixel-diff parity remain unclaimed.

## Managed trigger disclosure ownership

A regression found in the hosted Edge/InteractiveServer root Menu matrix exposed two edge cases: the managed Button must publish its initial collapsed state in the first InteractiveServer render, and Popover must reconcile disclosure state if Blazor rewrites the attribute or replaces the trigger node. The managed Button always renders the initial `aria-expanded=false`; the shared Popover runtime updates the live value on open/close and activates a scoped `MutationObserver` only while managed disclosures exist. The observer watches `aria-expanded` and relevant trigger-node replacement, derives the expected value from the open/closing surface sets, and disconnects when the final managed trigger is unbound or Popover is disposed. Button HtmlRenderer tests pass 11/11 and confirm the initial collapsed state; local Chrome root Menu probes pass **40/40** in InteractiveServer and **40/40** in WebAssembly. Exact-head Edge/Server CI is still required to close the original hosted failure.

## Captured visual snapshots

The probe optionally persists real CDP viewport captures with a focused MenuList item. Six PNG files (756 × 413) cover both render modes and three browser presentation modes:

| Render mode | Light | Dark | Browser-emulated Forced Colors |
| --- | --- | --- | --- |
| InteractiveServer | [PNG](screenshots/menu-list-server-light-focus.png) | [PNG](screenshots/menu-list-server-dark-focus.png) | [PNG](screenshots/menu-list-server-forced-colors-focus.png) |
| InteractiveWebAssembly | [PNG](screenshots/menu-list-webassembly-light-focus.png) | [PNG](screenshots/menu-list-webassembly-dark-focus.png) | [PNG](screenshots/menu-list-webassembly-forced-colors-focus.png) |

Capture them again with:

```bash
BLUENT_MENULIST_SCREENSHOT_DIR=docs/v3/quality/evidence/issue-462/screenshots \
CHROME_PATH='/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' \
  node scripts/quality/probe_v3_button_toggle_interactive_server.mjs chrome
```

These are inspectable runtime snapshots, not reviewed pixel-diff baselines. Forced Colors is emulated in Chromium; it is not native Windows Contrast Themes. File sizes and SHA-256 digests are retained in `chrome-runtime.json`.

## Extended live-DOM and typeahead coverage

The updated fixture has nine stable direct children plus one Blazor-controlled dynamic item. In both renderers, the Production-host probe verified:

- repeated-character cycling from **Rename** to **Revert** and wrapping back to **Rename**;
- multi-character `re` prefix matching **Revert**;
- the buffer resets after an 800ms pause (the configured buffer is 700ms);
- a real Blazor rerender inserts the dynamic item before **Copy**, and **Home** focuses it;
- another rerender moves it after **Copy**, and ArrowDown follows the new DOM order;
- a third rerender removes it, and ArrowDown follows the surviving sequence.

Each renderer passed 76/76; the combined result is 152/152. Full per-assertion observations are stored in `chrome-runtime.json`.

## Renderer and build checks

The focused `MenuListRenderSemanticsTests` suite passed 4/4 and the existing `MenuRenderSemanticsTests` suite 5/5. Popover bundle tests passed 26/26 and foundation compatibility tests 6/6. The warning-as-error Release solution build succeeded with 0 warnings and 0 errors; the full solution test suite passed 480/480. The TypeScript and Sass assets were rebuilt from source and the four published JS assets were synchronized with webpack dist.

Commands to rerun:

```bash
node --check scripts/quality/probe_v3_button_toggle_interactive_server.mjs
python3 scripts/quality/check_v3_popover_js_bundle.py
python3 scripts/quality/test_v3_popover_js_bundle.py
python3 scripts/quality/test_v3_popover_foundation_compatibility.py

dotnet test tests/RegexSampleGeneratorTest/RegexSampleGeneratorTest.csproj --configuration Release --no-restore --filter FullyQualifiedName~MenuRenderSemanticsTests
dotnet test tests/RegexSampleGeneratorTest/RegexSampleGeneratorTest.csproj --configuration Release --no-restore --filter FullyQualifiedName~MenuListRenderSemanticsTests
npm run build --prefix src/Bluent.UI.Scripts
npm run build:scss --prefix src/Bluent.UI

dotnet build Bluent.sln --configuration Release --no-restore -warnaserror
dotnet test Bluent.sln --configuration Release --no-build
python3 scripts/quality/check_v3_docs_contract.py
python3 scripts/quality/check_v3_skill_contract.py
python3 scripts/quality/check_markdown_links.py
python3 scripts/quality/audit_v3_public_inventory.py --check
```

## Independent MenuList consumers and shared Popover focus handoff

A second CDP browser probe now exercises the real consumers rather than relying on the Button-managed dropdown alone. The fixture mounts the existing Menu, Toolbar, a concrete TabList-backed Overflow, DockPanels and DrawingCanvas pages inside the same interactive host. Each open menu is checked for its single semantic `role="menu"`, expected direct commands, first-item focus, shared ArrowDown navigation and Escape dismissal. The sequence deliberately opens a second consumer immediately after closing the first so that stale focus-restoration callbacks cannot reclaim focus.

| Browser / render mode | Assertions | Passed | Failed |
| --- | ---: | ---: | ---: |
| Google Chrome · Production InteractiveServer | 22 | 22 | 0 |
| Google Chrome · Debug InteractiveWebAssembly | 22 | 22 | 0 |
| **Local total** | **44** | **44** | **0** |

Covered owners are Menu, ToolbarButton Dropdown, TabList Overflow, DockContainer and DrawingCanvas LineThickness Dropdown. The probe captures one focused-menu screenshot per consumer and a pre-interaction fixture snapshot. The development WebAssembly host emits one optional `/_framework/dotnet-browser-tools/hot-reload-settings.json` 404 because this Hot Reload settings endpoint is not served by the standalone demo host; that exact single request is recorded in `ignoredKnownDiagnostics`. All other console warnings/errors, network failures and JavaScript exceptions remain test failures.

The cross-consumer sequence exposed a real shared Popover race: after Escape moved focus back to the just-closed Toolbar trigger, its CSS-transition completion invoked `doHideSurface` later and restored focus a second time, even though a newer Overflow surface had opened and taken focus. The shared Popover now only restores focus on transition completion when no other surface is open; its later InteractiveServer acknowledgement already follows the same newer-surface ownership rule. The correction stays in the existing Popover lifecycle and does not add a competing keyboard/focus engine.

The probe is part of `.github/workflows/v3-menu-runtime-contract.yml`, under the existing Chrome/Edge × WASM/Server matrix. Exact-head hosted workflow [#48084818385](https://github.com/vrassouli/Bluent/actions/runs/48084818385) passed **4/4 jobs** on `196f0d9a187ff7a15601d3481a2ba6e885cefc56`; in all four jobs the new nested MenuItem viewport step and evidence upload passed. The run retained a separate artifact for each Chrome/Edge × WASM/Server combination.

Reproduce the local Chrome runs with:

```bash
CHROME_PATH='/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' \
  node scripts/quality/probe_v3_menulist_consumers.mjs Server chrome
CHROME_PATH='/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' \
  node scripts/quality/probe_v3_menulist_consumers.mjs WASM chrome
```

## Latest post-rebase verification — 2026-12-07

The task branch was rebased onto the latest `bluent-v3` integration head. The following checks were rerun against the post-rebase source on MacBook3 (Apple Silicon, Chrome). They supersede the earlier local build/test counts above; the older detailed 152/152 focused MenuList run remains retained as its own evidence record.

| Check | Render mode | Result |
| --- | --- | ---: |
| Full Release solution test suite | .NET 10 | **491/491** |
| `MenuRenderSemanticsTests` | HtmlRenderer | **5/5** |
| `MenuListRenderSemanticsTests` | HtmlRenderer | **4/4** |
| Popover JS bundle unit tests | Node | **26/26** |
| Popover foundation compatibility tests | Python | **7/7** |
| Root Menu browser probe | Chrome WebAssembly | **40/40** |
| Root Menu browser probe | Chrome InteractiveServer | **40/40** |
| Independent MenuList consumers (including post-registration ResizeObserver recalculation) | Chrome WebAssembly | **24/24** |
| Independent MenuList consumers (including post-registration ResizeObserver recalculation) | Chrome InteractiveServer | **24/24** |
| Shared Popover runtime contract (surface-focused reduced-motion Escape and exact trigger return) | Chrome WebAssembly | **124/124** |
| Shared Popover runtime contract (surface-focused reduced-motion Escape and exact trigger return) | Chrome InteractiveServer | **93/93** |
| Published Button/MenuList focus and managed-dropdown compatibility | Chrome WASM + InteractiveServer | **152/152** (76/76 per renderer) |

The full warning-as-error Release solution build completed with **0 warnings / 0 errors**. TypeScript/webpack ESM and global bundles and Sass/CSS were rebuilt from source; shipped JS/CSS parity checks passed. The published-host Button/MenuList browser probe passed **152/152** (76 per renderer), covering managed dropdown keyboard behavior and the 2px focus-visible ring in the default theme, dark theme and browser-emulated Forced Colors. This caught a stale generated asset: `_menu-list.scss` and `Styles/Components/components.css` had the correct rule, but `wwwroot/bluent.ui.components.min.css` did not. The published minified file was regenerated through the official build pipeline; it now contains the 2px outline, 2px offset and forced-colors `Highlight` override. Documentation contract reported 0 findings; Skills contract reviewed 7 files with 0 errors; Markdown links were checked across 332 files; public API inventory and `git diff --check` passed.

### New browser evidence

- `consumer-screenshots/wasm-chrome/` and `consumer-screenshots/server-chrome/`: fresh per-assertion JSON and five consumer screenshots per renderer. The Overflow fixture pins the measured `.bui-overflow` root to 176px and direct tab items to 120px. It waits until all six direct TabList children have registered, then changes/restores the root width so the component's real ResizeObserver recalculates after child registration; computed geometry is asserted separately before checking hidden trailing tabs.
- `wasm-chrome/` and `server-chrome/`: fresh root Menu runtime JSON and Light/Dark/RTL/browser-emulated Forced Colors screenshots (40 assertions per renderer).
- `popover-runtime/`: full shared Popover runtime JSON and screenshots, including the zero-transition reduced-motion Escape case. The test first dismisses any earlier visible surfaces, pairs the selected surface to its registered trigger using the runtime identity (`surfaceId = triggerId + "_surface"`), and verifies any authored `aria-controls` agrees when present. It opens the target with its trigger focused, temporarily gives the test surface `tabindex=-1`, transfers focus to the surface, and then sends Escape; the assertion requires focus to return to that exact trigger. The temporary tabindex is restored immediately after the assertion. This verifies actual focus restoration rather than merely retaining focus that happened to remain on the trigger. Generic Popover keeps disclosure state opt-in, so absent `aria-controls` / `aria-expanded` is accepted when the component does not own those attributes.

The published CSS was regenerated with `npm --prefix src/Bluent.UI ci --no-audit --no-fund`, `npm --prefix src/Bluent.UI run build:scss`, then `dotnet build src/Bluent.UI/Bluent.UI.csproj --configuration Debug --no-restore -warnaserror` (BundlerMinifier regenerates `wwwroot/bluent.ui.components.min.css`). Do not stop after Sass compilation alone. Local browser results are Chrome-only on macOS. Exact-head hosted Windows CI remains required for Chrome and Edge in both WASM and InteractiveServer. Native Windows Contrast Themes, spoken Narrator/NVDA/VoiceOver and reviewed pixel-diff parity remain explicitly unclaimed. The task remains In progress and PR #607 remains Draft until those gates and acceptance are complete.

Reproduce the new checks with:

```bash
CHROME_PATH='/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' \
  BLUENT_V3_EVIDENCE_DIR='docs/v3/quality/evidence/issue-462/consumer-screenshots' \
  node scripts/quality/probe_v3_menulist_consumers.mjs WASM chrome
CHROME_PATH='/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' \
  BLUENT_V3_EVIDENCE_DIR='docs/v3/quality/evidence/issue-462/consumer-screenshots' \
  node scripts/quality/probe_v3_menulist_consumers.mjs Server chrome
CHROME_PATH='/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' \
  BLUENT_V3_RENDER_MODE=WASM BLUENT_V3_BROWSER_NAME=Chrome \
  BLUENT_V3_EVIDENCE_DIR='docs/v3/quality/evidence/issue-462/popover-runtime' \
  node scripts/quality/probe_v3_popover_runtime.mjs
CHROME_PATH='/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' \
  BLUENT_V3_RENDER_MODE=Server BLUENT_V3_BROWSER_NAME=Chrome \
  BLUENT_V3_EVIDENCE_DIR='docs/v3/quality/evidence/issue-462/popover-runtime' \
  node scripts/quality/probe_v3_popover_runtime.mjs
```

## Public MenuList showcase smoke — 2026-12-07

The component demo at `/components/menus#menulist-keyboard-showcase` now includes a real, consumer-facing specimen for direct-child keyboard navigation, disabled-item focus/non-activation, a nested independently named list, and a live action result. The public route is implemented in `src/Bluent.UI.Demo.Pages/Pages/Components/Menus.razor`; it adds no Bluent library API.

Environment: MacBook3 / macOS, Google Chrome 158, Blazor WebAssembly Debug host (`http://127.0.0.1:5016/components/menus`). Builds: Demo.Pages Release **0 warnings / 0 errors**; Demo SSR Release **0 warnings / 0 errors**; WASM Demo Debug **0 warnings / 0 errors**. The browser smoke itself used the interactive Debug WASM host.

| Scenario | Observed result |
| --- | --- |
| Open the `Project commands` trigger | One visible `role=menu` named `Project commands`; four direct `role=menuitem` entries |
| Click `Disabled command` | Menu remains open; live result remains unchanged; no consumer callback |
| Open `More options` | Child `role=menu` appears with its own accessible name and its two child items |
| Select `Archive project` | Live result becomes `Last command: Archive project`; both menu levels close |
| Typeahead `R`, then Enter | Focus moves to `Review history`; Enter activates it once and updates the result |
| Home, ArrowDown, Enter on disabled entry | Visible focus moves onto the disabled entry; Enter does not activate it and the menu stays open |
| Escape from the open root menu | Menu closes and focus returns to the exact `Project commands` trigger |
| Desktop 1200 × 757 and narrow 390 × 844 | Root menu remains inside the viewport; showcase section and trigger fit the 390px content width |

**Historical cross-component visual finding (2026-12-07; resolved 2026-12-08):** the 390 × 844 LTR nested submenu had extended approximately 14.6 CSS px beyond the viewport. The shared Popover collision-positioning fix, 30 local Chrome geometry checks and 4/4 exact-head Windows Chrome/Edge × WASM/InteractiveServer jobs are recorded in [Nested MenuItem submenu viewport containment](#nested-menuitem-submenu-viewport-containment--2026-12-08). Native OS/AT and pixel-diff evidence remain separate.

This was a live manual browser smoke. No additional PNG/JSON artifact was persisted for this run. It is not native Windows Contrast Themes, spoken Narrator/NVDA/VoiceOver or pixel-diff evidence.

## Release and compatibility boundary

No `Dev`, `main`, stable/v2.x branch, released package, NuGet publication, deployment or stable consumer documentation is part of this task. The single direct `MenuList` API remains `ChildContent`; the v3-only keyboard compatibility change is that disabled menuitems stay in the navigation sequence but cannot activate. The existing 2.x skip-disabled behavior is unchanged.


## Nested MenuItem submenu viewport containment — 2026-12-08

The shared Popover positioning pipeline now applies the anchor `offset()` before collision detection and enables cross-axis `shift()`. That lets Floating UI evaluate the final submenu rectangle against both viewport axes, rather than calculating collision placement before the trigger gap is applied or shifting only on the primary axis.

A dedicated probe exercises the real nested MenuItem fixture on `/components/menus` (and `/compatibility/menus-server` for InteractiveServer). It opens the parent and child through the rendered Blazor callbacks, measures the detached surface's actual `getBoundingClientRect()`, checks the copied `dir` context, and captures screenshots. This is a geometry/positioning contract; DOM `.click()` is used to activate Blazor callbacks, so the probe does not claim trusted pointer-input acceptance or assistive-technology certification.

| Browser / renderer | Checks | Passed | Failed |
| --- | ---: | ---: | ---: |
| Google Chrome · Debug WebAssembly | 15 | 15 | 0 |
| Google Chrome · Production InteractiveServer | 15 | 15 | 0 |
| **Local total** | **30** | **30** | **0** |

Each renderer covers 1200, 390 and 320 CSS px in LTR and RTL, submenu bounds inside the viewport (tolerance 1 CSS px), detached-surface direction, no JavaScript exceptions, no unexpected console errors and no unexpected network failures. At 390px LTR, the surface is now measured at x=237.40–383.40 (0px overflow); at 320px LTR, x=166.75–312.75 (0px overflow). At 390px RTL, x=236.36–382.36 (0px overflow); at 320px RTL, x=166.36–312.36 (0px overflow). All runs shut down their own host/browser processes successfully.

Evidence is retained separately so the two renderers cannot overwrite each other's report:

- `menuitem-submenu-viewport/wasm-chrome/menuitem-submenu-viewport.json` and six `submenu-{ltr,rtl}-{1200,390,320}.png` screenshots.
- `menuitem-submenu-viewport/server-chrome/menuitem-submenu-viewport.json` and six corresponding screenshots.

Reproduce locally on macOS with Chrome:

```bash
CHROME_PATH='/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' \
BLUENT_V3_EVIDENCE_DIR='docs/v3/quality/evidence/issue-462/menuitem-submenu-viewport/wasm-chrome' \
  node scripts/quality/probe_v3_menuitem_submenu_viewport.mjs WASM chrome

CHROME_PATH='/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' \
BLUENT_V3_EVIDENCE_DIR='docs/v3/quality/evidence/issue-462/menuitem-submenu-viewport/server-chrome' \
  node scripts/quality/probe_v3_menuitem_submenu_viewport.mjs SERVER chrome
```

The new probe is part of `.github/workflows/v3-menu-runtime-contract.yml` and runs in the existing Windows Chrome/Edge × WASM/InteractiveServer matrix. Exact-head hosted run [#48084818385](https://github.com/vrassouli/Bluent/actions/runs/48084818385) on commit `196f0d9a187ff7a15601d3481a2ba6e885cefc56` completed **4/4 jobs successfully**: Chrome/WASM, Chrome/InteractiveServer, Edge/WASM and Edge/InteractiveServer. Each job passed the nested MenuItem viewport step and uploaded a dedicated report/screenshot artifact. The four artifacts are `bluent-menu-WASM-Chrome-196f0d9a187ff7a15601d3481a2ba6e885cefc56`, `bluent-menu-Server-Chrome-196f0d9a187ff7a15601d3481a2ba6e885cefc56`, `bluent-menu-WASM-Edge-196f0d9a187ff7a15601d3481a2ba6e885cefc56` and `bluent-menu-Server-Edge-196f0d9a187ff7a15601d3481a2ba6e885cefc56`. Edge is not installed on this local MacBook3 host, so **Edge is not claimed locally**. Native Windows Contrast Themes, spoken Narrator/NVDA/VoiceOver, and reviewer-approved pixel-diff parity remain separate evidence gates.
