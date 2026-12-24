# Bluent v3 Chart composition — task Skill

> **Merged into the unreleased v3 integration branch.** PR [#651](https://github.com/vrassouli/Bluent/pull/651) merged into `bluent-v3` on 2026-12-14 as `85e5e738f621c4ab854ef463054d15f0195084b5`; final PR head `384e8f48ec592115e9e1f39ec0ee85fd8d70c3cd` passed 11/11 hosted workflows. The v3 NuGet package is not released; existing 2.x Chart/Gauge docs remain authoritative for released consumers.

## Sources of truth

- Issue: https://github.com/vrassouli/Bluent/issues/486
- Parent: https://github.com/vrassouli/Bluent/issues/416
- Canonical reference: docs/v3/components/chart-composition.md
- Design/API contract: docs/v3/design/CHART-COMPOSITION-DESIGN-AND-API-CONTRACT.md
- Evidence: docs/v3/quality/evidence/issue-486/README.md
- Migration ledger: docs/v3/design/MIGRATION-IMPACT-LEDGER.md, M73
- Owned Penpot: Bluent v3 Design System, file b64f6665-c9ab-80b5-8008-c4ac99d9d000, page 95.
- Source: src/Bluent.UI.Charts/
- TypeScript: src/Bluent.UI.Charts.Scripts/src/
- Demo: /components/charts

## API boundary

Preserve the existing consumer API:

- Chart.ChildContent
- Dataset<TKey,TValue>.Data, ChartType, Label, BorderColor, BackgroundColor, BorderWidth, BorderRadius, BorderSkipped, Smooth and FillTarget
- Legend.Position and Display
- Title and Subtitle: Display, Text, Family, Size, Weight, Style, Bottom, Left, Right and Top
- Tooltip.Enabled
- Scale.Display and Text, inherited by XScale and YScale
- Colors has no direct parameters
- Gauge remains a separate SVG component with its existing FormatValue, StartAngle, EndAngle, Radius, Min, Max, HideValue, GaugeClass, DialClass, ValueDialClass, ValueClass, ViewBox, Colors, Value and DisableAnimation parameters

Do not add a dataset key, chart type, drilldown, export/editing API or new global theme tokens in this issue.

## Runtime rules

- Snapshot each Dataset enumerable once in OnParametersSet and retain the matching CultureInfo for key serialization and lookup.
- Chart.MergeOrderedLists is a stable topological merge. Report conflicting labels when a cycle exists.
- Blazor child order is the emitted dataset order.
- Reconcile JavaScript datasets by chart type plus label when possible; positional fallback is required for missing/duplicate labels under the current API.
- Explicit dataset colours and Chart.js options override per-canvas Fluent 2 defaults.
- Derive Chart.js legend/tooltip rtl and textDirection from canvas computed direction; preserve explicit consumer overrides.
- Do not mutate global Chart.defaults; charts can coexist in different theme scopes.
- Keep Chart.js instance, MutationObserver, media listeners, module reference and DotNetObjectReference cleanup deterministic.
- Do not infer that canvas aria-label exposes plotted values. Provide a data table or textual alternative.
- Charts are keyboard navigable: canvas receives a focus stop and shortcut description; arrows select points/series, Home/End jump, Escape clears, and a polite live region announces series/category/value. Handle focus that occurs before interop initialization by announcing when listeners attach to an already-active canvas. Dispose listeners and restore only attributes added by the chart.
- Keep category and data order stable in RTL; only legend/tooltip text direction follows the host direction.
- Gauge is not Chart.js; do not change its initialization contract in this issue.

## Validation

Run from repository root:

~~~powershell
npm run build --prefix src/Bluent.UI.Charts.Scripts
npm audit --prefix src/Bluent.UI.Charts.Scripts
dotnet test tests/RegexSampleGeneratorTest/RegexSampleGeneratorTest.csproj --configuration Release --no-restore --filter FullyQualifiedName~ChartCompositionContractTests
dotnet build src/Bluent.UI.Charts/Bluent.UI.Charts.csproj --configuration Release --no-restore -warnaserror
dotnet build src/Bluent.UI.Demo.Pages/Bluent.UI.Demo.Pages.csproj --configuration Release --no-restore -warnaserror
python scripts/quality/check_v3_docs_contract.py
python scripts/quality/check_v3_skill_contract.py
~~~

Run `node scripts/quality/probe_v3_chart_composition.mjs http://127.0.0.1:5089` against the exact built bundle and a refreshed Debug Demo host before Review. It checks keyboard Tab entry/exit, Arrow/Home/End/Escape navigation and live announcements (including the Target series), the 4-column sortable companion data table, live trend-summary recalculation, the Gauge SVG separately from Chart.js, LTR/RTL and dark/light themes, interaction controls, 320px reflow, browser-emulated Forced Colors and Reduced Motion. The 2026-12-14 refreshed local run is 43/43, including Dynamic PropertyEditor builder interactions. Keep this local WebAssembly run distinct from a production InteractiveServer matrix and native OS tests. Never claim spoken AT, native Contrast Themes, pixel-diff certification or designer sign-off unless actually performed.

## Branch and status

All code, docs, Skills, generated JS and tests remain on v3/issue-486-chart-composition or a task branch based on bluent-v3. Do not merge to Dev/main, publish stable NuGet packages or deploy. Project #5 advances to Review only after PR and evidence are ready, and to Done only after acceptance and merge into bluent-v3.


## Demo companion-data contract

- The Revenue mixed-chart demo composes exactly three ordered series: Actual, Forecast and Target. Each series-order branch must include one Target Dataset, never zero or two.
- The separate HTML alternative has Month, Actual, Forecast and Target columns. Each heading is a native sort button and the owning header exposes `aria-sort`; values sort ascending/descending without changing Chart.js data order.
- A concise polite live summary is calculated from the same Actual/Forecast data and recalculated when Update data replaces all three series.
- The local Edge CDP chart-gallery probe checks the 4-column table, both sort directions, summary updates and Target keyboard navigation. Current demo/probe result: **43/43**.
- This is demo composition. Do not add a public Chart parameter/API for table sorting or trend-summary behavior.
- `DynamicChartBuilder.razor` is a demo-only `PropertyEditor` composition. The chart preview and semantic table derive from one editable settings model; chart-level properties, series, and category/value points update immediately. Series collection Add/Remove/Reorder remains within the existing PropertyEditor/CommandManager behavior, with shared Undo/Redo and Reset controls. The local Edge probe verifies title edits, data-point edits, chart-type selection, Add and Undo/Redo. Do not promote this sample model into a public Chart editing API.
- The Builder design source is the dedicated Penpot Page 95 board `cc9c0965-9d7a-8047-8009-18685736dba2` in file `b64f6665-c9ab-80b5-8008-c4ac99d9d000`. Keep the desktop Demo composition at `col-xl-4` / `col-xl-8`; its default Actual/Forecast/Target six-month values and semantic table match the board. The board status records delegated AI review only, not independent human sign-off or pixel-diff certification.

## Responsive canvas sizing

- `Chart` renders a dedicated shrinkable `bui-chart-container`; the canvas retains its consumer attributes and gains `bui-chart-canvas`.
- Keep canvas `max-inline-size: 100%`. Preserve the default aspect ratio with `block-size: auto` when consumer `Style` does not specify `height` or `block-size`. An explicit consumer height is marked with `data-bui-chart-custom-height="true"` and remains authoritative.
- Theme MutationObserver must ignore style changes limited to Chart.js layout properties (`width`, `height`, `display`, `box-sizing`), but continue to observe genuine style/class/theme changes. Chart.js itself owns its responsive ResizeObserver; avoid adding duplicate global resize listeners.
- The compatibility browser probe checks actual canvas bounds against the parent at 200% and 400% root-font scaling, not just document scroll width.

## Merge reconciliation (2026-12-23)

PR #651 is merged into `bluent-v3` as `85e5e738f621c4ab854ef463054d15f0195084b5`. The final PR head `384e8f48ec592115e9e1f39ec0ee85fd8d70c3cd` passed 11/11 hosted workflow runs. Historical branch-specific wording below describes the original task execution, not an open PR. The source remains unreleased as a NuGet package.
