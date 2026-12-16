# Issue #513 - delegated review record

**Status:** implementation and local acceptance complete; exact-head hosted CI pending.

## Findings and decisions

| Severity | Finding | Decision / disposition |
|---|---|---|
| Informational | CardContent previously had only a parent family-level reference; standalone API and ownership boundaries were difficult to discover. | Added canonical reference, API/asset inventory, contract, task Skill and M86 migration entry. |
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

## Remaining gates

Full-solution Release build passed with 0 warnings/errors; all 822 solution tests pass with 0 failed/0 skipped. Docs contract (0 findings), Skill contract (0 errors), 499-file Markdown link check, Sass and git diff checks pass. The only automated gate not yet exercised is exact-head GitHub Actions after PR creation. Native OS contrast themes, physical touch hardware and spoken screen-reader sessions remain outside this browser-emulation evidence.
