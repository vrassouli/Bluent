# Chart Subtitle — design and API contract (Issue #532)

> Owned editable engineering design for unreleased Bluent v3 Subtitle. This is an AI-authored engineering proposal with delegated AI technical/design review; it is not an independent human designer signature or pixel-diff certification.

## Design source

- Owned file: Bluent v3 Design System
- Page: 122 · Subtitle · #532
- Page ID: 0d7c2902-eb0f-8016-8009-1dc12fa71d0f
- Board: #532 · Subtitle anatomy, typography & responsive states
- Board ID: 0d7c2902-eb0f-8016-8009-1dc12fbf2029
- Board dimensions: 1440 × 1120
- Board contains editable anatomy/placement, public API, typography, dark-theme, Persian RTL/reflow and accessibility-ownership sections.

The board was created in the connected owned Penpot file and exported for structural/render verification. It describes a canvas-drawn Chart.js subtitle, not a standalone Blazor text widget.

## Source-backed public API contract

Preserve exactly ten direct component parameters:

| Parameter | Type | Default | Contract |
| --- | --- | --- | --- |
| Display | bool | true | Enables or hides the Chart.js subtitle. |
| Text | string | required | Supplies the painted subtitle text. |
| Family | string? | null | Optional font family. |
| Size | int? | null | Optional font size. |
| Weight | string? | null | Optional font weight. |
| Style | string? | null | Optional font style. |
| Bottom | int? | null | Optional bottom padding. |
| Left | int? | null | Optional left padding. |
| Right | int? | null | Optional right padding. |
| Top | int? | null | Optional top padding. |

Chart is a required cascading parent. Subtitle derives from ComponentBase and implements IDisposable. Preserve its configuration-only child role and direct API exactly. ChartSubtitlePlugin is an internal implementation detail.

No new public API, enum, token, CSS selector, JavaScript export, localization resource, service or package dependency is introduced.

## Ownership and state matrix

Subtitle owns only the text, visibility, font and padding values passed to its internal Chart.js plugin, plus registration/update/disposal of that plugin. Chart owns:

- Canvas and Chart.js instance/serialization/update.
- Canvas accessible name, keyboard/focus behavior, live region and data alternative.
- Per-canvas Fluent theme, direction, Forced Colors and Reduced Motion handling.
- Responsive sizing and resize lifecycle.

The subtitle is secondary supporting content below the title. It does not become a DOM heading or create an additional focus stop. Display on/off, text replacement, typography and padding changes update the same registered plugin.

## Visual and interaction decisions

- Keep the subtitle visually secondary to the chart title. Use the existing Fluent secondary foreground role for the default subtitle color; keep the title on the primary foreground role.
- Preserve explicit Chart.js subtitle color overrides by applying consumer plugin options after the theme-derived defaults.
- Use the existing ChartFontConfig and ChartPaddingConfig mappings; do not add new font/padding properties.
- Use the existing parent canvas direction. The pinned Chart.js TitleOptions contract used by its subtitle plugin does not expose independent rtl or textDirection options.
- Do not add a focus stop, role, ARIA widget state, keyboard handler, callback, tooltip surface, DOM wrapper or Subtitle-specific JavaScript lifecycle.
- Keep chart data/category order stable in Persian RTL.
- Keep Light/Dark, Forced Colors, Reduced Motion and responsive behavior with the parent Chart; add no private token or CSS rule.

## Fluent 2 relationship

Subtitle is a Chart.js configuration child, not a standalone Fluent 2 DOM component. The Fluent relationship is expressed through the parent Chart's typography roles and canvas/theme integration. Do not retrofit the canvas subtitle into a standalone Fluent heading pattern or promise pixel parity with a non-canvas DOM component.

## Acceptance and parity evidence

Check the Penpot board against Subtitle.cs, ChartSubtitlePlugin, ChartFontConfig, ChartPaddingConfig and the Fluent theme integration in ChartJs.ts. Verify direct API/defaults, Chart parent validation, live parameter update, safe disposal, demo coverage, Persian RTL content, Dark/Light theme, responsive layout and the no-independent-DOM/focus boundary.

The page and board are an editable engineering design proposal. AI review and PNG export do not constitute human designer approval, pixel-diff certification, native OS Contrast Themes testing or spoken assistive-technology acceptance.