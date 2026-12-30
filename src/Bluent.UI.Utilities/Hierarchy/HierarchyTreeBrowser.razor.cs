using Microsoft.AspNetCore.Components;

namespace Bluent.UI.Utilities;

public delegate ValueTask<List<HierarchyItem>> ReadHierarchyItemsDelegate(string? path);

public partial class HierarchyTreeBrowser
{
    private List<HierarchyItem>? _items;
    private readonly List<HierarchyTreeItem> _treeItems = new();
    private HierarchyTreeItem? _selectedTreeItem;

    [Parameter] public IconDefinition RootItemIcon { get; set; } = FluentIcons.Folder;
    [Parameter] public IconDefinition RootItemExpandedIcon { get; set; } = FluentIcons.FolderOpen;
    [Parameter] public IconDefinition ItemIcon { get; set; } = FluentIcons.Document;
    [Parameter] public bool RootOnly { get; set; }
    [Parameter] public RenderFragment<HierarchyItem>? ItemOptions { get; set; }

    [Parameter] public EventCallback<HierarchyPathSelection> OnPathSelected { get; set; }
    [Parameter] public EventCallback<HierarchyItemSelection> OnItemSelected { get; set; }
    [Parameter] public EventCallback OnItemDeselected { get; set; }

    [Parameter, EditorRequired]
    public ReadHierarchyItemsDelegate GetHierarchyItems { get; set; }
        = _ => new ValueTask<List<HierarchyItem>>(new List<HierarchyItem>());
    
    protected override async Task OnInitializedAsync()
    {
        await LoadRootItemsAsync();
        await base.OnInitializedAsync();
    }

    private async Task LoadRootItemsAsync()
    {
        _items = await GetHierarchyItems(null);
    }

    public Task RefreshAsync() => InvokeAsync(RefreshCoreAsync);

    private async Task RefreshCoreAsync()
    {
        await LoadRootItemsAsync();

        // Refresh can trigger child replacement and component disposal. Iterate a stable
        // snapshot so registration changes during an awaited child load cannot invalidate
        // the collection enumerator.
        foreach (var treeItem in _treeItems.ToArray())
            await treeItem.RefreshAsync();

        StateHasChanged();
    }

    public Task OnItemClicked(HierarchyTreeItem treeItem)
    {
        if (treeItem != _selectedTreeItem)
        {
            _selectedTreeItem?.SetStateHasChanged();
            _selectedTreeItem = treeItem;

            if (treeItem.Item is HierarchyRootItem)
                return OnPathSelected.InvokeAsync(new HierarchyPathSelection(treeItem.Path));

            return OnItemSelected.InvokeAsync(new HierarchyItemSelection(treeItem.Path, treeItem.Item.Name));
        }

        var currentSelection = _selectedTreeItem;
        _selectedTreeItem = null;
        currentSelection?.SetStateHasChanged();

        return OnItemDeselected.InvokeAsync();
    }

    public void AddItem(HierarchyTreeItem item) => _treeItems.Add(item);
    public void RemoveItem(HierarchyTreeItem item) => _treeItems.Remove(item);
    public bool IsSelected(HierarchyTreeItem item) => item == _selectedTreeItem;
}