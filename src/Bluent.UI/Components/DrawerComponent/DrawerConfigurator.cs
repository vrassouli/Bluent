namespace Bluent.UI.Components;

public class DrawerConfigurator
{
    private DrawerPosition _position = DrawerPosition.End;
    private DrawerSize _size = DrawerSize.Small;
    private bool _modal = true;
    private bool _showCloseButton = true;
    private PortalThemeScope? _themeScope;
    private string? _accessibleName;
    private string? _accessibleDescription;
    private string? _closeButtonLabel;
    private string? _returnFocusTargetId;
    private bool _enableModalKeyboard;
    private string? _initialFocusTargetId;

    public DrawerConfigurator SetPosition(DrawerPosition position)
    {
        _position = position;
        return this;
    }

    public DrawerConfigurator SetSize(DrawerSize size)
    {
        _size = size;
        return this;
    }

    public DrawerConfigurator SetModal(bool modal)
    {
        _modal = modal;
        return this;
    }

    public DrawerConfigurator SetCloseButton(bool show)
    {
        _showCloseButton = show;
        return this;
    }

    public DrawerConfigurator SetThemeScope(PortalThemeScope? themeScope)
    {
        _themeScope = themeScope;
        return this;
    }

    /// <summary>Sets the Drawer name and localized label for its icon-only close button.</summary>
    public DrawerConfigurator SetAccessibleDrawer(string name, string closeButtonLabel)
    {
        ArgumentException.ThrowIfNullOrWhiteSpace(name);
        ArgumentException.ThrowIfNullOrWhiteSpace(closeButtonLabel);
        _accessibleName = name;
        _closeButtonLabel = closeButtonLabel;
        return this;
    }

    /// <summary>Sets the Drawer name when the built-in close button is hidden.</summary>
    public DrawerConfigurator SetAccessibleDrawer(string name)
    {
        ArgumentException.ThrowIfNullOrWhiteSpace(name);
        _accessibleName = name;
        _closeButtonLabel = null;
        return this;
    }

    /// <summary>Sets visible explanatory text announced with the Drawer name.</summary>
    public DrawerConfigurator SetAccessibleDescription(string description)
    {
        ArgumentException.ThrowIfNullOrWhiteSpace(description);
        _accessibleDescription = description;
        return this;
    }

    /// <summary>Restores focus to this explicit launcher after the Drawer exits.</summary>
    public DrawerConfigurator SetReturnFocusTargetId(string elementId)
    {
        ArgumentException.ThrowIfNullOrWhiteSpace(elementId);
        _returnFocusTargetId = elementId;
        return this;
    }

    /// <summary>Opts in to modal Tab/Shift+Tab containment, Escape and background inertness.</summary>
    public DrawerConfigurator SetModalKeyboardNavigation(bool enabled = true)
    {
        _enableModalKeyboard = enabled;
        return this;
    }

    /// <summary>Sets a visible focus target inside the named modal Drawer.</summary>
    public DrawerConfigurator SetInitialFocusTargetId(string elementId)
    {
        ArgumentException.ThrowIfNullOrWhiteSpace(elementId);
        _initialFocusTargetId = elementId;
        return this;
    }

    internal DrawerConfiguration Configuration => CreateConfiguration();

    internal DrawerConfiguration CreateConfiguration()
    {
        if (_showCloseButton && !string.IsNullOrWhiteSpace(_accessibleName) &&
            string.IsNullOrWhiteSpace(_closeButtonLabel))
        {
            throw new ArgumentException(
                "A localized close-button label is required while the icon-only close button is visible. Hide the close button or provide its label.");
        }

        var configuration = new DrawerConfiguration(_position, _size, _modal)
        {
            ThemeScope = _themeScope,
            AccessibleName = _accessibleName,
            AccessibleDescription = _accessibleDescription,
            CloseButtonLabel = _closeButtonLabel,
            ReturnFocusTargetId = _returnFocusTargetId,
            EnableModalKeyboard = _enableModalKeyboard,
            InitialFocusTargetId = _initialFocusTargetId
        };

        configuration.ValidateAccessibleBehavior();
        return configuration;
    }

    internal bool ShowCloseButton => _showCloseButton;
}
