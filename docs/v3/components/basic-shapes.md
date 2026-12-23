# Basic Shapes / Circle · Line · Rect

> Bluent v3 task reference · unreleased. Existing 2.x consumers continue using the 2.x Diagram Shapes reference.

Issue: [#489](https://github.com/vrassouli/Bluent/issues/489) · Package: Bluent.UI.Diagrams · Namespace: Bluent.UI.Diagrams.Components · Demo: /components/basic-shapes · Parent infrastructure: [Diagram / DrawingCanvas #488](diagram.md).

Implementation status: PR [#671](https://github.com/vrassouli/Bluent/pull/671) merged into luent-v3 on 2026-12-15; Issue #489 is closed and Project #5 Status is Done. This is unreleased v3 integration; released 2.x consumers must continue using the 2.x reference.

Design: [Owned Bluent v3 Design System · Penpot Page 102](https://design.penpot.app/#/view/b64f6665-c9ab-80b5-8008-c4ac99d9d000?page-id=98b14eb3-7de9-80c9-8009-19c7e0e0de71). Editable boards: anatomy/API 98b14eb3-7de9-80c9-8009-19c7e1087a4d; geometry/states 98b14eb3-7de9-80c9-8009-19c7e3c09b8f; responsive/RTL/themes/accessibility 98b14eb3-7de9-80c9-8009-19c7e743491f. All are ENGINEERING DESIGN DRAFT, not human design approval or pixel-diff certification.

## Composition and ownership

These are declarative adapters over SVG drawing models. Each requires cascading DrawingCanvas, creates one model during initialization, syncs later parameters in OnParametersSet, and removes its model on disposal. Without DrawingCanvas they throw InvalidOperationException.

- DrawingCanvas owns SVG host, diagram coordinate space, viewport transforms, element collection, drawing tools, pointer/keyboard dispatch, selection and command lifecycle.
- Circle, Line and Rect own one corresponding model and sync their direct parameters into it.
- ElementHost owns each focusable named SVG group, accessible label, focus ring and shared selection presentation.
- The consuming application owns toolbar, property editor, persistence, undo/redo controls and domain validation.

Do not duplicate #488 lifecycle/keyboard behavior or add a second drawing engine.

## Direct public API

| Component | Required parameters | Optional parameters | SVG |
| --- | --- | --- | --- |
| Circle | Cx, Cy, R : double | StrokeWidth : double?, Fill/Stroke : string? | circle cx cy r |
| Line | X1, Y1, X2, Y2 : double | StrokeWidth : double?, Fill/Stroke : string? | line x1 y1 x2 y2 |
| Rect | Width, Height : double | X, Y, Rx, Ry, StrokeWidth : double?, Fill/Stroke : string? | rect x y width height rx ry |

EditorRequired is authoring metadata, not runtime validation. No extra direct parameters, events, JS imports or per-shape services are added. The shared base model has additional selection/dash properties, but these are not parameters on the primitive wrappers.

## Geometry and dynamic behavior

All geometry values are diagram-space doubles; pan/scale belongs to DrawingCanvas. Later Blazor parameter changes update the existing model rather than replacing it. The initialization-only update defect discovered in #411 was fixed by shared #488 and must not be reimplemented here.

Rect X/Y are nullable; model bounds use zero when absent and the wrapper forwards nullable values to SVG. Rx/Ry are independent optional SVG radii. A zero-length Line is representable and has zero-area bounds. Rect dimensions and shape coordinates are forwarded as supplied; there is no general finite/positive validation policy. Validate domain values in the consuming application instead of relying on browser-specific behavior for negative, Infinity or NaN values.

Fill, Stroke and StrokeWidth are caller-controlled SVG values. No automatic theme/token substitution occurs. Null values allow browser SVG defaults.

## Accessibility and styling

ElementHost renders each model as a named, focusable SVG role=group with a localized accessible label and capability-based aria-keyshortcuts. DrawingCanvas supplies the named drawing surface and keyboard instructions. Shared host CSS owns the focus ring and uses system Highlight under forced colors. These are #488 behaviors, not per-primitive keyboard handlers.

When selection is enabled and no consumer drawing tool is active, shared bounded behavior includes Tab discovery, Enter selection, Escape clear, arrow-key nudge and conditional Delete. This is not a full non-visual graph editor. Browser AX inspection is not spoken screen-reader evidence.

RTL changes surrounding application chrome only; geometry and endpoint order do not mirror. The host should receive a bounded block size; resizing the host changes viewport geometry, not model coordinates. Light/Dark shape colors are supplied by the consumer; the primitives do not resolve tokens or read CurrentTheme.

## Demo and evidence

The live /components/basic-shapes page demonstrates every direct parameter, same-instance parameter refresh, and explicit Dark/RTL host compositions. Focused tests cover public parameter metadata, SVG output, post-initialization changes and nullable Rect origin. Shared focus/keyboard/forced-colors acceptance remains under #488.

See the [design/API contract](../design/BASIC-SHAPES-DESIGN-AND-API-CONTRACT.md), [API inventory](../design/BASIC-SHAPES-API-ASSET-INVENTORY.md), [M80 migration](../design/MIGRATION-IMPACT-LEDGER.md), [evidence](../quality/evidence/issue-489/README.md) and [task Skill](../../../.agents/skills/bluent-v3-basic-shapes/SKILL.md).

## Independent Rect contract (#538)

Issue [#538](https://github.com/vrassouli/Bluent/issues/538) adds a dedicated [Rect reference](rect.md), [design/API contract](../design/RECT-DESIGN-AND-API-CONTRACT.md) and [API/asset inventory](../design/RECT-API-ASSET-INVENTORY.md). The existing nine-parameter API and shared ownership remain unchanged. The independent record covers four-corner resize, boundary hit testing and pointer-down origin regression.
