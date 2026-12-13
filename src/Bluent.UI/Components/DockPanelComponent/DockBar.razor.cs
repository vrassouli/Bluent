using Bluent.UI.Services.Abstractions;
using Microsoft.AspNetCore.Components;

namespace Bluent.UI.Components;

public partial class DockBar
{
    [Parameter, EditorRequired] public string DockName { get; set; }
    [Parameter] public bool DisplayTitle { get; set; }
    [Parameter] public Orientation Orientation { get; set; } = Orientation.Horizontal;
    [Parameter] public bool RotateItems { get; set; }
    [Inject] private IDockService DockService { get; set; } = default!;

    private bool _disposed;
    private List<DockPanel> Panels => DockService.GetRegisteredPanels(DockName);
    private DockPanel? ActivePanel => DockService.GetActivePanel(DockName);

    protected override void OnInitialized()
    {
        DockService.PanelActivated += OnPanelActivated;
        DockService.PanelDeactivated += OnPanelDeactivated;
        DockService.PanelRegistered += OnDockPanelRegistered;
        DockService.PanelUnregistered += OnDockPanelUnregistered;
        DockService.PanelDockModeChanged += OnPanelDockModeChanged;

        base.OnInitialized();
    }

    public override ValueTask DisposeAsync()
    {
        _disposed = true;
        DockService.PanelActivated -= OnPanelActivated;
        DockService.PanelDeactivated -= OnPanelDeactivated;
        DockService.PanelRegistered -= OnDockPanelRegistered;
        DockService.PanelUnregistered -= OnDockPanelUnregistered;
        DockService.PanelDockModeChanged -= OnPanelDockModeChanged;

        return base.DisposeAsync();
    }

    public override IEnumerable<string> GetClasses()
    {
        foreach (var c in base.GetClasses())
            yield return c;

        yield return "bui-dock-bar";

        if (Orientation == Orientation.Vertical)
            yield return "vertical";
    }

    private void OnPanelDeactivated(object? sender, DockAreaUpdateEventArgs e) => RequestRender(e);
    private void OnPanelActivated(object? sender, DockAreaUpdateEventArgs e) => RequestRender(e);
    private void OnDockPanelUnregistered(object? sender, DockAreaUpdateEventArgs e) => RequestRender(e);
    private void OnDockPanelRegistered(object? sender, DockAreaUpdateEventArgs e) => RequestRender(e);
    private void OnPanelDockModeChanged(object? sender, DockAreaUpdateEventArgs e) => RequestRender(e);

    private void RequestRender(DockAreaUpdateEventArgs e)
    {
        if (_disposed || !string.Equals(e.DockName, DockName, StringComparison.Ordinal))
            return;

        _ = InvokeAsync(() =>
        {
            if (!_disposed)
                StateHasChanged();
        });
    }

    private void TogglePanel(DockPanel panel)
    {
        if (_disposed)
            return;

        if (ReferenceEquals(ActivePanel, panel))
            DockService.DeactivatePanel(panel);
        else
            DockService.ActivatePanel(panel);
    }

    private bool IsActive(DockPanel panel) => ReferenceEquals(ActivePanel, panel);
}
