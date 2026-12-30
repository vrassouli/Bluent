# Issue #463 — DropdownSelect browser evidence

## Current checkpoint (2026-12-08 — expanded verification)

The current task tree has been verified across four real browser/render-mode cells. WebAssembly ran in the demo host; InteractiveServer ran from a production-published host. Each cell used an isolated browser profile and its own retained JSON report/screenshot.

| Browser | Render mode | Assertions | Result |
|---|---|---:|---|
| Chrome | WebAssembly | 52/52 | Pass |
| Edge | WebAssembly | 52/52 | Pass |
| Chrome | Production-published InteractiveServer | 52/52 | Pass |
| Edge | Production-published InteractiveServer | 52/52 | Pass |
| **Total** | **Four-cell matrix** | **208/208** | **Pass** |

The 52 assertions per cell include the original component/selection/accessibility checks plus measured placement geometry for all 12 public Placement values in centered LTR and scoped RTL. The RTL host is switched to dir=rtl; both trigger and detached surface must resolve to RTL, and the probe confirms that Floating UI itself reads the detached surface's RTL computed direction. Requested side and logical alignment are measured from real trigger/popup rectangles. A placement flip or opposite-alignment fallback is accepted only when the requested geometry would cross the actual visual viewport and the fallback remains in bounds. This is measured browser evidence, not a claim that every possible viewport size, scroll-container collision or responsive reflow permutation is covered.

Coverage also includes native disclosure triggers/no nested controls; initial multi-value hydration; separately named Tag dismiss actions; HideClear; native disabled/invalid states; actual pointer opening; aria-expanded/aria-controls; named listbox/option semantics; stable option IDs, aria-selected, position/set size and active descendant; keyboard focus transfer; ArrowDown/ArrowUp, Home/End, PageUp/PageDown, Enter and Space; 100-item virtualization; Escape dismissal/focus restoration; outside-click dismissal; browser-emulated forced-colors; reduced motion; WASM Light/Dark switching; and a 320px no-page-level-horizontal-overflow check. The internal shell/sidebar scrolling descendants are not asserted to be overflow-free.

The shared Popover change was also exercised through the root Menu regression probe: Chrome/Edge × WebAssembly/production-published InteractiveServer, 40/40 in each cell (160/160 total). This covers the managed disclosure rebind edge, keyboard/focus behavior, RTL, appearance and resource diagnostics; it is a separate Menu regression matrix, not DropdownSelect acceptance evidence.

Local Release verification at the original implementation checkpoint: focused DropdownSelect renderer tests 7/7; solution build with warnings as errors 0 warnings / 0 errors; full solution suite 494/494; Popover JavaScript bundle contract 28/28; Popover foundation compatibility 5/5. The expanded current-source selection on the Issue #424 audit branch passes `DropdownSelectRenderSemanticsTests` 10/10. Exact-head GitHub Actions for `e9e3df811fb02b3e6df6081ff5cb4c901a4af3e4` passed **14/14 workflows** with **0 failures**; the Real Compatibility Browsers matrix passed **36/36 jobs**.

## Native Windows screen-reader evidence

The latest NVDA 2026.3.2 run on Edge / production-published InteractiveServer passed **39/39 assertions**. The probe now captures NVDA's actual speech.speech.speak output events from its debug log (rather than querying the Speech Viewer window through UI Automation), retaining 13 utterances and matching all five required control announcements: `Select departments`, `Filter options`, `Options`, `Name 0`, and `1 of 100`. UI Automation independently observed the named native trigger, filter edit, listbox/options and active option; ArrowDown focused `Name 0`, and Escape restored focus to `Select departments`. Final DOM state confirmed `aria-haspopup=listbox`, `aria-expanded=false`, and the popup unmounted/hidden. Temporary NVDA process/profile cleanup succeeded; the user's NVDA configuration remained unchanged.

Files: native-nvda/edge-server/edge-server-nvda-uia.json, edge-server-speech-viewer.txt, the corresponding browser JSON and screenshot. Narrator and VoiceOver were not run.

## Native Windows High Contrast evidence

Both current-source tests used Win32 SystemParametersInfo, headed Edge and a production-published InteractiveServer host. Browser forced-colors emulation was disabled. The browser reported forced-colors: active and prefers-contrast: more; the focused listbox showed a visible 2px system-colored outline in both native schemes.

