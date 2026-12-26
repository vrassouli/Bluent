# SplitPanel / DockPanel #769 — delivery evidence

**Implementation state:** complete on `v3/issue-769-workspace-floating-overlay`, targeting `bluent-v3` only. This is unreleased v3 work; existing 2.x source, docs, packages, `Dev`, `main`, releases, and deployments are unchanged.

## Design artifact

Owned Penpot file **Bluent v3 Design System** (`b64f6665-c9ab-80b5-8008-c4ac99d9d000`):

- Page 137: `7a328fe9-730b-808a-8009-1ff9e5f8e0ab`
- Board: `#769 · Workspace-level floating overlay · AI engineering proposal` (`be0cce50-6da6-80bd-8009-27c937394b6f`)

This is an editable AI-authored engineering proposal. It is not an independent human designer approval or pixel-diff certification.

## Implementation summary

- **Overlay ownership & zero Grid reservation:** `.bui-split-panel` (`position: relative`) owns the floating overlay layer. Active floating `.split-panel` regions (`Start`, `End`, `Top`, `Bottom`) receive `.floating` (`position: absolute; margin: 0`), removing them from CSS Grid track sizing per CSS Grid §9.1 so `Center` retains its exact full workspace geometry.
- **Workspace bounds & logical positioning:** Floating `Start`, `End`, `Top`, and `Bottom` panels anchor to `grid-row: 2 / span 3; grid-column: 2 / span 3`—strictly below `Header`, above `Footer`, and inside persistent `StartSide`/`EndSide` rails—using logical `inset-inline-start`, `inset-inline-end`, `inset-block-start`, and `inset-block-end` across LTR and RTL without global portals or new global z-index tokens.
- **Independent Pinned vs. Floating sizing:** `SplitPanelContainer` stores Pinned dimensions (`_sizes`, `_measuredSizes`) separately from Floating dimensions (`_floatingSizes`, `_floatingMeasuredSizes`). Resizing a floating panel via pointer or keyboard clamps to configured `*MinSize`/`*MaxSize` without modifying `Center` or neighboring Grid tracks, and mode switches restore each mode's dimension.
- **Multiple overlays & deterministic stacking:** `_floatingOrder` drives `--bui-floating-z-offset` over existing `--zIndexFloatingContainer`. Interacting with a floating panel (pointer down, focusin, pointer resize, or keyboard resize) promotes it to the front while exposed `Center` controls remain directly interactive.
- **Lifecycle & isolation:** `DockContainer.razor` breaks the cascading `SplitPanel` inside `@ActivePanel.ChildContent` to isolate nested dock hosts. `DockContainer.razor.cs` reads `IDockService` mode on `DockName` changes without mutating `[Parameter] DockMode` internally, resets stale region sizing, and cleans up `SplitPanel` floating/collapsed/resize/size state on disposal. Standalone non-SplitPanel `.bui-dock-container.floating` fallback is preserved.
- **Public API preservation:** Zero public API changes across `SplitPanelContainer`, `DockContainer`, `DockPanel`, `DockBar`, `IDockService`, and `SplitArea`.

## Production browser verification

Executed against a Release-published (`-warnaserror`) `Bluent.UI.Demo.SSR` host using the InteractiveServer probe route `/compatibility/split-panel-floating-server` via `scripts/quality/probe_v3_splitpanel_floating_issue769_browser.mjs` and `scripts/quality/run_v3_splitpanel_floating_issue769_browser.ps1`.

| Browser | Assertions | Runtime errors | HTTP failures |
|---|---:|---:|---:|
| Chrome (`Chrome/159.0.8154.113`) | **22/22 passed** | 0 | 0 |
| Edge | **22/22 passed** | 0 | 0 |

Retained reports and screenshots in `browser-production/`:

- `chrome-report.json`, `edge-report.json`
- `chrome-01-pinned-initial.png`, `chrome-02-all-floating.png`, `chrome-03-rtl-floating.png`, `chrome-04-dark-floating.png`, `chrome-05-forced-colors.png`
- `edge-01-pinned-initial.png`, `edge-02-all-floating.png`, `edge-03-rtl-floating.png`, `edge-04-dark-floating.png`, `edge-05-forced-colors.png`

The 22 assertions in each browser verify:

1. InteractiveServer hydration.
2. Initial Pinned layout geometry (`Center` `554×238` in Chrome desktop viewport) vs. Floating geometry (`Center` expands to `974×478`, matching exact workspace bounds `startSide.right=226..endSide.left=1200`, `header.bottom=131..footer.top=609`).
3. All four floating positions (`Start`, `End`, `Top`, `Bottom`) simultaneously anchored inside workspace bounds without overlapping `Header`, `Footer`, `StartSide`, or `EndSide`.
4. Exposed `Center` hit-testing (`elementFromPoint`) and real click interaction while all four floating overlays are open.
5. Deterministic stacking order and bring-to-front on pointer click (`Start` promoted from `zIndex: 1000` to `1003` above `Bottom: 1002`).
6. Independent Floating pointer resize (`Start` `220px → 290px`, clamped to `MinSize=180 / MaxSize=320`) without changing `Center` geometry (`974×478`).
7. Independent Floating keyboard resize (`End` `Shift+ArrowLeft` `220px → 230px`) without changing `Center` geometry.
8. Mode switching (`Floating → Pinned → Floating`) restoring exact Pinned (`225px`) and Floating (`290px`) dimensions.
9. Closing and reopening a floating panel without stale overlays or `Center` geometry shifts.
10. Dynamic `DockName` switching (`dock-start → dock-alt`) without leaking floating state.
11. RTL logical positioning (`Start` anchored to right edge `1200`, `End` anchored to left edge `226`).
12. Responsive stability across Tablet (`768px`), Mobile (`390px`), and Mobile (`320px`) with `<= 1px` horizontal overflow.
13. Light theme, Dark theme, reduced-motion emulation (`animationName: none`), and browser-emulated forced-colors (`CanvasText` / active border).

## Remaining limitations

- Native Windows High Contrast / Contrast Themes and spoken screen-reader (Narrator/NVDA/VoiceOver) sessions were not performed; browser-emulated forced-colors and DOM/ARIA checks are not substitutes for those tests.
- The Penpot board (`be0cce50-6da6-80bd-8009-27c937394b6f`) is an AI-authored engineering proposal, not an independent human designer sign-off or automated pixel-diff certificate.
- PR targets `bluent-v3` only; do not merge into `Dev` or `main` or publish NuGet packages.
