# Diagram / DrawingCanvas - public API and asset inventory (#488)

> Source-audited inventory for the unreleased v3/issue-488-diagram task branch. The current 2.x package and its documentation remain authoritative for released users.

## Package and component identity

| Item | Source-backed value |
| --- | --- |
| Package ID | Bluent.UI.Diagrams |
| Project | src/Bluent.UI.Diagrams/Bluent.UI.Diagrams.csproj |
| Component namespace | Bluent.UI.Diagrams.Components |
| Model namespace roots | Bluent.UI.Diagrams.Elements, .Elements.Abstractions, .Elements.Basic, .Elements.Diagram |
| Tool namespace roots | Bluent.UI.Diagrams.Tools, .Tools.Drawings, .Tools.Drawings.Basic, .Tools.Drawings.Diagram, .Tools.Utilities |
| Command namespace roots | Bluent.UI.Diagrams.Commands.Basic, .Commands.Diagram |
| Demo routes | /components/diagrams, /components/drawing-canvases |

## Component parameters and slots

### DrawingCanvas

| Name | Type | Default |
| --- | --- | --- |
| CommandManager | CommandManager? | null |
| ChildContent | RenderFragment? | null |
| Defs | RenderFragment? | null |
| Tool | ITool? | null |
| Selection | SelectionMode | SelectionMode.None |
| OnToolOperationCompleted | EventCallback | default |
| AllowDrag | bool | false |
| AllowPan | bool | false |
| AllowScale | bool | false |
| AllowDelete | bool | false |
| AllowOptions | bool | false |
| SnapSize | int | 0 |
| SelectionPadding | double | 0 |
| OnSelectionChanged | EventCallback<IEnumerable<IDrawingShape>> | default |

Inherited component members are provided by BluentComponentBase; this task does not add a separate Id, Class, Style or AdditionalAttributes declaration to DrawingCanvas.

### Diagram

| Name | Type | Default |
| --- | --- | --- |
| ConnectorMarkerEnd | RenderFragment? | null (built-in SVG arrow marker is used) |

Diagram inherits every DrawingCanvas parameter. A non-null Tool must implement IDiagramTool.

### Primitives

| Type | Parameters | Notes |
| --- | --- | --- |
| Circle | Cx, Cy, R required doubles; StrokeWidth double?; Fill, Stroke string? | Component owns CircleElement lifecycle. |
| Line | X1, X2, Y1, Y2 required doubles; StrokeWidth double?; Fill, Stroke string? | Component owns LineElement lifecycle. |
| Rect | Width, Height required doubles; X, Y, Rx, Ry, StrokeWidth double?; Fill, Stroke string? | Component owns RectElement lifecycle. |

## DrawingCanvas public members

### Properties

- Elements : IEnumerable<IDrawingShape>
- SelectedElements : IEnumerable<IDrawingShape>
- Scale : double

### Events

- Pointer events: PointerCancel, PointerDown, PointerEnter, PointerLeave, PointerMove, PointerOut, PointerOver, PointerUp (EventHandler<PointerEventArgs>)
- Wheel: MouseWheel (EventHandler<WheelEventArgs>)
- Keyboard: KeyDown, KeyUp (EventHandler<KeyboardEventArgs>)

### Methods

- ExecuteCommand(ICommand)
- SelectElement(IDrawingShape, bool addToSelections)
- DeselectElement(IDrawingShape)
- ClearSelection()
- ResetScale(), ResetPan()
- FitToViewportAsync(double padding = 32) : Task<bool>; measures the live SVG viewport, fits model bounds into screen-space padding, and enables responsive auto-fit until a user pan/zoom.
- DrawingCanvas implements IDisposable explicitly and IAsyncDisposable for safe release of the internal responsive-viewport observer and JS module; there is no new public Dispose method or public JS API.
- ScreenToDiagram(ScreenPoint), ScreenToDiagram(ScreenPoint, int? snapSize)
- DiagramToScreen(DiagramPoint)

DrawingCanvas implements IDisposable explicitly and IAsyncDisposable. Blazor prefers async component disposal and awaits the interop cleanup; both paths share an idempotent core. There is no public callable DrawingCanvas.Dispose() member or public JS API in the consumer contract. The additive FitToViewport CLR delta and the inventory schema's implemented-interface limitation are reviewed in DIAGRAM-API-MIGRATION-REVIEW-503.md.

### CursorLocation and helper contracts

- `CursorLocation` is a public component in `Bluent.UI.Diagrams.Components`. It declares no direct `[Parameter]`; it requires the cascading `DrawingCanvas` host. It subscribes to `PointerMove` and `PointerOut`, renders the current pointer coordinate in diagram space, and detaches both subscriptions from `IDisposable.Dispose()`.
- `ISelectionOptionsComponent` is a public, empty marker interface in `Bluent.UI.Diagrams.Components`. `DrawRectTool<TOptions>` constrains a custom selection-options component to this interface and `IComponent`; the interface currently exposes no members.
- `EventArgsExtensions` is a public static class in `Bluent.UI.Diagrams.Extensions` with four extension overloads: `ToClientPoint(PointerEventArgs)`, `ToClientPoint(WheelEventArgs)`, `ToOffsetPoint(PointerEventArgs)` and `ToOffsetPoint(WheelEventArgs)`. Each returns a `ScreenPoint` derived from the corresponding client/offset coordinates.

### Diagram members

