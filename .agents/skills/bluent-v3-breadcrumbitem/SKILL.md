# Bluent v3 BreadcrumbItem — Issue #511 / #765 task Skill

> Unreleased v3 child component, accepted into bluent-v3 by PR #617 (merge commit 2335279a) and extended by Issue #765 with optional `OnClick` callback support. Released 2.x Breadcrumb consumers remain governed by the existing 2.x documentation.

## Source of truth

- Issues: https://github.com/vrassouli/Bluent/issues/511 and https://github.com/vrassouli/Bluent/issues/765
- Parent/root issue: https://github.com/vrassouli/Bluent/issues/467
- Canonical component record: docs/v3/components/breadcrumb-item.md
- Design/API contract: docs/v3/design/BREADCRUMBITEM-DESIGN-AND-API-CONTRACT.md
- API/asset inventory: docs/v3/design/BREADCRUMBITEM-API-ASSET-INVENTORY.md
- Migration: docs/v3/design/MIGRATION-IMPACT-LEDGER.md, M54
- Penpot file: Bluent v3 Design System, Page 84 68e15949-3fec-800f-8009-13148e3b2284; boards 68e15949-3fec-800f-8009-13148e653e1f, 68e15949-3fec-800f-8009-13148ff593c5, 68e15949-3fec-800f-8009-13149210bcc0. All three editable boards are marked AI REVIEWED · ACCEPTED after delegated source/design parity review. This is not a human designer sign-off. Native Windows High Contrast was exercised on Windows 11 + Edge + production InteractiveServer, 17/17 assertions; native spoken AT remains untested.
- Source: src/Bluent.UI/Components/BreadcrumbComponent/BreadcrumbItem.razor(.cs)
- Style: src/Bluent.UI/Styles/Components/_breadcrumb.scss
- Tests: tests/RegexSampleGeneratorTest/BreadcrumbItemRenderSemanticsTests.cs
- Demo: src/Bluent.UI.Demo.Pages/Pages/Components/Breadcrumbs.razor
- Browser: scripts/quality/probe_v3_breadcrumbitem.mjs, scripts/quality/run_v3_breadcrumbitem.ps1
- Shipped stylesheet generation: src/Bluent.UI/bundleconfig.json emits wwwroot/bluent.ui.components.min.css from Styles/Components/components.css

## API rules

- Preserve direct parameters exactly: required Title : string, optional Href : string?, Target : string?, Icon : IconDefinition?, OnClick : EventCallback.
- Preserve inherited Id, Class, Style, AdditionalAttributes and Tooltip parameters.
- Current state is `string.IsNullOrEmpty(Href) && !OnClick.HasDelegate`. Do not add path matching or a route provider.
- A non-empty `Href` renders a native anchor, forwards `Target`, and wires `@onclick` when `OnClick.HasDelegate` is true.
- Null/empty `Href` with `OnClick.HasDelegate` renders a native `<button type="button">` (with separator, no `aria-current`, no `Target`).
- Null/empty `Href` without `OnClick` renders a non-link span in an owning `li[aria-current="page"]`; never use an anchor without href.
- Ancestor separator is a sibling `li.separator[aria-hidden="true"]`; no separator follows current item.
- Hide item and separator icons when visible title is their accessible name.
- Do not invent Disabled, Items, Overflow, AriaLabel, Size, density or keyboard parameters.

## Ownership rules

- #511 / #765 owns child item output, current state, `OnClick` callback button behavior, item icon semantics and separator output/styles.
- #467 owns nav, ordered list, accessible name, shared size, one-line layout, scrollport, focus-safe 5px inset and root RTL context.
- Do not replace root stylesheet rules in this branch. Start from the bluent-v3 base style and make narrow child-only changes.
- A child-only browser result does not certify the combined trail. Run combined acceptance against the #467 parent root before declaring the family complete.

## Verification

Run from the repository root:

    npm run build:scss --prefix src/Bluent.UI
    dotnet test tests/RegexSampleGeneratorTest/RegexSampleGeneratorTest.csproj --configuration Release --no-restore --filter FullyQualifiedName~BreadcrumbItemRenderSemanticsTests
    dotnet build src/Bluent.UI/Bluent.UI.csproj --configuration Release --no-restore -warnaserror
    dotnet build src/Bluent.UI.Demo.Pages/Bluent.UI.Demo.Pages.csproj --configuration Release --no-restore -warnaserror
    dotnet build src/Bluent.UI.Demo.SSR/Bluent.UI.Demo.SSR.csproj --configuration Release --no-restore -warnaserror
    node --check scripts/quality/probe_v3_breadcrumbitem.mjs
    python scripts/quality/check_v3_docs_contract.py
    python scripts/quality/check_v3_skill_contract.py
    python scripts/quality/check_markdown_links.py
    python scripts/quality/audit_v3_public_inventory.py --check
    pwsh -NoProfile -File scripts/quality/run_v3_breadcrumbitem.ps1 -Browser Chrome -Mode WebAssembly
    pwsh -NoProfile -File scripts/quality/run_v3_breadcrumbitem.ps1 -Browser Chrome -Mode Server
    pwsh -NoProfile -File scripts/quality/run_v3_breadcrumbitem.ps1 -Browser Edge -Mode WebAssembly
    pwsh -NoProfile -File scripts/quality/run_v3_breadcrumbitem.ps1 -Browser Edge -Mode Server
    dotnet build Bluent.sln --configuration Release --no-restore -warnaserror
    dotnet test Bluent.sln --configuration Release --no-build --no-restore

Chromium AX inspection is diagnostic; it did not report a separate current property in the tested response, although DOM aria-current="page" and listitem/static-text mapping are checked. Do not call this spoken screen-reader validation. The standard four-cell matrix uses emulated forced-colors/reduced-motion. A separate 2026-12-10 native Windows High Contrast Edge/production-InteractiveServer run passed 17/17; its JSON and screenshots are in docs/v3/quality/evidence/issue-511/runtime-native-windows/. Native spoken NVDA/Narrator/VoiceOver output remains untested. Tooltip behavior is inherited shared infrastructure, not an item-specific custom implementation.
