using Bluent.Core;
using Bluent.UI.Interops;
using Humanizer;
using Microsoft.AspNetCore.Components;
using Microsoft.AspNetCore.Components.Web;
using Microsoft.JSInterop;

namespace Bluent.UI.Components;

public partial class ItemsList : IAsyncDisposable
{
    private readonly List<ListItem> _items = [];
    private ListItem? _activeItem;
    private bool _hasNavigationItems;
    private ElementReference _listElement;

    internal ElementReference ListElement
    {
        get => _listElement;
        set => _listElement = value;
    }
    private ListKeyboardInterop? _keyboardInterop;

    [Inject] private IJSRuntime JsRuntime { get; set; } = default!;

    [Parameter] public RenderFragment? ChildContent { get; set; }
    [Parameter] public SelectionMode SelectionMode { get; set; } = SelectionMode.Single;
    [Parameter] public EventCallback<IEnumerable<ListItem>> SelectedItemsChanged { get; set; }

    internal virtual bool UsesLegacyRenderer =>
        GetType() != typeof(ItemsList) ||
        (AdditionalAttributes?.TryGetValue("role", out var role) == true &&
         string.Equals(Convert.ToString(role), "presentation", StringComparison.OrdinalIgnoreCase));

    internal virtual bool UsesDataListRenderer => false;

    internal bool IsSelectionList =>
        !UsesLegacyRenderer &&
        !_hasNavigationItems &&
        SelectionMode is SelectionMode.Single or SelectionMode.Multiple;

    internal bool IsNavigationList => !UsesLegacyRenderer && _hasNavigationItems;

    public override IEnumerable<string> GetClasses()
    {
        yield return "bui-list";
        yield return _hasNavigationItems ? "navigation" : SelectionMode.ToString().Kebaberize();
    }

    protected override async Task OnAfterRenderAsync(bool firstRender)
    {
        await base.OnAfterRenderAsync(firstRender);

        if (!RendererInfo.IsInteractive)
            return;

        if (IsSelectionList && _keyboardInterop is null)
        {
            _keyboardInterop = new ListKeyboardInterop(JsRuntime);
            await _keyboardInterop.AttachAsync(_listElement);
        }
        else if (!IsSelectionList && _keyboardInterop is not null)
        {
            await _keyboardInterop.DisposeAsync();
            _keyboardInterop = null;
        }
    }

    ValueTask IAsyncDisposable.DisposeAsync() => DisposeItemsListAsync();

    internal async ValueTask DisposeItemsListAsync()
    {
        try
        {
            if (_keyboardInterop is not null)
                await _keyboardInterop.DisposeAsync();
        }
        finally
        {
            _keyboardInterop = null;
            await base.DisposeAsync();
        }
    }

    internal void Add(ListItem listItem)
    {
        if (!_items.Contains(listItem))
            _items.Add(listItem);

        if (listItem.IsLink && !UsesLegacyRenderer && !_hasNavigationItems)
        {
            _hasNavigationItems = true;
            _ = InvokeAsync(StateHasChanged);
        }

        if (listItem.Selected && IsSelectionList)
        {
            if (SelectionMode == SelectionMode.Single)
            {
                foreach (var selectedItem in _items.Where(item => item != listItem && item.Selected).ToArray())
                    selectedItem.SetSelection(false);
            }

            _activeItem = listItem;
        }
        else if (_activeItem is null && !listItem.IsDisabledItem)
        {
            _activeItem = listItem;
        }
    }

    internal void Remove(ListItem listItem)
    {
        _items.Remove(listItem);

        if (_activeItem == listItem)
        {
            _activeItem = GetInitialActiveItem();
            _ = InvokeAsync(StateHasChanged);
        }

        if (_hasNavigationItems && !_items.Any(item => item.IsLink))
        {
            _hasNavigationItems = false;
            _ = InvokeAsync(StateHasChanged);
        }
    }

    internal bool ShouldRenderIcon() => _items.Any(item => item.Icon.HasValue);

    // DataList<TItem> uses this virtual contract to resolve provider-backed selection.
    internal virtual bool IsSelected(ListItem listItem) => listItem.Selected;

