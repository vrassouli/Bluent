# Diagram / DrawingCanvas

> **Diagram / DrawingCanvas base merged via PR #650; responsive FitToViewport extension merged via [PR #677](https://github.com/vrassouli/Bluent/pull/677) on 2026-12-16; Issue #503 is Closed and Project #5 is Done. Integrated v3 only, still unreleased.** See the [#503 acceptance review](../quality/reviews/issue-503.md) and [retained evidence](../quality/evidence/issue-503/README.md). Existing 2.x consumers must continue to use [Diagram](../../components/diagram.md) and [Diagram Shapes](../../components/diagram-shapes.md).

## Identity

| Field | Value |
| --- | --- |
| Family | Diagram / DrawingCanvas (Epic #416, sequence 61/66) |
| Issue | [#488](https://github.com/vrassouli/Bluent/issues/488) |
| Package | Bluent.UI.Diagrams |
| Component namespace | Bluent.UI.Diagrams.Components |
| Source | src/Bluent.UI.Diagrams/ |
| Demo routes | /components/diagrams and /components/drawing-canvases |
| Design | [Bluent v3 Design System, Penpot Page 97](https://design.penpot.app/#/view/b64f6665-c9ab-80b5-8008-c4ac99d9d000?page-id=1af586cb-2d33-8029-8009-1788371578b7) |
| Release | Unreleased; task PR target bluent-v3 |

The owned Penpot page contains four editable engineering-proposal boards. They are AI-reviewed design artifacts, not independent human design sign-off or pixel-diff certification.

## Architecture and composition

The package is a Blazor-native SVG drawing and diagram system. It does not use a bitmap canvas renderer or a separate JavaScript drawing engine.

- DrawingCanvas owns the SVG surface, model collection, transforms, selection and internal tool lifecycle.
- Diagram specializes DrawingCanvas with nested containers, nodes, connectors and Diagram-specific APIs.
- Circle, Line and Rect are declarative primitive wrappers over model objects.
- `CursorLocation` is a public helper with no direct parameters; it requires the cascading `DrawingCanvas`, subscribes to PointerMove/PointerOut, renders diagram-space coordinates and detaches both subscriptions on disposal.
- Consumers own toolbars, command buttons, data persistence, application-level inspectors and domain semantics. The canvas does not render a toolbar.
- Components.Internals contains renderer implementation components. Its CLR types are not supported consumer composition APIs.

## DrawingCanvas parameters

All entries below are direct component parameters. Inherited Id, Class, Style and AdditionalAttributes are supplied by BluentComponentBase.

| Parameter | Type | Default | Contract |
| --- | --- | --- | --- |
| CommandManager | CommandManager? | null | Optional undo/redo manager; without one commands execute directly. |
| ChildContent | RenderFragment? | null | Consumer-owned SVG child content. |
| Defs | RenderFragment? | null | SVG definitions rendered in defs. |
| Tool | ITool? | null | Consumer-selected interaction tool; replacement unregisters the previous tool. |
| Selection | SelectionMode | SelectionMode.None | Selection mode. |
| OnToolOperationCompleted | EventCallback | default | Tool completion callback. |
| AllowDrag | bool | false | Move selected shapes. |
| AllowPan | bool | false | Move viewport when not dragging a selected shape. |
| AllowScale | bool | false | Enable built-in viewport scale tool. |
| AllowDelete | bool | false | Enable built-in delete tool. |
| AllowOptions | bool | false | Render selected-element options host. |
| SnapSize | int | 0 | Snap value passed to the ScreenToDiagram overload that accepts a size. |
| SelectionPadding | double | 0 | Extra selection boundary padding. |
| OnSelectionChanged | EventCallback<IEnumerable<IDrawingShape>> | default | Current selected-shape collection callback. |

AllowDrag and AllowPan are independent capabilities. They share one internal pointer dispatcher; Drag-only must activate without Pan and must not register duplicate handlers.

## Diagram API

Diagram adds ConnectorMarkerEnd of type RenderFragment?; when omitted it renders its built-in arrow marker. A supplied Tool must implement IDiagramTool. Diagram also exposes DiagramElements, DiagramElementAdded, DiagramElementRemoved, AddDiagramElement, RemoveDiagramElement, CanContain<T>(), CanContain(Type), GetElementsAt(DiagramPoint) and GetElementContainer(IDiagramElement).

## Primitive API

| Component | Required parameters | Optional parameters |
| --- | --- | --- |
| Circle | Cx, Cy, R (double) | StrokeWidth (double?), Fill (string?), Stroke (string?) |
| Line | X1, X2, Y1, Y2 (double) | StrokeWidth (double?), Fill (string?), Stroke (string?) |
| Rect | Width, Height (double) | X, Y, Rx, Ry, StrokeWidth (double?), Fill (string?), Stroke (string?) |

Names and types are preserved. Later parameter changes now synchronize into the owned SVG model and trigger rerendering.

## Public runtime surface

DrawingCanvas exposes Elements, SelectedElements and Scale; pointer events PointerCancel, PointerDown, PointerEnter, PointerLeave, PointerMove, PointerOut, PointerOver and PointerUp; MouseWheel, KeyDown and KeyUp; and methods ExecuteCommand, SelectElement, DeselectElement, ClearSelection, ResetScale, ResetPan, ScreenToDiagram (two overloads) and DiagramToScreen. The component implements IDisposable explicitly; disposal is performed by Blazor and does not add a public callable Dispose method to the consumer API.

### FitToViewportAsync and responsive auto-fit (#503)

Call await canvas.FitToViewportAsync(padding: 32) to measure the rendered SVG viewport in CSS pixels, collect finite visual bounds of the canvas models, compute a bounded uniform scale, and center the complete model using the existing canvas scale and pan transform. The same transform is consumed by ScreenToDiagram and DiagramToScreen; consumers must not add a CSS transform around the SVG or implement a second renderer.

The bounds calculation includes every root drawing element; recursively nested IDiagramElementContainer children and IDiagramBoundaryContainer boundary nodes, with reference-identity cycle protection; connector endpoints and every finite connector waypoint (including waypoints when an endpoint boundary itself is invalid); half the active stroke width; and default DiagramConnectorBase marker extent.

Padding is a finite, non-negative screen-space inset in CSS pixels and defaults to 32. Empty models, unmeasurable/non-positive viewports, unusable geometry and models that cannot fit above the minimum safe scale return false without claiming a successful fit. Invalid padding throws ArgumentOutOfRangeException. Tiny or single-axis geometry is handled without division by zero; maximum fit scale is bounded at 4 and the minimum safe scale is 0.005.

After a successful fit, a ResizeObserver re-fits the model when the actual SVG viewport changes size. A user-initiated pan or zoom exits auto-fit; calling FitToViewportAsync again re-enables it. The observer and JS module are disposed with the component and tolerate an already-disconnected InteractiveServer circuit. Calls before interactive rendering cannot measure the SVG and return false.

Fit is a method, not a component parameter, and the canvas does not render a toolbar. Compose a keyboard-focusable consumer-owned button in the surrounding toolbar:

~~~razor
<DrawingCanvas @ref="_canvas" Style="height: 500px" AllowPan AllowScale>
    @* Consumer-owned SVG content and diagram models. *@
</DrawingCanvas>
<ToolbarButton Icon="@FluentIcons.ArrowFit"
               OnClick="FitToViewport"
               aria-label="Fit diagram to viewport" />

@code {
    private DrawingCanvas? _canvas;

    private async Task FitToViewport()
    {
        if (_canvas is not null)
            await _canvas.FitToViewportAsync(32);
    }
}
~~~

The button remains a native keyboard-focusable action and can be activated by touch. RTL does not mirror graph coordinates or connector geometry. See the #503 design/API contract, the #503 evidence record, and the editable Penpot proposal on page 97: https://design.penpot.app/#/view/b64f6665-c9ab-80b5-8008-c4ac99d9d000?page-id=1af586cb-2d33-8029-8009-1788371578b7.

### CursorLocation and utility contracts

`CursorLocation` has no direct component parameters. It requires the cascading `DrawingCanvas`, subscribes to `PointerMove` and `PointerOut`, converts pointer offsets with `EventArgsExtensions.ToOffsetPoint`, and displays the resulting diagram-space coordinate. It detaches both event subscriptions on disposal. The DrawingCanvases demo composes this helper inside the canvas content.

`ISelectionOptionsComponent` is an empty public marker interface used as a generic constraint by `DrawRectTool<TOptions>` together with `IComponent`; it does not define members. `EventArgsExtensions` exposes `ToClientPoint` and `ToOffsetPoint` overloads for both `PointerEventArgs` and `WheelEventArgs`, each returning a `ScreenPoint`.
The public model surface includes IDrawingShape, IDrawingElement, DrawingElementBase, IHasUpdatablePoints, Boundary, DiagramPoint, ScreenPoint, Distance2D, UpdatablePoint, CircleElement, LineElement, RectElement, DiamondElement, PathElement, IDiagramElement, IDiagramNode, IDiagramConnector, IDiagramContainer, IDiagramElementContainer, IDiagramBoundaryContainer, IDiagramBoundaryNode, IHasIncomingConnector, IHasOutgoingConnector, DiagramNodeBase, DiagramConnectorBase, DiagramContainerBase, DiagramCompositeContainerBase, DiagramBoundaryContainerBase, CircleNode, BoundaryCircleNode, RectangleNode, RectangleContainerNode and Edges.

Tool contracts/types include ITool, IElementDrawingTool, IDiagramTool, PointerToolBase, SinglePointerToolBase, DiagramPointerToolBase, DiagramSinglePointerToolBase, ElementDrawingToolBase, AreaSelectTool, DiagramAreaSelectTool, DrawCircleTool, DrawLineTool, DrawRectTool<TOptions>, DrawDiamondTool, DrawCircleNodeTool, DrawBoundaryCircleNodeTool, DrawRectangleNodeTool, DrawRectangleContainerNodeTool, DrawDiagramNodeTool<TNode>, DrawDiagramConnectorTool, InkToShapeTool and ScaleTool. Built-in DragTool, DiagramDragTool and delete tools are internal.

Public commands include AddElementCommand, DeleteElementsCommand, DragElementsCommand, AddDiagramElementCommand, AddDiagramConnectorCommand, DeleteDiagramElementsCommand and PointUpdateCommand. Public utilities include ShapeDetector, ShapeDetectionResult, CommonShapes, ConnectorRouter and EventArgsExtensions.

## Anatomy and states

The host contains a focusable SVG root. The SVG contains consumer-supplied definitions/content and a transformed group for diagram models. When AllowOptions is enabled and exactly one element is selected, selection options render in a separate overlay host.

| State/action | Behavior |
| --- | --- |
| Idle | SVG remains focusable; no toolbar is rendered automatically. |
| Draw | Consumer-selected ITool receives pointer events and reports completion. |
| Select | Model IsSelected state drives selection rendering. |
| Drag | AllowDrag and a selected model route movement through the shared drag tool. |
| Pan | AllowPan routes movement on empty canvas to the viewport transform. |
| Zoom | AllowScale registers the scale tool. |
| Delete | AllowDelete registers the built-in delete tool. |
| Options | AllowOptions renders the options fragment for one selected model. |
| Undo/redo | Consumer supplies CommandManager and renders its own controls. |

The package has no built-in BPMN palette, persistence service or application inspector.

## Interaction, accessibility and RTL

- Canvas host exposes role=group and accepts a consumer-provided accessible name through AdditionalAttributes (aria-label or aria-labelledby).
- SVG root has tabindex=0 and owns pointer, wheel and key event dispatch. A visible focus-visible outline is defined; forced-colors uses system Highlight.
- SVG/element accessible names, geometry summaries, selected suffixes and keyboard instructions resolve through embedded `DiagramResources` using `IStringLocalizer<DiagramResources>`. The package ships neutral English resources and a `fa-IR` satellite. `AddBluentUI()` registers localization services; the host selects `CurrentUICulture` through its normal localization pipeline.
- Each rendered drawing element is a separately focusable SVG group with an accessible label (shape/node name, diagram-space bounds and selected state) and capability-based `aria-keyshortcuts`. Native Tab order visits the named SVG drawing surface and then each rendered element; the elements use sequential tab stops, not a roving-focus model.
- PointerUp is the gesture commit boundary. PointerLeave, PointerCancel, active-tool replacement and unregistration cancel/rollback in-progress gestures.
- Cancelled drag resets transient element displacement and viewport pan. Cancelled marquee selection does not select elements. Cancelled ink/connector/node previews are removed and not recorded as undo commands.
- Resize cancellation restores the pre-gesture point.
- Circle/Line/Rect remove their owned shape on disposal. DrawingCanvas unregisters its active and internal tools; ElementHost, CursorLocation and selection helpers detach subscriptions.
- Graph x/y coordinates, connector endpoints and node order do not mirror under RTL. Consumer toolbars/property panels use logical layout.
- The canvas host uses min-inline-size and min-block-size constraints; applications provide a bounded block size.

Bounded keyboard editing is now available when selection is enabled and no consumer drawing tool is active: Tab moves from the named SVG surface through each named element; Enter selects/toggles the focused element; Escape clears selection; arrow keys nudge selected movable elements (Shift applies a 10× step, using SnapSize or 1); and Delete removes selected elements when AllowDelete is enabled. These nudges use the normal DragElementsCommand history path. Live Chrome/CDP on the Debug demo verified the complete native Tab → Enter → ArrowRight → Escape → Enter → Delete → Undo sequence; a fresh draw also confirmed OnToolOperationCompleted returns the demo to Pointer and enables Undo. This is not a full graph editor: directional traversal between graph nodes, connector-specific keyboard editing, a roving-focus model and spoken screen-reader announcements are not implemented or claimed. Local Chrome runtime checks also loaded both demo routes, exercised actual desktop mouse-drag creation plus Undo/Redo on both canvases, and checked responsive toolbar overflow and RTL mirroring. At 375/360/320 CSS px, secondary Diagram commands move behind More commands; the Connector command was opened and selected at 320px. The Diagram and DrawingCanvas component surfaces/toolbars remained within the viewport. The earlier surrounding demo app-shell RTL switch/label overflow at narrow widths is resolved by a scoped responsive Header stylesheet; the updated runtime matrix has zero visible overflow at 320/360/375/390/440/768px in both LTR and RTL. Native Windows 11 High Contrast Black was enabled on the VHD-PC4 host for both routes; the SVG focus outline remained visible. Spoken screen-reader output, physical-device touch, exhaustive pointercancel/pointerleave/pan combinations and screenshot pixel-diff parity remain unverified. These checks are not WCAG certification.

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

## Validation ledger

| Claim | Evidence | Result |
| --- | --- | --- |
| DrawingCanvas/Circle/Line/Rect parameter names retained | DiagramRenderSemanticsTests API snapshot | Pass |
| Drag-only activates exactly one DragTool | DragOnlyRegistersOnceAndDisablingItDetachesThePointerHandler | Pass |
| Drawing visual properties notify element host | DrawingElementVisualPropertiesNotifyTheElementHost | Pass |
| Primitive geometry and boundaries update | Circle, Line and Rect model tests | Pass |
| Pointer commit/cancel contract | PointerCancellationAndToolLifecycle; PointerUpCommitsWhileLeaveAndCancelRollback | Pass |
| Canvas/element semantics, focus and demo labels | CanvasAccessibilityAndCancellationCleanup; DrawingDemosUseUniqueLabelTargets; DrawingElementsExposeKeyboardTargetsAndAccessibleInstructions | Pass, focused Diagram suite 13/13 |
| Drawing-tool preview rollback and fixed node origin | DrawingToolUnregisterRollsBackPreviewsAndSelectionLeaveDoesNotCommit | Pass |
| Release package build | Bluent.UI.Diagrams Release build | Pass, 0 warnings / 0 errors |
| Demo Pages build | Bluent.UI.Demo.Pages Release build | Pass, 0 warnings / 0 errors |
| Limited local Chrome smoke | Both demo routes load; named controls/canvas group; Rectangle/Circle semantic selection; no horizontal overflow at 390×844 | Pass, limited scope |
| Browser interactions / responsive / RTL / native OS contrast | Chrome desktop drag + Undo/Redo; 320px toolbar overflow; RTL mirroring; Windows 11 High Contrast Black | Pass, bounded scope; see evidence log |
| Full directional graph traversal / connector-specific keyboard editing | Outside the bounded Diagram keyboard contract; no full graph-editor API is claimed | Documented limitation |
| Spoken AT output, physical-device touch, exhaustive gesture matrix and screenshot pixel-diff | Not claimed; browser keyboard/focus, touch emulation, native Windows High Contrast Black, responsive/RTL and hosted browser matrices are recorded separately | Documented evidence limits; no certification claim |
| Runtime/performance coverage | 757/757 Release test-project tests, 36 hosted compatibility jobs, Component Lab 4/4, Firefox 1/1, WebKit 1/1; responsive and interaction checks | Pass; no standalone quantitative latency benchmark is claimed |

## 2.x to v3 compatibility

No component parameter name or type is intentionally changed. The behavioral changes are corrective/additive: AllowDrag is activated independently of AllowPan; tool registration and unregistration have one owner; cancellation rolls back previews and temporary transforms; Circle/Line/Rect apply later parameters to their SVG models; and the canvas host has explicit group semantics and a visible focus indicator.

The package remains unreleased. Existing 2.x docs and binaries are unchanged. Existing consumers must not adopt v3 behavior from this branch.


## Delegated review

See the [delegated AI review record](../quality/reviews/issue-488.md) for the exact-head source/API, Penpot, accessibility and verification disposition.

## Acceptance and change log

- 2026-12-13: Maintainer-directed one-issue exception for #488 recorded in #552.
- 2026-12-14: Source/API audit, editable Penpot proposal, lifecycle/pointer fixes, primitive update notifications, Canvas and per-element accessibility semantics, sequential keyboard editing, demo fixes, and local Chrome runtime evidence recorded on v3/issue-488-diagram.
- 2026-12-14: Delegated AI review performed on exact task HEAD `aecde755ea3252df884edcfa2aadd0fb7ec2911a`. Current local verification: focused Diagram tests 12/12; full test project 738/738; Diagram and Demo.Pages Release builds 0 warnings / 0 errors; docs contract 0 findings; Skills contract 7 reviewed files / 0 errors; Markdown links 447 checked; `git diff --check` clean. Exact-head hosted CI: 55 checks, 53 succeeded, two conditional skips, zero failures (Real Compatibility Browsers 38 jobs: 36 success / 2 skipped; Menu Runtime 4/4).
- Full solution Release build initially exposed a duplicate `Bluent.UI.Utilities.bundle.scp.css` asset in `Bluent.UI.Demo.Interactive.Client`: the Client referenced Utilities directly and also received it transitively through `Bluent.UI.Demo.Pages`. Removed the redundant direct ProjectReference (the Program.cs Utilities extension still compiles through the transitive reference). The Client and full solution now build Release with **0 warnings / 0 errors** using serial `-m:1`; this is a build-graph correction, not a Diagram API change. Local NU1900 was suppressed only because the external vulnerability metadata endpoint was unavailable; no package version changed.
- Current status: Project #5 **Review**; [PR #650](https://github.com/vrassouli/Bluent/pull/650) is open and targets `bluent-v3`. Full test project: **738/738 passed**; focused Diagram tests: **12/12 passed**; full Solution, Client, Diagram package and Demo.Pages Release builds: **0 warnings / 0 errors**. No merge, NuGet publication or deployment has been performed. Spoken AT, directional graph traversal/connector editing, exhaustive touch/cancel/pan coverage, screenshot pixel-diff approval and independent human designer sign-off remain unverified; the former demo app-shell RTL switch/label overflow at narrow widths was fixed by the scoped Demo Header layout and rechecked in both LTR and RTL.


## Additional exact-head runtime review (2026-12-14)

The follow-up evidence log records the live pointer/touch rollback and commit checks on both routes, command-history restoration, keyboard menu dismissal/focus return, and the narrow responsive Header correction. The 320px DrawingCanvas toolbar overflow is resolved through the existing Overflow component: after its ResizeObserver settles, the Diamond and Ink tools are moved into the named More commands menu. The responsive matrix (320/360/375/390/440/768 CSS px, LTR and RTL) found no visible element outside the viewport. Chromium touch emulation is not a physical-device test. Reduced-motion emulation resolved shape transition/animation to zero seconds. Narrator was launched but spoken output could not be captured; no spoken AT claim is made. The four Penpot page-97 boards are ENGINEERING PROPOSALs and have an AI-performed review, not human sign-off or pixel-diff acceptance. See [the full evidence log](../quality/evidence/issue-488/README.md) for test scopes and remaining acceptance limits.

## Final delegated acceptance disposition (2026-12-15)

- The bounded keyboard behavior documented above is the supported contract for Diagram / DrawingCanvas. This issue does not promise a full graph editor, directional traversal, connector-specific keyboard editing or a non-visual graph model; those are explicitly recorded as out of scope rather than silently treated as delivered.
- Accessibility evidence covers named host/SVG/element groups, sequential Tab focus, supported Enter/Escape/nudge/Delete behavior, localized English/fa-IR resources, reduced-motion behavior, RTL and Windows 11 High Contrast Black. Spoken screen-reader output and physical-device touch are not claimed. Chromium touch emulation is not a hardware test.
- Runtime coverage on exact PR head e33d0d1099a5b88174e11b5294d20d9cc7325827: Release Quality Gate, docs/Skill/package/component contracts, 36 compatibility jobs, Component Lab 4/4, Firefox 1/1 and WebKit 1/1 all passed; three unrelated conditional matrix cells were skipped. Local repository contracts passed and the worktree is clean.
- Responsive layout and real browser interaction checks cover the relevant supported pathways. No standalone quantitative latency benchmark or screenshot pixel-diff certification was produced; no timing/performance or visual-fidelity claim beyond the recorded evidence is made.
- The Penpot source is an AI-reviewed engineering proposal with an additive source-backed implementation-review board. The four original page-97 boards remain ENGINEERING PROPOSAL; the addendum is AI REVIEW · NOT DESIGN APPROVAL. This is the delegated review result, not an independent designer signature.
- This acceptance disposition applies only to issue #488 and its PR into bluent-v3. It does not publish/release the package or authorize changes to 2.x/default branches.


### Independent Rect contract (#538)

The dedicated [Rect v3 reference](rect.md) records its exact nine source-backed parameters, SVG model lifecycle and four-corner resize. DrawingCanvas/ElementHost continue to own hit-test, selection, focus and keyboard behavior; Rect does not add a parallel interaction API.
