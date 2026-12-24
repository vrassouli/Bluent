# Bluent v3 Chart Dataset — Issue #509 task Skill

> **Completed and integrated:** implementation, delegated AI review and acceptance are complete. PR [#674](https://github.com/vrassouli/Bluent/pull/674) was squash-merged into `bluent-v3` as commit `2d301902ce10d0020589700a09dfc692c8f0c009`; PR [#675](https://github.com/vrassouli/Bluent/pull/675) merged the completion Skill follow-up as `c315fa9f83ae0bfdc7a01317d1c1336e0fda5592`. Issue [#509](https://github.com/vrassouli/Bluent/issues/509) is closed and Project #5 Status is `Done`. The task branch has been deleted. This is v3 integration work, not a stable 2.x or NuGet release. Existing 2.x Chart documentation and packages remain authoritative for released consumers.

## Sources of truth

- Issue: https://github.com/vrassouli/Bluent/issues/509
- Parent family: https://github.com/vrassouli/Bluent/issues/486
- Canonical reference: `docs/v3/components/chart-dataset.md`
- Design/API contract: `docs/v3/design/CHART-DATASET-DESIGN-AND-API-CONTRACT.md`
- API/asset inventory: `docs/v3/design/CHART-DATASET-API-ASSET-INVENTORY.md`
- Evidence: `docs/v3/quality/evidence/issue-509/README.md`
- Migration: `docs/v3/design/MIGRATION-IMPACT-LEDGER.md`, M81
- Owned Penpot file: **Bluent v3 Design System**, file `b64f6665-c9ab-80b5-8008-c4ac99d9d000`, Page 104 `98b14eb3-7de9-80c9-8009-19e1a4fed67a`.
- Editable boards: anatomy `98b14eb3-7de9-80c9-8009-19e1caae74d6`; API/lifecycle `98b14eb3-7de9-80c9-8009-19e1cd04669e`; states/direction/acceptance `98b14eb3-7de9-80c9-8009-19e1d1f6c178`.
- Source: `src/Bluent.UI.Charts/Components/Dataset.cs`; parent `src/Bluent.UI.Charts/Components/Chart.cs`.
- Demo: `/components/charts`, `src/Bluent.UI.Demo.Pages/Pages/Components/Charts.razor`.
- Focused tests: `tests/RegexSampleGeneratorTest/ChartDatasetRenderSemanticsTests.cs`.

## API boundary

Preserve the current source-defined direct parameters exactly:

- `Data`: required `IEnumerable<KeyValuePair<TKey,TValue>>`.
- `ChartType`: `ChartType.Bar` default.
- `Label`, `BorderColor`, `BackgroundColor`: nullable strings default null.
- `BorderWidth`, `BorderRadius`: nullable integers default null.
- `BorderSkipped`, `Smooth`: Boolean default false.
- `FillTarget`: nullable `FillTarget` default null.

`Dataset<TKey,TValue>` inherits directly from `ComponentBase`, not the shared Bluent visual base. It does not inherit the Tooltip or `Id`/`Class`/`Style`/`AdditionalAttributes` surface. `Chart` is a cascading parent reference. Dataset implements `IDisposable`; Dispose unregisters it. No child content, standalone markup, event, callback, two-way binding or Dataset-specific JS module exists.

Never invent a dataset key/ID parameter, new ChartType, drilldown, export/editing, streaming/provider, event, global theme token or independent Dataset visual state in #509.

## Runtime ownership

- Dataset validates it is nested in Chart. On each parameter set it captures `CultureInfo.CurrentCulture`, snapshots the Data enumerable once, then registers with Chart.
- Keys are converted to strings under that captured culture; use deterministic, non-colliding keys across series.
- The Chart parent merges category ordering constraints with its stable topological merge. Preserve first-seen order for unconstrained keys and keep its cycle diagnostics. Issue #411's ordering concern is parent-owned and already addressed under #486; Dataset must not implement a second sort.
- Dataset projection uses the parent's shared key sequence. Missing keys emit `default(TValue)`; duplicate serialized keys keep the first value (`TryAdd`).
- Blazor declaration order determines emitted series order. Parameter refresh repositions a registered Dataset as dictated by its parent's child render sequence; disposal removes it.
- Chart.js reconciliation uses chart type + usable label, with positional fallback for unlabelled/duplicate-label series under this API.
- Chart owns all canvas, Chart.js, legend/tooltip, keyboard, ARIA/live-region, theme, RTL text direction, forced-colors, reduced-motion, responsive and JS disposal behavior.

## Accessibility and visuals

Dataset itself is invisible and not keyboard interactive. Do not add focus, role, ARIA, pointer/keyboard handling or DOM wrapper to it. Chart owns the canvas focus/keyboard/live announcement contract. Consumers still need an equivalent HTML table or text alternative; canvas accessible naming does not expose plotted values.

Preserve category/data sequence in RTL; only parent legend/tooltip text direction follows the canvas direction. Persian text/data keys must be considered under the culture captured at parameter set. The parent owns all visual/theme/forced-colors/reduced-motion/responsive rules. The owned Page 104 boards are engineering design proposals and not human designer approval or pixel-diff certification.

## Demo contract

The Charts showcase's “Dataset key alignment” section composes two datasets with different month keys and Bar/Line types. Use nullable values to demonstrate missing categories as gaps, include a semantic HTML table and keep data updates parent-driven. Do not claim the table's visible category order is derived independently unless it is connected to the exact Chart merge output.

## Validation

Run from repository root:

```powershell
dotnet test tests/RegexSampleGeneratorTest/RegexSampleGeneratorTest.csproj --configuration Release --no-restore --filter FullyQualifiedName~ChartDatasetRenderSemanticsTests
dotnet test tests/RegexSampleGeneratorTest/RegexSampleGeneratorTest.csproj --configuration Release --no-restore --filter FullyQualifiedName~ChartCompositionContractTests
dotnet build src/Bluent.UI.Charts/Bluent.UI.Charts.csproj --configuration Release --no-restore -warnaserror
dotnet build src/Bluent.UI.Demo.Pages/Bluent.UI.Demo.Pages.csproj --configuration Release --no-restore -warnaserror
npm run build --prefix src/Bluent.UI.Charts.Scripts
npm audit --prefix src/Bluent.UI.Charts.Scripts
python scripts/quality/check_v3_docs_contract.py
python scripts/quality/check_v3_skill_contract.py
python scripts/quality/check_markdown_links.py
```

Run a live browser probe against a fresh Debug Demo host after building the exact task head. Cover the Dataset key-alignment visual, missing/null cells, update behavior, canvas parent sizing, LTR/RTL, Light/Dark, 320px, zoom, keyboard, accessibility live region, forced-colors and reduced-motion behavior (the last cases are inherited from Chart). Keep WebAssembly separate from production-published InteractiveServer. Do not claim native Windows Contrast Themes, native screen-reader speech, physical-device behavior, or pixel-diff design acceptance unless directly performed.

## Completion record — 2026-12-15

- PR [#674](https://github.com/vrassouli/Bluent/pull/674) was squash-merged into `bluent-v3` as `2d301902ce10d0020589700a09dfc692c8f0c009` (47 successful checks, 3 conditional skips, 0 failed).
- PR [#675](https://github.com/vrassouli/Bluent/pull/675) merged the documentation-only Skill completion follow-up as `c315fa9f83ae0bfdc7a01317d1c1336e0fda5592` (38 successful checks, 3 conditional skips, 0 failed).
- Final task head: `0b47f5c0e51432b7adb3a1f6099bb18b4f6ab1e6`.
- Issue [#509](https://github.com/vrassouli/Bluent/issues/509) is closed as completed; Bluent Project #5 Status is **Done**.
- The task branch was deleted locally and remotely. Dev01 is clean on `bluent-v3`.
- Exact-head hosted PR CI: **47 successful, 3 skipped, 0 failed**. The merge-commit push workflow `Trigger Bluent v3 demo deployment` completed successfully.
- Local verification and retained evidence are recorded under `docs/v3/quality/evidence/issue-509/README.md` and `AI-REVIEW-2026-12-15.md`.
- Known evidence limits remain explicit: production-published InteractiveServer matrix, native Windows Contrast Themes, spoken Narrator/NVDA/VoiceOver, independent human design sign-off and pixel-diff certification were not performed and are not claimed.

## Release boundary

The task is complete on the unreleased `bluent-v3` integration line only. This task did not authorize merging into `Dev`, `main` or stable/release branches, publishing stable NuGet packages, tagging a stable release or deploying a production release. Existing 2.x consumer documentation and packages remain authoritative for released consumers. Do not use this task Skill as a 2.x consumer guide.
