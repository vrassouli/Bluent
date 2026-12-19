# YScale — public API and asset inventory (Issue #536)

## Source-backed component surface

| Item | Existing contract |
| --- | --- |
| Type | `Bluent.UI.Charts.Components.YScale` |
| Base | `Scale` |
| Constructor | Public parameterless constructor; calls `Scale("y")`. |
| Cascading parent | `ChartJs Chart` via inherited `[CascadingParameter]`; a Chart is required. |
| Parameters | Inherited `[Parameter] bool Display = true`; `[Parameter] string? Text = null`. |
| Component-owned parameters | None. |
| Events/callbacks/bindings | None. |
| Rendered markup | None; Chart owns the canvas. |
| Chart.js model | One `ChartScale` with key `y`, inherited Display and optional title. |
| JS/CSS/token/localization assets | None owned by YScale. |

## Runtime behavior inventory

- Initialization validates the parent and registers the scale once.
- Parameter updates mutate the same registered ChartScale and its nested title model.
- Null/empty title removes the optional title object; later non-empty text restores it.
- A second YScale on a Chart fails early because the `y` key is unique. XScale's `x` key remains independent.
- Dispose unregisters once, is safe before initialization and is idempotent.
- Chart owns the actual Chart.js update, canvas, accessible name, focus, keyboard, live announcements, semantic value alternative, themes, direction and responsive layout.

## Compatibility and scope exclusions

No public member is added, removed or made less accessible. Preserve the serialized `ChartScale` property names/casing and optional Title omission semantics. This issue does not introduce min/max, step, reverse, ticks, formatting, type, orientation, position, custom callbacks, axis-level ARIA or a standalone YScale widget. No YScale-specific stylesheet, script export, token, icon, font, resource, image or NuGet dependency exists or is required.

## Verification inventory

- Focused tests: `tests/RegexSampleGeneratorTest/YScaleRenderSemanticsTests.cs`.
- Demos: `src/Bluent.UI.Demo.Pages/Pages/Components/Charts.razor` and `DynamicChartBuilder.razor`.
- InteractiveServer: `ChartYScaleInteractiveServerProbe.razor`, `run_v3_chart_y_scale_server.ps1`, `probe_v3_chart_y_scale_server.mjs`.
- InteractiveWebAssembly: `ChartYScaleInteractiveWebAssemblyProbe.razor`, `run_v3_chart_y_scale_wasm.ps1`, `probe_v3_chart_y_scale_wasm.mjs`.
- Hosted Chrome/Edge WebAssembly workflow: `.github/workflows/v3-compatibility-browsers.yml`, job `yscale-webassembly-536`.
