# Bluent v3 Colors — Issue #530 task Skill

Use this Skill only for the isolated Colors child work in Issue #530 on `v3/issue-530-colors`, targeting `bluent-v3`. The component is unreleased v3 work. Existing 2.x Chart/Gauge documentation remains authoritative for released consumers.

## Sources of truth

- Issue: https://github.com/vrassouli/Bluent/issues/530
- Parent Chart: `docs/v3/components/chart-composition.md` and `.agents/skills/bluent-v3-chart/SKILL.md`
- Dataset: `docs/v3/components/chart-dataset.md` and `.agents/skills/bluent-v3-chart-dataset/SKILL.md`
- Canonical Colors reference: `docs/v3/components/colors.md`
- Design/API contract: `docs/v3/design/COLORS-DESIGN-AND-API-CONTRACT.md`
- API/asset inventory: `docs/v3/design/COLORS-API-ASSET-INVENTORY.md`
- Evidence: `docs/v3/quality/evidence/issue-530/README.md`
- Review: `docs/v3/quality/reviews/issue-530.md`
- Migration: `docs/v3/design/MIGRATION-IMPACT-LEDGER.md`, M98
- Owned design: Bluent v3 Design System, file `b64f6665-c9ab-80b5-8008-c4ac99d9d000`, page 119, board IDs in the design/API contract.
- Component source: `src/Bluent.UI.Charts/Components/Colors.cs`
- Plugin source: `src/Bluent.UI.Charts/ChartJs/ChartColorsPlugin.cs`
- Theme/runtime source: `src/Bluent.UI.Charts.Scripts/src/ChartJs.ts`
- Demo: `/components/charts`, `src/Bluent.UI.Demo.Pages/Pages/Components/Charts.razor`
- Focused tests: `tests/RegexSampleGeneratorTest/ChartColorsRenderSemanticsTests.cs`

## Public API and ownership

- `Colors` has no direct `[Parameter]` properties. It is an invisible declarative child of `Chart` and consumes a cascading `ChartJs` parent.
- Initialization registers one `ChartColorsPlugin(true)` with key `colors`. Disposal removes the plugin; failed initialization and repeated disposal must not throw during cleanup.
- Do not add a palette, color, theme, `forceOverride`, focus, ARIA, callback or event parameter.
- Do not conflate this Chart.js component with `Gauge.Colors`; Gauge remains a separate SVG component.
- Chart owns canvas, theme observation, responsive sizing, RTL text direction, Forced Colors, reduced motion, keyboard navigation, ARIA/live region and JS lifecycle. Colors adds no DOM, Tab stop or keyboard/ARIA behavior.

## Runtime precedence

- Keep Chart.js 4.6.3 Colors plugin default `forceOverride = false` behavior. If any dataset, chart options, chart elements or global Chart.js defaults explicitly define a border/background color, the automatic colorizer does not run for that chart. Do not partially auto-color the remaining datasets and do not replace explicit values.
- With the opt-in enabled and no explicit colors, derive the palette from that canvas's existing Fluent theme tokens. Do not mutate global `Chart.defaults`; multiple charts may have different theme scopes.
- Ordinary dataset controllers consume one palette entry per series (opaque border and 0.5-opacity background). Pie/doughnut consume opaque entries per data item; polar area consumes translucent entries per item.
- Forced Colors uses system color keywords; non-color distinctions may still be needed for dense data. Keep RTL data order unchanged; parent Chart handles legend/tooltip direction. Parent Chart retains reduced-motion and responsive behavior.
- The no-Colors path is unchanged. `DefaultColors` and `Gauge.Colors` are separate APIs.

## Validation

Run from repository root:

```powershell
npm run build --prefix src/Bluent.UI.Charts.Scripts
dotnet test tests/RegexSampleGeneratorTest/RegexSampleGeneratorTest.csproj --configuration Release --no-restore --filter FullyQualifiedName~ChartColorsRenderSemanticsTests
dotnet test tests/RegexSampleGeneratorTest/RegexSampleGeneratorTest.csproj --configuration Release --no-restore --filter FullyQualifiedName~ChartComposition
dotnet build src/Bluent.UI.Charts/Bluent.UI.Charts.csproj --configuration Release --no-restore -warnaserror
dotnet build src/Bluent.UI.Demo.Pages/Bluent.UI.Demo.Pages.csproj --configuration Release --no-restore -warnaserror
python scripts/quality/check_v3_docs_contract.py
python scripts/quality/check_v3_skill_contract.py
```

Also run the full Release solution build/test, `npm audit`, refreshed chart gallery CDP probe and a dedicated Colors-specific runtime matrix in Chrome/Edge, plus published Production InteractiveServer coverage and exact-head GitHub Actions. Browser-emulated Forced Colors is not native Windows Contrast Themes. Do not claim spoken Narrator/NVDA/VoiceOver, designer approval or pixel-diff acceptance without actually performing them.

## Branch and release boundary

All source, generated JS, demo, docs, tests, Skill and evidence remain on `v3/issue-530-colors` targeting `bluent-v3`. Do not merge into `Dev`, `main` or stable 2.x; do not publish stable NuGet packages, tags or deployments. Advance the real Project #5 Status to Review only when PR/evidence/CI are ready; Done only after accepted merge into `bluent-v3`.
