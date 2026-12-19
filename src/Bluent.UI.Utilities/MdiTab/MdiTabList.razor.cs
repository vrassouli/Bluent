using Bluent.UI.Components;
using Bluent.UI.Utilities.Abstractions;
using Bluent.UI.Utilities.Resources;
using Bluent.UI.Utilities.Services;
using Bluent.UI.Utilities.Services.Events;
using Microsoft.AspNetCore.Components;
using Microsoft.AspNetCore.Components.Web;
using Microsoft.Extensions.Localization;

namespace Bluent.UI.Utilities;

public partial class MdiTabList : IAsyncDisposable
{
    private readonly List<OpenDocumentEventArgs> _openDocuments = new();
    private readonly List<IMdiTab> _tabs = new();
    private readonly Dictionary<string, long> _openingSequence = new(StringComparer.Ordinal);
    private int _selectedIndex = -1;
    private string? _selectedDocumentId;
    private IMdiTab? _selectedTab;
    private IMdiServiceEvents? _serviceEvents;
    private TabList? _tabList;
    private long _nextOpeningSequence;
    private bool _tabRegistryOrderDirty;
    private bool _disposed;
    private string _reorderAnnouncement = string.Empty;

    [Parameter] public EventCallback<IMdiTab?> TabChanged { get; set; }
    [Parameter] public string? Class { get; set; } = "h-100 overflow-auto";
    [Parameter] public RenderFragment? EmptyContent { get; set; }
    [Parameter] public bool Reorderable { get; set; }
    [Parameter] public IReadOnlyList<string>? TabOrder { get; set; }
    [Parameter] public EventCallback<IReadOnlyList<string>> TabOrderChanged { get; set; }

    [Inject] private IMdiService MdiService { get; set; } = default!;
    [Inject] internal IStringLocalizer<MdiTabResources> Localizer { get; set; } = default!;

    private bool ShowReorderControls => Reorderable && _openDocuments.Count > 1;

    private int CurrentSelectedIndex
    {
        get
        {
            // TabList is the selection authority for both the primary strip and its
            // duplicated More-menu presentation. Its registry is kept in the same
            // TabId order as the MDI collection by ReorderItemsByData.
            var sharedIndex = _tabList?.SelectedIndex ?? -1;
            if (sharedIndex >= 0 && sharedIndex < _openDocuments.Count)
                return sharedIndex;

            if (_selectedDocumentId is not null)
            {
                var selectedIndex = _openDocuments.FindIndex(item => item.Id == _selectedDocumentId);
                if (selectedIndex >= 0)
                    return selectedIndex;
            }

            return _selectedIndex;
        }
    }

    private string? CurrentSelectedDocumentId
    {
        get
        {
            var index = CurrentSelectedIndex;
            return index >= 0 && index < _openDocuments.Count
                ? _openDocuments[index].Id
                : _selectedDocumentId;
        }
    }

    private bool CanMoveSelectedTabEarlier
        => ShowReorderControls && CurrentSelectedIndex > 0 && CurrentSelectedIndex < _openDocuments.Count;

    private bool CanMoveSelectedTabLater
        => ShowReorderControls && CurrentSelectedIndex >= 0 && CurrentSelectedIndex < _openDocuments.Count - 1;

    private string SelectedDocumentTitle
        => _tabs.FirstOrDefault(tab => tab.TabId == CurrentSelectedDocumentId)?.Document?.Title
            ?? Localizer["OpeningDocument"].Value;

    protected override void OnInitialized()
    {
        _serviceEvents = MdiService as IMdiServiceEvents;
        if (_serviceEvents is not null)
        {
            _serviceEvents.OnOpen += OnOpenDocument;
            _serviceEvents.OnClose += OnCloseDocument;
            _serviceEvents.OnTabItemStateChanged += OnTabItemStateChanged;
        }

        base.OnInitialized();
    }

    protected override void OnParametersSet()
    {
        if (ApplyConfiguredOrder())
            _tabRegistryOrderDirty = true;

        base.OnParametersSet();
    }

    protected override async Task OnAfterRenderAsync(bool firstRender)
    {
        if (!_disposed && _tabRegistryOrderDirty && _tabList is not null)
        {
            _tabRegistryOrderDirty = false;
            _tabList.ReorderItemsByData(_openDocuments
                .Select(item => (object)new MdiTabIdentity(item.Id))
                .ToArray());
        }

        await base.OnAfterRenderAsync(firstRender);
    }

