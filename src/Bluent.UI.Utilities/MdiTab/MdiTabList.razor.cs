using Bluent.UI.Utilities.Abstractions;
using Bluent.UI.Utilities.Services;
using Bluent.UI.Utilities.Services.Events;
using Microsoft.AspNetCore.Components;

namespace Bluent.UI.Utilities;

public partial class MdiTabList : IAsyncDisposable
{
    private readonly List<OpenDocumentEventArgs> _openDocuments = new();
    private readonly List<IMdiTab> _tabs = new();
    private int _selectedIndex = -1;
    private IMdiTab? _selectedTab;
    private IMdiServiceEvents? _serviceEvents;
    private bool _disposed;

    [Parameter] public EventCallback<IMdiTab?> TabChanged { get; set; }
    [Parameter] public string? Class { get; set; } = "h-100 overflow-auto";
    [Parameter] public RenderFragment? EmptyContent { get; set; }
    [Inject] private IMdiService MdiService { get; set; } = default!;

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
        var currentIndex = _openDocuments.FindIndex(x => x.Id == e.Id);
        if (currentIndex < 0)
        {
            _openDocuments.Add(e);
            _selectedIndex = _openDocuments.Count - 1;
        }
        else
        {
            _selectedIndex = currentIndex;
            _ = InvokeAsync(async () =>
            {
                await NotifyTabChanged();
                if (!_disposed)
                    StateHasChanged();
            });
        }

        _ = InvokeAsync(() =>
        {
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
        _selectedIndex = index;
    }

    private Task OnSelectedIndexChanged(int index)
    {
        _selectedIndex = index;
        return NotifyTabChanged();
    }

    private async Task CloseDocumentByIdAsync(string id)
    {
        if (_disposed)
            return;

        var documentIndex = _openDocuments.FindIndex(x => x.Id == id);
        if (documentIndex < 0)
            return;

        var selectedId = _selectedTab?.TabId;
        if (selectedId is null && _selectedIndex >= 0 && _selectedIndex < _openDocuments.Count)
            selectedId = _openDocuments[_selectedIndex].Id;

        _openDocuments.RemoveAt(documentIndex);

        if (_openDocuments.Count == 0)
        {
            _selectedIndex = -1;
        }
        else
        {
            var retainedSelectionIndex = selectedId is null
                ? -1
                : _openDocuments.FindIndex(x => x.Id == selectedId);
            _selectedIndex = retainedSelectionIndex >= 0
                ? retainedSelectionIndex
                : Math.Min(documentIndex, _openDocuments.Count - 1);
        }

        await NotifyTabChanged();
        if (!_disposed)
            StateHasChanged();
    }

    private async Task NotifyTabChanged()
    {
        if (_disposed)
            return;

        var selectedId = _selectedIndex >= 0 && _selectedIndex < _openDocuments.Count
            ? _openDocuments[_selectedIndex].Id
            : null;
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
}
