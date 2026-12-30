# Chart Tooltip — API and asset inventory (Issue #534)

## Component and public API

| Item | Source | Classification |
| --- | --- | --- |
| `Tooltip` | `src/Bluent.UI.Charts/Components/Tooltip.cs` | Public Blazor child component; package `Bluent.UI.Charts`; namespace `Bluent.UI.Charts.Components`. |
| `Enabled` | `Tooltip.cs` | Only direct `[Parameter]`; Boolean, default `true`. |
| `Tooltip.Chart` | `Tooltip.cs` | Required cascading parent, supplied by Chart. |
| `ChartTooltipPlugin` | `src/Bluent.UI.Charts/ChartJs/ChartTooltipPlugin.cs` | Existing public CLR Chart.js plugin model; key `tooltip`; preserves JSON shape. |
| Parent Chart | `src/Bluent.UI.Charts/Components/Chart.cs` | Owns plugin collection, option serialization, canvas and JS update lifecycle. |
| Theme adapter | `src/Bluent.UI.Charts.Scripts/src/ChartJs.ts` | Existing per-canvas Fluent defaults, text direction and keyboard-active-point integration. |

Tooltip derives directly from `ComponentBase`, implements `IDisposable`, and has no ChildContent, inherited visual base, separate markup, event, callback, JS export, role, tabindex, focus or keyboard API. The public plugin helper retains its public getter and constructor contract; the Razor child mutates the plugin only within the containing assembly.

## Parent and lifecycle path

1. Chart supplies its cascading ChartJs parent.
2. `Tooltip.OnInitialized` validates the parent, constructs `ChartTooltipPlugin(Enabled)` and registers one plugin.
3. `Tooltip.OnParametersSet` validates the parent and updates the registered plugin's Enabled value in place.
4. `Tooltip.Dispose` removes the active plugin, clears the reference, and safely supports repeated disposal or disposal before registration.
5. Chart builds options from the current plugin collection during its normal parameter/render update and sends the resulting configuration to Chart.js.

The plugin key is `tooltip`. Use one Tooltip child per Chart because the parent options are keyed by unique Chart.js plugin key.

## Theme and rendering assets

| Asset | Role |
| --- | --- |
| `src/Bluent.UI.Charts/Components/Tooltip.cs` | Public component API, validation, plugin registration/update/disposal. |
| `src/Bluent.UI.Charts/ChartJs/ChartTooltipPlugin.cs` | Existing Chart.js tooltip option model and JSON payload. |
| `src/Bluent.UI.Charts/Components/Chart.cs` | Plugin collection, canvas markup, accessibility and keyboard ownership. |
| `src/Bluent.UI.Charts.Scripts/src/ChartJs.ts` | Parent-owned theme, text direction and active-point behavior. |
| `src/Bluent.UI.Demo.Pages/Pages/Components/Charts.razor` | Live Enabled toggle, Light/Dark/RTL specimens and a disabled-tooltip chart. |
| `tests/RegexSampleGeneratorTest/ChartTooltipRenderSemanticsTests.cs` | API, default, plugin payload, live update, disposal, parent validation and no-independent-DOM regression tests. |
| `docs/v3/components/chart-tooltip.md` | Canonical v3 component reference. |
| `docs/v3/design/CHART-TOOLTIP-DESIGN-AND-API-CONTRACT.md` | Owned Penpot page/board and decisions. |

No new stylesheet, JavaScript export/module, localization resource, service, public enum, package dependency or static asset is introduced. The component uses the existing Chart.js tooltip plugin and parent theme adapter.

## Test inventory

`ChartTooltipRenderSemanticsTests` covers exactly one direct parameter, its enabled default, existing Chart.js plugin serialization and key omission, Enabled true→false→true updates against the same plugin instance, safe idempotent disposal, missing parent validation, the absence of an independent DOM/focus surface, the existing live toggle/demo, and Chart-owned keyboard/live-region/RTL behavior.

Parent Chart composition and real-browser checks remain necessary for rendered canvas tooltip behavior, active-point keyboard updates, responsive layout, theme changes, RTL text, browser-emulated Forced Colors and Reduced Motion. Those browser-emulated states must not be represented as native operating-system or spoken assistive-technology acceptance.
