using System.Globalization;
using Microsoft.AspNetCore.Components;
using Microsoft.AspNetCore.Components.Web;
using Microsoft.JSInterop;

namespace Bluent.UI.Components;

public partial class Tree : IAsyncDisposable
{
    private readonly List<TreeItem> _items = new();
    private readonly DndContext _dndContext = new();
    private ElementReference _treeElement;
    private TreeKeyboardInterop? _keyboardInterop;
    private TreeItem? _activeItem;
    private TreeItem? _pendingFocusItem;
    private string _typeAhead = string.Empty;
    private DateTime _lastTypeAhead;
    private bool _isRtl;
    private bool _disposed;

    [Inject] private IJSRuntime JsRuntime { get; set; } = default!;

    [Parameter] public RenderFragment? ChildContent { get; set; }
    [Parameter] public TreeCheckboxMode CheckboxMode { get; set; } = TreeCheckboxMode.None;
    [Parameter] public bool CircularCheckboxes { get; set; }
    [Parameter] public bool Draggable { get; set; }
    [Parameter] public bool Orderable { get; set; }
    [Parameter] public bool ToggleSubItemsOnClick { get; set; } = true;
    [Parameter] public bool ToggleCheckStateOnClick { get; set; }
    [Parameter] public EventCallback<TreeItem> OnClick { get; set; }
    [Parameter] public EventCallback<DndContext> OnItemDrop { get; set; }
    [Parameter] public EventCallback<DndContext> OnInsertAfter { get; set; }
    [Parameter] public Func<object, object, bool>? CanDrop { get; set; }
    [Parameter] public Func<object, bool> CanDrag { get; set; } = _ => true;
    [Parameter] public Func<object, bool> CanReorder { get; set; } = _ => true;
    [CascadingParameter] public DndContext? SharedContext { get; set; }

    public IReadOnlyList<TreeItem> Items => _items;
    private DndContext DndContext => SharedContext ?? _dndContext;

    internal void Add(TreeItem item)
    {
        if (_items.Contains(item))
            return;

        _items.Add(item);
        _activeItem ??= item;
        StateHasChanged();
    }

    internal void Remove(TreeItem item)
    {
        if (!_items.Remove(item))
            return;

        if (ReferenceEquals(_activeItem, item) || (_activeItem is not null && item.Contains(_activeItem)))
        {
            _activeItem = GetVisibleItems().FirstOrDefault();
            _pendingFocusItem = _activeItem;
        }

        if (!_disposed)
            _ = InvokeAsync(StateHasChanged);
    }

    internal void OnItemRemoved(TreeItem parent, TreeItem item)
    {
        if (_activeItem is not null &&
            (ReferenceEquals(_activeItem, item) || item.Contains(_activeItem)))
        {
            _activeItem = parent.IsDisposed ? GetVisibleItems().FirstOrDefault() : parent;
            _pendingFocusItem = _activeItem;
        }

        NotifyTreeStructureChanged();
    }

    internal void NotifyTreeStructureChanged()
    {
        if (!_disposed)
            _ = InvokeAsync(StateHasChanged);
    }

    internal void SetActiveItem(TreeItem item)
    {
        if (ReferenceEquals(_activeItem, item))
            return;

        _activeItem = item;
        if (!_disposed)
            _ = InvokeAsync(StateHasChanged);
    }

    internal int GetTabIndex(TreeItem item)
    {
        var visible = GetVisibleItems();
        var active = _activeItem is not null && visible.Contains(_activeItem)
            ? _activeItem
            : visible.FirstOrDefault();

        return ReferenceEquals(active, item) ? 0 : -1;
    }

    internal int GetLevel(TreeItem item)
    {
        var level = 1;
        for (var parent = item.ParentItem; parent is not null; parent = parent.ParentItem)
            level++;

        return level;
    }

    internal int GetPositionInSet(TreeItem item)
    {
        var index = GetSiblingItems(item).IndexOfReference(item);
        return index < 0 ? 1 : index + 1;
    }

    internal int GetSetSize(TreeItem item) => GetSiblingItems(item).Count;

    internal IReadOnlyList<TreeItem> GetSiblingItems(TreeItem item) =>
        item.ParentItem?.Items ?? _items;

    internal string? GetAriaChecked(TreeItem item)
    {
        if (CheckboxMode == TreeCheckboxMode.None)
            return null;

        return item.GetCheckState() switch
        {
            true => "true",
            false => "false",
            null => "mixed"
        };
    }

