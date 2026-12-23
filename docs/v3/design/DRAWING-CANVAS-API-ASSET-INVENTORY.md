# DrawingCanvas public API and asset inventory — #510

> Post-merge v3 consumer inventory: Issue #510 was integrated by PR #679 into `bluent-v3` on 2026-12-16 and is closed/Done. This file records the existing public surface; #510 adds no new CLR API and is not a stable 2.x/NuGet release.

## Public component identity

| Item | Verified value |
| --- | --- |
| Component | DrawingCanvas |
| Package | Bluent.UI.Diagrams |
| Namespace | Bluent.UI.Diagrams.Components |
| Source | src/Bluent.UI.Diagrams/Components/DrawingCanvas.razor and .razor.cs |
| Direct parameters | 14; listed below |
| Parent specialization | Diagram (#488) |
| Consumer demo | /components/drawing-canvases |
| Task branch | v3/issue-510-drawing-canvas |
| PR base | bluent-v3 only |

## Existing direct parameters

| Member | CLR type | Default |
| --- | --- | --- |
| CommandManager | Bluent.Core.CommandManager | null |
| ChildContent | Microsoft.AspNetCore.Components.RenderFragment | null |
| Defs | Microsoft.AspNetCore.Components.RenderFragment | null |
| Tool | Bluent.UI.Diagrams.Tools.ITool | null |
| Selection | Bluent.Core.SelectionMode | SelectionMode.None |
| OnToolOperationCompleted | Microsoft.AspNetCore.Components.EventCallback | default |
| AllowDrag | System.Boolean | false |
| AllowPan | System.Boolean | false |
| AllowScale | System.Boolean | false |
| AllowDelete | System.Boolean | false |
| AllowOptions | System.Boolean | false |
| SnapSize | System.Int32 | 0 |
| SelectionPadding | System.Double | 0 |
| OnSelectionChanged | EventCallback<IEnumerable<IDrawingShape>> | default |

Inherited common Id, Class, Style and capture-unmatched AdditionalAttributes are supplied by the Bluent component base classes; they are not part of the 14 direct declarations above.

## Runtime surface and ownership

- Read-only projections: Elements, SelectedElements, Scale.
- Pointer events: PointerCancel, PointerDown, PointerEnter, PointerLeave, PointerMove, PointerOut, PointerOver, PointerUp.
- Other events: MouseWheel, KeyDown, KeyUp.
- Operations: ExecuteCommand, SelectElement, DeselectElement, ClearSelection, ResetScale, ResetPan, ScreenToDiagram (two overloads), DiagramToScreen.
- Existing fit method: FitToViewportAsync(double padding = 32): Task<bool>, introduced by #503 / PR #677. Not a #510 CLR delta.
- Lifecycle: the component implements IDisposable and IAsyncDisposable; the async path disposes the viewport interop instance.

## Source and static-asset inventory

| Concern | Current owner | #510 change |
| --- | --- | --- |
| SVG surface / rendering | Components/DrawingCanvas.razor(.cs) | No runtime renderer change |
| Diagram specialization | Components/Diagram.cs and Elements/Diagram/ | None |
| Drawing model / shapes | Elements/Abstractions/ and Elements/Basic/ | None |
| Tools | Tools/, Tools/Drawings/ | Consumer-facing documentation and demo only |
| Commands | Commands/Basic/ and Commands/Diagram/ | Consumer-owned command history example |
| Selection/element internals | Components/Internals/ | None |
| Fit interop | Interop/DrawingCanvasViewportInterop.cs, wwwroot/fitToViewport.js | Reuse #503 implementation |
| Package styles | Styles/_canvas.scss, Styles/styles.scss, generated wwwroot/bluent.ui.diagrams.css / .min.css | No package stylesheet change |
| Localized accessibility | Resources/DiagramResources.resx, Resources/DiagramResources.fa-IR.resx | Reuse existing English/Persian strings |
| Consumer demo | src/Bluent.UI.Demo.Pages/Pages/Components/DrawingCanvases.razor(.cs) | Add external Fit action/status and responsive layout |
| Demo scoped stylesheet | DrawingCanvases.razor.css | Added by #510 for host reflow |
| Renderer tests | tests/RegexSampleGeneratorTest/DiagramRenderSemanticsTests.cs | Existing tests remain authoritative |
| Fit tests | tests/RegexSampleGeneratorTest/DrawingCanvasFitToViewportTests.cs | Existing #503 suite remains authoritative |
| Consumer contract test | tests/RegexSampleGeneratorTest/DrawingCanvasConsumerContractTests.cs | Added by #510 for public method signature/default |

## Design and migration provenance

- Owned Penpot file: b64f6665-c9ab-80b5-8008-c4ac99d9d000
- Page 108: 9496bca2-43d8-8054-8009-1a980b33a7b6
- Boards: 9496bca2-43d8-8054-8009-1a985091827c, 9496bca2-43d8-8054-8009-1a98543c8a24, 9496bca2-43d8-8054-8009-1a985a427f3a, 9496bca2-43d8-8054-8009-1a995f8b43ad
- Canonical reference: ../components/drawing-canvas.md
- Design contract: DRAWING-CANVAS-DESIGN-AND-API-CONTRACT.md
- Migration: MIGRATION-IMPACT-LEDGER.md, M86
- Task Skill: ../../../.agents/skills/bluent-v3-drawing-canvas/SKILL.md

There is no new public component parameter, method, event, enum, constructor or package dependency in #510. The external toolbar callback uses the existing FitToViewportAsync method supplied by #503. Existing released 2.x assets and consumer documentation remain unchanged.
