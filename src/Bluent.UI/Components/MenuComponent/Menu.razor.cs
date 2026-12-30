using Microsoft.AspNetCore.Components;

namespace Bluent.UI.Components;

public partial class Menu
{
    [Parameter, EditorRequired] public RenderFragment Trigger { get; set; } = default!;
    [Parameter, EditorRequired] public RenderFragment Items { get; set; } = default!;
    [Parameter] public Placement Placement { get; set; } = Placement.Bottom;

    public override IEnumerable<string> GetClasses()
    {
        yield return "bui-menu";
    }

    private string GetMenuStyle()
    {
        // Preserve the component's host identity/Tooltip lifecycle without adding
        // an extra layout box around the trigger or changing existing consumers.
        return string.IsNullOrWhiteSpace(Style)
            ? "display: contents;"
            : $"display: contents; {Style}";
    }

    private string? GetMenuListAriaLabel()
    {
        var explicitLabel = GetAttribute("aria-label");
        if (!string.IsNullOrWhiteSpace(explicitLabel))
            return explicitLabel;

        return string.IsNullOrWhiteSpace(GetMenuListAriaLabelledBy()) ? "Menu" : null;
    }

    private string? GetMenuListAriaLabelledBy() => GetAttribute("aria-labelledby");

    private string? GetAttribute(string name)
    {
        if (AdditionalAttributes is null)
            return null;

        var match = AdditionalAttributes.FirstOrDefault(attribute =>
            string.Equals(attribute.Key, name, StringComparison.OrdinalIgnoreCase));
        return match.Key is null ? null : Convert.ToString(match.Value);
    }

    private IEnumerable<KeyValuePair<string, object>> GetMenuAdditionalAttributes()
    {
        return AdditionalAttributes?.Where(attribute =>
            !string.Equals(attribute.Key, "id", StringComparison.OrdinalIgnoreCase) &&
            !string.Equals(attribute.Key, "class", StringComparison.OrdinalIgnoreCase) &&
            !string.Equals(attribute.Key, "style", StringComparison.OrdinalIgnoreCase) &&
            !string.Equals(attribute.Key, "role", StringComparison.OrdinalIgnoreCase) &&
            !string.Equals(attribute.Key, "aria-label", StringComparison.OrdinalIgnoreCase) &&
            !string.Equals(attribute.Key, "aria-labelledby", StringComparison.OrdinalIgnoreCase))
            ?? [];
    }
}