    internal TreeItem? FindItemByDragData(object? dragData)
    {
        if (dragData is null)
            return null;

        foreach (var item in EnumerateAllItems(_items))
        {
            if (Equals(item.DragData.Invoke(), dragData))
                return item;
        }

        return null;
    }

    private static IEnumerable<TreeItem> EnumerateAllItems(IEnumerable<TreeItem> roots)
    {
        foreach (var item in roots)
        {
            yield return item;
            foreach (var child in EnumerateAllItems(item.Items))
                yield return child;
        }
    }

    private List<TreeItem> GetVisibleItems()
    {
        var visible = new List<TreeItem>();
        AddVisibleItems(_items, visible);
        return visible;
    }

    private static void AddVisibleItems(IEnumerable<TreeItem> source, ICollection<TreeItem> target)
    {
        foreach (var item in source)
        {
            target.Add(item);
            if (item.IsExpanded)
                AddVisibleItems(item.Items, target);
        }
    }

    internal async Task OnItemClickAsync(TreeItem item) =>
        await OnClick.InvokeAsync(item);

    internal async Task OnItemDroppedAsync()
    {
        try
        {
            await OnItemDrop.InvokeAsync(DndContext);
        }
        finally
        {
            DndContext.Clear();
        }
    }

    internal async Task OnInsertAfterAsync()
    {
        try
        {
            await OnInsertAfter.InvokeAsync(DndContext);
        }
        finally
        {
            DndContext.Clear();
        }
    }

    internal async Task OnItemExpandedAsync(TreeItem item, bool expanded)
    {
        if (!expanded && _activeItem is not null && item.Contains(_activeItem))
        {
            _activeItem = item;
            await InvokeAsync(StateHasChanged);
            await item.FocusAsync();
            return;
        }

        await InvokeAsync(StateHasChanged);
    }

    private IEnumerable<KeyValuePair<string, object>> GetRootAttributes() =>
        AdditionalAttributes?.Where(attribute =>
            !attribute.Key.Equals("role", StringComparison.OrdinalIgnoreCase) &&
            !attribute.Key.Equals("id", StringComparison.OrdinalIgnoreCase) &&
            !attribute.Key.Equals("class", StringComparison.OrdinalIgnoreCase) &&
            !attribute.Key.Equals("style", StringComparison.OrdinalIgnoreCase) &&
            !attribute.Key.Equals("tabindex", StringComparison.OrdinalIgnoreCase))
        ?? Enumerable.Empty<KeyValuePair<string, object>>();

    protected override async Task OnAfterRenderAsync(bool firstRender)
    {
        await base.OnAfterRenderAsync(firstRender);

        if (!RendererInfo.IsInteractive || _disposed)
            return;

        _keyboardInterop ??= new TreeKeyboardInterop(JsRuntime);

        try
        {
            await _keyboardInterop.AttachAsync(_treeElement);
            _isRtl = await _keyboardInterop.GetIsRtlAsync(_treeElement);

            if (_pendingFocusItem is not null)
            {
                var item = _pendingFocusItem;
                _pendingFocusItem = null;
                if (GetVisibleItems().Contains(item))
                    await item.FocusAsync();
            }
        }
        catch (InvalidOperationException)
        {
            // Static/prerendered renderers do not have a live JS runtime.
        }
        catch (JSDisconnectedException)
        {
            // InteractiveServer can disconnect between render and module attachment.
        }
    }

    private async Task HandleKeyDownAsync(KeyboardEventArgs args)
    {
        if (_disposed || args.CtrlKey || args.MetaKey)
            return;

        var visible = GetVisibleItems();
        if (visible.Count == 0)
            return;

        var current = _activeItem is not null && visible.Contains(_activeItem)
            ? _activeItem
            : visible[0];

        if (args.AltKey && Orderable && (args.Key == "ArrowUp" || args.Key == "ArrowDown"))
        {
            await ReorderAsync(current, args.Key == "ArrowUp" ? -1 : 1);
            return;
        }

        switch (args.Key)
        {
            case "ArrowDown":
                await MoveFocusAsync(visible, Math.Min(visible.IndexOfReference(current) + 1, visible.Count - 1));
                return;
            case "ArrowUp":
                await MoveFocusAsync(visible, Math.Max(visible.IndexOfReference(current) - 1, 0));
                return;
            case "Home":
                await MoveFocusAsync(visible, 0);
                return;
            case "End":
                await MoveFocusAsync(visible, visible.Count - 1);
                return;
            case "ArrowRight":
                await HandleHorizontalNavigationAsync(current, open: !_isRtl);
                return;
            case "ArrowLeft":
                await HandleHorizontalNavigationAsync(current, open: _isRtl);
                return;
            case "Enter":
                if (_keyboardInterop is not null)
                    await _keyboardInterop.ActivateItemAsync(current.ElementReference);
                return;
            case " ":
            case "Spacebar":
                if (CheckboxMode != TreeCheckboxMode.None && !current.DisableCheckBox)
                    await current.CheckboxCheckedHandler(current.GetCheckState() != true);
                return;
        }

        if (!args.AltKey && !args.ShiftKey && args.Key.Length == 1 && !char.IsControl(args.Key[0]))
            await HandleTypeAheadAsync(visible, current, args.Key);
    }

