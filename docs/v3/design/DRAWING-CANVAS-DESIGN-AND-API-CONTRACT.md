# DrawingCanvas design and API contract — Issue #510

> **Implementation accepted and integrated:** PR #679 merged Issue #510 into `bluent-v3` on 2026-12-16 as `a977683bdd739f70815edd193cd18b286afac841` (final PR head `fb5fbeaff9ab1b9ab217c1b32ab3c7976d632adb`). Issue #510 is closed and Project #5 Status is `Done`. Penpot boards remain editable AI-authored engineering proposals, not independent human designer sign-off or a pixel-diff baseline. This is unreleased v3 integration.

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
- [x] External Fit toolbar action and polite status message compile and run in `/components/drawing-canvases` (Edge Debug WebAssembly probe, 9/9).
- [x] Responsive consumer chrome is verified at 320, 390, 768 and desktop widths (Edge viewport emulation).
- [x] LTR and Persian RTL retain identical graph-space element coordinates (the Edge probe compares model bounds before/after RTL).
- [x] A named/focusable SVG host is present; browser-emulated forced-colors and reduced-motion queries activate (Edge probe, 9/9).
- [ ] Light/Dark parity and visible focus-ring appearance are verified with retained visual evidence; these were not demonstrated by the M86 browser report.
- [x] Build, focused/full tests, docs/Skill contracts and exact-head hosted CI are green (PR #679: 51 successful, 3 conditional skips, 0 failed).

The review record must name the exact commit and list evidence separately by source, build, renderer tests, browser, OS contrast and assistive technology. Do not represent this engineering proposal as human design approval or a pixel-diff certification.
## Post-merge disposition and current Issue #424 verification (2026-12-23)

- PR #679 final head `fb5fbeaff9ab1b9ab217c1b32ab3c7976d632adb`; merged into `bluent-v3` as `a977683bdd739f70815edd193cd18b286afac841` on 2026-12-16. Exact-head hosted CI: **51 successful, 3 conditional skips, 0 failed**. Issue #510 closed 2026-12-16; Project #5 Status is `Done`.
- The retained Edge Debug WebAssembly probe is **9/9**, with zero runtime exceptions. JSON/PNG are retained under `docs/v3/quality/evidence/issue-510/runtime/` and copied byte-for-byte to `docs/v3/quality/evidence/issue-424/runtime/m86-drawing-canvas/`.
- Current #424 task head at revalidation: `a3f2208c458622a95fcbc4bad583e7fc81a8fae2`. Focused DrawingCanvas consumer/Fit/renderer tests: **23/23**; `Bluent.UI.Diagrams` and Demo.Pages Release builds: **0 warnings / 0 errors**.
- Source attribution since PR #679 merge: `DrawingCanvas.razor.cs` later changed under #537 (Line segment hit-testing); `DrawingCanvases.razor` later changed under #421 (demo route/API coverage). Neither change is attributed to #510. The #510 task itself does not add a new public DrawingCanvas CLR parameter or package dependency.
- Native Windows Contrast Themes, spoken Narrator/NVDA/VoiceOver, physical-device touch, independent human designer sign-off and pixel-diff certification are not claimed. Forced-colors/reduced-motion and viewport widths are browser emulation. The separate Light/Dark and visible focus-ring matrix remains unchecked above.