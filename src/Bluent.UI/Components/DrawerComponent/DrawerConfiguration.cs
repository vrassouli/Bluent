namespace Bluent.UI.Components;

public class DrawerConfiguration
{
    public DrawerConfiguration(
        DrawerPosition position = DrawerPosition.End,
        DrawerSize size = DrawerSize.Small,
        bool modal = true)
    {
        Position = position;
        Size = size;
        Modal = modal;
    }

    public DrawerPosition Position { get; }
    public DrawerSize Size { get; }
    public bool Modal { get; }

    /// <summary>Optional theme snapshot for the service-owned Drawer wrapper.</summary>
    public PortalThemeScope? ThemeScope { get; init; }

    /// <summary>Explicit accessible name for this Drawer. Null preserves existing rendering.</summary>
    public string? AccessibleName { get; init; }

    /// <summary>Visible explanatory text announced with the Drawer name.</summary>
    public string? AccessibleDescription { get; init; }

    /// <summary>Localized accessible name for the icon-only dismiss action.</summary>
    public string? CloseButtonLabel { get; init; }

    /// <summary>Explicit launcher ID restored after this Drawer closes.</summary>
    public string? ReturnFocusTargetId { get; init; }

    /// <summary>Opt in to Tab containment, Escape dismissal and background inertness for a modal Drawer.</summary>
    public bool EnableModalKeyboard { get; init; }

    /// <summary>Visible focus target ID, scoped to this Drawer. Requires a named modal Drawer.</summary>
    public string? InitialFocusTargetId { get; init; }
internal void ValidateAccessibleBehavior()
    {
        if (AccessibleName is not null && string.IsNullOrWhiteSpace(AccessibleName))
            throw new ArgumentException("AccessibleName must be nonempty when supplied.", nameof(AccessibleName));

        if (AccessibleDescription is not null)
        {
            if (string.IsNullOrWhiteSpace(AccessibleDescription))
                throw new ArgumentException("AccessibleDescription must be nonempty when supplied.", nameof(AccessibleDescription));

            if (string.IsNullOrWhiteSpace(AccessibleName))
                throw new ArgumentException("AccessibleDescription requires an explicit AccessibleName.", nameof(AccessibleDescription));
        }

        if (CloseButtonLabel is not null && string.IsNullOrWhiteSpace(CloseButtonLabel))
            throw new ArgumentException("CloseButtonLabel must be nonempty when supplied.", nameof(CloseButtonLabel));

        if (ReturnFocusTargetId is not null && string.IsNullOrWhiteSpace(ReturnFocusTargetId))
            throw new ArgumentException("ReturnFocusTargetId must be nonempty when supplied.", nameof(ReturnFocusTargetId));

        if (InitialFocusTargetId is not null && string.IsNullOrWhiteSpace(InitialFocusTargetId))
            throw new ArgumentException("InitialFocusTargetId must be nonempty when supplied.", nameof(InitialFocusTargetId));

        if (EnableModalKeyboard && (!Modal || string.IsNullOrWhiteSpace(AccessibleName)))
            throw new ArgumentException("Modal keyboard navigation requires Modal=true and an explicit AccessibleName.");

        if (!string.IsNullOrWhiteSpace(InitialFocusTargetId) &&
            (!Modal || string.IsNullOrWhiteSpace(AccessibleName)))
        {
            throw new ArgumentException("InitialFocusTargetId requires Modal=true and an explicit AccessibleName.");
        }
    }
}
