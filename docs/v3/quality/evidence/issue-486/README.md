# Issue #486 — Chart composition evidence

## Scope and provenance

This record preserves the original Issue #486 implementation and acceptance evidence. PR #651 merged that work into the unreleased `bluent-v3` integration branch on 2026-12-14. It does not represent a stable NuGet release, production deployment or any change to Dev/main/2.x.

- Issue: https://github.com/vrassouli/Bluent/issues/486
- Parent Epic: https://github.com/vrassouli/Bluent/issues/416
- Package: src/Bluent.UI.Charts/
- TypeScript: src/Bluent.UI.Charts.Scripts/src/
- Demo: /components/charts
- Canonical reference: docs/v3/components/chart-composition.md
- Design/API contract: docs/v3/design/CHART-COMPOSITION-DESIGN-AND-API-CONTRACT.md
- Penpot file: b64f6665-c9ab-80b5-8008-c4ac99d9d000
- Penpot page 95: 1af586cb-2d33-8029-8009-177962d58f87
- Boards: 1af586cb-2d33-8029-8009-177988efe833; 1af586cb-2d33-8009-17798b3cdef4; 1af586cb-2d33-8009-177990032e5b; Dynamic Chart Builder board cc9c0965-9d7a-8047-8009-18685736dba2

## Dependency review

- Chart.js was declared as ^4.5.1 before this task. The Charts script package now declares ^4.6.3.
- package-lock.json resolves Chart.js 4.6.3 and @kurkle/color 0.6.6.
- Vite is updated to ^7.3.8. Unused vite-plugin-top-level-await, vite-plugin-wasm and @originjs/vite-plugin-commonjs dependencies were removed.
- The first-party SvgGauge.ts source was restored because the package entrypoint imported it while only a generated bundle existed. This makes both Chart.js and Gauge reproducible from source.
- npm audit for src/Bluent.UI.Charts.Scripts reports 0 vulnerabilities.
- The TypeScript/Vite production build passes. The generated ESM bundle is copied into src/Bluent.UI.Charts/wwwroot/bluent.ui.charts.js.

## Implemented source changes

- Dataset input is snapshotted once per parameter update, preserving one-shot enumerable inputs and culture-aware key conversion.
- Ordered category merge is deterministic, retains first-seen order where unconstrained and reports labels involved in a conflicting cycle.
- Reordering Blazor Dataset children reorders the emitted JavaScript series.
- Existing labelled Chart.js datasets are reconciled by chart type plus label where possible; unlabelled/duplicate labels use positional fallback because no public key exists.
- Empty labels and removed datasets are applied.
- Dynamic Legend, Tooltip and Scale updates replace stale option registrations.
- Chart.js theme defaults are resolved per canvas from Fluent 2 CSS variables; explicit colours/options take precedence.
- Theme class/style/data-bui-theme changes, Forced Colors and Reduced Motion media changes refresh chart styling.
- Chart.js legend and tooltip defaults follow the canvas computed LTR/RTL direction; explicit consumer settings remain authoritative.
- ChartJsInterop and GaugeInterop now dispose their JS instance, module and .NET object references and tolerate an already-disconnected browser context.
- Demo covers mixed Bar + Line + Target, live data replacement, series reordering, Legend position/visibility, Tooltip enablement, X/Y Scale visibility, light/dark and Persian RTL charts, chart families, Scatter X/Y points, accessible naming and a four-column sortable HTML companion table with a concise live trend summary.
- Added `DynamicChartBuilder.razor` to the Charts showcase: a demo-only `PropertyEditor` edits chart-level settings, series properties and category/value points. The preview and semantic data table are driven by the same model; title, values, chart types, series collection operations and shared Undo/Redo are verified in the local Edge runtime. Gauge remains a separate SVG example.

## Final local validation (latest working tree)

| Check | Result |
|---|---|
| Chart.js TypeScript/Vite production build | Passed; Chart.js 4.6.3, Vite 7.3.8. |
| Generated JavaScript bundles | ESM 327.86 kB (92.16 kB gzip); UMD 236.15 kB (81.27 kB gzip). |
| npm audit | 0 vulnerabilities. |
| Focused Chart composition renderer/contract tests | 12/12 passed, including sortable companion data and trend-summary contract coverage. |
| Full Release solution build (warnaserror) | Passed; 0 warnings / 0 errors. |
| Full solution test suite | 738/738 passed; 0 failed / 0 skipped, after integrating the latest `bluent-v3` base commit `a6e726513df9f2d9801c3b73aa4b3d4e0d47c32a`. |
| v3 docs contract | Passed; 0 findings. |
| v3 Skills contract | Passed; 7 reviewed / 0 errors. |
| Markdown links | 442 Markdown files checked; no broken local links. |
| Edge local WebAssembly showcase runtime | 43/43 passed; 0 failed; no browser exceptions, console errors or failed application/network requests, including Dynamic PropertyEditor builder edits, series addition and Undo/Redo. |
| Native Windows Contrast Themes / spoken assistive technology | Not performed. |

