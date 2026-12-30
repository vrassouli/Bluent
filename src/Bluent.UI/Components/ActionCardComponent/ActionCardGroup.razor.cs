using Microsoft.AspNetCore.Components;

namespace Bluent.UI.Components;

public partial class ActionCardGroup
{
    [Parameter] public RenderFragment? ChildContent { get; set; }

    public override IEnumerable<string> GetClasses()
    {
        yield return "bui-action-card-group";
    }

    private IEnumerable<KeyValuePair<string, object>>? GetRootAttributes()
    {
        if (AdditionalAttributes is null)
            return null;

        return AdditionalAttributes.Where(attribute =>
            !string.Equals(attribute.Key, "id", StringComparison.OrdinalIgnoreCase) &&
            !string.Equals(attribute.Key, "class", StringComparison.OrdinalIgnoreCase) &&
            !string.Equals(attribute.Key, "style", StringComparison.OrdinalIgnoreCase) &&
            !string.Equals(attribute.Key, "role", StringComparison.OrdinalIgnoreCase));
    }
}
