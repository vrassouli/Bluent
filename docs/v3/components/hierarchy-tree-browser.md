# HierarchyTreeBrowser

`HierarchyTreeBrowser` is the path-backed hierarchy browser in `Bluent.UI.Utilities`. It composes the Bluent `Tree` / `TreeItem` primitives for rendering and interaction while the consuming application owns the hierarchy data and provider.

> **Integrated into the unreleased `bluent-v3` branch.** PR [#653](https://github.com/vrassouli/Bluent/pull/653) merged on 2026-12-14. This v3 reference describes integrated source, not a released NuGet package. The legacy `docs/components/hierarchy-utilities.md` remains the reference for released 2.x consumers. `HierarchyItemBrowser` is a separate child scope under #539.

## Quick start

```razor
@using Bluent.UI.Utilities

<HierarchyTreeBrowser GetHierarchyItems="ReadHierarchyItemsAsync"
                      OnPathSelected="OnPathSelected"
                      OnItemSelected="OnItemSelected"
                      aria-label="Organization hierarchy" />

@code {
    private ValueTask<List<HierarchyItem>> ReadHierarchyItemsAsync(string? path)
    {
        // A null path requests the root collection. A non-null path identifies an
        // expanded branch, for example "Engineering/Platform".
        List<HierarchyItem> items = path switch
        {
            null =>
            [
                new HierarchyRootItem("Engineering"),
                new HierarchyItem("Shared runbook")
            ],
            "Engineering" =>
            [
                new HierarchyRootItem("Platform"),
                new HierarchyItem("Architecture overview")
            ],
            "Engineering/Platform" =>
            [
                new HierarchyItem("API gateway"),
                new HierarchyItem("Identity service")
            ],
            _ => []
        };

        return ValueTask.FromResult(items);
    }

    private Task OnPathSelected(HierarchyPathSelection selection)
    {
        // A branch was opened/selected. Use selection.Path to navigate your domain.
        return Task.CompletedTask;
    }

    private Task OnItemSelected(HierarchyItemSelection selection)
    {
        // A leaf was selected. FullPath is Path + Name; Data is consumer metadata.
        return Task.CompletedTask;
    }
}
```

The provider is called with `null` for the root and a slash-separated branch path for expanded containers. The provider should return a fresh or stable list snapshot for that path. `HierarchyRootItem` marks an item that can be expanded; `HierarchyItem` is a leaf. Sibling names should be unique within a path because the current contract uses names, not separate stable keys, to form paths.

## Public component API

### Parameters

| Parameter | Type | Purpose |
| --- | --- | --- |
| `GetHierarchyItems` | `ReadHierarchyItemsDelegate` (required) | Asynchronously returns the root items or children for a path. |
| `RootOnly` | `bool` | Restricts the rendered item collections to `HierarchyRootItem` instances. |
| `RootItemIcon` | `IconDefinition?` | Icon for collapsed root/container items. |
| `RootItemExpandedIcon` | `IconDefinition?` | Icon for expanded root/container items. |
| `ItemIcon` | `IconDefinition?` | Icon for leaf items. |
| `ItemOptions` | `RenderFragment<HierarchyItem>?` | Adds consumer-provided, presentational content within an item row. |
| `OnPathSelected` | `EventCallback<HierarchyPathSelection>` | Notifies the consumer when a container path is selected/opened. |
| `OnItemSelected` | `EventCallback<HierarchyItemSelection>` | Notifies the consumer when a leaf is selected. |
| `OnItemDeselected` | `EventCallback` | Notifies the consumer when the current leaf selection is cleared. |

The component inherits `Id`, `Class`, `Style`, `AdditionalAttributes` and the other common `BluentComponentBase` members. `aria-label`, `aria-labelledby`, `data-*` and other safe unmatched attributes are forwarded to the shared Tree root. `role`, `tabindex`, `id`, `class` and `style` remain controlled by the component/Tree owners; Tree filters conflicting structural attributes.

### Methods and exported implementation surface

- `RefreshAsync()` reloads the root collection and refreshes expanded descendants.
- `GetClasses()` is inherited from the common Bluent component base.
- `AddItem(HierarchyTreeItem)`, `RemoveItem(HierarchyTreeItem)`, `IsSelected(HierarchyTreeItem)` and `OnItemClicked(HierarchyTreeItem)` are public CLR members retained for the recursive renderer's registration, selection and click routing. They are implementation-coupled members, not consumer data mutation APIs. Use the provider and callbacks instead.

`HierarchyTreeItem` remains an exported CLR type for binary compatibility and is classified as an internal composite renderer in the source inventory. Consumers should instantiate `HierarchyTreeBrowser`, not create `HierarchyTreeItem` directly. Its `Item`/`Options` component parameters and `TreeBrowser`/`ParentItem` cascades are renderer wiring; `Path` and `IsSelected` are derived renderer state.

## Data and callback ownership

- `GetHierarchyItems(null)` supplies roots. Expanding a `HierarchyRootItem` requests its slash-separated `Path`.
- A `HierarchyRootItem` is expandable; an ordinary `HierarchyItem` is a leaf. The component does not infer a folder from a non-empty `Data` value.
- `HierarchyItem.Data` is opaque consumer metadata. The component does not serialize, validate or persist it.
- `HierarchyPathSelection.Path` identifies a selected/opened branch. `HierarchyItemSelection` includes the parent `Path`, selected `Name`, and computed `FullPath`.
- Selection in this browser is transient component state. Parent-owned models and persistence remain the application's responsibility.
- Call `RefreshAsync()` after external data changes. It reloads the root and currently expanded hierarchy on the component dispatcher, so callers may await it from application code outside a UI event. The provider has no cancellation-token or paging contract.
- Provider exceptions are not converted into a built-in error slot; the host application should use its normal Blazor error-boundary and error-reporting policy.

## Semantics, keyboard and accessibility

`HierarchyTreeBrowser` delegates the semantic and keyboard contract to the shared Bluent `Tree` primitive. The root must have an accessible name supplied through `aria-label` or `aria-labelledby` (the component does not infer one from visible rows).

- Root uses `role="tree"`; rows use `role="treeitem"`; nested containers use `role="group"`.
- Branches expose `aria-expanded`; leaves do not. Tree owns hierarchy level, position/set-size metadata and roving `tabindex`.
- There is one visible treeitem in the Tab order. Tab and Shift+Tab leave the tree naturally; the component does not trap focus.
- Up/Down and Home/End navigate visible items. Right expands or enters a branch; Left collapses or returns to its parent. Physical Left/Right meanings reverse in RTL. Enter activates the focused item through Tree's existing interaction model.
- Focus, current selection and checkbox state are distinct. This utility does not configure Tree checkbox selection and does not add `aria-selected`.
- `ItemOptions` is presentational only. Do not put buttons, links, checkboxes, inputs or other independently interactive descendants inside an option/treeitem. Use a different composition when rows need independent actions.
- Use host `dir="rtl"` for Persian/Arabic layout. Tree owns direction-aware keyboard behavior; the hierarchy utility adds no separate keyboard listener or JS interop.

The root focus behavior, Tree keyboard runtime and Tree high-contrast/reduced-motion behavior come from the shared Tree implementation. This utility does not provide a separate theme, focus-ring, motion or JavaScript asset.

## Scope and limitations

This component is a path-backed browser for an in-memory hierarchy provider. It does not expose a search/filter API, add/rename/delete callbacks, drag-and-drop, checkbox selection, a loading/empty/error slot, provider paging/cancellation, or accessible virtualization. It does not promise that arbitrarily large trees are virtualized. `RootOnly` filters the rendered collection to root/container records; it is not a permission or data-filtering boundary.

## Related sources

- Source: `src/Bluent.UI.Utilities/Hierarchy/HierarchyTreeBrowser.razor(.cs)` and `HierarchyTreeItem.razor(.cs)`.
- Shared semantic/keyboard owner: `src/Bluent.UI/Components/TreeComponent/` and `docs/v3/components/tree.md`.
- Showcase: `/components/hierarchy-tree-browsers`.
- Renderer tests: `tests/RegexSampleGeneratorTest/HierarchyTreeBrowserRenderSemanticsTests.cs`.
- Design/API contract: `docs/v3/design/HIERARCHY-TREE-BROWSER-DESIGN-AND-API-CONTRACT.md`.
- Source/API inventory: `docs/v3/design/HIERARCHY-TREE-BROWSER-API-ASSET-INVENTORY.md`.
- Evidence: `docs/v3/quality/evidence/issue-491/README.md`.
