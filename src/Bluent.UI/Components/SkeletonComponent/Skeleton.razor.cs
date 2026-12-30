using Humanizer;
using Microsoft.AspNetCore.Components;

namespace Bluent.UI.Components;

public partial class Skeleton
{
    private static readonly HashSet<string> ReservedAttributes = new(StringComparer.OrdinalIgnoreCase)
    {
        "aria-hidden",
        "aria-live",
        "aria-busy",
        "role",
        "tabindex"
    };

    [Parameter] public SkeletonShape Shape { get; set; } = SkeletonShape.Rectangle;

    [Parameter] public SkeletonAnimation Animation { get; set; } = SkeletonAnimation.Wave;

    private IReadOnlyDictionary<string, object>? SafeAdditionalAttributes =>
        AdditionalAttributes?
            .Where(attribute => !ReservedAttributes.Contains(attribute.Key))
            .ToDictionary(attribute => attribute.Key, attribute => attribute.Value, StringComparer.OrdinalIgnoreCase);

    public override IEnumerable<string> GetClasses()
    {
        yield return "bui-skeleton";

        if (Shape != SkeletonShape.Rectangle)
            yield return Shape.ToString().Kebaberize();

        yield return Animation.ToString().Kebaberize();
    }
}
