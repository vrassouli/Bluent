# Drawing Canvas — Bluent 3.0.0 consumer reference

> Contract baseline: v3.0.0 (1886403f11e4c547d9b394b0d269e743c15f3dd5).
> API tables are generated from the compiled public-contract snapshot.

## DrawingCanvas

- Package: Bluent.UI.Diagrams
- Namespace: Bluent.UI.Diagrams.Components
- CLR type: Bluent.UI.Diagrams.Components.DrawingCanvas
- Family: Diagram
- Demo route: /components/drawing-canvases
- Consumer role: drawing-host
- Composition: Root drawing surface for drawing primitives.

### Direct parameters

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
### Inherited Bluent and framework parameters

| Name | CLR type | Kind | EditorRequired | Default |
|---|---|---|---:|---|
| AdditionalAttributes | System.Collections.Generic.Dictionary`2<String,Object> | parameter | No | Not explicitly initialized in source |
| Class | String | parameter | No | Not explicitly initialized in source |
| Style | String | parameter | No | Not explicitly initialized in source |
### Cascading parameters (not consumer-settable)

None recorded in the compiled contract.
### Declared public CLR methods

These are public CLR declarations, not automatically supported consumer operations. Call only methods documented as consumer-callable.

- ClearSelection():Void | generic=0
- DeselectElement(Bluent.UI.Diagrams.Elements.IDrawingShape):Void | generic=0
- DiagramToScreen(Bluent.UI.Diagrams.Elements.DiagramPoint):Bluent.UI.Diagrams.Elements.ScreenPoint | generic=0
- ExecuteCommand(Bluent.Core.ICommand):Void | generic=0
- FitToViewportAsync(Double):System.Threading.Tasks.Task`1<Boolean> | generic=0
- GetClasses():System.Collections.Generic.IEnumerable`1<String> | generic=0
- ResetPan():Void | generic=0
- ResetScale():Void | generic=0
- ScreenToDiagram(Bluent.UI.Diagrams.Elements.ScreenPoint):Bluent.UI.Diagrams.Elements.DiagramPoint | generic=0
- ScreenToDiagram(Bluent.UI.Diagrams.Elements.ScreenPoint,System.Nullable`1<Int32>):Bluent.UI.Diagrams.Elements.DiagramPoint | generic=0
- SelectElement(Bluent.UI.Diagrams.Elements.IDrawingShape,Boolean):Void | generic=0

### Referenced public types

Use only the exact enum members listed in the Enum members section and the enum catalog; do not infer missing members.

- Bluent.UI.Diagrams.Tools.ITool


### Enum members

#### Bluent.Core.SelectionMode

None, Single, Multiple

### Defaults and content slots

Defaults shown in the API tables are source declaration initializers. When no initializer is shown, the default is not inferred. RenderFragment parameters are Razor content slots; cascading parameters are supplied by the owning parent and are not consumer-settable.

# Curated consumer guidance

## Purpose and ownership

DrawingCanvas is the general-purpose Blazor/SVG drawing surface in Bluent.UI.Diagrams. It is independently consumable without adopting the nested graph model exposed by Diagram.

- Package / namespace: Bluent.UI.Diagrams / Bluent.UI.Diagrams.Components
- Design/API contract: DrawingCanvas design and API contract
- API/asset inventory: DrawingCanvas public API and asset inventory

The canvas owns its SVG host, drawing-element collection, selection/hit-testing surface, pan/scale transform and internal tool registration. The consumer owns the surrounding toolbar, tool picker, inspector, persistence and application-specific commands. No toolbar is rendered inside the canvas.
## Composition

Compose consumer controls as siblings of the canvas. This keeps focus order and ownership explicit and lets an application choose its own tool palette and inspector.

