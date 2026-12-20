# Line — design and API contract (#537)

> **Unreleased v3 · engineering design draft.** The dedicated editable Penpot boards exist and have been visually inspected; implementation parity is checked against the current component, demo and browser evidence below. The boards remain DRAFT pending any separate human design sign-off.

## Provenance

- Issue: https://github.com/vrassouli/Bluent/issues/537
- Parent family: #489 / `docs/v3/components/basic-shapes.md`
- Shared interaction owner: #488 / `docs/v3/components/diagram.md`
- Owned Penpot file: **Bluent v3 Design System**, `b64f6665-c9ab-80b5-8008-c4ac99d9d000`.
- Dedicated page: **131 · Line anatomy, hit-testing & accessibility · #537 · DRAFT**, `ece5d74f-da10-808d-8009-1f368614d490`.
- Editable boards (all `ENGINEERING DESIGN DRAFT`): anatomy/API `ece5d74f-da10-808d-8009-1f3801ab8580`; geometry/hit-testing `ece5d74f-da10-808d-8009-1f37142a1a66`; accessibility/RTL/themes/responsive `ece5d74f-da10-808d-8009-1f3716ca3b0f`.
- The #494 page 39 and #489 Page 102 designs remain family/workflow references only.

## Existing source-backed API — preserve exactly

Source: `src/Bluent.UI.Diagrams/Components/Line.cs`; model: `src/Bluent.UI.Diagrams/Elements/Basic/LineElement.cs`; package `Bluent.UI.Diagrams`; namespace `Bluent.UI.Diagrams.Components`.

| Member | Type | Required/default | Design implication |
| --- | --- | --- | --- |
| X1 / Y1 / X2 / Y2 | `double` each | `[EditorRequired]` | Diagram-space endpoint coordinates. |
| StrokeWidth | `double?` | `null` | Optional SVG stroke width; null follows SVG default width. |
| Fill | `string?` | `null` | Optional SVG fill attribute; a line has no filled interior. |
| Stroke | `string?` | `null` | Caller-controlled visible segment color. |

No direct event, callback, enum, JS module, CSS file, theme dependency, service, public method or additional parameter is evidenced by source. `EditorRequired` is authoring metadata, not runtime geometry validation.

## Ownership contract

- `Line`: creates one `LineElement` during initialization, syncs its seven parameters on subsequent parameter sets and removes the model on disposal.
- `DrawingCanvas`: coordinate space, pan/scale, viewport, hit-test query order, pointer/keyboard dispatch, tools and selection collection.
- `ElementHost`: named focusable SVG group, accessible name, selected-state visual and focus ring.
- Consumer: toolbar/property editor, domain validation, explicit Light/Dark colors, responsive parent layout, persistence and history controls.

The rendered `<line>` remains presentational within the host group. No nested focusable element, duplicate role, per-Line keyboard listener or per-Line ARIA parameter is justified.

## Fluent-aligned visual and behavior matrix

| Specimen | Design/implementation decision | Verification |
| --- | --- | --- |
| Horizontal / vertical | Preserve endpoint order and visible stroke despite zero-height/width AABB | Exact SVG coordinates; pointer hit on and near segment |
| Diagonal / reverse diagonal | Finite-segment distance, not the entire bounding box | On-segment points hit; off-segment points inside AABB do not |
| Zero length | Treat as a point segment with finite distance | Endpoint hit and deterministic rejection outside tolerance |
| Rest / hover | Caller stroke remains visual source; cursor is host-owned | Browser pointer movement; no extra DOM wrapper |
| Focus-visible / selected | Shared `ElementHost` group/focus ring/selection | Tab, focus ring, selection; no focusable inner `<line>` |
| Forced colors | Host focus uses system `Highlight`; stroke is not rewritten | Browser emulation and native Windows Contrast Themes separately |
| Light / Dark | Explicit consumer `Stroke`/`Fill`, no Line theme resolver | Existing showcase specimens |
| RTL | Surrounding layout changes; X/Y and endpoint order do not mirror | Persian RTL host and unchanged numeric coordinates |
| Responsive | Canvas host size changes viewport only | 390px and desktop; model coordinates unchanged |
| Reduced motion | No Line-owned animation/transition | No added motion; canvas gesture behavior stays shared |

## Implemented Line hit-testing contract

`DrawingCanvas.GetShapesAt` now special-cases `LineElement` and computes the nearest point on the finite segment. It clamps projection to the segment endpoints, handles a zero-length segment as a point, rejects non-finite geometry and compares squared Euclidean distance. This removes false positives inside a diagonal axis-aligned box and gives horizontal/vertical lines a non-degenerate pointer target.

The diagram-space tolerance is:

`(12 CSS px / canvasScale) + (max(0, StrokeWidth ?? 1) / 2)`

This keeps the additional 12 CSS-pixel pointer slop stable across zoom and includes half the rendered SVG stroke width. Selected-element-first ordering is preserved. Circle and Rect continue using their original `Boundary.Contains(point)` behavior; `SelectionPadding` remains selection-handle geometry and is not repurposed for pointer hit-testing.

Focused tests cover scales 0.5×/1×/2×, horizontal/vertical/diagonal/reversed/zero-length geometry, StrokeWidth expansion, off-segment rejection inside a diagonal AABB, unchanged Circle hit testing and overflowing arithmetic rejection. Real-browser pointer, keyboard, dynamic-parameter, RTL and responsive checks pass 17/17 on each Edge/Chrome × WebAssembly/production-published InteractiveServer run. Browser-driven zoom gestures are not part of the retained probes; scale invariance is covered by focused tests.

## Layout and accessibility anatomy

The design places the SVG line inside one focusable `ElementHost` group. The group owns the localized accessible name and focus/selection affordances. The visual `<line>` itself has no `tabindex`, `role`, ARIA widget state or keyboard listener. Browser forced-colors emulation is distinct from native OS contrast testing; DOM assertions are not spoken screen-reader evidence.

## Delegated review

See the [AI-performed Issue #537 review](../quality/reviews/issue-537.md) for the exact reviewed implementation commit, findings, dispositions, browser matrix and residual limitations.

## Compatibility and release boundary

The seven direct parameters and SVG contract remain unchanged. No new CLR member, token, CSS, JS, resource or package dependency is introduced. Migration is additive v3 reference/design/inventory/verification/evidence plus the narrowly scoped Line hit-test correction. Existing 2.x, `Dev`, `main`, stable NuGet, tags, deployments and releases remain untouched.
