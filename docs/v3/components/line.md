# Line — Bluent v3 (#537)

> **Unreleased v3 component reference.** Existing 2.x consumers must continue using the released Diagram Shapes documentation and installed 2.x package.

Issue: [#537](https://github.com/vrassouli/Bluent/issues/537) · Parent family: [Basic Shapes (#489)](basic-shapes.md) · Shared runtime: [Diagram / DrawingCanvas (#488)](diagram.md) · Package: `Bluent.UI.Diagrams` · Namespace: `Bluent.UI.Diagrams.Components`.

- Source: `src/Bluent.UI.Diagrams/Components/Line.cs`
- Model: `src/Bluent.UI.Diagrams/Elements/Basic/LineElement.cs`
- Existing live showcase: [`/components/basic-shapes`](../../../src/Bluent.UI.Demo.Pages/Pages/Components/BasicShapes.razor)
- Focused tests: `tests/RegexSampleGeneratorTest/LineComponentContractTests.cs`
- Design/API: [Line design and API contract](../design/LINE-DESIGN-AND-API-CONTRACT.md)
- Inventory: [Line API and asset inventory](../design/LINE-API-ASSET-INVENTORY.md)
- Evidence: [Issue #537 evidence](../quality/evidence/issue-537/README.md)
- AI review: [Issue #537 delegated review](../quality/reviews/issue-537.md)
- Task Skill: [Bluent v3 Line Skill](../../../.agents/skills/bluent-v3-line/SKILL.md)

## Purpose and ownership

`Line` is a declarative Blazor adapter for one SVG line model. It renders no independent DOM wrapper: initialization registers a `LineElement` with the cascading `DrawingCanvas`, later parameter sets update that same model, and disposal removes it.

- `Line` owns its endpoint pairs and caller-supplied SVG presentation values.
- `DrawingCanvas` owns SVG surface, coordinate system, pan/scale, viewport, element collection, hit-test/selection dispatch, tools and keyboard dispatch.
- `ElementHost` owns each focusable named SVG group, accessible name, focus ring and selection presentation.
- The consumer owns geometry/domain validation, toolbar/property editor, responsive host sizing, theme choice and persistence/history UI.

Do not add a second canvas, a Line-local event dispatcher, independent DOM role/tab stop, theme resolver, or duplicate focus/selection logic.

## Direct public API

The source declares exactly seven direct `[Parameter]` properties. There are no additional Line events, callbacks, enums, service dependencies or public methods.

| Parameter | CLR type | Required/default | Contract |
| --- | --- | --- | --- |
| `X1` | `double` | `[EditorRequired]` | Diagram-space X coordinate of the first endpoint. |
| `Y1` | `double` | `[EditorRequired]` | Diagram-space Y coordinate of the first endpoint. |
| `X2` | `double` | `[EditorRequired]` | Diagram-space X coordinate of the second endpoint. |
| `Y2` | `double` | `[EditorRequired]` | Diagram-space Y coordinate of the second endpoint. |
| `StrokeWidth` | `double?` | `null` | Optional SVG `stroke-width`; null is omitted. |
| `Fill` | `string?` | `null` | Optional SVG `fill`; null is omitted. An SVG line has no filled interior. |
| `Stroke` | `string?` | `null` | Optional SVG `stroke`; null is omitted. |

`EditorRequired` is authoring metadata, not runtime validation. A cascading `DrawingCanvas` is required; without it the component throws `InvalidOperationException`. `Line` inherits `ComponentBase`, not the Bluent component base, so it does not expose that base's Id/Class/Tooltip API.

## Verified composition

```razor
@using Bluent.UI.Diagrams.Components

<DrawingCanvas Style="height: 320px;" aria-label="Line preview">
    <Line X1="24" Y1="32" X2="184" Y2="112"
          Stroke="#1267B4" StrokeWidth="3" />
</DrawingCanvas>
```

The sample uses only source-declared parameters. `Fill` is optional; callers generally use `Stroke` to make the segment visible. The current showcase exposes controls for all four coordinates, `Fill`, `Stroke` and `StrokeWidth`, updating the same rendered line as values change.

## Geometry and lifecycle

- Coordinates are diagram-space `double` values. Pan/scale and viewport sizing belong to `DrawingCanvas`; RTL does not reverse endpoint order or mirror X/Y geometry.
- `LineElement` retains endpoint order, applies model drag offsets, renders SVG `<line>` attributes and reports normalized axis-aligned bounds.
- Horizontal and vertical lines have a zero-height or zero-width boundary. A zero-length line is representable and produces a zero-area boundary.
- `OnInitialized` validates the cascading canvas and registers one model. `OnParametersSet` updates the registered model in place. `Dispose` removes it.
- There is no general finite/positive geometry validation policy. Consumers validate domain values when required; `EditorRequired` does not reject invalid numbers at runtime.

## Interaction and accessibility ownership

The SVG `<line>` is visual output inside `ElementHost`'s SVG `<g role="group" tabindex="0">`. The host group receives a localized accessible label with the element kind/bounds and owns focus/selection state. The line itself must not receive `tabindex`, an independent ARIA widget role, event handlers or keyboard behavior.

`DrawingCanvas` owns pointer and keyboard dispatch. Its shared bounded selection behavior is documented in [Diagram / DrawingCanvas](diagram.md); it is not a Line-specific graph navigation model. In forced-colors mode the shared host focus indicator uses system `Highlight`; the consumer-supplied stroke is not automatically rewritten. HtmlRenderer/DOM checks are not spoken screen-reader acceptance.

## Appearance, RTL and responsive behavior

- Light/Dark presentation uses caller-provided SVG `Fill`/`Stroke`; Line does not read the active theme or substitute tokens.
- RTL changes surrounding text and consumer layout, not geometry or endpoint order. Use logical CSS properties in surrounding controls.
- The consumer gives `DrawingCanvas` a useful bounded block size. Resizing the host changes the viewport, not model coordinates.
- Line is a static SVG primitive with no own transition or animation, so no Line-owned reduced-motion behavior is needed.

## Hit-testing

`DrawingCanvas.GetShapesAt` uses finite-segment distance for `LineElement`, not the model's axis-aligned bounding box. The pointer is projected onto the finite segment and clamped to its endpoints; a zero-length line behaves as a point. Non-finite coordinates are rejected.

The diagram-space tolerance is `(12 CSS px / canvasScale) + (max(0, StrokeWidth ?? 1) / 2)`. The 12px screen-space slop remains stable as the canvas zooms and half of the rendered stroke width is included. Selected elements retain query precedence. Circle and Rect retain their previous `Boundary.Contains(point)` hit tests. `SelectionPadding` still belongs to selection handles and is not used by pointer hit-testing.

Focused tests cover zoom levels 0.5×, 1× and 2×, horizontal/vertical/diagonal/reversed/zero-length segments, wider strokes, diagonal off-segment rejection and unchanged Circle hit testing. Live Edge and Chrome browser probes cover near/on/off-segment pointer selection at the default canvas scale in both WebAssembly and production-published InteractiveServer, together with focus, keyboard selection, dynamic updates, RTL and responsive layouts. Browser-driven zoom gestures are not part of the retained probes.
## Demo and validation boundary

The existing `/components/basic-shapes` showcase exposes every direct Line parameter and includes live updates, a dark-surface instance and an RTL host. #537 reuses that source of truth rather than adding a duplicate route. The new Line-specific tests are an independent verification layer; they do not replace production WebAssembly/InteractiveServer browser checks.

The editable Line design is in the owned Penpot file **Bluent v3 Design System**, page 131 (`ece5d74f-da10-808d-8009-1f368614d490`), with anatomy/API board `ece5d74f-da10-808d-8009-1f3801ab8580`, geometry/hit-testing board `ece5d74f-da10-808d-8009-1f37142a1a66`, and accessibility/RTL/themes/responsive board `ece5d74f-da10-808d-8009-1f3716ca3b0f`. All are `ENGINEERING DESIGN DRAFT`; no design approval is claimed. Browser, native OS Contrast Themes, spoken AT and final hosted PR CI evidence are tracked in [the issue evidence ledger](../quality/evidence/issue-537/README.md). PR #716 hosted CI completed with 54 success / 7 skipped / 0 failures; the 68/68 live browser matrix is separate local runtime evidence.

## Compatibility and release boundary

Issue #537 preserves the existing seven-parameter public API. Its migration impact is additive standalone reference/design/inventory, focused verification and evidence; no released 2.x API or asset changes. This v3 work was merged into bluent-v3 via PR #716 on 2026-12-20 (merge commit 7d3513949b32a49c2c78a435b53e671ffe265d87). Issue #537 is Closed and Project #5 is Done. This remains unreleased v3 integration work; do not publish packages, merge into Dev/main, tag or deploy.
