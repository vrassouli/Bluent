# Hierarchy Tree Browser — Bluent 3.0.0 consumer reference

> Contract baseline: v3.0.0 (1886403f11e4c547d9b394b0d269e743c15f3dd5).
> API tables are generated from the compiled public-contract snapshot.

## HierarchyTreeBrowser

- Package: Bluent.UI.Utilities
- Namespace: Bluent.UI.Utilities
- CLR type: Bluent.UI.Utilities.HierarchyTreeBrowser
- Family: Hierarchy
- Demo route: /components/hierarchy-tree-browsers
- Consumer role: standalone-component
- Composition: No parent component is declared by the audited consumer contract.

### Direct parameters

| Name | CLR type | Kind | EditorRequired | Default |
|---|---|---|---:|---|
| GetHierarchyItems | Bluent.UI.Utilities.ReadHierarchyItemsDelegate | parameter | Yes | _ => new ValueTask<List<HierarchyItem>>(new List<HierarchyItem>()) |
| ItemIcon | Bluent.UI.Icons.IconDefinition | parameter | No | FluentIcons.Document |
| ItemOptions | Microsoft.AspNetCore.Components.RenderFragment`1<Bluent.UI.Utilities.HierarchyItem> | render-fragment | No | Not explicitly initialized in source |
| OnItemDeselected | Microsoft.AspNetCore.Components.EventCallback | event-callback | No | Not explicitly initialized in source |
| OnItemSelected | Microsoft.AspNetCore.Components.EventCallback`1<Bluent.UI.Utilities.HierarchyItemSelection> | event-callback | No | Not explicitly initialized in source |
| OnPathSelected | Microsoft.AspNetCore.Components.EventCallback`1<Bluent.UI.Utilities.HierarchyPathSelection> | event-callback | No | Not explicitly initialized in source |
| RootItemExpandedIcon | Bluent.UI.Icons.IconDefinition | parameter | No | FluentIcons.FolderOpen |
| RootItemIcon | Bluent.UI.Icons.IconDefinition | parameter | No | FluentIcons.Folder |
| RootOnly | Boolean | parameter | No | Not explicitly initialized in source |
### Inherited Bluent and framework parameters

| Name | CLR type | Kind | EditorRequired | Default |
|---|---|---|---:|---|
| AdditionalAttributes | System.Collections.Generic.Dictionary`2<String,Object> | parameter | No | Not explicitly initialized in source |
| Class | String | parameter | No | Not explicitly initialized in source |
| Style | String | parameter | No | Not explicitly initialized in source |
### Cascading parameters (not consumer-settable)

None recorded in the compiled contract.
### Declared public CLR methods

These are public CLR declarations, not automatically supported consumer operations. Call only methods documented as consumer-callable.

- AddItem(Bluent.UI.Utilities.HierarchyTreeItem):Void | generic=0
- IsSelected(Bluent.UI.Utilities.HierarchyTreeItem):Boolean | generic=0
- OnItemClicked(Bluent.UI.Utilities.HierarchyTreeItem):System.Threading.Tasks.Task | generic=0
- RefreshAsync():System.Threading.Tasks.Task | generic=0
- RemoveItem(Bluent.UI.Utilities.HierarchyTreeItem):Void | generic=0

### Referenced public types

Use only the exact enum members listed in the Enum members section and the enum catalog; do not infer missing members.

- Bluent.UI.Icons.IconDefinition
- Bluent.UI.Utilities.ReadHierarchyItemsDelegate

### Defaults and content slots

Defaults shown in the API tables are source declaration initializers. When no initializer is shown, the default is not inferred. RenderFragment parameters are Razor content slots; cascading parameters are supplied by the owning parent and are not consumer-settable.

# Curated consumer guidance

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