| Native Windows scheme | Result | Focused-listbox screenshot |
|---|---:|---|
| High Contrast Black | 38/38 | Pass |
| High Contrast White | 38/38 | Pass |

Each run restored the exact initial Windows state (flags=126, High Contrast disabled, stored scheme High Contrast White). Each scheme folder contains its JSON report and full/focused screenshots.

## Penpot design review and parity

The correct Bluent v3 Penpot file, Page 80 (6b3b1721-c479-8045-8009-0f67fd8994bf), contains four editable boards: anatomy/API, states/placement/tokens, accessibility/keyboard/RTL, and implementation parity/native accessibility evidence (b6acb7b9-393b-80c1-8009-106cf2aaad91). The two lower boards' page-relative child coordinates were corrected; all four boards were exported and visually inspected. Their status is AI REVIEWED · VERIFIED. This records engineering/agent self-review, not an independent human designer signature or pixel-diff approval.

## Not covered / not claimed

- NVDA 2026.3.2 speech and UI Automation are verified on Edge / production InteractiveServer: 39/39 assertions, 13 captured utterances and 5/5 required control announcements, with Escape focus restoration and popup dismissal. Narrator and VoiceOver were not tested.
- High Contrast Black and White are both verified on native Windows/Edge; browser-emulated forced-colors is retained as a separate browser-matrix check, not substituted for native evidence.
- All 12 placements have centered LTR and scoped RTL geometry checks in the four browser/render-mode cells. This does not certify every possible viewport-edge collision, nested clipping ancestor, scroll position or responsive reflow.
- The 320px assertion verifies no page-level horizontal overflow. It does not certify every internal shell/sidebar scrolling descendant as overflow-free.
- Keyboard interactions were dispatched through the real browser automation path, not a physical hardware keyboard.
- Exact-head hosted CI is green on implementation/evidence head `e9e3df811fb02b3e6df6081ff5cb4c901a4af3e4`: **14/14 workflows and 36/36 compatibility jobs passed**. The final docs-sync head `0c3f649156b2864f2eeee13d0b4cecd291eab0e4` was rechecked and passed **14/14 workflows**. PR #610 merged into `bluent-v3` as `4ab6b03347a36cff769e13fb2e6305a8dce02e4b`; Issue #463 is closed as completed and Project #5 is Done. The v3 package remains unreleased. Narrator/VoiceOver and physical hardware-keyboard testing are not claimed; no v2.x branch merge, stable package publication or deployment is part of this issue.

## Historical checkpoint: 2026-12-08 focus-reference regression follow-up (superseded by current checkpoint above)

The shared `Button` no longer captures an `ElementReference` for every instance. Focus capture is opt-in only when the existing `data-bui-dropdown-select-trigger` unmatched attribute is present on the `DropdownSelect` trigger. Ordinary Buttons, including Menu triggers, retain the original render-tree region shape. A temporary cascading wrapper around the Popover trigger was rejected because it disconnected the disclosure state; the final implementation uses the existing trigger marker directly and keeps the Popover trigger as a direct child.

After this scoped change, the four real-browser cells were rerun locally against the current task tree: Chrome/Edge × WebAssembly/production-published InteractiveServer = **156/156** (39/39 per cell). All four JSON reports and screenshots were refreshed. The complete Release solution build remains 0 warnings / 0 errors and the full solution suite is **494/494**. Exact-head hosted CI for the resulting commit remains a separate required gate.

## Historical checkpoint: 2026-12-08 shared Popover disclosure regression (superseded by current checkpoint above)

The root Menu Edge/InteractiveServer regression was traced to Blazor Server replacing the trigger DOM after Popover had mutated JS-owned disclosure attributes. Popover now rebinds its managed ARIA record to the current trigger node and reconciles `aria-expanded` / `aria-controls` after Blazor DOM updates. Focus capture on the shared Button remains opt-in through the existing `data-bui-dropdown-select-trigger` marker; ordinary Buttons preserve their original render-tree shape.

The Popover JS bundle and related compatibility contracts pass **28 + 5 tests**. The shared root Menu Edge / production-published InteractiveServer regression was rerun three times independently on the corrected source: **120/120** (40/40 in each run), including the Escape-close / `aria-expanded=false` / trigger-focus assertion. Each run has its own JSON report and five screenshots under `local-menu-regression-popover-fix-final/repeat-edge-server-run-{1,2,3}/`. These are repeated single-cell Menu regression runs, not a four-cell Menu matrix and are kept separate from DropdownSelect evidence. The DropdownSelect four-cell matrix after the same fix is **156/156** (39 per cell).