    private async Task HandleHorizontalNavigationAsync(TreeItem current, bool open)
    {
        if (open)
        {
            if (!current.HasSubItems)
                return;

            if (!current.IsExpanded)
            {
                var firstChild = current.Items.FirstOrDefault();
                if (firstChild is not null)
                {
                    // The child group remains display:none until the expanded render completes.
                    // Queue focus for OnAfterRenderAsync so the browser can focus a visible item.
                    _activeItem = firstChild;
                    _pendingFocusItem = firstChild;
                }

                await current.SetExpandedAsync(true);
            }
            else if (current.Items.Count > 0)
            {
                await FocusItemAsync(current.Items[0]);
            }

            return;
        }

        if (current.IsExpanded && current.HasSubItems)
        {
            await current.SetExpandedAsync(false);
            return;
        }

        if (current.ParentItem is not null)
            await FocusItemAsync(current.ParentItem);
    }

    private async Task HandleTypeAheadAsync(IReadOnlyList<TreeItem> visible, TreeItem current, string key)
    {
        var now = DateTime.UtcNow;
        _typeAhead = now - _lastTypeAhead > TimeSpan.FromSeconds(1)
            ? key
            : _typeAhead + key;
        _lastTypeAhead = now;

        var start = visible.IndexOfReference(current);
        for (var offset = 1; offset <= visible.Count; offset++)
        {
            var candidate = visible[(start + offset) % visible.Count];
            if (CultureInfo.CurrentCulture.CompareInfo.IsPrefix(
                    candidate.Title ?? string.Empty,
                    _typeAhead,
                    CompareOptions.IgnoreCase | CompareOptions.IgnoreNonSpace))
            {
                await FocusItemAsync(candidate);
                return;
            }
        }
    }

    private async Task ReorderAsync(TreeItem item, int direction)
    {
        var siblings = GetSiblingItems(item);
        var index = siblings.IndexOfReference(item);
        var targetIndex = index + direction;

        if (index < 0 || targetIndex < 0 || targetIndex >= siblings.Count)
            return;

        var source = direction < 0 ? item : siblings[targetIndex];
        var target = direction < 0 ? siblings[targetIndex] : item;
        var sourceData = source.DragData.Invoke();
        var targetData = target.DragData.Invoke();

        if (!CanReorder(sourceData) || !CanReorder(targetData))
            return;

        DndContext.SetData(sourceData);
        DndContext.SeDropTarget(targetData);
        await OnInsertAfterAsync();
        await FocusItemAsync(item);
    }

    private async Task MoveFocusAsync(IReadOnlyList<TreeItem> visible, int index)
    {
        if (visible.Count > 0)
            await FocusItemAsync(visible[Math.Clamp(index, 0, visible.Count - 1)]);
    }

    private async Task FocusItemAsync(TreeItem item)
    {
        _activeItem = item;
        await InvokeAsync(StateHasChanged);
        await item.FocusAsync();
    }

    public override IEnumerable<string> GetClasses()
    {
        yield return "bui-tree";
    }

    async ValueTask IAsyncDisposable.DisposeAsync()
    {
        if (_disposed)
            return;

        _disposed = true;
        if (_keyboardInterop is not null)
            await _keyboardInterop.DisposeAsync(_treeElement);

        await base.DisposeAsync();
    }
}

internal static class TreeItemListExtensions
{
    internal static int IndexOfReference(this IReadOnlyList<TreeItem> items, TreeItem item)
    {
        for (var index = 0; index < items.Count; index++)
        {
            if (ReferenceEquals(items[index], item))
                return index;
        }

        return -1;
    }
}