The Edge runtime used the refreshed Debug Demo host at http://127.0.0.1:5089 with base href /, and a separate headless Microsoft Edge CDP profile. It verified 13 live canvas surfaces plus the Dynamic Chart Builder preview and its six-row semantic table, accessible naming, the four-column Actual/Forecast/Target/Month companion data table, keyboard sorting of Actual ascending and descending, and a live revenue-trend summary recalculated from the same data after Update Data. It also checked Tab entry/focus and live announcement, ArrowLeft/ArrowRight point navigation (RTL-aware), ArrowUp/ArrowDown series navigation including Target, Home/End, Escape and Tab exit, data/series updates, Legend/Tooltip/X/Y Scale controls, Legend position, the separate Gauge SVG and its accessible value, theme changes in both directions, Persian RTL, a 320px viewport, and browser-emulated Forced Colors and Reduced Motion. This is local WebAssembly browser evidence, not a Chrome/Edge × production InteractiveServer matrix or native OS/assistive-technology certification.

Runtime artifacts are retained under runtime/: edge-chart-composition-runtime.json plus six PNG screenshots (desktop initial, themes/RTL, interactions, 320px narrow, Forced Colors, Reduced Motion). The refreshed JSON reports passed: 43, failed: 0, and errors: [].

## Review record

- Branch: v3/issue-486-chart-composition, based on bluent-v3.
- Design provenance and AI-performed review: the three original editable Penpot Page 95 boards were exported and visually inspected. Board 1 covers composition anatomy, ordered series and the separate SVG Gauge. Board 2 covers Light/Dark themes, RTL direction, 320px-to-400%-zoom reflow and avoidance of persistent horizontal overflow. Board 3 covers accessible naming/summary, keyboard and tooltip parity, high contrast, reduced motion, lifecycle/disposal, and the sortable companion-data view. A fourth, dedicated Dynamic Chart Builder board (`cc9c0965-9d7a-8047-8009-18685736dba2`) was updated and exported for this follow-up. It now contains the three editable Actual/Forecast/Target series, all six Jan–Jun categories and the exact six-row/four-column table values used by the default Builder model. The design review also reconciled the desktop panel ratio to the implementation's Bootstrap `col-xl-4` / `col-xl-8` layout. The Builder board is marked **AI REVIEWED · DESIGN ACCEPTED** following delegated AI-performed review. This is not an independent human designer signature, maintainer sign-off or pixel-diff certification; the three original boards retain their existing DRAFT / DESIGN PROPOSAL / NOT APPROVED status.
- Engineering review: delegated AI-performed review of source behavior, public API boundary, generated bundles, demo, docs/Skill, tests, local Edge runtime and Penpot board parity. The sortable companion table and summary are demo composition only; no public Chart API was added. This is not a human code review or human designer sign-off.
- Dynamic Builder follow-up (2026-12-14): the new demo-only PropertyEditor sample was implemented and exercised against the refreshed Debug WebAssembly host. Browser checks specifically cover initial render/table, title edit, data-point edit, chart-type selection, adding a new series and its table column, and Undo/Redo of that collection operation. The first run exposed a probe selector choosing a hidden navigation menu item; the probe was corrected to choose the visible `Chart builder series` menu item and the complete run then passed 43/43. The same 43/43 probe was rerun on the final 4/8 layout after the Penpot comparison, with the six screenshot artifacts and JSON regenerated. Full Release solution tests passed 738/738; Debug Demo build passed with 0 warnings / 0 errors; chart script build passed; `npm audit` reported 0 vulnerabilities; docs/Skills contracts passed.
- Dynamic Builder design review (2026-12-14): reviewed the updated Page 95 board against `DynamicChartBuilder.razor`, including series/data parity, shared semantic table, PropertyEditor collection affordance and the 4/8 desktop composition. The Penpot board is explicitly marked `AI REVIEWED · DESIGN ACCEPTED`; the review record is retained as board plugin data. This is an AI-performed design review only, not a human designer signature or pixel-diff certification. The refreshed local Edge Debug WebAssembly probe on this exact 4/8 layout passed 43/43 and regenerated the runtime JSON plus six PNG captures.
- PR #651 is merged into `bluent-v3`; the v3 package remains unreleased. No stable Dev/main/2.x code, NuGet release or deployment is changed.

## Known limitations

- Gauge is separate SVG; its configuration parameters other than Value are not live-reconfigured after first initialization.
- Canvas points are not separate semantic DOM controls. The canvas is keyboard-operable: Tab focuses it; arrows move between data points/series; Home/End jump; Escape clears; and a polite live region announces the selected series/category/value. The demo provides a four-column sortable HTML table (Month, Actual, Forecast, Target) and a concise live trend summary from the same values. DOM/live-region checks do not prove spoken screen-reader output or native assistive-technology acceptance.
- Dataset API has no unique stable key, so duplicate or unnamed labels use positional reconciliation.
- Browser-emulated Forced Colors/Reduced Motion and computed theme checks are not native OS/AT certification.

## Shared v3 base integration (2026-12-14)

