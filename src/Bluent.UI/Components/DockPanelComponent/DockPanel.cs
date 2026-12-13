using Bluent.UI.Services.Abstractions;
using Microsoft.AspNetCore.Components;

namespace Bluent.UI.Components;

public class DockPanel : ComponentBase, IDisposable
{
    [Parameter, EditorRequired] public string DockName { get; set; }
    [Parameter, EditorRequired] public IconDefinition? Icon { get; set; }
    [Parameter, EditorRequired] public string Title { get; set; }
    [Parameter, EditorRequired] public RenderFragment ChildContent { get; set; }

    [Parameter] public RenderFragment? HeaderContent { get; set; }
    [Parameter] public RenderFragment? MoreActionsContent { get; set; }
    [Inject] private IDockService DockService { get; set; } = default!;

    private string? _registeredDockName;
    private bool _disposed;

    protected override void OnInitialized()
    {
        Register(DockName);
        base.OnInitialized();
    }

    protected override void OnParametersSet()
    {
        if (_registeredDockName is not null &&
            !string.Equals(_registeredDockName, DockName, StringComparison.Ordinal))
        {
            MoveToDock(DockName);
        }

        base.OnParametersSet();
    }

    public void Dispose()
    {
        if (_disposed)
            return;

        _disposed = true;
        DockService.UnregisterPanel(this);
        _registeredDockName = null;
    }

    public void SetDockName(string name)
    {
        ArgumentException.ThrowIfNullOrWhiteSpace(name);
        MoveToDock(name);
    }

    public void SetStateHasChanged()
    {
        if (!_disposed && _registeredDockName is not null)
            DockService.NotifyStateHasChanged(_registeredDockName);
    }

    public void Activate()
    {
        if (!_disposed && _registeredDockName is not null)
            DockService.ActivatePanel(this);
    }

    private void MoveToDock(string name)
    {
        ArgumentException.ThrowIfNullOrWhiteSpace(name);

        if (string.Equals(_registeredDockName, name, StringComparison.Ordinal))
            return;

        var wasActive = _registeredDockName is not null &&
                        ReferenceEquals(DockService.GetActivePanel(_registeredDockName), this);

        if (_registeredDockName is not null)
            DockService.UnregisterPanel(this);

        DockName = name;
        Register(name);

        if (wasActive)
            DockService.ActivatePanel(this);
    }

    private void Register(string name)
    {
        ArgumentException.ThrowIfNullOrWhiteSpace(name);
        DockName = name;
        DockService.RegisterPanel(this, name);
        _registeredDockName = name;
    }
}
