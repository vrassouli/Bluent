# Bluent v3 Chart XScale — Issue #535

> Unreleased v3 Chart child. Use only on v3/issue-535-xscale, targeting bluent-v3. Existing 2.x Chart documentation and released packages remain authoritative for shipped consumers.

## Sources of truth

- Issue: https://github.com/vrassouli/Bluent/issues/535
- Parent: #486; historical dynamic-scale concern: #411
- Canonical reference: docs/v3/components/chart-x-scale.md
- Parent composition: docs/v3/components/chart-composition.md
- Design/API: docs/v3/design/CHART-X-SCALE-DESIGN-AND-API-CONTRACT.md
- Inventory: docs/v3/design/CHART-X-SCALE-API-ASSET-INVENTORY.md
- Evidence/review: docs/v3/quality/evidence/issue-535/README.md, docs/v3/quality/reviews/issue-535.md
- Migration: M110
- Penpot: Bluent v3 Design System, Page 128 (0d68bf3d-d0b1-80ec-8009-1ea47151342b), Board A 0d68bf3d-d0b1-80ec-8009-1ea47b3497cf, Board B 0d68bf3d-d0b1-80ec-8009-1eb3653b3bcd
- Source: src/Bluent.UI.Charts/Components/XScale.cs, Scale.cs, YScale.cs, ChartJs/ChartScale.cs
- Parent/runtime: src/Bluent.UI.Charts/Components/Chart.cs, src/Bluent.UI.Charts.Scripts/src/ChartJs.ts
- Showcase: /components/charts, Charts.razor; live editor: DynamicChartBuilder.razor
- Tests: tests/RegexSampleGeneratorTest/XScaleRenderSemanticsTests.cs
- Production InteractiveServer fixture/runner/probe: ChartXScaleInteractiveServerProbe.razor, run_v3_chart_x_scale_server.ps1, probe_v3_chart_x_scale_server.mjs
- Production WebAssembly fixture/runner/probe: ChartXScaleInteractiveWebAssemblyProbe.razor, run_v3_chart_x_scale_wasm.ps1, probe_v3_chart_x_scale_wasm.mjs

## Public API — preserve exactly

Keep inherited Display : bool = true and Text : string? = null. Chart is the required cascading parent. XScale declares no extra parameter, event, callback, binding or markup. Preserve ChartScale constructor/getters and serialized option shape; mutation setters remain internal while the existing public getters are preserved. Do not add tick/formatter/step/min/max/reverse/type/position APIs or XScale-specific assets.

## Lifecycle and ownership

- OnInitialized validates Chart and registers one ChartScale for key x.
- OnParametersSet mutates the same registered scale; do not remove/re-add it.
- A non-empty axis title is updated in place; empty/null omits the optional title. Dispose unregisters once and is idempotent.
- Reject a second XScale on one Chart because Chart.js scale keys are unique. YScale retains key y and shares the lifecycle.
- Chart owns canvas, Chart.js update/disposal, naming, keyboard/focus, active point/live region, semantic data alternative, theme, RTL, responsive sizing, Forced Colors and Reduced Motion.
- The Chart.js adapter must reconcile JS-owned tabindex, aria-keyshortcuts, keyboard help and live status nodes after each configuration update. Reconciliation is idempotent (no duplicate listeners/nodes) and preserves the current keyboard point. This is required because InteractiveWebAssembly rerenders can remove JS-owned canvas attributes even while the Chart.js instance remains alive.

## Data and direction

Dataset and Chart own category keys/order. Scatter uses existing ChartType.Scatter and ScatterData<TX,TY> X/Y values; XScale only presents/configures the horizontal axis. RTL must not reverse source/category/numeric order. Do not invent unsupported rtl/textDirection options.

## Verification

~~~powershell
dotnet test tests/RegexSampleGeneratorTest/RegexSampleGeneratorTest.csproj --configuration Release --no-restore --filter FullyQualifiedName~XScaleRenderSemanticsTests
dotnet test tests/RegexSampleGeneratorTest/RegexSampleGeneratorTest.csproj --configuration Release --no-restore --filter FullyQualifiedName~ChartCompositionContractTests
dotnet test tests/RegexSampleGeneratorTest/RegexSampleGeneratorTest.csproj --configuration Release --no-restore --filter FullyQualifiedName~ChartCompositionRenderSemanticsTests
powershell -NoProfile -ExecutionPolicy Bypass -File scripts/quality/run_v3_chart_x_scale_server.ps1
powershell -NoProfile -ExecutionPolicy Bypass -File scripts/quality/run_v3_chart_x_scale_wasm.ps1 -Browser Edge
npm ci --prefix src/Bluent.UI.Charts.Scripts --no-audit --no-fund
npm run build --prefix src/Bluent.UI.Charts.Scripts
# Verify generated dist/bluent.ui.charts.js equals the shipped wwwroot bundle; node --check both ESM and UMD bundles.
dotnet build src/Bluent.UI.Charts/Bluent.UI.Charts.csproj --configuration Release --no-restore -warnaserror
dotnet build src/Bluent.UI.Demo.Pages/Bluent.UI.Demo.Pages.csproj --configuration Release --no-restore -warnaserror
npm run build --prefix src/Bluent.UI.Charts.Scripts
python scripts/quality/check_v3_docs_contract.py
python scripts/quality/check_v3_skill_contract.py
python scripts/quality/check_markdown_links.py
dotnet build Bluent.sln --configuration Release --no-restore -warnaserror
dotnet test Bluent.sln --configuration Release --no-build --no-restore
git diff --check
~~~

The production InteractiveServer and WebAssembly probes independently verify adapter input and actual Chart.js options.scales.x across initial, hidden, changed-title and restored states on the same adapter/chart. Both Persian RTL fixtures check computed canvas direction, keyboard/accessibility ownership, numeric point order, Persian semantic table and narrow sizing. The hosted XScale WebAssembly job runs in Chrome and Edge; each passes 12/12 direct assertions, including deliberate DOM reconciliation and keyboard metadata recovery. The hosted Chrome job also runs the TypeScript/Vite build and checks that the generated ESM bundle exactly matches the shipped static web asset. Browser-emulated preferences are not native OS/AT acceptance.

## Release boundary

Keep source, tests, docs, Skill and evidence on v3/issue-535-xscale, with PR target bluent-v3. Do not merge to Dev/main, modify 2.x, publish NuGet, tag or deploy. Project #5 moves to Review only after PR and exact-head evidence are ready; Done requires accepted merge into bluent-v3.
