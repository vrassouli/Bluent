# HierarchyItemBrowser

`HierarchyItemBrowser` is the file-like browser composition in `Bluent.UI.Utilities`. It combines path navigation, a location tree, a current-path item list, transient item selection and optional edit actions. It is the independent child component for [Issue #539](https://github.com/vrassouli/Bluent/issues/539), separate from the location-tree primitive documented in [HierarchyTreeBrowser](hierarchy-tree-browser.md) and its parent [Issue #491](https://github.com/vrassouli/Bluent/issues/491).

> This is the unreleased Bluent v3 reference. The legacy `docs/components/hierarchy-utilities.md` remains the reference for released 2.x consumers.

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

The full working sample is available at `/components/hierarchy-item-browsers` in `src/Bluent.UI.Demo.Pages/Pages/Components/HierarchyItemBrowsers.razor`. It demonstrates a nested path provider, create/rename/delete callbacks, an existing-name toggle, refresh and Persian RTL.

## Public API

### Parameters

| Parameter | Type | Default | Purpose |
| --- | --- | --- | --- |
| `GetHierarchyItems` | `ReadHierarchyItemsDelegate` | Required (`EditorRequired`) | Gets the root items or children for a slash-separated path. |
| `EmptyMessage` | `string` | `"Nothing to display."` | Message shown when the current path has no items. |
| `LabelTitle` | `string` | `"Item:"` | Accessible/display label for the proposed or selected item name. |
| `SelectButtonTitle` | `string` | `"Select"` | Primary confirmation action name. |
| `CancelButtonTitle` | `string` | `"Cancel"` | Cancel action name. |
| `CreateButtonTitle` | `string` | `"New"` | Create-folder action name. |
| `RootTitle` | `string` | `"Root"` | Root breadcrumb text. |
| `BackButtonTitle` | `string` | `"Back"` | Back navigation accessible name and tooltip. |
| `ForwardButtonTitle` | `string` | `"Forward"` | Forward navigation accessible name and tooltip. |
| `UpButtonTitle` | `string` | `"Up"` | Parent-path navigation accessible name and tooltip. |
| `RenameButtonTitle` | `string` | `"Rename"` | Rename action accessible name and tooltip. |
| `DeleteButtonTitle` | `string` | `"Delete"` | Delete action accessible name and tooltip. |
| `NavigationTreeTitle` | `string` | `"Locations"` | Accessible name for the location tree. |
| `PathNavigationTitle` | `string` | `"Path"` | Accessible name for the path selector. |
| `ItemsListTitle` | `string` | `"Items"` | Accessible name for the current-path list region. |
| `NewItemNameLabel` | `string` | `"New item name"` | Accessible name for the create-item editor. |
| `RenameItemNameLabel` | `string` | `"Rename item"` | Accessible name for the rename editor. |
| `RootItemIcon` | `IconDefinition` | `FluentIcons.Folder` | Icon for folder/branch items. |
| `RootItemExpandedIcon` | `IconDefinition` | `FluentIcons.FolderOpen` | Expanded folder icon passed to the tree. |
| `ItemIcon` | `IconDefinition` | `FluentIcons.Document` | Icon for leaf items. |
| `HideCancel` | `bool` | `false` | Hides the Cancel action. |
| `MustExist` | `bool` | `false` | `true` requires the entered name to exist in the current path; `false` requires it not to exist. |
| `DefaultFileName` | `string?` | `null` | Initial proposed/selected name. |
| `OnSelect` | `EventCallback<HierarchyItemSelection>` | — | Receives the selected item when the primary action is confirmed. |
| `OnCancel` | `EventCallback` | — | Handles cancellation when supplied; otherwise the cascaded Dialog is closed. |
| `OnCreateRootItem` | `EventCallback<HierarchyPathSelection>` | — | Opts into folder creation and receives its full path. |
| `OnRenameItem` | `EventCallback<(HierarchyPathSelection item, string name)>` | — | Opts into rename and receives the old item selection and new name. |
| `OnDeleteItem` | `EventCallback<HierarchyPathSelection>` | — | Opts into deletion and receives the item's path selection. |

The component inherits `Id`, `Class`, `Style`, `AdditionalAttributes` and the common `BluentComponentBase` surface. Unmatched attributes such as `aria-label`, `aria-labelledby`, `dir`, `lang` and `data-*` are applied to the browser root. Component-owned nested regions have their own localized accessible names.

### Methods

- `RefreshAsync()` reloads the currently selected path and asks the embedded location tree to refresh. It marshals work through the Blazor renderer dispatcher, so it can be awaited from application code outside a UI event.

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

## Responsive and theme behavior

The layout wraps toolbar and footer controls, allows the tree to retain a bounded width, and lets the item-list region flex and shrink without forcing page-level horizontal overflow. Item names may truncate. Use existing Bluent surfaces, button, field, list and tree styles; this component adds no private global theme tokens, JavaScript package or icon/font asset. Review Light, Dark, forced-colors, reduced-motion and narrow viewport behavior in the design boards and runtime evidence before accepting visual parity.

## Deliberate limits

The current provider contract has no paging, cancellation token, virtualization, built-in search/filter, drag-and-drop, loading/error slot, server-side authorization or persistence. Provider exceptions follow the host application's error-boundary and reporting policy. Do not infer these capabilities from the file-browser presentation.

## Related records

- [Design and API contract](../design/HIERARCHY-ITEM-BROWSER-DESIGN-AND-API-CONTRACT.md)
- [API and asset inventory](../design/HIERARCHY-ITEM-BROWSER-API-ASSET-INVENTORY.md)
- [Migration impact ledger](../design/MIGRATION-IMPACT-LEDGER.md), M103
- [HierarchyTreeBrowser](hierarchy-tree-browser.md), the tree navigation primitive
- [Issue #539](https://github.com/vrassouli/Bluent/issues/539)
