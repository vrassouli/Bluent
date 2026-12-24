# Issue #542 — RedoToolbarButton evidence

**Component:** Bluent.UI.Utilities.RedoToolbarButton
**Task branch:** v3/issue-542-redotoolbarbutton
**Target:** bluent-v3 only
**Status:** Completed — PR #707 merged into bluent-v3; exact-head hosted CI: 47 success / 4 skipped / 0 failures

## Design provenance

Owned Penpot file: **Bluent v3 Design System** (b64f6665-c9ab-80b5-8008-c4ac99d9d000).

- Page 124: RedoToolbarButton anatomy, states & accessibility — 0d68bf3d-d0b1-80ec-8009-1e7abb47400c
- Board 01 anatomy/API — 0d68bf3d-d0b1-80ec-8009-1e7abb7aad63
- Board 02 availability/lifecycle — 0d68bf3d-d0b1-80ec-8009-1e7abd59dccb
- Board 03 accessibility/RTL/themes — 0d68bf3d-d0b1-80ec-8009-1e7ac151091d

The three boards are editable AI-authored engineering artifacts. They are not independent human designer sign-off or pixel-diff certification.

## Completed local verification

| Check | Result |
|---|---|
| Focused RedoToolbarButtonRenderSemanticsTests | 5 passed, 0 failed |
| Bluent.UI.Utilities Release build, warnings as errors | 0 warnings, 0 errors |
| Bluent.UI.Demo.Pages Release build, warnings as errors | 0 warnings, 0 errors |
| Bluent.sln Release build, warnings as errors | 13 projects built; 0 warnings, 0 errors |
| Bluent.sln Release tests | 963 passed, 0 failed, 0 skipped |
| check_v3_docs_contract.py | 0 findings |
| check_v3_skill_contract.py | 7 Skills reviewed, 0 errors |
| check_markdown_links.py | 599 Markdown files checked |
| audit_v3_public_inventory.py --check | 140 source candidates; 66 retrieval families; check mode passed |
| git diff --check | Passed |
| Release SSR dotnet publish | Passed |

The component's existing three-parameter CLR surface remains unchanged. Focused renderer tests cover native disabled state, Do/Undo/Redo/Reset transitions, manager replacement and stale-manager notifications, icon-only accessible-name fallback, visible Text precedence, and EditorRequired.

## Published browser evidence

The Production-published Bluent.UI.Demo.SSR host served /components/redo-toolbar-buttons with the page's InteractiveAuto render mode.

**Microsoft Edge 159.0.4402.70 — automated CDP probe, 29/29 passed**

- Initial native disabled state and Persian icon-only accessible name.
- Add command → Undo enabled; Undo → value restored and Redo enabled; Redo → value reapplied and Redo disabled.
- New command clears the old redo stack.
- Reset clears both stacks and refreshes the parent page.
- Switching between two documents follows their independent CommandManager instances; switching back restores the original manager's own state.
- LTR toolbar: named role, one sequential Tab stop, ArrowLeft/ArrowRight, Home/End, native Space activation and the shared 2px focus-visible ring.
- RTL Persian toolbar: two icon-only actions have localized accessible names; ArrowLeft advances Undo → Redo and ArrowRight returns Redo → Undo.
- Light/Dark: the focused ToolbarButton uses distinct shared focus-ring tokens in both modes.
- Forced-colors browser emulation activates shared system-color styling; reduced-motion emulation removes the ToolbarButton transition.
- Desktop viewport 1024 × 900; document scroll width 1009px. Mobile viewport 320 × 800; document scroll width 320px, with no horizontal overflow.
- No browser console exceptions or HTTP/network failures.

Retained runtime files:

- Edge production runtime report: runtime/redo-toolbarbutton-edge-production.json
- Edge desktop screenshot: runtime/redo-toolbarbutton-edge-desktop.png
- Edge 320px screenshot: runtime/redo-toolbarbutton-edge-mobile-320.png
- Probe source: scripts/quality/probe_v3_redotoolbarbutton.mjs

**Google Chrome 159.0.8154.108 — interactive production-host verification**

The same published route was exercised at 929 × 917 and 320 × 800. Add, Undo, Redo, new-command invalidation, Reset, document switching, live value/status refresh and the Persian accessible name were verified. Browser diagnostics were clear after a clean reload. The 320px snapshot showed controls within the viewport.

These runs validate the Production-published SSR host and InteractiveAuto behavior; they do not claim separately forced WebAssembly-only and InteractiveServer-only matrices.

## Remaining validation boundaries

- A separately forced WebAssembly-only versus InteractiveServer-only run was not performed.
- The forced-colors and reduced-motion checks use browser media emulation; native Windows Contrast Themes were not exercised.
- A separately forced WebAssembly-only versus InteractiveServer-only host matrix was not run.
- Physical touch-device behavior and spoken screen-reader output were not independently exercised.
- Exact-head hosted PR #707 CI passed: 47 success / 4 skipped / 0 failures; PR #707 merged into bluent-v3.

Browser-emulated forced-colors or accessibility-tree inspection must not be described as native OS contrast-theme or spoken assistive-technology acceptance.
