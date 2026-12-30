# HierarchyTreeBrowser — API and asset inventory (#491)

## Consumer component

| Item | Source-backed contract |
| --- | --- |
| Package / namespace | `Bluent.UI.Utilities` / `Bluent.UI.Utilities` |
| Markup component | `HierarchyTreeBrowser` |
| Base | `Bluent.Core.BluentComponentBase` |
| Required provider | `ReadHierarchyItemsDelegate GetHierarchyItems` |
| Direct parameters | `GetHierarchyItems`, `ItemIcon`, `ItemOptions`, `OnItemDeselected`, `OnItemSelected`, `OnPathSelected`, `RootItemExpandedIcon`, `RootItemIcon`, `RootOnly` |
| Declared public methods | `AddItem(HierarchyTreeItem)`, `IsSelected(HierarchyTreeItem)`, `OnItemClicked(HierarchyTreeItem)`, `RefreshAsync()`, `RemoveItem(HierarchyTreeItem)` |
| Inherited | `Id`, `Class`, `Style`, `AdditionalAttributes`, and common `BluentComponentBase` members |

`AddItem`, `RemoveItem`, `IsSelected` and `OnItemClicked` are retained public CLR members used by the recursive renderer/registration path. They are not recommended consumer data-manipulation commands. Use the provider and callbacks for application behavior.

## Model and renderer types

| Type | Role |
| --- | --- |
| `ReadHierarchyItemsDelegate` | `string?` path → `ValueTask<List<HierarchyItem>>` provider contract. |
| `HierarchyItem` | Leaf/domain item with `Name` and opaque `Data`. |
| `HierarchyRootItem` | Navigable/expandable branch marker derived from `HierarchyItem`. |
| `HierarchyPathSelection` | Selected/opened branch path. |
| `HierarchyItemSelection` | Leaf selection, parent path, item name and computed `FullPath`. |
| `HierarchyTreeItem` | Publicly exported recursive renderer; inventory classification remains `internal-composite-review`. Consumers use the browser. |

## Assets and implementation

- Razor: `src/Bluent.UI.Utilities/Hierarchy/HierarchyTreeBrowser.razor`.
- Code-behind: `src/Bluent.UI.Utilities/Hierarchy/HierarchyTreeBrowser.razor.cs`.
- Recursive composition: `src/Bluent.UI.Utilities/Hierarchy/HierarchyTreeItem.razor(.cs)`.
- Visual/keyboard primitive: `src/Bluent.UI/Components/TreeComponent/`.
- Icons: shared `IconDefinition` values; no new icon artwork or font asset.
- CSS: existing Tree styles only; no new Hierarchy stylesheet or global token.
- JavaScript: none; Tree remains sole keyboard and interop owner.
- Demo: `src/Bluent.UI.Demo.Pages/Pages/Components/HierarchyTreeBrowsers.razor`, route `/components/hierarchy-tree-browsers`.
- Production InteractiveServer fixture: `src/Bluent.UI.Demo.SSR/Components/Pages/HierarchyTreeBrowsersServerProbe.razor`, route `/compatibility/hierarchy-tree-browsers-server`.
- Tests: `tests/RegexSampleGeneratorTest/HierarchyTreeBrowserRenderSemanticsTests.cs` plus the shared Tree tests from #477.
- Runtime probe: `scripts/quality/probe_v3_hierarchy_treebrowser.mjs`; Windows runner: `scripts/quality/run_v3_hierarchy_treebrowser_acceptance.ps1`; dedicated Chrome/Edge × WebAssembly/Server matrix in `.github/workflows/v3-compatibility-browsers.yml`; local evidence JSON/PNGs under `docs/v3/quality/evidence/issue-491/runtime/`.
- Penpot: Page 99, three boards; see `HIERARCHY-TREE-BROWSER-DESIGN-AND-API-CONTRACT.md`.

## Deliberate non-assets / non-features

No `ItemsProvider`, cancellation token, paging, virtualization, search/filter, checkbox-selection, DnD, loading/empty/error slots, JS module, CSS bundle, external package, locale resource set or new token is introduced. Data and error presentation remain the application's responsibility.
