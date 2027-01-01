# Hierarchy Item Browser — Bluent 3.0.0 consumer reference

> Contract baseline: v3.0.0 (1886403f11e4c547d9b394b0d269e743c15f3dd5).
> API tables are generated from the compiled public-contract snapshot.

## HierarchyItemBrowser

- Package: Bluent.UI.Utilities
- Namespace: Bluent.UI.Utilities
- CLR type: Bluent.UI.Utilities.HierarchyItemBrowser
- Family: Hierarchy
- Demo route: /components/hierarchy-item-browsers
- Consumer role: standalone-component
- Composition: No parent component is declared by the audited consumer contract.

### Direct parameters

| Name | CLR type | Kind | EditorRequired | Default |
|---|---|---|---:|---|
| BackButtonTitle | String | parameter | No | "Back" |
| CancelButtonTitle | String | parameter | No | "Cancel" |
| CreateButtonTitle | String | parameter | No | "New" |
| DefaultFileName | String | parameter | No | Not explicitly initialized in source |
| DeleteButtonTitle | String | parameter | No | "Delete" |
| EmptyMessage | String | parameter | No | "Nothing to display." |
| ForwardButtonTitle | String | parameter | No | "Forward" |
| GetHierarchyItems | Bluent.UI.Utilities.ReadHierarchyItemsDelegate | parameter | Yes | _ => new ValueTask<List<HierarchyItem>>(new List<HierarchyItem>()) |
| HideCancel | Boolean | parameter | No | Not explicitly initialized in source |
| ItemIcon | Bluent.UI.Icons.IconDefinition | parameter | No | FluentIcons.Document |
| ItemsListTitle | String | parameter | No | "Items" |
| LabelTitle | String | parameter | No | "Item:" |
| MustExist | Boolean | parameter | No | Not explicitly initialized in source |
| NavigationTreeTitle | String | parameter | No | "Locations" |
| NewItemNameLabel | String | parameter | No | "New item name" |
| OnCancel | Microsoft.AspNetCore.Components.EventCallback | event-callback | No | Not explicitly initialized in source |
| OnCreateRootItem | Microsoft.AspNetCore.Components.EventCallback`1<Bluent.UI.Utilities.HierarchyPathSelection> | event-callback | No | Not explicitly initialized in source |
| OnDeleteItem | Microsoft.AspNetCore.Components.EventCallback`1<Bluent.UI.Utilities.HierarchyPathSelection> | event-callback | No | Not explicitly initialized in source |
| OnRenameItem | Microsoft.AspNetCore.Components.EventCallback`1<System.ValueTuple`2<Bluent.UI.Utilities.HierarchyPathSelection,String>> | event-callback | No | Not explicitly initialized in source |
| OnSelect | Microsoft.AspNetCore.Components.EventCallback`1<Bluent.UI.Utilities.HierarchyItemSelection> | event-callback | No | Not explicitly initialized in source |
| PathNavigationTitle | String | parameter | No | "Path" |
| RenameButtonTitle | String | parameter | No | "Rename" |
| RenameItemNameLabel | String | parameter | No | "Rename item" |
| RootItemExpandedIcon | Bluent.UI.Icons.IconDefinition | parameter | No | FluentIcons.FolderOpen |
| RootItemIcon | Bluent.UI.Icons.IconDefinition | parameter | No | FluentIcons.Folder |
| RootTitle | String | parameter | No | "Root" |
| SelectButtonTitle | String | parameter | No | "Select" |
| UpButtonTitle | String | parameter | No | "Up" |
### Inherited Bluent and framework parameters

| Name | CLR type | Kind | EditorRequired | Default |
|---|---|---|---:|---|
| AdditionalAttributes | System.Collections.Generic.Dictionary`2<String,Object> | parameter | No | Not explicitly initialized in source |
| Class | String | parameter | No | Not explicitly initialized in source |
| Style | String | parameter | No | Not explicitly initialized in source |
### Cascading parameters (not consumer-settable)

| Name | CLR type | Kind | EditorRequired | Default |
|---|---|---|---:|---|
| Dialog | Bluent.UI.Components.Dialog | cascading-parameter | No | Not explicitly initialized in source |
### Declared public CLR methods

These are public CLR declarations, not automatically supported consumer operations. Call only methods documented as consumer-callable.

