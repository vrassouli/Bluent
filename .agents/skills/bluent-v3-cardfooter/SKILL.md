# Bluent v3 CardFooter — Issue #514 task Skill

> **Completed and integrated:** PR [#683](https://github.com/vrassouli/Bluent/pull/683) merged Issue #514 into `bluent-v3` on 2026-12-16 (final head `c990f52c96f3465b0485f73eafee47df6ca36aea`; merge `6ed8b2cb0a091d88eced1147200fb85b858b5532`). Issue #514 is closed and Project #5 Status is `Done`. This remains unreleased v3 integration; existing 2.x Card documentation remains authoritative for released consumers.

## Sources of truth

- Canonical reference: docs/v3/components/card-footer.md
- Design/API contract: docs/v3/design/CARDFOOTER-DESIGN-AND-API-CONTRACT.md
- API/asset inventory: docs/v3/design/CARDFOOTER-API-ASSET-INVENTORY.md
- Migration: docs/v3/design/MIGRATION-IMPACT-LEDGER.md, M90
- Evidence: docs/v3/quality/evidence/issue-514/README.md
- Owned Penpot file: Bluent v3 Design System, file b64f6665-c9ab-80b5-8008-c4ac99d9d000, page 111 9496bca2-43d8-8054-8009-1ac3b680f0ee; four editable boards: 9496bca2-43d8-8054-8009-1ac3b6aa79d5, 9496bca2-43d8-8054-8009-1ac42fe8f50e, 9496bca2-43d8-8054-8009-1ac45d5e6e64, 9496bca2-43d8-8054-8009-1ac4619bb647.
- Parent Card: docs/v3/components/card.md, .agents/skills/bluent-v3-card/SKILL.md
- Adjacent slots: docs/v3/components/card-header.md, docs/v3/components/card-content.md
- Source: src/Bluent.UI/Components/CardComponent/CardFooter.razor(.cs)
- Parent style: src/Bluent.UI/Styles/Components/_card.scss
- Demo: /components/card-footers, CardFooters.razor, shared CardFooterShowcase.razor(.css)
- InteractiveServer probe: /compatibility/card-footer-server
- Focused tests: tests/RegexSampleGeneratorTest/CardFooterRenderTests.cs

## API and ownership rules

- Preserve exactly one direct Parameter: ChildContent: RenderFragment?, default null.
- Inherited members remain Id, Class, Style, AdditionalAttributes, Tooltip, TooltipContent, TooltipPlacement, TooltipAppearance and DisplayTooltipArrow.
- Root remains one plain div.card-footer. Empty content remains an empty wrapper.
- Do not add Size, Appearance, Orientation, Disabled, OnClick, Href, selected state, action callback, keyboard handling or focus parameters.
- Do not add a footer surface, shadow, separator, padding token, independent motion, JS module, localization resource, package dependency or CSS breakpoint.
- Existing parent CSS remains flex row / wrap / 12px gap / shrink-safe. Card owns outer slot spacing (8/12/16px), sizes, appearances, surface, theme and root interaction semantics.
- Child buttons/links retain their own names, native roles, keyboard/pointer behavior, disabled state and focus-visible treatment.
- Use a static/composite Card for independently operable footer descendants. Never nest child controls inside whole-card action, selectable Card or linked Card.
- RTL changes logical visual placement only; never reverse DOM or Tab sequence.

## Verification

Run from repository root:

    dotnet test tests/RegexSampleGeneratorTest/RegexSampleGeneratorTest.csproj -c Release --no-restore --filter FullyQualifiedName~CardFooterRenderTests
    dotnet build src/Bluent.UI.Demo.Pages/Bluent.UI.Demo.Pages.csproj -c Release --no-restore -warnaserror
    dotnet build src/Bluent.UI.Demo.SSR/Bluent.UI.Demo.SSR.csproj -c Release --no-restore -warnaserror
    python scripts/quality/check_v3_docs_contract.py
    python scripts/quality/check_v3_skill_contract.py
    python scripts/quality/check_markdown_links.py
    dotnet build Bluent.sln -c Release --no-restore -warnaserror
    dotnet test Bluent.sln -c Release --no-build

Run the dedicated Chrome/Edge browser probe against /components/card-footers InteractiveAuto and /compatibility/card-footer-server production InteractiveServer. Check action callback feedback with mouse and browser-emulated touch, Tab/Enter order, RTL, narrow/320px wrapping, parent size/appearance inheritance, no horizontal overflow and zero browser runtime/network failures. Browser-emulated touch is not physical touch-device acceptance. Browser emulation is not native OS Contrast Themes; AX/DOM inspection is not spoken screen-reader acceptance. Never claim physical touch, native OS or spoken AT without direct evidence.

## Review boundary

Historical task branch `v3/issue-514-cardfooter` was merged into `bluent-v3` via PR #683; no implementation remains pending for #514. Record the review as AI-performed, not human sign-off. Do not claim native OS/AT acceptance or pixel-diff certification from editable engineering boards or browser screenshots. Do not merge other v3 work to Dev/main, publish NuGet, tag or deploy without explicit final approval.

## Post-merge audit (2026-12-23)

- Exact-head PR #683 CI: **52 successes, 4 conditional skips, 0 failures**. Issue #514 is closed and Project #5 Status is `Done`.
- Current checkout `CardFooterRenderTests`: **7/7**; Sass build passed. Historical full Release solution build: **0 warnings / 0 errors**; full Release tests **845/845**, zero skips. Demo.Pages and Demo.SSR Release builds were clean.
- Dedicated CardFooter acceptance matrix: **76/76** assertions across Chrome/Edge × WebAssembly/production InteractiveServer (19/19 each), zero runtime errors; 12 screenshots (desktop, Persian RTL and 320px each cell). Shared generic Edge/Server compatibility probe 101/101 and native browser site zoom 10/10 at both 200% and 400% were retained in the M90 task evidence.
- No post-merge diff exists in `CardFooter.razor(.cs)`, `CardFooterRenderTests.cs`, `CardFooterShowcase.razor` or `CardFooters.razor`. The only later diff in the shared `_card.scss` is PR #690 / Issue #515 (CardPreview), scoped to `.card-preview` and `.card-floating-action`; `.card-footer` rules remain unchanged. Do not attribute it to M90.
- CardFooter remains a plain `div.card-footer` with only `ChildContent`; Card owns outer spacing (8/12/16px), surface, sizes, appearances and whole-card semantics. Independent child actions are allowed only inside static/composite Card.
- Residual limits: browser touch emulation is not physical hardware; no native OS contrast certification, spoken screen-reader acceptance, pixel-diff or independent human designer sign-off is claimed. Penpot boards are AI-authored engineering proposals.