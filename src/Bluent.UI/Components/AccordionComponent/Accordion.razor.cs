using Microsoft.AspNetCore.Components;

namespace Bluent.UI.Components;

public partial class Accordion
{
    private readonly List<AccordionPanel> _panels = new();

    [Parameter] public RenderFragment? ChildContent { get; set; }
    [Parameter] public AccordionHeaderAction HeaderAction { get; set; } = AccordionHeaderAction.Expand;
    [Parameter] public bool Multiple { get; set; }

    internal bool ShouldRenderPanelRegion => !Multiple;

    public override IEnumerable<string> GetClasses()
    {
        yield return "bui-accordion";
    }

    protected override void OnParametersSet()
    {
        base.OnParametersSet();

        if (Multiple)
            return;

        var expandedPanels = _panels.Where(x => x.Expanded).ToArray();
        foreach (var expandedPanel in expandedPanels.Skip(1))
            expandedPanel.Collapse();
    }

    internal void Add(AccordionPanel panel)
    {
        if (!Multiple && panel.Expanded)
        {
            foreach (var expandedPanel in _panels.Where(x => x.Expanded).ToArray())
                expandedPanel.Collapse();
        }

        _panels.Add(panel);
    }

    internal void Remove(AccordionPanel panel)
    {
        _panels.Remove(panel);
    }

    internal void OnPanelCollapsing(AccordionPanel panel)
    {
    }

    internal void OnPanelParametersApplied(AccordionPanel panel)
    {
        if (Multiple || !panel.Expanded)
            return;

        foreach (var expandedPanel in _panels.Where(x => x != panel && x.Expanded).ToArray())
            expandedPanel.Collapse();
    }

    internal void OnPanelExpanding(AccordionPanel panel)
    {
        if (Multiple)
            return;

        foreach (var expandedPanel in _panels.Where(x => x != panel && x.Expanded).ToArray())
            expandedPanel.Collapse();
    }
}
