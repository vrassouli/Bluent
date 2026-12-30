# Chart composition (v3 · Issue #486)

> **Integrated into the unreleased `bluent-v3` branch.** PR [#651](https://github.com/vrassouli/Bluent/pull/651) merged on 2026-12-14 as `85e5e738f621c4ab854ef463054d15f0195084b5`. This v3 reference describes integrated source, not a released NuGet package. Existing 2.x Chart/Gauge docs remain authoritative for released consumers.

> The independent public `Dataset<TKey,TValue>` child is documented separately in the [Chart Dataset reference](chart-dataset.md) and Issue #509; this page remains the parent Chart composition contract.

## Package and source

- Package: Bluent.UI.Charts
- Component namespace: Bluent.UI.Charts.Components
- Supporting namespace: Bluent.UI.Charts.ChartJs
- C# source: src/Bluent.UI.Charts/
- TypeScript source: src/Bluent.UI.Charts.Scripts/src/
- Published script: src/Bluent.UI.Charts/wwwroot/bluent.ui.charts.js
- Demo: /components/charts — src/Bluent.UI.Demo.Pages/Pages/Components/Charts.razor
- Issue: #486, parent Epic #416
- Design contract: ../design/CHART-COMPOSITION-DESIGN-AND-API-CONTRACT.md
- Migration entry: ../design/MIGRATION-IMPACT-LEDGER.md, M73
- Evidence: ../quality/evidence/issue-486/README.md
- Task Skill: ../../../.agents/skills/bluent-v3-chart/SKILL.md

## Public Blazor component surface

| Component | Direct parameters / behavior |
|---|---|
| Chart | ChildContent. Renders an HTML canvas and owns its Chart.js instance. Inherits the Bluent component attributes surface. |
| Dataset<TKey,TValue> | Required Data (IEnumerable<KeyValuePair<TKey,TValue>>); ChartType (Bar default); Label; BorderColor; BackgroundColor; BorderWidth; BorderRadius; BorderSkipped; Smooth; FillTarget. |
| [Legend](chart-legend.md) | Position (Bottom default); Display (true default); one Legend child per Chart. |
| Title | Display; required Text; Family; Size; Weight; Style; Bottom; Left; Right; Top. |
| Subtitle | Same direct parameter set as Title. |
| [Tooltip](chart-tooltip.md) | Enabled (true default); one Tooltip child per Chart; updates the registered Chart.js tooltip plugin in place. |
| [XScale](chart-x-scale.md) / [YScale](chart-y-scale.md) | Inherit Display (true default) and Text from Scale; update the registered ChartScale in place, one child per axis key. XScale configures Chart.js key x; YScale configures key y. Scatter still supplies X/Y point values through Dataset. |
| Colors | No direct parameters; registers the existing Chart.js Colors plugin. |
| Gauge | Separate SVG meter component; see the boundary below. |

Supporting public CLR types include the ChartType enum; Position and FillTarget enums; ScatterData<TX,TY> (X/Y points and tuple conversion); DefaultColors and ChartJsColor (including Opacity(byte) and implicit string conversion); ChartFontConfig; ChartPaddingConfig; the abstract ChartPlugin base and the public ChartScale, ChartTitlePlugin, ChartTooltipPlugin and ChartColorsPlugin helpers. These are lower-level configuration types; normal consumers compose the Razor components above. ChartConfig, ChartOptions, ChartData, ChartDataset, AreaFill, ChartSubtitlePlugin and ChartLegendPlugin are internal implementation details.

ChartType includes Bar, Line, Pie, Doughnut, PolarArea, Radar and Scatter. Position includes Top, Right, Bottom and Left. FillTarget includes Origin, Start and End.

## Data and composition behavior

- Each Dataset snapshots its input enumerable once during OnParametersSet. One-shot enumerables are not separately enumerated for labels and values.
- Keys are converted using the culture captured with the snapshot. Values from each dataset are aligned to the merged category order; missing values use the type default.
- Category order is a deterministic topological merge of each dataset's adjacent ordering constraints. Unconstrained values retain first-seen order. A genuine cycle is an error and reports the labels involved.
- Blazor child order determines the emitted dataset order after dynamic child reordering.
- JavaScript reuses a Chart.js dataset object when chart type and a usable label match. Unlabelled or duplicate-label datasets use positional fallback because the current public API has no stable dataset key. This issue does not add one.
- Empty category labels and removed datasets are applied as actual updates.
- Legend replaces its registered plugin configuration on parameter changes. Title, Subtitle, Tooltip and Scale children update their existing registered configuration in place; Scale preserves the same ChartScale instance while Display and Text change. Removing a child unregisters its configuration. Each Chart permits one child for each Chart.js plugin/axis key. See the [Chart Legend reference](chart-legend.md) for its two-parameter API, one-child-per-Chart constraint and #411 regression coverage; see the [Chart Tooltip reference](chart-tooltip.md) for its one-parameter Enabled API, in-place live update and disposal contract.

## Chart.js and Fluent theme behavior

- The script package uses Chart.js 4.6.3. Vite is a build-time dependency only; it is not a runtime dependency for Blazor consumers.
- Chart visual defaults are resolved per canvas from the computed Fluent 2 CSS theme variables. The implementation does not mutate global Chart.defaults, because charts can exist under different theme roots on the same page.
- Text, secondary text, neutral strokes, tooltip surface, typography and multi-series palette use existing Fluent 2 theme roles.
- Explicit Chart.js options and explicit dataset colours take precedence over theme-derived defaults.
- Theme ancestor class/style/data-theme/data-bui-theme changes refresh the chart. Forced Colors uses system colour keywords. Reduced Motion disables Chart.js animation. Responsive sizing remains enabled by default.
- Legend and tooltip rtl/textDirection defaults follow the computed direction of each canvas; explicit Chart.js options remain authoritative.
- An RTL host keeps its data/category order and uses RTL legend/tooltip text direction; LTR is the default for LTR hosts.
- The existing Colors component and Chart.js plugin remain compatible; the plugin does not force-replace explicit dataset colours.

## Independent Title child contract

The `Title` child is documented independently under [Chart Title v3 (#533)](chart-title.md), with its own [design/API contract](../design/CHART-TITLE-DESIGN-AND-API-CONTRACT.md), [API/asset inventory](../design/CHART-TITLE-API-ASSET-INVENTORY.md) and [evidence](../quality/evidence/issue-533/README.md). It configures the primary Chart.js heading painted into the canvas, preserves the ten existing parameters and updates the registered plugin in place. It creates no independent DOM heading, focus stop or ARIA widget. `Chart` remains the owner of canvas accessibility, keyboard navigation, theme, drawing direction and responsive sizing. Subtitle remains secondary supporting text. See [migration M104](../design/MIGRATION-IMPACT-LEDGER.md).

## Independent Subtitle child contract

The Subtitle child is documented independently under [Chart Subtitle v3 (#532)](chart-subtitle.md), with its own [design/API contract](../design/CHART-SUBTITLE-DESIGN-AND-API-CONTRACT.md), [API/asset inventory](../design/CHART-SUBTITLE-API-ASSET-INVENTORY.md) and [evidence](../quality/evidence/issue-532/README.md). It configures Chart.js supporting text below the title; it adds no independent DOM/focus/ARIA widget surface. Chart remains the single owner of canvas accessibility, keyboard navigation, RTL direction, theme and responsive sizing. See [migration M103](../design/MIGRATION-IMPACT-LEDGER.md).

## Independent Tooltip child contract

The `Tooltip` child is documented independently under [Chart Tooltip v3 (#534)](chart-tooltip.md), with its own [design/API contract](../design/CHART-TOOLTIP-DESIGN-AND-API-CONTRACT.md), [API/asset inventory](../design/CHART-TOOLTIP-API-ASSET-INVENTORY.md) and [evidence](../quality/evidence/issue-534/README.md). It configures the built-in Chart.js tooltip painted into the canvas and preserves the existing single `Enabled` parameter and `ChartTooltipPlugin` JSON shape. Parameter changes mutate the registered plugin in place; safe disposal removes it. It introduces no tooltip DOM, role, focus stop or keyboard model. Chart owns the canvas, active keyboard point/live region, data alternative, theme, RTL and responsive sizing. See [migration M108](../design/MIGRATION-IMPACT-LEDGER.md).

## Independent Colors child contract

The parameterless `Colors` child is documented independently under [Colors v3 (#530)](colors.md), with its own [design/API contract](../design/COLORS-DESIGN-AND-API-CONTRACT.md), [API/asset inventory](../design/COLORS-API-ASSET-INVENTORY.md) and [evidence](../quality/evidence/issue-530/README.md). It only opts into Chart.js automatic dataset coloring; it does not own the canvas, palette tokens, RTL, accessibility, keyboard behavior, sizing or animation. Chart remains the single owner of those parent-level concerns. See [migration M98](../design/MIGRATION-IMPACT-LEDGER.md).

## Accessibility boundary

A canvas does not expose its plotted data as a semantic HTML table. Consumers should provide a concise accessible name/description through the inherited AdditionalAttributes surface (for example role=img and aria-label) and an equivalent HTML data table or textual summary for important values. The demo shows both.

The chart canvas is keyboard-operable without adding a public component parameter: it joins the Tab order, announces the first point on focus, uses ArrowLeft/ArrowRight to move between points (reversed in RTL), ArrowUp/ArrowDown to change series, Home/End to jump to the first/last point, and Escape to clear the active point. The currently selected series/category/value is announced in a polite live region; Chart.js also displays its active tooltip.

Points are not emitted as separate semantic DOM controls. The local Edge runtime verifies DOM state, keyboard event handling and live-region text, but does not establish spoken Narrator/NVDA/VoiceOver output, native assistive-technology acceptance or blanket WCAG conformance.

## Demo companion-data view

The mixed Revenue example includes the same three datasets as the chart: Actual, Forecast and Target. Its separate accessible HTML table exposes Month, Actual, Forecast and Target columns. Each heading uses a native button and `aria-sort` state for ascending/descending sorting. A concise `aria-live` summary describes the first-to-last-month Actual change and its relationship to the final Forecast. The Update data action replaces all three series and recalculates both the table and summary. Series reordering keeps exactly one Target dataset in either ordering branch. This is demo composition and does not add a public Chart parameter or sorting API.

## Dynamic PropertyEditor builder

The Charts showcase also includes a **Dynamic Chart Builder** (`DynamicChartBuilder.razor`). It is a demo-only composition sample: a `PropertyEditor` edits a strongly typed settings model and the preview is re-composed from that model on each change. The sample exposes chart title/subtitle, legend position and visibility, tooltip visibility, X/Y axis titles and visibility, plus a collection of series. Each series exposes its name, chart family (Bar, Line, Pie, Doughnut, PolarArea or Radar), border/background colours, border width/radius, smoothing and editable data points (category and value). The series and data-point collections can be edited through the PropertyEditor collection editor; Undo/Redo and Reset sample controls are provided.

The corresponding editable design is in the owned Bluent v3 Penpot file (file `b64f6665-c9ab-80b5-8008-c4ac99d9d000`), Page 95 (`1af586cb-2d33-8029-8009-177962d58f87`), Dynamic Chart Builder board `cc9c0965-9d7a-8047-8009-18685736dba2`. Its reviewed desktop composition uses a 4/8 Bootstrap column split (`col-xl-4` for properties, `col-xl-8` for preview/table), matching the Demo. The board and sample defaults share Actual, Forecast and Target, six Jan–Jun categories and the same values. The board records an AI-performed design review (`AI REVIEWED · DESIGN ACCEPTED`); this is not an independent human design signature or pixel-diff certification.

The preview and its semantic data table are derived from the same model. Category labels are shared across series, missing values appear as gaps in the chart and em dashes in the table, and the table updates immediately when properties or collection contents change. Scatter remains demonstrated separately because it uses X/Y point data rather than category/value points. This adds no public Chart parameter, editor API or new Chart.js editing contract.

The local Edge probe verifies the initial Builder preview/table, title and data-point edits, chart-type changes, adding a series and the shared Undo/Redo history. Its 2026-12-14 run passes 43/43 checks; this is local Debug WebAssembly runtime evidence, not a production InteractiveServer matrix or native assistive-technology certification.

## Gauge boundary

Gauge is a separate SVG meter, not a Chart.js chart and not a child of Chart. Its existing direct parameters remain FormatValue; StartAngle; EndAngle; Radius; Min; Max; HideValue; GaugeClass; DialClass; ValueDialClass; ValueClass; ViewBox; Colors; Value; and DisableAnimation. Issue #487 adds live reconfiguration for range, angles, radius, display, classes, ViewBox and threshold colors while retaining the host element and preserving the existing public API. Value-only changes reuse the existing SVG instance. See the [canonical v3 Gauge reference](gauge.md), [design/API contract](../design/GAUGE-DESIGN-AND-API-CONTRACT.md) and [Issue #487 evidence](../quality/evidence/issue-487/README.md).

## Verification

Use the exact command results and limitations in the Issue #486 evidence record. The refreshed local Edge WebAssembly showcase probe passes 43/43, including the Dynamic PropertyEditor builder (live title/data edits, chart-type changes, series addition and Undo/Redo), the three-series keyboard path, sortable four-column companion table, live trend summary and update-data recalculation. Published CSS compatibility probes pass in Edge/WASM and Chrome/WASM at 100/100 each. The complete Chrome/Edge × Server/WASM CI matrix passed on the preceding pushed task head. After the subsequent `bluent-v3` base refresh (including AppBusyIndicator #490), the new merge commit must pass its own exact-head hosted matrix before PR #651 can be considered integration-ready. These checks are not native OS/assistive-technology acceptance. A successful build is necessary evidence, not by itself complete visual, responsive, native OS or accessibility acceptance.

## Responsive canvas sizing

Chart renders its canvas in a dedicated `bui-chart-container` with `position: relative`, a full available inline width, `max-width: 100%` and `min-width: 0`. The canvas receives `bui-chart-canvas` and a logical `max-inline-size: 100%` constraint from the Bluent stylesheet. This prevents a stale intrinsic pixel width written by Chart.js from widening a narrow consumer layout.

The stylesheet preserves Chart.js' default aspect ratio by using `block-size: auto` while the canvas is constrained. Consumers who explicitly set `height` or `block-size` in the inherited Chart `Style` retain control: the component marks that canvas with `data-bui-chart-custom-height="true"`, excluding it from the default aspect-ratio rule. Keep caller IDs, classes, styles, ARIA and other unmatched attributes on the canvas itself.

The theme observer ignores style mutations that change only Chart.js-owned layout properties (`width`, `height`, `display`, `box-sizing`) while continuing to observe meaningful style/theme/class changes. This avoids turning a responsive resize into a redundant theme update animation.

The 2026-12-14 published Production browser run passes Edge/WebAssembly and Chrome/WebAssembly at 100/100 each, including 200%/400% CSS text scaling at a 320px viewport and assertions that the actual canvas bounds fit within their parent. The generic local Server fixture still fails its independent live TextField binding assertion. A separate Edge/Server diagnostic left that single assertion unresolved and continued; both chart-specific 200%/400% canvas-within-parent checks passed, but this is not a fully green Server compatibility matrix. See the evidence record for exact limits.