    public ValueTask DisposeAsync()
    {
        if (_disposed)
            return ValueTask.CompletedTask;

        _disposed = true;
        if (_serviceEvents is not null)
        {
            _serviceEvents.OnOpen -= OnOpenDocument;
            _serviceEvents.OnClose -= OnCloseDocument;
            _serviceEvents.OnTabItemStateChanged -= OnTabItemStateChanged;
            _serviceEvents = null;
        }

        _selectedTab?.Document?.OnDeactivated();
        _selectedTab = null;
        return ValueTask.CompletedTask;
    }

    private void OnOpenDocument(object? sender, OpenDocumentEventArgs e)
    {
        _ = InvokeAsync(async () =>
        {
            if (_disposed)
                return;

            var isExistingDocument = _openDocuments.Any(x => x.Id == e.Id);
            if (!isExistingDocument)
            {
                _openDocuments.Add(e);
                _openingSequence[e.Id] = _nextOpeningSequence++;
            }

            _selectedDocumentId = e.Id;
            if (ApplyConfiguredOrder())
                _tabRegistryOrderDirty = true;

            if (isExistingDocument)
                await NotifyTabChanged();

            if (!_disposed)
                StateHasChanged();
        });
    }

    private void OnCloseDocument(object? sender, CloseDocumentEventArgs e)
    {
        _ = InvokeAsync(() => CloseDocumentByIdAsync(e.Id));
    }

    private void OnTabItemStateChanged(object? sender, EventArgs e)
    {
        _ = InvokeAsync(() =>
        {
            if (!_disposed)
                StateHasChanged();
        });
    }

    public void Add(IMdiTab tab)
    {
        var existingIndex = _tabs.FindIndex(x => x.TabId == tab.TabId);
        if (existingIndex < 0)
            _tabs.Add(tab);
        else if (!ReferenceEquals(_tabs[existingIndex], tab))
            _tabs[existingIndex] = tab;
    }

    public void Remove(IMdiTab tab)
    {
        var existingIndex = _tabs.FindIndex(x => ReferenceEquals(x, tab));
        if (existingIndex >= 0)
            _tabs.RemoveAt(existingIndex);
    }

    public Task CloseTab(IMdiTab tab) => CloseDocumentByIdAsync(tab.TabId);

    internal IMdiDocument? GetDocument(string tabId)
    {
        var tab = _tabs.FirstOrDefault(x => x.TabId == tabId);
        return tab switch
        {
            MdiTab mdiTab => mdiTab.CapturedDocument,
            null => null,
            _ => tab.Document
        };
    }

    internal void OnDocumentRendered(IMdiTab tab)
    {
        _ = InvokeAsync(async () =>
        {
            await NotifyTabChanged();
            if (!_disposed)
                StateHasChanged();
        });
    }

    private void OnTabAdded(int index)
    {
        if (_selectedDocumentId is null && index >= 0 && index < _openDocuments.Count)
            _selectedDocumentId = _openDocuments[index].Id;

        _selectedIndex = _selectedDocumentId is null
            ? -1
            : _openDocuments.FindIndex(item => item.Id == _selectedDocumentId);
    }

    private Task OnSelectedIndexChanged(int index)
    {
        _selectedIndex = index;
        _selectedDocumentId = index >= 0 && index < _openDocuments.Count
            ? _openDocuments[index].Id
            : null;
        return NotifyTabChanged();
    }

    internal Task SelectTabAsync(string tabId)
    {
        if (_disposed)
            return Task.CompletedTask;

        var index = _openDocuments.FindIndex(item => item.Id == tabId);
        if (index < 0)
            return Task.CompletedTask;

        _selectedDocumentId = tabId;
        _selectedIndex = index;
        return NotifyTabChanged();
    }

    private bool ApplyConfiguredOrder()
    {
        if (_openDocuments.Count < 2 || TabOrder is null)
        {
            _selectedIndex = _selectedDocumentId is null
                ? -1
                : _openDocuments.FindIndex(item => item.Id == _selectedDocumentId);
            return false;
        }

        var ordered = MdiTabOrder.Apply(
            _openDocuments,
            TabOrder,
            item => item.Id,
            _openingSequence);

        var changed = _openDocuments.Count != ordered.Count ||
            _openDocuments.Where((item, index) => !ReferenceEquals(item, ordered[index])).Any();
        if (changed)
        {
            _openDocuments.Clear();
            _openDocuments.AddRange(ordered);
        }

        _selectedIndex = _selectedDocumentId is null
            ? -1
            : _openDocuments.FindIndex(item => item.Id == _selectedDocumentId);
        return changed;
    }

