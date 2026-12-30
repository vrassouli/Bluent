# Issue #515 — delegated AI review record

**Review status:** completed and integrated. PR #690 merged into `bluent-v3` on 2026-12-17 (final head `29bac70abe3b1fa588853bea1fb567888ae9eaaa`; merge `06f0fde2580ddfa9cfce50d19888305c192b06ca`). Issue #515 is closed and Project #5 Status is `Done`. Exact final-head hosted checks: 61 success, 4 skipped, 1 cancelled, 0 failures; final-head WebKit cancellation is recorded separately below.

## Reviewed scope

- Public API, inherited base contract, markup and parent Card SCSS.
- Parent Card interaction/keyboard/accessibility ownership and #411 historical finding.
- Owned Penpot page 114 / CardPreview board; editable engineering proposal inspected, not a human design sign-off.
- Showcase, InteractiveServer probe, renderer tests, CSS output and documentation/migration/Skill coverage.

## Decisions

1. Preserve exactly two nullable RenderFragment parameters: ChildContent and Logo.
2. Keep one plain div.card-preview, ChildContent first, optional div.logo second.
3. Keep CardPreview presentational. Card owns chrome, sizing, appearance, orientation, theme, focus, keyboard and whole-card semantics.
4. Constrain common media to available inline size and clip overflow without object-fit, crop, fixed vertical height or forced aspect ratio.
5. Preserve horizontal 64 × 64px slot and 32 × 32px Logo at 12px logical insets.
6. Keep RTL visual mirroring logical; DOM and keyboard order are unchanged.

## Findings and remediation

| Severity | Finding | Resolution |
|---|---|---|
| Resolved | Focused test harness lacked service-extension namespace | Correct using added; 12/12 focused tests pass |
| Resolved | HtmlRenderer emits Persian as numeric entities | Assertions cover actual serialized output |
| Resolved | Preview had no clipping and common media could exceed inline bounds | Parent Card SCSS updated; compiled CSS and minified asset regenerated |
| Resolved | First production probe was launched with repository root as content root, so published static-asset endpoints returned empty bodies | Re-launched from the publish directory; CSS endpoint returns 210,211 bytes and app scoped CSS 250 bytes; Chrome computed styles now resolve to Fluent/Segoe UI |
| Resolved with residual CI nuance | Hosted PR CI | Implementation-head `888b41fb461a7ec2d30d4923d8126f7e8245eb94` checks passed, including WebKit 35/35. Final integrated PR head `29bac70abe3b1fa588853bea1fb567888ae9eaaa` aggregated 61 success / 4 skipped / 1 cancelled / 0 failures; final-head WebKit was cancelled. |

## Verification performed

- Focused CardPreview tests: 12/12 passed.
- Full Release solution build with `-warnaserror`: 0 warnings, 0 errors.
- Full solution tests: 869/869 passed.
- Sass build passed (existing upstream Bootstrap/Dart Sass deprecation warnings only).
- v3 docs contract: 0 findings; Skill contract: 7 files, 0 errors; Markdown links: 538 files, no broken links; `git diff --check` passed.
- Production-published InteractiveServer host: `/compatibility/card-preview-server` and `/components/card-previews` loaded in Chrome at 320 × 800. InteractiveServer ready marker present; computed body font resolves to Segoe UI; published component CSS served with 200 and 210,211 bytes; app scoped CSS served with 200 and 250 bytes; browser diagnostics had no console errors or page exceptions.
- Persian RTL section rendered in the production showcase. The page includes vertical/horizontal parent layouts, Logo/media-only cases, Card size/appearance variants, and independent child actions.

- Implementation-head hosted PR CI on `888b41fb461a7ec2d30d4923d8126f7e8245eb94`: Chrome/Edge Server and WebAssembly compatibility cells passed; hosted Firefox portal and WebKit macOS InteractiveServer D2-D5 passed. WebKit job 154078273799 (run 49905269944, attempt 3) passed **35/35 assertions, 0 errors** and uploaded [trace/screenshot/server-diagnostics artifact](https://github.com/vrassouli/Bluent/actions/runs/49905269944/artifacts/17083739254). Final PR head `29bac70abe3b1fa588853bea1fb567888ae9eaaa` later merged as `06f0fde2580ddfa9cfce50d19888305c192b06ca`; its check aggregation is 61 success / 4 skipped / 1 cancelled / 0 failures, with final-head WebKit run 50067423908 cancelled.
## Not claimed / remaining boundary

- Edge and WebAssembly browser cells were not exercised in the local manual session; the implementation-head hosted CI matrix separately passed Chrome/Edge × Server/WebAssembly. These checks are tied to head `888b41fb461a7ec2d30d4923d8126f7e8245eb94`; the final PR-head WebKit job was cancelled. No local Edge/WASM run is claimed.
- No native OS contrast-theme, physical touch-device or spoken screen-reader test is claimed.
- Chromium semantic snapshot is not spoken assistive-technology acceptance.
- Penpot is an editable engineering proposal; no independent human designer sign-off or pixel-diff certification is claimed.
- PR #690 is already integrated into `bluent-v3`; Issue #515 is closed / Project #5 Done. This v3 integration does not authorize a stable `Dev`/main merge, NuGet publish, tag or deployment.

## Post-merge reconciliation (2026-12-23)

- PR #690 final head `29bac70abe3b1fa588853bea1fb567888ae9eaaa` merged as `06f0fde2580ddfa9cfce50d19888305c192b06ca` on 2026-12-17. Issue #515 closed; Project #5 Status `Done`.
- Final PR-head CI aggregation: **61 success / 4 skipped / 1 cancelled / 0 failures**. Final-head WebKit D2-D5 (run 50067423908) was cancelled. A separate run 49905269944 / job 154078273799 on implementation head `888b41fb461a7ec2d30d4923d8126f7e8245eb94` passed 35/35; attribute that result only to the earlier implementation head.
- Current CardPreview-focused tests **12/12** and Sass build pass. Historical full Release solution build **0 warnings / 0 errors**; tests **869/869**.
- No post-merge diff in CardPreview source, CSS, focused tests, dedicated showcase or route. No CardPreview API/markup/CSS change after merge.
- No native OS Contrast Themes, spoken AT, physical touch, human designer sign-off, pixel-diff or WCAG conformance claim is made.