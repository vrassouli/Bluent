# Rect — Bluent 3.0.0 consumer reference

> Contract baseline: v3.0.0 (1886403f11e4c547d9b394b0d269e743c15f3dd5).
> API tables are generated from the compiled public-contract snapshot.

## Rect

- Package: Bluent.UI.Diagrams
- Namespace: Bluent.UI.Diagrams.Components
- CLR type: Bluent.UI.Diagrams.Components.Rect
- Family: Shapes
- Demo route: /components/shape-rectangles
- Consumer role: nested-shape
- Parent component: DrawingCanvas
- Composition: Rect is rendered inside DrawingCanvas or Diagram.

### Direct parameters

| Name | CLR type | Kind | EditorRequired | Default |
|---|---|---|---:|---|
| Fill | String | parameter | No | Not explicitly initialized in source |
| Height | Double | parameter | Yes | Required |
| Rx | System.Nullable`1<Double> | parameter | No | Not explicitly initialized in source |
| Ry | System.Nullable`1<Double> | parameter | No | Not explicitly initialized in source |
| Stroke | String | parameter | No | Not explicitly initialized in source |
| StrokeWidth | System.Nullable`1<Double> | parameter | No | Not explicitly initialized in source |
| Width | Double | parameter | Yes | Required |
| X | System.Nullable`1<Double> | parameter | No | Not explicitly initialized in source |
| Y | System.Nullable`1<Double> | parameter | No | Not explicitly initialized in source |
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

## Accessibility and visual behavior

There is no direct Fluent 2 diagram-rectangle primitive equivalent; Rect is a Bluent Diagrams extension. Shared ElementHost/DrawingCanvas own keyboard, focus and accessible naming. Localization includes English/fa-IR. RTL does not mirror diagram geometry. Fill/Stroke remain caller-owned in Light/Dark. Forced-colors focus uses system Highlight. Viewport reflow does not rewrite model coordinates. Rect adds no motion.
