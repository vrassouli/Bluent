using Bluent.UI.Components;
using Bluent.UI.Services.Abstractions;

namespace Bluent.UI.Services;

internal sealed class DockService : IDockService
{
    private readonly Dictionary<string, List<DockPanel>> _dockPanels = new(StringComparer.Ordinal);
    private readonly Dictionary<string, DockPanel?> _activePanels = new(StringComparer.Ordinal);
    private readonly Dictionary<string, DockMode> _dockModes = new(StringComparer.Ordinal);

    public event EventHandler<DockAreaUpdateEventArgs>? PanelActivated;
    public event EventHandler<DockAreaUpdateEventArgs>? PanelDeactivated;
    public event EventHandler<DockAreaUpdateEventArgs>? PanelRegistered;
    public event EventHandler<DockAreaUpdateEventArgs>? PanelUnregistered;
    public event EventHandler<DockAreaUpdateEventArgs>? PanelStateHasChanged;
    public event EventHandler<DockAreaUpdateEventArgs>? PanelDockModeChanged;

    public void ActivatePanel(DockPanel panel)
    {
        ArgumentNullException.ThrowIfNull(panel);

        var dockName = panel.DockName;
        _activePanels[dockName] = panel;
        PanelActivated?.Invoke(this, new DockAreaUpdateEventArgs(dockName));
    }

    public void DeactivatePanel(DockPanel panel)
    {
        ArgumentNullException.ThrowIfNull(panel);

        var dockName = panel.DockName;
        if (!ReferenceEquals(GetActivePanel(dockName), panel))
            return;

        // A stored null distinguishes an explicitly empty area from the default
        // first-panel selection used by pinned dock areas.
        _activePanels[dockName] = null;
        PanelDeactivated?.Invoke(this, new DockAreaUpdateEventArgs(dockName));
    }

    public DockPanel? GetActivePanel(string dockName)
    {
        ArgumentException.ThrowIfNullOrWhiteSpace(dockName);

        if (_activePanels.TryGetValue(dockName, out var activePanel))
            return activePanel;

        return GetDockMode(dockName) == DockMode.Pinned &&
               _dockPanels.TryGetValue(dockName, out var panels)
            ? panels.FirstOrDefault()
            : null;
    }

    public DockMode GetDockMode(string dockName)
    {
        ArgumentException.ThrowIfNullOrWhiteSpace(dockName);
        _dockModes.TryAdd(dockName, DockMode.Pinned);
        return _dockModes[dockName];
    }

    public string[] GetDockNames()
        => _dockPanels
            .Where(pair => pair.Value.Count > 0)
            .Select(pair => pair.Key)
            .OrderBy(name => name, StringComparer.Ordinal)
            .ToArray();

    public List<DockPanel> GetRegisteredPanels(string dockName)
    {
        ArgumentException.ThrowIfNullOrWhiteSpace(dockName);
        return _dockPanels.TryGetValue(dockName, out var panels) ? panels : [];
    }

    public void NotifyStateHasChanged(string dockName)
    {
        ArgumentException.ThrowIfNullOrWhiteSpace(dockName);
        PanelStateHasChanged?.Invoke(this, new DockAreaUpdateEventArgs(dockName));
    }

    public void RegisterPanel(DockPanel panel, string dockName)
    {
        ArgumentNullException.ThrowIfNull(panel);
        ArgumentException.ThrowIfNullOrWhiteSpace(dockName);

        // A panel can be registered in exactly one dock area. Search by object
        // identity instead of panel.DockName so a changed parameter cannot leave
        // a stale entry in the previous area's collection.
        UnregisterPanel(panel);

        if (!_dockPanels.TryGetValue(dockName, out var panels))
        {
            panels = [];
            _dockPanels.Add(dockName, panels);
        }

        if (!panels.Contains(panel))
            panels.Add(panel);

        PanelRegistered?.Invoke(this, new DockAreaUpdateEventArgs(dockName));
    }

    public void SetDockMode(string dockName, DockMode mode)
    {
        ArgumentException.ThrowIfNullOrWhiteSpace(dockName);

        var currentMode = GetDockMode(dockName);
        if (currentMode == mode)
            return;

        // Preserve the implicit first-panel selection when leaving Pinned mode.
        // An explicitly empty area is represented by a stored null and stays empty.
        if (!_activePanels.ContainsKey(dockName) &&
            GetActivePanel(dockName) is { } activePanel)
        {
            _activePanels[dockName] = activePanel;
        }

        _dockModes[dockName] = mode;
        PanelDockModeChanged?.Invoke(this, new DockAreaUpdateEventArgs(dockName, mode));
    }

    public void UnregisterPanel(DockPanel panel)
    {
        ArgumentNullException.ThrowIfNull(panel);

        // Do not trust DockPanel.DockName here: it may already contain the new
        // value when a consumer changes the parameter or calls SetDockName.
        foreach (var (dockName, panels) in _dockPanels.ToArray())
        {
            if (!panels.Remove(panel))
                continue;

            if (_activePanels.TryGetValue(dockName, out var activePanel) &&
                ReferenceEquals(activePanel, panel))
            {
                _activePanels.Remove(dockName);
            }

            if (panels.Count == 0)
                _dockPanels.Remove(dockName);

            PanelUnregistered?.Invoke(this, new DockAreaUpdateEventArgs(dockName));
        }
    }
}
