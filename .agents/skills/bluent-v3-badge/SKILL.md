# Bluent v3 Badge — #445 task handoff

> **Review-ready · PR #582 · exact-head hosted CI 13/13 green · unreleased.** Use only with `v3/issue-445-badge` targeting `bluent-v3`. This Skill does not replace the existing 2.x consumer reference or imply a stable package/API.

## Sources of truth
- [Canonical v3 Badge record](../../../docs/v3/components/badge.md)
- [Design/API contract](../../../docs/v3/design/BADGE-DESIGN-AND-API-CONTRACT.md)
- [Issue #445](https://github.com/vrassouli/Bluent/issues/445)
- Owned Penpot file: Bluent v3 Design System, file b64f6665-c9ab-80b5-8008-c4ac99d9d000, page 67 (a442c1f7-df34-80df-8009-075e82cc7deb); boards a442c1f7-df34-80df-8009-075f257d8efc, a442c1f7-df34-80df-8009-075f28707445, a442c1f7-df34-80df-8009-075f3c9d42e3. These remain labeled AI REVIEWED · V3 PROPOSAL; the delegated technical/product decision accepts them for this task without claiming a separate human sign-off. The live Penpot boards were inspected and the Tooltip keyboard and #418 Danger-foreground notes were reconciled with the implementation. PNG export/pixel-diff certification is not claimed.
- Source: src/Bluent.UI/Components/BadgeComponent/, src/Bluent.UI/Styles/Components/_badge.scss.
- Showcase: /components/badges, src/Bluent.UI.Demo.Pages/Pages/Components/Badges.razor.
- Renderer tests: tests/RegexSampleGeneratorTest/BadgeRenderSemanticsTests.cs.

## Contract
- Preserve Appearance, Size, Shape, Color, Icon, Text, DropShadow and AnimateShadow.
- Icon is IconDefinition? from Bluent.UI.Icons, not a string class.
- No ChildContent, count/overflow/showZero, event callback, Value binding or live-region behavior.
- Inherited Tooltip, TooltipContent, TooltipPlacement, TooltipAppearance, DisplayTooltipArrow, Id, Class, Style and AdditionalAttributes remain available.
- Sever retains its ordinal and .sever CSS class; additive Severe is appended and uses .severe.
- Plain Badge remains non-interactive and non-focusable. Tooltip-bearing Badge gets tabindex=0 unless a caller supplies tabindex.
- Optional icon is decorative (aria-hidden=true); text uses dir=auto.
- AnimateShadow requires DropShadow and is disabled by prefers-reduced-motion: reduce; static shadow remains.
- Danger foreground contrast is not approved for Badge text by #418. Do not create tokens or claim contrast compliance from a swatch.

## Verification
Run:
    dotnet test tests/RegexSampleGeneratorTest/RegexSampleGeneratorTest.csproj --configuration Release --no-restore --filter FullyQualifiedName~BadgeRenderSemanticsTests
    dotnet build src/Bluent.UI/Bluent.UI.csproj --configuration Release --no-restore -warnaserror
    dotnet build src/Bluent.UI.Demo.Pages/Bluent.UI.Demo.Pages.csproj --configuration Release --no-restore -warnaserror
    python scripts/quality/check_v3_docs_contract.py
    python scripts/quality/check_v3_skill_contract.py

Final local checkpoint (2026-12-01): focused Badge renderer tests 9/9; full Release solution build 0 warnings/errors; full solution tests 372/372; Chrome/Edge × WebAssembly/production InteractiveServer 15/15 per cell (60/60), with eight PNG screenshots and four JSON reports under docs/v3/quality/evidence/issue-445; docs contract 0 findings; Skill contract 0 errors; 280 Markdown files checked with zero broken local links. Exact-head hosted GitHub Actions on `ed7fb3b23ef57ce427b1849da40f077577f0f3c3` completed **13/13 workflows successfully**. The first Compatibility Browsers run had one unrelated transient NumericField forced-colors failure; rerunning that failed workflow passed all 30 jobs. Native OS contrast themes and spoken NVDA/Narrator/VoiceOver remain untested; browser forced styles or AX tree must not be presented as native AT evidence. #421 and #418 are separate issues.

## Workflow
- Work only on v3/issue-445-badge; PR base is bluent-v3.
- PR #582 is ready for review after exact-head CI passed and the live Penpot boards were reconciled with the implementation; Project #5 Status transitions to Review.
- Do not merge into bluent-v3, Dev or main, and do not publish packages.
- The existing [2.x Badge reference](../../../docs/components/badge.md) remains authoritative for released consumers.