    // Retained for DataList and the DropdownList's role=presentation composition.
    internal virtual void OnItemSelectionChanged(ListItem listItem)
    {
        if (listItem.Selected && SelectionMode == SelectionMode.Single)
        {
            foreach (var item in _items.Where(item => item.Selected && item != listItem))
                item.SetSelection(false);
        }

        _ = SelectedItemsChanged.InvokeAsync(_items.Where(item => item.Selected).ToArray());
    }

    internal virtual async Task OnItemSelectionChangedAsync(ListItem listItem)
    {
        if (listItem.Selected && SelectionMode == SelectionMode.Single)
        {
            foreach (var item in _items.Where(item => item.Selected && item != listItem).ToArray())
                await item.SetSelectionAsync(false);
        }

        // A detached snapshot keeps callback contents stable if the consumer mutates the list.
        var selectedItems = _items.Where(item => item.Selected).ToArray();
        await SelectedItemsChanged.InvokeAsync(selectedItems);
    }

    internal virtual Task<ListItem?> GetVirtualizedNavigationItemAsync(ListItem? currentItem, string key) =>
        Task.FromResult<ListItem?>(null);

    internal ListItem? FindRegisteredItem(Func<ListItem, bool> predicate) =>
        _items.FirstOrDefault(predicate);

    internal ValueTask<bool> ScrollToVirtualItemAsync(int index, float itemSize) =>
        _keyboardInterop is null
            ? ValueTask.FromResult(false)
            : _keyboardInterop.ScrollToVirtualItemAsync(_listElement, index, itemSize);
    internal int GetTabIndex(ListItem item)
    {
        if (!IsSelectionList || item.IsDisabledItem)
            return -1;

        return ReferenceEquals(GetActiveItem(), item) ? 0 : -1;
    }

    internal Task SetActiveItemAsync(ListItem item)
    {
        if (!IsSelectionList || item.IsDisabledItem || ReferenceEquals(_activeItem, item))
            return Task.CompletedTask;

        _activeItem = item;
        return InvokeAsync(StateHasChanged);
    }

    private ListItem? GetInitialActiveItem() =>
        _items.FirstOrDefault(item => item.Selected && !item.IsDisabledItem) ??
        _items.FirstOrDefault(item => !item.IsDisabledItem);

    private ListItem? GetActiveItem()
    {
        if (_activeItem is not null &&
            _items.Contains(_activeItem) &&
            !_activeItem.IsDisabledItem)
        {
            return _activeItem;
        }

        _activeItem = GetInitialActiveItem();
        return _activeItem;
    }

    internal async Task HandleKeyDownAsync(KeyboardEventArgs args)
    {
        if (!IsSelectionList || _items.Count == 0)
            return;

        var enabledItems = _items.Where(item => !item.IsDisabledItem).ToArray();
        if (enabledItems.Length == 0)
            return;

        var activeItem = GetActiveItem();
        var currentIndex = Array.IndexOf(enabledItems, activeItem);
        if (currentIndex < 0)
            currentIndex = 0;

        if (args.Key is " " or "Space" or "Spacebar")
        {
            var itemToToggle = activeItem ?? enabledItems[0];
            if (SelectionMode == SelectionMode.Single)
            {
                if (!itemToToggle.Selected)
                {
                    await itemToToggle.SetSelectionAsync(true);
                    await OnItemSelectionChangedAsync(itemToToggle);
                }
            }
            else
            {
                await itemToToggle.SetSelectionAsync(!itemToToggle.Selected);
                await OnItemSelectionChangedAsync(itemToToggle);
            }

            return;
        }

        var nextItem = await GetVirtualizedNavigationItemAsync(activeItem, args.Key);
        nextItem ??= args.Key switch
        {
            "ArrowDown" => enabledItems[(currentIndex + 1) % enabledItems.Length],
            "ArrowUp" => enabledItems[(currentIndex - 1 + enabledItems.Length) % enabledItems.Length],
            "Home" => enabledItems[0],
            "End" => enabledItems[^1],
            _ => null
        };

        if (nextItem is null)
            return;

        await SetActiveItemAsync(nextItem);

        // Single-select lists use selection-follows-focus.
        if (SelectionMode == SelectionMode.Single && !nextItem.Selected)
        {
            await nextItem.SetSelectionAsync(true);
            await OnItemSelectionChangedAsync(nextItem);
        }

        await nextItem.FocusAsync();
    }
}
