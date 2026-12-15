# Gauge — public API and asset inventory (#487)

> Inventory derived from the v3 task-branch source. Existing 2.x consumers continue to use the released 2.x package and documentation.

## Public consumer surface

Component: `Bluent.UI.Charts.Components.Gauge` in package `Bluent.UI.Charts`.

| Member | Declared type | Notes |
| --- | --- | --- |
| `Value` | `double` | Display value; no ValueChanged/two-way binding. |
| `Min` | `double` | Lower range bound. |
| `Max` | `double` | Upper range bound. |
| `StartAngle` | `int` | SVG dial geometry. |
| `EndAngle` | `int` | SVG dial geometry. |
| `Radius` | `int` | SVG geometry. |
| `HideValue` | `bool` | Value text visibility. |
| `DisableAnimation` | `bool` | Value transition policy. |
| `FormatValue` | `Func<double, Task<string>>` | Async formatted label callback. |
| `Colors` | `Dictionary<double, string>?` | Threshold-to-CSS-color mapping. |
| `GaugeClass` | `string?` | SVG root class. |
| `DialClass` | `string?` | SVG track class. |
| `ValueDialClass` | `string?` | SVG value-arc class. |
| `ValueClass` | `string?` | SVG text class. |
| `ViewBox` | `string?` | SVG viewBox override. |

Inherited Bluent host surface: `Id`, `Class`, `Style`, `AdditionalAttributes`, and the members inherited from the current shared component/Tooltip bases. The host now owns `role=meter` and generated `aria-valuemin/max/now/text`; caller-supplied accessible naming and unrelated attributes are forwarded.

The task adds no direct public parameter, consumer event, nested public type, or public component/helper type. It retains the component lifecycle method `DisposeAsync()` and the existing `[JSInvokable] GetLabelAsync(double)` callback because Blazor JS interop requires a callable host callback. The internal `GaugeInterop`, `GaugeConfig`, and `IGaugeHost` remain implementation details; the TypeScript `Gauge` adapter is not exported as a Blazor consumer contract.

## Charts package public-type audit

The complete existing package type surface was scanned across `src/Bluent.UI.Charts/**/*.cs`, including component declarations, `ChartJs` models, interop, converters, events, and nested types. This is a package-level inventory, not a claim that every type below is a standalone rendered component.

| Namespace / area | Existing public types | Role |
| --- | --- | --- |
| `Bluent.UI.Charts.Components` | `ChartJs` (abstract), `Chart`, `ChartType` (enum), `Colors`, `Dataset` (abstract), `Dataset<TKey,TValue>`, `Gauge`, `Legend`, `Scale` (abstract), `Subtitle`, `Title`, `Tooltip`, `XScale`, `YScale` | Chart composition components, bases, and enum. Gauge is the separate SVG meter implementation. |
| `Bluent.UI.Charts.ChartJs` | `ChartColorsPlugin`, `ChartConfig`, `ChartData`, `ChartDataset`, `ChartFontConfig`, `ChartLegendPlugin`, `ChartOptions`, `ChartPaddingConfig`, `ChartPlugin`, `ChartScale`, `ChartSubtitlePlugin`, `ChartTitlePlugin`, `ChartTooltipPlugin`, `ChartJsColor`, `DefaultColors`, `FillTarget` (enum), `Position` (enum), `ScatterData<TX,TY>` | Existing Chart.js configuration/data/plugin model types. `AreaFill` is internal in the current source despite its public members. |
| `Bluent.UI.Charts.Interops` | No public types; `ChartJsInterop` and `GaugeInterop` are internal. | Internal JS module/instance lifecycle. |
| `Bluent.UI.Charts.Interops.Abstractions` | No public types; `IChartJsHost` and `IGaugeHost` are internal. | Internal component host contracts. |
| `Bluent.UI.Charts.Json` | No public types; `SkipEmptyDictionaryConverter<TKey,TValue>` is internal. | Internal JSON serialization support. |

No public event declaration or public nested type was found in the package source. Gauge's 15 direct `[Parameter]` members are enumerated above. Its only public declared methods are `DisposeAsync()` (component lifecycle) and `[JSInvokable] GetLabelAsync(double)` (Blazor JS interop callback); the latter is public for interop, not an additional consumer event/parameter. `GaugeInterop`, `GaugeConfig`, `IGaugeHost`, and the TypeScript `Gauge` class are implementation details, not new public CLR types. No independent public component implementation beyond the already-existing `Chart` composition and `Gauge` SVG meter was introduced by #487.

## JavaScript and static assets

| Asset / type | Ownership | Notes |
| --- | --- | --- |
| `src/Bluent.UI.Charts.Scripts/src/SvgGauge.ts` | Package source | Blazor-to-svg-gauge adapter and lifecycle owner. |
| `svg-gauge` | Existing third-party dependency | SVG renderer; no new runtime package introduced. |
| `src/Bluent.UI.Charts.Scripts/dist/bluent.ui.charts.js` | Generated package bundle | Rebuilt from TypeScript with Vite. |
| `src/Bluent.UI.Charts/wwwroot/bluent.ui.charts.js` | Published static asset | Existing package asset path retained. |
| `./_content/Bluent.UI.Charts/bluent.ui.charts.js` | Interop import URL | Existing asset import path retained. |

No CSS file, global token, image, font, resource file or new NuGet dependency is added by Gauge #487.

## New demo and validation assets

- `src/Bluent.UI.Demo.Pages/Pages/Components/DynamicGaugeBuilder.razor`: demo-only dynamic builder.
- `src/Bluent.UI.Demo.Pages/Pages/Components/Charts.razor`: replaces the previous static Gauge sample with the builder.
- `tests/RegexSampleGeneratorTest/GaugeRenderSemanticsTests.cs`: HtmlRenderer/API and implementation-contract coverage.
- `docs/v3/quality/evidence/issue-487/`: retained task evidence.
- `scripts/quality/probe_v3_gauge.mjs`: WebAssembly Edge CDP browser probe.
- `src/Bluent.UI.Demo.SSR/Components/Pages/GaugeInteractiveServerProbe.razor`: test-only InteractiveServer route for circuit/runtime acceptance.
- `scripts/quality/probe_v3_gauge_server.mjs`: production-published InteractiveServer Edge CDP probe.

The existing `docs/components/gauge.md`, released package API and 2.x asset layout remain unchanged.
