using Humanizer;
using Microsoft.AspNetCore.Components.Rendering;

namespace Bluent.UI.Components;

public class ToolbarDivider : OverflowItemComponentBase
{
    protected override void RenderOverflowItem(RenderTreeBuilder builder)
    {
        var isHorizontal = Overflow?.Orientation != Orientation.Vertical;

        builder.OpenElement(0, "div");
        builder.AddAttribute(1, "class", $"toolbar-divider {Overflow?.Orientation.ToString().Kebaberize()}");
        builder.AddAttribute(2, "role", "separator");
        builder.AddAttribute(3, "aria-orientation", isHorizontal ? "vertical" : "horizontal");
        builder.CloseElement();
    }

    protected override void RenderOverflowMenuItem(RenderTreeBuilder builder)
    {
        builder.OpenComponent<MenuDivider>(0);
        builder.CloseComponent();
    }
}
