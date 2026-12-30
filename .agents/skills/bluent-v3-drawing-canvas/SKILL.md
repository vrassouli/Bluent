# Bluent v3 DrawingCanvas — Issue #510 task Skill

> **Completed and integrated:** PR [#679](https://github.com/vrassouli/Bluent/pull/679) merged into `bluent-v3` on 2026-12-16 (final PR head `fb5fbeaff9ab1b9ab217c1b32ab3c7976d632adb`, merge commit `a977683bdd739f70815edd193cd18b286afac841`). Issue [#510](https://github.com/vrassouli/Bluent/issues/510) is closed and Project #5 Status is `Done`. This is unreleased v3 integration, not a stable 2.x or NuGet release. For released 2.x consumers, use the existing Diagram documentation and Bluent consumer Skill.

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

Historical task branch `v3/issue-510-drawing-canvas` was merged into `bluent-v3` by PR #679. This completed issue does not authorize changes to Dev/main or released 2.x assets, NuGet publication, tagging, stable release or deployment. Any follow-up requires a separately scoped issue and branch.
## Completion record — 2026-12-23 audit

- PR #679 final head `fb5fbeaff9ab1b9ab217c1b32ab3c7976d632adb`; merged into `bluent-v3` as `a977683bdd739f70815edd193cd18b286afac841` on 2026-12-16.
- Exact-head hosted CI: **51 successful, 3 conditional skips, 0 failed**. Issue #510 closed on 2026-12-16; Project #5 Status is `Done`.
- Current Issue #424 revalidation at task head `a3f2208c458622a95fcbc4bad583e7fc81a8fae2`: DrawingCanvasConsumerContractTests + DrawingCanvasFitToViewportTests + DiagramRenderSemanticsTests **23/23**; Diagrams and Demo.Pages Release builds **0 warnings / 0 errors**.
- Retained Edge Debug WASM probe **9/9**, zero runtime exceptions; exact JSON/PNG copied to the Issue #424 M86 evidence folder.
- Full Release solution build on the same task head: **0 warnings / 0 errors**; full Release solution tests: **1108/1108**, 0 failed / 0 skipped. Light/Dark and visible focus-ring visual parity remain unverified; native OS contrast and spoken AT are not claimed.
- Post-merge code changes in `DrawingCanvas.razor.cs` belong to #537 Line hit-testing; showcase changes in `DrawingCanvases.razor` belong to #421. They are not attributed to #510.