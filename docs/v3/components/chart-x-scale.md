# XScale (v3 · Issue #535)

> Unreleased Bluent v3 Chart child; existing 2.x documentation and released packages remain authoritative for shipped consumers.

## Purpose and ownership

XScale is a configuration-only child of Chart. It configures the existing Chart.js horizontal scale (key x) and renders no standalone element or Fluent visual surface. Chart owns the canvas, Chart.js instance/update lifecycle, data projection, accessible naming, keyboard navigation, live announcements, semantic data alternative, per-canvas theme, direction and responsive sizing.

- Package: Bluent.UI.Charts
- Namespace: Bluent.UI.Charts.Components
- Source/base: src/Bluent.UI.Charts/Components/XScale.cs and Scale.cs
- Existing model: src/Bluent.UI.Charts/ChartJs/ChartScale.cs
- Parent: [Chart composition](chart-composition.md)
- Design: [XScale design/API contract](../design/CHART-X-SCALE-DESIGN-AND-API-CONTRACT.md)
- Inventory: [XScale API/asset inventory](../design/CHART-X-SCALE-API-ASSET-INVENTORY.md)
- Migration: M110
- Demo: /components/charts, Charts.razor; live axis editor in DynamicChartBuilder.razor
- Tests: tests/RegexSampleGeneratorTest/XScaleRenderSemanticsTests.cs
- InteractiveServer probe: /compatibility/chart-x-scale-server
- InteractiveWebAssembly probe: /compatibility/chart-x-scale-wasm
- Evidence/review: ../quality/evidence/issue-535/README.md and ../quality/reviews/issue-535.md
- Task Skill: .agents/skills/bluent-v3-chart-x-scale/SKILL.md

## Existing public API

XScale inherits exactly these two direct Blazor parameters:

| Parameter | Type | Default | Behavior |
| --- | --- | --- | --- |
| Display | bool | true | Shows/hides the complete X axis through Chart.js scale display. |
| Text | string? | null | Optional X-axis title; null/empty omits the title. |

Chart is the required cascading parent. XScale adds no direct parameter, event, callback, child content, role, focus, keyboard or independent ARIA surface. Do not add formatter, tick, step, min/max, reverse, type, position, event or binding APIs in this issue.

## Usage

Category chart:

~~~razor
<Chart role="img" aria-label="Monthly revenue by reporting month">
    <XScale Text="Reporting month" />
    <YScale Text="Revenue · thousands" />
    <Dataset Data="@actual" Label="Actual" />
</Chart>
~~~

Numeric Scatter chart:

~~~razor
<Chart role="img" aria-label="Scatter plot of numeric measurements">
    <Title Text="Measurement scatter" />
    <XScale Text="Measurement" />
    <YScale Text="Observed value" />
    <Dataset ChartType="ChartType.Scatter" Data="@measurements" Label="Measurements" />
</Chart>
~~~

Category keys/order come from Dataset and the parent Chart. Numeric scatter uses the existing ChartType.Scatter and ScatterData<TX,TY> X/Y pairs. XScale presents the axis; it does not transform, sort or reverse point values.

## Registration and lifecycle

- OnInitialized validates the cascading Chart and registers one ChartScale instance for key x.
- OnParametersSet updates the same registered ChartScale in place. It does not remove/re-add or append another object.
- When Text remains non-empty, the existing nested ChartTitlePlugin is updated in place. Empty/null omits the optional title object; later non-empty text restores it.
- Dispose unregisters the actual scale object, clears the reference and is idempotent; pre-registration disposal is safe.
- One XScale per Chart is supported because Chart.js scale options are keyed by x. A second distinct XScale is rejected early with a clear InvalidOperationException. YScale shares this lifecycle under key y.
- The public ChartScale constructor and getters/serialized shape remain; mutation setters remain internal while the existing public getters are preserved; no public setter is removed.

This corrects the stale dynamic scale configuration concern associated with #411.

## RTL, accessibility and Fluent boundary

RTL must not reverse category or numeric data order. The Chart parent owns canvas direction and keyboard navigation; do not invent axis rtl/textDirection options unsupported by the existing scale contract. Chart remains the sole owner of the canvas accessible name, keyboard/focus behavior, polite live region, semantic data alternative, Light/Dark theme, Forced Colors, Reduced Motion and responsive sizing. Its Chart.js adapter reconciles JS-owned tabindex, aria-keyshortcuts and hidden help/status nodes after configuration updates so InteractiveWebAssembly rerenders cannot silently remove the keyboard surface; the reconciliation is idempotent and preserves the active point.

XScale adds no DOM, CSS/Sass, JS export/module, token, localization resource, font, icon, static asset or package dependency. A canvas label and axis title do not replace a semantic HTML table/text alternative for important values.

## Verification boundary

XScaleRenderSemanticsTests covers unchanged API/defaults, X key/JSON shape, in-place Display/Text updates, title omission/restoration, duplicate axis, missing parent, disposal, no independent DOM/focus and sibling YScale. The production InteractiveServer and WebAssembly probes each check the actual adapter input and Chart.js options.scales.x through live title/visibility changes while retaining adapter/chart identity. The WebAssembly route asserts that it is hydrated by the browser renderer, not merely server-prerendered. Chrome and Edge WebAssembly each passed 12/12 direct XScale assertions, including deliberate host-DOM removal/recovery of keyboard metadata, Persian RTL, numeric point order and 320px sizing. Browser-emulated preferences are not native OS validation; Chromium accessibility inspection is not spoken assistive-technology acceptance.
