using Bluent.UI.Components.DockPanelComponent.Resources;
using Bluent.UI.Components.SplitPanelComponent.Internal;
using Bluent.UI.Interops;
using Bluent.UI.Interops.Abstractions;
using Bluent.UI.Services;
using Bluent.UI.Services.Abstractions;
using Microsoft.AspNetCore.Components;
using Microsoft.AspNetCore.Components.Web;
using Microsoft.Extensions.Localization;
using Microsoft.JSInterop;

namespace Bluent.UI.Components;

public partial class DockContainer : IPointerUpEventHandler, IPointerMoveEventHandler
{
    private int? _size;
    private DockMode _dockMode = DockMode.Pinned;
    private DockMode _lastParameterDockMode = DockMode.Pinned;
    private string? _lastParameterDockName;
    private bool _hasObservedParameters;
    private bool _disposed;
    private bool _floatingDismissAttached;
    private bool _pendingFloatingFocus;
    private DockPanel? _lastFloatingActivePanel;
    private DockFloatingDismissInterop? _floatingDismissInterop;
    private DotNetObjectReference<DockContainer>? _selfRef;

    [Parameter, EditorRequired] public string DockName { get; set; }
    [Parameter] public int DefaultSize { get; set; } = 150;
    [Parameter] public DockMode DockMode { get; set; } = DockMode.Pinned;
    [Parameter] public EventCallback<DockMode> DockModeChanged { get; set; }
    [Parameter] public bool DismissOnOutsideInteraction { get; set; } = true;

    [CascadingParameter] public SplitPanel? SplitPanel { get; set; }
    [Inject] private IDockService DockService { get; set; } = default!;
    [Inject] private IDomHelper DomHelper { get; set; } = default!;
    [Inject] private IJSRuntime JsRuntime { get; set; } = default!;
    [Inject] private IStringLocalizer<DockPanelResources> Localizer { get; set; } = default!;

    private DockPanel? ActivePanel => DockService.GetActivePanel(DockName);
    private bool IsFloatingOpen => _dockMode == DockMode.Floating && ActivePanel is not null;
    private string[] DockNames => DockService.GetDockNames();
    private string MoreActionsLabel => Localizer["MoreActions"].Value;
    private string ClosePanelLabel => string.Format(
        System.Globalization.CultureInfo.CurrentUICulture,
        Localizer["ClosePanel"].Value,
        ActivePanel?.Title ?? string.Empty);

    private DockMode GetServiceDockMode() =>
        DockService is DockService service ? service.GetDockMode(DockName) : DockMode;

    protected override Task OnInitializedAsync()
    {
        DockService.PanelActivated += OnPanelActivated;
        DockService.PanelDeactivated += OnPanelDeactivated;
        DockService.PanelRegistered += OnDockPanelRegistered;
        DockService.PanelUnregistered += OnDockPanelUnregistered;
        DockService.PanelStateHasChanged += OnPanelStateHasChanged;
        DockService.PanelDockModeChanged += OnPanelDockModeChanged;

        _lastParameterDockMode = DockMode;
        _lastParameterDockName = DockName;
        _hasObservedParameters = true;

        if (DockMode != DockMode.Pinned)
        {
            _dockMode = DockMode;
            DockService.SetDockMode(DockName, DockMode);
        }
        else
        {
            _dockMode = GetServiceDockMode();
        }

        SyncSplitPanelState();

        return base.OnInitializedAsync();
    }

    protected override void OnParametersSet()
    {
        if (!_hasObservedParameters)
        {
            _lastParameterDockMode = DockMode;
            _lastParameterDockName = DockName;
            _hasObservedParameters = true;

            if (DockMode != DockMode.Pinned)
            {
                _dockMode = DockMode;
                DockService.SetDockMode(DockName, DockMode);
            }
            else
            {
                _dockMode = GetServiceDockMode();
            }

            SyncSplitPanelState();
        }
        else if (!string.Equals(_lastParameterDockName, DockName, StringComparison.Ordinal))
        {
            var modeParameterChanged = _lastParameterDockMode != DockMode;
            _lastParameterDockName = DockName;
            _lastParameterDockMode = DockMode;
            _size = null;
            _lastFloatingActivePanel = null;
            _pendingFloatingFocus = false;
            SplitPanel?.ResetSize();

            if (modeParameterChanged)
            {
                _dockMode = DockMode;
                DockService.SetDockMode(DockName, DockMode);
            }
            else
            {
                _dockMode = GetServiceDockMode();
            }

            SyncSplitPanelState();
        }
        else if (_lastParameterDockMode != DockMode)
        {
            _lastParameterDockMode = DockMode;
            ApplyDockMode(DockMode);
        }

        base.OnParametersSet();
    }

