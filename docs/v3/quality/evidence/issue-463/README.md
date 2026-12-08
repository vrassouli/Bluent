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

## Not covered / not claimed

- Browser-emulated forced-colors is covered; native Windows Contrast Themes are not evidenced.
- Spoken screen-reader output (Narrator/NVDA/VoiceOver) is not evidenced. Chromium DOM/AX results are not spoken AT acceptance.
- All 12 public `Placement` values now pass centered LTR geometry checks in each browser/render-mode cell. This does not certify every viewport-edge collision, every responsive reflow, or all 12 positions in RTL.
- The 320px assertion verifies no page-level horizontal overflow. It does not certify every internal shell/sidebar scrolling descendant as overflow-free.
- Native Windows Contrast Themes, spoken screen-reader output, human design sign-off/pixel-diff parity and exact-head hosted CI remain pending. The editable Penpot boards are engineering proposals, not a human-signed acceptance record.

## Workflow authorization

The narrow maintainer exception for #463 only is recorded in [#552](https://github.com/vrassouli/Bluent/issues/552#issuecomment-7482400367) and the #463 readiness record ([comment](https://github.com/vrassouli/Bluent/issues/463#issuecomment-7482504197)), dated 2026-12-07. Foundations #417/#418/#419/#420/#425 are closed; the #421 Component Lab platform prerequisite was independently accepted on 2026-11-02 ([decision](https://github.com/vrassouli/Bluent/issues/421#issuecomment-6573052748)), while #421 remains In progress for the wider coverage ledger. Project #5 Status for #463 is In progress. This limited exception does not waive the component DoD or authorize #464, Review, Done, release or deployment.