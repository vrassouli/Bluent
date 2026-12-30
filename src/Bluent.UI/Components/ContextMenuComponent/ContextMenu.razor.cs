using Microsoft.AspNetCore.Components;

namespace Bluent.UI.Components;

public partial class ContextMenu
{
    private Popover? _popover;

    [Parameter, EditorRequired]
    public RenderFragment ChildContent { get; set; } = default!;

    [Parameter, EditorRequired]
    public RenderFragment Items { get; set; } = default!;

    public override IEnumerable<string> GetClasses()
    {
        yield return "bui-context-menu";
    }

    protected override void OnAfterRender(bool firstRender)
    {
        if (firstRender)
            _popover?.SetContextMenuTrigger(this);

        base.OnAfterRender(firstRender);
    }

    private string GetHostStyle()
    {
        return string.IsNullOrWhiteSpace(Style)
            ? "display: contents;"
            : $"display: contents; {Style}";
    }

    private string? GetMenuListAriaLabel()
    {
        var explicitLabel = GetAttribute("aria-label");
        if (!string.IsNullOrWhiteSpace(explicitLabel))
            return explicitLabel;

        return string.IsNullOrWhiteSpace(GetMenuListAriaLabelledBy())
            ? "Context menu"
            : null;
    }

    private string? GetMenuListAriaLabelledBy() => string.IsNullOrWhiteSpace(GetAttribute("aria-label")) ? GetAttribute("aria-labelledby") : null;

    private string? GetAttribute(string name)
    {
        if (AdditionalAttributes is null)
            return null;

        var match = AdditionalAttributes.FirstOrDefault(attribute =>
            string.Equals(attribute.Key, name, StringComparison.OrdinalIgnoreCase));
        return match.Key is null ? null : Convert.ToString(match.Value);
    }

    private IEnumerable<KeyValuePair<string, object>> GetContextMenuAttributes()
    {
        return AdditionalAttributes?.Where(attribute =>
            !string.Equals(attribute.Key, "id", StringComparison.OrdinalIgnoreCase) &&
            !string.Equals(attribute.Key, "class", StringComparison.OrdinalIgnoreCase) &&
            !string.Equals(attribute.Key, "style", StringComparison.OrdinalIgnoreCase) &&
            !string.Equals(attribute.Key, "role", StringComparison.OrdinalIgnoreCase) &&
            !string.Equals(attribute.Key, "tabindex", StringComparison.OrdinalIgnoreCase) &&
            !string.Equals(attribute.Key, "aria-haspopup", StringComparison.OrdinalIgnoreCase) &&
            !string.Equals(attribute.Key, "aria-expanded", StringComparison.OrdinalIgnoreCase) &&
            !string.Equals(attribute.Key, "aria-controls", StringComparison.OrdinalIgnoreCase) &&
            !string.Equals(attribute.Key, "aria-label", StringComparison.OrdinalIgnoreCase) &&
            !string.Equals(attribute.Key, "aria-labelledby", StringComparison.OrdinalIgnoreCase))
            ?? [];
    }
}