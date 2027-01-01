# Chart Tooltip — Bluent 3.0.0 consumer reference

> Contract baseline: v3.0.0 (1886403f11e4c547d9b394b0d269e743c15f3dd5).
> API tables are generated from the compiled public-contract snapshot.

## Tooltip

- Package: Bluent.UI.Charts
- Namespace: Bluent.UI.Charts.Components
- CLR type: Bluent.UI.Charts.Components.Tooltip
- Family: Chart
- Demo route: /components/chart-tooltips
- Consumer role: nested-child
- Parent component: Chart
- Composition: Tooltip configures Chart data-point tooltips, not general control tooltips.

### Direct parameters

| Name | CLR type | Kind | EditorRequired | Default |
|---|---|---|---:|---|
| Enabled | Boolean | parameter | No | true |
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

## Purpose and ownership

`Tooltip` is a declarative child of `Chart` in `Bluent.UI.Charts`. It configures the built-in Chart.js tooltip plugin, which paints its output into the chart canvas. It is distinct from the general Bluent `Bluent.UI.Tooltip` overlay component.

The Tooltip child renders no DOM of its own. The parent `Chart` owns the canvas, Chart.js instance, plugin serialization and update lifecycle, accessible name, keyboard/focus behavior, polite live region, semantic data alternative, per-canvas Fluent theme, direction and responsive sizing.

- Package: `Bluent.UI.Charts`
- Namespace: `Bluent.UI.Charts.Components`
- Design/API contract: CHART-TOOLTIP-DESIGN-AND-API-CONTRACT.md
- API/asset inventory: CHART-TOOLTIP-API-ASSET-INVENTORY.md
## Usage

Declare one Tooltip inside a Chart:

```razor
<Chart role="img" aria-label="Monthly revenue chart showing actual and forecast values.">
    <Title Text="Revenue performance" />
    <Tooltip Enabled="@showTooltip" />
    <Dataset Data="@actual" Label="Actual" />
    <Dataset Data="@forecast" Label="Forecast" />
</Chart>
```

Bind `Enabled` to parent-owned state for live visibility changes. The existing Charts showcase includes a working Disable/Enable tooltip control and a separate chart with the tooltip disabled.
## Parameter updates and lifecycle

- `OnInitialized` validates the cascading Chart, creates the plugin with the current Enabled value and registers it once.
- `Dispose` unregisters the plugin and clears the local reference.
- Disposal is safe before successful registration and is idempotent.
- The parent Chart builds current options from its plugin collection during its normal render/update lifecycle.
## Canvas interaction and accessibility boundary

The built-in Chart.js tooltip is painted inside the canvas; it is not an independent HTML tooltip surface.

- Do not add `role=tooltip`, `tabindex`, a DOM wrapper, a focus stop, ARIA widget state or a second keyboard interaction model to Tooltip.
- Chart remains the sole owner of canvas focus and keyboard navigation. Moving between data points with the existing Chart keyboard model also updates the active point used by Chart.js' tooltip.
- Chart owns the polite live region. The tooltip itself is not claimed to be independently announced as a DOM tooltip.
- Consumers must provide a meaningful accessible name/description on Chart and an equivalent semantic HTML table or textual summary for decision-relevant values. A canvas label or painted tooltip does not expose all plotted data as semantic content.
- Toggling Tooltip does not disable or change Chart keyboard navigation, live announcements or the consumer's data alternative.
## Theme, direction and resilience

- Chart's per-canvas Fluent adapter owns the tooltip surface, text, border and typography defaults using existing Fluent theme roles. No Tooltip-only token family is added.
- Light/Dark theme changes, explicit Chart.js plugin option precedence, Forced Colors, Reduced Motion and responsive resize remain parent Chart responsibilities.
- Tooltip text direction follows the computed direction of the parent canvas. Persian/RTL content does not reorder datasets or category values; LTR remains the default in LTR contexts.
- Keep the Tooltip child configuration-only: no Tooltip-specific CSS, JavaScript module, observer, localization resource, service or package dependency is required.
