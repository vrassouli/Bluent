# Dock and PropertyEditor service contracts

Namespace: Bluent.UI.Services.Abstractions.

## IDockService

Registered by AddBluentUI(). This is the application-facing coordination service for named dock panels and tool windows.

Events:

    event EventHandler<DockAreaUpdateEventArgs>? PanelActivated;
    event EventHandler<DockAreaUpdateEventArgs>? PanelDeactivated;
    event EventHandler<DockAreaUpdateEventArgs>? PanelRegistered;
    event EventHandler<DockAreaUpdateEventArgs>? PanelUnregistered;
    event EventHandler<DockAreaUpdateEventArgs>? PanelStateHasChanged;
    event EventHandler<DockAreaUpdateEventArgs>? PanelDockModeChanged;

Methods:

    void ActivatePanel(DockPanel panel);
    void DeactivatePanel(DockPanel panel);
    DockPanel? GetActivePanel(string dockName);
    string[] GetDockNames();
    List<DockPanel> GetRegisteredPanels(string dockName);
    void NotifyStateHasChanged(string dockName);
    void RegisterPanel(DockPanel panel, string dockName);
    void SetDockMode(string dockName, DockMode mode);
    void UnregisterPanel(DockPanel panel);

DockPanel is the panel model, not a standalone Razor widget. DockContainer and DockBar are the visual components. Load the DockPanel component reference for their composition, ownership and mode contracts.

## PropertyEditor extension points

These interfaces are consumer-facing extension points. AddBluentUI() does not register implementations for them; register application-specific implementations only when customizing PropertyEditor type-to-editor mapping.

    Type? GetEditorComponentType(PropertyInfo propertyInfo);
    IReadOnlyList<Type> GetPossibleTypes(Type baseType);

Use the exact interface methods above. Do not assume the provider or registry is automatically populated. See the PropertyEditor component reference for supported extension behavior and editor contracts.
