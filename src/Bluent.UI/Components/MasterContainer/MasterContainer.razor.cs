using Bluent.Core;
using Microsoft.AspNetCore.Components;

namespace Bluent.UI.Components;

public partial class MasterContainer : BluentComponentBase
{
    private Drawer? _detailsDrawer;

    [Parameter] public RenderFragment? MasterPanel { get; set; }
    [Parameter] public RenderFragment? DetailPanel { get; set; }
    [Parameter] public Breakpoints Breakpoint { get; set; } = Breakpoints.Md;
    [Parameter] public int? MasterWidth { get; set; }
    [Parameter] public string? DrawerHeader { get; set; }
    [Parameter] public bool OpenDetails { get; set; }
    [Parameter] public EventCallback<dynamic?> OnClose { get; set; }

    protected override void OnAfterRender(bool firstRender)
    {
        if (OpenDetails && _detailsDrawer != null)
        {
            _detailsDrawer.Open();
        }

        base.OnAfterRender(firstRender);
    }

    public override IEnumerable<string> GetClasses()
    {
        yield return "master-container";
    }

    private Task HandleDrawerClosed(dynamic? result) => OnClose.InvokeAsync(result);
}
