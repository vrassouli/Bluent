# HierarchyItemBrowser — API and asset inventory (#539)

## Consumer component

| Item | Source-backed contract |
| --- | --- |
| Package / namespace | `Bluent.UI.Utilities` / `Bluent.UI.Utilities` |
| Markup component | `HierarchyItemBrowser` |
| Base | `Bluent.Core.BluentComponentBase` through the existing component base |
| Required provider | `ReadHierarchyItemsDelegate GetHierarchyItems` |
| Existing browser options | `EmptyMessage`, `LabelTitle`, `SelectButtonTitle`, `CancelButtonTitle`, `CreateButtonTitle`, `RootTitle`, `RootItemIcon`, `RootItemExpandedIcon`, `ItemIcon`, `HideCancel`, `MustExist`, `DefaultFileName` |
| Callback surface | `OnSelect`, `OnCancel`, `OnCreateRootItem`, `OnRenameItem`, `OnDeleteItem` |
| Added localized names | `BackButtonTitle`, `ForwardButtonTitle`, `UpButtonTitle`, `RenameButtonTitle`, `DeleteButtonTitle`, `NavigationTreeTitle`, `PathNavigationTitle`, `ItemsListTitle`, `NewItemNameLabel`, `RenameItemNameLabel` |
| Public method | `RefreshAsync()` |
| Inherited | `Id`, `Class`, `Style`, `AdditionalAttributes`, and common Bluent component members |

## Model and callback types

| Type | Role |
| --- | --- |
| `ReadHierarchyItemsDelegate` | Nullable path → `ValueTask<List<HierarchyItem>>` provider. Null requests roots; child paths use `/`. |
| `HierarchyItem` | Leaf/domain item with `Name` and opaque `Data`. |
| `HierarchyRootItem` | Navigable/expandable branch marker derived from `HierarchyItem`. |
| `HierarchyPathSelection` | Path selection sent by folder navigation/create/delete callbacks. |
| `HierarchyItemSelection` | Leaf selection including parent `Path`, `Name` and computed `FullPath`. |
| `(HierarchyPathSelection item, string name)` | Existing item and proposed new name delivered to `OnRenameItem`. |
| `Dialog` | Existing optional cascaded host used for default close behavior when OnSelect/OnCancel is not supplied. |

## Implementation/assets

- Razor: `src/Bluent.UI.Utilities/Hierarchy/HierarchyItemBrowser.razor`.
- Code-behind: `src/Bluent.UI.Utilities/Hierarchy/HierarchyItemBrowser.razor.cs`.
- Nested tree primitive: `src/Bluent.UI.Utilities/Hierarchy/HierarchyTreeBrowser.razor(.cs)`; semantics and arrow-key ownership remain in shared `Tree`.
- Nested list/buttons/fields: existing Bluent `ItemsList`, `ListItem`, `Button`, `ButtonGroup`, `SelectField` and `TextField` components.
- CSS: existing component styles and utility classes; no new component stylesheet/global token.
- JavaScript: none added.
- Demo: `src/Bluent.UI.Demo.Pages/Pages/Components/HierarchyItemBrowsers.razor`, route `/components/hierarchy-item-browsers`.
- Focused renderer tests: `tests/RegexSampleGeneratorTest/HierarchyItemBrowserRenderSemanticsTests.cs`.
- Canonical reference: `docs/v3/components/hierarchy-item-browser.md`.
- Design: Bluent v3 Design System, Page 123; three boards listed in `HIERARCHY-ITEM-BROWSER-DESIGN-AND-API-CONTRACT.md`.
- Evidence: `docs/v3/quality/evidence/issue-539/README.md`.
- Skill: `.agents/skills/bluent-v3-hierarchy-itembrowser/SKILL.md`.

## Deliberate non-assets / non-features

No storage or authorization provider, cancellation token, paging, virtualization, search/filter, drag-and-drop, built-in error slot, custom JavaScript, new Sass token, font/icon artwork, external package or localization resource bundle is introduced. Text parameters expose the browser's control and region names to consumer localization. Host application owns data, permissions, persistence and error handling.
