# Issue #458 — Overlay verification evidence

**Date:** 2026-12-06
**Branch:** `v3/issue-458-overlay` → `bluent-v3`
**Status:** implementation evidence captured; visual review/CI/PR acceptance remain open.

## Actual browser evidence

- Browser: headless Google Chrome on Dev01.
- Render mode: real Blazor WebAssembly Debug demo host, route `/components/overlays`.
- Result: **18/18 assertions passed**, zero uncaught Chromium runtime exceptions.
- Machine-readable report: [`chrome-wasm-overlay-report.json`](chrome-wasm-overlay-report.json).
- Screenshot: [`overlay-dark-standalone.png`](overlay-dark-standalone.png).

The run verifies viewport coverage at 320×760, 768×900 and 1440×1000 with no horizontal document overflow; unchanged scrim geometry under RTL; Light token computed as `rgba(0,0,0,.4)` and Dark token as `rgba(0,0,0,.5)`; return to the original Light theme; Standard `fade-in` timing; Reduced Motion animation duration/delay of zero; click propagation stopped at nested ChildContent; explicit inner close; uncovered scrim dismissal; DrawerContainer composition and actual modal-backdrop dismissal; DialogContainer composition; and absence of uncaught browser runtime exceptions.

This browser-emulated test is not native Windows/macOS contrast-theme acceptance or spoken screen-reader certification. It tests the standalone scrim plus Dialog/Drawer container composition and modal-backdrop dismissal, not every nested/focus lifecycle in those containers.

## Build and automated checks

| Check | Result |
|---|---|
| `npm run build:scss --prefix src/Bluent.UI` | Passed; existing Sass/Bootstrap `@import` deprecation warnings only |
| `dotnet build src/Bluent.UI/Bluent.UI.csproj --configuration Release --no-restore -warnaserror` | Passed; 0 warnings, 0 errors |
| `dotnet build src/Bluent.UI.Demo.Pages/Bluent.UI.Demo.Pages.csproj --configuration Release --no-restore -warnaserror` | Passed; 0 warnings, 0 errors |
| `dotnet build src/Bluent.UI.Demo/Bluent.UI.Demo.csproj -c Debug --no-restore --nologo -v quiet` | Passed; 0 warnings, 0 errors |
| Focused `OverlayRenderSemanticsTests` | Passed; 3/3 tests |
| `python scripts/quality/test_v3_overlay_contract.py` | Passed; 5/5 tests |
| `python scripts/quality/check_v3_docs_contract.py` | Passed; 0 findings |
| `python scripts/quality/check_v3_skill_contract.py` | Passed; 7 reviewed Skills, 0 errors |
| `git diff --check` | Passed |

## Not yet accepted

- Figma board `210:155` / component set `209:170` is an editable source-aligned **design study**, not independent human designer sign-off or pixel-diff acceptance. [Open Figma board](https://www.figma.com/design/JfxkDgSbNr8W0ppUZPQPHc?node-id=210-155).
- No native OS high-contrast/forced-colors review or real spoken assistive-technology sign-off is claimed.
- No GitHub CI run or PR review is implied by these local results.
- No merge, package publication, deployment, or change to v2.x/`Dev`/`main` was performed.

Issue #458 remains **In progress** pending remaining design review and repository PR/CI acceptance gates.
