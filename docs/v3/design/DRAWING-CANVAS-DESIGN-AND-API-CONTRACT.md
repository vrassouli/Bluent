# DrawingCanvas design and API contract — Issue #510

> **Status: AI-reviewed engineering proposal.** The design boards are editable Penpot artifacts, not an independent human designer sign-off or pixel-diff baseline. This task is isolated to v3/issue-510-drawing-canvas and targets bluent-v3; it is unreleased.

## Design provenance

Owned design source: **Bluent v3 Design System**, Penpot file b64f6665-c9ab-80b5-8008-c4ac99d9d000.

- Page 108 — DrawingCanvas #510: 9496bca2-43d8-8054-8009-1a980b33a7b6
- Anatomy and API board: 9496bca2-43d8-8054-8009-1a985091827c
- Interaction and state matrix: 9496bca2-43d8-8054-8009-1a98543c8a24
- Responsive, accessibility, RTL and lifecycle board: 9496bca2-43d8-8054-8009-1a985a427f3a
- Visual states and sizing board: 9496bca2-43d8-8054-8009-1a995f8b43ad

[Open the editable DrawingCanvas #510 Penpot page](https://design.penpot.app/#/view/b64f6665-c9ab-80b5-8008-c4ac99d9d000?page-id=9496bca2-43d8-8054-8009-1a980b33a7b6).

The design references the earlier #494 public-component inventory page 39 and the Diagram family page 97 (#488) without reusing those pages as the implementation design. The boards explicitly separate the standalone SVG canvas from Diagram's nested graph model and the sibling Circle/Line/Rect primitives.

## Product intent and Fluent 2 relationship

DrawingCanvas is a Bluent drawing extension, not a stock Fluent control. Fluent 2 alignment is expressed through the surrounding consumer UI: clear hierarchy, named native toolbar buttons, keyboard focus visibility, logical layout, inherited theme roles and responsive reflow. The canvas remains an SVG surface with model-backed drawing elements; the design does not introduce a new toolbar, inspector or styling API inside it.

The proposal keeps the component's existing source-backed public surface. It avoids inventing Size, Density, Appearance, Theme, Disabled, Toolbar, Zoom, persistence or graph-node parameters.

## Existing API contract

The authoritative declaration is src/Bluent.UI.Diagrams/Components/DrawingCanvas.razor.cs. Direct parameters remain:

CommandManager?, ChildContent, Defs, Tool, Selection, OnToolOperationCompleted, AllowDrag, AllowPan, AllowScale, AllowDelete, AllowOptions, SnapSize, SelectionPadding, and OnSelectionChanged.

Exact types/defaults, inherited attributes, runtime events/methods and consumer snippet are recorded in [the canonical DrawingCanvas reference](../components/drawing-canvas.md).

## Composition and ownership decisions

1. DrawingCanvas owns its SVG root, model collection, selection/hit-testing, transform, internal tool registration and viewport operations.
2. The application owns the toolbar, drawing-tool picker, undo/redo controls, inspector, persistence and domain-specific command policy.
3. Diagram (#488) remains the specialized nested graph API; do not add Diagram containers/connectors to DrawingCanvas as a second public model.
4. Circle, Line and Rect (#489) remain sibling primitive wrappers.
5. Drag and pan are independent flags; both share one dispatcher. Pointer-up commits; pointer cancellation, leave and tool replacement cancel transient work.
6. Fit-to-viewport is the existing #503 FitToViewportAsync(double padding = 32) API, merged by PR #677. #510 consumes it and does not fork its JS module or geometry logic.
7. No public CLR change is planned or required for #510.

## Visual and behavior states

| State | Contract and fixture |
| --- | --- |
| Empty / idle | Focusable named SVG host; no implicit toolbar. |
| Selection | Single or multiple model selection according to SelectionMode. |
| Active tool | Consumer ITool owns cursor/preview; replacement unregisters the previous tool. |
| Drag | Moves selected drawing model elements only when AllowDrag is enabled. |
| Pan | Moves the viewport on the non-drag gesture path when AllowPan is enabled. |
| Scale | Existing built-in scale tool when AllowScale is enabled. |
| Delete | Existing built-in delete tool and supported keyboard operation when AllowDelete is enabled. |
| Cancel | Pointer leave/cancel or tool unregister rolls back transient gesture state. |
| History | Completed commands use the supplied CommandManager; toolbar buttons are external. |

## Responsive, RTL, theme and accessibility contract

- The host receives its block size from its parent and remains shrinkable in the inline axis. The standalone showcase uses a bounded viewport-relative height and reflows its inspector on compact screens.
- RTL changes consumer chrome through logical layout; drawing coordinates and connector geometry do not mirror.
- The component consumes existing theme and focus styling. It does not define a new appearance/density vocabulary or global token.
- The surface and drawing elements retain named group semantics and keyboard targets; the supported editing model is sequential and bounded, not a complete keyboard graph editor.
- English and fa-IR resource coverage remains package-owned. Consumer toolbars must use localized accessible names.
- Forced-colors browser emulation is useful regression evidence but is not a substitute for a native Windows contrast session. Chromium accessibility snapshots do not prove spoken Narrator/NVDA/VoiceOver output.
- Reduced-motion verification must distinguish actual component motion from host/browser emulation; no animation-dependent interaction is introduced by this consumer-contract task.

## Implementation parity checklist

- [x] Four editable issue-specific Penpot boards exist on owned page 108.
- [x] API and component ownership are audited against the source, #488 and #503.
- [ ] External Fit toolbar action and polite status message compile and run in /components/drawing-canvases.
- [ ] Responsive consumer chrome is verified at 320, 390, 768 and desktop widths.
- [ ] LTR and Persian RTL retain identical graph-space element coordinates.
- [ ] Light/Dark, keyboard focus, forced-colors and reduced-motion evidence is recorded with exact environment boundaries.
- [ ] Build, tests, docs/Skill contracts and exact-head hosted CI are green.

The review record must name the exact commit and list evidence separately by source, build, renderer tests, browser, OS contrast and assistive technology. Do not represent this engineering proposal as human design approval or a pixel-diff certification.
