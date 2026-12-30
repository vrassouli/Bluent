# Chart Dataset<TKey, TValue> (v3 · Issue #509)

> Independent public child-component record. This is unreleased Bluent v3 work; existing 2.x package documentation remains authoritative for released consumers.

## Purpose and ownership

`Dataset<TKey, TValue>` is a declarative child of `Chart` in the `Bluent.UI.Charts` package. It supplies one typed key/value series and its Chart.js presentation options. It does not render a standalone visual control, create its own canvas, own keyboard interaction, or expose its own DOM/accessibility surface.

The parent `Chart` owns the canvas, the Chart.js instance, the shared category sequence, dataset aggregation/reconciliation, keyboard interaction, theme and responsive behavior, and the accessible companion-data requirement. A Dataset contributes series data and options to that parent.

- Package: `Bluent.UI.Charts`
- Namespace: `Bluent.UI.Charts.Components`
- Source: `src/Bluent.UI.Charts/Components/Dataset.cs`
- Parent source: `src/Bluent.UI.Charts/Components/Chart.cs`
- Parent composition reference: [Chart composition](chart-composition.md), Issue #486
- Independent task: [Issue #509](https://github.com/vrassouli/Bluent/issues/509), under [Epic #416](https://github.com/vrassouli/Bluent/issues/416)
- Design/API contract: [Chart Dataset design and API](../design/CHART-DATASET-DESIGN-AND-API-CONTRACT.md)
- Public API/asset inventory: [Chart Dataset inventory](../design/CHART-DATASET-API-ASSET-INVENTORY.md)
- Migration: [M81](../design/MIGRATION-IMPACT-LEDGER.md)
- Demo: [`/components/charts`](../../../src/Bluent.UI.Demo.Pages/Pages/Components/Charts.razor), section “Dataset key alignment”
- Evidence: [Issue #509 evidence](../quality/evidence/issue-509/README.md)
- Task Skill: [Bluent v3 Chart Dataset Skill](../../../.agents/skills/bluent-v3-chart-dataset/SKILL.md)

## Public component API

The direct consumer parameters below are read from the current component source. No additional Dataset-specific parameter, event, binding contract, service, or consumer method is implied.

| Parameter | Type | Default / requirement | Behavior |
| --- | --- | --- | --- |
| `Data` | `IEnumerable<KeyValuePair<TKey, TValue>>` | Required; `[EditorRequired]` | Supplies category keys and values. The enumerable is snapshotted once for each parameter set. |
| `ChartType` | `ChartType` | `ChartType.Bar` | Selects the Chart.js series type. |
| `Label` | `string?` | `null` | Series label and one input to Chart.js dataset reconciliation. |
| `BorderColor` | `string?` | `null` | Explicit series border color. |
| `BackgroundColor` | `string?` | `null` | Explicit series background color. |
| `BorderWidth` | `int?` | `null` | Optional border width. |
| `BorderRadius` | `int?` | `null` | Optional bar border radius. |
| `BorderSkipped` | `bool` | `false` | Chart.js border-skipping option. |
| `Smooth` | `bool` | `false` | Enables the existing smoothed line tension (`0.4f`). |
| `FillTarget` | `FillTarget?` | `null` | Optional area fill target (`Origin`, `Start` or `End`). |

`Dataset<TKey, TValue>` derives directly from `Microsoft.AspNetCore.Components.ComponentBase`; it does not inherit the shared Bluent visual-component/Tooltip parameter surface. The public `Chart` cascading parameter is parent wiring, not a consumer-supplied parameter. The type implements `IDisposable`; `Dispose()` unregisters it from the parent. There is no `ValueChanged`, `@bind` contract, dataset-specific callback, `ChildContent`, `Id`, `Class`, `Style`, or `AdditionalAttributes` parameter.

## Composition

A Dataset must be nested inside a `Chart`. The cascading Chart parent registers each Dataset during `OnParametersSet`, aggregates its keys, builds the shared category order, and asks each child to project its values into that order.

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
- Chart.js reconciliation uses chart type plus a usable label where possible. The current public API has no stable dataset key; missing or duplicate labels require positional fallback. No new dataset identity parameter is introduced here.

Issue #411 concerned conflicting category order. It is cross-referenced here because the shared merge belongs to the Chart parent, not this child: the stable topological merge and cycle diagnostic are already covered by the #486 Chart composition implementation and contract tests. Dataset consumes the parent’s resolved sequence; it must not duplicate or bypass that algorithm.

## Rendering, accessibility, direction and responsive behavior

Dataset has no standalone appearance or interactive states. Its colors and series options are rendered by the parent’s Chart.js canvas and legend. Caller-provided series colors/options remain authoritative over per-canvas theme defaults.

- Do not add a Dataset tab stop, ARIA role, keyboard handler, live region, tooltip service, or separate DOM wrapper. Chart owns the canvas focus stop, arrow/Home/End/Escape behavior and polite series/category/value announcements.
- Keep source category order and value alignment stable in RTL. Chart controls legend and tooltip text direction from the canvas direction; RTL must not reverse the underlying category sequence.
- Supply Persian text/data keys where appropriate, and test key serialization with the active culture. The companion table remains normal semantic HTML and follows the surrounding page direction.
- The parent Chart owns responsive sizing, Light/Dark theme resolution, forced-colors behavior and reduced-motion behavior. Dataset adds no independent CSS or static asset.
- Keep a textual or tabular alternative for values. Do not claim that the canvas accessible name alone gives access to individual points.

## Lifecycle

`OnParametersSet` validates that a cascading Chart exists, captures the current culture, snapshots the enumerable, and registers the Dataset. Calling Dataset outside a Chart throws an `InvalidOperationException` explaining the nesting requirement. `Dispose()` calls `Chart.Remove(this)`. The parent Chart owns Chart.js instance and JS observer/module disposal; do not create a second JS lifecycle for Dataset.

## Verification scope

The Issue #509 evidence record is authoritative for commands, exact tested commit and residual limits. Focused `HtmlRenderer` tests cover registration, absence of standalone markup, one-time snapshots, updated parameter snapshots, duplicate/missing keys, child order, disposal, exact direct parameter inventory and projection of all existing series options.

The v3 implementation and its task Skill are not released stable NuGet APIs. Keep existing 2.x source, documentation, generated assets, NuGet packages and deployments unchanged.
