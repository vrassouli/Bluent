using Bluent.UI.Components;

public class DialogConfiguration
{
    public DialogConfiguration(bool modal = true, DialogSize size = DialogSize.Medium)
    {
        Modal = modal;
        Size = size;
    }

    public bool Modal { get; }
    public DialogSize Size { get; }

    /// <summary>Whether clicking this modal Dialog's own overlay dismisses it. Defaults to true for compatibility.</summary>
    public bool CloseOnOverlayClick { get; init; } = true;

    /// <summary>Experimental #418 opt-in theme context for detached portals.</summary>
    public PortalThemeScope? ThemeScope { get; init; }
    /// <summary>Opt-in accessible name for a v3 owned dialog. Null leaves existing v2 behavior unchanged.</summary>
    public string? AccessibleName { get; init; }
    /// <summary>Localized text alternative for the dismiss icon.</summary>
    public string? CloseButtonLabel { get; init; }
    /// <summary>Optional explicit launcher ID for opt-in focus restoration when the last Dialog closes.</summary>
    public string? ReturnFocusTargetId { get; init; }
    /// <summary>Explicit opt-in v3 modal keyboard navigation. False preserves legacy behavior.</summary>
    public bool EnableModalKeyboard { get; init; }
    /// <summary>Draft #418 opt-in initial focus element ID, scoped to the Dialog subtree.</summary>
    public string? InitialFocusTargetId { get; init; }
    /// <summary>Internal #418 draft: only the standard title-bearing overload owns a verified heading.</summary>
    internal bool UseStandardTitleHeading { get; init; }
    /// <summary>Opt-in visible description announced through Dialog aria-describedby.</summary>
    public string? AccessibleDescription { get; init; }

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

        if (ReturnFocusTargetId is not null && string.IsNullOrWhiteSpace(ReturnFocusTargetId))
            throw new ArgumentException("ReturnFocusTargetId must be nonempty when supplied.", nameof(ReturnFocusTargetId));

        if (InitialFocusTargetId is not null && string.IsNullOrWhiteSpace(InitialFocusTargetId))
            throw new ArgumentException("InitialFocusTargetId must be nonempty when supplied.", nameof(InitialFocusTargetId));

        if (EnableModalKeyboard && (!Modal || string.IsNullOrWhiteSpace(AccessibleName)))
            throw new ArgumentException("Modal keyboard navigation requires Modal=true and an explicit AccessibleName.");
        if (!string.IsNullOrWhiteSpace(InitialFocusTargetId) && string.IsNullOrWhiteSpace(AccessibleName))
            throw new ArgumentException("InitialFocusTargetId requires an explicit AccessibleName.");
    }
}
