# Colors — public API and asset inventory (Issue #530)

## Public API inventory

| Surface | Source | Contract | Issue #530 disposition |
|---|---|---|---|
| `Colors` | `src/Bluent.UI.Charts/Components/Colors.cs` | Public Blazor component; no direct `[Parameter]`; consumes cascading `ChartJs`; `IDisposable` | Preserve surface; harden failed-init disposal |
| `ChartColorsPlugin` | `src/Bluent.UI.Charts/ChartJs/ChartColorsPlugin.cs` | Public low-level plugin config; key `colors`; `Enabled` Boolean | Preserve |
| `Chart` | `src/Bluent.UI.Charts/Components/Chart.cs` | Owns canvas, Chart.js instance, child cascading context, sizing and browser interop | No public changes |
| `Dataset<TKey,TValue>` | `src/Bluent.UI.Charts/Components/Dataset.cs` | Owns chart series, label, explicit border/background colors and data projection | No public changes |
| `DefaultColors` / `ChartJsColor` | `src/Bluent.UI.Charts/ChartJs/DefaultColors.cs` | Static named colors and opacity helper for consumer-authored values | Separate from Colors; no changes |
| Gauge `Colors` | `src/Bluent.UI.Charts/Components/Gauge.cs` | Existing Gauge threshold color configuration | Separate SVG component; no changes |

## Asset inventory

| Asset | Path | Responsibility | Changed in #530 |
|---|---|---|---|
| Blazor child | `src/Bluent.UI.Charts/Components/Colors.cs` | Register/remove one plugin; safe failed-init disposal | Yes |
| Plugin contract | `src/Bluent.UI.Charts/ChartJs/ChartColorsPlugin.cs` | Serialize opt-in under Chart.js `colors` key | No |
| Theme bridge | `src/Bluent.UI.Charts.Scripts/src/ChartJs.ts` | Resolve per-canvas Fluent tokens and automatic palette precedence | Yes |
| Generated JS | `src/Bluent.UI.Charts.Scripts/dist/bluent.ui.charts.js` | Production bundled module | Regenerated |
| Generated UMD | `src/Bluent.UI.Charts.Scripts/dist/bluent.ui.charts.umd.cjs` | Existing distribution bundle | Regenerated |
| Consumer demo | `src/Bluent.UI.Demo.Pages/Pages/Components/Charts.razor` | Automatic theme palette, Light/Dark, Persian RTL, pie/doughnut/polar and companion data | Yes |
| Focused tests | `tests/RegexSampleGeneratorTest/ChartColorsRenderSemanticsTests.cs` | API boundary, plugin registration, disposal and demo contract | Added |
| Chart runtime regression | `scripts/quality/probe_v3_chart_composition.mjs` | Parent-owned browser matrix; Colors cases recorded with #530 evidence | Reused/extended as evidence |

## Explicit non-assets

No standalone CSS, Razor markup wrapper, icon, image, localization string, new public enum/parameter, global theme token, service, provider, JS interop export, chart type or NuGet dependency is introduced. The Chart parent remains the sole owner of semantics, keyboard/focus, responsive sizing and animation policy. `Gauge.Colors` is not this component.

## Historical #411 inspection

The closed umbrella #411's Chart findings concern dynamic Legend/Tooltip parameters, dynamic Scale parameters, Gauge reconfiguration/semantics, and contradictory Dataset key ordering. It records no Colors-specific defect. These neighboring items remain outside #530; the Colors lifecycle and automatic-palette behavior are handled only within this component's contract.
