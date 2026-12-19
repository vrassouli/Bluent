# YScale (v3 · Issue #536)

> Unreleased Bluent v3 Chart child. Existing 2.x documentation and released packages remain authoritative for shipped consumers.

## Purpose and ownership

`YScale` is a configuration-only child of `Chart`. It configures the existing Chart.js vertical value scale (key `y`) and emits no standalone element or Fluent visual surface. The parent Chart owns the canvas, Chart.js instance/update lifecycle, data projection, accessible naming, keyboard navigation, live announcements, semantic data alternative, per-canvas theme, direction and responsive sizing.

- Package: `Bluent.UI.Charts`
- Namespace: `Bluent.UI.Charts.Components`
- Source/base: `src/Bluent.UI.Charts/Components/YScale.cs` and `Scale.cs`
- Existing model: `src/Bluent.UI.Charts/ChartJs/ChartScale.cs`
- Parent: [Chart composition](chart-composition.md)
- X-axis sibling: [XScale](chart-x-scale.md)
- Design: [YScale design/API contract](../design/CHART-Y-SCALE-DESIGN-AND-API-CONTRACT.md)
- Inventory: [YScale API/asset inventory](../design/CHART-Y-SCALE-API-ASSET-INVENTORY.md)
- Migration: M113
- Demo: `/components/charts`, `Charts.razor`; live axis editor in `DynamicChartBuilder.razor`
- Tests: `tests/RegexSampleGeneratorTest/YScaleRenderSemanticsTests.cs`
- InteractiveServer probe: `/compatibility/chart-y-scale-server`
- InteractiveWebAssembly probe: `/compatibility/chart-y-scale-wasm`
- Evidence/review: `../quality/evidence/issue-536/README.md` and `../quality/reviews/issue-536.md`
- Task Skill: `.agents/skills/bluent-v3-chart-y-scale/SKILL.md`

## Existing public API

`YScale` inherits exactly two direct Blazor parameters from `Scale`:

| Parameter | Type | Default | Behavior |
| --- | --- | --- | --- |
| `Display` | `bool` | `true` | Shows/hides the complete Y axis through Chart.js scale display. |
| `Text` | `string?` | `null` | Optional vertical-axis title; null/empty omits the title. |

`Chart` is the required cascading parent. `YScale` adds no direct parameter, event, callback, child content, role, focus, keyboard or independent ARIA surface. Do not add formatter, tick, step, min/max, reverse, type, position, event or binding APIs in this issue.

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
- `OnParametersSet` updates the same registered `ChartScale` in place. It does not remove/re-add or append another object.
- When `Text` remains non-empty, the existing nested title model is updated in place. Empty/null omits the optional title object; later non-empty text restores it.
- `Dispose` unregisters the actual scale object, clears the reference and is idempotent; pre-registration disposal is safe.
- One YScale per Chart is supported because Chart.js scale options are keyed by `y`. A second distinct YScale is rejected early with a clear `InvalidOperationException`. One XScale and one YScale can coexist on the same Chart.
- The public `ChartScale` constructor and getters/serialized shape remain; mutation setters remain internal while existing public getters are preserved.

This uses the shared in-place scale lifecycle delivered with XScale #535 and closes the Y-axis-specific regression/contract gap without duplicating the base implementation.

## RTL, accessibility and Fluent boundary

RTL changes text flow and surrounding layout only; it does not invert the vertical numeric domain, reverse observation order or change data semantics. Do not add unsupported axis `rtl`/`textDirection` options. Chart remains the sole owner of the canvas accessible name, keyboard/focus behavior, polite live region, semantic data alternative, Light/Dark theme, Forced Colors, Reduced Motion and responsive sizing.

YScale adds no DOM, CSS/Sass, JS export/module, token, localization resource, font, icon, static asset or package dependency. An axis title and an accessible canvas name do not replace a semantic HTML table/text alternative for important values. A YScale child is not a separate tab stop or accessibility widget.

## Verification

`YScaleRenderSemanticsTests` covers the inherited API/defaults, `y` key/JSON shape, in-place `Display`/`Text` updates, title omission/restoration, duplicate `y` rejection, coexistence with XScale, missing parent, disposal, no independent DOM/focus and demo coverage.

The dedicated production InteractiveServer and InteractiveWebAssembly probes verify the live adapter input and actual `Chart.js options.scales.y` across initial, hidden, changed-title and restored states while retaining adapter/chart identity. They also verify the original Scatter Y-value sequence, high-value pixel positions above lower values, canvas accessibility/keyboard ownership, Persian RTL, the semantic X/Y table, 320px sizing and absence of browser errors. Chrome and Edge WebAssembly are run by the dedicated hosted workflow. Browser-emulated preferences are not native OS validation; Chromium accessibility inspection is not spoken assistive-technology acceptance.