- Integrated base commit `a6e726513df9f2d9801c3b73aa4b3d4e0d47c32a` (AppBusyIndicator #490) into the Issue #486 task branch so PR #651 remains based on the latest `bluent-v3` history.
- Resolved the shared test-project reference overlap by retaining both `Bluent.UI.Charts` and `Bluent.UI.Utilities` project references. The full suite now builds and passes with 738 tests, including the new AppBusyIndicator tests and Chart contracts.
- Regenerated shared Bluent UI CSS from the merged Sass entrypoint. The resulting source and minified bundles retain the responsive `.bui-chart-container`/canvas rules from #486 and the indeterminate ProgressBar Forced Colors rules from #490; both selectors were verified in the generated outputs.
- Post-integration local validation: Release solution build 0 warnings / 0 errors; focused Chart + AppBusyIndicator tests 20/20; full solution tests 738/738; Debug WebAssembly Demo build 0 warnings / 0 errors; local Edge Chart runtime 43/43; docs contract 0 findings; Skills contract 7 reviewed / 0 errors; Markdown links 446 files, no broken links.
- The pre-merge checkpoint above is superseded by the merge reconciliation below: PR #651 merged, and all 11 hosted workflows on its final PR head succeeded. The merge does not claim NuGet publication, deployment or Project #5 status transition.

## Responsive canvas sizing remediation (2026-12-14)

- Chart renders its canvas inside a dedicated `bui-chart-container` with a constrained inline width and `min-width: 0`. The canvas receives `bui-chart-canvas` and `max-inline-size: 100%` through the package stylesheet.
- Chart.js writes intrinsic pixel width/height to its canvas. The stylesheet keeps the default aspect ratio by allowing the canvas block size to follow its constrained inline size. When the consumer supplies an explicit `height` or `block-size` in the inherited `Style`, the component emits `data-bui-chart-custom-height="true"` and the default aspect-ratio rule is not applied.
- The theme MutationObserver retains old style values and filters mutations that change only Chart.js layout properties (`width`, `height`, `display`, `box-sizing`). These changes are not theme changes; filtering them avoids redundant theme refresh/update animations during responsive resize. Other style changes, classes and theme attributes remain observed.
- The generic production CompatibilityProbe measures actual canvas bounds against its parent width during 200% and 400% CSS root-font scaling at a 320px viewport, in addition to checking document overflow.
- Published Production Compatibility: Edge/WebAssembly **100/100** and Chrome/WebAssembly **100/100**. Both cases include 200%/400% CSS text scaling and explicit canvas-within-parent assertions. Native browser site-zoom checks also pass at 200%/400% (10/10 per zoom level).
- The normal local Edge/Server and Chrome/Server compatibility runs are not fully green: the existing generic fixture's live TextField binding assertion fails. To isolate Chart layout without hiding that limitation, an additional Edge/Server diagnostic explicitly left that one unrelated binding assertion unresolved and continued the remaining checks (**99/100**, with the sole failure being the TextField binding assertion). Both Chart-specific 200% and 400% CSS text-scaling assertions passed; the measured Canvas was 262px wide inside its 263.4px parent at a 320px viewport, with document scrollWidth 305px. Its JSON and screenshots are retained under `runtime/compatibility/edge-server-diagnostic/`. This is diagnostic evidence, not a fully green Server compatibility matrix; the hosted exact-head CI matrix remains the Server acceptance gate.
- Release solution build after the `bluent-v3` base refresh: **0 warnings / 0 errors**. Full Release tests: **738/738**. Focused Chart composition renderer/contract tests: **12/12**; combined Chart + AppBusyIndicator focused run: **20/20**. `npm audit` for the chart script package: **0 vulnerabilities**. v3 docs contract: **0 findings**; Skills contract: **7 reviewed / 0 errors**; Markdown links: **442 files**, no broken local links.
- Retained JSON reports, native zoom screenshots, viewport/theme screenshots and associated audit files are stored under `runtime/compatibility/` for the Edge/WASM and Chrome/WASM runs. The JSON reports include the per-check canvas and parent geometry from the 200%/400% text-scaling assertions.
- This browser evidence establishes Chromium CSS sizing/reflow and DOM geometry only. It is not native Windows Contrast Themes, spoken screen-reader output, designer sign-off, visual pixel-diff acceptance or blanket WCAG certification.

## Merge reconciliation (2026-12-23)

GitHub confirms PR #651 merged into `bluent-v3` on 2026-12-14 as `85e5e738f621c4ab854ef463054d15f0195084b5`. Its final PR head `384e8f48ec592115e9e1f39ec0ee85fd8d70c3cd` passed all 11 hosted workflow runs. The pre-merge statements above that say PR merge or exact-head hosted CI remains outstanding are historical checkpoint notes and are superseded by this reconciliation. This is v3 source integration only: no NuGet package publication, stable 2.x merge, tag or deployment occurred. Native Windows Contrast Themes, spoken Narrator/NVDA/VoiceOver, independent human designer sign-off and pixel-diff certification remain unverified.
