# Bluent v3 MenuItemGroup — Issue #527 task Skill

Use this Skill for implementation, documentation, review or debugging of MenuItemGroup under Issue #527. This v3 work is unreleased; the existing 2.x consumer reference remains authoritative for released packages.

## Sources of truth

- Issue: https://github.com/vrassouli/Bluent/issues/527
- Canonical component reference: `docs/v3/components/menu-item-group.md`
- Design/API contract: `docs/v3/design/MENUITEMGROUP-DESIGN-AND-API-CONTRACT.md`
- API/asset inventory: `docs/v3/design/MENUITEMGROUP-API-ASSET-INVENTORY.md`
- Family contract: `docs/v3/design/MENU-FAMILY-INTEGRATION-CONTRACT.md`
- Migration: `docs/v3/design/MIGRATION-IMPACT-LEDGER.md`, M100
- Demo: `src/Bluent.UI.Demo.Pages/Pages/Components/Menus.razor`, route `/components/menus`
- Source: `src/Bluent.UI/Components/MenuListComponent/MenuItemGroup.razor(.cs)`
- Styles: `src/Bluent.UI/Styles/Components/_menu-list.scss`
- Tests: `tests/RegexSampleGeneratorTest/MenuItemGroupRenderSemanticsTests.cs`
- Browser probe: `scripts/quality/probe_v3_menu_runtime.mjs`
- Penpot: Bluent v3 Design System, file `b64f6665-c9ab-80b5-8008-c4ac99d9d000`, page 119 `a65f3fc3-f6d0-80b7-8009-1cb51aa0bf5d`; boards `a65f3fc3-f6d0-80b7-8009-1cb51ac788d3`, `a65f3fc3-f6d0-80b7-8009-1cb53b8839cf`, `a65f3fc3-f6d0-80b7-8009-1cb53cdf6c07`.

## API and semantics

- Preserve exactly two direct parameters: `Title : string` (required, EditorRequired) and `ChildContent : RenderFragment?` (optional).
- Preserve inherited Id, Class, Style, AdditionalAttributes and Tooltip-family members.
- Root is one `div[role="group"]`; `aria-labelledby` points to the visible title. Title id is `{Id}-title`.
- Preserve root Id/Class/Style resolution. Forward safe data/ARIA/direction/language attributes. Filter conflicting role/name/hidden/tabindex/contenteditable/accesskey and `on*` event attributes.
- The group has no tabindex, interaction, selection/disabled state, focus ring, keyboard handler or menuitem role.
- Do not add an independent JS module, Sass token, localization resource, enum, callback or package dependency.

## Menu ownership and keyboard

- MenuList (#462) owns the menu role/name, live DOM sequence, ArrowUp/Down, Home/End and typeahead.
- MenuItem (#517) owns role/menuitem, accessible label, action, disabled guard, native link and submenu behavior.
- A group's MenuItem descendants remain in the same parent MenuList sequence in DOM order. The nearest-`role=menu` boundary still excludes nested submenu items from the parent list.
- The group header is not a focus target. Never add a second navigation engine or change Popover's generic focus lifecycle for this issue.
- MenuDivider (#526) remains decorative and separate.

## Visual / RTL

- Reuse existing `.item-group > .title` rules. No new group colors, spacing tokens, dimensions or transitions.
- Inherit host dir/lang; Persian fa/RTL must not reverse DOM or keyboard order.
- Responsive sizing is governed by the parent Menu surface. Browser forced-colors emulation is not native Windows Contrast Themes. AX-tree evidence is not spoken screen-reader acceptance.

## Validation

```powershell
dotnet test tests/RegexSampleGeneratorTest/RegexSampleGeneratorTest.csproj -c Release --no-restore --filter FullyQualifiedName~MenuItemGroupRenderSemanticsTests
dotnet build src/Bluent.UI/Bluent.UI.csproj -c Release --no-restore -warnaserror
dotnet build src/Bluent.UI.Demo.Pages/Bluent.UI.Demo.Pages.csproj -c Release --no-restore -warnaserror
dotnet build src/Bluent.UI.Demo.SSR/Bluent.UI.Demo.SSR.csproj -c Release --no-restore -warnaserror
python scripts/quality/check_v3_docs_contract.py
python scripts/quality/check_v3_skill_contract.py
python scripts/quality/check_markdown_links.py
python scripts/quality/audit_v3_public_inventory.py --check
dotnet build Bluent.sln -c Release --no-restore -warnaserror
dotnet test Bluent.sln -c Release --no-build --no-restore
node scripts/quality/probe_v3_menu_runtime.mjs WASM chrome
node scripts/quality/probe_v3_menu_runtime.mjs Server chrome
```

Issue #527 is complete and merged into unreleased `bluent-v3` via PR #695 (`f63807a59540e612ce706520a317322db0ae3405`). The original task branch was deleted. Follow-up changes require a new scoped issue/branch targeting `bluent-v3`; do not merge into Dev/main, publish stable packages, deploy or release.
