# Bluent v3 MenuItem — implementation Skill (#517)

> **Merged into `bluent-v3` by PR #612 on 2026-12-09 · unreleased.** Retained for maintenance of the merged v3 MenuItem contract; the 2.x consumer reference remains authoritative for released packages. Do not resume `v3/issue-517-menuitem`; future work requires a new scoped branch from current `bluent-v3`.

## Sources of truth

- Issue: https://github.com/vrassouli/Bluent/issues/517
- Canonical component reference: `docs/v3/components/menu-item.md`
- Accepted design/API contract: `docs/v3/design/MENUITEM-DESIGN-AND-API-CONTRACT.md`
- Family ownership: `docs/v3/design/MENU-FAMILY-INTEGRATION-CONTRACT.md`
- Migration record: `docs/v3/design/MIGRATION-IMPACT-LEDGER.md` — M51
- Evidence: `docs/v3/quality/evidence/issue-517/README.md`
- Source: `src/Bluent.UI/Components/MenuListComponent/MenuItem.razor(.cs)`
- Style: `src/Bluent.UI/Styles/Components/_menu-list.scss`
- Showcase: `/components/menus`, `src/Bluent.UI.Demo.Pages/Pages/Components/Menus.razor`
- Focused tests: `tests/RegexSampleGeneratorTest/MenuItemRenderSemanticsTests.cs`
- Owned Penpot: **Bluent v3 Design System**, file `b64f6665-c9ab-80b5-8008-c4ac99d9d000`, Page 81 `6b3b1721-c479-8045-8009-0fc0b1d41490`; boards `6b3b1721-c479-8045-8009-0fc0b2079281`, `6b3b1721-c479-8045-8009-0fc0e388314a`, `6b3b1721-c479-8045-8009-0fc0ee05d262`.

## Non-negotiable API and behavior

- Preserve direct parameters `Title`, `OnClick`, `ChildContent`, `Icon`, `Checked`, `Data`, `Href`; no public `Disabled`, checkable/radio, selection or keyboard callback API.
- `Checked` is visual-only. Do not emit `aria-checked`, `menuitemcheckbox` or `menuitemradio`.
- `Data` remains consumer metadata; TabList overflow forwards it. Do not drop or reinterpret it.
- Disabled state is Boolean `AdditionalAttributes["disabled"]`. Disabled leaf and submenu triggers expose `aria-disabled=true`, do not activate by pointer or keyboard, and disabled submenus never open by hover.
- Disabled entries remain in MenuList Arrow/typeahead traversal but never activate. #462 owns the sequence; #517 owns the state and item guard.
- Enabled `Href` stays a native anchor. Disabled links have no active `href`/anchor. `OnClick` does not cancel native anchor navigation.
- Preserve host `Id`, `Class`, `Style`, safe `AdditionalAttributes` and Tooltip behavior. Component-owned role/ID/tabindex/disabled/disclosure/activation attributes cannot be contradicted by unmatched attributes.
- Do not add a local `onkeydown`, document keyboard listener, focus registry or portal. Popover is the only keyboard/dismissal/focus owner; MenuList owns sibling traversal; MenuItem decides activation.
- Submenu trigger uses truthful `aria-haspopup=menu`, `aria-expanded` and `aria-controls`. Escape returns focus to the connected owner trigger; horizontal submenu navigation follows computed RTL direction.

## Verification

```powershell
dotnet test tests/RegexSampleGeneratorTest/RegexSampleGeneratorTest.csproj --configuration Release --no-restore --filter FullyQualifiedName~MenuItemRenderSemanticsTests
dotnet build src/Bluent.UI/Bluent.UI.csproj --configuration Release --no-restore -warnaserror
dotnet build src/Bluent.UI.Demo.Pages/Bluent.UI.Demo.Pages.csproj --configuration Release --no-restore -warnaserror
npm run build:scss --prefix src/Bluent.UI
dotnet build Bluent.sln --configuration Release --no-restore -warnaserror
dotnet test Bluent.sln --configuration Release --no-build
python scripts/quality/check_v3_docs_contract.py
python scripts/quality/check_v3_skill_contract.py
python scripts/quality/check_markdown_links.py
python scripts/quality/audit_v3_public_inventory.py --check
git diff --check
```

Run Chrome and Edge against both WebAssembly and production-published InteractiveServer. Cover native link navigation and callback count, disabled leaf click/Enter/Space, disabled submenu pointer hover/Enter/Space/ArrowRight and lack of child surface, enabled submenu open/focus/Escape return, Checked visual-only, Data/Tab overflow, RTL and narrow viewport. Record actual browser/runtime, exact SHA, per-cell assertions and retained evidence. Browser forced-colors emulation is not native Windows Contrast Themes; AX-tree inspection is not spoken Narrator/NVDA/VoiceOver acceptance.

## Release boundary

PR #612 is already merged as `ce77f1eab84f202693ad9dc4a7dec5cf4077dd49`, and Issue #517 is closed/completed. Do not continue work on the old `v3/issue-517-menuitem` task branch. Future follow-ups require a new scoped branch from current `bluent-v3`, a reviewable PR and exact-head local/hosted evidence. Never merge to `Dev`, `main`, stable branches or 2.x; do not publish stable NuGet or deploy. Project #5 card status is not independently verified by this Skill.

## 2026-12-09 local evidence checkpoint

- MenuItem renderer tests 7/7; Menu/MenuList tests 9/9; full Release tests 505/505; solution/UI/Demo.Pages builds 0 warnings / 0 errors.
- Documentation contract 0 findings; Skills contract 0 errors; 338 Markdown files; API inventory and diff checks pass; Popover bundle 32/32 and foundation 8/8.
- Historical exact-head task evidence: Chrome/Edge × Debug WASM/production-published InteractiveServer **27/27 per cell, 108/108 total**; GitHub Actions on exact PR #612 head passed **13/13 workflows**. The v3 component remains unreleased.
- For every browser run, verify the probe-owned headless process tree and unique temporary profile have been cleaned up; normal user browser profiles must not be terminated. Exact-head hosted CI remains required after push.

Local runtime commands:

```powershell
node scripts/quality/probe_v3_menuitem_submenu_viewport.mjs WASM chrome
node scripts/quality/probe_v3_menuitem_submenu_viewport.mjs WASM edge
node scripts/quality/probe_v3_menuitem_submenu_viewport.mjs Server chrome
node scripts/quality/probe_v3_menuitem_submenu_viewport.mjs Server edge
```
