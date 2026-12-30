# Issue #543 - UndoToolbarButton evidence

**Component:** Bluent.UI.Utilities.UndoToolbarButton
**Task branch:** v3/issue-543-undotoolbarbutton
**Target:** bluent-v3 only
**Status:** Completed — PR #709 merged into bluent-v3; exact-head hosted CI: 49 success / 4 skipped / 0 failures.

## Design provenance

Owned Penpot file: **Bluent v3 Design System** (b64f6665-c9ab-80b5-8008-c4ac99d9d000).

- Page 126: UndoToolbarButton anatomy, states and accessibility - 0d68bf3d-d0b1-80ec-8009-1e8ac08116be
- Board 01 anatomy/API - 0d68bf3d-d0b1-80ec-8009-1e8af854629d
- Board 02 availability/lifecycle - 0d68bf3d-d0b1-80ec-8009-1e8afa6fe13c
- Board 03 accessibility/RTL/themes - 0d68bf3d-d0b1-80ec-8009-1e8aff51ab97

[Open Page 126 in Penpot](https://pixa.akbaramd.ir/#/workspace?team-id=b64f6665-c9ab-80b5-8008-c3c17dfc1705&file-id=b64f6665-c9ab-80b5-8008-c4ac99d9d000&page-id=0d68bf3d-d0b1-80ec-8009-1e8ac08116be&layout=layers).

These are editable AI-authored engineering boards. They are not independent human designer sign-off, pixel-diff certification or native accessibility evidence.

## Completed verification

| Check | Result |
|---|---|
| Focused UndoToolbarButtonRenderSemanticsTests | 6 passed, 0 failed |
| Bluent.UI.Utilities Release build (warnings as errors) | 0 warnings, 0 errors |
| Bluent.UI.Demo.Pages Release build (warnings as errors) | 0 warnings, 0 errors |
| Bluent.sln Release build (warnings as errors) | 0 warnings, 0 errors |
| Full Bluent.sln Release test suite | 979 passed, 0 failed, 0 skipped |
| v3 Docs contract | PASS, 0 findings |
| v3 Skills contract | PASS, 7 reviewed files, 0 errors |
| Markdown links | PASS, 609 files checked |
| Public inventory check | PASS, 66 retrieval families |
| Component Lab contract | PASS, 18/18 original pilot families and 66/66 source-mapped families |
| Production Edge 159 browser probe | 20/20 checks passed |
| Production Chrome 159 browser probe | 20/20 checks passed |
| PowerShell runner, JavaScript probe and GitHub Actions YAML syntax | Passed |
| git diff --check | Passed |

The six focused tests cover command additions, multiple undo levels, save-point behavior, Reset via SavePointChanged, null-manager native disabled state, icon-only Tooltip naming, visible Text precedence, manager replacement, stale-manager notifications, disposal/unsubscription and the exact three direct public parameters with EditorRequired.

## Retained browser artifacts

Production-published Bluent.UI.Demo.SSR / InteractiveAuto at /components/undo-toolbar-buttons was exercised with Chromium 159, once through Edge 159 and once through Chrome 159. Each browser passed all 20 assertions with no console exceptions or HTTP/network failures.

- Edge: runtime/edge-undo-production.json, edge-undo-desktop.png, edge-undo-mobile-320.png.
- Chrome: runtime/chrome-undo-production.json, chrome-undo-desktop.png, chrome-undo-mobile-320.png.

Both reports cover initial disabled state, command-driven enablement, undo levels, save-point preservation, Reset, switching independent managers, Persian icon-only accessible name, LTR/RTL toolbar direction, sequential Tab stop, native Enter/Space activation, theme token resolution, browser-emulated forced-colors/reduced-motion and 320px horizontal overflow.

## Historical verification boundaries after hosted closeout

- Exact-head hosted PR #709 CI completed: 49 success / 4 skipped / 0 failures; PR #709 is merged into bluent-v3. The browser evidence remains InteractiveAuto and is not a separate forced WASM-only/Server-only matrix.

## Honest validation boundaries

The production browser check exercised InteractiveAuto on the Production-published SSR host; separately forced WebAssembly-only and InteractiveServer-only routes are not claimed. Forced-colors and reduced-motion were browser media emulations, not native Windows Contrast Themes. DOM inspection and keyboard dispatch are not spoken Narrator/NVDA/VoiceOver validation. The editable Penpot boards are not human designer approval.
