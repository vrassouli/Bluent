# Issue #458 â€” Overlay verification evidence

**Date:** 2026-12-06
**Branch:** `v3/issue-458-overlay` â†’ `bluent-v3`
**Status:** native High Contrast/NVDA Dialog checks and current Chrome/WASM 21/21 are captured. Independent design parity and the updated exact-head CI/PR acceptance remain open.

## Actual browser evidence

- Browser: headless Google Chrome on Dev01.
- Render mode: real Blazor WebAssembly Debug demo host, route `/components/overlays`.
- Result: **21/21 assertions passed**, zero uncaught Chromium runtime exceptions.
- Machine-readable report: [`chrome-wasm-overlay-report.json`](chrome-wasm-overlay-report.json).
- Screenshot: [`overlay-dark-standalone.png`](overlay-dark-standalone.png).

The run verifies viewport coverage at 320Ã—760, 768Ã—900 and 1440Ã—1000 with no horizontal document overflow; unchanged scrim geometry under RTL; Light token computed as `rgba(0,0,0,.4)` and Dark token as `rgba(0,0,0,.5)`; return to the original Light theme; Standard `fade-in` timing; Reduced Motion animation duration/delay of zero; click propagation stopped at nested ChildContent; explicit inner close; uncovered scrim dismissal; DrawerContainer composition and actual modal-backdrop dismissal; DialogContainer composition; and absence of uncaught browser runtime exceptions.

The current 21/21 Chrome/WASM run includes the named Dialog semantics, Escape dismissal and explicit focus-return assertions. A separate native Windows 11 High Contrast Black + Edge + NVDA Speech Viewer session is now recorded below for the standalone scrim and the configured modal Dialog. It does not certify every screen reader or platform. The Drawer demonstration validates sibling-layer/backdrop dismissal only; its semantics/focus/Escape gaps are tracked separately in #460.

## Build and automated checks

| Check | Result |
|---|---|
| `npm run build:scss --prefix src/Bluent.UI` | Passed; existing Sass/Bootstrap `@import` deprecation warnings only |
| `dotnet build src/Bluent.UI/Bluent.UI.csproj --configuration Release --no-restore -warnaserror` | Passed; 0 warnings, 0 errors |
| `dotnet build src/Bluent.UI.Demo.Pages/Bluent.UI.Demo.Pages.csproj --configuration Release --no-restore -warnaserror` | Passed; 0 warnings, 0 errors |
| `dotnet build src/Bluent.UI.Demo/Bluent.UI.Demo.csproj -c Debug --no-restore --nologo -v quiet` | Passed; 0 warnings, 0 errors |
| Focused `OverlayRenderSemanticsTests` | Passed; 3/3 tests |
| `python scripts/quality/test_v3_overlay_contract.py` | Passed; 6/6 tests, including named-Dialog semantics/configuration |
| `python scripts/quality/check_v3_docs_contract.py` | Passed; 0 findings |
| `python scripts/quality/check_v3_skill_contract.py` | Passed; 7 reviewed Skills, 0 errors |
| `git diff --check` | Passed |

## Native Windows High Contrast and screen-reader evidence

- Host: Windows 11 Pro, build 28000; Microsoft Edge; NVDA with Speech Viewer. Windows High Contrast Black was enabled natively for this run (SPI flags 127) and the original user setting (flags 126, scheme High Contrast Black) was restored after capture.
- The earlier standalone Overlay announcement was captured by NVDA. The retained Speech Viewer transcript predates the final Dialog launcher label.
- The native NVDA transcript announces “Overlay demonstration dialog”, its description and “Press Escape to close it.” It was captured from the earlier MessageBox demo trigger; final named-dialog configuration/keyboard/focus behavior is validated separately by the current 21/21 Chrome/WASM probe.
- The retained Speech Viewer transcript confirms NVDA announced the Dialog name/description, but its trigger was the earlier “Open modal message box” demo. Do not treat it as native focus-return evidence for the final launcher. The current browser probe independently verifies Escape dismissal and focus return to `overlay-dialog-launcher` (21/21). The native High Contrast Edge capture is `windows-high-contrast-black-dialog.png`.
- This is targeted Windows/Edge/NVDA evidence, not cross-screen-reader or blanket WCAG certification. The Drawer preview is backdrop/composition only; its missing modal semantics/focus/Escape behavior is tracked separately in #460.

## Not yet accepted

- Figma board `210:155` / component set `209:170` is an editable source-aligned **design study**, not independent human designer sign-off or pixel-diff acceptance. [Open Figma board](https://www.figma.com/design/JfxkDgSbNr8W0ppUZPQPHc?node-id=210-155).
- Drawer accessibility/focus/Escape remains separate work in [#460](https://github.com/vrassouli/Bluent/issues/460); this is not an Overlay defect.
- PR #602 exact-head CI previously passed 49/49 on commit `884ff106`; the current native/Dialog-demo changes are being submitted as a new commit and require a fresh exact-head CI run.
- No merge, package publication, deployment, or change to v2.x/`Dev`/`main` was performed.

Issue #458 remains **Review** while the updated PR completes CI and the independent design/parity review is pending.
