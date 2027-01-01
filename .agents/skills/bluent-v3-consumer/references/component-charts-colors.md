# Colors — Bluent 3.0.0 consumer reference

> Contract baseline: v3.0.0 (1886403f11e4c547d9b394b0d269e743c15f3dd5).
> API tables are generated from the compiled public-contract snapshot.

## Colors

- Package: Bluent.UI.Charts
- Namespace: Bluent.UI.Charts.Components
- CLR type: Bluent.UI.Charts.Components.Colors
- Family: Chart
- Demo route: /components/chart-colors
- Consumer role: nested-child
- Parent component: Chart
- Composition: Colors is Chart composition content.

### Direct parameters

None recorded in the compiled contract.
### Inherited Bluent and framework parameters

None recorded in the compiled contract.
### Cascading parameters (not consumer-settable)

| Name | CLR type | Kind | EditorRequired | Default |
|---|---|---|---:|---|
| Chart | Bluent.UI.Charts.Components.ChartJs | cascading-parameter | No | Not explicitly initialized in source |
### Declared public CLR methods

These are public CLR declarations, not automatically supported consumer operations. Call only methods documented as consumer-callable.

- Dispose():Void | generic=0

### Referenced public types

Use only the exact enum members listed in the Enum members section and the enum catalog; do not infer missing members.

- Bluent.UI.Charts.Components.ChartJs

### Defaults and content slots

Defaults shown in the API tables are source declaration initializers. When no initializer is shown, the default is not inferred. RenderFragment parameters are Razor content slots; cascading parameters are supplied by the owning parent and are not consumer-settable.

# Curated consumer guidance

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
## Theme, direction and accessibility ownership

`Colors` adds no interactive descendant, Tab stop, keyboard handler, role, label, selection state or live region. `Chart` remains responsible for canvas semantics, focus and arrow-key navigation, the active-point announcement, RTL legend/tooltip direction, responsive reflow, theme observation, Forced Colors and reduced-motion behavior.

An accessible name on a canvas does not expose plotted values as a semantic table. Consumers must still provide a companion HTML table or an equivalent textual summary. The independent demo shows a 4-column Actual/Forecast/Target data table and a Persian RTL chart with `<Colors />` enabled.

Gauge is a separate SVG meter, not a Chart.js child. Its `Colors` parameter and threshold configuration are unrelated to this component; see the Gauge reference.
## Compatibility and migration

The existing parameterless markup remains source-compatible:

```razor
<Chart>
    <Colors />
    ...
</Chart>
```
