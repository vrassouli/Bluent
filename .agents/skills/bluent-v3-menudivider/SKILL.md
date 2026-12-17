# Bluent v3 MenuDivider — implementation Skill (#526)

> Task-branch guidance only. `MenuDivider` v3 is unreleased. Released consumers must continue using the existing 2.x reference until v3 is released. Work only on `v3/issue-526-menudivider`; PR base is `bluent-v3`.

## Sources of truth

- Issue: https://github.com/vrassouli/Bluent/issues/526
- Canonical reference: `docs/v3/components/menu-divider.md`
- Design/API contract: `docs/v3/design/MENUDIVIDER-DESIGN-AND-API-CONTRACT.md`
- Migration: `docs/v3/design/MIGRATION-IMPACT-LEDGER.md` — M96
- Evidence: `docs/v3/quality/evidence/issue-526/README.md`
- Source: `src/Bluent.UI/Components/MenuListComponent/MenuDivider.cs`
- Styles: `src/Bluent.UI/Styles/Components/_menu-list.scss`
- Demo: `/components/menus#menudivider-rtl-showcase`
- Tests: `tests/RegexSampleGeneratorTest/MenuDividerRenderSemanticsTests.cs`
- Owned Penpot: Bluent v3 Design System file `b64f6665-c9ab-80b5-8008-c4ac99d9d000`, page 118 `a65f3fc3-f6d0-80b7-8009-1c90c4205c11`; boards `a65f3fc3-f6d0-80b7-8009-1c90d431dd08`, `a65f3fc3-f6d0-80b7-8009-1c90eebf6cc1`, `a65f3fc3-f6d0-80b7-8009-1c90f190aee4`.

## Non-negotiable contract

- `MenuDivider` declares no component-specific public parameters. Preserve the current API; do not add Orientation, Size, Inset, Variant, Label, click, selection, or keyboard parameters.
- It is a decorative visual break only: render `div.menu-divider[aria-hidden="true"]`, with no `role="separator"`, `role="menuitem"`, or `tabindex`.
- Filter caller `role`, `tabindex`, `aria-hidden`, `contenteditable`, `accesskey`, and all `on*` event-handler attributes. Preserve consumer `id`, inherited `Class`/`Style`, and safe metadata such as `data-*` and `title`.
- `MenuList` #462 owns direct-child navigation. Never add keyboard handlers, focus registries, or event listeners to MenuDivider. It is not part of the `role=menuitem` traversal sequence.
- `MenuItemGroup` #527 owns named logical group semantics. A visual border is not a group header.
- `ToolbarDivider` retains primary-toolbar separator semantics; its Overflow adapter may render MenuDivider. Do not edit ToolbarDivider or its primary row in this issue.
- Preserve the existing `Menu`, `MenuList`, `MenuItem`, `MenuItemGroup`, DockContainer and Toolbar Overflow consumers. Do not alter #527 implementation.
- Use logical `inline-size`, `margin-block`, and `border-block-end`; reuse `strokeWidthThin` / `colorNeutralStroke2`, and use system `CanvasText` in forced colors. Do not add global tokens or animation.
- Do not modify released 2.x source/docs/assets or stable package/release workflows.

## Verification

```powershell
dotnet test tests/RegexSampleGeneratorTest/RegexSampleGeneratorTest.csproj --configuration Release --no-restore --filter FullyQualifiedName~MenuDividerRenderSemanticsTests
npm run build:scss --prefix src/Bluent.UI
dotnet build src/Bluent.UI/Bluent.UI.csproj --configuration Release --no-restore -warnaserror
dotnet build src/Bluent.UI.Demo.Pages/Bluent.UI.Demo.Pages.csproj --configuration Release --no-restore -warnaserror
dotnet build Bluent.sln --configuration Release --no-restore -warnaserror
dotnet test Bluent.sln --configuration Release --no-build
python scripts/quality/check_v3_docs_contract.py
python scripts/quality/check_v3_skill_contract.py
python scripts/quality/check_markdown_links.py
python scripts/quality/audit_v3_public_inventory.py --check
git diff --check
```

Also verify Light/Dark, RTL, 320px reflow, forced-colors emulation, focus exclusion and accessible-tree semantics in Chrome/Edge for WebAssembly and production InteractiveServer where available. Explicitly identify browser emulation versus native OS contrast, and AX inspection versus spoken screen-reader testing. Record exact SHA, per-cell results, screenshots/reports and skipped gates in the evidence ledger. Do not claim runtime or native AT evidence from HtmlRenderer/build results.

## Release boundary

All changes remain on `v3/issue-526-menudivider` and the PR must target `bluent-v3`. Never merge into `Dev`, `main` or 2.x; never publish stable NuGet packages or deploy as part of this issue. Project #5 follows Backlog → Ready → In progress → Review → Done; only accepted merge into `bluent-v3` permits Done.
