using Bluent.UI.Icons;
using Humanizer;
using Microsoft.AspNetCore.Components;

namespace Bluent.UI.Components;

public partial class Badge
{
    [Parameter] public BadgeAppearance Appearance { get; set; } = BadgeAppearance.Filled;
    [Parameter] public BadgeSize Size { get; set; } = BadgeSize.Medium;
    [Parameter] public BadgeShape Shape { get; set; } = BadgeShape.Circular;
    [Parameter] public BadgeColor Color { get; set; } = BadgeColor.Brand;
    [Parameter] public IconDefinition? Icon { get; set; }
    [Parameter] public string? Text { get; set; }
    [Parameter] public bool DropShadow { get; set; }
    [Parameter] public bool AnimateShadow { get; set; }

    public override IEnumerable<string> GetClasses()
    {
        yield return "bui-badge";
        yield return Appearance.ToString().ToLowerInvariant();
        yield return Size.ToString().Kebaberize();
        yield return Shape.ToString().ToLowerInvariant();
        yield return Color.ToString().ToLowerInvariant();

        if (DropShadow)
        {
            yield return "drop-shadow";

            if (AnimateShadow)
                yield return "animated";
        }
    }

    private Dictionary<string, object>? GetRootAttributes()
    {
        var hasTooltip = TooltipContent is not null || !string.IsNullOrEmpty(Tooltip);
        if (!hasTooltip || AdditionalAttributes?.Keys.Any(
                key => string.Equals(key, "tabindex", StringComparison.OrdinalIgnoreCase)) == true)
        {
            return AdditionalAttributes;
        }

        var attributes = AdditionalAttributes is null
            ? new Dictionary<string, object>()
            : new Dictionary<string, object>(AdditionalAttributes);

        // The inherited tooltip service listens for focus as well as pointer entry.
        // A Badge only needs a sequential tab stop when that focus-triggered tooltip exists.
        attributes["tabindex"] = 0;
        return attributes;
    }
}
