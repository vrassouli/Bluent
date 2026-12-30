# Chart composition — design and API contract (#486)

## Status and intent

The editable Penpot artifact is an engineering design proposal. It is not represented as an independent designer sign-off or pixel-diff certification. PR #651 has since merged the implementation into the unreleased `bluent-v3` integration branch on 2026-12-14; this is not a NuGet release.

Preserve Chart composition and Chart.js-specific capabilities while aligning the canvas presentation with Fluent 2 theme tokens. Do not flatten the separate Gauge SVG visualization into Chart.js and do not invent a new charting abstraction.

## Authoritative editable design artifact

Owned Penpot file: Bluent v3 Design System
File ID: b64f6665-c9ab-80b5-8008-c4ac99d9d000
Page: 95 · Chart composition · #486
Page ID: 1af586cb-2d33-8029-8009-177962d58f87

| Board | Node ID | Coverage |
|---|---|---|
| Composition anatomy & mixed chart | 1af586cb-2d33-8029-8009-177988efe833 | Chart host, mixed series, title/subtitle, legend, tooltip and axes. |
| Themes, direction & responsive states | 1af586cb-2d33-8009-17798b3cdef4 | Light/Dark, Persian RTL, narrow container and zoom/reflow considerations. |
| Interaction & accessibility contract | 1af586cb-2d33-8009-177990032e5b | Accessible name, data alternative, focus/keyboard boundary, forced colours, reduced motion and lifecycle. |
| Dynamic Chart Builder · PropertyEditor composition | cc9c0965-9d7a-8047-8009-18685736dba2 | Demo-only PropertyEditor, editable chart/series/point settings, shared preview/table and desktop 4/8 layout. |

The page contains four editable boards. The three original Chart composition boards remain explicitly labelled DRAFT · DESIGN PROPOSAL · NOT APPROVED. The dedicated Dynamic Chart Builder board records `AI REVIEWED · DESIGN ACCEPTED` following an AI-performed design/source parity review; this is not an independent designer sign-off, maintainer decision or pixel-diff certification. The boards are not screenshots or a modified copy of the read-only upstream Fluent kit.

## API inventory and compatibility

The source-backed Blazor surface is documented in chart-composition.md. This task retains the existing consumer parameter, enum, constructor and method signatures; it does not add a new Dataset key parameter.

The public CLR surface includes both Razor components and lower-level supporting types: ChartType, Position, FillTarget, ScatterData<TX,TY>, DefaultColors, ChartJsColor, ChartFontConfig, ChartPaddingConfig, ChartPlugin, ChartScale, ChartTitlePlugin, ChartTooltipPlugin and ChartColorsPlugin. ChartDataset, ChartConfig, ChartOptions, ChartData, AreaFill, ChartSubtitlePlugin and ChartLegendPlugin are internal implementation details.

The current API has no stable dataset key. JavaScript therefore preserves a labelled series by matching chart type plus label. Duplicate or missing labels fall back to the prior position. Adding a public key parameter is outside this issue.

## Visual and theme rules

- Resolve Chart.js defaults from the current canvas' computed theme scope, not from global Chart.defaults.
- Use existing Fluent 2 semantic roles for text, secondary text, neutral strokes, tooltip surface, brand and palette colours.
- Explicit Chart.js options and explicit dataset colours are authoritative over defaults.
- Derive Chart.js legend and tooltip rtl/textDirection defaults from the canvas computed direction; preserve consumer overrides.
- Keep charts in separate brand/theme scopes independent on the same page.
- Do not add global design tokens or change released 2.x theme files.
- Preserve responsive Chart.js sizing. Verify against the measured parent after Blazor hydration; do not claim 400% zoom or mobile runtime coverage without an actual browser probe.

## Interaction and accessibility rules

- The component does not invent a consumer accessible name. Use inherited AdditionalAttributes on Chart for a name/description.
- Provide an equivalent HTML data table or textual summary for important values.
- Do not rely on a hover-only tooltip as the sole data presentation.
- Respect prefers-reduced-motion and forced-colors system preferences.
- Under a dir=rtl host, Chart.js keeps the existing category/data sequence but receives RTL legend/tooltip text direction.
- The canvas is a keyboard-operated chart surface, not a set of individual semantic DOM controls: Tab enters it; ArrowLeft/ArrowRight move across data points (RTL-aware); ArrowUp/ArrowDown change the active series; Home/End jump to the first/last point; Escape clears selection. The selected series/category/value is announced through a polite live region. This is browser-verified keyboard/live-region behavior, not proof of spoken native screen-reader output.
- Destroy the Chart.js instance and remove theme observers/media listeners on disposal or reinitialization.

## Deliberate boundaries

