# Bluent v3 Line — Issue #537

> Unreleased v3 task work only. Keep this work on `v3/issue-537-line`, targeting `bluent-v3`. Existing 2.x consumers must continue to use the released Diagram Shapes documentation and installed package.

## Sources of truth

- Issue: https://github.com/vrassouli/Bluent/issues/537
- Canonical reference: `docs/v3/components/line.md`
- Design/API contract: `docs/v3/design/LINE-DESIGN-AND-API-CONTRACT.md`
- API/asset inventory: `docs/v3/design/LINE-API-ASSET-INVENTORY.md`
- Parent family: `docs/v3/components/basic-shapes.md` (#489)
- Shared runtime: `docs/v3/components/diagram.md` (#488)
- Evidence: `docs/v3/quality/evidence/issue-537/README.md`
- Source: `src/Bluent.UI.Diagrams/Components/Line.cs`
- Model: `src/Bluent.UI.Diagrams/Elements/Basic/LineElement.cs`
- Demo: `/components/basic-shapes`, `src/Bluent.UI.Demo.Pages/Pages/Components/BasicShapes.razor`
- Focused tests: `tests/RegexSampleGeneratorTest/LineComponentContractTests.cs`

## Public API — preserve exactly

- Required: `X1`, `Y1`, `X2`, `Y2` (`double`, `[EditorRequired]`).
- Optional: `StrokeWidth` (`double?`, null), `Fill` (`string?`, null), `Stroke` (`string?`, null).
- `Line` derives from `ComponentBase`, requires cascading `DrawingCanvas`, implements `IDisposable` and has no additional direct parameters, events, callbacks, enum, public methods, tooltip API or custom render wrapper.
- Do not expose model-only properties such as `IsSelected`, `StrokeDashArray` or drag flags as new parameters. Do not add Line-specific JS, CSS, theme resolver or tokens.
- `EditorRequired` is not runtime validation. Keep numeric/domain validation in the consuming application.

## Ownership and behavior

- `Line` owns one `LineElement`: register at initialization, update that same element on later parameters, remove it on disposal.
- `DrawingCanvas` owns viewport/coordinate transforms, selection collection, pointer/keyboard dispatch, shape query order and tools.
- `ElementHost` owns the named focusable SVG group, accessible label, selection visuals and focus ring. The inner SVG `<line>` is presentational and must not receive its own role, tabindex, ARIA widget state or keyboard listener.
- Coordinates and endpoint order do not mirror under Persian RTL. Light/Dark colors are caller-provided. Forced-colors focus uses shared host system Highlight; the consumer's line stroke is not automatically replaced. The primitive has no own animation, so no reduced-motion behavior should be invented.

## Line hit-testing behavior

`DrawingCanvas.GetShapesAt` projects the pointer onto the finite Line segment, clamps to its endpoints and compares Euclidean distance. Its tolerance is `(12 CSS px / canvasScale) + (max(0, StrokeWidth ?? 1) / 2)`. This gives a stable 12px screen-space slop plus half the SVG stroke, including zero-length lines. Non-finite geometry is rejected, selected-element-first ordering remains, and Circle/Rect retain their previous AABB path. `SelectionPadding` is still selection-handle geometry and is not repurposed for pointer hit tests.

## Demo and verification

The existing `/components/basic-shapes` route exposes all seven direct Line parameters plus live updates, dark-surface and RTL specimens. Do not duplicate the route unless the dedicated design proves a gap.

Run from the repository root:

```powershell
dotnet test tests/RegexSampleGeneratorTest/RegexSampleGeneratorTest.csproj --configuration Release --no-restore --filter FullyQualifiedName~LineComponentContractTests
dotnet test tests/RegexSampleGeneratorTest/RegexSampleGeneratorTest.csproj --configuration Release --no-restore --filter FullyQualifiedName~DiagramRenderSemanticsTests
dotnet build src/Bluent.UI.Diagrams/Bluent.UI.Diagrams.csproj --configuration Release --no-restore -warnaserror
dotnet build src/Bluent.UI.Demo.Pages/Bluent.UI.Demo.Pages.csproj --configuration Release --no-restore -warnaserror
python scripts/quality/check_v3_docs_contract.py
python scripts/quality/check_v3_skill_contract.py
python scripts/quality/check_markdown_links.py
```

Before Review, also run the full Release solution build/test, current-source Chrome/Edge WebAssembly and production-published InteractiveServer browser probes, visual reflow at 390px/desktop, Persian RTL, Light/Dark, forced-colors emulation, focus/selection, console/network and lifecycle. Retain all four 17-check reports and screenshots under docs/v3/quality/evidence/issue-537/runtime/. The current probes verify browser pointer interaction at the default canvas scale; 0.5×/1×/2× tolerance invariance is covered by focused tests. Native OS Contrast Themes and spoken NVDA/Narrator/VoiceOver are distinct checks and must not be claimed unless actually run. The dedicated Penpot page 131 and board IDs are recorded in `docs/v3/design/LINE-DESIGN-AND-API-CONTRACT.md`; all three remain Engineering Design Draft. Verify actual design/runtime parity before Review.

## Release boundary

No merge into `Dev`/`main`/stable, no 2.x source/assets/docs change, no package publication, tag, release or deployment. Done requires accepted PR merge into `bluent-v3` and all acceptance conditions.
