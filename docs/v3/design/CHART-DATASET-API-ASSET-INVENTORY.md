# Chart Dataset — public API and asset inventory (#509)

> Source-derived inventory for the independent Dataset child issue. Existing 2.x packages and documentation remain authoritative for released consumers.

## Public consumer surface

Component: `Bluent.UI.Charts.Components.Dataset<TKey,TValue>`, package `Bluent.UI.Charts`, source `src/Bluent.UI.Charts/Components/Dataset.cs`.

| Member | Declared type | Default / behavior |
| --- | --- | --- |
| `Data` | `IEnumerable<KeyValuePair<TKey,TValue>>` | Required; `[EditorRequired]`; enumerated once per parameter set into a snapshot. |
| `ChartType` | `ChartType` | `ChartType.Bar`. |
| `Label` | `string?` | `null`; used by the parent Chart.js reconciliation strategy when available. |
| `BorderColor` | `string?` | `null`; explicit series border override. |
| `BackgroundColor` | `string?` | `null`; explicit series background override. |
| `BorderWidth` | `int?` | `null`. |
| `BorderRadius` | `int?` | `null`. |
| `BorderSkipped` | `bool` | `false`. |
| `Smooth` | `bool` | `false`; true maps to existing tension `0.4f`. |
| `FillTarget` | `FillTarget?` | `null`; when supplied, maps to internal `AreaFill`. |

`Chart` is a public `[CascadingParameter]`, not a consumer parameter. Dataset implements `IDisposable`; public `Dispose()` unregisters the instance from its parent. There are no public Dataset events, callbacks, nested types, binding members, services or separate JS methods.

The abstract `Dataset` base derives from `ComponentBase` and holds internal `ToDataset(IEnumerable<string>)` and `Keys` members. It is not a standalone consumer visual component. The concrete generic type also derives from `ComponentBase`, not `BluentUiComponentBase`; it does not inherit Tooltip or the shared `Id`, `Class`, `Style`, `AdditionalAttributes` parameter surface. It renders no standalone element, canvas, focus stop or CSS class.

## Existing related package public types

| Namespace / area | Related public types | Role / boundary |
| --- | --- | --- |
| `Bluent.UI.Charts.Components` | `Chart`, `ChartJs` (abstract), `Dataset` (abstract), `Dataset<TKey,TValue>`, `ChartType`, `Legend`, `Title`, `Subtitle`, `Tooltip`, `Scale` (abstract), `XScale`, `YScale`, `Colors`, `Gauge` | Chart composition components and bases. Gauge is a separate SVG component, not a Chart.js Dataset. |
| `Bluent.UI.Charts.ChartJs` | `FillTarget`, `Position`, `ScatterData<TX,TY>`, `DefaultColors`, `ChartJsColor`, `ChartPlugin`, `ChartScale`, `ChartTitlePlugin`, `ChartTooltipPlugin`, `ChartColorsPlugin`, `ChartFontConfig`, `ChartPaddingConfig` plus existing configuration/data helpers | Existing public lower-level Chart.js types. `ChartConfig`, `ChartData`, `ChartDataset`, `ChartOptions`, `AreaFill` and internal plugin classes are implementation details where declared internal. |
| `Bluent.UI.Charts.Interops` | No Dataset-specific public type | Chart parent owns JS interop and runtime instance lifecycle. |
| `Bluent.UI.Charts.Interops.Abstractions` | No Dataset-specific public type | Parent Chart host contract remains internal. |

This issue does not add a public type, enum, parameter, event, dependency, interop contract or asset.

## Runtime inputs and outputs

- Input is a generic enumerable of key/value pairs.
- The snapshot captures current culture and is reused for key serialization and lookup.
- Keys become string category labels; duplicate serialized keys preserve the first value.
- The parent Chart owns category-order merge. A missing key emits `default(TValue)` for the corresponding shared category.
- Parent registration order follows dynamic Blazor child order; Dispose unregisters.
- Dataset outputs an internal Chart.js dataset configuration with existing type/label/border/background/radius/skipped/fill/tension properties.
- Explicit consumer colors/options remain authoritative over parent theme defaults.

## JavaScript, CSS and resource assets

No new Dataset-specific JavaScript, CSS, image, font, icon, localization resource, static web asset or NuGet dependency is introduced.

| Asset | Ownership | Notes |
| --- | --- | --- |
| `src/Bluent.UI.Charts/Components/Dataset.cs` | Blazor component source | Generic series snapshot, registration and projection. |
| `src/Bluent.UI.Charts/Components/Chart.cs` | Parent component source | Owns canvas, category merge, registration list, Chart.js configuration and lifecycle. |
| `src/Bluent.UI.Charts.Scripts/src/` | Existing script source | Parent Chart.js adapter; unchanged Dataset public contract. |
| `src/Bluent.UI.Charts/wwwroot/bluent.ui.charts.js` | Existing generated asset | Existing package asset; no new Dataset-specific module. |
| `src/Bluent.UI.Demo.Pages/Pages/Components/Charts.razor` | Demo source | Dedicated independent-key alignment example and table. |
| `tests/RegexSampleGeneratorTest/ChartDatasetRenderSemanticsTests.cs` | Test source | Focused HtmlRenderer/API/registration/projection coverage. |

## Related references

- [Canonical v3 Dataset reference](../components/chart-dataset.md)
- [Design/API contract](CHART-DATASET-DESIGN-AND-API-CONTRACT.md)
- [Chart composition parent contract](CHART-COMPOSITION-DESIGN-AND-API-CONTRACT.md)
- [Issue #411 ordering-defect relationship](https://github.com/vrassouli/Bluent/issues/411)
- [Issue #509 evidence](../quality/evidence/issue-509/README.md)

The released 2.x Chart documentation, source and package assets remain unchanged.
