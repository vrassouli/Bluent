using Bluent.UI.Components.TabListComponent;
using Bluent.UI.Interops;
using Humanizer;
using Microsoft.AspNetCore.Components;
using Microsoft.JSInterop;

namespace Bluent.UI.Components;

public partial class TabList : IAsyncDisposable
{
    //private bool _shouldCheckOverflow;
    private readonly List<TabListTabItem> _tabItems = new();
    private readonly List<Tab> _tabs = new();
    private bool _selectedIndexWasSpecified;
    private TabListKeyboardInterop? _keyboardInterop;
    private bool _keyboardInitialized;

    [Inject] private IJSRuntime JsRuntime { get; set; } = default!;

    [Parameter] public TabListAppearance Appearance { get; set; } = TabListAppearance.Transparent;
    [Parameter] public TabListSize Size { get; set; } = TabListSize.Medium;
    [Parameter] public int SelectedIndex { get; set; } = -1;
    [Parameter] public EventCallback<int> SelectedIndexChanged { get; set; }
    [Parameter] public EventCallback<int> OnTabAdded { get; set; }
    [Parameter] public RenderFragment? EmptyContent { get; set; }

    private TabListTabItem? SelectedTab
    {
        get
        {
            if (SelectedIndex > -1 && SelectedIndex < _tabItems.Count)
                return _tabItems[SelectedIndex];

            // if (_tabItems.Count > 0)
            //     SelectTab(_tabItems.Count - 1);

            return null;
            //return _tabItems.LastOrDefault();
        }
    }

    private protected override bool WrapItemsInContainer => true;

    private protected override string OverflowButtonAccessibleName => "More tabs";

    internal bool IsPanelMode => _tabItems.Count > 0 && _tabItems.All(tab => !tab.IsLink);

    private protected override IReadOnlyDictionary<string, object>? GetItemsContainerAttributes()
    {
        if (!IsPanelMode)
            return null;

        var attributes = new Dictionary<string, object>(StringComparer.OrdinalIgnoreCase)
        {
            ["role"] = "tablist"
        };

        if (Orientation == Orientation.Vertical)
            attributes["aria-orientation"] = "vertical";

        if (AdditionalAttributes?.TryGetValue("aria-labelledby", out var labelledBy) == true &&
            !string.IsNullOrWhiteSpace(labelledBy?.ToString()))
        {
            attributes["aria-labelledby"] = labelledBy!;
        }
        else if (AdditionalAttributes?.TryGetValue("aria-label", out var label) == true &&
                 !string.IsNullOrWhiteSpace(label?.ToString()))
        {
            attributes["aria-label"] = label!;
        }

        return attributes;
    }

    private IReadOnlyDictionary<string, object>? GetRootAttributes()
    {
        if (!IsPanelMode || AdditionalAttributes is null)
            return AdditionalAttributes;

        var attributes = new Dictionary<string, object>(AdditionalAttributes, StringComparer.OrdinalIgnoreCase);
        attributes.Remove("role");
        attributes.Remove("aria-label");
        attributes.Remove("aria-labelledby");
        attributes.Remove("aria-orientation");
        return attributes;
    }

    internal string GetTabPanelId(TabListTabItem tabItem) => $"{tabItem.Id}_panel";

    internal int GetTabIndex(TabListTabItem tabItem)
    {
        if (!IsPanelMode)
            return -1;

        var enabledTabs = _tabItems.Where(tab => !tab.IsDisabledTab).ToArray();
        if (enabledTabs.Length == 0)
            return -1;

        var selected = SelectedTab;
        if (selected is null || selected.IsDisabledTab)
            selected = enabledTabs[0];

        return ReferenceEquals(tabItem, selected) ? 0 : -1;
    }

    public override IEnumerable<string> GetClasses()
    {
        yield return "bui-tab-list";
        yield return Orientation.ToString().Kebaberize();

        if (Appearance != TabListAppearance.Transparent)
            yield return Appearance.ToString().Kebaberize();

        if (Size != TabListSize.Medium)
            yield return Size.ToString().Kebaberize();
    }

    public override async Task SetParametersAsync(ParameterView parameters)
    {
        if (!_selectedIndexWasSpecified && parameters.TryGetValue<int>(nameof(SelectedIndex), out _))
            _selectedIndexWasSpecified = true;

        await base.SetParametersAsync(parameters);
    }

    protected override async Task OnAfterRenderAsync(bool firstRender)
    {
        await base.OnAfterRenderAsync(firstRender);

        if (!RendererInfo.IsInteractive || !IsPanelMode)
            return;

        if (!_keyboardInitialized)
        {
            _keyboardInterop = new TabListKeyboardInterop(JsRuntime);
            await _keyboardInterop.AttachAsync(GetOverflowId());
            _keyboardInitialized = true;
        }
        else if (_keyboardInterop is not null)
        {
            await _keyboardInterop.SyncAsync();
        }
    }

