# Bluent v3 Chart Subtitle — Issue #532 task Skill

> Unreleased v3 child-component work for Issue #532. Use only on v3/issue-532-subtitle, targeting bluent-v3. Existing 2.x Chart docs and released packages remain authoritative for shipped consumers.

## Sources of truth

- Issue: https://github.com/vrassouli/Bluent/issues/532
- Parent: https://github.com/vrassouli/Bluent/issues/486
- Canonical reference: docs/v3/components/chart-subtitle.md
- Design/API contract: docs/v3/design/CHART-SUBTITLE-DESIGN-AND-API-CONTRACT.md
- API/asset inventory: docs/v3/design/CHART-SUBTITLE-API-ASSET-INVENTORY.md
- Evidence: docs/v3/quality/evidence/issue-532/README.md
- Review: docs/v3/quality/reviews/issue-532.md
- Migration: M103 in docs/v3/design/MIGRATION-IMPACT-LEDGER.md
- Owned Penpot: Bluent v3 Design System, Page 122 (0d7c2902-eb0f-8016-8009-1dc12fa71d0f), Board #532 · Subtitle anatomy, typography & responsive states (0d7c2902-eb0f-8016-8009-1dc12fbf2029).
- Source: src/Bluent.UI.Charts/Components/Subtitle.cs
- Internal plugin: src/Bluent.UI.Charts/ChartJs/ChartSubtitlePlugin.cs
- Theme integration: src/Bluent.UI.Charts.Scripts/src/ChartJs.ts
- Demo: /components/charts, src/Bluent.UI.Demo.Pages/Pages/Components/Charts.razor
- Focused tests: tests/RegexSampleGeneratorTest/ChartSubtitleRenderSemanticsTests.cs
- Production InteractiveServer fixture: src/Bluent.UI.Demo.SSR/Components/Pages/ChartSubtitleInteractiveServerProbe.razor
- Production runtime runner/probe: scripts/quality/run_v3_chart_subtitle_server.ps1 and scripts/quality/probe_v3_chart_subtitle_server.mjs

## Public API — preserve exactly

Keep the ten direct parameters: Display : bool (default true), required Text : string, nullable Family, Size, Weight, Style, Bottom, Left, Right and Top. Chart remains the required cascading parent. No new CLR parameter, enum, event, callback, Tooltip/visual base, DOM wrapper, role, tabindex, keyboard handler or focus API is introduced.

ChartSubtitlePlugin is internal. Do not document or expose it as a public consumer type. Subtitle is configuration-only and does not render its own markup.

## Ownership and behavior

- Chart owns the canvas, Chart.js instance/options, keyboard and focus model, accessible naming, live announcements and data alternative, theme, RTL and responsive lifecycle.
- Subtitle owns the configuration values for the Chart.js subtitle plugin and its own registration/update/disposal. Use one Subtitle child per Chart (plugin key subtitle).
- OnInitialized validates the cascading Chart and registers the initial plugin.
- OnParametersSet updates the registered plugin in place. Do not append another plugin on parameter changes.
- Dispose removes the current plugin and clears its reference; it must be safe before registration and idempotent.
- Keep the subtitle secondary to the title. The Chart theme adapter uses the Fluent secondary foreground for subtitle while title keeps the primary foreground. Preserve explicit consumer plugin overrides.
- The Chart.js TitleOptions contract used by the subtitle plugin does not expose independent rtl/textDirection options. Do not invent options.
- Do not add an independent DOM node, focus stop, ARIA role or keyboard behavior for the painted subtitle. Canvas accessible naming/data alternatives remain parent/consumer-owned.

## Verification

Run from repository root:

~~~powershell
dotnet test tests/RegexSampleGeneratorTest/RegexSampleGeneratorTest.csproj --configuration Release --no-restore --filter FullyQualifiedName~ChartSubtitleRenderSemanticsTests
dotnet test tests/RegexSampleGeneratorTest/RegexSampleGeneratorTest.csproj --configuration Release --no-restore --filter FullyQualifiedName~ChartCompositionContractTests
dotnet test tests/RegexSampleGeneratorTest/RegexSampleGeneratorTest.csproj --configuration Release --no-restore --filter FullyQualifiedName~ChartCompositionRenderSemanticsTests
powershell -NoProfile -ExecutionPolicy Bypass -File scripts/quality/run_v3_chart_subtitle_server.ps1
dotnet build src/Bluent.UI.Charts/Bluent.UI.Charts.csproj --configuration Release --no-restore -warnaserror
npm run build --prefix src/Bluent.UI.Charts.Scripts
dotnet build src/Bluent.UI.Demo.Pages/Bluent.UI.Demo.Pages.csproj --configuration Release --no-restore -warnaserror
python scripts/quality/check_v3_docs_contract.py
python scripts/quality/check_v3_skill_contract.py
python scripts/quality/check_markdown_links.py
dotnet build Bluent.sln --configuration Release --no-restore -warnaserror
dotnet test Bluent.sln --configuration Release --no-build
~~~

Run a refreshed real Chart browser probe on the exact built bundle. Keep local WebAssembly distinct from production InteractiveServer; keep browser-emulated Forced Colors/Reduced Motion distinct from native OS testing and spoken assistive-technology acceptance. Do not claim human designer approval, pixel parity or native AT/contrast results without performing those checks.

## Release boundary

Keep source, generated JS, docs, tests and Skills on v3/issue-532-subtitle targeting bluent-v3. Do not merge into Dev/main, change 2.x, publish NuGet, tag or deploy. Move Project #5 to Review only when PR and required evidence are ready; Done requires accepted merge into bluent-v3.