- GetClasses():System.Collections.Generic.IEnumerable`1<String> | generic=0
- RefreshAsync():System.Threading.Tasks.Task | generic=0

### Referenced public types

Use only the exact enum members listed in the Enum members section and the enum catalog; do not infer missing members.

- Bluent.UI.Components.Dialog
- Bluent.UI.Icons.IconDefinition
- Bluent.UI.Utilities.ReadHierarchyItemsDelegate

### Defaults and content slots

Defaults shown in the API tables are source declaration initializers. When no initializer is shown, the default is not inferred. RenderFragment parameters are Razor content slots; cascading parameters are supplied by the owning parent and are not consumer-settable.

# Curated consumer guidance

## Quick start

```razor
@using Bluent.UI.Utilities

<HierarchyItemBrowser GetHierarchyItems="ReadItemsAsync"
                      MustExist="true"
                      OnSelect="OnFileSelected"
                      aria-label="Choose a file" />

@code {
    private ValueTask<List<HierarchyItem>> ReadItemsAsync(string? path)
    {
        // null requests the root; nested paths use slash-separated segments.
        List<HierarchyItem> items = path switch
        {
            null => [new HierarchyRootItem("Documents"), new HierarchyRootItem("Images")],
            "Documents" => [new HierarchyItem("Report.pdf"), new HierarchyItem("Notes.md")],
            _ => []
        };
        return ValueTask.FromResult(items);
    }

    private Task OnFileSelected(HierarchyItemSelection selection)
    {
        // selection.Path is the parent path; selection.FullPath is path + name.
        return Task.CompletedTask;
    }
}
```
## Path and selection model

- `GetHierarchyItems(null)` requests the root collection. A non-null value is a slash-separated path such as `Engineering/Platform`.
- Both `/` and `\` separators are normalized to `/` for the browser's path state and callback paths.
- `HierarchyRootItem` represents an expandable folder/branch. `HierarchyItem` represents a leaf. `Data` remains opaque application metadata.
- The breadcrumb is derived from the current path, including the root. Back and Forward retain path history; Up and selecting a breadcrumb segment navigate to its parent/ancestor.
- A single click selects a leaf. A double click opens a folder or confirms a file selection.
- The filename field is a name proposal. `MustExist=true` validates presence; `MustExist=false` validates absence. Both comparisons use `StringComparison.OrdinalIgnoreCase`, avoiding a case-only mismatch between validation modes.
- Selection is transient component state. The browser does not persist data, authorize a mutation or update the consuming application's model.
- Sibling names must be unique within a path because the existing path contract is name-based and does not expose a stable item-key parameter.
## Edit permission and callback ownership

Create, Rename and Delete controls are rendered only when their corresponding callback is supplied. This is capability-by-presence, not an authorization system: the host application must still validate permissions and reject unauthorized operations. The component calls the callback and refreshes the current path; persistence, concurrency, error reporting and rollback belong to the consumer.

No callback means no corresponding edit affordance. A browser instance with no edit callbacks is read-only apart from navigation and transient selection.
## Semantics, keyboard and accessibility

- `HierarchyTreeBrowser` remains the sole owner of location-tree/treeitem semantics, tree expansion, roving focus and direction-aware arrow-key navigation. `HierarchyItemBrowser` does not install a competing tree keyboard manager.
- Current-path item rows are presentational `ItemsList` rows (`SelectionMode.None`) containing Bluent Buttons for item selection. Tab reaches each item button; Enter and Space use native button activation. Native activation opens a folder, while a mouse single click leaves the current path unchanged. A mouse double-click opens a folder or confirms a file. Focus is distinct from the selected-item highlight.
- Toolbar, Rename, Delete and primary actions are Bluent buttons with accessible names and tooltips. Text fields, path selector, tree and list region have localized accessible names.
- Empty content is announced with a polite status region. Consumers should provide a meaningful outer `aria-label` or `aria-labelledby` for the overall browser.
- Use the label parameters for English, Persian or other application locales. Apply `dir="rtl"` at the component boundary or consumer layout; logical layout and text direction must not reorder the underlying path or data.
- The component introduces no custom JavaScript keyboard layer, focus trap or required animation. Browser-native controls and the shared Tree retain their documented behavior.
