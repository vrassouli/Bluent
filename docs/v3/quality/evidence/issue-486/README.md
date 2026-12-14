# Issue #486 — Chart composition evidence

## Scope and provenance

This record covers the isolated v3/issue-486-chart-composition branch targeting bluent-v3. It does not represent a stable NuGet release, production deployment or any change to Dev/main/2.x.

- Issue: https://github.com/vrassouli/Bluent/issues/486
- Parent Epic: https://github.com/vrassouli/Bluent/issues/416
- Package: src/Bluent.UI.Charts/
- TypeScript: src/Bluent.UI.Charts.Scripts/src/
- Demo: /components/charts
- Canonical reference: docs/v3/components/chart-composition.md
- Design/API contract: docs/v3/design/CHART-COMPOSITION-DESIGN-AND-API-CONTRACT.md
- Penpot file: b64f6665-c9ab-80b5-8008-c4ac99d9d000
- Penpot page 95: 1af586cb-2d33-8029-8009-177962d58f87
- Boards: 1af586cb-2d33-8029-8009-177988efe833; 1af586cb-2d33-8009-17798b3cdef4; 1af586cb-2d33-8009-177990032e5b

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
- Demo covers mixed Bar + Line, live data replacement, series reordering, Legend position/visibility, Tooltip enablement, X/Y Scale visibility, light/dark and Persian RTL charts, chart families, Scatter X/Y points, accessible naming and a companion HTML data table. Gauge remains a separate SVG example.

## Final local validation (latest working tree)

| Check | Result |
|---|---|
| Chart.js TypeScript/Vite production build | Passed; Chart.js 4.6.3, Vite 7.3.8. |
| Generated JavaScript bundles | ESM 327.86 kB (92.16 kB gzip); UMD 236.15 kB (81.27 kB gzip). |
| npm audit | 0 vulnerabilities. |
| Focused ChartCompositionContractTests | 6/6 passed. |
| Full Release solution build (warnaserror) | Passed; 0 warnings / 0 errors. |
| Full solution test suite | 719/719 passed; 0 failed / 0 skipped. |
| v3 docs contract | Passed; 0 findings. |
| v3 Skills contract | Passed; 7 reviewed / 0 errors. |
| Markdown links | 438 Markdown files checked; no broken local links. |
| Edge local WebAssembly showcase runtime | 29/29 passed; 0 failed; no browser exceptions, console errors or failed application/network requests. |
| Native Windows Contrast Themes / spoken assistive technology | Not performed. |

The Edge runtime used the Debug Demo host at http://127.0.0.1:5089 with base href /, and a separate headless Microsoft Edge CDP profile. It verified 13 live canvas surfaces, accessible naming, the companion HTML table, Tab entry/focus and live announcement, ArrowLeft/ArrowRight point navigation (RTL-aware), ArrowUp/ArrowDown series navigation, Home/End, Escape and Tab exit, data/series updates, Legend/Tooltip/X/Y Scale controls, Legend position, the separate Gauge SVG and its accessible value, theme changes in both directions, Persian RTL, a 320px viewport, and browser-emulated Forced Colors and Reduced Motion. This is local WebAssembly browser evidence, not a Chrome/Edge × production InteractiveServer matrix or native OS/assistive-technology certification.

Runtime artifacts are retained under runtime/: edge-chart-composition-runtime.json plus six PNG screenshots (desktop initial, themes/RTL, interactions, 320px narrow, Forced Colors, Reduced Motion). The JSON reports passed: 29, failed: 0, and errors: [].

## Review record

- Branch: v3/issue-486-chart-composition, based on bluent-v3.
- Design provenance: editable Penpot Page 95 and its three named boards. They remain marked DRAFT / DESIGN PROPOSAL / NOT APPROVED; this record does not claim independent designer approval or pixel-diff sign-off.
- Engineering review: delegated AI-performed review of source behavior, public API boundary, generated bundles, demo, docs/Skill, tests and local Edge runtime. This is not a human code review or human designer sign-off.
- The task is unreleased and remains isolated to bluent-v3; no stable Dev/main/2.x code or NuGet release is changed.

## Known limitations

- Gauge is separate SVG; its configuration parameters other than Value are not live-reconfigured after first initialization.
- Canvas points are not separate semantic DOM controls. The canvas is keyboard-operable: Tab focuses it; arrows move between data points/series; Home/End jump; Escape clears; and a polite live region announces the selected series/category/value. The demo also provides a companion HTML table. DOM/live-region checks do not prove spoken screen-reader output or native assistive-technology acceptance.
- Dataset API has no unique stable key, so duplicate or unnamed labels use positional reconciliation.
- Browser-emulated Forced Colors/Reduced Motion and computed theme checks are not native OS/AT certification.

## Responsive canvas sizing remediation (2026-12-14)

- Chart renders its canvas inside a dedicated `bui-chart-container` with a constrained inline width and `min-width: 0`. The canvas receives `bui-chart-canvas` and `max-inline-size: 100%` through the package stylesheet.
- Chart.js writes intrinsic pixel width/height to its canvas. The stylesheet keeps the default aspect ratio by allowing the canvas block size to follow its constrained inline size. When the consumer supplies an explicit `height` or `block-size` in the inherited `Style`, the component emits `data-bui-chart-custom-height="true"` and the default aspect-ratio rule is not applied.
- The theme MutationObserver retains old style values and filters mutations that change only Chart.js layout properties (`width`, `height`, `display`, `box-sizing`). These changes are not theme changes; filtering them avoids redundant theme refresh/update animations during responsive resize. Other style changes, classes and theme attributes remain observed.
- The generic production CompatibilityProbe measures actual canvas bounds against its parent width during 200% and 400% CSS root-font scaling at a 320px viewport, in addition to checking document overflow.
- Published Production Compatibility: Edge/WebAssembly **100/100** and Chrome/WebAssembly **100/100**. Both cases include 200%/400% CSS text scaling and explicit canvas-within-parent assertions. Native browser site-zoom checks also pass at 200%/400% (10/10 per zoom level).
- The normal local Edge/Server and Chrome/Server compatibility runs are not fully green: the existing generic fixture's live TextField binding assertion fails. To isolate Chart layout without hiding that limitation, an additional Edge/Server diagnostic explicitly left that one unrelated binding assertion unresolved and continued the remaining checks (**99/100**, with the sole failure being the TextField binding assertion). Both Chart-specific 200% and 400% CSS text-scaling assertions passed; the measured Canvas was 262px wide inside its 263.4px parent at a 320px viewport, with document scrollWidth 305px. Its JSON and screenshots are retained under `runtime/compatibility/edge-server-diagnostic/`. This is diagnostic evidence, not a fully green Server compatibility matrix; the hosted exact-head CI matrix remains the Server acceptance gate.
- Release solution build: **0 warnings / 0 errors**. Full Release tests: **729/729**. Focused Chart composition HtmlRenderer tests: **11/11**. `npm audit` for the chart script package: **0 vulnerabilities**. v3 docs contract: **0 findings**; Skills contract: **7 reviewed / 0 errors**; Markdown links: **442 files**, no broken local links.
- Retained JSON reports, native zoom screenshots, viewport/theme screenshots and associated audit files are stored under `runtime/compatibility/` for the Edge/WASM and Chrome/WASM runs. The JSON reports include the per-check canvas and parent geometry from the 200%/400% text-scaling assertions.
- This browser evidence establishes Chromium CSS sizing/reflow and DOM geometry only. It is not native Windows Contrast Themes, spoken screen-reader output, designer sign-off, visual pixel-diff acceptance or blanket WCAG certification.
