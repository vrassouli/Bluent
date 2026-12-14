using Microsoft.AspNetCore.Components;

namespace Bluent.UI.Utilities;

public partial class HierarchyTreeItem : ComponentBase, IDisposable
{
    private bool _expanded;
    private List<HierarchyItem>? _items;
    private readonly List<HierarchyTreeItem> _subItems = new();
    private int _loadVersion;
    private bool _disposed;

    [Parameter, EditorRequired] public HierarchyItem Item { get; set; }
    [Parameter] public RenderFragment<HierarchyItem>? Options { get; set; }
    [CascadingParameter] public HierarchyTreeBrowser TreeBrowser { get; set; } = default!;
    [CascadingParameter] public HierarchyTreeItem? ParentItem { get; set; }

    private bool IsRootItem => Item is HierarchyRootItem;
    private bool ShouldExpand => IsRootItem;
    private IconDefinition Icon => IsRootItem ? TreeBrowser.RootItemIcon : TreeBrowser.ItemIcon;
    private IconDefinition ExpandedIcon => IsRootItem ? TreeBrowser.RootItemExpandedIcon : TreeBrowser.ItemIcon;
    public string? Path
    {
        get
        {
            if (IsRootItem)
                return ParentItem is null ? Item.Name : $"{ParentItem.Path}/{Item.Name}";

            return ParentItem?.Path;
        }
    }

    public bool IsSelected => TreeBrowser.IsSelected(this);

    protected override void OnInitialized()
    {
        if (ParentItem != null)
            ParentItem.AddItem(this);
        else
            TreeBrowser.AddItem(this);

        base.OnInitialized();
    }

    public void Dispose()
    {
        if (_disposed)
            return;

        _disposed = true;
        _loadVersion++;

        if (ParentItem != null)
            ParentItem.RemoveItem(this);
        else
            TreeBrowser.RemoveItem(this);
    }

    private void AddItem(HierarchyTreeItem item) => _subItems.Add(item);
    private void RemoveItem(HierarchyTreeItem item) => _subItems.Remove(item);
    
    private async Task OnExpandChanged(bool expanded)
    {
        if (_disposed)
            return;

        _expanded = expanded;

        if (expanded)
            await LoadItemsAsync();
        else
            _loadVersion++;
    }

    private async Task<bool> LoadItemsAsync()
    {
        if (_disposed)
            return false;

        var loadVersion = ++_loadVersion;
        var items = await TreeBrowser.GetHierarchyItems(Path);

        // Expansion and refresh can overlap. Only the latest live request may replace
        // this node's children; a response arriving after disposal is ignored.
        if (_disposed || loadVersion != _loadVersion)
            return false;

        _items = items;
        return true;
    }

    private Task HandleClick()
    {
        return TreeBrowser.OnItemClicked(this);
    }

    internal async Task RefreshAsync()
    {
        if (_disposed || !_expanded || !await LoadItemsAsync())
            return;

        // A refresh may replace descendants while earlier child refreshes are awaiting
        // their providers. Work over the current snapshot and stop after disposal.
        foreach (var subItem in _subItems.ToArray())
        {
            if (_disposed)
                return;

            await subItem.RefreshAsync();
        }

        await InvokeAsync(() =>
        {
            if (!_disposed)
                StateHasChanged();
        });
    }

    internal void SetStateHasChanged()
    {
        if (!_disposed)
            _ = InvokeAsync(() =>
            {
                if (!_disposed)
                    StateHasChanged();
            });
    }
}
