# XScale — public API and asset inventory (#535)

| Item | Source | Contract |
| --- | --- | --- |
| XScale | Components/XScale.cs | Public configuration-only child; Chart.js key x. |
| Scale | Components/Scale.cs | Public abstract base; cascading Chart and inherited Display/Text. |
| YScale | Components/YScale.cs | Sibling on key y; shared lifecycle. |
| ChartScale | ChartJs/ChartScale.cs | Existing public option model; constructor/getters/JSON shape preserved. |
| Chart | Components/Chart.cs | Owns scale collection, option serialization, canvas and JS lifecycle. |
| Chart.js adapter | Bluent.UI.Charts.Scripts/src/ChartJs.ts | Parent-owned update, theme, direction and keyboard integration; reconciles JS-owned focus/ARIA nodes after InteractiveWebAssembly rerenders. |

Scale derives from ComponentBase and implements IDisposable. Its direct consumer parameters remain Display (bool, true) and Text (string?, null). Chart is a cascading parent, not a consumer parameter. Neither XScale nor YScale renders independent DOM, focus, role, keyboard, event, callback or binding surface.

Scale registers the ChartScale once in OnInitialized, mutates it in OnParametersSet and unregisters it idempotently in Dispose. Chart permits one scale per Chart.js key. ChartScale Display/Title retain public getters and internal setters, preserving the existing read-only public API and payload compatibility.

| Asset | Role |
| --- | --- |
| Charts.razor | Existing sample; numeric Scatter now labels both axes. |
| DynamicChartBuilder.razor | Existing live X/Y title and visibility editor. |
| XScaleRenderSemanticsTests.cs | API, JSON, lifecycle, uniqueness, YScale and renderer coverage. |
| ChartXScaleInteractiveServerProbe.razor | Production InteractiveServer runtime fixture. |
| ChartXScaleInteractiveWebAssemblyProbe.razor | Production InteractiveWebAssembly runtime fixture; executed in Chrome and Edge. |
| probe_v3_chart_x_scale_server.mjs / probe_v3_chart_x_scale_wasm.mjs | Direct live Chart.js runtime assertions, keyboard/RTL, data order and responsive checks. |
| ChartJs.ts | Unmodified parent runtime/theme adapter; no XScale-specific JS. |

No new CSS, JS export/module, static asset, font, icon, localization resource, service, token or NuGet dependency is introduced.
