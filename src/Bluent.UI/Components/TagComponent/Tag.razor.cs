using Bluent.UI.Components.TagComponent.Resources;
using Microsoft.AspNetCore.Components;
using Microsoft.Extensions.Localization;

namespace Bluent.UI.Components;

public partial class Tag
{
    [Parameter] public string Title { get; set; } = default!;
    [Parameter] public bool Dismissable { get; set; }
    [Parameter] public IconDefinition? Icon { get; set; }
    [Parameter] public EventCallback OnClick { get; set; }
    [Parameter] public EventCallback OnDismiss { get; set; }

    /// <summary>
    /// Gets or sets the accessible name for the dismiss action.
    /// When omitted, a localized name containing <see cref="Title"/> is used.
    /// </summary>
    [Parameter] public string? DismissButtonAriaLabel { get; set; }

    [Inject] private IStringLocalizer<TagResources> Localizer { get; set; } = default!;

    private bool IsInteractionTag => OnClick.HasDelegate && Dismissable;
    private bool IsSingleActionTag => OnClick.HasDelegate ^ Dismissable;
    private bool IsDismissAction => Dismissable && !OnClick.HasDelegate;

    public override IEnumerable<string> GetClasses()
    {
        yield return "bui-tag";

        if (IsDisabled)
            yield return "disabled";

        if (IsInteractionTag)
            yield return "interaction";
    }

    private Dictionary<string, object>? GetRootAttributes(bool nativeFocusableRoot = false)
    {
        var hasTooltip = TooltipContent is not null || !string.IsNullOrEmpty(Tooltip);
        var hasExplicitTabIndex = AdditionalAttributes?.Keys.Any(
            key => string.Equals(key, "tabindex", StringComparison.OrdinalIgnoreCase)) == true;

        if (!hasTooltip || nativeFocusableRoot || hasExplicitTabIndex)
            return AdditionalAttributes;

        // The inherited tooltip service listens for focus on the root element.
        // Static and split-action roots need a tab stop; a single-action native button does not.
        var attributes = AdditionalAttributes is null
            ? new Dictionary<string, object>()
            : new Dictionary<string, object>(AdditionalAttributes);

        attributes["tabindex"] = 0;
        return attributes;
    }

    private Dictionary<string, object>? GetSingleActionAttributes()
    {
        var attributes = GetRootAttributes(nativeFocusableRoot: true);

        if (!IsDismissAction)
            return attributes;

        var result = attributes is null
            ? new Dictionary<string, object>()
            : new Dictionary<string, object>(attributes);

        result["aria-label"] = GetDismissButtonAccessibleName();
        result["title"] = GetDismissButtonAccessibleName();
        return result;
    }
    private string GetDismissButtonAccessibleName()
    {
        if (!string.IsNullOrWhiteSpace(DismissButtonAriaLabel))
            return DismissButtonAriaLabel;

        return string.IsNullOrWhiteSpace(Title)
            ? Localizer["Dismiss"].Value
            : Localizer["DismissTag", Title].Value;
    }

    internal Task HandlePrimaryAction()
        => IsDisabled || !OnClick.HasDelegate
            ? Task.CompletedTask
            : OnClick.InvokeAsync();

    internal Task HandleDismiss()
        => IsDisabled || !Dismissable || !OnDismiss.HasDelegate
            ? Task.CompletedTask
            : OnDismiss.InvokeAsync();

    private Task HandleSingleAction()
        => IsDismissAction ? HandleDismiss() : HandlePrimaryAction();
}
