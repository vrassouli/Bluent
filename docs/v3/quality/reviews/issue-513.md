# Issue #513 - delegated review record

**Status:** completed and integrated. PR #680 merged to `bluent-v3` on 2026-12-16; Issue #513 is closed and Project #5 Status is `Done`. Delegated AI technical/design review is recorded below; no independent human designer sign-off is claimed.

## Findings and decisions

| Severity | Finding | Decision / disposition |
|---|---|---|
| Informational | CardContent previously had only a parent family-level reference; standalone API and ownership boundaries were difficult to discover. | Added canonical reference, API/asset inventory, contract, task Skill and M87 migration entry. |
| Informational | No focused standalone demo or independent renderer tests existed. | Added InteractiveAuto showcase, same shared content on production InteractiveServer, and eleven source-backed renderer/reflection tests. |
| No product defect found | Existing wrapper forwards ChildContent/base attributes and renders a plain div.card-content; parent CSS supplies shrinkability and safe wrapping. | Keep product API/CSS/JS unchanged; do not invent a size/appearance or interactive API for a presentational slot. |
| Fixed in verification | Initial assertions assumed default class names/literal Unicode serialization that differed from actual HtmlRenderer output. | Updated assertions to check source-backed parent classes, actual wrapper class and HTML-decoded content. |
| Fixed in demo/theme review | Loading the Excel legacy theme as a page-global stylesheet made it override nested theme samples. | Removed page-global legacy theme loading; exercise actual scoped Bluent v3 data-bui-v3-tokens, data-bui-theme, data-bui-brand and the v3 semantic-link token bridge. |

## Criteria inspected

- Exact declared public [Parameter] set, inherited base members and forwarded attributes.
- Null/empty content, DOM order, rich fragments and wrapper-only semantics.
- Parent static group, whole-card action, selectable checkbox, native link, disabled action and disabled link semantics.
- Parent ownership of size/appearance/theme, focus, keyboard and disabled state.
- Penpot anatomy, true parent-context variants, RTL/reflow, theme and accessibility boundaries.
- InteractiveAuto/production InteractiveServer parity.
- Browser accessibility tree, click/keyboard/touch emulation, 320px reflow, forced-colors/reduced-motion emulation, runtime exceptions and network failures.

## Confirmed checks

- Focused CardContent renderer/reflection tests: **11/11**.
- Demo.Pages Release build: **0 warnings / 0 errors**.
- Demo.SSR Release build: **0 warnings / 0 errors**.
- Real browser matrix: **96/96** (Chrome/Edge x WebAssembly/production InteractiveServer), no runtime errors and no failed network responses. JSON and screenshot evidence is retained in the four issue-513-{Browser}-{RenderMode} folders.

## Verification and residual limits

The pre-merge full-solution Release build passed with 0 warnings/errors; all 834 solution tests passed with 0 failed/0 skipped. Docs contract (0 findings), Skill contract (0 errors), 510-file Markdown link check, Sass and git diff checks passed. The prior hosted CI run had one Edge/InteractiveServer compatibility-cell failure. That failure was not reproduced after rebasing: the same live probe passed in all four local Chrome/Edge × Server/WebAssembly cells at 101/101 each, with 0 errors. Exact-head hosted PR #680 CI completed with **52 successes, 3 conditional skips and 0 failures**. Native OS contrast themes, physical touch hardware and spoken screen-reader sessions remain outside this browser-emulation evidence.

## Post-rebase verification (2026-12-16)

- Rebased the task branch onto the latest `origin/bluent-v3`. Preserved NavItem migration M85 and DrawingCanvas migration M86; renumbered the CardContent additive entry to M87 and updated all CardContent references.
- Focused CardContent tests: **11/11**. Full Release solution build: **0 warnings / 0 errors**. Full Release solution tests: **834/834**, 0 failed, 0 skipped.
- Docs contract: **0 findings**. Skill contract: **0 errors**. Markdown link check: **510 files**. Sass build and `git diff --check`: passed.
- Re-ran the general compatibility runtime probe against the rebased tree: Chrome/Server **101/101**, Edge/Server **101/101**, Chrome/WebAssembly **101/101**, Edge/WebAssembly **101/101**; all four have **0 errors**. Browser zoom at 200% and 400% passed **10/10** for every cell, with no horizontal overflow. Full JSON and screenshot evidence is retained under `docs/v3/quality/evidence/issue-513/rebased-compatibility/`.
- The previous hosted Edge/Server failure was in the generic Blazor compatibility fixture, not in CardContent. The failure did not reproduce in the four local post-rebase runs. This does not replace the exact-head hosted CI rerun.
- CardContent-specific browser checks remain **96/96** across Chrome/Edge × WebAssembly/production InteractiveServer, with zero runtime errors and zero failed network responses.

No native Windows Contrast Themes certification, physical-device touch test, spoken Narrator/NVDA/VoiceOver session, independent human designer sign-off or final font pixel-diff certification is claimed.
## Post-merge reconciliation (2026-12-23)

- PR #680 final head `c4a3f1664e44defe0daecfcf5ec7453bd3722379` merged as `aedf7fc17c8d9fde6289fa533c9b3eb745392d83` on 2026-12-16. Issue #513 is closed; Project #5 Status is `Done`.
- Exact-head hosted CI: **52 successes, 3 conditional skips, 0 failures**. This resolves the pending statement in the original evidence record.
- Current checkout `CardContentRenderTests`: **11/11**; current Sass build passed. The existing M87 task record retains the historical full Release solution build (0 warnings/errors) and **834/834** tests.
- `CardContent.razor(.cs)`, focused tests and showcase have no post-merge diff. The later shared `_card.scss` change is PR #690 / CardPreview: it changes `.card-preview` and `.card-floating-action` rules, not `.card-content` styling or the CardContent wrapper contract.
- Native OS contrast themes, physical touch hardware, spoken Narrator/NVDA/VoiceOver, independent human designer sign-off and pixel-diff certification remain unclaimed.