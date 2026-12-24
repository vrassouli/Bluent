# Issue #514 — CardFooter evidence log

> **Completed and integrated:** PR [#683](https://github.com/vrassouli/Bluent/pull/683) merged Issue #514 into `bluent-v3` on 2026-12-16 (final PR head `c990f52c96f3465b0485f73eafee47df6ca36aea`; merge `6ed8b2cb0a091d88eced1147200fb85b858b5532`). Issue #514 is closed and Project #5 Status is `Done`. This is unreleased v3 integration, not a stable 2.x/NuGet release.

## Scope and implementation

- Component: Bluent.UI.Components.CardFooter.
- Direct parameter preserved: ChildContent: RenderFragment? only.
- Component implementation, production CSS, JS, localization and package dependencies are unchanged.
- Demo: /components/card-footers (InteractiveAuto); production Server probe: /compatibility/card-footer-server.
- Focused tests: CardFooterRenderTests.cs (7/7).
- Design source: owned Bluent v3 Design System Penpot file, Page 111; four editable engineering boards, exact IDs in the design/API contract.
- Refreshed local runtime source revision: 4c1f0ea179dfd39c6a78ca80a067bc26edfa73d1. The subsequent evidence commit only refreshes reports and review records.

## Acceptance evidence

| Area | Result |
| --- | --- |
| Focused API / HtmlRenderer tests | 7/7 passed |
| Demo Pages and production SSR Release builds | 0 warnings / 0 errors |
| Full solution Release build with warnings as errors | 0 warnings / 0 errors |
| Full solution tests | 845/845 passed; 0 skipped |
| v3 docs contract / Skill contract | 0 findings / 0 errors |
| Markdown links | 524 files checked |
| git diff --check | PASS |
| Chrome / WebAssembly | 19/19 |
| Chrome / production InteractiveServer | 19/19 |
| Edge / WebAssembly | 19/19 |
| Edge / production InteractiveServer | 19/19 |
| CardFooter browser matrix | 76/76 assertions; zero runtime errors |
| CardFooter screenshots | 12 PNGs: desktop, RTL and 320px per browser/render-mode |
| Shared generic Edge / production InteractiveServer probe | 101/101 locally on Dev01; 0 errors |
| Actual Edge native site zoom | 10/10 at 200%; 10/10 at 400%; zero horizontal overflow |
| Generic compatibility screenshots | 7 runtime PNGs and 2 native zoom PNGs retained |
| Fresh exact-head hosted PR CI | 10/10 workflows passed on c990f52c96f3465b0485f73eafee47df6ca36aea; run links in the AI review record |

CardFooter browser reports cover wrapper/semantics, parent Card group semantics, mouse callbacks and browser-emulated touch, Tab/Enter, empty content, parent variants, Persian RTL and DOM order, 320px overflow, wrapping, browser errors and failed network responses. Emulated touch is not physical hardware acceptance.

## Previous hosted Edge / Server failure

The earlier hosted Bluent v3 Real Compatibility Browsers run on predecessor head 2fdd104eb480c6400a647c42312da79d4b1d2c06 failed only its shared Edge / Server compatibility cell. The failing scenario was the generic CompatibilityProbe (TextField input binding and callback interactions), not the CardFooter route. The root cause was not established; the failure is not dismissed as a flake, and no test was weakened or skipped.

After rebasing onto current bluent-v3 (including TreeItem #520), the same generic Edge / production InteractiveServer probe passed locally on Dev01: 101/101 checks, 0 errors. Native Chromium site zoom passed 10/10 at both 200% and 400%, with zero settled horizontal overflow and working Enter callback. The subsequent exact-head hosted PR run on c990f52c96f3465b0485f73eafee47df6ca36aea passed all 10/10 workflows, including Edge/Server and Edge/WASM. JSON and PNG evidence is retained in compatibility-edge-server/.

## Review decisions and limits

- CardFooter is a plain wrapper, not an independent action widget. Parent Card owns surface and root semantics; child controls own their behavior.
- Static/composite Card is the allowed composition for independently operable footer actions.
- RTL changes visual inline placement only; DOM/source order remains Tab order.
- Browser-emulated forced-colors/reduced-motion does not certify native Windows Contrast Themes. DOM/AX checks are not spoken Narrator/NVDA/VoiceOver acceptance.
- Penpot boards are editable AI-authored engineering proposals, not human designer sign-off or pixel-diff certification.
- NuGet publication, stable Dev/main merge, tagging and deployment are outside this v3 task.

## Post-merge reconciliation (2026-12-23)

- PR #683 final head `c990f52c96f3465b0485f73eafee47df6ca36aea` merged as `6ed8b2cb0a091d88eced1147200fb85b858b5532` on 2026-12-16. Issue #514 is closed and Project #5 Status is `Done`.
- Exact-head hosted PR #683 CI: **52 successes, 4 conditional skips, 0 failures**. This is distinct from the 10/10 workflow summary in the original evidence table.
- Historical M90 full Release solution build: **0 warnings / 0 errors**, solution tests **845/845** with 0 skipped. Current checkout focused `CardFooterRenderTests`: **7/7** and Sass build passes.
- The dedicated CardFooter route matrix passed **76/76** across Chrome/Edge × WebAssembly/production InteractiveServer, 19/19 per cell, with zero runtime/network errors. The 12 CardFooter PNGs, generic Edge/Server compatibility (101/101) and actual Edge site zoom (10/10 at 200%, 10/10 at 400%) remain retained.
- Post-merge source attribution: the only shared `_card.scss` diff is commit `06f0fde2` / PR #690 / Issue #515 CardPreview; it adds `.card-preview` and `.card-floating-action` styling only. `.card-footer` selectors, CardFooter component source, tests and showcase remain unchanged after #683.
- Residual limits remain: browser-emulated touch is not physical touch; no native OS Contrast Themes, spoken Narrator/NVDA/VoiceOver, independent human design sign-off or pixel-diff certification is claimed.