    protected override async Task OnAfterRenderAsync(bool firstRender)
    {
        if (firstRender && RendererInfo.IsInteractive)
        {
            await DomHelper.RegisterPointerUpHandler(this);
            await DomHelper.RegisterPointerMoveHandler(this);
            await UpdateSplitPanel();
        }

        if (RendererInfo.IsInteractive && !_disposed)
        {
            await SyncFloatingDismissAsync();
        }

        await base.OnAfterRenderAsync(firstRender);
    }

    private async Task SyncFloatingDismissAsync()
    {
        var activePanel = ActivePanel;
        var shouldAttach = _dockMode == DockMode.Floating &&
                           activePanel is not null &&
                           DismissOnOutsideInteraction;

        if (!shouldAttach)
        {
            _lastFloatingActivePanel = null;
            _pendingFloatingFocus = false;

            if (_floatingDismissAttached && _floatingDismissInterop is not null)
            {
                _floatingDismissAttached = false;
                await _floatingDismissInterop.DetachAsync();
            }

            return;
        }

        var shouldFocus = _pendingFloatingFocus ||
                          !ReferenceEquals(_lastFloatingActivePanel, activePanel);
        _lastFloatingActivePanel = activePanel;
        _pendingFloatingFocus = false;

        try
        {
            _floatingDismissInterop ??= new DockFloatingDismissInterop(JsRuntime);
            _selfRef ??= DotNetObjectReference.Create(this);
            await _floatingDismissInterop.AttachAsync(Id, DockName, _selfRef, shouldFocus);
            _floatingDismissAttached = true;
        }
        catch (JSDisconnectedException)
        {
            _floatingDismissAttached = false;
        }
        catch (TaskCanceledException)
        {
            _floatingDismissAttached = false;
        }
    }

    public override async ValueTask DisposeAsync()
    {
        if (_disposed)
            return;

        _disposed = true;
        _floatingDismissAttached = false;
        _pendingFloatingFocus = false;
        _lastFloatingActivePanel = null;

        try
        {
            if (_floatingDismissInterop is not null)
            {
                await _floatingDismissInterop.DisposeAsync();
                _floatingDismissInterop = null;
            }

            if (RendererInfo.IsInteractive)
            {
                await DomHelper.UnregisterPointerUpHandler(this);
                await DomHelper.UnregisterPointerMoveHandler(this);
            }
        }
        catch (JSDisconnectedException)
        {
            // A disconnected circuit has already released its JS event bridge.
        }
        catch (TaskCanceledException)
        {
            // The renderer may be shutting down while its JS interop is cancelled.
        }
        finally
        {
            _selfRef?.Dispose();
            _selfRef = null;
        }

        DockService.PanelActivated -= OnPanelActivated;
        DockService.PanelDeactivated -= OnPanelDeactivated;
        DockService.PanelRegistered -= OnDockPanelRegistered;
        DockService.PanelUnregistered -= OnDockPanelUnregistered;
        DockService.PanelStateHasChanged -= OnPanelStateHasChanged;
        DockService.PanelDockModeChanged -= OnPanelDockModeChanged;

        if (SplitPanel is not null)
        {
            try
            {
                SplitPanel.SetFloating(false);
                SplitPanel.SetCollapsed(false);
                SplitPanel.SetAllowResize(true);
                SplitPanel.ResetSize();
            }
            catch (ObjectDisposedException)
            {
                // The parent SplitPanelContainer may already be disposing.
            }
            catch (InvalidOperationException)
            {
                // Ignore if the parent renderer is already tearing down.
            }
        }

        await base.DisposeAsync();
    }

    public override IEnumerable<string> GetClasses()
    {
        foreach (var c in base.GetClasses())
            yield return c;

        yield return "bui-dock-container";

        if (ActivePanel is not null)
            yield return "open";

        if (_dockMode == DockMode.Floating)
        {
            yield return "floating";

            if (SplitPanel is not null)
            {
                if (SplitPanel.SplitArea is SplitArea.Header or SplitArea.Top)
                    yield return "top-aligned";

                if (SplitPanel.SplitArea is SplitArea.Footer or SplitArea.Bottom)
                    yield return "bottom-aligned";

                if (SplitPanel.SplitArea is SplitArea.Start or SplitArea.StartSide)
                    yield return "start-aligned";

                if (SplitPanel.SplitArea is SplitArea.End or SplitArea.EndSide)
                    yield return "end-aligned";
            }
        }
    }

    protected override IEnumerable<(string key, string value)> GetStyles()
    {
        foreach (var style in base.GetStyles())
            yield return style;
    }

    private void ChangeDock(string name)
    {
        if (_disposed || ActivePanel is null ||
            string.Equals(ActivePanel.DockName, name, StringComparison.Ordinal))
        {
            return;
        }

        var activePanel = ActivePanel;
        DockService.DeactivatePanel(activePanel);
        activePanel.SetDockName(name);
        DockService.ActivatePanel(activePanel);
    }

    private async Task ChangeMode(DockMode mode)
    {
        if (_disposed || _dockMode == mode)
            return;

        ApplyDockMode(mode);
        await DockModeChanged.InvokeAsync(mode);
        await UpdateSplitPanel();
    }

