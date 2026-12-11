# Bluent v3 Breadcrumb — #467 task Skill

> Unreleased v3 work. This Skill documents the Breadcrumb root task branch v3/issue-467-breadcrumb and its integration with the now-merged #511 child in bluent-v3. The current 2.x consumer reference remains authoritative for released packages.

## Sources of truth

- Issue: https://github.com/vrassouli/Bluent/issues/467
- Related child issue: https://github.com/vrassouli/Bluent/issues/511
- Canonical v3 reference: docs/v3/components/breadcrumb.md
- Design/API contract: docs/v3/design/BREADCRUMB-DESIGN-AND-API-CONTRACT.md
- API/asset inventory: docs/v3/design/BREADCRUMB-API-ASSET-INVENTORY.md
- Migration ledger: docs/v3/design/MIGRATION-IMPACT-LEDGER.md, M53
- Evidence ledger: docs/v3/quality/evidence/issue-467/README.md
- Owned Penpot file: Bluent v3 Design System, b64f6665-c9ab-80b5-8008-c4ac99d9d000, Page 83 a447c3e1-4964-807c-8009-126f24aecbf9; boards a447c3e1-4964-807c-8009-126f24dec4f4, a447c3e1-4964-807c-8009-126f27bf6f00, a447c3e1-4964-807c-8009-126f2c15c1ac.
- Root component: src/Bluent.UI/Components/BreadcrumbComponent/Breadcrumb.razor(.cs)
- Item component: src/Bluent.UI/Components/BreadcrumbComponent/BreadcrumbItem.razor(.cs); item implementation was delivered by #511 and is now integrated into bluent-v3.
- Styles: src/Bluent.UI/Styles/Components/_breadcrumb.scss
- Demo: src/Bluent.UI.Demo.Pages/Pages/Components/Breadcrumbs.razor
- Tests: tests/RegexSampleGeneratorTest/BreadcrumbRenderSemanticsTests.cs

## API rules

- Keep Breadcrumb.ChildContent : RenderFragment? and Breadcrumb.Size : BreadcrumbSize (Small/Medium/Large, default Medium).
- Keep BreadcrumbItem.Title required, optional Href, Target, and Icon.
- Preserve inherited Id/Class/Style/AdditionalAttributes/Tooltip members. The accessible name for the nav comes from consumer aria-label or aria-labelledby through AdditionalAttributes.
- Never invent Items, AriaLabel, OnClick, Overflow, route matching, density, keyboard callbacks or item providers. Get a separate approved product/API decision first.
- The #511 child implementation is now merged into bluent-v3 and included on the integrated branch. Keep item rendering/semantics in BreadcrumbItem and root layout/focus/scroll in Breadcrumb; do not duplicate ownership.

## Behavior contract

- Root is one nav landmark containing one ordered list.
- Previous levels use native links. The current page is non-interactive visible text inside its owning li[aria-current="page"]. Ancestors remain native links; separators are sibling list items hidden from the accessibility tree; redundant icons are decorative.
- No custom arrow-key navigation, roving tabindex, focus trap, portal, menu, or JavaScript lifecycle belongs to Breadcrumb.
- Keep the trail one line; constrain the list to available inline size and allow horizontal scrolling. Reserve 5px padding on all scrollport edges, with `box-sizing: border-box`, `margin-block: -5px` and `scroll-padding: 5px`, so the 2px outline plus 2px offset remains visible at both horizontal limits and on both block edges. Root links render a 2px `:focus-visible` outline with a 2px offset using `--colorStrokeFocus2` and the system `Highlight` fallback. Verify focus-visible ring geometry with the real browser at `scrollLeft=0` and at the maximum scroll offset; do not add a custom keyboard/scroll JavaScript layer.
- Inherit document direction. Mirror the directional separator in RTL and use logical spacing.
- Keep Small/Medium/Large sizing and shared Fluent-derived tokens; add no global design token. In forced-colors mode use system Highlight and preserve forced-color adjustment; for reduced motion disable link transitions.

## Verification

Run from the repository root:

```powershell
dotnet test tests/RegexSampleGeneratorTest/RegexSampleGeneratorTest.csproj --configuration Release --no-restore --filter FullyQualifiedName~BreadcrumbRenderSemanticsTests
npm run build:scss --prefix src/Bluent.UI
dotnet build src/Bluent.UI/Bluent.UI.csproj --configuration Release --no-restore -warnaserror
dotnet build src/Bluent.UI.Demo.Pages/Bluent.UI.Demo.Pages.csproj --configuration Release --no-restore -warnaserror
python scripts/quality/check_v3_docs_contract.py
python scripts/quality/check_v3_skill_contract.py
python scripts/quality/check_markdown_links.py
python scripts/quality/audit_v3_public_inventory.py --check
pwsh -NoProfile -File scripts/quality/run_v3_breadcrumb.ps1 -Browser Chrome -Mode WebAssembly
pwsh -NoProfile -File scripts/quality/run_v3_breadcrumb.ps1 -Browser Chrome -Mode Server
pwsh -NoProfile -File scripts/quality/run_v3_breadcrumb.ps1 -Browser Edge -Mode WebAssembly
pwsh -NoProfile -File scripts/quality/run_v3_breadcrumb.ps1 -Browser Edge -Mode Server
pwsh -NoProfile -File scripts/quality/run_v3_breadcrumbitem.ps1 -Browser Chrome -Mode WebAssembly
pwsh -NoProfile -File scripts/quality/run_v3_breadcrumbitem.ps1 -Browser Chrome -Mode Server
pwsh -NoProfile -File scripts/quality/run_v3_breadcrumbitem.ps1 -Browser Edge -Mode WebAssembly
pwsh -NoProfile -File scripts/quality/run_v3_breadcrumbitem.ps1 -Browser Edge -Mode Server
dotnet build Bluent.sln --configuration Release --no-restore -warnaserror
dotnet test Bluent.sln --configuration Release --no-build
```

Record only validation that ran against the exact task head. HtmlRenderer verifies server-rendered markup but does not prove browser geometry, native keyboard behavior, accessibility-tree output, spoken AT or visual parity. The 4-cell browser matrix emulates forced-colors/reduced-motion; a separate Windows 11 + Edge + production InteractiveServer native High Contrast run passed 17/17 on 2026-12-10. Native spoken screen-reader output remains untested. Tooltip parameters remain inherited from the common UI base; this Skill does not assert successful pointer Tooltip runtime as part of Breadcrumb.
