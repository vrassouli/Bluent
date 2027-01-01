# Chart Y Scale — Bluent 3.0.0 consumer reference

> Contract baseline: v3.0.0 (1886403f11e4c547d9b394b0d269e743c15f3dd5).
> API tables are generated from the compiled public-contract snapshot.

## YScale

- Package: Bluent.UI.Charts
- Namespace: Bluent.UI.Charts.Components
- CLR type: Bluent.UI.Charts.Components.YScale
- Family: Chart
- Demo route: /components/chart-y-scales
- Consumer role: nested-child
- Parent component: Chart
- Composition: YScale configures the Chart vertical axis.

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

`YScale` is a configuration-only child of `Chart`. It configures the existing Chart.js vertical value scale (key `y`) and emits no standalone element or Fluent visual surface. The parent Chart owns the canvas, Chart.js instance/update lifecycle, data projection, accessible naming, keyboard navigation, live announcements, semantic data alternative, per-canvas theme, direction and responsive sizing.

- Package: `Bluent.UI.Charts`
- Namespace: `Bluent.UI.Charts.Components`
- Parent: Chart composition
- X-axis sibling: XScale
- Design: YScale design/API contract
- Inventory: YScale API/asset inventory
- InteractiveServer probe: `/compatibility/chart-y-scale-server`
- InteractiveWebAssembly probe: `/compatibility/chart-y-scale-wasm`
## Usage

Category chart:

```razor
<Chart role="img" aria-label="Monthly revenue by reporting month">
    <XScale Text="Reporting month" />
    <YScale Text="Revenue · thousands" />
    <Dataset Data="@actual" Label="Actual" />
</Chart>
```

Numeric Scatter chart:

```razor
<Chart role="img"
       aria-label="Scatter plot of numeric measurements"
       aria-describedby="measurement-scatter-description">
    <Title Text="Measurement scatter" />
    <XScale Text="Measurement" />
    <YScale Text="Observed value" />
    <Dataset ChartType="ChartType.Scatter"
             Data="@measurements"
             Label="Measurements" />
</Chart>
<p id="measurement-scatter-description">
    Y is a numeric vertical axis: larger values appear nearer the top.
    RTL changes text flow; it does not invert the numeric Y domain or reorder source points.
</p>
```

Numeric scatter uses the existing `ChartType.Scatter` and `ScatterData<TX,TY>` X/Y pairs. Dataset supplies the observations; YScale presents/configures their vertical axis and does not transform, sort or reverse point values. Larger numeric values map toward the top of a normal vertical value axis; the source sequence remains unchanged.
## Registration and lifecycle

- `OnInitialized` validates the cascading Chart and registers one `ChartScale` instance for key `y`.
- When `Text` remains non-empty, the existing nested title model is updated in place. Empty/null omits the optional title object; later non-empty text restores it.
- `Dispose` unregisters the actual scale object, clears the reference and is idempotent; pre-registration disposal is safe.
- One YScale per Chart is supported because Chart.js scale options are keyed by `y`. A second distinct YScale is rejected early with a clear `InvalidOperationException`. One XScale and one YScale can coexist on the same Chart.
- The public `ChartScale` constructor and getters/serialized shape remain; mutation setters remain internal while existing public getters are preserved.
## RTL, accessibility and Fluent boundary

RTL changes text flow and surrounding layout only; it does not invert the vertical numeric domain, reverse observation order or change data semantics. Do not add unsupported axis `rtl`/`textDirection` options. Chart remains the sole owner of the canvas accessible name, keyboard/focus behavior, polite live region, semantic data alternative, Light/Dark theme, Forced Colors, Reduced Motion and responsive sizing.

YScale adds no DOM, CSS/Sass, JS export/module, token, localization resource, font, icon, static asset or package dependency. An axis title and an accessible canvas name do not replace a semantic HTML table/text alternative for important values. A YScale child is not a separate tab stop or accessibility widget.
