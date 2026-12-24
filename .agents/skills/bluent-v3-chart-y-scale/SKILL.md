# Bluent v3 Chart YScale — Issue #536

> Completed and merged into bluent-v3 via PR #714 on 2026-12-19 (merge commit fcbe99d94831a6f7374b6ca12440d90ca3e30e25; final head 6804b17b365d7a377ecaab84e69a6b0660c83870). Issue #536 is Closed and Project #5 is Done. This remains unreleased v3 integration work; existing 2.x Chart docs and released packages remain authoritative for shipped consumers.

## Sources of truth

- Issue: https://github.com/vrassouli/Bluent/issues/536
- Parent composition: `docs/v3/components/chart-composition.md` (#486)
- Sibling XScale contract: `docs/v3/components/chart-x-scale.md` (#535)
- Canonical reference: `docs/v3/components/chart-y-scale.md`
- Design/API: `docs/v3/design/CHART-Y-SCALE-DESIGN-AND-API-CONTRACT.md`
- Inventory: `docs/v3/design/CHART-Y-SCALE-API-ASSET-INVENTORY.md`
- Migration: M113
- Penpot: Bluent v3 Design System, Page 129; Board A `e930738c-cbbf-8074-8009-1ef245231d9f`, Board B `e930738c-cbbf-8074-8009-1ef2bb25b19b`.
- Source: `src/Bluent.UI.Charts/Components/YScale.cs`, `Scale.cs`, `ChartJs/ChartScale.cs`.
- Parent/runtime: `src/Bluent.UI.Charts/Components/Chart.cs`, `src/Bluent.UI.Charts/ChartJs/ChartJs.cs`, `src/Bluent.UI.Charts.Scripts/src/ChartJs.ts`.
- Demo/editor: `/components/charts`, `Charts.razor`, `DynamicChartBuilder.razor`.
- Tests: `tests/RegexSampleGeneratorTest/YScaleRenderSemanticsTests.cs`.
- Production InteractiveServer: `ChartYScaleInteractiveServerProbe.razor`, `run_v3_chart_y_scale_server.ps1`, `probe_v3_chart_y_scale_server.mjs`.
- Production WebAssembly: `ChartYScaleInteractiveWebAssemblyProbe.razor`, `run_v3_chart_y_scale_wasm.ps1`, `probe_v3_chart_y_scale_wasm.mjs`.

## Public API — preserve exactly

Keep inherited `Display : bool = true` and `Text : string? = null`. `Chart` is the required cascading parent. YScale declares no extra parameter, event, callback, binding, markup or standalone role. Preserve the ChartScale constructor, getters and serialized option shape; mutation setters remain internal. Do not add tick/formatter/step/min/max/reverse/type/position APIs or YScale-specific assets.

## Lifecycle and ownership

- `OnInitialized` validates Chart and registers one ChartScale for key `y`.
- `OnParametersSet` mutates the same registered scale; do not remove/re-add it.
- Non-empty axis title updates in place. Empty/null omits the optional title; later text restores it.
- Dispose unregisters once, is safe before initialization and idempotent.
- Reject a second YScale on one Chart because Chart.js scale keys are unique. One XScale and one YScale may coexist.
- Chart owns canvas, Chart.js update/disposal, accessible naming, keyboard navigation/focus, live announcements, semantic data alternative, theme, RTL and responsive sizing.

## Data and direction

Scatter uses existing `ChartType.Scatter` and `ScatterData<TX,TY>` X/Y values. Dataset owns the point sequence; YScale presents the vertical numeric axis. Higher numeric values map nearer the top and the source order is not sorted/reversed by YScale. RTL changes text/layout direction only, never numeric domain direction or point order. Do not invent unsupported `rtl`/`textDirection` axis options.

## Demo and evidence

The main Charts demo includes vertical title/default/dynamic visibility, dark theme, Persian RTL and numeric Scatter cases. DynamicChartBuilder exposes the existing Y title and visibility properties without adding YScale API. Dedicated production probes inspect actual `Chart.js options.scales.y`, in-place updates, pixel mapping, numeric observation sequence, RTL, keyboard/ARIA ownership, semantic table, 320px reflow and browser errors in both Server and WebAssembly modes. Hosted Chrome/Edge WebAssembly job is `yscale-webassembly-536`.

## Validation

```powershell
dotnet test tests/RegexSampleGeneratorTest/RegexSampleGeneratorTest.csproj -c Release --no-restore --filter FullyQualifiedName~YScaleRenderSemanticsTests
powershell -NoProfile -ExecutionPolicy Bypass -File scripts/quality/run_v3_chart_y_scale_server.ps1
powershell -NoProfile -ExecutionPolicy Bypass -File scripts/quality/run_v3_chart_y_scale_wasm.ps1 -Browser Edge
powershell -NoProfile -ExecutionPolicy Bypass -File scripts/quality/run_v3_chart_y_scale_wasm.ps1 -Browser Chrome
dotnet build src/Bluent.UI.Charts/Bluent.UI.Charts.csproj -c Release --no-restore -warnaserror
dotnet build src/Bluent.UI.Demo.Pages/Bluent.UI.Demo.Pages.csproj -c Release --no-restore -warnaserror
dotnet build src/Bluent.UI.Demo.SSR/Bluent.UI.Demo.SSR.csproj -c Release --no-restore -warnaserror
python scripts/quality/check_v3_docs_contract.py
python scripts/quality/check_v3_skill_contract.py
python scripts/quality/check_markdown_links.py
dotnet build Bluent.sln -c Release --no-restore -warnaserror
dotnet test Bluent.sln -c Release --no-build --no-restore
git diff --check
```

Do not claim native OS Contrast Themes or spoken screen-reader acceptance unless actually performed. Browser forced-colors emulation and Chromium accessibility inspection are not native OS/AT verification.

## Release boundary

This task is complete and merged into bluent-v3. Do not merge into Dev/main, publish NuGet, tag, release or deploy. No v2.x source/docs/assets were changed.
