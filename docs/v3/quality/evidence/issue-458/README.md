# Issue #458 — Overlay verification evidence

**Date:** 2026-12-06
**Branch:** `v3/issue-458-overlay` → `bluent-v3`
**Status:** implementation evidence is complete; its latest pre-typography implementation/evidence head hosted CI passed 49/49. This follow-up records the delegated Fluent typography decision, Figma-only preview fallback, and refreshed task documentation; confirm exact-head CI on PR #602 before merge. No separate human typography sign-off gate remains.

## Actual browser evidence

- Browser: headless Google Chrome on Dev01.
- Render mode: real Blazor WebAssembly Debug demo host, route `/components/overlays`.
- Result: **21/21 assertions passed**, zero uncaught Chromium runtime exceptions.
- Machine-readable report: [`chrome-wasm-overlay-report.json`](chrome-wasm-overlay-report.json).
- Screenshot: [`overlay-dark-standalone.png`](overlay-dark-standalone.png).

The run verifies viewport coverage at 320×760, 768×900 and 1440×1000 with no horizontal document overflow; unchanged scrim geometry under RTL; Light token computed as `rgba(0,0,0,.4)` and Dark token as `rgba(0,0,0,.5)`; return to the original Light theme; Standard `fade-in` timing; Reduced Motion animation duration/delay of zero; click propagation stopped at nested ChildContent; explicit inner close; uncovered scrim dismissal; DrawerContainer composition and actual modal-backdrop dismissal; DialogContainer composition; and absence of uncaught browser runtime exceptions.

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
- The retained NVDA Speech Viewer transcript was captured with the earlier “Open modal message box” trigger. It confirms announcement of “Overlay demonstration dialog” and its description, but it does not evidence native Escape handling or focus restoration for the final launcher. The current Chrome/WASM probe independently verifies Escape dismissal and focus return to `overlay-dialog-launcher` (21/21). The native High Contrast Edge capture is `windows-high-contrast-black-dialog.png`.
- This is targeted Windows/Edge/NVDA evidence, not cross-screen-reader or blanket WCAG certification. The Drawer preview is backdrop/composition only; its missing modal semantics/focus/Escape behavior is tracked separately in #460.

## Figma design evidence and delegated typography decision

- Figma board `210:155` / component set `209:170` is editable and visually reviewed. It includes Light/Dark × Standard/Reduced variants, owner-Dialog composition, exact source API/ownership inventory and five supplementary specimens: 320px, 768px, 1440px, RTL and forced-colors owner boundary. The five specimens are labelled schematic and are not pixel-scaled runtime captures. [Open Figma board](https://www.figma.com/design/JfxkDgSbNr8W0ppUZPQPHc?node-id=210-155).
- **Typography decision recorded:** Product runtime retains the Fluent `--fontFamilyBase` Segoe UI-first stack. Figma uses Roboto Regular/SemiBold on all Overlay text layers only as an editor-preview fallback because Segoe UI is unavailable in this file's font catalog. This does not change runtime typography; the delegated design decision treats product source as authoritative, with no separate human sign-off gate. Pixel-diff certification is not claimed. The Figma board has all 89 text layers set to Roboto Regular/SemiBold, and no Inter text remains. This is an editor-only preview substitution; source/runtime typography is unchanged.
- Drawer accessibility/focus/Escape remains separate work in [#460](https://github.com/vrassouli/Bluent/issues/460); this is not an Overlay defect.
- Implementation/evidence head `029d4fdc6524972a1c929f9c4e2c22036620078d`: **49/49 hosted checks succeeded, 0 failures, 0 pending**. This supersedes the earlier run on `884ff106`. The subsequent documentation/handoff synchronization must also pass its exact-head checks before merge; use the latest check state on PR #602.
- No merge, package publication, deployment, or change to v2.x/`Dev`/`main` was performed.

Issue #458 remains **Open / Review**: implementation/evidence CI is green; current documentation/Figma typography follow-up exact-head CI and maintainer acceptance/merge must be confirmed before completion.
