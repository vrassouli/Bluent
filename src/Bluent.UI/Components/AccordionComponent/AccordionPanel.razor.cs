using Microsoft.AspNetCore.Components;

namespace Bluent.UI.Components;

public partial class AccordionPanel
{
    [Parameter] public RenderFragment? ChildContent { get; set; }
    [Parameter] public RenderFragment? HeaderAction { get; set; }
    [Parameter, EditorRequired] public string Header { get; set; } = default!;
    [Parameter] public IconDefinition? HeaderIcon { get; set; }
    [Parameter] public string? PanelClasses { get; set; }
    [Parameter] public bool DeferredLoading { get; set; }
    [Parameter] public bool Expanded { get; set; }
    [Parameter] public string? ExpandedClasses { get; set; }
    [Parameter] public string? CollapsedClasses { get; set; }
    [Parameter] public string? ExpandedHeaderClasses { get; set; }
    [Parameter] public string? CollapsedHeaderClasses { get; set; }
    [Parameter] public int HeadingLevel { get; set; } = 3;
    [Parameter] public EventCallback<bool> ExpandedChanged { get; set; }

    [CascadingParameter] public Accordion Accordion { get; set; } = default!;

    internal string HeaderId => $"{Id}-header";
    internal string PanelId => $"{Id}-panel";
    internal int NormalizedHeadingLevel => Math.Clamp(HeadingLevel, 1, 6);

    protected override void OnInitialized()
    {
        if (Accordion is null)
            throw new InvalidOperationException($"'{nameof(AccordionPanel)}' component should be nested inside a '{nameof(Components.Accordion)}' component.");

        Accordion.Add(this);

        base.OnInitialized();
    }

    protected override void OnParametersSet()
    {
        base.OnParametersSet();
        Accordion.OnPanelParametersApplied(this);
    }

    public override ValueTask DisposeAsync()
    {
        Accordion.Remove(this);

        return base.DisposeAsync();
    }

    public override IEnumerable<string> GetClasses()
    {
        yield return "accordion-panel";

        if (Expanded)
            yield return "expanded";

        if (Expanded && !string.IsNullOrEmpty(ExpandedClasses))
            yield return ExpandedClasses;
        else if (!Expanded && !string.IsNullOrEmpty(CollapsedClasses))
            yield return CollapsedClasses;
    }

    public string GetHeaderClasses()
    {
        var list = new List<string> { "header" };

        if (Expanded && !string.IsNullOrEmpty(ExpandedHeaderClasses))
            list.Add(ExpandedHeaderClasses);
        else if (!Expanded && !string.IsNullOrEmpty(CollapsedHeaderClasses))
            list.Add(CollapsedHeaderClasses);

        return string.Join(" ", list);
    }

    public void Toggle()
    {
        if (Expanded)
            Collapse();
        else
            Expand();
    }

    public void Collapse()
    {
        if (!Expanded)
            return;

        Accordion.OnPanelCollapsing(this);

        Expanded = false;
        InvokeAsync(() => ExpandedChanged.InvokeAsync(Expanded));

        StateHasChanged();
    }

    public void Expand()
    {
        if (Expanded)
            return;

        Accordion.OnPanelExpanding(this);

        Expanded = true;
        InvokeAsync(() => ExpandedChanged.InvokeAsync(Expanded));

        StateHasChanged();
    }

    private string? GetAriaDisabled()
    {
        return Expanded && Accordion.HeaderAction == AccordionHeaderAction.Expand
            ? "true"
            : null;
    }

    private string? GetPanelRole()
    {
        return Accordion.ShouldRenderPanelRegion ? "region" : null;
    }

    private void ClickHandler()
    {
        if (Accordion.HeaderAction == AccordionHeaderAction.Expand)
            Expand();
        else
            Toggle();
    }
}