- Gauge remains a separate SVG component with its existing API.
- Gauge configuration other than Value is currently captured at first initialization; live reconfiguration is not implied.
- No new chart type, drilldown, editing, export, streaming, data-provider or per-dataset stable-key API is added.
- A working Penpot board, source review or successful build alone does not prove complete design parity, WCAG conformance, native Windows contrast behavior or spoken assistive-technology acceptance.

## Evidence and decisions

The exact build/test/browser evidence and remaining limitations are tracked in the Issue #486 evidence record. Engineering review is an AI-performed review and must not be described as a human designer sign-off.


## AI design review record (2026-12-14)

The three original Chart composition boards and the dedicated Dynamic Chart Builder board on Page 95 were exported and visually inspected against the source, demo and browser behavior:

- **Composition anatomy & mixed chart:** reviewed Chart host, ordered Bar/Line composition, Target series, Title/Subtitle, Legend, Tooltip and axes, with Gauge kept as a separate SVG component.
- **Themes, direction & responsive states:** reviewed Light/Dark contexts, Persian RTL, narrow 320px layout and 200%/400% zoom/reflow statements. Actual published compatibility probes measure canvas bounds against the parent.
- **Interaction & accessibility contract:** reviewed accessible naming/summary, Tab and arrow-key path, keyboard/pointer tooltip parity, high contrast, reduced motion, lifecycle/disposal, and the companion data alternative. Source/demo review found the initial demo had only a static three-column table and no concise trend summary. The demo has now been brought into parity: Actual/Forecast/Target series, a four-column sortable native HTML table, and a polite live summary recalculated when data changes. The Target series appears once in each series-order branch. The refreshed local Edge probe verifies these behaviors at 43/43.
- **Dynamic Chart Builder · PropertyEditor composition:** updated board `cc9c0965-9d7a-8047-8009-18685736dba2` to show the three editable Actual/Forecast/Target series, all six Jan–Jun categories and the same six-row/four-column table values as `DynamicChartBuilder.razor`. Desktop composition now matches `col-xl-4` properties and `col-xl-8` preview/table. The board records `AI REVIEWED · DESIGN ACCEPTED`; this is the result of delegated AI design review only.

This is an AI-performed design/source parity review, not a maintainer decision or independent human designer signature. Only the dedicated Builder board is marked **AI REVIEWED · DESIGN ACCEPTED**; the three original Chart composition boards remain **DRAFT · DESIGN PROPOSAL · NOT APPROVED**. No pixel-diff acceptance, native Windows Contrast Themes, spoken screen-reader output or blanket WCAG certification is claimed.

## Responsive host and canvas sizing decision (2026-12-14)

The Chart host provides a shrinkable positioning context (`position: relative`, full available inline size, `max-width: 100%`, `min-width: 0`). The canvas itself is constrained with `max-inline-size: 100%`; the component retains caller canvas attributes and marks an explicit inherited `Style` height/block-size so that it remains authoritative. Otherwise the default chart aspect ratio is preserved when a stale Chart.js intrinsic width is larger than its responsive host.

Chart.js inline layout mutations are excluded from theme refresh when the changed declarations are limited to width, height, display and box-sizing. Theme classes, data-theme/data-bui-theme and meaningful style changes continue to refresh theme-derived colours and typography. This separates responsive layout from visual-theme mutation without adding a public component API or global token.

Published Edge/WASM and Chrome/WASM CSS text-scaling probes check actual canvas bounds against the responsive parent and pass at 200% and 400%. The refreshed local Edge/WebAssembly Chart gallery probe passes 34/34, including the sortable table and live trend summary. The generic local InteractiveServer fixture has an independent live TextField binding failure. A separate Edge/Server diagnostic isolated that assertion and confirmed the two Chart canvas geometry checks at 200%/400%; it is not a full local Server pass. The previous pushed task head passed the full hosted Chrome/Edge × Server/WASM CI matrix. The task branch now also integrates base commit `a6e726513df9f2d9801c3b73aa4b3d4e0d47c32a` (AppBusyIndicator #490), preserving both Chart and Utilities test references and regenerating shared CSS with responsive Chart plus indeterminate ProgressBar Forced Colors rules. The merge commit's exact-head hosted CI is the remaining integration gate before PR #651 can be considered ready to merge.

## Merge reconciliation (2026-12-23)

GitHub confirms PR #651 merged into `bluent-v3` on 2026-12-14 (merge commit `85e5e738f621c4ab854ef463054d15f0195084b5`). Exact final PR head `384e8f48ec592115e9e1f39ec0ee85fd8d70c3cd` passed 11/11 hosted workflows. The exact-head CI gate mentioned in the earlier 2026-12-14 checkpoint was subsequently satisfied. This remains unreleased v3 source integration; no NuGet package release, stable-branch change or deployment is implied.
