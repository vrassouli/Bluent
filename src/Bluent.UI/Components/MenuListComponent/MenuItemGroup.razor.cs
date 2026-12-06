using Microsoft.AspNetCore.Components;

namespace Bluent.UI.Components;

public partial class MenuItemGroup
{
    [Parameter] public RenderFragment? ChildContent { get; set; }
    [Parameter, EditorRequired] public string Title { get; set; } = default!;

    public override IEnumerable<string> GetClasses()
    {
        yield return "item-group";
    }

    private IEnumerable<KeyValuePair<string, object>> GetGroupAdditionalAttributes()
    {
        return AdditionalAttributes?.Where(attribute =>
            !string.Equals(attribute.Key, "role", StringComparison.OrdinalIgnoreCase) &&
            !string.Equals(attribute.Key, "aria-labelledby", StringComparison.OrdinalIgnoreCase) &&
            !string.Equals(attribute.Key, "id", StringComparison.OrdinalIgnoreCase) &&
            !string.Equals(attribute.Key, "class", StringComparison.OrdinalIgnoreCase) &&
            !string.Equals(attribute.Key, "style", StringComparison.OrdinalIgnoreCase))
            ?? [];
    }
}
