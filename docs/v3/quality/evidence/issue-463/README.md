# Issue #463 — DropdownSelect browser evidence

## Current checkpoint (2026-12-08)

The shared `/components/dropdown-selects` showcase was exercised in all four installed-browser/render-mode combinations. Each run used a fresh isolated browser profile; InteractiveServer ran from a production-published host. The isolated browser profile and owned host process were cleaned after every run.

| Browser | Render mode | Assertions | Result |
|---|---|---:|---|
| Chrome | WebAssembly | 39/39 | Pass |
| Edge | WebAssembly | 39/39 | Pass |
| Chrome | Production-published InteractiveServer | 39/39 | Pass |
| Edge | Production-published InteractiveServer | 39/39 | Pass |
| **Total** | **Four-cell matrix** | **156/156** | **Pass** |

JSON reports and screenshots are retained in the matching folders: `chrome-wasm/`, `chrome-server/`, `edge-wasm/`, and `edge-server/`. No JavaScript runtime exceptions were observed in the four passing cells. Both Server cells verify the first completed interactive circuit render and exercise the real production-published host.

Coverage includes native disclosure triggers and no nested interactive controls; initial multi-value hydration; separately named Tag dismiss actions; `HideClear`; native disabled and invalid states; RTL; actual pointer opening and `aria-expanded`/`aria-controls` linkage; named `listbox` and `option` semantics; stable option IDs, `aria-selected`, option position/set size and active descendant; keyboard focus transfer; ArrowDown/ArrowUp, Home/End, PageUp/PageDown, Enter and Space; Home/End over a 100-item virtualized list; multi-select toggle without nested controls; Escape dismissal and focus restoration; outside-click dismissal; **all 12 public `Placement` values** (`Top`, `Bottom`, `Left`, `Right`, `TopStart`, `TopEnd`, `RightStart`, `RightEnd`, `BottomStart`, `BottomEnd`, `LeftStart`, `LeftEnd`) with real trigger/popup rectangle measurements and side/alignment assertions; browser-emulated forced-colors focus outline; reduced-motion transition suppression; and a 320px no-page-level-horizontal-overflow check.

The WebAssembly cells additionally use the real demo Header Dark theme Switch to change the document theme and verify the DropdownSelect computed background/foreground colors, then restore Light. The InteractiveServer compatibility fixture intentionally has no shared Header, so that one Header-specific assertion is not run in Server. Each cell has the same 39 assertions because the WASM-only theme check is balanced by the Server-only first-interactive-render check.

The initial disclosure probe uses a bounded, reported native-button recovery only when the CDP pointer hit-test confirms that the intended point is over the actual trigger but pointer activation does not complete; the JSON report records `activationMode` and `pointerDiagnostic`. The passing Edge/Server run activated through the CDP pointer path (`pointerDiagnostic=false`).

## 2026-12-08 focus-reference regression follow-up

The shared `Button` no longer captures an `ElementReference` for every instance. Focus capture is opt-in only when the existing `data-bui-dropdown-select-trigger` unmatched attribute is present on the `DropdownSelect` trigger. Ordinary Buttons, including Menu triggers, retain the original render-tree region shape. A temporary cascading wrapper around the Popover trigger was rejected because it disconnected the disclosure state; the final implementation uses the existing trigger marker directly and keeps the Popover trigger as a direct child.

After this scoped change, the four real-browser cells were rerun locally against the current task tree: Chrome/Edge × WebAssembly/production-published InteractiveServer = **156/156** (39/39 per cell). All four JSON reports and screenshots were refreshed. The complete Release solution build remains 0 warnings / 0 errors and the full solution suite is **494/494**. Exact-head hosted CI for the resulting commit remains a separate required gate.

## 2026-12-08 shared Popover disclosure regression

The root Menu Edge/InteractiveServer regression was traced to Blazor Server replacing the trigger DOM after Popover had mutated JS-owned disclosure attributes. Popover now rebinds its managed ARIA record to the current trigger node and reconciles `aria-expanded` / `aria-controls` after Blazor DOM updates. Focus capture on the shared Button remains opt-in through the existing `data-bui-dropdown-select-trigger` marker; ordinary Buttons preserve their original render-tree shape.

