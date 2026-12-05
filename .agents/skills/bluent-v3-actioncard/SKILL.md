# Bluent v3 ActionCard — #453 task handoff (in progress)

> **Unreleased v3 task-branch work.** Use only with [Issue #453](https://github.com/vrassouli/Bluent/issues/453), branch v3/issue-453-actioncard, and integration target bluent-v3. This is not a released v3 API or NuGet package. Released consumers must use the existing [2.x ActionCard reference](../../../docs/components/action-card.md).

## Sources of truth

- [Canonical v3 ActionCard record](../../../docs/v3/components/action-card.md) — source-backed API, composition, semantics, styling, demo, validation and migration.
- [ActionCard design/API contract](../../../docs/v3/design/ACTIONCARD-DESIGN-AND-API-CONTRACT.md) — owned Penpot provenance, Fluent 2 mapping, native controls and open acceptance gates.
- [Issue #453](https://github.com/vrassouli/Bluent/issues/453) — acceptance criteria and status.
- Owned Penpot file Bluent v3 Design System, file b64f6665-c9ab-80b5-8008-c4ac99d9d000, page 74 f0396373-e533-80a1-8009-0ccab6d983b8; boards f0396373-e533-80a1-8009-0ccab70bb679 (anatomy/API), f0396373-e533-80a1-8009-0ccac3604936 (states/themes), and f0396373-e533-80a1-8009-0ccad01d99b9 (keyboard/RTL/acceptance). They are labelled AI REVIEWED · V3 PROPOSAL, not human sign-off.
- Source: src/Bluent.UI/Components/ActionCardComponent/ActionCard.razor(.cs) and ActionCardGroup.razor(.cs).
- Styles: src/Bluent.UI/Styles/Components/_action-card.scss and _action-card-group.scss.
- Demo: /components/action-cards, src/Bluent.UI.Demo.Pages/Pages/Components/ActionCards.razor.
- Focused renderer tests: tests/RegexSampleGeneratorTest/ActionCardRenderSemanticsTests.cs.

## Public contract and composition

- Keep Title, Description, DescriptionContent, Icon, IconContent, HeaderAction, ChildContent, IsExpanded, IsExpandedChanged, OnClick, Href and DeferredLoading. No dedicated Disabled parameter exists; the shared boolean HTML disabled attribute is used.
- Inherited members include Id, Class, Style, AdditionalAttributes, Tooltip, TooltipContent, TooltipPlacement, TooltipAppearance and DisplayTooltipArrow.
- Href wins over OnClick and renders a native anchor. Without Href, OnClick renders a native button. If that action/link also has ChildContent, render disclosure as a separate sibling button. If disclosure is the only primary behavior, the header button owns aria-expanded/aria-controls.
- Keep HeaderAction outside the primary button/link and disclosure. Do not put interactive controls inside the primary title/description. Expanded ChildContent is rendered outside the header.
- IsExpandedChanged receives the proposed next Boolean value. DeferredLoading mounts on first expansion and retains the subtree while collapsed.
- ActionCardGroup provides semantic grouping only. Never invent selection, radio, toolbar keyboard, roving focus, arrow-key, or focus-trap behavior.
- Tooltip attaches to the root, so a tooltip-bearing root is keyboard reachable; respect caller-provided tabindex and accessible naming. Do not override the component-owned root role/label relationship or generated panel IDs through unmatched attributes.

## Verification

    dotnet test tests/RegexSampleGeneratorTest/RegexSampleGeneratorTest.csproj --configuration Release --no-restore --filter FullyQualifiedName~ActionCardRenderSemanticsTests
    dotnet build src/Bluent.UI/Bluent.UI.csproj --configuration Release --no-restore -warnaserror
    dotnet build src/Bluent.UI.Demo.Pages/Bluent.UI.Demo.Pages.csproj --configuration Release --no-restore -warnaserror
    npm run build:scss --prefix src/Bluent.UI
    python scripts/quality/check_v3_docs_contract.py
    python scripts/quality/check_v3_skill_contract.py
    node scripts/quality/inspect_v3_actioncard_evidence.mjs
    dotnet build Bluent.sln --configuration Release --no-restore -warnaserror
    dotnet test Bluent.sln --configuration Release --no-build

Local Chrome/Edge × WebAssembly/Production InteractiveServer runtime probes currently pass 64/64 assertions, with 20 integrity-checked PNG captures (see the evidence README). HtmlRenderer alone does not verify browser focus/layout. Screenshot integrity does not approve pixel parity; browser-emulated forced-colors is not native OS contrast, and Chromium AX is not spoken assistive technology. Do not claim browser parity or WCAG/AT certification until separately tested. Keep Issue #453 In progress until its complete evidence, exact-head hosted CI, review and PR merge into bluent-v3 are done. No stable Dev/main, 2.x assets, NuGet release or deployment is authorized.
