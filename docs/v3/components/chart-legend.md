# Chart Legend (v3 · Issue #531)

> Unreleased Bluent v3 child-component reference. Existing 2.x Chart documentation remains authoritative for released consumers.

## Purpose and ownership

Legend is a declarative child of Chart in Bluent.UI.Charts. It configures the built-in Chart.js legend plugin; it does not render a separate Blazor element, canvas, DOM list or interactive control.

The parent Chart owns the canvas and Chart.js instance, plugin serialization and updates, responsive sizing, per-canvas Fluent theme resolution, direction, keyboard/focus/live-region behavior and data alternatives. Chart.js paints and handles the legend in the canvas.

- Package: Bluent.UI.Charts
- Namespace: Bluent.UI.Charts.Components
- Source: src/Bluent.UI.Charts/Components/Legend.cs
- Parent: Chart composition, Issue #486
- API/design contract: ../design/CHART-LEGEND-DESIGN-AND-API-CONTRACT.md
- API/asset inventory: ../design/CHART-LEGEND-API-ASSET-INVENTORY.md
- Migration: M100 in ../design/MIGRATION-IMPACT-LEDGER.md
- Demo: src/Bluent.UI.Demo.Pages/Pages/Components/Charts.razor
- Tests: tests/RegexSampleGeneratorTest/ChartLegendRenderSemanticsTests.cs
- Evidence: ../quality/evidence/issue-531/README.md
- Review: ../quality/reviews/issue-531.md
- Task Skill: .agents/skills/bluent-v3-chart-legend/SKILL.md

## Public API

The component declares exactly two direct Parameter properties:

| Parameter | Type | Default | Behavior |
| --- | --- | --- | --- |
| Position | Bluent.UI.Charts.ChartJs.Position | Position.Bottom | Sets Chart.js legend placement. |
| Display | bool | true | Shows or hides the built-in legend. |

Position is the existing public enum: Top, Right, Bottom, Left. No new enum or public member is introduced.

The component receives its parent through a cascading parameter named Chart. It must be nested inside a Chart; otherwise OnParametersSet throws InvalidOperationException.

Legend derives directly from ComponentBase and implements IDisposable. It does not inherit the Bluent visual/Tooltip parameter surface and has no direct ChildContent, Id, Class, Style, AdditionalAttributes, event, callback, binding, role, keyboard or focus API.

## Usage and composition

Declare one Legend inside a Chart together with its datasets and other declarative children. Bind Position and Display to parent-owned state to update the existing chart configuration.

Use one Legend child per Chart. The parent stores plugins by their Chart.js key (legend); two simultaneous Legend children would attempt to register the same key. Change parameters on the existing child instead.

## Placement, visibility and lifecycle

- The four existing enum values are passed to Chart.js as lowercase placement strings.
- With Display=true, both Position and Display are serialized.
- With Display=false, the nullable Position property is omitted and Display=false is emitted. Other chart datasets and plugins remain independent.
- On each parameter set, Legend removes its previously registered plugin and registers a replacement built from the current values.
- On disposal, Legend removes its active plugin from the parent. No Legend-specific JavaScript module, observer, event listener, CSS or localization resource exists.

Do not bypass the parent registration lifecycle or introduce another Chart.js plugin owner.

## Canvas accessibility and interaction boundary

The visible legend is drawn into the Chart canvas. Its labels are not separate DOM list items and do not become independent Tab stops, links, buttons or keyboard-operable options. Chart.js provides its existing canvas legend interaction; Legend does not add a Blazor interaction model.

The parent Chart canvas owns the keyboard model: focus enters the chart, arrow keys navigate plotted points/series, Home/End move to the first/last point, Escape clears the active point, and the parent announces the active series/category/value in its polite live region. Do not claim that this keyboard model exposes individual legend items as focusable options.

Give the Chart a meaningful accessible name/description and provide an equivalent semantic HTML table or textual summary for decision-relevant values. An accessible name on the canvas does not expose all plotted values.

## RTL, responsive layout, theme and motion

- Chart derives legend/tooltip rtl and textDirection defaults from the computed canvas direction unless explicit Chart.js options override them. RTL changes text presentation; it must not reverse dataset/category order.
- Chart owns the responsive canvas host and Chart.js resize lifecycle. Legend contributes no fixed dimensions, breakpoint or CSS wrapper.
- Chart resolves palette and text defaults per canvas from the active Fluent theme. Explicit consumer options retain precedence.
- Chart owns Light/Dark updates, Forced Colors system-color handling and Reduced Motion behavior. Legend adds no private token, CSS state or animation setting.

## Known #411 finding

The historical #411 finding described Legend plugin parameters being captured only at initialization. The current v3 component refreshes configuration from OnParametersSet: it removes the prior plugin and registers a new ChartLegendPlugin(Position, Display). Parent Chart rebuilds options on subsequent renders. Issue #531 adds direct regression tests for all four positions, hidden serialization, plugin replacement and disposal.

## Demo and verification

The Charts showcase provides a live composition example with bound Position and Display, Show/Hide and a position-cycle action covering all four values. The Dynamic Chart Builder exposes the same settings in its demo-only property editor. These are not new public API.

Run the focused Legend/Chart tests, Release builds with warnings as errors, and the v3 docs, Skill and Markdown-link contracts. Browser-emulated Forced Colors is not native OS Contrast Themes; Chromium AX/DOM inspection is not spoken screen-reader verification.

This v3 reference is unreleased. Existing 2.x sources, docs, generated assets, NuGet packages and deployments remain unchanged.