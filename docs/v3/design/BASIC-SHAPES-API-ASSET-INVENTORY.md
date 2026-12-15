# Basic Shapes — API and Asset Inventory (#489)

## Public source types
| CLR type | Namespace | Source | Direct parameters |
| --- | --- | --- | --- |
| Circle | Bluent.UI.Diagrams.Components | Components/Circle.cs | Cx, Cy, R, StrokeWidth, Fill, Stroke |
| Line | Bluent.UI.Diagrams.Components | Components/Line.cs | X1, X2, Y1, Y2, StrokeWidth, Fill, Stroke |
| Rect | Bluent.UI.Diagrams.Components | Components/Rect.cs | X, Y, Width, Height, Rx, Ry, StrokeWidth, Fill, Stroke |

All wrappers inherit directly from Blazor ComponentBase, receive cascading DrawingCanvas and implement IDisposable. They do not inherit BluentComponentBase; Class, Style, Id, Tooltip and AdditionalAttributes are not direct/inherited parameters on these wrappers. The host's accessible name and attributes belong to DrawingCanvas.

Required metadata:
- Circle: EditorRequired double Cx/Cy/R; optional double? StrokeWidth and string? Fill/Stroke.
- Line: EditorRequired double X1/X2/Y1/Y2; optional double? StrokeWidth and string? Fill/Stroke.
- Rect: EditorRequired double Width/Height; optional double? X/Y/Rx/Ry/StrokeWidth and string? Fill/Stroke.

No additional public event, method, enum, nested type, JS import or per-shape service.

## Model and rendering assets
| Model | Source | SVG element | Geometry |
| --- | --- | --- | --- |
| CircleElement | Elements/Basic/CircleElement.cs | circle | cx, cy, r |
| LineElement | Elements/Basic/LineElement.cs | line | x1, y1, x2, y2 |
| RectElement | Elements/Basic/RectElement.cs | rect | x, y, width, height, rx, ry |

Shared abstractions: DrawingElementBase, IDrawingElement, IDrawingShape, Boundary, IHasUpdatablePoints and UpdatablePoint. DrawingElementBase has stroke-dash and selection-only properties not exposed as direct primitive parameters.

## Runtime ownership
DrawingCanvas registers and renders each model through ElementHost. ElementHost subscribes to model PropertyChanged, renders Element.Render(), and owns accessible name, focus and selection visuals. Each wrapper creates one model in OnInitialized, updates it from OnParametersSet and removes it on Dispose. #488 owns shared canvas/host tools, pointer transactions, focus, keyboard and selection. #489 adds no second event path.

## Relevant paths
- Wrappers: src/Bluent.UI.Diagrams/Components/Circle.cs, Line.cs, Rect.cs
- Models: src/Bluent.UI.Diagrams/Elements/Basic/CircleElement.cs, LineElement.cs, RectElement.cs
- Base/interfaces: src/Bluent.UI.Diagrams/Elements/Abstractions/DrawingElementBase.cs, IDrawingShape.cs, IDrawingElement.cs
- Shared renderer: src/Bluent.UI.Diagrams/Components/Internals/ElementHost.razor(.cs)
- Shared canvas: src/Bluent.UI.Diagrams/Components/DrawingCanvas.razor(.cs)
- Demo: src/Bluent.UI.Demo.Pages/Pages/Components/BasicShapes.razor, /components/basic-shapes
- Renderer tests: tests/RegexSampleGeneratorTest/DiagramRenderSemanticsTests.cs

No new JS/CSS/static asset is required. Shared Diagram package owns style/focus.