# Bluent v3 CardFooter — Issue #514 task Skill

> **Unreleased v3 task work.** Use only with [Issue #514](https://github.com/vrassouli/Bluent/issues/514), task branch v3/issue-514-cardfooter, and PR targeting bluent-v3. This is not a stable v3 API or NuGet release. Existing 2.x Card documentation remains authoritative for released consumers.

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

Keep all changes on v3/issue-514-cardfooter and the PR base on bluent-v3. Record AI-performed review accurately. Do not claim human designer sign-off, native OS/AT acceptance or pixel-diff certification from editable engineering proposal boards or browser screenshots. Do not merge to Dev/main, publish NuGet, tag or deploy.
