using Microsoft.AspNetCore.Components;

namespace Bluent.UI.Components;

public partial class ButtonGroup
{
    /// <summary>
    /// Gets or sets the related controls rendered inside this visual and semantic group.
    /// Each child retains its own interaction, state and keyboard behavior.
    /// </summary>
    [Parameter]
    public RenderFragment? ChildContent { get; set; }

    public override IEnumerable<string> GetClasses()
    {
        yield return "bui-button-group";
    }
}
