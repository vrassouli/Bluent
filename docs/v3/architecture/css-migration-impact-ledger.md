# Bluent v3 — styling and asset consumer-compatibility ledger (#417)

> **Status: candidate migration impacts, not proof that consumers are broken.** This is #417's contribution to the future #424 full migration guide. Research scoped to `v3/issue-417-css-architecture` targeting `bluent-v3`. No stable `Dev`, public NuGet or source CSS replacement is authorized by this ledger.

| Ref | Existing consumer-facing dependency (verified source or measured bundles) | Risk if changed | Explicit acceptance/rollback guard |
| --- | --- | --- | --- |
| CSSM-01 | Ten brand Light/Dark bundle outputs and selectors `[data-bui-theme=light|dark]` | Existing brand selection, inherited colors and custom host CSS may change | Keep scopes/selectors/links until v3 theme contract is accepted; build and compare all 10 brands × 2 modes and verify real browser computed values |
| CSSM-02 | Existing `--colorNeutral*`, `--colorBrand*`, `--spacing*`, `--borderRadius*`, `--duration*` and `--fui-text-field-*` variables | Silent renaming removes documented/undocumented customer overrides | Versioned aliases, deprecation examples and a measured CSS override fixture before old variable retirement; token naming belongs to #418 |
| CSSM-03 | Service-hosted Dialog/Popover/Overlay outside local theme DOM subtree | Nested theme change may leave globally hosted content in wrong mode | Pass effective theme context to overlay host or place host in governed subtree, browser-verify nested Light/Dark and SSR; do not assume CSS inherits across portals |
| CSSM-04 | Global `:root` stacking `--zIndex*`, overlay and layout CSS | Z-index collisions and conflicting host styles | Scope only after consumer smoke coverage; keep old stacking alias/values until old app proof |
| CSSM-05 | Unlayered CSS, Sass `!important` utilities, consumer unlayered overrides | Global `@layer` rollout changes normal/important cascade ordering. A fixture using **real compiled Bluent components CSS** measured unlayered consumer override 13px, token override 14px, normal layered proposal defeated by 4px unlayered rule, and layered-important 7px winning over consumer-important 13px | [Real consumer-css browser probe](../../../scripts/quality/probe_v3_consumer_css_overrides.py) passed **7/7** for representative Button styles; keep global `@layer` opt-in pending full consumer parity |
| CSSM-06 | Bootstrap Sass utility/grid/breakpoint/mixin imports (**14 direct imports**) | Removing Bootstrap at build time drops existing responsive utilities and SCSS mixins | Preserve build dependency until layout parity and utility-origin map, 86 source-literal consumer classes/1,441 references independently reconciled |
| CSSM-07 | Existing `Styles/Themes/styles.css` selector classes (**2,653 distinct lexical class names**) | Utility purge/rename can break dynamic app markup and third-party custom CSS | Treat the count as **lexical inventory**, not proof all are used; smoke-check real consumer packages and record safe replacement classes |
| CSSM-08 | Ten equal-sized but distinctly hashed minified brand CSS files (**166,423 bytes each** in source build) | Collapsing assets incorrectly may remove brand-specific palettes | Verify brand CSS hashes/colors independently; do not treat identical byte lengths as identical themes |
| CSSM-09 | Shared components CSS minified bundle (**117,963 bytes baseline → 215,756 bytes v3** in the paired source build) and icon assets; all ten brand theme bundles remain **166,423 bytes each** with paired SHA-256 unchanged and stylesheet order unchanged | Shared component CSS grows by 97,793 bytes (~82.9%); do not conflate this with the unchanged per-brand theme files. Bundled order, asset paths, MIME/CDN cache and static-web-assets resolution still matter. **Observed:** running a published SSR DLL from the wrong content root returned HTTP 200 with empty CSS/MIME despite the physical CSS asset existing | Keep the exact old/new size and hash inventories; run [published SSR Production smoke](../../../scripts/quality/probe_v3_ssr_publish.ps1) from the published WorkingDirectory and assert HTML/CSS/JS payload size and MIME; retain the ten brand hashes independently |
| CSSM-10 | `.bui-overlay` opacity animation and Button/field motion | The October 2026 0.25s Overlay result was a real defect at that time; it is now corrected in authored, compiled and published CSS | **Verified closed for Overlay** by Issue #457 Chrome/Edge × WASM/production-published InteractiveServer: normal 0.25s, reduced duration/delay 0s, restored 0.25s; actual Blazor Overlay opens/closes in all four cells. `test_v3_popover_js_bundle.py` 34/34 rejects stale source/compiled/published rules. Other component motion still requires its own tests |
| CSSM-11 | Scoped selectors, logical properties, `.rtl` / `[dir=rtl]` and component density | Direction, icon order, text alignment and small-target layout can regress | Real LTR/RTL + Persian font, 200–400% zoom, min inline size, touch target, focus visible/forced colors tests |
| CSSM-12 | Current Sass compiler/build task and `bundleconfig.json`, dynamic package output | Build/publish passes locally but CSS may not load for consumer SSR/render mode | Preserve pipeline until build reproducibility and actual publish/static-assets checks; no implicit conversion from Sass `@import` to `@use` |
| CSSM-13 | Existing Button/TextField/Popover runtime class names and public Razor APIs | Design token refresh could be incorrectly bundled with breaking runtime changes | Separate component issue, approved API/migration matrix; no product C# changes in ADR issue |

