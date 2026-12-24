# Rect

> Bluent v3 component integrated via [PR #719](https://github.com/vrassouli/Bluent/pull/719) · unreleased. Existing 2.x consumers must continue using the released [Diagram Shapes reference](../../components/diagram-shapes.md).

Issue [#538](https://github.com/vrassouli/Bluent/issues/538) · Package Bluent.UI.Diagrams · Namespace Bluent.UI.Diagrams.Components · Parent [DrawingCanvas #488](diagram.md) · Demo /components/basic-shapes.

## Exact API

Preserve exactly nine direct parameters: X/Y double? default null; Width/Height double with EditorRequired; Rx/Ry/StrokeWidth double? default null; Fill/Stroke string? default null. No extra direct parameter, callback, event, role, tabindex, ARIA state, token, theme resolver, CSS, JS or dependency. EditorRequired is authoring metadata, not runtime validation. Rect requires cascading DrawingCanvas, creates one RectElement on initialization, updates it in place on OnParametersSet and removes it on disposal.

## Ownership

DrawingCanvas owns SVG surface, coordinate transforms, collection, hit testing, selection, pointer/keyboard dispatch, tools and command execution. ElementHost owns the named focusable SVG group, accessible name, focus ring and selection presentation. ElementSelection owns selection boundaries, corner handles and pointer gesture lifecycle. The consumer owns toolbar, property editor, persistence and domain validation. Rect remains a declarative SVG model adapter and must not duplicate these responsibilities.

## Geometry and resize

RectElement exposes TopLeft, TopRight, BottomLeft and BottomRight points. Corner resize preserves the opposite corner. Width and Height are guarded independently. Rect uses inclusive Boundary.Contains hit testing and must not adopt Line's stroke-distance tolerance. The #538 fix captures Canvas.ScreenToDiagram(e.ToClientPoint()) on pointer-down in the shared ElementSelection.HandlePointUpdaterSelect; subsequent moves calculate a cumulative delta from that origin. Pointer-up commits PointUpdateCommand; cancel/leave rolls back. This corrects first-move loss for every IHasUpdatablePoints model, not only Rect.

## Accessibility and visual behavior

There is no direct Fluent 2 diagram-rectangle primitive equivalent; Rect is a Bluent Diagrams extension. Shared ElementHost/DrawingCanvas own keyboard, focus and accessible naming. Localization includes English/fa-IR. RTL does not mirror diagram geometry. Fill/Stroke remain caller-owned in Light/Dark. Forced-colors focus uses system Highlight. Viewport reflow does not rewrite model coordinates. Rect adds no motion.

## Demo and evidence

Reuse /components/basic-shapes, which already demonstrates all nine parameters, live updates, selection, Dark and RTL specimens. Focused test RectResizeInteractionTests covers all four corners, opposite-anchor preservation, dimension guards, boundary hit testing and initial pointer origin. See [design contract](../design/RECT-DESIGN-AND-API-CONTRACT.md), [API inventory](../design/RECT-API-ASSET-INVENTORY.md), [M118 migration](../design/MIGRATION-IMPACT-LEDGER.md), [evidence](../quality/evidence/issue-538/README.md), [review](../quality/reviews/issue-538.md) and [task Skill](../../../.agents/skills/bluent-v3-rect/SKILL.md).

This work is unreleased and isolated to v3/issue-538-rect. It is not guidance for released 2.x consumers.