## Historical native Windows screen-reader evidence (superseded by current checkpoint above)

Post-Popover-fix NVDA 2026.3.2 rerun on Edge / production-published InteractiveServer: the UI Automation snapshot observed the named native trigger, filter edit, listbox/options, active option and trigger focus after Escape. However, the Speech Viewer transcript captured no usable announcement text (0/4 required accessibility tokens; the retained text file is empty), so this run is **not a spoken screen-reader pass**. An earlier pre-fix 39/39 scripted attempt is historical only and is not used as current-head acceptance. The isolated temporary NVDA process/profile was cleaned and the user's NVDA configuration remained unchanged.

Files: `native-nvda/edge-server/edge-server-nvda-uia.json`, `edge-server-speech-viewer.txt`, the corresponding browser JSON and screenshot.

## Historical Native Windows High Contrast evidence (superseded by current checkpoint above)

The current-source native Windows runs used Win32 `SystemParametersInfo` and headed Edge against a production-published InteractiveServer host; no browser forced-colors emulation was used. High Contrast White passed **38/38** and Edge reported `forced-colors: active`, `prefers-contrast: more`, and a visible 2px system-colored focus outline. High Contrast Black recorded **37/38**: the OS API readback reported the requested scheme, but Edge reported `forced-colors: false` and `prefers-contrast: false`, so the native contrast assertion failed. Both runs restored the exact original Windows state (flags=127, High Contrast White).

| Native Windows scheme | Result | Focused-listbox screenshot |
|---|---:|---|
| High Contrast Black | 37/38 | Failed: Edge did not expose native `forced-colors` |
| High Contrast White | 38/38 | Pass |

Each scheme folder also contains its JSON report and a full browser screenshot. The earlier browser-emulated forced-colors probe is not classified as native evidence.

## Historical Penpot design review and parity (superseded by current checkpoint above)

The correct Bluent v3 Penpot file, Page 80 (`6b3b1721-c479-8045-8009-0f67fd8994bf`), now contains four editable boards: anatomy/API, states/placement/tokens, accessibility/keyboard/RTL, and implementation parity/native accessibility evidence (`b6acb7b9-393b-80c1-8009-106cf2aaad91`). The two lower boards initially had child coordinates relative to the wrong origin; their coordinates were corrected and the boards were exported and visually inspected. All four boards now carry an **AI REVIEWED · VERIFIED** status rather than claiming a human signature.

## Historical coverage limits (superseded by current checkpoint above)

- Native Windows High Contrast White passes; Black is 37/38 because Edge did not expose native `forced-colors`. Narrator and VoiceOver were not tested. Current-head NVDA Speech Viewer captured no usable announcements (0/4 required speech tokens), so spoken AT acceptance is not claimed.
- All 12 public `Placement` values pass centered LTR geometry checks in each browser/render-mode cell. This does not certify every viewport-edge collision/reflow or all 12 positions in RTL.
- The 320px assertion verifies no page-level horizontal overflow. It does not certify every internal shell/sidebar scrolling descendant as overflow-free.
- Physical hardware-keyboard operation is not claimed; keyboard coverage is through real browser automation. Exact-head hosted CI remains a required gate before the PR is marked Ready for Review.

## Workflow authorization

The narrow maintainer exception for #463 only is recorded in [#552](https://github.com/vrassouli/Bluent/issues/552#issuecomment-7482400367) and the #463 readiness record ([comment](https://github.com/vrassouli/Bluent/issues/463#issuecomment-7482504197)), dated 2026-12-07. Foundations #417/#418/#419/#420/#425 are closed; the #421 Component Lab platform prerequisite was independently accepted on 2026-11-02 ([decision](https://github.com/vrassouli/Bluent/issues/421#issuecomment-6573052748)), while #421 remains In progress for the wider coverage ledger. PR #610 was merged into `bluent-v3` on 2026-12-08; Issue #463 is closed as completed and Project #5 Status is **Done**. The narrow exception remains limited to #463 and does not authorize #464 or stable release/deployment.