The Popover JS bundle and related compatibility contracts pass **28 + 5 tests**. The shared root Menu Edge / production-published InteractiveServer regression was rerun three times independently on the corrected source: **120/120** (40/40 in each run), including the Escape-close / `aria-expanded=false` / trigger-focus assertion. Each run has its own JSON report and five screenshots under `local-menu-regression-popover-fix-final/repeat-edge-server-run-{1,2,3}/`. These are repeated single-cell Menu regression runs, not a four-cell Menu matrix and are kept separate from DropdownSelect evidence. The DropdownSelect four-cell matrix after the same fix is **156/156** (39 per cell).

## Native Windows screen-reader evidence

Post-Popover-fix NVDA 2026.3.2 rerun on Edge / production-published InteractiveServer: the UI Automation snapshot observed the named native trigger, filter edit, listbox/options, active option and trigger focus after Escape. However, the Speech Viewer transcript captured no usable announcement text (0/4 required accessibility tokens; the retained text file is empty), so this run is **not a spoken screen-reader pass**. An earlier pre-fix 39/39 scripted attempt is historical only and is not used as current-head acceptance. The isolated temporary NVDA process/profile was cleaned and the user's NVDA configuration remained unchanged.

Files: `native-nvda/edge-server/edge-server-nvda-uia.json`, `edge-server-speech-viewer.txt`, the corresponding browser JSON and screenshot.

## Native Windows High Contrast evidence

The current-source native Windows runs used Win32 `SystemParametersInfo` and headed Edge against a production-published InteractiveServer host; no browser forced-colors emulation was used. High Contrast White passed **38/38** and Edge reported `forced-colors: active`, `prefers-contrast: more`, and a visible 2px system-colored focus outline. High Contrast Black recorded **37/38**: the OS API readback reported the requested scheme, but Edge reported `forced-colors: false` and `prefers-contrast: false`, so the native contrast assertion failed. Both runs restored the exact original Windows state (flags=127, High Contrast White).

| Native Windows scheme | Result | Focused-listbox screenshot |
|---|---:|---|
| High Contrast Black | 37/38 | Failed: Edge did not expose native `forced-colors` |
| High Contrast White | 38/38 | Pass |

Each scheme folder also contains its JSON report and a full browser screenshot. The earlier browser-emulated forced-colors probe is not classified as native evidence.

## Penpot design review and parity

The correct Bluent v3 Penpot file, Page 80 (`6b3b1721-c479-8045-8009-0f67fd8994bf`), now contains four editable boards: anatomy/API, states/placement/tokens, accessibility/keyboard/RTL, and implementation parity/native accessibility evidence (`b6acb7b9-393b-80c1-8009-106cf2aaad91`). The two lower boards initially had child coordinates relative to the wrong origin; their coordinates were corrected and the boards were exported and visually inspected. All four boards now carry an **AI REVIEWED · VERIFIED** status rather than claiming a human signature.

## Not covered / not claimed

- Native Windows High Contrast White passes; Black is 37/38 because Edge did not expose native `forced-colors`. Narrator and VoiceOver were not tested. Current-head NVDA Speech Viewer captured no usable announcements (0/4 required speech tokens), so spoken AT acceptance is not claimed.
- All 12 public `Placement` values pass centered LTR geometry checks in each browser/render-mode cell. This does not certify every viewport-edge collision/reflow or all 12 positions in RTL.
- The 320px assertion verifies no page-level horizontal overflow. It does not certify every internal shell/sidebar scrolling descendant as overflow-free.
- Physical hardware-keyboard operation is not claimed; keyboard coverage is through real browser automation. Exact-head hosted CI remains a required gate before the PR is marked Ready for Review.

## Workflow authorization

The narrow maintainer exception for #463 only is recorded in [#552](https://github.com/vrassouli/Bluent/issues/552#issuecomment-7482400367) and the #463 readiness record ([comment](https://github.com/vrassouli/Bluent/issues/463#issuecomment-7482504197)), dated 2026-12-07. Foundations #417/#418/#419/#420/#425 are closed; the #421 Component Lab platform prerequisite was independently accepted on 2026-11-02 ([decision](https://github.com/vrassouli/Bluent/issues/421#issuecomment-6573052748)), while #421 remains In progress for the wider coverage ledger. Project #5 Status for #463 is In progress. This limited exception does not waive the component DoD or authorize #464, Review, Done, release or deployment.