~~~razor
<Toolbar>
    <ToolbarButton Icon="@FluentIcons.ArrowFit"
                   OnClick="FitToViewport"
                   aria-label="Fit drawing to viewport" />
    <ToolbarButton Icon="@FluentIcons.ArrowUndo"
                   OnClick="Undo"
                   disabled="@(!_canUndo)"
                   aria-label="Undo" />
    <ToolbarButton Icon="@FluentIcons.ArrowRedo"
                   OnClick="Redo"
                   disabled="@(!_canRedo)"
                   aria-label="Redo" />
</Toolbar>

<DrawingCanvas @ref="_canvas"
               Tool="Tool"
               Selection="SelectionMode.Multiple"
               CommandManager="_commandManager"
               AllowDrag
               AllowPan
               AllowScale
               AllowDelete
               Style="height: min(65vh, 640px); min-height: 320px;"
               aria-label="Freeform drawing canvas">
    <ChildContent>
        @* Consumer-owned SVG definitions, grid and overlays. *@
    </ChildContent>
</DrawingCanvas>

<span role="status" aria-live="polite">@_fitStatus</span>
~~~

FitToViewportAsync measures the interactive SVG viewport and applies its result through the canvas's existing pan/scale transform. It returns false when the canvas is empty or cannot be measured, and rejects invalid padding. A successful fit observes later viewport-size changes; explicit user pan/zoom exits auto-fit. Do not add a CSS transform around the SVG or a second renderer. The fit operation is a method, not a component parameter.

CommandManager supplies undo/redo history; the consumer renders and names the buttons. AllowDrag and AllowPan are independent capabilities over the shared pointer dispatcher. Drag-only mode must not implicitly enable empty-canvas panning. AllowDelete enables the existing internal delete tool; consumers do not instantiate a public DeleteElementsTool.
## Interaction and keyboard contract

| Interaction | Existing behavior |
| --- | --- |
| Draw | The active consumer ITool receives pointer input and owns its preview/operation. |
| Select | Selection controls selection behavior; hit-testing checks selected elements first. |
| Drag | AllowDrag moves selected model elements. |
| Pan | AllowPan moves the viewport when the gesture is not a selected-element drag. |
| Scale | AllowScale registers the built-in scale tool. |
| Delete | AllowDelete registers the internal delete tool. |
| Cancel | Pointer leave/cancel and tool replacement cancel transient gestures instead of committing them. |
| History | Completed commands flow through the consumer-supplied CommandManager. |

The canvas provides bounded sequential keyboard editing, not a complete keyboard graph editor. With selection enabled and no consumer drawing tool active, Tab visits the named SVG surface and rendered element targets; Enter selects/toggles the focused element; Escape clears selection; arrow keys nudge selected movable elements (Shift uses a 10× step, based on SnapSize or 1); Delete removes selected elements when enabled. There is no directional graph traversal, connector-specific keyboard editing, or roving-focus graph model.
## Accessibility, localization and direction

- The component host uses group semantics and accepts a meaningful consumer name through inherited aria-label or aria-labelledby.
- The SVG surface is a focusable named group. Rendered elements are separately named group targets with geometry and selected-state context.
- Visible focus styling includes a system Highlight treatment for forced-colors; use native toolbar buttons with localized accessible names.
- Accessible surface/element names and supported keyboard instructions are supplied by the package's DiagramResources localization resources (English and fa-IR). The application remains responsible for selecting CurrentUICulture through its host localization setup.
- Graph x/y coordinates, connector endpoints and element order do not mirror under RTL. Surrounding toolbars and inspectors should use logical layout properties.

Do not claim spoken screen-reader acceptance or physical-device touch acceptance from HtmlRenderer or Chromium emulation alone.
## Responsive sizing, appearance and lifecycle

The parent layout supplies a bounded size. The canvas has no direct Size, Density, Appearance, Theme, Disabled, Toolbar, persistence or graph-node parameters. Use existing Bluent theme/focus styles; do not add a Canvas-only color system or promote unapproved global tokens. Keep the host's inline size shrinkable (min-inline-size: 0) and provide a useful block size. At narrow widths, reflow consumer toolbar/inspector chrome rather than squeezing it into the SVG surface.
