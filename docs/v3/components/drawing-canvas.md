# DrawingCanvas — Bluent v3 (#510)

> **Implemented and merged:** PR [#679](https://github.com/vrassouli/Bluent/pull/679) merged into `bluent-v3` on 2026-12-16; Issue #510 is closed and Project #5 Status is `Done`. This is unreleased v3 integration, not a stable package API. Existing 2.x documentation remains authoritative for released consumers.

## Purpose and ownership

DrawingCanvas is the general-purpose Blazor/SVG drawing surface in Bluent.UI.Diagrams. It is independently consumable without adopting the nested graph model exposed by Diagram.

- Source: src/Bluent.UI.Diagrams/Components/DrawingCanvas.razor(.cs)
- Package / namespace: Bluent.UI.Diagrams / Bluent.UI.Diagrams.Components
- Family relationship: [Diagram (#488)](diagram.md) specializes the canvas with nested graph containers, nodes and connectors.
- Sibling primitives: [Basic Shapes (#489)](basic-shapes.md) documents Circle, Line and Rect; those primitive components are not part of this component's API.
- Demo: /components/drawing-canvases, src/Bluent.UI.Demo.Pages/Pages/Components/DrawingCanvases.razor
- Design/API contract: [DrawingCanvas design and API contract](../design/DRAWING-CANVAS-DESIGN-AND-API-CONTRACT.md)
- API/asset inventory: [DrawingCanvas public API and asset inventory](../design/DRAWING-CANVAS-API-ASSET-INVENTORY.md)
- Evidence: [Issue #510 evidence](../quality/evidence/issue-510/README.md)
- Task Skill: [Bluent v3 DrawingCanvas Skill](../../../.agents/skills/bluent-v3-drawing-canvas/SKILL.md)

The canvas owns its SVG host, drawing-element collection, selection/hit-testing surface, pan/scale transform and internal tool registration. The consumer owns the surrounding toolbar, tool picker, inspector, persistence and application-specific commands. No toolbar is rendered inside the canvas.

## Direct public parameters

The source-backed direct parameter set is unchanged by Issue #510.

| Parameter | Type | Default | Contract |
| --- | --- | --- | --- |
| CommandManager | CommandManager? | null | Optional command history manager. |
| ChildContent | RenderFragment? | null | Consumer-owned SVG child content. |
| Defs | RenderFragment? | null | Consumer-owned SVG definitions. |
| Tool | ITool? | null | Consumer-selected tool; replacing it unregisters the previous tool. |
| Selection | SelectionMode | SelectionMode.None | Selection mode for drawing elements. |
| OnToolOperationCompleted | EventCallback | default | Notifies the consumer when its active tool completes. |
| AllowDrag | bool | false | Enables moving selected drawing elements. |
| AllowPan | bool | false | Enables viewport pan when the gesture is not dragging a selected element. |
| AllowScale | bool | false | Enables the built-in viewport scale tool. |
| AllowDelete | bool | false | Enables the built-in delete tool and supported Delete-key operation. |
| AllowOptions | bool | false | Renders the selected-element options host for one selected element. |
| SnapSize | int | 0 | Snap increment used by supported coordinate and keyboard movement operations. |
| SelectionPadding | double | 0 | Additional padding around hit-test/selection boundaries. |
| OnSelectionChanged | EventCallback<IEnumerable<IDrawingShape>> | default | Reports the current selected-shape collection. |

Id, Class, Style and unmatched attributes such as aria-label / aria-labelledby are inherited from BluentComponentBase; they are not additional direct DrawingCanvas parameters.

## Public runtime surface

The existing public surface includes:

- Read-only model views: Elements, SelectedElements, and Scale.
- Pointer events: PointerCancel, PointerDown, PointerEnter, PointerLeave, PointerMove, PointerOut, PointerOver, and PointerUp.
- Other input events: MouseWheel, KeyDown, and KeyUp.
- Methods: ExecuteCommand, SelectElement, DeselectElement, ClearSelection, ResetScale, ResetPan, ScreenToDiagram (two overloads), and DiagramToScreen.
- Fit operation: Task<bool> FitToViewportAsync(double padding = 32) (introduced by #503 / PR #677, not by #510).

No new CLR parameter, event, command, enum or method is introduced by #510.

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

The component implements synchronous and asynchronous disposal. It unregisters active/internal tools and releases the #503 viewport interop module, resize observer and .NET callback reference during asynchronous disposal. Consumer-owned subscriptions (for example, to CommandManager or a custom tool) must also be detached when the consumer component is disposed.

## Compatibility and release boundary

Issue #510 is a source-backed consumer contract, demo, documentation and regression-test slice. The public CLR API is unchanged. The unreleased v3 branch must not alter 2.x docs, NuGet packages, Dev, main, tags, releases or deployments. See the [migration entry M86](../design/MIGRATION-IMPACT-LEDGER.md).
