# Chart Dataset — Bluent 3.0.0 consumer reference

> Contract baseline: v3.0.0 (1886403f11e4c547d9b394b0d269e743c15f3dd5).
> API tables are generated from the compiled public-contract snapshot.

## Dataset

- Package: Bluent.UI.Charts
- Namespace: Bluent.UI.Charts.Components
- CLR type: Bluent.UI.Charts.Components.Dataset`2
- Family: Chart
- Demo route: /components/chart-datasets
- Consumer role: nested-child
- Parent component: Chart
- Composition: Dataset supplies a Chart series.


### Generic parameters and constraints

- Parameters: TKey, TValue

### Direct parameters

| Name | CLR type | Kind | EditorRequired | Default |
|---|---|---|---:|---|
| BackgroundColor | String | parameter | No | Not explicitly initialized in source |
| BorderColor | String | parameter | No | Not explicitly initialized in source |
| BorderRadius | System.Nullable`1<Int32> | parameter | No | Not explicitly initialized in source |
| BorderSkipped | Boolean | parameter | No | Not explicitly initialized in source |
| BorderWidth | System.Nullable`1<Int32> | parameter | No | Not explicitly initialized in source |
| ChartType | Bluent.UI.Charts.Components.ChartType | parameter | No | ChartType.Bar |
| Data | System.Collections.Generic.IEnumerable`1<System.Collections.Generic.KeyValuePair`2<!0,!1>> | parameter | Yes | default! |
| FillTarget | System.Nullable`1<Bluent.UI.Charts.ChartJs.FillTarget> | parameter | No | Not explicitly initialized in source |
| Label | String | parameter | No | Not explicitly initialized in source |
| Smooth | Boolean | parameter | No | Not explicitly initialized in source |
### Inherited Bluent and framework parameters

None recorded in the compiled contract.
### Cascading parameters (not consumer-settable)

| Name | CLR type | Kind | EditorRequired | Default |
|---|---|---|---:|---|
| Chart | Bluent.UI.Charts.Components.Chart | cascading-parameter | No | default! |
### Declared public CLR methods

These are public CLR declarations, not automatically supported consumer operations. Call only methods documented as consumer-callable.

- Dispose():Void | generic=0

### Referenced public types

Use only the exact enum members listed in the Enum members section and the enum catalog; do not infer missing members.

- Bluent.UI.Charts.Components.Chart
- Bluent.UI.Charts.Components.ChartType


### Enum members

#### Bluent.UI.Charts.Components.ChartType

Bar, Line, Pie, Doughnut, PolarArea, Radar, Scatter

#### Bluent.UI.Charts.ChartJs.FillTarget

Origin, Start, End

### Defaults and content slots

Defaults shown in the API tables are source declaration initializers. When no initializer is shown, the default is not inferred. RenderFragment parameters are Razor content slots; cascading parameters are supplied by the owning parent and are not consumer-settable.

# Curated consumer guidance

## Purpose and ownership

`Dataset<TKey, TValue>` is a declarative child of `Chart` in the `Bluent.UI.Charts` package. It supplies one typed key/value series and its Chart.js presentation options. It does not render a standalone visual control, create its own canvas, own keyboard interaction, or expose its own DOM/accessibility surface.

The parent `Chart` owns the canvas, the Chart.js instance, the shared category sequence, dataset aggregation/reconciliation, keyboard interaction, theme and responsive behavior, and the accessible companion-data requirement. A Dataset contributes series data and options to that parent.

- Package: `Bluent.UI.Charts`
- Namespace: `Bluent.UI.Charts.Components`
- Design/API contract: Chart Dataset design and API
- Public API/asset inventory: Chart Dataset inventory
## Composition

```razor
@using Bluent.UI.Charts.Components

<Chart role="img" aria-label="Actual and forecast revenue by month">
    <Title Text="Revenue" />
    <Dataset Data="@actual"
             ChartType="ChartType.Bar"
             Label="Actual"
             BorderColor="#0F6CBD" />
    <Dataset Data="@forecast"
             ChartType="ChartType.Line"
             Label="Forecast"
             Smooth />
</Chart>

@code {
    private readonly Dictionary<string, decimal?> actual = new()
    {
        ["Jan"] = 12.4m,
        ["Feb"] = 13.1m,
        ["Apr"] = 12.8m
    };

    private readonly Dictionary<string, decimal?> forecast = new()
    {
        ["Jan"] = 12.0m,
        ["Mar"] = 13.9m,
        ["Apr"] = 13.2m
    };
}
```

Provide an equivalent HTML table or textual alternative for decision-relevant values. An accessible name on the canvas does not expose the plotted values by itself. The live example on `/components/charts` shows two series with different category keys and a companion table.
## Data snapshot and category alignment

- On every parameter set, Dataset captures `CultureInfo.CurrentCulture` and enumerates `Data` once into a private array snapshot. It does not enumerate the original input separately for category keys and values.
- Each key is converted to a string using the culture captured with that snapshot. Use stable, unambiguous key representations across series. Distinct keys that stringify to the same value cannot be distinguished by the current API.
- The parent Chart merges adjacent key-order constraints into one shared category sequence. The merge is stable for unconstrained first-seen keys and reports a real ordering cycle; the Dataset child does not independently sort or reverse the categories.
- Each Dataset maps its snapshot onto the shared key sequence. A key absent from that Dataset emits `default(TValue)`: for example `null` for `decimal?` and `0` for non-nullable numeric value types.
- If one Dataset contains duplicate serialized keys, the first value wins (`TryAdd`). Avoid duplicate keys instead of depending on this fallback.
- Dynamic child declarations determine emitted dataset order. The parent registration list is updated as parameter sets run, and disposal unregisters the child.
## Rendering, accessibility, direction and responsive behavior

Dataset has no standalone appearance or interactive states. Its colors and series options are rendered by the parent’s Chart.js canvas and legend. Caller-provided series colors/options remain authoritative over per-canvas theme defaults.

- Do not add a Dataset tab stop, ARIA role, keyboard handler, live region, tooltip service, or separate DOM wrapper. Chart owns the canvas focus stop, arrow/Home/End/Escape behavior and polite series/category/value announcements.
- Keep source category order and value alignment stable in RTL. Chart controls legend and tooltip text direction from the canvas direction; RTL must not reverse the underlying category sequence.
- The parent Chart owns responsive sizing, Light/Dark theme resolution, forced-colors behavior and reduced-motion behavior. Dataset adds no independent CSS or static asset.
- Keep a textual or tabular alternative for values. Do not claim that the canvas accessible name alone gives access to individual points.
