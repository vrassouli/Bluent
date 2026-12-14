# Bluent v3 Diagram / DrawingCanvas - task Skill (#488)

> Unreleased task-branch implementation. This Skill applies only to v3/issue-488-diagram, with PR target bluent-v3. Existing 2.x Diagram documentation and the existing 2.x consumer Skill remain authoritative for released Bluent packages. Do not recommend installing or using an unreleased v3 NuGet package.

## Sources of truth

1. [Canonical v3 Diagram / DrawingCanvas reference](../../../docs/v3/components/diagram.md).
2. [Design and API contract](../../../docs/v3/design/DIAGRAM-DESIGN-AND-API-CONTRACT.md).
3. [Public API and asset inventory](../../../docs/v3/design/DIAGRAM-API-ASSET-INVENTORY.md).
4. [Issue #488](https://github.com/vrassouli/Bluent/issues/488) and [one-issue exception recorded in #552](https://github.com/vrassouli/Bluent/issues/552).
5. Owned Penpot file Bluent v3 Design System, page 97, file b64f6665-c9ab-80b5-8008-c4ac99d9d000; exact page and board IDs are in the design/API contract.
6. Source package: src/Bluent.UI.Diagrams/.
7. Demos: /components/diagrams and /components/drawing-canvases.
8. Focused regression tests: tests/RegexSampleGeneratorTest/DiagramRenderSemanticsTests.cs.

## Version and workflow boundaries

- This work is isolated to v3/issue-488-diagram; any task PR targets bluent-v3.
- Do not merge to Dev, main, stable branches or 2.x. Do not publish NuGet packages or deploy.
- The exception applies to #488 only and does not resume the wider post-first-18 Component Lab queue.
- Existing docs/components/diagram.md and docs/components/diagram-shapes.md remain the published 2.x consumer references. Do not rewrite them as v3 guidance.

## Composition and API routing

- Package ID: Bluent.UI.Diagrams.
- UI namespace: Bluent.UI.Diagrams.Components.
- Use DrawingCanvas for general drawing and Diagram for nested graph semantics. Diagram accepts only IDiagramTool.
- DrawingCanvas parameters are listed in the canonical reference. Do not invent Toolbar, Nodes, Connectors, Size, Density, Theme, Zoom or persistence parameters.
- The canvas does not render a toolbar. Compose toolbar buttons, tool selectors, undo/redo and inspector controls outside the canvas.
- Circle, Line and Rect parameters are source-backed and unchanged. They now synchronize later parameter changes into their owned model.
- Model ownership, shape interfaces, diagram containers and commands are documented in the API/asset inventory.
- DiagramConnectorBase is abstract. A consumer domain supplies a concrete connector type and its application-specific constraints.

## Interaction rules

- AllowDrag and AllowPan are independent flags using one shared pointer dispatcher. Drag-only must work with AllowPan=false.
- AllowScale and AllowDelete register the respective built-in internal tools. No public DragTool or DeleteElementsTool type exists.
- Tool registration is owned by the canvas. Tool replacement, disablement and disposal must unregister event handlers exactly once.
- Pointer-up commits; pointerleave, pointercancel and tool unregistration cancel/rollback.
- Cancelled drawing previews, ink strokes, connectors and node previews must not become command-history entries.
- Node size is computed from its original pointer-down origin, so drawing to the left/up does not accumulate geometry drift.
- Consumers provide CommandManager when they need undo/redo; the package does not render command buttons.
- Do not describe the SVG surface as a complete keyboard graph editor. The current implementation exposes a focusable SVG and tool event hooks, but node roving focus, non-visual graph navigation and spoken announcements are not implemented as a complete model.

## Styling, accessibility and RTL

- Canvas host has group semantics; supply a readable aria-label or aria-labelledby through inherited AdditionalAttributes.
- The SVG is focusable and has a focus-visible outline. Forced-colors uses the system Highlight color.
- Graph x/y coordinates and connector endpoints remain invariant under RTL. Surrounding consumer chrome should use logical CSS.
- Use existing theme/focus roles; do not add a global token or promote draft #418 token names.
- A local Chrome smoke on the Release-built demo verified both component routes, named toolbar controls, the named canvas group, semantic selection of Rectangle/Circle and no horizontal overflow at 390×844. This is limited browser evidence, not a full Chrome/Edge/browser matrix or a pointer/touch gesture test. Native OS contrast and spoken screen-reader behavior remain unverified.

## Verified consumer examples

The compiled task-branch demo pages are the current source for Razor usage. See the exact snippets and build status in the canonical reference. The demo toolbar is consumer-owned.

## Verification

Run from the repository root:

~~~powershell
dotnet test tests/RegexSampleGeneratorTest/RegexSampleGeneratorTest.csproj --configuration Release --no-restore --filter FullyQualifiedName~DiagramRenderSemanticsTests
dotnet build src/Bluent.UI.Diagrams/Bluent.UI.Diagrams.csproj --configuration Release --no-restore -warnaserror
dotnet build src/Bluent.UI.Demo.Pages/Bluent.UI.Demo.Pages.csproj --configuration Release --no-restore -warnaserror
python scripts/quality/check_v3_docs_contract.py
python scripts/quality/check_v3_skill_contract.py
python scripts/quality/check_markdown_links.py
~~~

A focused renderer/source test is not a substitute for a real browser test. The local browser smoke is limited to the two demo routes, accessible-name presence, semantic Rectangle/Circle selection and 390×844 horizontal-overflow checks. Record pointer/touch gestures, keyboard-only graph editing, a browser matrix, RTL, native OS contrast, spoken AT and visual design parity as separate evidence classes. At the current checkpoint the focused suite has 12/12 tests and the full test project has 725/725; native AT and full browser/design acceptance remain open.
