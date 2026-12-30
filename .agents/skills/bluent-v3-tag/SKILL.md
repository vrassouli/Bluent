# Bluent v3 Tag — Issue #447 handoff

> **Completed · merged into bluent-v3 on 2026-12-02.** PR #584 is the integration record for Issue #447. The implementation remains unreleased and isolated from stable 2.x packages and deployments.

## Source of truth

- Issue: https://github.com/vrassouli/Bluent/issues/447
- Merged PR: https://github.com/vrassouli/Bluent/pull/584 (squash merge 89fabc5459b2ce9caff4632461d43bb894f86060; exact-head hosted CI 13/13; Issue closed and Project #5 Status Done)
- Canonical reference: docs/v3/components/tag.md
- Design/API contract: docs/v3/design/TAG-DESIGN-AND-API-CONTRACT.md
- Migration ledger: docs/v3/design/MIGRATION-IMPACT-LEDGER.md, M34
- Owned Penpot file **Bluent v3 Design System**, file b64f6665-c9ab-80b5-8008-c4ac99d9d000, page 69 2d867da4-b22b-803b-8009-07cc76a3daf6; three boards are listed in the canonical component reference.
- Source: src/Bluent.UI/Components/TagComponent/
- Styles: src/Bluent.UI/Styles/Components/_tag.scss
- Resources: src/Bluent.UI/Components/TagComponent/Resources/
- Demo: /components/tags, src/Bluent.UI.Demo.Pages/Pages/Components/Tags.razor
- Tests: tests/RegexSampleGeneratorTest/TagRenderSemanticsTests.cs

## Public API

Direct parameters are Title, Dismissable, Icon, OnClick, OnDismiss, and the additive DismissButtonAriaLabel. Inherited base inputs include Id, Class, Style, AdditionalAttributes, Tooltip, TooltipContent, TooltipPlacement, TooltipAppearance, and DisplayTooltipArrow. See the canonical reference for exact types and semantics.

## Contract rules

- Static Tag is informational and not focusable by default.
- Dismissable=true without OnClick renders one native button for the whole Tag. Its accessible name is localized Dismiss {Title}; caller DismissButtonAriaLabel overrides it. The X glyph is decorative.
- OnClick without Dismissable renders one native primary-action button (retained Bluent compatibility extension).
- OnClick + Dismissable renders two sibling buttons: primary then dismiss. Never nest buttons.
- OnDismiss is a consumer notification; the Tag does not remove itself or own the parent's collection.
- Native disabled disables the available actions; handlers independently guard disabled state.
- Static/split-action tooltip roots receive tabindex=0 only when needed. A native single-action root needs no extra tab stop. Caller tabindex wins.
- Use dir=auto and logical CSS for RTL; wrap long content, do not truncate.
- No TagGroup, TagPicker, overflow, selected/toggle, status-color, size, counter, or ChildContent API is introduced.

## Verification commands

    dotnet build Bluent.sln --configuration Release --no-restore -warnaserror
    dotnet test Bluent.sln --configuration Release --no-build
    dotnet test tests/RegexSampleGeneratorTest/RegexSampleGeneratorTest.csproj --configuration Release --no-restore --filter FullyQualifiedName~TagRenderSemanticsTests
    python scripts/quality/check_v3_docs_contract.py
    python scripts/quality/check_v3_skill_contract.py
    python scripts/quality/check_markdown_links.py
    python scripts/quality/test_v3_compiled_contract.py -v
    dotnet run --project scripts/quality/v3_compiled_inventory/V3CompiledInventory.csproj -c Release -- . --check-contracts
    node --check scripts/quality/probe_v3_tag.mjs

Run one real browser cell with:

    pwsh -NoProfile -File scripts/quality/run_v3_tag.ps1 -Browser Chrome -Mode WebAssembly
    pwsh -NoProfile -File scripts/quality/run_v3_tag.ps1 -Browser Chrome -Mode Server
    pwsh -NoProfile -File scripts/quality/run_v3_tag.ps1 -Browser Edge -Mode WebAssembly
    pwsh -NoProfile -File scripts/quality/run_v3_tag.ps1 -Browser Edge -Mode Server

## Final completion checkpoint — 2026-12-02

- Bluent.UI, Demo.Pages and Demo.SSR Release builds: 0 warnings / 0 errors each.
- Full solution Release build: 0 warnings / 0 errors.
- Full solution tests: 403/403; focused Tag HtmlRenderer tests: 16/16.
- Compiled CLR inventory: 140 public component types, 8 owned public base contracts, 814 component properties; the #447 API regression suite passes 14/14 and pins the sole additive Tag parameter DismissButtonAriaLabel (String / Blazor Parameter).
- Chrome/Edge × WebAssembly/InteractiveServer: 28/28 in each cell, 112/112 total. JSON and desktop/320px screenshots are retained under docs/v3/quality/evidence/issue-447/.
- Browser checks cover native element semantics, Tooltip after real Tab focus and hover, Enter/Space and pointer callbacks, exactly-once event counts, disabled attributes, accessible names/Chromium AX tree, Persian RTL and 320px no-overflow wrapping.
- Docs contract: 0 findings; Skill contract: 0 errors; 285 Markdown files scanned with no broken links.
- Browser cleanup reported 0 remaining owned processes in all four runs; no unexpected JS exceptions, console errors or application network failures.
- Not run / not claimed: native Windows Contrast Themes, spoken Narrator/NVDA/VoiceOver, independent human Penpot approval, pixel-diff certification. The three Penpot boards are editable AI-reviewed proposals, not a human-signed acceptance record.
- PR #584 was marked Ready for review, technically reviewed under delegated maintainer authority, and squash-merged into bluent-v3 as 89fabc5459b2ce9caff4632461d43bb894f86060. Exact-head hosted CI completed 13/13 successfully; WebKit Portal Lab passed on rerun attempt 2 after an earlier cancelled attempt.
## Release isolation

PRs for #447 must target bluent-v3. Never merge this task into Dev, main, a stable/release branch or 2.x. Do not publish NuGet or deploy from the task branch. The bluent-v3 integration merge is the completion target; #421 wider Component Lab coverage remains separate; #418 D1–D5 is complete and its opt-in aliases do not imply automatic Tag consumer migration. Any broader adoption remains under #424.
