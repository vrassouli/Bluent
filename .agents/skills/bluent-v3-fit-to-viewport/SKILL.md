# Bluent v3 DrawingCanvas FitToViewport — Issue #503 task Skill

> **Completed and merged into `bluent-v3` via PR #677 on 2026-12-16 (merge commit `fb100dd6810bcbd98de43d40929ccce9d7d51cc7`).** Issue #503 is Closed and Project #5 is Done. This is integrated but unreleased v3 work; the existing 2.x Diagram docs and consumer Skill remain authoritative for released packages.

## Sources of truth

- Issue: https://github.com/vrassouli/Bluent/issues/503
- Parent implementation: Issue #488, merged by PR #650 into bluent-v3.
- Canonical reference: docs/v3/components/diagram.md.
- Design/API contract: docs/v3/design/DIAGRAM-FIT-TO-VIEWPORT-DESIGN-AND-API-CONTRACT.md.
- API/asset inventory: docs/v3/design/DIAGRAM-API-ASSET-INVENTORY.md.
- Compiled CLR compatibility review: docs/v3/design/DIAGRAM-API-MIGRATION-REVIEW-503.md.
- Migration: docs/v3/design/MIGRATION-IMPACT-LEDGER.md, M128.
- Evidence: docs/v3/quality/evidence/issue-503/README.md.
- Owned Penpot file Bluent v3 Design System, page 97; Fit board 98b14eb3-7de9-80c9-8009-1a0ff0321426.
- Source: src/Bluent.UI.Diagrams/Components/DrawingCanvas.razor(.cs).
- JS interop: src/Bluent.UI.Diagrams/Interop/DrawingCanvasViewportInterop.cs and src/Bluent.UI.Diagrams/wwwroot/fitToViewport.js.
- Demo: /components/diagrams.
- Tests: tests/RegexSampleGeneratorTest/DrawingCanvasFitToViewportTests.cs.

## Public contract

- Add only DrawingCanvas.FitToViewportAsync(double padding = 32): Task<bool>.
- Padding is a finite non-negative CSS-pixel inset.
- Method requires an interactive measurable SVG element; empty/unmeasurable or unusably large content returns false; invalid padding throws ArgumentOutOfRangeException.
- Fit writes the existing _scale and _pan values. Never add an outer CSS transform, another renderer or a Runner-only workaround.
- ScreenToDiagram and DiagramToScreen remain the inverse pointer transform.
- Bounds include root/nested diagram and boundary elements, strokes, connector start/end/waypoints and default marker extents.
- Nested traversal uses reference identity to avoid repeated/cyclic model references.
- A successful Fit observes the SVG viewport with ResizeObserver and re-fits on real size changes. Explicit pan/zoom exits auto-fit; invoking Fit again re-enables it.
- Module, observer and DotNet callback reference are disposed with the canvas; handle disconnected InteractiveServer circuit teardown.
- The canvas does not add toolbar UI. Consumers compose a native, keyboard-focusable, touch-operable button with an accessible name.

## Verification

Run:
~~~powershell
dotnet test tests/RegexSampleGeneratorTest/RegexSampleGeneratorTest.csproj --configuration Release --no-restore --filter FullyQualifiedName~DrawingCanvasFitToViewportTests
dotnet build src/Bluent.UI.Diagrams/Bluent.UI.Diagrams.csproj --configuration Release --no-restore -warnaserror
dotnet build src/Bluent.UI.Demo.Pages/Bluent.UI.Demo.Pages.csproj --configuration Release --no-restore -warnaserror
node --check src/Bluent.UI.Diagrams/wwwroot/fitToViewport.js
python scripts/quality/check_v3_docs_contract.py
python scripts/quality/check_v3_skill_contract.py
python scripts/quality/check_markdown_links.py
dotnet run --project scripts/quality/v3_compiled_inventory/V3CompiledInventory.csproj -c Release -- . --check-contracts
python scripts/quality/test_v3_compiled_contract.py -v
~~~

Before changing docs/v3/inventory/public-component-contracts.json, generate a temporary candidate with --write-contracts --contracts-path and compare every Components and SharedBaseContracts entry. Record the exact approved issue-owned delta in DIAGRAM-API-MIGRATION-REVIEW-503.md; only then use the repository generator to update the canonical snapshot and update aggregate-count regression tests.

The full exact-head browser matrix must cover desktop/mobile viewport sizes, resize after Fit, explicit pan/zoom exit and reactivation, RTL, keyboard access and touch emulation. Do not claim physical-device touch or spoken screen-reader acceptance from Chromium emulation. Do not claim human design approval or screenshot pixel-diff certification from the engineering proposal.

Do not edit 2.x consumer docs, stable Dev/main, publish NuGet packages or deploy.

## Final integration closeout — 2026-12-16

- Issue #503 is Closed; GitHub Project #5 Status is Done.
- PR #677 merged into `bluent-v3` at 05:15:12 UTC.
- Final PR head: `08098436694eb3bf77608759117c48e95b0f8062`.
- Merge commit: `fb100dd6810bcbd98de43d40929ccce9d7d51cc7`.
- Exact-final-head hosted workflows: 9/9 successful.
- Real Compatibility Browsers: 27/30 jobs successful, 3 unrelated conditional skips, 0 failures.
- Hosted Release tests: 817/817; build 0 warnings / 0 errors.
- Current #424 focused DrawingCanvasFitToViewportTests: 6/6.
- Generic Edge/WASM compatibility job: 101/101; dedicated Fit Edge/WASM feature probe: 12/12. Only Edge/WASM has a dedicated Fit-specific report; do not generalize to Chrome or Server.
- Page 97 Penpot board remains ENGINEERING PROPOSAL, not human sign-off or pixel-diff certification.
- No physical touch, native Windows contrast or spoken AT acceptance is claimed.
- The v3 extension remains unreleased; no Dev/main/2.x/NuGet/stable-release/deployment change occurred.
