# Issue #538 — Rect evidence

> Evidence for unreleased v3/issue-538-rect. Only checks actually run are marked passed.

- Issue #538; parent #488; family #489; branch v3/issue-538-rect; target bluent-v3.
- Owned Penpot: Bluent v3 Design System, Page 134 b771bf23-01dd-805a-8009-1fbbd52eca5f; boards b771bf23-01dd-805a-8009-1fbbd558f7b2, b771bf23-01dd-805a-8009-1fbc33d79b58, b771bf23-01dd-805a-8009-1fbc3627e86a. Still DRAFT. Geometry board inspected readable; anatomy board duplicate caption; accessibility board lower cards need spacing. No human sign-off or pixel-diff certification.

## Source fix
ElementSelection.HandlePointUpdaterSelect captures pointer-down position in diagram coordinates using Canvas.ScreenToDiagram(e.ToClientPoint()). Previously _startPoint was initialized on first move, dropping movement between pointer-down and first move. Shared IHasUpdatablePoints fix, not Rect-only API.

## Focused tests — passed
Command: dotnet test tests/RegexSampleGeneratorTest/RegexSampleGeneratorTest.csproj --configuration Release --no-restore --filter FullyQualifiedName~RectResizeInteractionTests
Result: **7/7 passed**, 0 failed, 0 skipped. Coverage: four corners, opposite-anchor preservation, positive dimensions, independent axis collapse guard, inclusive bounds/outside points, original pointer-down origin over first and subsequent moves. git diff --check passed at this checkpoint.

## Existing baseline
DiagramRenderSemanticsTests covers exact nine Rect parameters, SVG/model geometry, nullable X/Y and same-instance updates. /components/basic-shapes already covers all nine params, live update, selection, Dark and RTL.

## Remaining gates
Focused DiagramRenderSemantics tests; Bluent.UI.Diagrams and Demo.Pages Release builds; full Release solution build/test; docs/Skills/Markdown/public inventory; live Chrome/Edge WebAssembly and production InteractiveServer resize, 320/390px, Persian RTL, Light/Dark, keyboard/focus/disposal; Penpot Board 1/3 polish; exact-head hosted CI. Native OS Contrast Themes and spoken screen-reader sessions have not been run and are not claimed.
## Live Debug WebAssembly browser evidence — 2026-12-20

Host: Bluent.UI.Demo Debug WebAssembly DevServer at http://127.0.0.1:5081/components/basic-shapes, Edge on Dev01. This is a live Debug WASM browser check, not production deployment or production-published InteractiveServer acceptance.

- The route rendered with actual Bluent styles and CSS assets.
- UI Automation exposed the main rectangle as a named focusable SVG group. Enter selected it and exposed the four shared corner handles.
- A real bottom-right pointer drag moved the pointer by 12×12 desktop logical pixels. The accessible group name changed from Rectangle, x 182, y 38, width 95, height 112, selected to Rectangle, x 182, y 38, width 107, height 124, selected. This verifies that the initial pointer movement is included in the resized geometry; model width and height each increased by 12.
- The Dark theme toggle changed the live page to the dark surface; the Rect remained readable and its caller-supplied light fill / blue stroke remained intact.
- The RTL toggle moved the application chrome to RTL. The main canvas group moved to the opposite side of the shell while the Rect model retained x=182, y=38, width=107, height=124; diagram geometry was not mirrored.
- No runtime error was visible in the checked UIA/render path. This was a targeted manual browser check, not an exhaustive console/network telemetry run.

## Remaining runtime/design boundaries

The production-published InteractiveServer browser matrix is not yet run. A separate SSR route response was inspected but is not counted as interactive acceptance. 320px/390px viewport and native OS Contrast Themes / spoken screen-reader sessions have not been verified for #538. Penpot Page 134 remains DRAFT: Board 1 duplicate caption and Board 3 spacing cleanup remain open. Keep Issue #538 In progress until those design and runtime gates, final review and exact-head hosted CI are complete.