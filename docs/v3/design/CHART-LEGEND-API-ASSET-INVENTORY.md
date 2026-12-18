# Chart Legend - API and asset inventory (Issue #531)

## Component and public API

| Item | Evidence | Classification |
| --- | --- | --- |
| Legend | src/Bluent.UI.Charts/Components/Legend.cs | Public Blazor child component; package Bluent.UI.Charts; namespace Bluent.UI.Charts.Components. |
| Position | src/Bluent.UI.Charts/ChartJs/Position.cs | Existing public enum: Top, Right, Bottom, Left. |
| Legend.Position | Legend.cs | Direct Parameter; defaults to Position.Bottom. |
| Legend.Display | Legend.cs | Direct Parameter; defaults to true. |
| Legend.Chart | Legend.cs | Required cascading parent. |
| ChartLegendPlugin | src/Bluent.UI.Charts/ChartJs/ChartLegendPlugin.cs | Internal Chart.js model; plugin key legend. |
| ChartOptions | src/Bluent.UI.Charts/ChartJs/ChartOptions.cs | Internal options model; plugin dictionary keyed by plugin key. |

Exactly two direct properties carry Parameter. Legend does not inherit the Bluent visual/Tooltip base and exposes no ChildContent, DOM attributes, event, callback, binding, focus or keyboard API. It implements IDisposable.

## Parent and lifecycle path

1. Chart provides its component instance through the cascading ChartJs parent.
2. Legend OnParametersSet validates the parent, removes the previous plugin when present, constructs ChartLegendPlugin(Position, Display), and registers it.
3. Chart builds current Chart.js options from its registered plugin list and sends configuration to its JS interop host on initialization/update.
4. Legend Dispose removes its active plugin and clears its reference.
5. Chart and its JS interop own canvas, observers, theme, responsive, keyboard and disposal lifecycle. No Legend-specific script or CSS exists.

## Assets and consumers

| Asset | Role |
| --- | --- |
| src/Bluent.UI.Charts/Components/Legend.cs | Component API and registration lifecycle. |
| src/Bluent.UI.Charts/ChartJs/ChartLegendPlugin.cs | Internal plugin options and JSON omission of Position when hidden. |
| src/Bluent.UI.Charts/ChartJs/ChartPlugin.cs | Existing polymorphic plugin base and legend discriminator. |
| src/Bluent.UI.Charts/ChartJs/ChartOptions.cs | Keyed plugin collection. |
| src/Bluent.UI.Demo.Pages/Pages/Components/Charts.razor | Live Position/Display composition, Show/Hide and four-position cycle. |
| src/Bluent.UI.Demo.Pages/Pages/Components/DynamicChartBuilder.razor | Demo-only editor and live preview settings. |
| src/Bluent.UI.Demo.Interactive.Client/Shared/CompatibilityProbe.razor | Existing hidden-legend compatibility composition. |
| src/Bluent.UI.Demo.SSR/Components/Pages/ColorsInteractiveServerProbe.razor | Existing InteractiveServer Chart composition. |

No new JavaScript, stylesheet, localization, service, public enum, package dependency or static asset is introduced.

## Test inventory

ChartLegendRenderSemanticsTests covers all four positions and resulting payload, hidden serialization, plugin replacement without stale registration, removal and repeated disposal, parent requirement, exact direct parameter inventory/defaults and the showcase controls. Parent Chart composition/browser tests remain required because canvas, keyboard, RTL, theme and responsive behavior belong to Chart.