- Properties: DiagramElements, inherited Elements, SelectedElements
- Events: DiagramElementAdded, DiagramElementRemoved
- Methods: AddDiagramElement, RemoveDiagramElement, CanContain<T>(), CanContain(Type), GetElementsAt(DiagramPoint), GetElementContainer(IDiagramElement)

## Public type inventory

The following lists are based on public declarations under the package source. Namespace Components.Internals is deliberately separated: its current public CLR declarations exist to support the Razor/component implementation, not as supported consumer composition points.

### Commands

- Basic: AddElementCommand, DeleteElementsCommand, DragElementsCommand
- Diagram: AddDiagramConnectorCommand, AddDiagramElementCommand, DeleteDiagramElementsCommand
- Also public in the source: PointUpdateCommand

### Components

- Supported composition: DrawingCanvas, Diagram, Circle, Line, Rect, CursorLocation
- Public helper contract: ISelectionOptionsComponent
- Implementation namespace only: ElementHost, ElementSelection, PointUpdater, SelectionOptionsContainer

### Geometry and drawing models

- Contracts: IDrawingShape, IDrawingElement, IHasUpdatablePoints
- Base and geometry records/types: DrawingElementBase, Boundary, DiagramPoint, Distance2D, ScreenPoint, UpdatablePoint
- Concrete primitives: CircleElement, DiamondElement, LineElement, PathElement, RectElement

### Diagram model and contracts

- Contracts: IDiagramShape, IDiagramElement, IDiagramNode, IDiagramConnector, IDiagramContainer, IDiagramElementContainer, IDiagramBoundaryContainer, IDiagramBoundaryNode, IHasIncomingConnector, IHasOutgoingConnector
- Base classes: DiagramNodeBase, DiagramConnectorBase, DiagramContainerBase, DiagramCompositeContainerBase, DiagramBoundaryContainerBase
- Built-in nodes/containers: CircleNode, BoundaryCircleNode, RectangleContainerNode, RectangleNode
- Enum: Edges

### Tools and utilities

- Contracts: ITool, IElementDrawingTool, IDiagramTool
- Pointer/tool bases: PointerToolBase, SinglePointerToolBase, DiagramPointerToolBase, DiagramSinglePointerToolBase, ElementDrawingToolBase
- Selection/scale/drawing tools: AreaSelectTool, DiagramAreaSelectTool, ScaleTool, InkToShapeTool, DrawCircleTool, DrawLineTool, DrawRectTool<TOptions>, DrawDiamondTool
- Diagram tools: DrawDiagramNodeTool<TNode>, DrawCircleNodeTool, DrawBoundaryCircleNodeTool, DrawRectangleNodeTool, DrawRectangleContainerNodeTool, DrawDiagramConnectorTool
- Utilities: ConnectorRouter, ShapeDetector, ShapeDetectionResult, CommonShapes, EventArgsExtensions

Built-in DragTool, DiagramDragTool, DeleteElementsTool and DiagramDeleteElementsTool are internal. They are not public consumer types.

## Assets and dependencies

| Asset | Path | Purpose |
| --- | --- | --- |
| Sass entry | src/Bluent.UI.Diagrams/Styles/styles.scss | Package style entry point. |
| Canvas styles | src/Bluent.UI.Diagrams/Styles/_canvas.scss | Canvas host, SVG and selection-options layout. |
| Bundler config | src/Bluent.UI.Diagrams/bundleconfig.json | Generates the package CSS output. |
| CSS output | src/Bluent.UI.Diagrams/wwwroot/bluent.ui.diagrams.css | Generated package stylesheet. |
| Demo | src/Bluent.UI.Demo.Pages/Pages/Components/Diagrams.razor | Diagram consumer composition. |
| Demo code-behind | src/Bluent.UI.Demo.Pages/Pages/Components/Diagrams.razor.cs | Tool and command state. |
| Drawing demo | src/Bluent.UI.Demo.Pages/Pages/Components/DrawingCanvases.razor | General drawing consumer composition. |
| Drawing demo code-behind | src/Bluent.UI.Demo.Pages/Pages/Components/DrawingCanvases.razor.cs | Shape style and tool state. |

The source package references Microsoft.AspNetCore.Components.Web and BuildBundlerMinifier2022, and a project reference to Bluent.Core. No package-owned JavaScript module, font or raster image asset is identified in this component package.

## Design inventory

Owned Penpot file: b64f6665-c9ab-80b5-8008-c4ac99d9d000.
Page 97: 1af586cb-2d33-8029-8009-1788371578b7.

- 1af586cb-2d33-8029-8009-178837448051: anatomy and public API
- 1af586cb-2d33-8029-8009-178839c8568a: interaction states
- 1af586cb-2d33-8029-8009-17883c6cd89b: model and connectors
- 1af586cb-2d33-8029-8009-17883ecf7cb2: responsive, direction, themes and accessibility

The boards are editable engineering proposals and not an independent human design sign-off or pixel-diff certification.
## Localized accessibility resources

- Resource marker: `src/Bluent.UI.Diagrams/Resources/DiagramResources.cs` (`Bluent.UI.Diagrams.Resources.DiagramResources`).
- Neutral English resource: `DiagramResources.resx`; Persian resource: `DiagramResources.fa-IR.resx`. They cover drawing-surface naming, supported shape/node/connector names, custom-element fallback, geometry/selection labels and keyboard instructions.
- The package has a direct `Microsoft.Extensions.Localization` dependency. Consumer apps use the existing `AddBluentUI()` setup, which registers localization services; the app controls `CurrentUICulture`. No public component parameter or CLR type is added for localization.
