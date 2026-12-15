# Diagram / DrawingCanvas - design and API contract (#488)

> Draft engineering contract for the isolated v3 task branch. This is not a stable v3 API or an independent human designer approval.

## 1. Scope and provenance

Issue: [#488](https://github.com/vrassouli/Bluent/issues/488), Epic #416, sequence 61/66.

Implementation branch: v3/issue-488-diagram, created from bluent-v3. Any PR must target bluent-v3.

Owned design: [Bluent v3 Design System, Page 97](https://design.penpot.app/#/view/b64f6665-c9ab-80b5-8008-c4ac99d9d000?page-id=1af586cb-2d33-8029-8009-1788371578b7).

Editable boards:
- Anatomy and public API: 1af586cb-2d33-8029-8009-178837448051
- Interaction states: 1af586cb-2d33-8029-8009-178839c8568a
- Diagram model and connectors: 1af586cb-2d33-8029-8009-17883c6cd89b
- Responsive, direction, themes and accessibility: 1af586cb-2d33-8029-8009-17883ecf7cb2

The page and boards are editable engineering proposals. This review is performed by the delegated AI agent; it is not an independent human design signature or automated pixel-diff certification.

Package: Bluent.UI.Diagrams; source root: src/Bluent.UI.Diagrams/.

## 2. Architecture decisions

### Rendering and ownership

1. Preserve the existing Blazor/SVG implementation. Do not replace it with a bitmap canvas or add a new JavaScript drawing runtime.
2. DrawingCanvas owns the SVG root, model collection, transform state, pointer/wheel/key event dispatch, selection state and internal tool lifecycle.
3. Diagram remains a specialized DrawingCanvas and the root IDiagramElementContainer.
4. Consumers own toolbars, command buttons, data persistence, application-level inspectors and domain semantics. The canvas does not render a toolbar.
5. Circle, Line and Rect are declarative primitive wrappers over model objects; the component owns removal of its model on disposal.

### Drag / pan / zoom

- AllowDrag and AllowPan are independent capabilities. They may share one pointer dispatcher, but the dispatcher must be registered once and choose the correct path according to the flags and current selection.
- Dragging selected shapes changes model geometry through the existing drag command path. Panning changes the viewport transform, not graph geometry.
- Zoom continues to use the existing ScaleTool and point-anchored scale calculations.
- Built-in Delete handling remains gated by AllowDelete.
- No new public mode, tool enum or toolbar parameter is introduced.

### Gesture transaction boundaries

- Pointer-up commits a completed gesture.
- Pointer-cancel, pointer-leave, active-tool replacement and component disposal cancel an in-progress gesture.
- A cancelled drag resets temporary element displacement and viewport pan.
- A cancelled marquee selection does not select elements.
- A cancelled ink stroke or connector removes its preview and temporary references.
- Diagram node drawing adds a provisional preview while moving; the command is recorded only on pointer-up.
- Replacing or unregistering an element drawing tool removes any preview shape it owns.
- Resize/point-update cancellation restores the pre-gesture point.
- Tool registration has one owner in DrawingCanvas; tool removal unregisters its event subscriptions.

### Live primitive parameters

The direct parameter contracts of Circle, Line and Rect remain unchanged. After initialization, OnParametersSet copies changed geometry and appearance parameters into the backing model. Public visual properties on DrawingElementBase notify listeners when updated, so the SVG element host can rerender.

## 3. Design decisions

### Anatomy

The canvas is a bounded host containing a named, focusable SVG `role=group` surface with a concise keyboard description. The SVG contains consumer-owned defs and child content, followed by the transformed group for shape models. Each rendered shape/node/connector group is separately named and keyboard focusable in native sequential Tab order (SVG surface first, then rendered elements); this is not a roving-focus model. AllowOptions may add an absolutely positioned selection-options layer outside the SVG.

### Selection and feedback

- Use the existing selected state and selection stroke model. Do not create a second selection API.
- Keep one selected-element options fragment as the existing composition contract.
- Selected state must not be conveyed by color alone; retain geometry and stroke differences.
- The toolbar remains consumer-owned and is not included in the canvas DOM composition.

### Responsive and direction

- Keep graph coordinates, connectors and node ordering invariant under host RTL direction.
- Use logical CSS sizing constraints on the host. Applications provide a bounded block size.
- Do not mirror the internal coordinate system or reverse connector start/end semantics.
- Test narrow host widths and mixed RTL labels in the actual consumer application.

### Theme and focus

- Use existing theme roles and the current focus role; do not introduce new global tokens or override #418 token governance.
- The SVG focus indicator is a two-pixel visible outline; forced-colors uses the system Highlight value.
- No separate public Theme, Appearance, Size or Density parameter is added.
- The package directly references `Microsoft.Extensions.Localization` for its embedded resource localizer. This is a transitive package dependency, not a new consumer component parameter or CLR API.

## 4. Accessibility contract and boundaries

The host exposes role=group and consumer-provided accessible naming through AdditionalAttributes. The SVG surface is a named group with an aria-description of the active keyboard instructions; each rendered element is a separately focusable role=group with an accessible label (element identity, bounds and selected state) and capability-based aria-keyshortcuts. With selection enabled and no consumer drawing tool active, Enter selects/toggles the focused element, Escape clears selection, arrow keys nudge selected movable elements (Shift uses a 10× step, based on SnapSize or 1), and Delete removes selected elements when AllowDelete is enabled. Movement uses the existing DragElementsCommand history path. Native sequential Tab order is used; there is no roving-focus model or directional graph traversal between nodes.

All SVG/element accessible names, geometry summaries, selection suffixes and keyboard descriptions are localized via embedded `DiagramResources` and `IStringLocalizer<DiagramResources>`. The package ships neutral English resources and a `fa-IR` satellite resource assembly. The existing `AddBluentUI()` service registration calls `AddLocalization()`; consumers select their UI culture through the application localization pipeline. `aria-keyshortcuts` values remain standardized key names, independent of display language.

Consumers are responsible for:
- accessible names for their tool buttons and property controls;
- logical focus order and visible focus on toolbar controls;
- meaningful descriptions of the graph and an alternate non-visual workflow where required;
- an alternate non-visual workflow and keyboard alternatives for operations not covered by the bounded sequential selection/nudge/delete model (for example node creation and connector-specific editing).

Source and renderer evidence do not certify browser accessibility, native OS contrast, screen-reader output or WCAG conformance.

## 5. Public API contract

### DrawingCanvas

Direct parameters: CommandManager, ChildContent, Defs, Tool, Selection, OnToolOperationCompleted, AllowDrag, AllowPan, AllowScale, AllowDelete, AllowOptions, SnapSize, SelectionPadding, OnSelectionChanged.

The parameter types/defaults and event/method inventory are in the API/asset inventory. No direct parameter is added, renamed or removed in this task.

### Diagram

Adds ConnectorMarkerEnd : RenderFragment?. The supplied Tool must implement IDiagramTool.

### Primitives

- Circle: required Cx, Cy, R; optional StrokeWidth, Fill, Stroke.
- Line: required X1, X2, Y1, Y2; optional StrokeWidth, Fill, Stroke.
- Rect: required Width, Height; optional X, Y, Rx, Ry, StrokeWidth, Fill, Stroke.

### Domain extension points

Public element, node, connector, container, model, command and tool interfaces/classes are enumerated in the inventory. DiagramConnectorBase is abstract; there is no public concrete generic connector implementation supplied by the package. Consumers provide concrete domain connector types and their application-specific constraints.

The Components.Internals namespace contains implementation helpers and is not a supported consumer composition surface.

## 6. Demo and asset ownership

- /components/diagrams: Diagram composition, tool selection, undo/redo, node/container/connector drawing.
- /components/drawing-canvases: generic shape drawing, area select, undo/redo, fill/stroke configuration and freehand-to-shape workflow.
- Component package styles: src/Bluent.UI.Diagrams/Styles/styles.scss, _canvas.scss, bundleconfig.json and generated wwwroot/bluent.ui.diagrams.css.
- This package currently has no dedicated diagram JavaScript module, font or image asset.

## 7. Verification status

- Focused renderer/source/localization regression suite: 14/14 passed, including keyboard focus targets/instructions, key bindings, focus lifecycle cleanup, and demo tool-completion wiring.
- Bluent.UI.Diagrams Release build: 0 warnings / 0 errors.
- Bluent.UI.Demo.Pages Release build: 0 warnings / 0 errors.
- NuGet vulnerability feed could not be contacted from the local host (NU1900); this is an environment warning and does not indicate a code/build failure.
- Local Chrome smoke on the Debug demo after the keyboard follow-up: a Rectangle was drawn with the real desktop pointer; the Diagram demo returned to Pointer and enabled Undo. Native CDP keyboard input verified Tab from Pointer → SVG surface → Rectangle group → Enter selection → ArrowRight one-unit nudge → Escape clear → Enter → Delete (the focused group was disposed and focus left it) → Undo restore. The full Release test project passed 757/757; the full Release solution and Debug demo builds passed with 0 warnings / 0 errors; docs contract passed with 0 findings, Skill contract passed (7 files / 0 errors), and 457 Markdown files were link-checked. The earlier Chrome/Edge × Server/WASM compatibility matrix remains 404/404 on its recorded pre-keyboard source SHA. This is not directional graph traversal, spoken screen-reader verification, a full browser matrix for the keyboard changes, physical touch testing or WCAG certification.
- Directional graph traversal, connector-specific keyboard editing, spoken assistive technology, physical touch, and pixel-diff review remain unverified. Earlier responsive/RTL and native Windows High Contrast evidence remains recorded separately; this follow-up does not claim WCAG certification.

## 8. Compatibility and release isolation

No component parameter name or type is intentionally changed. The behavioral fixes are additive/corrective:
- drag works when AllowDrag=true without also enabling pan;
- event tools are registered and unregistered by one owner;
- cancellation rolls back previews and temporary transforms;
- primitive wrappers apply changed parameters after first render;
- visual model property setters notify their element hosts.

All changes are limited to v3/issue-488-diagram. Existing 2.x docs, packages, stable branches and deployments remain unchanged. No v3 NuGet publication is authorized by this issue.

## 9. Change log

- 2026-12-13: one-issue exception for #488 recorded in #552.
- 2026-12-14: source-grounded Penpot proposal, API audit, implementation fixes and limited local Chrome/mobile smoke evidence recorded; complete browser and final acceptance gates remain open.
