# Bluent v3 Chart Legend - Issue #531 task Skill

> Use on v3/issue-531-legend only; PR targets bluent-v3. Unreleased v3 work. Existing 2.x Chart documentation remains authoritative for shipped consumers.

## Sources of truth

- Issue: https://github.com/vrassouli/Bluent/issues/531
- Parent Chart: Issue #486 and docs/v3/components/chart-composition.md.
- Canonical child reference: docs/v3/components/chart-legend.md.
- Design/API contract: docs/v3/design/CHART-LEGEND-DESIGN-AND-API-CONTRACT.md.
- API/asset inventory: docs/v3/design/CHART-LEGEND-API-ASSET-INVENTORY.md.
- Evidence: docs/v3/quality/evidence/issue-531/README.md.
- Review record: docs/v3/quality/reviews/issue-531.md.
- Migration: M100 in docs/v3/design/MIGRATION-IMPACT-LEDGER.md.
- Owned Penpot Page 120: 82f1b79f-7e4f-80f1-8009-1d44a7f7d6e1.
- Boards: anatomy/API 82f1b79f-7e4f-80f1-8009-1d452ed1c106; states/lifecycle 82f1b79f-7e4f-80f1-8009-1d453246715f; accessibility/RTL/responsive 82f1b79f-7e4f-80f1-8009-1d45397db61a.

## Non-negotiable API and behavior

- Preserve exactly two direct parameters: Position : Position (default Bottom) and Display : bool (default true).
- Values are the existing Top, Right, Bottom, Left enum.
- Requires cascading Chart parent; outside Chart throws InvalidOperationException.
- Keep Legend configuration-only. No DOM wrapper, child fragment, inherited visual/Tooltip surface, callback, role, tabindex, keyboard or focus API.
- Use exactly one Legend child per Chart. ChartOptions keys plugins by unique legend.
- OnParametersSet removes the old plugin then registers a replacement. Dispose removes the current plugin.
- With Display=false, nullable Position is omitted from JSON.
- Chart owns canvas, Chart.js, keyboard/focus/live-region, accessible naming/data table, RTL, theme, Forced Colors, Reduced Motion and responsive resize.
- Canvas-drawn legend is not a DOM list; entries gain no independent Tab/keyboard stops. Do not claim spoken AT or native contrast themes based on browser AX or emulation.

## Demo and validation

The existing Charts showcase binds Position and Display and exercises all four positions, show/hide and dynamic replacement. Dynamic Chart Builder exposes these values through its demo-only property editor. Do not add duplicate public API.

Run:
- dotnet test tests/RegexSampleGeneratorTest/RegexSampleGeneratorTest.csproj -c Release --no-restore --filter FullyQualifiedName~ChartLegendRenderSemanticsTests
- dotnet test tests/RegexSampleGeneratorTest/RegexSampleGeneratorTest.csproj -c Release --no-restore --filter FullyQualifiedName~ChartCompositionContractTests
- dotnet test tests/RegexSampleGeneratorTest/RegexSampleGeneratorTest.csproj -c Release --no-restore --filter FullyQualifiedName~ChartCompositionRenderSemanticsTests
- dotnet build src/Bluent.UI.Charts/Bluent.UI.Charts.csproj -c Release --no-restore -warnaserror
- dotnet build src/Bluent.UI.Demo.Pages/Bluent.UI.Demo.Pages.csproj -c Release --no-restore -warnaserror
- python scripts/quality/check_v3_docs_contract.py
- python scripts/quality/check_v3_skill_contract.py
- python scripts/quality/check_markdown_links.py

Run the Chart browser probe and Chrome/Edge WebAssembly/production InteractiveServer matrix for four positions, visibility, live parameter updates, narrow reflow, RTL, Light/Dark, browser-emulated Forced Colors and Reduced Motion. Keep browser emulation, native OS contrast and spoken AT evidence separate.

## Release boundary

Do not edit released 2.x sources/docs/assets, merge to Dev/main, publish NuGet, tag or deploy. Done requires acceptance and merge into bluent-v3.