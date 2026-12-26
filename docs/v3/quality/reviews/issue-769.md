# SplitPanel / DockPanel #769 — delegated AI review record

**Review type:** AI-performed implementation, source, design, accessibility, and acceptance review. **No human reviewer or designer sign-off is claimed.**

- Issue: https://github.com/vrassouli/Bluent/issues/769
- Task branch: `v3/issue-769-workspace-floating-overlay`
- Intended PR base: `bluent-v3`
- Review date: 2026-12-26
- Evidence: [`../evidence/issue-769/README.md`](../evidence/issue-769/README.md)
- Design: Owned Penpot **Bluent v3 Design System** (`b64f6665-c9ab-80b5-8008-c4ac99d9d000`), Page 137 (`7a328fe9-730b-808a-8009-1ff9e5f8e0ab`), board `#769 · Workspace-level floating overlay · AI engineering proposal` (`be0cce50-6da6-80bd-8009-27c937394b6f`).

## Review scope and decisions

1. **Normal layout vs. floating overlay separation — accepted.** `.bui-split-panel` owns the overlay layer via `position: relative` and CSS Grid §9.1 absolute-positioned grid-area anchoring (`grid-row: 2 / span 3; grid-column: 2 / span 3`). Floating panels reserve zero Grid track space; `Center` retains exact workspace geometry; `Header`, `Footer`, `StartSide`, and `EndSide` remain outside the overlay. No global portal or new global z-index token was introduced.
2. **All four logical positions & RTL — accepted.** `Start`, `End`, `Top`, and `Bottom` use logical `inset-inline-start`, `inset-inline-end`, `inset-block-start`, and `inset-block-end`. Verified in both LTR and RTL in Chrome and Edge.
3. **Independent Pinned vs. Floating resizing — accepted.** Separate Pinned (`_sizes`, `_measuredSizes`) and Floating (`_floatingSizes`, `_floatingMeasuredSizes`) storage ensures floating pointer and keyboard resizes respect `*MinSize`/`*MaxSize` without altering `Center` or sibling Grid tracks, and mode switches restore each mode's dimension.
4. **Multiple overlays & stacking — accepted.** `_floatingOrder` and `--bui-floating-z-offset` provide deterministic stacking over `--zIndexFloatingContainer`, with bring-to-front on pointer down, focusin, pointer resize, and keyboard resize. Exposed `Center` surfaces pass real `elementFromPoint` and click hit-testing.
5. **Lifecycle, `DockName` isolation, and nested hosts — accepted.** `DockContainer.razor` breaks the cascading `SplitPanel` inside `@ActivePanel.ChildContent`. `DockContainer.razor.cs` syncs mode from `IDockService` on `DockName` switches without mutating `[Parameter] DockMode` internally, resets stale region sizing, and cleans up `SplitPanel` state on disposal.
6. **Public API compatibility — accepted.** All public APIs on `SplitPanelContainer`, `DockContainer`, `DockPanel`, `DockBar`, `IDockService`, and `SplitArea` are preserved unchanged. Standalone non-SplitPanel `.bui-dock-container.floating` fallback is retained.
7. **Responsive, themes, reduced motion, forced colors — accepted for tested states.** Verified in Chrome and Edge across Desktop, Tablet (`768px`), Mobile (`390px`, `320px`), Light/Dark themes, LTR/RTL, reduced-motion emulation, and browser-emulated forced-colors.
8. **Docs, demos, and tests — accepted.** Updated canonical SplitPanel and DockPanel references, design/API contracts, `DockPanels.razor` demo, v3 changelog, unit/renderer tests (`SplitPanelFloatingOverlayTests.cs`), and production browser probe/runner.

## Findings and remediation

| Severity | Finding | Resolution |
|---|---|---|
| High | `DockContainer.razor.cs` previously mutated `[Parameter] DockMode` internally, causing `DockName` switches from a floating area to a pinned area to misdetect an explicit caller override and leak floating state. | Removed internal assignments to `[Parameter] DockMode`, tracked `_lastParameterDockMode` cleanly, and synchronized mode from `IDockService.GetDockMode(DockName)` on `DockName` changes. Verified in Chrome and Edge (22/22 each). |
| Medium | `DockContainer.razor` did not break the cascading `SplitPanel` inside `@ActivePanel.ChildContent`, allowing nested dock hosts to mutate outer `SplitPanel` sizing/floating state. | Wrapped `@ActivePanel.ChildContent` in `<CascadingValue Value="@((SplitPanel?)null)" IsFixed="true">`. |
| Low | `SplitPanel.cs` initially computed dynamic RenderTree attribute sequence numbers when conditionally adding floating handlers. | Fixed to compile-time literal sequence numbers `0..9`. |

## Accessibility and evidence limitations

- Spoken screen-reader (Narrator/NVDA/VoiceOver) sessions were not performed and are not claimed.
- Forced-colors and reduced-motion were browser-emulated only; native Windows Contrast Themes were not tested.
- The Penpot board is an AI-authored engineering proposal, not an independent human designer approval or pixel-diff certification.

## Workflow disposition

All local implementation, testing, browser verification, documentation, and review checks are complete on `v3/issue-769-workspace-floating-overlay` targeting `bluent-v3`. Do not merge into `Dev` or `main`, and do not publish packages or create releases.
