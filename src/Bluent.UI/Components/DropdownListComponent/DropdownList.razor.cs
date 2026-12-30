using Microsoft.AspNetCore.Components;
using Microsoft.AspNetCore.Components.Web;
using Microsoft.AspNetCore.Components.Web.Virtualization;
using Microsoft.Extensions.Localization;
using Microsoft.JSInterop;

namespace Bluent.UI.Components;

public partial class DropdownList<TItem, TValue>
    where TItem : class
{
    private TValue? _value;
    private DropdownSelect<TValue>? _dropdown;
    private Virtualize<TItem>? _virtualizer;
    private TextField? _filterField;
    private ElementReference _listViewport;
    private string? _filter;
    private readonly List<TItem> _selectedItems = new();
    private readonly Dictionary<int, TItem> _itemsByIndex = new();
    private readonly Dictionary<TItem, int> _itemIndices = new(ReferenceEqualityComparer.Instance);
    private TValue[]? _lastValues;
    private Func<TValue, TItem>? _lastValuesItemProvider;
    private int _totalItemCount;
    private int _activeIndex = -1;
    private TItem? _activeItem;
    private Task<IJSObjectReference>? _moduleTask;
    private IJSObjectReference? _module;
    private bool _disposed;
    private bool _listKeyboardAttached;
    private bool _triggerKeyboardAttached;
    private CancellationTokenSource? _activeItemRequest;
    private long _activeItemRequestVersion;

    [Parameter] public Placement DropdownPlacement { get; set; } = Placement.BottomStart;
    [Parameter] public int MaxHeight { get; set; } = 180;
    [Parameter] public bool HideFilter { get; set; }
    [Parameter] public bool HideClear { get; set; }
    [Parameter] public string? FilterPlaceholder { get; set; }
    [Parameter] public TValue? Value { get; set; }
    [Parameter] public EventCallback<TValue?> ValueChanged { get; set; }
    [Parameter] public EventCallback<TItem?> SelectedItemChanged { get; set; }
    [Parameter] public EventCallback<IEnumerable<TItem>> SelectedItemsChanged { get; set; }
    [Parameter] public IEnumerable<TValue> Values { get; set; } = [];
    [Parameter] public EventCallback<IEnumerable<TValue>> ValuesChanged { get; set; }
    [Parameter] public string EmptyDisplayText { get; set; } = default!;
    [Parameter] public float ItemSize { get; set; } = 50;
    [Parameter, EditorRequired] public Func<TItem, TValue?> ItemValue { get; set; } = _ => default;
    [Parameter, EditorRequired] public Func<TItem?, string> ItemText { get; set; } = default!;
    [Parameter] public RenderFragment<TItem>? ItemContent { get; set; }
    [Parameter, EditorRequired] public FilteredItemsProviderDelegate<TItem> ItemsProvider { get; set; } = default!;
    [Parameter, EditorRequired] public Func<TValue, TItem>? ItemProvider { get; set; }
    [Parameter] public RenderFragment<PlaceholderContext>? Placeholder { get; set; }
    [Parameter] public RenderFragment? EmptyContent { get; set; }
    [Inject] private IStringLocalizer<DropdownListComponent.Resources.DropdownList> Localizer { get; set; } = default!;
    [Inject] private IJSRuntime JsRuntime { get; set; } = default!;
    [CascadingParameter] private DropdownSelect<TValue>? ParentDropdown { get; set; }

    private RenderFragment<TItem> ItemContentTemplate => ItemContent ?? GetDefaultItemTemplate();
    private string ListboxId => $"{Id}_listbox";
    private string? ActiveOptionId => _activeIndex >= 0 && _activeItem is not null
        ? $"{ListboxId}_option_{_activeIndex}"
        : null;
    private string OptionsAccessibleLabel => Localizer["Options"].Value;
    private string FilterAccessibleLabel => Localizer["FilterOptions"].Value;
    private string ClearFilterAccessibleLabel => Localizer["ClearFilter"].Value;

    private RenderFragment<TItem> GetDefaultItemTemplate()
    {
        return item => builder =>
        {
            builder.OpenElement(0, "div");
            builder.AddContent(1, ItemText(item));
            builder.CloseElement();
        };
    }

    private IEnumerable<DropdownOption<TValue>> SelectedOptions
    {
        get
        {
            var defaultValue = default(TValue);
            if (!_selectedItems.Any() && Value is not null && !Value.Equals(defaultValue))
                return [new DropdownOption<TValue>(ItemText(null), Value)];
            return _selectedItems.Select(item => new DropdownOption<TValue>(ItemText(item), ItemValue(item)));
        }
    }

    private bool IsMultiSelect => ValuesChanged.HasDelegate;



    protected override void OnParametersSet()
    {
        if (string.IsNullOrEmpty(EmptyDisplayText))
            EmptyDisplayText = Localizer["Select..."].Value;
        if (string.IsNullOrEmpty(FilterPlaceholder))
            FilterPlaceholder = Localizer["Search"].Value;
        SynchronizeMultiSelectValues();
        base.OnParametersSet();
    }

    private void SynchronizeMultiSelectValues()
    {
        if (!IsMultiSelect)
        {
            _lastValues = null;
            _lastValuesItemProvider = null;
            return;
        }

        var currentValues = Values?.ToArray() ?? Array.Empty<TValue>();
        if (_lastValues is not null && _lastValues.SequenceEqual(currentValues) && Equals(_lastValuesItemProvider, ItemProvider))
            return;

        _lastValues = currentValues;
        _lastValuesItemProvider = ItemProvider;
        _selectedItems.Clear();
        if (currentValues.Length == 0 || ItemProvider is null)
            return;

        foreach (var value in currentValues.Distinct())
        {
            var item = ItemProvider(value);
            if (item is not null && EqualityComparer<TValue?>.Default.Equals(ItemValue(item), value))
                _selectedItems.Add(item);
        }
    }

    protected override async Task OnParametersSetAsync()
    {
        // Value/ValueChanged belongs to scalar selection. In multi-select mode,
        // Values/ValuesChanged is the only selection source; the scalar default
        // must never overwrite the Values snapshot hydrated above.
        if (!IsMultiSelect && !Equals(_value, Value))
        {
            _value = Value;
            await OnValueChanged();
        }
        await base.OnParametersSetAsync();
    }

    private async Task OnValueChanged()
    {
        if (IsMultiSelect)
            return;

        // Value may be controlled one-way. Its display snapshot must follow the
        // parent parameter even when no ValueChanged callback was supplied.
        if (Value is null)
        {
            await ClearSelection();
            return;
        }

        var item = ItemProvider?.Invoke(Value);
        if (item is not null && EqualityComparer<TValue?>.Default.Equals(ItemValue(item), Value))
        {
            await AddToSelections(item);
            return;
        }

        // The parent owns Value. If its new value cannot be resolved, do not keep
        // displaying the previous item as though it still represented that value.
        _selectedItems.Clear();
        await SelectedItemChanged.InvokeAsync(default);
        await SelectedItemsChanged.InvokeAsync(Array.Empty<TItem>());
    }

    private async ValueTask<ItemsProviderResult<TItem>> ListItemsProvider(ItemsProviderRequest request)
    {
        var result = await ItemsProvider(new FilteredItemsProviderRequest(
            request.StartIndex, request.Count, _filter, request.CancellationToken));
        _totalItemCount = result.TotalItemCount;
        var index = request.StartIndex;
        foreach (var item in result.Items)
        {
            _itemsByIndex[index] = item;
            _itemIndices[item] = index;
            index++;
        }
        return result;
    }

    private Dictionary<string, object> GetDropdownSelectAttributes()
    {
        var attributes = AdditionalAttributes is null
            ? new Dictionary<string, object>(StringComparer.OrdinalIgnoreCase)
            : new Dictionary<string, object>(AdditionalAttributes, StringComparer.OrdinalIgnoreCase);
        attributes["aria-haspopup"] = "listbox";
        attributes["aria-controls"] = ListboxId;
        if (!HasAccessibleName(attributes))
            attributes["aria-label"] = Localizer["Select..."].Value;
        return attributes;
    }

    private static bool HasAccessibleName(IReadOnlyDictionary<string, object> attributes)
    {
        return HasValue("aria-label") || HasValue("aria-labelledby");
        bool HasValue(string key) => attributes.TryGetValue(key, out var value) &&
            !string.IsNullOrWhiteSpace(Convert.ToString(value, System.Globalization.CultureInfo.InvariantCulture));
    }

    private Dictionary<string, object> GetOptionAttributes(TItem item)
    {
        var attributes = new Dictionary<string, object>(StringComparer.OrdinalIgnoreCase)
        {
            ["role"] = "option",
            ["aria-selected"] = IsSelected(item) ? "true" : "false",
            ["data-bui-dropdown-option"] = "true",
            ["data-bui-dropdown-active"] = _activeIndex >= 0 && _itemIndices.TryGetValue(item, out var itemIndex) && itemIndex == _activeIndex ? "true" : "false"
        };
        if (_itemIndices.TryGetValue(item, out var index))
        {
            attributes["id"] = $"{ListboxId}_option_{index}";
            attributes["aria-posinset"] = (index + 1).ToString(System.Globalization.CultureInfo.InvariantCulture);
            attributes["aria-setsize"] = _totalItemCount.ToString(System.Globalization.CultureInfo.InvariantCulture);
        }
        return attributes;
    }

    private bool IsSelected(TItem item) =>
        _selectedItems.Any(selected => ItemValue(selected)?.Equals(ItemValue(item)) ?? false);

    private async Task OnItemSelectionChanged(TItem item, bool selected)
    {
        if (_itemIndices.TryGetValue(item, out var index))
        {
            _activeIndex = index;
            _activeItem = item;
        }
        if (selected && !IsSelected(item))
            await AddToSelections(item);
        else if (!selected && IsSelected(item))
            await RemoveFromSelections([item]);
        if (!IsMultiSelect && _dropdown is not null)
            await _dropdown.CloseAsync(restoreFocus: true);
    }

    private async Task AddToSelections(TItem item)
    {
        if (!IsMultiSelect)
            _selectedItems.Clear();
        if (!IsSelected(item))
        {
            _selectedItems.Add(item);
            await InvokeChangeEvents();
        }
    }

    private async Task RemoveFromSelections(IEnumerable<TItem> items)
    {
        foreach (var item in items)
            _selectedItems.Remove(item);
        await InvokeChangeEvents();
    }

    private async Task ClearSelection()
    {
        _selectedItems.Clear();
        await InvokeChangeEvents();
    }

    private async Task InvokeChangeEvents()
    {
        if (ValueChanged.HasDelegate)
        {
            var lastItem = _selectedItems.LastOrDefault();
            if (lastItem is not null)
            {
                var lastItemValue = ItemValue(lastItem);
                _value = Value = lastItemValue;
                await ValueChanged.InvokeAsync(lastItemValue);
            }
            else
            {
                _value = Value = default;
                await ValueChanged.InvokeAsync(default(TValue));
            }
        }

        if (ValuesChanged.HasDelegate)
        {
            var values = _selectedItems.Select(x => ItemValue(x)).Where(value => value is not null).ToArray();
            await ValuesChanged.InvokeAsync(values!);
        }
        await SelectedItemChanged.InvokeAsync(_selectedItems.LastOrDefault());
        await SelectedItemsChanged.InvokeAsync(_selectedItems.ToArray());
    }

    private async Task OnFilterChanged(string? filter)
    {
        CancelActiveItemRequest();
        _filter = filter;
        _activeIndex = -1;
        _activeItem = null;
        _itemsByIndex.Clear();
        _itemIndices.Clear();
        _totalItemCount = 0;
        await ReloadAsync();
    }

    private async Task ReloadAsync()
    {
        if (_virtualizer is not null)
        {
            await _virtualizer.RefreshDataAsync();
            Refresh();
        }
    }

    private void Refresh() => _dropdown?.Refresh();
    private async Task OnClearFilter() => await OnFilterChanged(null);

    private async Task OnClearSelection(TValue? value)
    {
        var items = _selectedItems.Where(x => ItemValue(x)?.Equals(value) == true).ToList();
        await RemoveFromSelections(items);
        Refresh();
    }

    private async Task HandleFilterKeyDown(KeyboardEventArgs args)
    {
        if (_totalItemCount <= 0)
            return;
        if (args.Key == "ArrowDown")
        {
            await SetActiveIndexAsync(_activeIndex < 0 ? FirstSelectedIndex() ?? 0 : _activeIndex + 1);
            await FocusListboxAsync();
        }
        else if (args.Key == "ArrowUp")
        {
            await SetActiveIndexAsync(_activeIndex < 0 ? FirstSelectedIndex() ?? _totalItemCount - 1 : _activeIndex - 1);
            await FocusListboxAsync();
        }
    }

    private async Task HandleListFocus(FocusEventArgs _)
    {
        if (_activeIndex < 0 && _totalItemCount > 0)
            await SetActiveIndexAsync(FirstSelectedIndex() ?? 0);
    }

    private async Task HandleListKeyDown(KeyboardEventArgs args)
    {
        if (_totalItemCount <= 0)
            return;
        var pageSize = Math.Max(1, (int)Math.Floor(MaxHeight / Math.Max(1, ItemSize)));
        switch (args.Key)
        {
            case "ArrowDown":
                await SetActiveIndexAsync(_activeIndex < 0 ? FirstSelectedIndex() ?? 0 : _activeIndex + 1);
                break;
            case "ArrowUp":
                await SetActiveIndexAsync(_activeIndex < 0 ? FirstSelectedIndex() ?? _totalItemCount - 1 : _activeIndex - 1);
                break;
            case "Home":
                await SetActiveIndexAsync(0);
                break;
            case "End":
                await SetActiveIndexAsync(_totalItemCount - 1);
                break;
            case "PageDown":
                await SetActiveIndexAsync(_activeIndex < 0 ? 0 : _activeIndex + pageSize);
                break;
            case "PageUp":
                await SetActiveIndexAsync(_activeIndex < 0 ? _totalItemCount - 1 : _activeIndex - pageSize);
                break;
            case "Enter":
            case " ":
                if (_activeItem is not null)
                    await OnItemSelectionChanged(_activeItem, !IsSelected(_activeItem));
                break;
        }
    }

    private int? FirstSelectedIndex()
    {
        foreach (var pair in _itemsByIndex.OrderBy(pair => pair.Key))
        {
            if (IsSelected(pair.Value))
                return pair.Key;
        }
        return null;
    }

    private void CancelActiveItemRequest()
    {
        _activeItemRequestVersion++;
        var request = _activeItemRequest;
        _activeItemRequest = null;
        request?.Cancel();
    }

    private bool IsCurrentActiveItemRequest(CancellationTokenSource request, long version)
        => !_disposed &&
           !request.IsCancellationRequested &&
           version == _activeItemRequestVersion &&
           ReferenceEquals(_activeItemRequest, request);

    private async Task SetActiveIndexAsync(int index)
    {
        if (_totalItemCount <= 0 || _virtualizer is null || _disposed)
            return;

        CancelActiveItemRequest();
        var requestVersion = _activeItemRequestVersion;
        using var requestCancellation = new CancellationTokenSource();
        _activeItemRequest = requestCancellation;

        try
        {
            index = Math.Clamp(index, 0, _totalItemCount - 1);
            _activeIndex = index;

            if (!_itemsByIndex.TryGetValue(index, out var item))
            {
                var result = await ItemsProvider(new FilteredItemsProviderRequest(
                    index, 1, _filter, requestCancellation.Token));
                if (!IsCurrentActiveItemRequest(requestCancellation, requestVersion))
                    return;

                item = result.Items.FirstOrDefault();
                if (item is not null)
                {
                    _itemsByIndex[index] = item;
                    _itemIndices[item] = index;
                }
            }

            if (!IsCurrentActiveItemRequest(requestCancellation, requestVersion))
                return;

            _activeItem = item;
            if (item is null)
            {
                await InvokeAsync(StateHasChanged);
                return;
            }

            var module = await GetModuleAsync();
            if (!IsCurrentActiveItemRequest(requestCancellation, requestVersion))
                return;

            if (module is not null)
                await module.InvokeVoidAsync("scrollVirtualizedItem", requestCancellation.Token, _listViewport, index, ItemSize);

            if (IsCurrentActiveItemRequest(requestCancellation, requestVersion))
                await InvokeAsync(StateHasChanged);
        }
        catch (OperationCanceledException) when (requestCancellation.IsCancellationRequested)
        {
            // A newer keyboard movement, filter change or disposal superseded this request.
        }
        finally
        {
            if (ReferenceEquals(_activeItemRequest, requestCancellation))
                _activeItemRequest = null;
        }
    }

    private Task FocusListboxAsync() => _listViewport.FocusAsync(preventScroll: true).AsTask();

    private async Task FocusPopupAsync()
    {
        if (!HideFilter && _filterField?.Element is { } filterElement)
            await filterElement.FocusAsync(preventScroll: true);
        else
            await _listViewport.FocusAsync(preventScroll: true);
    }

    protected override async Task OnAfterRenderAsync(bool firstRender)
    {
        _dropdown?.RegisterSurfaceFocus(FocusPopupAsync);

        if (!_disposed)
        {
            var module = await GetModuleAsync();
            if (module is not null)
            {
                if (!_triggerKeyboardAttached && _dropdown is not null)
                {
                    _triggerKeyboardAttached = await module.InvokeAsync<bool>(
                        "attachDropdownListTriggerKeyboard", $"{_dropdown.TriggerButtonId}");
                }

                if (!_listKeyboardAttached)
                {
                    _listKeyboardAttached = await module.InvokeAsync<bool>(
                        "attachDropdownListKeyboard", _listViewport);
                }
            }
        }

        await base.OnAfterRenderAsync(firstRender);
    }
    private async Task<IJSObjectReference?> GetModuleAsync()
    {
        if (_disposed)
            return null;
        _moduleTask ??= JsRuntime.InvokeAsync<IJSObjectReference>("import", "./_content/Bluent.UI/bluent.ui.js").AsTask();
        var module = await _moduleTask;
        if (_disposed)
        {
            await module.DisposeAsync();
            return null;
        }
        return _module ??= module;
    }

    public override async ValueTask DisposeAsync()
    {
        _disposed = true;
        CancelActiveItemRequest();
        _dropdown?.UnregisterSurfaceFocus(FocusPopupAsync);
        try
        {
            if (_module is not null)
            {
                if (_listKeyboardAttached)
                    await _module.InvokeVoidAsync("detachDropdownListKeyboard", _listViewport);
                if (_triggerKeyboardAttached && _dropdown is not null)
                    await _module.InvokeVoidAsync("detachDropdownListTriggerKeyboard", $"{_dropdown.TriggerButtonId}");
                await _module.DisposeAsync();
            }
        }
        catch (JSDisconnectedException)
        {
            // InteractiveServer can disconnect before the popup content is disposed.
        }
        finally
        {
            _module = null;
            _moduleTask = null;
        }
        await base.DisposeAsync();
    }
}
