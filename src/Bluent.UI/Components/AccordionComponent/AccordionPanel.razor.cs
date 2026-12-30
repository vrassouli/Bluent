using Microsoft.AspNetCore.Components;
using Microsoft.AspNetCore.Components.Web;
using Microsoft.JSInterop;

namespace Bluent.UI.Components;

public partial class AccordionPanel
{
    private ElementReference _headerButton;
    private bool _panelHasFocus;
    private bool _restoreHeaderFocusAfterCollapse;
    private bool _hasObservedExpanded;
    private bool _lastObservedExpanded;

    [Parameter] public RenderFragment? ChildContent { get; set; }
    [Parameter] public RenderFragment? HeaderAction { get; set; }
    [Parameter, EditorRequired] public string Header { get; set; } = default!;
    [Parameter] public IconDefinition? HeaderIcon { get; set; }
    [Parameter] public string? PanelClasses { get; set; }
    [Parameter] public bool DeferredLoading { get; set; }
    [Parameter] public bool Disabled { get; set; }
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

        if (_hasObservedExpanded && _lastObservedExpanded && !Expanded)
            QueueHeaderFocusRestore();

        _lastObservedExpanded = Expanded;
        _hasObservedExpanded = true;
        Accordion.OnPanelParametersApplied(this);
    }

    protected override async Task OnAfterRenderAsync(bool firstRender)
    {
        if (_restoreHeaderFocusAfterCollapse)
        {
            _restoreHeaderFocusAfterCollapse = false;

            try
            {
                await _headerButton.FocusAsync(preventScroll: true);
            }
            catch (JSDisconnectedException)
            {
                // Interactive Server may disconnect between the state change and focus restoration.
            }
        }

        await base.OnAfterRenderAsync(firstRender);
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
        QueueHeaderFocusRestore();

        Expanded = false;
        _lastObservedExpanded = false;
        _hasObservedExpanded = true;
        InvokeAsync(() => ExpandedChanged.InvokeAsync(Expanded));

        StateHasChanged();
    }

    public void Expand()
    {
        if (Expanded)
            return;

        Accordion.OnPanelExpanding(this);

        Expanded = true;
        _lastObservedExpanded = true;
        _hasObservedExpanded = true;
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
        if (Disabled)
            return;

        if (Accordion.HeaderAction == AccordionHeaderAction.Expand)
            Expand();
        else
            Toggle();
    }

    private void OnPanelFocusIn(FocusEventArgs _)
    {
        _panelHasFocus = true;
    }

    private void OnPanelFocusOut(FocusEventArgs _)
    {
        _panelHasFocus = false;
    }

    private void QueueHeaderFocusRestore()
    {
        if (!_panelHasFocus)
            return;

        _panelHasFocus = false;
        _restoreHeaderFocusAfterCollapse = true;
    }
}