    async ValueTask IAsyncDisposable.DisposeAsync()
    {
        try
        {
            if (_keyboardInterop is not null)
                await _keyboardInterop.DisposeAsync();
        }
        finally
        {
            _keyboardInterop = null;
            _keyboardInitialized = false;
            await base.DisposeAsync();
        }
    }

    internal void Add(TabListTabItem tabItem)
    {
        if (!_tabItems.Contains(tabItem))
        {
            _tabItems.Add(tabItem);
            CheckOverflow();
        }
    }

    internal void RequestOverflowCheck() => CheckOverflow();

    /// <summary>
    /// Reorders the registered tab and overflow-item instances by their stable Data identity.
    /// The order list is supplied by a composing component; this keeps shared TabList free of
    /// knowledge about MDI or any particular identity type.
    /// </summary>
    internal void ReorderItemsByData(IReadOnlyList<object> orderedData)
    {
        if (orderedData.Count < 2)
            return;

        var order = new Dictionary<object, int>();
        for (var index = 0; index < orderedData.Count; index++)
            order.TryAdd(orderedData[index], index);

        var tabsChanged = ReorderByData(_tabs, tab => tab.Data, order);
        var itemsChanged = ReorderByData(_tabItems, item => item.Data, order);

        if (tabsChanged || itemsChanged)
            CheckOverflow();
    }

    private static bool ReorderByData<T>(
        List<T> items,
        Func<T, object?> getData,
        IReadOnlyDictionary<object, int> order)
    {
        if (items.Count < 2)
            return false;

        var reordered = items
            .Select((item, index) =>
            {
                var data = getData(item);
                var rank = data is not null && order.TryGetValue(data, out var position)
                    ? position
                    : int.MaxValue;
                return (item, index, rank);
            })
            .OrderBy(entry => entry.rank)
            .ThenBy(entry => entry.index)
            .Select(entry => entry.item)
            .ToArray();

        var unchanged = items.Count == reordered.Length &&
            items.Where((item, index) => ReferenceEquals(item, reordered[index])).Count() == items.Count;
        if (unchanged)
            return false;

        items.Clear();
        items.AddRange(reordered);
        return true;
    }

    internal void Add(Tab tab)
    {
        if (!_tabs.Contains(tab))
        {
            _tabs.Add(tab);

            var index = _tabs.IndexOf(tab);

            if (!_selectedIndexWasSpecified && SelectedIndex < 0 && index == 0)
                SelectedIndex = 0;

            OnTabAdded.InvokeAsync(index);

            StateHasChanged();
        }
    }

    internal void Remove(TabListTabItem tabItem)
    {
        if (_tabItems.Remove(tabItem))
            CheckOverflow();
    }

    internal void Remove(Tab tab)
    {
        _tabs.Remove(tab);
        StateHasChanged();
    }

    internal bool IsSelected(TabListTabItem tabItem)
    {
        var index = _tabItems.IndexOf(tabItem);
        var selectedTabIndex = SelectedTab is null ? -1 : _tabItems.IndexOf(SelectedTab);

        return index == SelectedIndex || index == selectedTabIndex;
    }

    internal void SelectTab(TabListTabItem tabItem)
    {
        var index = _tabItems.IndexOf(tabItem);

        if (index >= 0)
        {
            SelectTab(index);
        }
    }

    internal void DeselectTab(TabListTabItem tabItem)
    {
        var index = _tabItems.IndexOf(tabItem);

        if (index < 0 || index != SelectedIndex)
            return;

        SelectedIndex = -1;
        SelectedIndexChanged.InvokeAsync(SelectedIndex);
        tabItem.OnStateChanged();
        StateHasChanged();
    }

    internal bool SelectTabByData(object data)
    {
        var matchingTabs = _tabs
            .Select((tab, index) => (tab, index))
            .Where(item => Equals(item.tab.Data, data))
            .Take(2)
            .ToArray();

        if (matchingTabs.Length != 1)
            return false;

        SelectTab(matchingTabs[0].index);
        return true;
    }

    internal void SelectTab(Tab tab)
    {
        var index = _tabs.IndexOf(tab);

        if (index >= 0)
        {
            SelectTab(index);
        }
    }

    internal void SelectTab(int index)
    {
        var currentIndex = SelectedIndex;

        if (index >= _tabs.Count)
            index = _tabs.Count - 1;
        else if (index < 0)
            index = 0;

        if (index == SelectedIndex)
        {
            StateHasChanged();
            return;
        }

        SelectedIndex = index;
        SelectedIndexChanged.InvokeAsync(index);

        if (currentIndex > -1 && currentIndex < _tabItems.Count)
            _tabItems[currentIndex].OnStateChanged();

        if (index > -1 && index < _tabItems.Count)
            _tabItems[index].OnStateChanged();

        StateHasChanged();
    }
}
