# Bluent v3 Chart Title — Issue #533 task Skill

> Unreleased v3 child-component work. Use only on `v3/issue-533-title`, targeting `bluent-v3`. Existing 2.x Chart documentation and released packages remain authoritative for shipped consumers.

## Sources of truth

- Issue: https://github.com/vrassouli/Bluent/issues/533
- Parent: https://github.com/vrassouli/Bluent/issues/486
- Reference: `docs/v3/components/chart-title.md`
- Design/API contract: `docs/v3/design/CHART-TITLE-DESIGN-AND-API-CONTRACT.md`
- API/asset inventory: `docs/v3/design/CHART-TITLE-API-ASSET-INVENTORY.md`
- Evidence/review: `docs/v3/quality/evidence/issue-533/README.md`, `docs/v3/quality/reviews/issue-533.md`
- Migration: M104 in `docs/v3/design/MIGRATION-IMPACT-LEDGER.md`
- Penpot: Bluent v3 Design System, Page 123 (`0d68bf3d-d0b1-80ec-8009-1e70f5fd1448`), Board `#533 · Title anatomy, typography & behavior` (`0d68bf3d-d0b1-80ec-8009-1e70f61ec9e1`).
- Source: `src/Bluent.UI.Charts/Components/Title.cs`
- Existing plugin helper: `src/Bluent.UI.Charts/ChartJs/ChartTitlePlugin.cs`
- Theme integration: `src/Bluent.UI.Charts.Scripts/src/ChartJs.ts`
- Demo: `/components/charts`, `src/Bluent.UI.Demo.Pages/Pages/Components/Charts.razor`
- Tests: `tests/RegexSampleGeneratorTest/ChartTitleRenderSemanticsTests.cs`

## Public API — preserve exactly

Keep the ten direct parameters: `Display : bool` (default true), required `Text : string`, nullable `Family`, `Size`, `Weight`, `Style`, `Bottom`, `Left`, `Right` and `Top`. `Chart` remains the required cascading parent. Do not add a new CLR parameter, enum, event, callback, DOM wrapper, role, tabindex, keyboard handler or focus API.

`ChartTitlePlugin` is already a public CLR helper and registered polymorphic ChartPlugin type. Preserve its current visibility and JSON property shape; it is not another Razor parameter or a new registration API.

## Ownership and behavior

- `Title` is a configuration-only Chart.js child; it renders no independent markup.
- `Chart` owns the canvas, Chart.js serialization/update, accessible name, keyboard/focus/live region, data alternative, theme, direction and responsive lifecycle.
- `Title` owns title plugin values and registration/update/disposal. Use one Title child per Chart (plugin key `title`).
- `OnInitialized` validates the cascading Chart and registers one plugin.
- `OnParametersSet` validates the Chart and updates the registered plugin in place; never append another plugin.
- `Dispose` removes the plugin safely, clears the reference and is idempotent, including before registration.
- Title is visually primary; Subtitle stays secondary. Existing theme defaults and consumer plugin override precedence remain unchanged.
- Do not add alignment, position, direction/RTL, role, focus or keyboard parameters. Do not reorder data/categories in RTL.

## Verification

```powershell
dotnet test tests/RegexSampleGeneratorTest/RegexSampleGeneratorTest.csproj --configuration Release --no-restore --filter FullyQualifiedName~ChartTitleRenderSemanticsTests
dotnet test tests/RegexSampleGeneratorTest/RegexSampleGeneratorTest.csproj --configuration Release --no-restore --filter FullyQualifiedName~ChartCompositionContractTests
dotnet test tests/RegexSampleGeneratorTest/RegexSampleGeneratorTest.csproj --configuration Release --no-restore --filter FullyQualifiedName~ChartCompositionRenderSemanticsTests
powershell -NoProfile -ExecutionPolicy Bypass -File scripts/quality/run_v3_chart_title_server.ps1
powershell -NoProfile -ExecutionPolicy Bypass -File scripts/quality/run_v3_chart_title_gallery.ps1
dotnet build src/Bluent.UI.Charts/Bluent.UI.Charts.csproj --configuration Release --no-restore -warnaserror
dotnet build src/Bluent.UI.Demo.Pages/Bluent.UI.Demo.Pages.csproj --configuration Release --no-restore -warnaserror
python scripts/quality/check_v3_docs_contract.py
python scripts/quality/check_v3_skill_contract.py
python scripts/quality/check_markdown_links.py
dotnet build Bluent.sln --configuration Release --no-restore -warnaserror
dotnet test Bluent.sln --configuration Release --no-build
```

The production-published `InteractiveServer` fixture and Edge CDP probe are `src/Bluent.UI.Demo.SSR/Components/Pages/ChartTitleInteractiveServerProbe.razor`, `scripts/quality/run_v3_chart_title_server.ps1` and `scripts/quality/probe_v3_chart_title_server.mjs` (**11/11**). The `/components/charts` gallery probe runs on the actual WebAssembly Demo host via `scripts/quality/run_v3_chart_title_gallery.ps1` and `scripts/quality/probe_v3_chart_title_gallery.mjs` (**42/42**). Do not use `Demo.SSR` for that gallery route because its shared `Routes` component is static SSR. Keep browser-emulated Forced Colors/Reduced Motion separate from native OS tests; do not infer spoken AT acceptance from Chromium AX roles.

## Release boundary

Keep source, tests, docs and Skills on `v3/issue-533-title`, targeting `bluent-v3`. Do not merge into `Dev`/`main`, change 2.x, publish NuGet, tag or deploy. Project #5 moves to Review only when PR and required evidence are ready; Done requires accepted merge into `bluent-v3`.
