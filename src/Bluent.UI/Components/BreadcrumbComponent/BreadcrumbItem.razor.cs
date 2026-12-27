using Microsoft.AspNetCore.Components;

namespace Bluent.UI.Components;

public partial class BreadcrumbItem
{
    [Parameter, EditorRequired] public string Title { get; set; } = default!;
    [Parameter] public string? Href { get; set; }
    [Parameter] public string? Target { get; set; }
    [Parameter] public IconDefinition? Icon { get; set; }
    [Parameter] public EventCallback OnClick { get; set; }

    private bool IsLink => !string.IsNullOrEmpty(Href);
    private bool IsCurrent => !IsLink && !OnClick.HasDelegate;

    public override IEnumerable<string> GetClasses()
    {
        yield return "item";

        if (IsCurrent)
            yield return "current";
    }

    private Task ClickHandler() => OnClick.InvokeAsync();
}
