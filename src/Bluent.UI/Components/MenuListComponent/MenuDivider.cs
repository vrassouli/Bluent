using Microsoft.AspNetCore.Components.Rendering;

namespace Bluent.UI.Components;

public class MenuDivider : BluentUiComponentBase
{
    public override IEnumerable<string> GetClasses()
    {
        yield return "menu-divider";
    }

    protected override void BuildRenderTree(RenderTreeBuilder builder)
    {
        builder.OpenElement(0, "div");
        builder.AddMultipleAttributes(2, GetDividerAttributes());
        builder.AddAttribute(3, "id", Id);
        builder.AddAttribute(4, "class", GetComponentClass());
        builder.AddAttribute(5, "style", Style);
        builder.AddAttribute(6, "aria-hidden", "true");
        builder.CloseElement();
    }

    private IEnumerable<KeyValuePair<string, object>>? GetDividerAttributes()
    {
        if (AdditionalAttributes is null)
            return null;

        return AdditionalAttributes.Where(attribute => !IsReservedAttribute(attribute.Key));
    }

    private static bool IsReservedAttribute(string name)
    {
        return string.Equals(name, "role", StringComparison.OrdinalIgnoreCase) ||
               string.Equals(name, "tabindex", StringComparison.OrdinalIgnoreCase) ||
               string.Equals(name, "aria-hidden", StringComparison.OrdinalIgnoreCase) ||
               string.Equals(name, "contenteditable", StringComparison.OrdinalIgnoreCase) ||
               string.Equals(name, "accesskey", StringComparison.OrdinalIgnoreCase) ||
               name.StartsWith("on", StringComparison.OrdinalIgnoreCase);
    }
}