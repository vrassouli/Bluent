# Chart Legend — Bluent 3.0.0 consumer reference

> Contract baseline: v3.0.0 (1886403f11e4c547d9b394b0d269e743c15f3dd5).
> API tables are generated from the compiled public-contract snapshot.

## Legend

- Package: Bluent.UI.Charts
- Namespace: Bluent.UI.Charts.Components
- CLR type: Bluent.UI.Charts.Components.Legend
- Family: Chart
- Demo route: /components/chart-legends
- Consumer role: nested-child
- Parent component: Chart
- Composition: Legend configures the Chart legend.

### Direct parameters

| Name | CLR type | Kind | EditorRequired | Default |
|---|---|---|---:|---|
| Display | Boolean | parameter | No | true |
| Position | Bluent.UI.Charts.ChartJs.Position | parameter | No | Position.Bottom |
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

- Bluent.UI.Charts.ChartJs.Position
- Bluent.UI.Charts.Components.ChartJs


### Enum members

#### Bluent.UI.Charts.ChartJs.Position

Top, Right, Bottom, Left

### Defaults and content slots

Defaults shown in the API tables are source declaration initializers. When no initializer is shown, the default is not inferred. RenderFragment parameters are Razor content slots; cascading parameters are supplied by the owning parent and are not consumer-settable.

# Curated consumer guidance

## Purpose and ownership

Legend is a declarative child of Chart in Bluent.UI.Charts. It configures the built-in Chart.js legend plugin; it does not render a separate Blazor element, canvas, DOM list or interactive control.

The parent Chart owns the canvas and Chart.js instance, plugin serialization and updates, responsive sizing, per-canvas Fluent theme resolution, direction, keyboard/focus/live-region behavior and data alternatives. Chart.js paints and handles the legend in the canvas.

- Package: Bluent.UI.Charts
- Namespace: Bluent.UI.Charts.Components
- API/design contract: ../design/CHART-LEGEND-DESIGN-AND-API-CONTRACT.md
- API/asset inventory: ../design/CHART-LEGEND-API-ASSET-INVENTORY.md
## Usage and composition

Declare one Legend inside a Chart together with its datasets and other declarative children. Bind Position and Display to parent-owned state to update the existing chart configuration.

Use one Legend child per Chart. The parent stores plugins by their Chart.js key (legend); two simultaneous Legend children would attempt to register the same key. Change parameters on the existing child instead.
## Placement, visibility and lifecycle

- The four existing enum values are passed to Chart.js as lowercase placement strings.
- With Display=true, both Position and Display are serialized.
- With Display=false, the nullable Position property is omitted and Display=false is emitted. Other chart datasets and plugins remain independent.
- On each parameter set, Legend removes its previously registered plugin and registers a replacement built from the current values.
- On disposal, Legend removes its active plugin from the parent. No Legend-specific JavaScript module, observer, event listener, CSS or localization resource exists.

Do not bypass the parent registration lifecycle or introduce another Chart.js plugin owner.
## Canvas accessibility and interaction boundary

The visible legend is drawn into the Chart canvas. Its labels are not separate DOM list items and do not become independent Tab stops, links, buttons or keyboard-operable options. Chart.js provides its existing canvas legend interaction; Legend does not add a Blazor interaction model.

The parent Chart canvas owns the keyboard model: focus enters the chart, arrow keys navigate plotted points/series, Home/End move to the first/last point, Escape clears the active point, and the parent announces the active series/category/value in its polite live region. Do not claim that this keyboard model exposes individual legend items as focusable options.

Give the Chart a meaningful accessible name/description and provide an equivalent semantic HTML table or textual summary for decision-relevant values. An accessible name on the canvas does not expose all plotted values.
## RTL, responsive layout, theme and motion

- Chart derives legend/tooltip rtl and textDirection defaults from the computed canvas direction unless explicit Chart.js options override them. RTL changes text presentation; it must not reverse dataset/category order.
- Chart owns the responsive canvas host and Chart.js resize lifecycle. Legend contributes no fixed dimensions, breakpoint or CSS wrapper.
- Chart resolves palette and text defaults per canvas from the active Fluent theme. Explicit consumer options retain precedence.
- Chart owns Light/Dark updates, Forced Colors system-color handling and Reduced Motion behavior. Legend adds no private token, CSS state or animation setting.