    private async Task CloseDocumentByIdAsync(string id)
    {
        if (_disposed)
            return;

        var documentIndex = _openDocuments.FindIndex(x => x.Id == id);
        if (documentIndex < 0)
            return;

        var selectedId = _selectedDocumentId ?? _selectedTab?.TabId;
        var closingActiveDocument = string.Equals(selectedId, id, StringComparison.Ordinal);

        _openDocuments.RemoveAt(documentIndex);
        _openingSequence.Remove(id);

        if (_openDocuments.Count == 0)
        {
            _selectedDocumentId = null;
            _selectedIndex = -1;
        }
        else
        {
            if (closingActiveDocument)
                _selectedDocumentId = _openDocuments[Math.Min(documentIndex, _openDocuments.Count - 1)].Id;

            _selectedIndex = _selectedDocumentId is null
                ? -1
                : _openDocuments.FindIndex(x => x.Id == _selectedDocumentId);
        }

        await NotifyTabChanged();
        if (!_disposed)
            StateHasChanged();
    }

    private async Task NotifyTabChanged()
    {
        if (_disposed)
            return;

        var selectedId = _selectedDocumentId;
        var selectedTab = selectedId is null
            ? null
            : _tabs.FirstOrDefault(x => x.TabId == selectedId);

        if (ReferenceEquals(selectedTab, _selectedTab))
            return;

        _selectedTab?.Document?.OnDeactivated();
        _selectedTab = selectedTab;

        await TabChanged.InvokeAsync(_selectedTab);
        _selectedTab?.Document?.OnActivated();
    }

    private string GetMoveEarlierAccessibleName()
        => Localizer["MoveTabEarlier", SelectedDocumentTitle].Value;

    private string GetMoveLaterAccessibleName()
        => Localizer["MoveTabLater", SelectedDocumentTitle].Value;

    private Task MoveSelectedTabEarlierAsync() => MoveSelectedTabAsync(-1);
    private Task MoveSelectedTabLaterAsync() => MoveSelectedTabAsync(1);

    private Task MoveSelectedTabAsync(int offset)
    {
        var selectedId = CurrentSelectedDocumentId;
        if (!Reorderable || selectedId is null)
            return Task.CompletedTask;

        var sourceIndex = _openDocuments.FindIndex(item => item.Id == selectedId);
        if (sourceIndex < 0)
            return Task.CompletedTask;

        _selectedDocumentId = selectedId;
        _selectedIndex = sourceIndex;
        return MoveTabToIndexAsync(selectedId, sourceIndex + offset);
    }

    private async Task MoveTabToIndexAsync(string tabId, int targetIndex)
    {
        if (_disposed || !Reorderable)
            return;

        var sourceIndex = _openDocuments.FindIndex(item => item.Id == tabId);
        if (sourceIndex < 0 || targetIndex < 0 || targetIndex >= _openDocuments.Count || sourceIndex == targetIndex)
            return;

        var selectedId = _selectedDocumentId;
        var document = _openDocuments[sourceIndex];
        _openDocuments.RemoveAt(sourceIndex);
        _openDocuments.Insert(targetIndex, document);

        _selectedDocumentId = selectedId;
        _selectedIndex = selectedId is null
            ? -1
            : _openDocuments.FindIndex(item => item.Id == selectedId);
        _tabRegistryOrderDirty = true;

        var movedTitle = _tabs.FirstOrDefault(tab => tab.TabId == tabId)?.Document?.Title
            ?? Localizer["OpeningDocument"].Value;
        _reorderAnnouncement = Localizer["DocumentTabMoved", movedTitle, targetIndex + 1, _openDocuments.Count].Value;

        IReadOnlyList<string> snapshot = Array.AsReadOnly(_openDocuments.Select(item => item.Id).ToArray());
        await TabOrderChanged.InvokeAsync(snapshot);

        if (!_disposed)
            await InvokeAsync(StateHasChanged);
    }


}
