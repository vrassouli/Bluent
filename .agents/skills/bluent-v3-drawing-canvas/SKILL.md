# Bluent v3 DrawingCanvas — Issue #510 task Skill

> **Unreleased v3 task-branch work.** This Skill applies only to Issue #510 on v3/issue-510-drawing-canvas, targeting bluent-v3. It is not a released consumer package/API. For released 2.x consumers, use the existing Diagram documentation and Bluent consumer Skill.

## Sources of truth

- Issue: https://github.com/vrassouli/Bluent/issues/510
- Canonical v3 reference: ../../../docs/v3/components/drawing-canvas.md
- Design/API contract: ../../../docs/v3/design/DRAWING-CANVAS-DESIGN-AND-API-CONTRACT.md
- Public API/asset inventory: ../../../docs/v3/design/DRAWING-CANVAS-API-ASSET-INVENTORY.md
- Migration ledger: ../../../docs/v3/design/MIGRATION-IMPACT-LEDGER.md, M86
- Evidence: ../../../docs/v3/quality/evidence/issue-510/README.md
- Parent family: Issue #488 / ../../../docs/v3/components/diagram.md
- Fit behavior: Issue #503 / ../../../docs/v3/design/DIAGRAM-FIT-TO-VIEWPORT-DESIGN-AND-API-CONTRACT.md
- Owned Penpot file Bluent v3 Design System, page 108: 9496bca2-43d8-8054-8009-1a980b33a7b6; boards are listed in the design contract.
- Source: src/Bluent.UI.Diagrams/Components/DrawingCanvas.razor(.cs)
- Demo: /components/drawing-canvases, src/Bluent.UI.Demo.Pages/Pages/Components/DrawingCanvases.razor(.cs)
- Tests: tests/RegexSampleGeneratorTest/DiagramRenderSemanticsTests.cs, DrawingCanvasFitToViewportTests.cs, DrawingCanvasConsumerContractTests.cs

## Public API and ownership rules

- Package/namespace: Bluent.UI.Diagrams / Bluent.UI.Diagrams.Components.
- Keep the existing 14 direct parameters exactly: CommandManager, ChildContent, Defs, Tool, Selection, OnToolOperationCompleted, AllowDrag, AllowPan, AllowScale, AllowDelete, AllowOptions, SnapSize, SelectionPadding, and OnSelectionChanged.
- Inherited Id, Class, Style and AdditionalAttributes are not direct DrawingCanvas parameters.
- Existing public runtime surface includes Elements, SelectedElements, Scale, pointer/keyboard events and selection/transform methods. Exact types are in the canonical reference/inventory.
- Consumers compose toolbars, tool pickers, undo/redo, inspectors and persistence outside the canvas. The canvas never renders a toolbar.
- Diagram owns nested graph containers/nodes/connectors. Circle, Line and Rect are sibling primitives; do not duplicate those public contracts.
- AllowDrag and AllowPan are independent; they share the existing pointer dispatcher. AllowScale and AllowDelete register existing internal tools.
- Tool registration belongs to the canvas. Replacing/unregistering a tool and pointer leave/cancel rolls back transient gestures; pointer-up commits. Consumers must detach their own command/tool event subscriptions.
- Do not invent Size, Density, Appearance, Theme, Disabled, Toolbar, Zoom, persistence or graph-node parameters.

## FitToViewport reuse

- DrawingCanvas.FitToViewportAsync(double padding = 32): Task<bool> was delivered by #503 / PR #677 and merged into bluent-v3.
- Reuse the single existing pan/scale transform and ResizeObserver implementation. Do not add another JS module, CSS transform wrapper, fit engine or second renderer.
- Fit is a method, not a parameter or an internally rendered toolbar. Compose a keyboard-focusable native toolbar action with a localized accessible name and a polite result status.
- Empty/unmeasurable canvases may return false; invalid padding throws. A successful fit re-evaluates when the viewport genuinely changes size. User pan/zoom exits auto-fit.

## Accessibility and direction

- Host and SVG surface use named group semantics. Rendered elements are named sequential Tab targets.
- Bounded keyboard support: Tab to surface/elements; Enter select/toggle; Escape clear; Arrow keys nudge movable selected elements (Shift = 10×, using SnapSize or 1); Delete works when enabled and no consumer tool owns the input.
- Do not claim a complete keyboard graph editor, roving focus, connector-specific keyboard editing or a non-visual graph model.
- English and fa-IR accessible strings are owned by DiagramResources; application localization selects CurrentUICulture.
- RTL applies to consumer chrome through logical CSS. Graph x/y coordinates, endpoints and model order do not mirror.
- Forced-colors browser emulation is not native Windows Contrast Themes; AX snapshots are not spoken Narrator/NVDA/VoiceOver verification. Chromium touch emulation is not physical-device touch certification.

## Verification

Run from the repository root:

~~~powershell
dotnet test tests/RegexSampleGeneratorTest/RegexSampleGeneratorTest.csproj --configuration Release --no-restore --filter FullyQualifiedName~DrawingCanvasConsumerContractTests
dotnet test tests/RegexSampleGeneratorTest/RegexSampleGeneratorTest.csproj --configuration Release --no-restore --filter FullyQualifiedName~DrawingCanvasFitToViewportTests
dotnet test tests/RegexSampleGeneratorTest/RegexSampleGeneratorTest.csproj --configuration Release --no-restore --filter FullyQualifiedName~DiagramRenderSemanticsTests
dotnet build src/Bluent.UI.Diagrams/Bluent.UI.Diagrams.csproj --configuration Release --no-restore -warnaserror
dotnet build src/Bluent.UI.Demo.Pages/Bluent.UI.Demo.Pages.csproj --configuration Release --no-restore -warnaserror
python scripts/quality/check_v3_docs_contract.py
python scripts/quality/check_v3_skill_contract.py
python scripts/quality/check_markdown_links.py
~~~

Record the full Release solution build/test and exact-head hosted CI separately from local focused tests and browser evidence. A green build alone is not design/accessibility acceptance.

## Release boundary

All code/docs/Skills/tests stay on v3/issue-510-drawing-canvas; PR base is bluent-v3. Do not merge to Dev/main, change released 2.x assets, publish NuGet, tag, release or deploy. Use Project #5's real Status field: Backlog → Ready → In progress → Review → Done. Done requires acceptance and merge into bluent-v3.
