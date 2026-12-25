using Bluent.UI.Components.DockPanelComponent.Resources;
using Bluent.UI.Components.SplitPanelComponent.Internal;
using Bluent.UI.Interops.Abstractions;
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

    [Parameter, EditorRequired] public string DockName { get; set; }
    [Parameter] public int DefaultSize { get; set; } = 150;
    [Parameter] public DockMode DockMode { get; set; } = DockMode.Pinned;
    [Parameter] public EventCallback<DockMode> DockModeChanged { get; set; }

    [CascadingParameter] public SplitPanel? SplitPanel { get; set; }
    [Inject] private IDockService DockService { get; set; } = default!;
    [Inject] private IDomHelper DomHelper { get; set; } = default!;
    [Inject] private IStringLocalizer<DockPanelResources> Localizer { get; set; } = default!;

    private DockPanel? ActivePanel => DockService.GetActivePanel(DockName);
    private string[] DockNames => DockService.GetDockNames();
    private string MoreActionsLabel => Localizer["MoreActions"].Value;
    private string ClosePanelLabel => string.Format(
        System.Globalization.CultureInfo.CurrentUICulture,
        Localizer["ClosePanel"].Value,
        ActivePanel?.Title ?? string.Empty);

    protected override Task OnInitializedAsync()
    {
        DockService.PanelActivated += OnPanelActivated;
        DockService.PanelDeactivated += OnPanelDeactivated;
        DockService.PanelRegistered += OnDockPanelRegistered;
        DockService.PanelUnregistered += OnDockPanelUnregistered;
        DockService.PanelStateHasChanged += OnPanelStateHasChanged;
        DockService.PanelDockModeChanged += OnPanelDockModeChanged;

        _dockMode = DockMode;
        _lastParameterDockMode = DockMode;
        _lastParameterDockName = DockName;
        _hasObservedParameters = true;
        DockService.SetDockMode(DockName, DockMode);
        SplitPanel?.SetCollapsed(ActivePanel is null);

        return base.OnInitializedAsync();
    }

    protected override void OnParametersSet()
    {
        if (!_hasObservedParameters)
        {
            _lastParameterDockMode = DockMode;
            _lastParameterDockName = DockName;
            _dockMode = DockMode;
            _hasObservedParameters = true;
            DockService.SetDockMode(DockName, DockMode);
            SplitPanel?.SetFloating(DockMode == DockMode.Floating);
            SplitPanel?.SetCollapsed(ActivePanel is null);
        }
        else if (!string.Equals(_lastParameterDockName, DockName, StringComparison.Ordinal))
        {
            _lastParameterDockName = DockName;
            _lastParameterDockMode = DockMode;
            _dockMode = DockMode;
            DockService.SetDockMode(DockName, DockMode);
            SplitPanel?.SetFloating(DockMode == DockMode.Floating);
            SplitPanel?.SetCollapsed(ActivePanel is null);
        }
        else if (_lastParameterDockMode != DockMode)
        {
            _lastParameterDockMode = DockMode;
            ApplyDockMode(DockMode);
        }
        else
        {
            // An unchanged parent parameter must not undo an interactive mode change
            // when DockModeChanged is not bound.
            DockMode = _dockMode;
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

        await base.OnAfterRenderAsync(firstRender);
    }

    public override async ValueTask DisposeAsync()
    {
        if (_disposed)
            return;

        _disposed = true;

        try
        {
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

        DockService.PanelActivated -= OnPanelActivated;
        DockService.PanelDeactivated -= OnPanelDeactivated;
        DockService.PanelRegistered -= OnDockPanelRegistered;
        DockService.PanelUnregistered -= OnDockPanelUnregistered;
        DockService.PanelStateHasChanged -= OnPanelStateHasChanged;
        DockService.PanelDockModeChanged -= OnPanelDockModeChanged;

        await base.DisposeAsync();
    }

    public override IEnumerable<string> GetClasses()
    {
        foreach (var c in base.GetClasses())
            yield return c;

        yield return "bui-dock-container";

        if (ActivePanel is not null)
            yield return "open";

        if (SplitPanel is not null && DockMode == DockMode.Floating)
        {
            yield return "floating";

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

    protected override IEnumerable<(string key, string value)> GetStyles()
    {
        foreach (var style in base.GetStyles())
            yield return style;

        var size = SplitPanel?.GetSize();
        if (SplitPanel is null ||
            size is null ||
            DockMode != DockMode.Floating ||
            ActivePanel is null)
        {
            yield break;
        }

        if (SplitPanel.SplitArea is SplitArea.Header or SplitArea.Top or SplitArea.Bottom or SplitArea.Footer)
            yield return ("block-size", $"{size}px");

        if (SplitPanel.SplitArea is SplitArea.Start or SplitArea.StartSide or SplitArea.End or SplitArea.EndSide)
            yield return ("inline-size", $"{size}px");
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
        DockMode = mode;
        DockService.SetDockMode(DockName, mode);
        SplitPanel?.SetFloating(mode == DockMode.Floating);
    }

    private void OnPanelDeactivated(object? sender, DockAreaUpdateEventArgs e) => DockPanelUpdate(e);
    private void OnPanelActivated(object? sender, DockAreaUpdateEventArgs e) => DockPanelUpdate(e);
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
            DockMode = changedMode;
            SplitPanel?.SetFloating(changedMode == DockMode.Floating);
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
        SplitPanel.SetCollapsed(activePanel is null);
        SplitPanel.SetAllowResize(activePanel is not null);

        // Static SSR renders the initial state but must not measure the DOM.
        if (!RendererInfo.IsInteractive)
            return;

        if (activePanel is null)
        {
            SplitPanel.ResetSize();
            _size = null;
            StateHasChanged();
            return;
        }

        if (DockMode == DockMode.Floating)
        {
            if (SplitPanel.GetSize() is null)
                SplitPanel.SetSize(_size ?? DefaultSize);

            _size = SplitPanel.GetSize();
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
    public Task OnPointerUp(PointerEventArgs args) => Task.CompletedTask;

    [JSInvokable]
    public Task OnPointerMove(PointerEventArgs args)
    {
        if (_disposed)
            return Task.CompletedTask;

        if (DockMode == DockMode.Floating)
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
