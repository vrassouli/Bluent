# Chart Tooltip — design and API contract (Issue #534)

> Owned editable engineering design proposal for unreleased Bluent v3. This is AI-authored and AI-reviewed under task delegation; it is not an independent human designer signature, pixel-diff certification, native OS contrast result or spoken assistive-technology acceptance.

## Design source

- Owned file: Bluent v3 Design System (`b64f6665-c9ab-80b5-8008-c4ac99d9d000`)
- Page: 125 · Chart Tooltip · #534 (`0d68bf3d-d0b1-80ec-8009-1e887a9792cf`)
- Board: #534 · Chart.js tooltip anatomy, behavior & accessibility (`0d68bf3d-d0b1-80ec-8009-1e887ab6a645`)
- Board size: 1440 × 1740; editable text and vector shapes
- View: https://design.penpot.app/#/view/b64f6665-c9ab-80b5-8008-c4ac99d9d000?page-id=0d68bf3d-d0b1-80ec-8009-1e887a9792cf

The board documents native Chart.js canvas drawing, the one-property public API, parent/child ownership, enabled/disabled behavior, Light/Dark/Persian RTL specimens and accessibility boundaries. It intentionally does not depict a separate DOM tooltip or an independently focusable widget.

## Source-backed public API

Preserve exactly one direct Parameter on `Bluent.UI.Charts.Components.Tooltip`:

| Parameter | Type | Default | Contract |
| --- | --- | --- | --- |
| Enabled | bool | true | Enables or disables the Chart.js canvas tooltip plugin. |

`Chart` remains the required cascading parent. Tooltip derives directly from `ComponentBase`, implements `IDisposable`, and renders no independent markup. It does not inherit `BluentUiComponentBase` or the general `Bluent.UI.Tooltip` overlay API. Preserve the existing public `ChartTooltipPlugin` helper and its serialized JSON property shape; only its internal-to-the-assembly mutation path is used by the Razor child.

No new public CLR parameter, enum, callback, event, CSS token, JavaScript export, localization resource, service, package dependency or static asset is introduced.

## Ownership and lifecycle

Tooltip owns only the `Enabled` value and registration/update/disposal of the existing Chart.js plugin (key `tooltip`). Chart owns:

- Canvas and Chart.js instance, serialization, update and disposal.
- Accessible name, keyboard focus/navigation and polite live-region announcements.
- Consumer data alternative (semantic table or equivalent text).
- Per-canvas Fluent defaults, consumer override precedence, Light/Dark and Forced Colors.
- Canvas text direction, responsive sizing, resize and Reduced Motion behavior.

The child validates its cascading Chart, registers one plugin during initialization, mutates that same plugin on parameter changes and removes it idempotently on disposal. One Tooltip child per Chart is supported because plugin configuration is keyed by `tooltip`.

This deliberately resolves the dynamic Tooltip configuration concern noted by issue #411: `Enabled` changes must be visible in the parent's next Chart.js update, with no stale plugin, duplicate registration or unnecessary remove/add cycle.

## Visual and interaction decisions

- Tooltip content is painted by Chart.js within the canvas, not a Blazor DOM surface.
- The default visual treatment comes from the parent canvas's existing Fluent theme roles; no Tooltip-only theme token is created.
- Tooltip text follows the computed parent canvas direction. RTL does not reorder category/data series; explicit consumer Chart.js options remain authoritative.
- Enabled and disabled states change only tooltip painting. Parent keyboard focus, active-point selection and live region continue operating when Tooltip is disabled.
- No independent role, tabindex, DOM wrapper, hover listener, keyboard handler, focus management or ARIA widget state belongs to this child.
- The painted tooltip is not claimed to be independently exposed as `role=tooltip`; consumers still supply a meaningful chart name/description and equivalent semantic data.

## Fluent relationship

This is a Chart.js configuration child, not a standalone Fluent 2 DOM tooltip component. Its visual relationship to Fluent 2 is expressed through Chart's per-canvas theme adapter and existing text/surface roles. Do not retrofit a DOM tooltip, invent independent positioning/placement properties, or claim pixel parity with a separate overlay component.

## Acceptance and parity evidence

Compare the editable board against `Tooltip.cs`, `ChartTooltipPlugin.cs`, the parent `Chart` lifecycle and the Fluent theme adapter in `ChartJs.ts`. Verify the one direct parameter/default, unchanged public API, plugin key/JSON shape, live updates, idempotent cleanup, keyboard/live-region ownership, RTL, Light/Dark, responsive host, Forced Colors and Reduced Motion. Renderer tests prove component/API/lifecycle behavior. The Edge WebAssembly gallery runtime probe verifies the live composition Chart configuration moves `enabled=true→false→true` on the same adapter and Chart.js instance. The gallery also probes keyboard/live-region behavior, Light/Dark, RTL and narrow layout; it is not production InteractiveServer, native OS contrast or spoken assistive-technology acceptance.

The Penpot page/board is an AI-authored engineering design proposal, not independent human approval or pixel-diff certification. Browser emulation is not native OS testing; DOM/AX inspection is not spoken AT acceptance.
