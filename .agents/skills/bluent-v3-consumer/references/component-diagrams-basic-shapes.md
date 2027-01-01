# Basic Shapes — Bluent 3.0.0 consumer reference

> Contract baseline: v3.0.0 (1886403f11e4c547d9b394b0d269e743c15f3dd5).
> API tables are generated from the compiled public-contract snapshot.

## Circle

- Package: Bluent.UI.Diagrams
- Namespace: Bluent.UI.Diagrams.Components
- CLR type: Bluent.UI.Diagrams.Components.Circle
- Family: Shapes
- Demo route: /components/circles
- Consumer role: nested-shape
- Parent component: DrawingCanvas
- Composition: Circle is rendered inside DrawingCanvas or Diagram.

### Direct parameters

| Name | CLR type | Kind | EditorRequired | Default |
|---|---|---|---:|---|
| Cx | Double | parameter | Yes | Required |
| Cy | Double | parameter | Yes | Required |
| Fill | String | parameter | No | Not explicitly initialized in source |
| R | Double | parameter | Yes | Required |
| Stroke | String | parameter | No | Not explicitly initialized in source |
| StrokeWidth | System.Nullable`1<Double> | parameter | No | Not explicitly initialized in source |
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

## Composition and ownership

- DrawingCanvas owns SVG host, diagram coordinate space, viewport transforms, element collection, drawing tools, pointer/keyboard dispatch, selection and command lifecycle.
- Circle, Line and Rect own one corresponding model and sync their direct parameters into it.
- ElementHost owns each focusable named SVG group, accessible label, focus ring and shared selection presentation.
- The consuming application owns toolbar, property editor, persistence, undo/redo controls and domain validation.
## Geometry and dynamic behavior

Rect X/Y are nullable; model bounds use zero when absent and the wrapper forwards nullable values to SVG. Rx/Ry are independent optional SVG radii. A zero-length Line is representable and has zero-area bounds. Rect dimensions and shape coordinates are forwarded as supplied; there is no general finite/positive validation policy. Validate domain values in the consuming application instead of relying on browser-specific behavior for negative, Infinity or NaN values.

Fill, Stroke and StrokeWidth are caller-controlled SVG values. No automatic theme/token substitution occurs. Null values allow browser SVG defaults.
## Accessibility and styling

RTL changes surrounding application chrome only; geometry and endpoint order do not mirror. The host should receive a bounded block size; resizing the host changes viewport geometry, not model coordinates. Light/Dark shape colors are supplied by the consumer; the primitives do not resolve tokens or read CurrentTheme.
