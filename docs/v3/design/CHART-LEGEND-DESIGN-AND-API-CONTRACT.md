# Chart Legend - design and API contract (Issue #531)

> Owned editable engineering design for unreleased Bluent v3 Legend. This is an AI-authored design proposal with delegated AI technical/design review, not an independent human designer signature or pixel-diff certification.

## Design source

- Owned file: Bluent v3 Design System
- Page: 120 - Legend anatomy, behavior and accessibility - #531
- Page ID: 82f1b79f-7e4f-80f1-8009-1d44a7f7d6e1
- Anatomy and exact public API: 82f1b79f-7e4f-80f1-8009-1d452ed1c106
- Placement, visibility and lifecycle: 82f1b79f-7e4f-80f1-8009-1d453246715f
- Accessibility, RTL, themes and responsive behavior: 82f1b79f-7e4f-80f1-8009-1d45397db61a

The boards were created in the connected Penpot file and exported for visual inspection. They document the Chart.js canvas legend and parent/child ownership boundary, not a separate Blazor legend widget.

## Source-backed API contract

Preserve exactly two direct component parameters:

| Parameter | Type | Default | Contract |
| --- | --- | --- | --- |
| Position | Bluent.UI.Charts.ChartJs.Position | Bottom | Maps Top/Right/Bottom/Left to Chart.js position values. |
| Display | bool | true | Enables or hides the built-in Chart.js legend. |

Legend receives its parent through a cascading parameter. It derives from ComponentBase, implements IDisposable, and has no child fragment, DOM wrapper, Bluent visual/Tooltip surface, callback or standalone interaction API.

No new public API, enum, token, CSS selector, JavaScript export, localization resource, service or package dependency is introduced.

## Ownership and state matrix

Legend owns only its two Chart.js configuration values and plugin registration lifecycle. Chart owns canvas rendering, Chart.js instance, plugin collection and serialization, responsive sizing and resize, theme/Forced Colors/Reduced Motion, canvas focus and keyboard/live-region, accessible naming/data-table requirements and RTL direction.

Supported combinations are the four positions with Display on/off. With Display off, the nullable Position is omitted from serialized plugin options. Exactly one Legend child is supported per Chart because ChartOptions stores plugins by their unique legend key.

The canvas-drawn legend is not a DOM list. Its entries do not gain independent Tab/keyboard stops. Do not claim the parent Chart keyboard model exposes individual legend entries as focusable options. Keep a semantic HTML table/textual alternative for meaningful chart data.

## Visual and interaction decisions

- Match the parent Chart canvas and Chart.js defaults; do not create private Legend CSS or tokens.
- Use the existing Position enum; no orientation/size/density/breakpoint/selection API.
- Preserve explicit Chart.js options when deriving RTL and text direction.
- Keep category order and data alignment unchanged in RTL.
- Do not add a focus stop, role, ARIA widget state, key handler, callback or JS lifecycle to Legend.
- Keep Reduced Motion, Forced Colors, Light/Dark and responsive changes in the Chart owner.

## Fluent 2 relationship

Legend is a chart-plugin configuration child, not a direct counterpart to a standalone Fluent 2 DOM component. Preserve native Chart.js placement and visibility behavior; extend Bluent only as needed to bind existing options to declarative Chart composition. Do not retrofit the Chart canvas into a Fluent React DOM legend pattern or promise pixel parity with a non-canvas control.

## Acceptance and parity evidence

Check the design against direct API/defaults in Legend.cs, plugin replacement in OnParametersSet, position/display serialization, removal in Dispose, the existing Charts showcase and retained runtime evidence under docs/v3/quality/evidence/issue-531/.

Browser emulation is not native OS Contrast Themes; Chromium AX is not spoken AT evidence.