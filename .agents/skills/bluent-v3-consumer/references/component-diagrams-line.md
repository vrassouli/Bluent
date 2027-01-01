# Line — Bluent 3.0.0 consumer reference

> Contract baseline: v3.0.0 (1886403f11e4c547d9b394b0d269e743c15f3dd5).
> API tables are generated from the compiled public-contract snapshot.

## Line

- Package: Bluent.UI.Diagrams
- Namespace: Bluent.UI.Diagrams.Components
- CLR type: Bluent.UI.Diagrams.Components.Line
- Family: Shapes
- Demo route: /components/shape-lines
- Consumer role: nested-shape
- Parent component: DrawingCanvas
- Composition: Line is rendered inside DrawingCanvas or Diagram.

### Direct parameters

| Name | CLR type | Kind | EditorRequired | Default |
|---|---|---|---:|---|
| Fill | String | parameter | No | Not explicitly initialized in source |
| Stroke | String | parameter | No | Not explicitly initialized in source |
| StrokeWidth | System.Nullable`1<Double> | parameter | No | Not explicitly initialized in source |
| X1 | Double | parameter | Yes | Required |
| X2 | Double | parameter | Yes | Required |
| Y1 | Double | parameter | Yes | Required |
| Y2 | Double | parameter | Yes | Required |
### Inherited Bluent and framework parameters

None recorded in the compiled contract.
### Cascading parameters (not consumer-settable)

| Name | CLR type | Kind | EditorRequired | Default |
|---|---|---|---:|---|
| Canvas | Bluent.UI.Diagrams.Components.DrawingCanvas | cascading-parameter | No | Not explicitly initialized in source |
### Declared public CLR methods

These are public CLR declarations, not automatically supported consumer operations. Call only methods documented as consumer-callable.

- Dispose():Void | generic=0

### Referenced public types

Use only the exact enum members listed in the Enum members section and the enum catalog; do not infer missing members.

- Bluent.UI.Diagrams.Components.DrawingCanvas

### Defaults and content slots

Defaults shown in the API tables are source declaration initializers. When no initializer is shown, the default is not inferred. RenderFragment parameters are Razor content slots; cascading parameters are supplied by the owning parent and are not consumer-settable.

# Curated consumer guidance

## Purpose and ownership

`Line` is a declarative Blazor adapter for one SVG line model. It renders no independent DOM wrapper: initialization registers a `LineElement` with the cascading `DrawingCanvas`, later parameter sets update that same model, and disposal removes it.

- `Line` owns its endpoint pairs and caller-supplied SVG presentation values.
- `ElementHost` owns each focusable named SVG group, accessible name, focus ring and selection presentation.
- The consumer owns geometry/domain validation, toolbar/property editor, responsive host sizing, theme choice and persistence/history UI.

Do not add a second canvas, a Line-local event dispatcher, independent DOM role/tab stop, theme resolver, or duplicate focus/selection logic.
## Verified composition

```razor
@using Bluent.UI.Diagrams.Components

<DrawingCanvas Style="height: 320px;" aria-label="Line preview">
    <Line X1="24" Y1="32" X2="184" Y2="112"
</DrawingCanvas>
```

The sample uses only source-declared parameters. `Fill` is optional; callers generally use `Stroke` to make the segment visible. The current showcase exposes controls for all four coordinates, `Fill`, `Stroke` and `StrokeWidth`, updating the same rendered line as values change.
## Geometry and lifecycle

- Coordinates are diagram-space `double` values. Pan/scale and viewport sizing belong to `DrawingCanvas`; RTL does not reverse endpoint order or mirror X/Y geometry.
- `LineElement` retains endpoint order, applies model drag offsets, renders SVG `<line>` attributes and reports normalized axis-aligned bounds.
- Horizontal and vertical lines have a zero-height or zero-width boundary. A zero-length line is representable and produces a zero-area boundary.
## Interaction and accessibility ownership

The SVG `<line>` is visual output inside `ElementHost`'s SVG `<g role="group" tabindex="0">`. The host group receives a localized accessible label with the element kind/bounds and owns focus/selection state. The line itself must not receive `tabindex`, an independent ARIA widget role, event handlers or keyboard behavior.

`DrawingCanvas` owns pointer and keyboard dispatch. Its shared bounded selection behavior is documented in Diagram / DrawingCanvas; it is not a Line-specific graph navigation model. In forced-colors mode the shared host focus indicator uses system `Highlight`; the consumer-supplied stroke is not automatically rewritten. HtmlRenderer/DOM checks are not spoken screen-reader acceptance.
## Appearance, RTL and responsive behavior

- Light/Dark presentation uses caller-provided SVG `Fill`/`Stroke`; Line does not read the active theme or substitute tokens.
- RTL changes surrounding text and consumer layout, not geometry or endpoint order. Use logical CSS properties in surrounding controls.
- The consumer gives `DrawingCanvas` a useful bounded block size. Resizing the host changes the viewport, not model coordinates.
- Line is a static SVG primitive with no own transition or animation, so no Line-owned reduced-motion behavior is needed.
