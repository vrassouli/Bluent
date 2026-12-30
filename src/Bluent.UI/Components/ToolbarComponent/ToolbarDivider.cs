using Humanizer;
using Microsoft.AspNetCore.Components.Rendering;

namespace Bluent.UI.Components;

public class ToolbarDivider : OverflowItemComponentBase
{
    protected override void OnAfterRender(bool firstRender)
    {
        // The overflow representation is decorative MenuDivider, not a tooltip trigger.
        // Register inherited tooltip behavior only for the primary toolbar separator.
        if (RenderContext?.RenderOverflowMenuItem == true)
            return;

        base.OnAfterRender(firstRender);
    }

    protected override void RenderOverflowItem(RenderTreeBuilder builder)
    {
        var orientation = Overflow?.Orientation ?? Orientation.Horizontal;
        var separatorOrientation = orientation == Orientation.Vertical ? "horizontal" : "vertical";

        builder.OpenElement(0, "div");
        builder.AddMultipleAttributes(1, GetPrimaryAdditionalAttributes());
        builder.AddAttribute(2, "id", Id);
        builder.AddAttribute(3, "class", string.Join(' ', new[]
        {
            "toolbar-divider",
            Class,
            orientation.ToString().Kebaberize()
        }.Where(value => !string.IsNullOrWhiteSpace(value))));
        builder.AddAttribute(4, "style", GetComponentStyle());
        builder.AddAttribute(5, "role", "separator");
        builder.AddAttribute(6, "aria-orientation", separatorOrientation);
        builder.CloseElement();
    }

    protected override void RenderOverflowMenuItem(RenderTreeBuilder builder)
    {
        builder.OpenComponent<MenuDivider>(0);
        builder.AddAttribute(1, nameof(MenuDivider.Class), Class);
        builder.AddAttribute(2, nameof(MenuDivider.Style), Style);
        builder.AddAttribute(3, nameof(MenuDivider.AdditionalAttributes), GetOverflowAdditionalAttributes());
        builder.CloseComponent();
    }

    private Dictionary<string, object>? GetPrimaryAdditionalAttributes()
    {
        if (AdditionalAttributes is null)
            return null;

        return AdditionalAttributes
            .Where(attribute => !IsReservedAttribute(attribute.Key) &&
                !string.Equals(attribute.Key, "id", StringComparison.OrdinalIgnoreCase) &&
                !string.Equals(attribute.Key, "class", StringComparison.OrdinalIgnoreCase) &&
                !string.Equals(attribute.Key, "style", StringComparison.OrdinalIgnoreCase))
            .ToDictionary(attribute => attribute.Key, attribute => attribute.Value);
    }

    private Dictionary<string, object>? GetOverflowAdditionalAttributes()
    {
        if (AdditionalAttributes is null)
            return null;

        // The primary toolbar node owns the consumer ID. Overflow renders a second
        // representation at the same time, so it must receive its own generated ID.
        return AdditionalAttributes
            .Where(attribute =>
                !string.Equals(attribute.Key, "id", StringComparison.OrdinalIgnoreCase) &&
                !string.Equals(attribute.Key, "class", StringComparison.OrdinalIgnoreCase) &&
                !string.Equals(attribute.Key, "style", StringComparison.OrdinalIgnoreCase))
            .ToDictionary(attribute => attribute.Key, attribute => attribute.Value);
    }

    private static bool IsReservedAttribute(string name)
    {
        return string.Equals(name, "role", StringComparison.OrdinalIgnoreCase) ||
               string.Equals(name, "aria-orientation", StringComparison.OrdinalIgnoreCase) ||
               string.Equals(name, "aria-hidden", StringComparison.OrdinalIgnoreCase) ||
               string.Equals(name, "tabindex", StringComparison.OrdinalIgnoreCase) ||
               string.Equals(name, "contenteditable", StringComparison.OrdinalIgnoreCase) ||
               string.Equals(name, "accesskey", StringComparison.OrdinalIgnoreCase) ||
               name.StartsWith("on", StringComparison.OrdinalIgnoreCase);
    }
}
