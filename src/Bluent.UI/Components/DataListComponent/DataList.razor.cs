using Bluent.Core;
using Bluent.UI.Components.DataListComponent.Resources;
using Microsoft.AspNetCore.Components;
using Microsoft.AspNetCore.Components.Web.Virtualization;
using Microsoft.Extensions.Localization;
using Microsoft.Extensions.Logging;

namespace Bluent.UI.Components;

public partial class DataList<TItem> : IAsyncDisposable
    where TItem : class
{
    private Virtualize<TItem>? _virtualizer;
    private ICollection<TItem>? _previousItems;
    private ItemsProviderDelegate<TItem>? _previousItemsProvider;
    private TItem? _previousSelectedItem;
    private List<TItem>? _previousSelectedData;
    private Exception? _loadError;
    private int? _totalItemCount;
    private int _requestVersion;
    private int _activeLoadCount;
    private readonly Dictionary<object, int> _itemIndices = [];
    private bool _isLoading;
    private bool _disposed;

    [Parameter] public ICollection<TItem>? Items { get; set; }
    [Parameter] public ItemsProviderDelegate<TItem>? ItemsProvider { get; set; }
    [Parameter] public float ItemsSize { get; set; } = 36;
    [Parameter, EditorRequired] public RenderFragment<TItem>? ItemTemplate { get; set; }
    [Parameter] public RenderFragment<PlaceholderContext>? PlaceHolder { get; set; }
    [Parameter] public RenderFragment? EmptyContent { get; set; }
    [Parameter] public Func<TItem, object> ItemKey { get; set; } = item => item;
    [Parameter] public List<TItem> SelectedData { get; set; } = new();
    [Parameter] public TItem? SelectedItem { get; set; }
    [Parameter] public EventCallback<TItem?> SelectedItemChanged { get; set; }
    [Parameter] public EventCallback<List<TItem>> SelectedDataChanged { get; set; }

    [Inject] private IStringLocalizer<DataListResources> Localizer { get; set; } = default!;
    [Inject] private ILogger<DataList<TItem>> Logger { get; set; } = default!;

    internal override bool UsesLegacyRenderer => false;
    internal override bool UsesDataListRenderer => true;
    internal bool IsLoading => _isLoading;
    internal bool HasLoadError => _loadError is not null;
    internal int? TotalItemCount => _totalItemCount;

    protected override async Task OnParametersSetAsync()
    {
        if (Items is not null && ItemsProvider is not null)
        {
            throw new InvalidOperationException(
                $"'{nameof(Items)}' and '{nameof(ItemsProvider)}' are mutually exclusive. Supply one data source.");
        }

        if (ItemsSize <= 0 || float.IsNaN(ItemsSize) || float.IsInfinity(ItemsSize))
            throw new ArgumentOutOfRangeException(nameof(ItemsSize), "Item size must be a finite value greater than zero.");

        if (!ReferenceEquals(_previousItems, Items) ||
            !Equals(_previousItemsProvider, ItemsProvider))
        {
            _previousItems = Items;
            _previousItemsProvider = ItemsProvider;
            ResetProviderState();

            if (_virtualizer is not null)
                await _virtualizer.RefreshDataAsync();
        }

        // Preserve the original mutable SelectedData contract: an external
        // SelectedItem change replaces the collection's contents with one item.
        if (!Equals(_previousSelectedItem, SelectedItem))
        {
            _previousSelectedItem = SelectedItem;
            SelectedData.Clear();
            if (SelectedItem is not null)
                SelectedData.Add(SelectedItem);

            _previousSelectedData = SelectedData;
        }
        else if (!ReferenceEquals(_previousSelectedData, SelectedData))
        {
            _previousSelectedData = SelectedData;
            SelectedItem = SelectedData.LastOrDefault();
            _previousSelectedItem = SelectedItem;
        }

        await base.OnParametersSetAsync();
    }

    internal override async Task<ListItem?> GetVirtualizedNavigationItemAsync(ListItem? currentItem, string key)
    {
        if (!IsSelectionList || _totalItemCount is not > 0)
            return null;

        int targetIndex;
        if (key == "Home")
        {
            targetIndex = 0;
        }
        else if (key == "End")
        {
            targetIndex = _totalItemCount.Value - 1;
        }
        else if (currentItem?.Data is TItem currentData &&
                 _itemIndices.TryGetValue(ItemKey(currentData), out var currentDataIndex))
        {
            targetIndex = key switch
            {
                "ArrowDown" => currentDataIndex + 1,
                "ArrowUp" => currentDataIndex - 1,
                _ => -1
            };
        }
        else
        {
            return null;
        }

        if (targetIndex < 0 || targetIndex >= _totalItemCount.Value)
            return currentItem;

        ListItem? FindTarget() => FindRegisteredItem(candidate =>
            candidate.Data is TItem data &&
            _itemIndices.TryGetValue(ItemKey(data), out var index) &&
            index == targetIndex &&
            !candidate.IsDisabledItem);

        var target = FindTarget();
        if (target is not null)
            return target;

        if (!await ScrollToVirtualItemAsync(targetIndex, ItemsSize))
            return null;

        // JS waits until Virtualize has materialized the target DOM node.
        // ListItem registration follows that render; wait briefly for Blazor
        // component initialization before resolving the target reference.
        for (var attempt = 0; attempt < 40; attempt++)
        {
            target = FindTarget();
            if (target is not null)
                return target;

            await Task.Delay(25);
        }

        return null;
    }

    internal override async Task OnItemSelectionChangedAsync(ListItem listItem)
    {
        if (listItem.Data is TItem data)
        {
            var key = ItemKey(data);
            var next = SelectedData
                .Where(item => !Equals(ItemKey(item), key))
                .ToList();

            if (listItem.Selected)
            {
                if (SelectionMode == SelectionMode.Single)
                    next.Clear();

                next.Add(data);
            }

            if (!HasSameSelection(SelectedData, next))
            {
                // Keep mutating the existing parameter list for compatibility,
                // while callbacks receive a stable detached snapshot.
                SelectedData.Clear();
                SelectedData.AddRange(next);
                SelectedItem = SelectedData.LastOrDefault();

                _previousSelectedData = SelectedData;
                _previousSelectedItem = SelectedItem;

                var snapshot = SelectedData.ToList();
                var selectedItem = SelectedItem;
                await SelectedDataChanged.InvokeAsync(snapshot);
                await SelectedItemChanged.InvokeAsync(selectedItem);
            }
        }

        // Retain ItemsList.SelectedItemsChanged and its detached item snapshot.
        await base.OnItemSelectionChangedAsync(listItem);
        await InvokeAsync(StateHasChanged);
    }

    internal override bool IsSelected(ListItem listItem) =>
        listItem.Data is TItem data ? IsSelected(data) : base.IsSelected(listItem);

    internal bool IsSelected(TItem item)
    {
        if (SelectionMode == SelectionMode.None)
            return false;

        var key = ItemKey(item);
        return (SelectedItem is not null && Equals(ItemKey(SelectedItem), key)) ||
               SelectedData.Any(selected => Equals(ItemKey(selected), key));
    }

    private bool HasSameSelection(IReadOnlyList<TItem> current, IReadOnlyList<TItem> next)
    {
        if (current.Count != next.Count)
            return false;

        for (var index = 0; index < current.Count; index++)
        {
            if (!Equals(ItemKey(current[index]), ItemKey(next[index])))
                return false;
        }

        return true;
    }

    private async ValueTask<ItemsProviderResult<TItem>> LoadItemsAsync(ItemsProviderRequest request)
    {
        var version = Volatile.Read(ref _requestVersion);
        Interlocked.Increment(ref _activeLoadCount);

        if (!_disposed && version == Volatile.Read(ref _requestVersion))
        {
            _isLoading = true;
            await InvokeAsync(StateHasChanged);
        }

        try
        {
            var result = ItemsProvider is not null
                ? await ItemsProvider(request)
                : CreateItemsResult(request);

            if (version == Volatile.Read(ref _requestVersion) && !_disposed)
            {
                RememberItemIndices(result.Items.ToArray(), request.StartIndex);
                _loadError = null;
                _totalItemCount = result.TotalItemCount;
            }

            return result;
        }
        catch (OperationCanceledException)
        {
            throw;
        }
        catch (Exception exception)
        {
            if (version == Volatile.Read(ref _requestVersion) && !_disposed)
            {
                _loadError = exception;
                _totalItemCount = 0;
                Logger.LogError(exception, "DataList {DataListId} failed to load records.", Id);
            }

            return new ItemsProviderResult<TItem>(Array.Empty<TItem>(), 0);
        }
        finally
        {
            var activeLoads = Math.Max(0, Interlocked.Decrement(ref _activeLoadCount));
            if (version == Volatile.Read(ref _requestVersion) && !_disposed)
            {
                _isLoading = activeLoads > 0;
                await InvokeAsync(StateHasChanged);
            }
        }
    }

    private void RememberItemIndices(IReadOnlyList<TItem> items, int startIndex)
    {
        for (var index = 0; index < items.Count; index++)
        {
            var key = ItemKey(items[index]);
            if (key is null)
                throw new InvalidOperationException("DataList.ItemKey must return a non-null, stable key.");

            _itemIndices[key] = startIndex + index;
        }
    }

    private Dictionary<string, object> GetItemAttributes(TItem item)
    {
        var key = ItemKey(item);
        if (key is not null && _itemIndices.TryGetValue(key, out var index))
        {
            return new Dictionary<string, object>
            {
                ["data-bui-data-list-index"] = index
            };
        }

        return EmptyItemAttributes;
    }

    private static readonly Dictionary<string, object> EmptyItemAttributes =
        new Dictionary<string, object>();

    private ItemsProviderResult<TItem> CreateItemsResult(ItemsProviderRequest request)
    {
        var source = Items;
        if (source is null)
            return new ItemsProviderResult<TItem>(Array.Empty<TItem>(), 0);

        var total = source.Count;
        var page = source.Skip(request.StartIndex).Take(request.Count).ToArray();
        return new ItemsProviderResult<TItem>(page, total);
    }

    private void ResetProviderState()
    {
        _itemIndices.Clear();
        Interlocked.Increment(ref _requestVersion);
        _isLoading = false;
        _loadError = null;
        _totalItemCount = ItemsProvider is null ? Items?.Count ?? 0 : null;
    }

    public async Task RefreshDataAsync()
    {
        ResetProviderState();
        if (!_disposed)
            await InvokeAsync(StateHasChanged);
        await Task.Yield();

        if (_virtualizer is not null)
            await _virtualizer.RefreshDataAsync();
    }

    ValueTask IAsyncDisposable.DisposeAsync()
    {
        _disposed = true;
        Interlocked.Increment(ref _requestVersion);
        return base.DisposeItemsListAsync();
    }
}