## Source and test evidence

- [CSS dependency inventory](css-architecture-audit.md): 178 `@import` occurrences, 566 length literals and 643 hex-colors (source lexical counts), 67 `!important`, positioning TS files and package-asset graph.
- [Theme contract](theme-contract-crosswalk.md): verified Light/Dark default token values and ten brand bundles.
- [Browser/runtime probes](css-runtime-probes.md): unlayered/layered/important cascade examples, nested-dark versus global-dialog light result and reduced-motion Overlay discrepancy.
- [Accessibility and consumer utility baseline](accessibility-and-utility-baseline.md): 80 token pairs arithmetic, 86 literally referenced utility classes, selector-overlap risk.
- [Proposed architecture ADR](ADR-0001-styling-boundaries.md): recommendation **D1–D5**, current status Proposed.
- [Penpot source-to-Razor handoff under active design PR #499](https://github.com/vrassouli/Bluent/blob/v3/issue-419-penpot-library/docs/v3/design/DESIGN-TO-RAZOR-HANDOFF.md); design PR being reviewed separately; do not assume its drafts are final #418 semantics.

## Expected #424 migration guide input

Include explicit Razor and CSS before/after samples, bundle/static asset inclusion order, site-wide vs nested host theme behavior, old/new variable lookup table, preserved Bootstrap/utility classes and substitute mapping, brand and forced-colors behavior, responsive/RTL typography considerations, SSR/webassembly/interactivity test matrix, rollback instructions and the owner/status for any intentionally breaking change.

**Compatibility recommendation:** maintain a **non-breaking bridge by default**. Any removal/renaming of supported CSS variables, utilities, asset bundles or public C# APIs requires a separate approved issue, tests, migration guidance and release notes. In particular, #417 cannot authorize changes to stable Bluent 2.x merely by proposing an ADR.
## Issue #424 — compiled 2.x → v3 consumer comparison (2026-12-22)

> **Scope:** this is a source/compiled-asset comparison for the paired OrderDesk consumer, not a declaration that all CSS identifiers are supported public APIs. In particular, lexical selector counts must not be used as deletion authorization. Existing 2.x CSS/source, the Bootstrap/Sass build dependency and stable package assets remain unchanged.

### Measured package assets

Evidence is generated from the `staticwebassets.build.json` and `staticwebassets.build.endpoints.json` manifests of the actual PackageReference Before/After consumers. The report is `docs/v3/quality/evidence/issue-424/static-assets-diff.json`; reproduce it with `python3 scripts/quality/audit_v3_migration_assets.py --before samples/Bluent.Migration/Before --after samples/Bluent.Migration/After --output docs/v3/quality/evidence/issue-424/static-assets-diff.json`.

| Asset / manifest measure | 2.x sample | v3 sample | Interpretation |
| --- | ---: | ---: | --- |
| Bluent package assets in manifest | 33 | 42 | +9 asset entries; see exact file list in JSON |
| Bluent `_content/...` endpoints | 105 | 132 | +27 endpoints, includes package asset modules |
| `bluent.ui.components.min.css` | 117,963 bytes | 215,756 bytes | content changed; inspect consumer selectors/computed style |
| `bluent.ui.global.js` | 57,525 bytes | 121,140 bytes | content changed; internal runtime bundle, not an app-owned script API |
| `bluent.ui.js` | 57,137 bytes | 121,140 bytes | content changed in the package output |
| `bluent.ui.charts.js` | 298,673 bytes | 337,466 bytes | content changed with Charts package work |
| Named brand theme CSS files | 10 | 10 | each named file has the same SHA-256 between these two snapshots |
| Consumer stylesheet order | theme → components → diagrams → app | same | no order change in this sample |

The ten named theme outputs are `default`, `excel`, `office`, `outlook`, `powerapps`, `powerbi`, `powerpoint`, `stream`, `teams` and `word`. Each file is 166,423 bytes in the 2.x snapshot; the hash comparison shows the corresponding theme file content is unchanged in the current v3 snapshot. These are ten brand theme bundles with the Light/Dark theme selectors in the bundle, not evidence that every app's theme host or custom overrides behave identically.

Additional package modules observed in the v3 manifest include Calendar, Checkbox, NumericField, RangeSlider, Slider and Diagram `fitToViewport`; Utilities contributes scoped component CSS. The report also detects two preview-only assets (`v3/danger-toggle.opt-in.preview.css` and `v3/issue-418-dialog-focus.preview.js`). Do not manually add private module scripts to the app. Keep documented component initialization and package asset loading; verify real `_content` routes, MIME and payloads.

### Compiled CSS lexical inventory — caveat

A token-level scan of the minified `Bluent.UI` components CSS reports 293 distinct class-like names and 49 declared custom-property names in the 2.x output, compared with 403 class-like names and 63 custom-property names in v3. The scanner finds 14 old class-like tokens absent from the v3 output and 124 new tokens. It also finds 12 old variable declarations absent from the v3 bundle and 26 new declarations. This parser is deliberately lexical: it does not prove that a token was emitted in live DOM, that every selector is consumer-supported, or that a custom property was documented as public. Some entries are generated/internal placement names. Use source and rendered consumer evidence below, not this count, to decide whether an app needs work.

The 12 old variable names with no same-name declaration in the v3 compiled components CSS are:

- `--bui-checkbox-indicator-backgroundColor`, `--bui-checkbox-indicator-borderColor`, `--bui-checkbox-indicator-color`
- `--bui-slider-direction`
- `--tag-dismiss-font-size`, `--tag-font-size`, `--tag-icon-font-size`, `--tag-line-height`, `--tag-space`
- `--tree-item-level`
- `--wizard-icon-size`, `--wizard-spacing`

Examples of newly declared names include `--bui-checkbox-indicator-size`, `--bui-otp-cell-gap`, `--bui-otp-cell-size`, `--bui-otp-font-size`, `--hit-target-size`, `--tag-inline-padding`, `--thumb-size`, `--wizard-step-gap` and `--wizard-step-size`. **There is no approved, complete old→new alias mapping.** Treat a consumer override using an old name as `Unknown` until the component owner confirms its semantics and the consumer is tested. Do not blanket substitute similarly named tokens or add compatibility aliases without an explicit decision and regression fixture. The detailed 12-property source trace and consumer upgrade procedure are in [the Issue #424 CSS variable override audit](../quality/evidence/issue-424/css-variable-override-audit.md).

### Confirmed DOM and CSS migration hotspots

| 2.x source/DOM contract | Current v3 source/DOM contract | Classification / consumer action |
| --- | --- | --- |
| Breadcrumb item separator is emitted as `li.seperator`; current page uses an anchor-like child path | separator is `li.separator[aria-hidden="true"]`; current-page content is a static `.current` span, and the list is a horizontal scrollport | **Breaking for custom selectors / additive semantics.** Update a consumer override only where it targets the package's separator or current-page anchor; test keyboard focus, RTL and a long trail. |
| DataGrid contains separate frozen/main virtualized row groups; rendered wrappers include `.rowgroup.freezed` and `.rowgroup.main` | DataGrid uses a single virtualization stream and a different row/cell structure; v3 styles use `.data-row` and `.cell` | **Breaking internal DOM hook.** Remove selectors that assume two scroll streams or the old wrappers. Rebuild custom styling through supported column parameters/templates and a consumer-owned wrapper. `DataGridColumn.Freezed` is still retained as an API alias; this CSS/DOM change is separate from the C# parameter contract. |
| RangeSlider thumbs use `.min-thumb` / `.max-thumb`, and progress positions use `--min-progress` / `--max-progress` with `--bui-slider-direction` | thumbs use `.lower-thumb` / `.upper-thumb`, lower/upper progress, a hit-target rail and a fill element; vertical mode uses a vertical gradient | **Breaking internal DOM/CSS hook.** Re-author deliberate app overrides after reviewing both thumb roles, track click, pointer drag, keyboard, disabled, vertical and RTL behavior. `--bui-slider-direction` has no direct replacement; do not inject a guessed alias. |
| DockContainer position classes are `top-aligned`, `bottom-aligned`, `left-aligned`, `right-aligned`; sizing emits `height`/`width` | top/bottom remain; horizontal alignment is logical `start-aligned`/`end-aligned`, and sizing emits `block-size`/`inline-size` | **Breaking custom selector/inline-style hook.** Use logical start/end CSS and retest Floating/Pinned regions in both `dir=ltr` and `dir=rtl`. |
| Wizard's consumer-facing styling could override `--wizard-spacing` and `--wizard-icon-size`; the old stylesheet contained transition-direction `.panels.forward/.backward` selectors | current layout uses `--wizard-step-gap`, `--wizard-step-size`, `.step-item`, `.step-action`, `.step-static` and a visible-panel entry animation; `.panels` remains an internal layout node | **Breaking custom token/selector semantics.** There is no one-to-one token mapping. Preserve the consumer's step labels/content; retest horizontal/vertical modes, reduced motion and keyboard focus rather than copying old transition overrides. |

The current source still emits some direction classes or internal names that the lexical minified-CSS scan classifies differently. For example, `.panels.forward/.backward` may remain in markup even though the v3 stylesheet no longer uses the old direction-specific rule. Do not claim that a selector is removed from DOM solely from a CSS bundle diff. The checked source paths are `BreadcrumbComponent`, `DataGridComponent`, `RangeSliderComponent`, `DockPanelComponent` and `WizardComponent` on both pinned snapshots.

### Consumer preservation and test gates

- Preserve Bootstrap Sass imports, grid/utilities and consumer mixins. The 2.x→v3 comparison does not authorize removal of Bootstrap build dependencies or any utility class.
- Keep the theme stylesheet before the component stylesheet and consumer overrides after the package styles unless the app has a separately tested cascade rule. The current sample's order is unchanged.
- Use the published/static-asset endpoints from the manifest; do not rely on physical `bin/wwwroot/_content` copies. Assert actual HTTP status, CSS/JS MIME and non-empty content in the target publish root.
- Test real rendered DOM and computed styles for at least one consumer route per affected component, in Light/Dark, LTR/Persian RTL and narrow responsive widths. Browser emulation and screenshots must be labelled as such; they do not prove native Windows Contrast Themes or spoken AT.
- Do not delete classes, variables, theme files or JS assets because the lexical inventory does not find a use in this sample. For an app-owned selector, retain it unless a code search and rendered browser test prove it is unnecessary in that specific application.

The complete per-file hash/route inventory is in `docs/v3/quality/evidence/issue-424/static-assets-diff.json`; the source-backed migration examples are in `docs/v3/migration/2x-to-3x.md`. A focused four-pair OrderDesk consumer smoke now covers Edge/Chrome × WASM/production-published InteractiveServer, with an additional Chrome 390×844 Dark/RTL check. The broader per-component computed-style/cascade and screenshot-parity matrix, additional breakpoints, forced-colors/reduced-motion assertions and native OS/assistive-technology checks remain open #424 acceptance gates.


## 2026-12-24 — fresh Edge computed-style confirmation of CSSM-05

The Issue #424 M129 follow-up exercised the actual compiled theme/components CSS assets in Edge 159.0.4402.78. All **7/7** representative computed-style assertions passed: baseline 4px, unlayered consumer override 13px, token override 14px, normal layered proposal loses to unlayered library CSS, layered !important wins, and nested dark-scope background resolves to rgb(41, 41, 41). Detailed asset hashes and boundaries are in docs/v3/quality/evidence/issue-424/runtime/m129-css-consumer-overrides-edge.json. CSS was inlined into a static fixture; this confirms cascade behavior, not a rendered Blazor app or published asset route. Full component/breakpoint/theme and pixel-parity acceptance remains open.

### DataGrid frozen-column header parity — failed runtime probe (2026-12-24)

A real Edge run on the paired OrderDesk consumer found that v3 frozen body cells remain sticky during horizontal scroll but the matching header cell does not. The defect occurs in RTL (header x=365 vs body x=230) and LTR (header x=-110 vs body x=25) at 390×844. The 2.x RTL baseline keeps the frozen header/body aligned. Pixel comparison of the RTL post-scroll pair found 13.412% changed pixels at tolerance 8. The source-backed likely interaction is the separate header scroll-sync target combined with overflow-hidden header containers; exact root cause is not yet proven. Full reproduction and source evidence: `docs/v3/quality/evidence/issue-424/runtime/m129-datagrid-frozen-header-scroll-edge.json`. This is a high-severity migration blocker for consumers using frozen columns; do not report DataGrid frozen-column parity as accepted until the header/body sticky behavior and LTR/RTL browser regression tests pass.
