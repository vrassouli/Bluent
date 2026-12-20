# Rect — API and asset inventory (#538)

Public type: Bluent.UI.Diagrams.Components.Rect; package Bluent.UI.Diagrams; source src/Bluent.UI.Diagrams/Components/Rect.cs; model src/Bluent.UI.Diagrams/Elements/Basic/RectElement.cs; base ComponentBase; IDisposable; cascading DrawingCanvas required.

| Name | Type | Attribute | Default |
| --- | --- | --- | --- |
| X | double? | Parameter | null |
| Y | double? | Parameter | null |
| Width | double | Parameter, EditorRequired | required |
| Height | double | Parameter, EditorRequired | required |
| Rx | double? | Parameter | null |
| Ry | double? | Parameter | null |
| StrokeWidth | double? | Parameter | null |
| Fill | string? | Parameter | null |
| Stroke | string? | Parameter | null |

No extra direct parameter, callback, public method, enum, JS interop, injected service, CSS, resource or package asset is added. RectElement is the IDrawingShape; omitted X/Y map to zero for model bounds. It emits one SVG rect and implements IHasUpdatablePoints for its four corners. Boundary.Contains is inclusive and has no Rect-specific stroke hit slop.

Lifecycle: OnInitialized validates the cascade and registers one RectElement; OnParametersSet updates that same model; Dispose removes it. ElementSelection owns handles and pointer gesture; PointUpdateCommand commits resize.

Shared ownership: DrawingCanvas (surface, transforms, collection, hit test, selection, pointer/key dispatch and commands); ElementHost (SVG group, accessible name, focus and selection visuals); ElementSelection (bounds, handles, pointer gesture); PointUpdater (corner affordance); PointUpdateCommand (commit/undo); BasicShapes.razor (existing nine-parameter demo); RectResizeInteractionTests (geometry and first-move regression); DiagramRenderSemanticsTests (existing API, SVG, dynamic update and nullable origin).

Explicit non-assets: no Rect-local ARIA/focus/keyboard, theme API, token, CSS, JS, localization, toolbar, inspector, persistence or runtime geometry validator. Existing 2.x docs remain unchanged.