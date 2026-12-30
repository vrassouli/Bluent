# Bluent v3 ListItem - Issue #524 task Skill

Use this Skill when implementing, reviewing, documenting or debugging the independent ListItem component work under issue #524.

## Sources of truth

- Issue: https://github.com/vrassouli/Bluent/issues/524
- Canonical reference: `docs/v3/components/list.md`
- Design/API contract: `docs/v3/design/LIST-DESIGN-AND-API-CONTRACT.md`
- API/source inventory: `docs/v3/design/LIST-API-ASSET-INVENTORY.md`
- Source: `src/Bluent.UI/Components/ListComponent/ListItem.razor(.cs)`
- Styles: `src/Bluent.UI/Styles/Components/_list.scss`
- Demo: `src/Bluent.UI.Demo.Pages/Pages/Components/Lists.razor`
- Renderer tests: `tests/RegexSampleGeneratorTest/ListItemRenderSemanticsTests.cs`
- Design: owned Penpot file Bluent v3 Design System, Page 115; editable board IDs are recorded in the design contract.

## Public presentation API

- `ListItemSize`: `Small`, `Medium`, `Large`; default `Medium` (40px). Small is 32px and Large is 48px.
- `ListItemAppearance`: `Standard`, `Subtle`, `Outlined`; default `Standard`.
- Size and Appearance are presentation-only. They must not change selection, route matching, callback order, focus ownership or ARIA semantics.
- Do not add a typed `Disabled` parameter. Use the native unmatched HTML boolean `disabled` attribute.
- Do not add collection-level density, drag/drop, provider, virtualization, nested hierarchy or popup behavior in this issue.

## Semantic and lifecycle rules

- `ItemsList` owns collection semantics, selection and roving focus. `ListItem` owns the individual row, native link/action output, selected/disabled presentation and route subscription lifecycle.
- Navigation uses native anchors. A disabled navigation item must not expose an active `href`; it exposes `role=link`, `aria-disabled=true`, and `tabindex=-1`.
- Action rows use native `button type=button`; native `disabled` is preserved and `ClickHandler` must not invoke callbacks for disabled items.
- Selection options remain non-nested-interactive `role=option` rows; ChildContent is presentational there.
- Keep `AdditionalAttributes` on the actual interactive/option element except component-owned conflicting attributes.
- Preserve `DataList<TItem>` legacy rendering, its virtual `IsSelected(ListItem)` contract, and `DropdownList` role=presentation/keyboard ownership.
- Unsubscribe from `NavigationManager.LocationChanged` and deregister from the parent on disposal.
- Use logical CSS properties. Keep focus-visible, forced-colors, RTL and reduced-motion behavior intact.

## Validation

~~~powershell
dotnet test tests/RegexSampleGeneratorTest/RegexSampleGeneratorTest.csproj --configuration Release --no-restore --filter FullyQualifiedName~ListItemRenderSemanticsTests
dotnet build src/Bluent.UI/Bluent.UI.csproj --configuration Release --no-restore -warnaserror
dotnet build src/Bluent.UI.Demo.Pages/Bluent.UI.Demo.Pages.csproj --configuration Release --no-restore -warnaserror
npm run build:scss --prefix src/Bluent.UI
python scripts/quality/check_v3_docs_contract.py
python scripts/quality/check_v3_skill_contract.py
~~~

Also run the full Release solution build/test and Chrome/Edge WebAssembly/production InteractiveServer browser matrix before Review. Do not claim native Contrast Themes or spoken screen-reader acceptance without performing those checks. Keep all work on `v3/issue-524-listitem` targeting `bluent-v3`; do not publish or merge into stable 2.x branches.
