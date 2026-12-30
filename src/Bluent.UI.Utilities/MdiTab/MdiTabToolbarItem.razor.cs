using Bluent.Core;
using Bluent.UI.Utilities.Abstractions;
using Bluent.UI.Utilities.Services;
using Microsoft.AspNetCore.Components;

namespace Bluent.UI.Utilities;

public partial class MdiTabToolbarItem : IAsyncDisposable
{
    private CommandManager? _subscribedCommandManager;
    private IMdiServiceEvents? _serviceEvents;
    private bool _disposed;

    [Parameter] public IMdiDocument? Document { get; set; }
    [Inject] private IMdiService MdiService { get; set; } = default!;

    private static string? GetMenuLabel(DocumentToolbarCommand command) =>
        !string.IsNullOrWhiteSpace(command.Text) ? command.Text : command.Tooltip;

    protected override void OnInitialized()
    {
        _serviceEvents = MdiService as IMdiServiceEvents;
        if (_serviceEvents is not null)
            _serviceEvents.OnTabItemStateChanged += OnTabItemStateChanged;

        base.OnInitialized();
    }

    protected override void OnParametersSet()
    {
        UpdateCommandManagerSubscription();
        base.OnParametersSet();
    }

    public ValueTask DisposeAsync()
    {
        if (_disposed)
            return ValueTask.CompletedTask;

        _disposed = true;
        UnsetEvents();
        return ValueTask.CompletedTask;
    }

    private void UpdateCommandManagerSubscription()
    {
        var commandManager = Document?.CommandManager;
        if (ReferenceEquals(commandManager, _subscribedCommandManager))
            return;

        UnsubscribeCommandManager();
        _subscribedCommandManager = commandManager;

        if (_subscribedCommandManager is not null)
        {
            _subscribedCommandManager.CommandExecuted += OnCommandExecuted;
            _subscribedCommandManager.SavePointChanged += OnSaved;
        }
    }

    private void UnsubscribeCommandManager()
    {
        if (_subscribedCommandManager is null)
            return;

        _subscribedCommandManager.CommandExecuted -= OnCommandExecuted;
        _subscribedCommandManager.SavePointChanged -= OnSaved;
        _subscribedCommandManager = null;
    }

    private void UnsetEvents()
    {
        if (_serviceEvents is not null)
        {
            _serviceEvents.OnTabItemStateChanged -= OnTabItemStateChanged;
            _serviceEvents = null;
        }

        UnsubscribeCommandManager();
    }

    private void OnTabItemStateChanged(object? sender, EventArgs e) => RefreshFromEvent();
    private void OnSaved(object? sender, EventArgs e) => RefreshFromEvent();
    private void OnCommandExecuted(object? sender, EventArgs e) => RefreshFromEvent();

    private void RefreshFromEvent()
    {
        if (_disposed)
            return;

        _ = InvokeAsync(() =>
        {
            if (!_disposed)
                StateHasChanged();
        });
    }
}
