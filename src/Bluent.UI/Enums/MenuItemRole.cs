namespace Bluent.UI.Enums;

/// <summary>Defines the semantic interaction model of a menu item.</summary>
public enum MenuItemRole
{
    /// <summary>A command or navigation item that closes its menu when activated.</summary>
    MenuItem,

    /// <summary>A persistent toggle item that exposes aria-checked and keeps the menu open.</summary>
    MenuItemCheckbox,

    /// <summary>A mutually exclusive option that exposes aria-checked and keeps the menu open.</summary>
    MenuItemRadio
}
