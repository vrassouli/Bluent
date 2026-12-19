# Chart Title — design and API contract (Issue #533)

> Owned editable engineering design for unreleased Bluent v3 Title. This is an AI-authored proposal and AI-performed technical/design review, not an independent human designer signature or pixel-diff certification.

## Design source

- Owned file: Bluent v3 Design System (`b64f6665-c9ab-80b5-8008-c4ac99d9d000`)
- Page: `123 · Title · #533`
- Page ID: `0d68bf3d-d0b1-80ec-8009-1e70f5fd1448`
- Board: `#533 · Title anatomy, hierarchy & behavior`
- Board ID: `0d68bf3d-d0b1-80ec-8009-1e70f61ec9e1`
- Board dimensions: 1440 × 1640
- The editable board contains a Chart.js canvas specimen, Title/Subtitle hierarchy, unchanged public API, parameter lifecycle, Light/Dark typography, Persian RTL content, and canvas accessibility ownership.

The board was created in the connected owned Penpot file and exported for structural/render verification. The board is an engineering design proposal, not a human design sign-off or pixel certification.

## Source-backed public API contract

Preserve exactly ten direct component parameters:

| Parameter | Type | Default | Contract |
|---|---|---|---|
| `Display` | `bool` | `true` | Enables or hides the Chart.js title. |
| `Text` | `string` | required | Supplies the primary title text painted in the canvas. |
| `Family` | `string?` | `null` | Optional font family. |
| `Size` | `int?` | `null` | Optional font size. |
| `Weight` | `string?` | `null` | Optional font weight. |
| `Style` | `string?` | `null` | Optional font style. |
| `Bottom` | `int?` | `null` | Optional bottom padding. |
| `Left` | `int?` | `null` | Optional left padding. |
| `Right` | `int?` | `null` | Optional right padding. |
| `Top` | `int?` | `null` | Optional top padding. |

`Chart` is the required cascading parent. `Title` derives from `ComponentBase` and implements `IDisposable`. Preserve its configuration-only child role and current direct API exactly. `ChartTitlePlugin` is already a public CLR helper and remains unchanged in visibility and serialized property shape.

No new parameter, event, callback, enum, token, CSS selector, JS export, localization resource, service, package dependency or DOM element is introduced.

## Ownership and state matrix

`Title` owns only the title text, visibility, font and padding values passed to its existing Chart.js plugin, plus registration/update/disposal of that plugin. `Chart` owns:

- Canvas and Chart.js instance/options serialization/update.
- Canvas accessible name, keyboard/focus behavior, live region and data alternative.
- Per-canvas Fluent theme, direction, Forced Colors and Reduced Motion handling.
- Responsive sizing and resize lifecycle.

The title is the primary visual heading. If `Subtitle` is present, it remains supporting context below the title. Updating all ten parameters must mutate the same registered plugin rather than register a second copy.

## Visual and interaction decisions

- Use the existing primary Fluent foreground role for Title; keep Subtitle on the secondary foreground role.
- Preserve consumer-supplied Chart.js plugin options by applying them after theme-derived defaults.
- Reuse the existing `ChartFontConfig` and `ChartPaddingConfig`; do not add new font or spacing types.
- Do not add a focus stop, role, ARIA widget state, keyboard handler, callback, tooltip surface, DOM wrapper or Title-specific JavaScript lifecycle.
- Follow the parent canvas drawing direction for Persian RTL. Do not invent an independent direction/RTL parameter.
- Keep Light/Dark, Forced Colors, Reduced Motion and responsive behavior with the parent Chart; add no private token or CSS rule.
- Keep chart data/category order stable in RTL.

## Fluent 2 relationship

Title is a Chart.js configuration child, not a standalone Fluent 2 DOM heading. The Fluent relationship is expressed through the parent Chart's typography and color roles and the canvas/theme integration. The primary-title / secondary-subtitle hierarchy is deliberate. Do not retrofit the canvas-drawn title into a standalone heading pattern or promise DOM/pixel parity with a non-canvas Fluent control.

## Acceptance and parity evidence

Compare the owned Penpot board with `Title.cs`, `ChartTitlePlugin`, `ChartFontConfig`, `ChartPaddingConfig`, `ChartJs.ts` and the live Charts demo. Verify direct API/defaults, cascading-parent validation, in-place updates, safe/idempotent disposal, full demo binding, Persian RTL specimen, Dark/Light theme and the no-independent-DOM/focus boundary.

The Penpot page/board and PNG export are editable engineering evidence. They do not constitute human designer approval, pixel-diff certification, native OS Contrast Themes testing or spoken assistive-technology acceptance.
