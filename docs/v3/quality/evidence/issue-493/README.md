# Issue #493 — ToolbarButtons evidence

**Task branch:** v3/issue-493-toolbarbuttons
**Target:** bluent-v3
**Status:** implementation in progress; do not treat local checks as final acceptance.

## Design provenance

Editable Penpot source: **Bluent v3 Design System**, file b64f6665-c9ab-80b5-8008-c4ac99d9d000, page 101 · ToolbarButtons · #493 (ef59e0f3-774a-8037-8009-195ca448ae38).

- Anatomy/API board: ef59e0f3-774a-8037-8009-195ca46d63d3
- Command state/theme/responsive board: ef59e0f3-774a-8037-8009-195d014e64d7
- Accessibility/RTL/lifecycle board: ef59e0f3-774a-8037-8009-195d07f8010c

The boards are editable AI-authored engineering design artifacts. Their review is recorded as AI-performed; this is not a human designer sign-off or pixel-diff certification.

## Implementation scope

- Preserve the three source-backed helpers and direct parameter contracts.
- Observe both CommandExecuted and SavePointChanged so Reset updates Undo/Redo state.
- Dispatch event-driven renders through the Blazor dispatcher; detach subscriptions on parameter replacement and disposal.
- Forward Text or, for icon-only actions, Tooltip as the contextual MenuLabel fallback.
- Add a dedicated document editor demo showing an explicit host save point, separate document managers and Persian RTL.
- Keep generic Toolbar demo and existing 2.x reference/assets unchanged.

## Local validation checkpoint

| Check | Result |
|---|---|
| Bluent.UI.Utilities Debug build, warnings as errors | Passed · 0 warnings, 0 errors |
| ToolbarButtonsRenderSemanticsTests | Passed · 3/3 |
| Bluent.UI.Demo.Pages Debug build, warnings as errors | Passed · 0 warnings, 0 errors |

Focused renderer tests cover initial state, Do, save point, Undo, Redo, Reset, icon-only accessible labels and the existing public parameter surface.

## Chrome Debug runtime check

A local Chrome Debug run of /components/toolbar-buttons returned HTTP 200 and exercised the interactive document workflow. The saved machine-readable summary is [chrome-debug-runtime.json](chrome-debug-runtime.json). It includes initial disabled state, Add edit, Undo/Redo, Save and save-point state, Undo after Save, Redo to the saved point, switching between two independent document managers, icon-only Persian accessible names, ArrowRight + Space invoking Redo, Dark theme, global RTL, and a 390 × 844 responsive viewport.

This is one local Chrome Debug session; it is not a production-published Server/WebAssembly matrix or Edge run. Native Windows Contrast Themes and spoken assistive-technology output remain untested. Browser screenshots were inspected but the capture service does not persist the PNG bytes.
## Pending before Review

- Manager replacement is covered by the focused HtmlRenderer test; disposal and stale-event guards are source-audited.
- Run focused tests and all relevant Release builds/tests.
- Run documentation, Skills, Markdown-link and inventory contracts.
- Exercise /components/toolbar-buttons in real browser LTR/RTL, Light/Dark and production Server/WebAssembly as available; record exact SHA and retained reports/screenshots.
- Complete AI-performed source, design, accessibility and acceptance review against the actual Penpot artifact.
- Push the task branch, open a PR targeting bluent-v3, and record exact-head hosted CI.
- Move Project #5 to Review only when the PR and all required evidence are ready.

## Explicit evidence limits

No native Windows Contrast Themes test, spoken Narrator/NVDA/VoiceOver test, independent human design signature, pixel-diff certification, blanket WCAG certification or deployment has been performed or claimed at this checkpoint.
