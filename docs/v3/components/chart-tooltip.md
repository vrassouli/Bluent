# Chart Tooltip (v3 · Issue #534)

> Unreleased Bluent v3 child-component reference. The existing 2.x Chart documentation and released packages remain authoritative for shipped consumers.

## Purpose and ownership

`Tooltip` is a declarative child of `Chart` in `Bluent.UI.Charts`. It configures the built-in Chart.js tooltip plugin, which paints its output into the chart canvas. It is distinct from the general Bluent `Bluent.UI.Tooltip` overlay component.

The Tooltip child renders no DOM of its own. The parent `Chart` owns the canvas, Chart.js instance, plugin serialization and update lifecycle, accessible name, keyboard/focus behavior, polite live region, semantic data alternative, per-canvas Fluent theme, direction and responsive sizing.

- Package: `Bluent.UI.Charts`
- Namespace: `Bluent.UI.Charts.Components`
- Source: `src/Bluent.UI.Charts/Components/Tooltip.cs`
- Existing Chart.js plugin: `src/Bluent.UI.Charts/ChartJs/ChartTooltipPlugin.cs`
- Parent: [Chart composition (#486)](chart-composition.md)
- Design/API contract: [CHART-TOOLTIP-DESIGN-AND-API-CONTRACT.md](../design/CHART-TOOLTIP-DESIGN-AND-API-CONTRACT.md)
- API/asset inventory: [CHART-TOOLTIP-API-ASSET-INVENTORY.md](../design/CHART-TOOLTIP-API-ASSET-INVENTORY.md)
- Migration: M108 in [MIGRATION-IMPACT-LEDGER.md](../design/MIGRATION-IMPACT-LEDGER.md)
- Demo: `/components/charts`, `src/Bluent.UI.Demo.Pages/Pages/Components/Charts.razor`
- Tests: `tests/RegexSampleGeneratorTest/ChartTooltipRenderSemanticsTests.cs`
- Evidence: [issue-534 evidence](../quality/evidence/issue-534/README.md)
- Review: [issue-534 review](../quality/reviews/issue-534.md)
- Task Skill: `.agents/skills/bluent-v3-chart-tooltip/SKILL.md`

## Public API

The component preserves one direct Blazor parameter:

| Parameter | Type | Default | Behavior |
| --- | --- | --- | --- |
| Enabled | bool | true | Shows or disables Chart.js' built-in canvas tooltip. |

`Chart` is a required cascading parent. The component derives directly from `ComponentBase` and implements `IDisposable`. It does not inherit the Bluent visual/Tooltip surface. It has no direct ChildContent, Id, Class, Style, AdditionalAttributes, event, callback, binding, role, keyboard or focus API.

The existing public `ChartTooltipPlugin` CLR helper and its JSON shape are preserved. Its plugin key is `tooltip` and is not serialized as an option property. No new public component parameter or registration API is introduced. Use one Tooltip child per Chart because the Chart plugin collection is keyed by plugin key.

## Usage

Declare one Tooltip inside a Chart:

```razor
<Chart role="img" aria-label="Monthly revenue chart showing actual and forecast values.">
    <Title Text="Revenue performance" />
    <Tooltip Enabled="@showTooltip" />
    <Dataset Data="@actual" Label="Actual" />
    <Dataset Data="@forecast" Label="Forecast" />
</Chart>
```

Bind `Enabled` to parent-owned state for live visibility changes. The existing Charts showcase includes a working Disable/Enable tooltip control and a separate chart with the tooltip disabled.

## Parameter updates and lifecycle

- `OnInitialized` validates the cascading Chart, creates the plugin with the current Enabled value and registers it once.
- `OnParametersSet` validates the parent and updates the already-registered plugin in place. It does not remove/re-add or duplicate the plugin.
- `Dispose` unregisters the plugin and clears the local reference.
- Disposal is safe before successful registration and is idempotent.
- The parent Chart builds current options from its plugin collection during its normal render/update lifecycle.

This in-place update path directly covers the historical #411 stale Tooltip configuration risk: changing `Enabled` from true to false and back updates the same registered object.

## Canvas interaction and accessibility boundary

The built-in Chart.js tooltip is painted inside the canvas; it is not an independent HTML tooltip surface.

- Do not add `role=tooltip`, `tabindex`, a DOM wrapper, a focus stop, ARIA widget state or a second keyboard interaction model to Tooltip.
- Chart remains the sole owner of canvas focus and keyboard navigation. Moving between data points with the existing Chart keyboard model also updates the active point used by Chart.js' tooltip.
- Chart owns the polite live region. The tooltip itself is not claimed to be independently announced as a DOM tooltip.
- Consumers must provide a meaningful accessible name/description on Chart and an equivalent semantic HTML table or textual summary for decision-relevant values. A canvas label or painted tooltip does not expose all plotted data as semantic content.
- Toggling Tooltip does not disable or change Chart keyboard navigation, live announcements or the consumer's data alternative.

## Theme, direction and resilience

- Chart's per-canvas Fluent adapter owns the tooltip surface, text, border and typography defaults using existing Fluent theme roles. No Tooltip-only token family is added.
- Light/Dark theme changes, explicit Chart.js plugin option precedence, Forced Colors, Reduced Motion and responsive resize remain parent Chart responsibilities.
- Tooltip text direction follows the computed direction of the parent canvas. Persian/RTL content does not reorder datasets or category values; LTR remains the default in LTR contexts.
- Keep the Tooltip child configuration-only: no Tooltip-specific CSS, JavaScript module, observer, localization resource, service or package dependency is required.

## Verification boundary

Focused renderer tests exercise public parameter/defaults, plugin JSON shape, live enabled/disabled changes without plugin replacement, disposal, parent validation and the no-independent-DOM/focus boundary. The Edge WebAssembly gallery runner (`scripts/quality/run_v3_chart_tooltip_gallery.ps1`) imports the actual exported Charts ES module, resolves the live composition Chart by its accessible name, and verifies that both the adapter config and live `chart.options.plugins.tooltip.enabled` move true→false→true while the same adapter and Chart.js instance are retained. The 46-check gallery also exercises keyboard navigation/live announcements, Light/Dark theme changes, Persian RTL, 320px responsive layout and browser-emulated Forced Colors/Reduced Motion. This is a WebAssembly runtime result, not the production InteractiveServer matrix. Browser-emulated preferences are not native operating-system testing, and Chromium accessibility-tree inspection is not spoken screen-reader acceptance.
