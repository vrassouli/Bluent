# Bluent v3 ActionCard — #453 completed handoff (merged; unreleased)

> **Completed and merged into `bluent-v3` via PR #594 on 2026-12-05 (merge commit `1e52484e67b6b9f9ba03d0f5850c81d20dd86726`).** Issue #453 is Closed and Project #5 is Done. This remains an unreleased v3 API and is not a released NuGet package. Released consumers must use the existing [2.x ActionCard reference](../../../docs/components/action-card.md).

## Sources of truth

- [Canonical v3 ActionCard record](../../../docs/v3/components/action-card.md) — source-backed API, composition, semantics, styling, demo, validation and migration.
- [ActionCard design/API contract](../../../docs/v3/design/ACTIONCARD-DESIGN-AND-API-CONTRACT.md) — owned Penpot provenance, Fluent 2 mapping, native controls and open acceptance gates.
- [Issue #453](https://github.com/vrassouli/Bluent/issues/453) — acceptance criteria and status.
- Owned Penpot file Bluent v3 Design System, file b64f6665-c9ab-80b5-8008-c4ac99d9d000, page 74 f0396373-e533-80a1-8009-0ccab6d983b8; boards f0396373-e533-80a1-8009-0ccab70bb679 (anatomy/API), f0396373-e533-80a1-8009-0ccac3604936 (states/themes), f0396373-e533-80a1-8009-0ccad01d99b9 (keyboard/RTL/acceptance), and f0396373-e533-80a1-8009-0cdac40c0890 (sizing/density). All four boards are labelled AI REVIEWED · DESIGN ACCEPTED under the explicit maintainer task-level delegation on 2026-12-05. This is not an independent human designer signature or pixel-diff certification.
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
- Sizing contract: one supported content size; no Size/Density prop or public variants. Existing source dimensions and the <=480px responsive reflow are documented in the Penpot sizing board and canonical component record; do not describe the reflow as density variants.
- Tooltip attaches to the root, so a tooltip-bearing root is keyboard reachable; respect caller-provided tabindex and accessible naming. Do not override the component-owned root role/label relationship or generated panel IDs through unmatched attributes.

## Verification

    dotnet test tests/RegexSampleGeneratorTest/RegexSampleGeneratorTest.csproj --configuration Release --no-restore --filter FullyQualifiedName~ActionCardRenderSemanticsTests
    dotnet build src/Bluent.UI/Bluent.UI.csproj --configuration Release --no-restore -warnaserror
    dotnet build src/Bluent.UI.Demo.Pages/Bluent.UI.Demo.Pages.csproj --configuration Release --no-restore -warnaserror
    npm run build:scss --prefix src/Bluent.UI
    python scripts/quality/check_v3_docs_contract.py
    python scripts/quality/check_v3_skill_contract.py
    node scripts/quality/probe_v3_actioncard_native_windows.mjs <production-ssr-base-url>  # run only while native Windows Contrast Themes is active
    node scripts/quality/inspect_v3_actioncard_evidence.mjs
    dotnet build Bluent.sln --configuration Release --no-restore -warnaserror
    dotnet test Bluent.sln --configuration Release --no-build

Local Chrome/Edge × WebAssembly/Production InteractiveServer runtime probes passed 64/64 assertions, with 20 integrity-checked PNG captures. A separate native Windows Contrast Themes / Chrome / production InteractiveServer run on Windows 11 Pro build 28000 passed 8/8, including OS system colors, focus indicators, browser AX tree and 320px LTR/RTL overflow; report and screenshot are in the evidence folder. All 13 exact-head hosted CI workflows and all reported jobs passed on task head `c7310e0728870470a4a342a7d4760c7eebf02f1c`. PR #594 was squash-merged into `bluent-v3` at `1e52484e67b6b9f9ba03d0f5850c81d20dd86726`; Issue #453 is Closed and Project #5 is Done. HtmlRenderer alone does not verify browser focus/layout. Screenshot integrity does not approve pixel parity; these screenshots are environment-specific diagnostics captured while native Windows High Contrast Black was active. Chromium AX is not spoken assistive technology. Spoken screen-reader acceptance, pixel parity or WCAG/AT certification are not claimed. No stable Dev/main, 2.x assets, NuGet release or deployment is authorized.