    private void ApplyDockMode(DockMode mode)
    {
        _dockMode = mode;
        DockService.SetDockMode(DockName, mode);
        SyncSplitPanelState();
    }

    private void SyncSplitPanelState()
    {
        if (SplitPanel is null)
            return;

        var activePanel = ActivePanel;
        SplitPanel.SetFloating(_dockMode == DockMode.Floating);
        SplitPanel.SetCollapsed(activePanel is null);
        SplitPanel.SetAllowResize(activePanel is not null);

        if (_dockMode == DockMode.Floating && activePanel is not null)
        {
            if (SplitPanel.GetSize() is null)
                SplitPanel.SetSize(_size ?? DefaultSize);

            _size = SplitPanel.GetSize();
        }
    }

    private void OnPanelDeactivated(object? sender, DockAreaUpdateEventArgs e) => DockPanelUpdate(e);

    private void OnPanelActivated(object? sender, DockAreaUpdateEventArgs e)
    {
        if (!_disposed &&
            string.Equals(e.DockName, DockName, StringComparison.Ordinal) &&
            _dockMode == DockMode.Floating)
        {
            _pendingFloatingFocus = true;
        }

        DockPanelUpdate(e);
    }

    private void OnDockPanelRegistered(object? sender, DockAreaUpdateEventArgs e) => DockPanelUpdate(e);
    private void OnPanelStateHasChanged(object? sender, DockAreaUpdateEventArgs e) => DockPanelUpdate(e);

    private void OnPanelDockModeChanged(object? sender, DockAreaUpdateEventArgs e)
    {
        if (_disposed ||
            !string.Equals(e.DockName, DockName, StringComparison.Ordinal) ||
            e.DockMode is not { } changedMode)
        {
            return;
        }

        _ = InvokeAsync(async () =>
        {
            if (_disposed)
                return;

            _dockMode = changedMode;
            SyncSplitPanelState();
            await UpdateSplitPanel();
        });
    }

    private void OnDockPanelUnregistered(object? sender, DockAreaUpdateEventArgs e) => DockPanelUpdate(e);

    private void DockPanelUpdate(DockAreaUpdateEventArgs e)
    {
        if (_disposed || !string.Equals(e.DockName, DockName, StringComparison.Ordinal))
            return;

        _ = InvokeAsync(async () =>
        {
            if (!_disposed)
                await UpdateSplitPanel();
        });
    }

    private async Task UpdateSplitPanel()
    {
        if (_disposed || SplitPanel is null)
            return;

        var activePanel = ActivePanel;
        SplitPanel.SetFloating(_dockMode == DockMode.Floating);
        SplitPanel.SetCollapsed(activePanel is null);
        SplitPanel.SetAllowResize(activePanel is not null);

        if (activePanel is null)
        {
            StateHasChanged();
            return;
        }

        if (_dockMode == DockMode.Floating)
        {
            if (SplitPanel.GetSize() is null)
                SplitPanel.SetSize(_size ?? DefaultSize);

            _size = SplitPanel.GetSize();
            StateHasChanged();
            return;
        }

        // Static SSR renders the initial state but must not measure the DOM.
        if (!RendererInfo.IsInteractive)
        {
            StateHasChanged();
            return;
        }

        if (SplitPanel.GetSize() is null)
        {
            var rect = await DomHelper.GetBoundingClientRectAsync($"#{Id}");
            if (_disposed)
                return;

            if (rect is not null)
            {
                var size = SplitPanel.SplitArea switch
                {
                    SplitArea.Header or SplitArea.Top or SplitArea.Bottom or SplitArea.Footer => (int)rect.Height,
                    SplitArea.StartSide or SplitArea.Start or SplitArea.EndSide or SplitArea.End => (int)rect.Width,
                    _ => (int?)null
                };

                if (size > 0)
                    SplitPanel.SetSize(size.Value);
            }
        }

        StateHasChanged();
    }

    private Task Deactivate()
    {
        if (_disposed || ActivePanel is null)
            return Task.CompletedTask;

        DockService.DeactivatePanel(ActivePanel);
        return UpdateSplitPanel();
    }

    [JSInvokable]
    public Task RequestDismissFromJs()
    {
        if (_disposed ||
            !DismissOnOutsideInteraction ||
            _dockMode != DockMode.Floating ||
            ActivePanel is null)
        {
            return Task.CompletedTask;
        }

        return Deactivate();
    }

    [JSInvokable]
    public Task OnPointerUp(PointerEventArgs args) => Task.CompletedTask;

    [JSInvokable]
    public Task OnPointerMove(PointerEventArgs args)
    {
        if (_disposed)
            return Task.CompletedTask;

        if (_dockMode == DockMode.Floating)
        {
            var size = SplitPanel?.GetSize();
            if (size != _size)
            {
                _size = size;
                StateHasChanged();
            }
        }

        return Task.CompletedTask;
    }
}
