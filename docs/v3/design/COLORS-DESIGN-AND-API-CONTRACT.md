# Colors — design and API contract (Issue #530)

> Owned Bluent v3 Design System artifact. AI-authored engineering proposal; not an independent human designer sign-off or pixel-diff certification.

## Provenance

- File: **Bluent v3 Design System**
- File ID: `b64f6665-c9ab-80b5-8008-c4ac99d9d000`
- Page: `119 · Colors auto-palette & Fluent contract · #530`
- Page ID: `a65f3fc3-f6d0-80b7-8009-1cb22a7d6360`
- Editable boards:
  - Anatomy and API boundary: `a65f3fc3-f6d0-80b7-8009-1cb22ab09155`
  - Theme-aware automatic palette: `a65f3fc3-f6d0-80b7-8009-1cb22b38fe17`
  - Precedence, RTL and accessibility: `a65f3fc3-f6d0-80b7-8009-1cb22c33d57c`
- [Open the owned Penpot page](https://design.penpot.app/#/view/b64f6665-c9ab-80b5-8008-c4ac99d9d000?page-id=a65f3fc3-f6d0-80b7-8009-1cb22a7d6360)

The board swatches communicate category and precedence; runtime colors come from the actual CSS tokens resolved at each canvas, not hard-coded Penpot hex values.

## Product classification

`Colors` is a Bluent-specific chart integration extension, not a Fluent 2 visual control. It is an invisible, parameterless child of `Chart` that opts into Chart.js automatic dataset coloring. The design must keep the parent/child ownership model intact: Chart owns canvas, options, sizing, theme, direction, keyboard and accessibility; Colors registers and disposes only the Chart.js Colors plugin.

## Public API contract

- Preserve `Bluent.UI.Charts.Components.Colors` and its no-direct-parameter contract.
- Preserve cascading `ChartJs` ownership and validation that the child is nested under a Chart.
- Preserve the existing `ChartColorsPlugin` key (`colors`) and `Enabled = true` registration.
- Do not add palette, theme, color, force-override, appearance, focus, accessibility or callback parameters.
- Do not change `Dataset` color parameters or `DefaultColors`; they are separate contracts.
- Do not conflate `Gauge.Colors` with the Chart.js child.

## Visual and state decisions

1. **Opt-in absent:** the Chart parent keeps the existing Bluent theme-aware palette behavior.
2. **Opt-in present, no explicit color definitions:** apply the current canvas Fluent palette using Chart.js Colors controller semantics.
3. **Any explicit dataset/chart/element/global default colors:** preserve Chart.js `forceOverride = false` behavior; no automatic rewrite occurs for that chart.
4. **Light/Dark:** resolve existing semantic palette variables from the canvas's computed style. Multiple charts under distinct theme roots must not share global mutable defaults.
5. **Forced Colors:** use the existing system-color palette; never suppress system color handling. A palette cannot replace non-color differentiation for dense data.
6. **RTL:** do not reverse series, category or data order. The parent Chart owns RTL legend and tooltip text direction.
7. **Responsive/reflow:** Colors adds no DOM element or dimensions. Chart's responsive canvas container is unchanged.
8. **Reduced motion:** Colors owns no animation. Chart's existing reduced-motion policy remains authoritative.

## Accessibility and interaction

Colors creates no DOM content, focus target, keyboard behavior or ARIA semantics. Chart continues to own the canvas focus stop, navigation keys and polite value announcement. Consumers own the chart's accessible name and the equivalent HTML data table or textual alternative. The design must not imply that a chart's color legend or an `aria-label` alone makes plotted values accessible.

## Implementation mapping

| Design board | Implementation / evidence |
|---|---|
| Anatomy and API | `Colors.cs`, `ChartColorsPlugin.cs`, `Chart.BuildChartOptions()` |
| Theme-aware palette | `ChartJs.ts` → per-canvas palette in `applyTheme()` |
| Precedence | Chart.js 4.6.3 Colors plugin (`forceOverride = false`) parity checks and explicit-color path |
| RTL and accessibility | Parent `ChartJs.ts` keyboard/theme code; Charts demo companion table |
| Responsive and reduced motion | Existing Chart parent implementation and browser probe |

## Acceptance boundaries

- Source/API parity is verified by focused tests and source review.
- Browser screenshots are diagnostics, not pixel-diff acceptance.
- Browser `forced-colors` emulation is not native OS Contrast Themes.
- DOM/accessibility-tree inspection is not spoken screen-reader acceptance.
- This editable design is AI-authored; do not claim a human designer signature.
