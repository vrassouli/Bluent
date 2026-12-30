# Colors (v3 · Issue #530)

> Unreleased v3 work. This page documents the existing Chart.js Colors opt-in child as a Bluent chart integration. It does not replace the 2.x consumer documentation.

## Package and source

- Package: `Bluent.UI.Charts`
- Component namespace: `Bluent.UI.Charts.Components`
- Supporting namespace: `Bluent.UI.Charts.ChartJs`
- Component: `src/Bluent.UI.Charts/Components/Colors.cs`
- Plugin configuration: `src/Bluent.UI.Charts/ChartJs/ChartColorsPlugin.cs`
- Chart theme/runtime bridge: `src/Bluent.UI.Charts.Scripts/src/ChartJs.ts`
- Demo: `/components/charts`, section `Automatic Fluent colors`
- Parent composition: [Chart composition](chart-composition.md)
- Independent dataset contract: [Chart Dataset](chart-dataset.md)
- Design/API contract: [Colors design contract](../design/COLORS-DESIGN-AND-API-CONTRACT.md)
- API/asset inventory: [Colors API/asset inventory](../design/COLORS-API-ASSET-INVENTORY.md)
- Evidence: [Issue #530 evidence](../quality/evidence/issue-530/README.md)
- Migration: [M98](../design/MIGRATION-IMPACT-LEDGER.md)
- Task Skill: [Bluent v3 Colors Skill](../../../.agents/skills/bluent-v3-colors/SKILL.md)

## Public component contract

`Colors` is an invisible declarative child of `Chart`. It has **no direct `[Parameter]` properties** and does not render a wrapper, canvas, color picker, swatch, button, focus stop or independent ARIA semantics.

| Member | Contract |
|---|---|
| `Colors` | Parameterless child component. Must be nested under `Chart`. |
| Cascading `Chart` | Internal composition context consumed from the parent; not a consumer-set parameter. |
| Initialization | Registers one `ChartColorsPlugin(enabled: true)` under the `colors` plugin key. |
| Disposal | Removes the registered plugin. Repeated disposal and disposal after failed initialization are safe. |

The component does not introduce a Bluent `Palette`, `Color`, `Theme`, `ForceOverride`, event, callback, binding, service, CSS class, JavaScript API or new global token. `ChartColorsPlugin` remains a lower-level public configuration type; normal consumers use the `<Colors />` child.

## Usage

```razor
<Chart role="img"
       aria-label="Monthly revenue by actual, forecast and target."
       aria-describedby="revenue-chart-data">
    <Colors />
    <Legend Position="Position.Bottom" />
    <Dataset ChartType="ChartType.Bar" Data="_actual" Label="Actual" />
    <Dataset ChartType="ChartType.Line" Data="_forecast" Label="Forecast" Smooth />
    <Dataset ChartType="ChartType.Line" Data="_target" Label="Target" Smooth />
</Chart>

<p id="revenue-chart-data">Underlying values by month:</p>
<table aria-describedby="revenue-chart-data">
    <!-- Provide the same data in semantic HTML. -->
</table>
```

Without `<Colors />`, the Chart wrapper continues using its existing Bluent theme-aware defaults. Adding `<Colors />` opts into the Chart.js automatic color assignment behavior, with colors resolved from this canvas's current Bluent theme rather than Chart.js's fixed RGB palette.

## Automatic palette and precedence

- Standard dataset controllers receive one palette color per dataset: the resolved color is used for the border and a 50%-opacity variant for the background.
- Pie and doughnut datasets receive a palette color per data item. Polar area datasets receive per-item translucent palette colors.
- The palette is resolved from the canvas's own computed theme. It uses the existing brand, Green, Dark Orange, Berry, Light Green and Marigold Fluent color roles. It does not create new design tokens or mutate global `Chart.defaults`.
- In browser Forced Colors, the existing system-color palette is used. This preserves system color participation but is not by itself a guarantee that every chart with many series will be distinguishable; use labels, shapes or other non-color cues where needed.
- Theme changes are handled by the parent Chart's existing theme observer and reconfiguration path. Chart tracks successful JS initialization explicitly so InteractiveServer prerender/hydration cannot send an update before the initial JS chart is created. Responsive sizing, animation policy, RTL text direction and keyboard navigation remain parent-owned.

**Explicit-color precedence intentionally matches Chart.js 4.6.3 `Colors` plugin with its default `forceOverride = false`.** If any dataset declares `BorderColor` or `BackgroundColor`, or the chart options/elements/global Chart.js defaults define a border/background color, the automatic colorizer does not run for that chart. Colors does not partially recolor remaining datasets and never replaces an explicit color. There is no new public `forceOverride` parameter.

This is intentionally different from adding `<Colors />` to a chart whose datasets are already explicitly colored: in that case the explicit configuration remains unchanged and the plugin stays dormant, matching the upstream Chart.js precedence contract.

## Theme, direction and accessibility ownership

`Colors` adds no interactive descendant, Tab stop, keyboard handler, role, label, selection state or live region. `Chart` remains responsible for canvas semantics, focus and arrow-key navigation, the active-point announcement, RTL legend/tooltip direction, responsive reflow, theme observation, Forced Colors and reduced-motion behavior.

An accessible name on a canvas does not expose plotted values as a semantic table. Consumers must still provide a companion HTML table or an equivalent textual summary. The independent demo shows a 4-column Actual/Forecast/Target data table and a Persian RTL chart with `<Colors />` enabled.

Gauge is a separate SVG meter, not a Chart.js child. Its `Colors` parameter and threshold configuration are unrelated to this component; see the [Gauge reference](gauge.md).

## Compatibility and migration

The existing parameterless markup remains source-compatible:

```razor
<Chart>
    <Colors />
    ...
</Chart>
```

The v3 runtime now resolves the opt-in palette from the active canvas theme. Consumers that specify explicit dataset or chart colors keep those values. Consumers who do not use `<Colors />` retain the existing Bluent palette behavior. No public CLR API or package dependency is added. Existing 2.x sources, documentation, assets and released packages are unchanged; use the existing 2.x documentation for released consumers.

## Validation

See the [Issue #530 evidence log](../quality/evidence/issue-530/README.md) for exact test commands, results, browser coverage and outstanding limitations. Do not infer native Windows Contrast Themes, screen-reader speech, pixel-diff parity or human designer approval from renderer tests or browser-emulated Forced Colors.
