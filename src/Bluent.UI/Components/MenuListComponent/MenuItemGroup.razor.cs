using Microsoft.AspNetCore.Components;

namespace Bluent.UI.Components;

public partial class MenuItemGroup
{
    private static readonly HashSet<string> ReservedGroupAttributes = new(StringComparer.OrdinalIgnoreCase)
    {
        "id", "class", "style", "role", "aria-label", "aria-labelledby", "aria-hidden",
        "tabindex", "contenteditable", "accesskey"
    };

    [Parameter] public RenderFragment? ChildContent { get; set; }
    [Parameter, EditorRequired] public string Title { get; set; } = default!;

    private string TitleId => $"{Id}-title";

    public override IEnumerable<string> GetClasses()
    {
        yield return "item-group";
    }

    private IEnumerable<KeyValuePair<string, object>>? GetGroupAttributes()
    {
        if (AdditionalAttributes is null)
            return null;

        return AdditionalAttributes.Where(attribute =>
            !ReservedGroupAttributes.Contains(attribute.Key) &&
            !attribute.Key.StartsWith("on", StringComparison.OrdinalIgnoreCase));
    }
}
