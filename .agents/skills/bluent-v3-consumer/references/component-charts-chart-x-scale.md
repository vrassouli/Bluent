# Chart X Scale — Bluent 3.0.0 consumer reference

> Contract baseline: v3.0.0 (1886403f11e4c547d9b394b0d269e743c15f3dd5).
> API tables are generated from the compiled public-contract snapshot.

## XScale

- Package: Bluent.UI.Charts
- Namespace: Bluent.UI.Charts.Components
- CLR type: Bluent.UI.Charts.Components.XScale
- Family: Chart
- Demo route: /components/chart-x-scales
- Consumer role: nested-child
- Parent component: Chart
- Composition: XScale configures the Chart horizontal axis.

### Direct parameters

None recorded in the compiled contract.
### Inherited Bluent and framework parameters

| Name | CLR type | Kind | EditorRequired | Default |
|---|---|---|---:|---|
| Display | Boolean | parameter | No | true |
| Text | String | parameter | No | Not explicitly initialized in source |
### Cascading parameters (not consumer-settable)

| Name | CLR type | Kind | EditorRequired | Default |
|---|---|---|---:|---|
| Chart | Bluent.UI.Charts.Components.ChartJs | cascading-parameter | No | default! |
### Defaults and content slots

Defaults shown in the API tables are source declaration initializers. When no initializer is shown, the default is not inferred. RenderFragment parameters are Razor content slots; cascading parameters are supplied by the owning parent and are not consumer-settable.

# Curated consumer guidance

## Purpose and ownership

XScale is a configuration-only child of Chart. It configures the existing Chart.js horizontal scale (key x) and renders no standalone element or Fluent visual surface. Chart owns the canvas, Chart.js instance/update lifecycle, data projection, accessible naming, keyboard navigation, live announcements, semantic data alternative, per-canvas theme, direction and responsive sizing.

- Package: Bluent.UI.Charts
- Namespace: Bluent.UI.Charts.Components
- Parent: Chart composition
- Design: XScale design/API contract
- Inventory: XScale API/asset inventory
- InteractiveServer probe: /compatibility/chart-x-scale-server
- InteractiveWebAssembly probe: /compatibility/chart-x-scale-wasm
## Usage

Category chart:

~~~razor
<Chart role="img" aria-label="Monthly revenue by reporting month">
    <XScale Text="Reporting month" />
    <YScale Text="Revenue · thousands" />
    <Dataset Data="@actual" Label="Actual" />
</Chart>
~~~

Numeric Scatter chart:

~~~razor
<Chart role="img" aria-label="Scatter plot of numeric measurements">
    <Title Text="Measurement scatter" />
    <XScale Text="Measurement" />
    <YScale Text="Observed value" />
    <Dataset ChartType="ChartType.Scatter" Data="@measurements" Label="Measurements" />
</Chart>
~~~

Category keys/order come from Dataset and the parent Chart. Numeric scatter uses the existing ChartType.Scatter and ScatterData<TX,TY> X/Y pairs. XScale presents the axis; it does not transform, sort or reverse point values.
## Registration and lifecycle

- OnInitialized validates the cascading Chart and registers one ChartScale instance for key x.
- When Text remains non-empty, the existing nested ChartTitlePlugin is updated in place. Empty/null omits the optional title object; later non-empty text restores it.
- Dispose unregisters the actual scale object, clears the reference and is idempotent; pre-registration disposal is safe.
- One XScale per Chart is supported because Chart.js scale options are keyed by x. A second distinct XScale is rejected early with a clear InvalidOperationException. YScale shares this lifecycle under key y.
- The public ChartScale constructor and getters/serialized shape remain; mutation setters remain internal while the existing public getters are preserved; no public setter is removed.
## RTL, accessibility and Fluent boundary

RTL must not reverse category or numeric data order. The Chart parent owns canvas direction and keyboard navigation; do not invent axis rtl/textDirection options unsupported by the existing scale contract. Chart remains the sole owner of the canvas accessible name, keyboard/focus behavior, polite live region, semantic data alternative, Light/Dark theme, Forced Colors, Reduced Motion and responsive sizing. Its Chart.js adapter reconciles JS-owned tabindex, aria-keyshortcuts and hidden help/status nodes after configuration updates so InteractiveWebAssembly rerenders cannot silently remove the keyboard surface; the reconciliation is idempotent and preserves the active point.

XScale adds no DOM, CSS/Sass, JS export/module, token, localization resource, font, icon, static asset or package dependency. A canvas label and axis title do not replace a semantic HTML table/text alternative for important values.
