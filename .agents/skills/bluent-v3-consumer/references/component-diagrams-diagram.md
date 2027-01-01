# Diagram — Bluent 3.0.0 consumer reference

> Contract baseline: v3.0.0 (1886403f11e4c547d9b394b0d269e743c15f3dd5).
> API tables are generated from the compiled public-contract snapshot.

## Diagram

- Package: Bluent.UI.Diagrams
- Namespace: Bluent.UI.Diagrams.Components
- CLR type: Bluent.UI.Diagrams.Components.Diagram
- Family: Diagram
- Demo route: /components/diagrams
- Consumer role: specialized-drawing-surface
- Composition: Diagram specializes the drawing surface for diagram elements.

### Direct parameters

| Name | CLR type | Kind | EditorRequired | Default |
|---|---|---|---:|---|
| ConnectorMarkerEnd | Microsoft.AspNetCore.Components.RenderFragment | render-fragment | No | Not explicitly initialized in source |
### Inherited Bluent and framework parameters

| Name | CLR type | Kind | EditorRequired | Default |
|---|---|---|---:|---|
| AllowDelete | Boolean | parameter | No | Not explicitly initialized in source |
| AllowDrag | Boolean | parameter | No | Not explicitly initialized in source |
| AllowOptions | Boolean | parameter | No | Not explicitly initialized in source |
| AllowPan | Boolean | parameter | No | Not explicitly initialized in source |
| AllowScale | Boolean | parameter | No | Not explicitly initialized in source |
| ChildContent | Microsoft.AspNetCore.Components.RenderFragment | render-fragment | No | Not explicitly initialized in source |
| CommandManager | Bluent.Core.CommandManager | parameter | No | Not explicitly initialized in source |
| Defs | Microsoft.AspNetCore.Components.RenderFragment | render-fragment | No | Not explicitly initialized in source |
| OnSelectionChanged | Microsoft.AspNetCore.Components.EventCallback`1<System.Collections.Generic.IEnumerable`1<Bluent.UI.Diagrams.Elements.IDrawingShape>> | event-callback | No | Not explicitly initialized in source |
| OnToolOperationCompleted | Microsoft.AspNetCore.Components.EventCallback | event-callback | No | Not explicitly initialized in source |
| Selection | Bluent.Core.SelectionMode | parameter | No | SelectionMode.None |
| SelectionPadding | Double | parameter | No | Not explicitly initialized in source |
| SnapSize | Int32 | parameter | No | Not explicitly initialized in source |
| Tool | Bluent.UI.Diagrams.Tools.ITool | parameter | No | Not explicitly initialized in source |
| AdditionalAttributes | System.Collections.Generic.Dictionary`2<String,Object> | parameter | No | Not explicitly initialized in source |
| Class | String | parameter | No | Not explicitly initialized in source |
| Style | String | parameter | No | Not explicitly initialized in source |
### Cascading parameters (not consumer-settable)

None recorded in the compiled contract.
### Declared public CLR methods

These are public CLR declarations, not automatically supported consumer operations. Call only methods documented as consumer-callable.

- AddDiagramElement(Bluent.UI.Diagrams.Elements.Diagram.IDiagramElement):Void | generic=0
- CanContain():Boolean | generic=1
- CanContain(System.Type):Boolean | generic=0
- GetElementContainer(Bluent.UI.Diagrams.Elements.Diagram.IDiagramElement):Bluent.UI.Diagrams.Elements.Diagram.IDiagramContainer | generic=0
- GetElementsAt(Bluent.UI.Diagrams.Elements.DiagramPoint):System.Collections.Generic.IEnumerable`1<Bluent.UI.Diagrams.Elements.Diagram.IDiagramShape> | generic=0
- RemoveDiagramElement(Bluent.UI.Diagrams.Elements.Diagram.IDiagramElement):Void | generic=0


### Enum members

#### Bluent.Core.SelectionMode

None, Single, Multiple

### Defaults and content slots

Defaults shown in the API tables are source declaration initializers. When no initializer is shown, the default is not inferred. RenderFragment parameters are Razor content slots; cascading parameters are supplied by the owning parent and are not consumer-settable.

# Curated consumer guidance

## Architecture and composition

The package is a Blazor-native SVG drawing and diagram system. It does not use a bitmap canvas renderer or a separate JavaScript drawing engine.

- DrawingCanvas owns the SVG surface, model collection, transforms, selection and internal tool lifecycle.
- Diagram specializes DrawingCanvas with nested containers, nodes, connectors and Diagram-specific APIs.
- Circle, Line and Rect are declarative primitive wrappers over model objects.
- `CursorLocation` is a public helper with no direct parameters; it requires the cascading `DrawingCanvas`, subscribes to PointerMove/PointerOut, renders diagram-space coordinates and detaches both subscriptions on disposal.
- Consumers own toolbars, command buttons, data persistence, application-level inspectors and domain semantics. The canvas does not render a toolbar.
- Components.Internals contains renderer implementation components. Its CLR types are not supported consumer composition APIs.
## Interaction, accessibility and RTL

- Canvas host exposes role=group and accepts a consumer-provided accessible name through AdditionalAttributes (aria-label or aria-labelledby).
- SVG root has tabindex=0 and owns pointer, wheel and key event dispatch. A visible focus-visible outline is defined; forced-colors uses system Highlight.
- SVG/element accessible names, geometry summaries, selected suffixes and keyboard instructions resolve through embedded `DiagramResources` using `IStringLocalizer<DiagramResources>`. The package ships neutral English resources and a `fa-IR` satellite. `AddBluentUI()` registers localization services; the host selects `CurrentUICulture` through its normal localization pipeline.
- Each rendered drawing element is a separately focusable SVG group with an accessible label (shape/node name, diagram-space bounds and selected state) and capability-based `aria-keyshortcuts`. Native Tab order visits the named SVG drawing surface and then each rendered element; the elements use sequential tab stops, not a roving-focus model.
- Cancelled drag resets transient element displacement and viewport pan. Cancelled marquee selection does not select elements. Cancelled ink/connector/node previews are removed and not recorded as undo commands.
- Resize cancellation restores the pre-gesture point.
- Circle/Line/Rect remove their owned shape on disposal. DrawingCanvas unregisters its active and internal tools; ElementHost, CursorLocation and selection helpers detach subscriptions.
- Graph x/y coordinates, connector endpoints and node order do not mirror under RTL. Consumer toolbars/property panels use logical layout.
- The canvas host uses min-inline-size and min-block-size constraints; applications provide a bounded block size.
## Verified consumer usage

The current task-branch showcase pages compile in Bluent.UI.Demo.Pages and are the canonical consumer examples. The Diagram page composes toolbar actions outside the component:

~~~razor
<Diagram Class="flex-fill"
         Style="height: 500px"
         Tool="Tool"
         CommandManager="_commandManager"
         OnToolOperationCompleted="ToolOperationCompleted"
         Selection="Core.SelectionMode.Multiple"
         AllowDrag
         AllowPan
         AllowScale
         AllowDelete>
    <Defs>
        <!-- Consumer-owned SVG definitions -->
    </Defs>
</Diagram>
~~~

The DrawingCanvas page follows the same ownership model:

~~~razor
<DrawingCanvas @ref="_canvas"
               Tool="Tool"
               Selection="Core.SelectionMode.Multiple"
               CommandManager="_commandManager"
               SnapSize="10"
               aria-label="Freeform drawing canvas"
               AllowDrag
               AllowPan
               AllowScale>
    <ChildContent>
        <!-- Consumer-owned SVG background content -->
    </ChildContent>
</DrawingCanvas>
~~~
