using Bluent.UI.Interops;
using Microsoft.AspNetCore.Components;
using Microsoft.JSInterop;

namespace Bluent.UI.Components;

public partial class Toolbar
{
    private ToolbarKeyboardInterop? _keyboardInterop;

    [Inject]
    private IJSRuntime JsRuntime { get; set; } = default!;

    private protected override string OverflowButtonAccessibleName => "More commands";

    public override IEnumerable<string> GetClasses()
    {
        yield return "bui-toolbar";
        yield return Orientation.ToString().ToLowerInvariant();
    }

    protected override async Task OnAfterRenderAsync(bool firstRender)
    {
        await base.OnAfterRenderAsync(firstRender);

        if (!RendererInfo.IsInteractive)
            return;

        if (firstRender)
        {
            _keyboardInterop = new ToolbarKeyboardInterop(JsRuntime);
            await _keyboardInterop.AttachAsync(Id);
        }
        else if (_keyboardInterop is not null)
        {
            await _keyboardInterop.SyncAsync();
        }
    }

    public override async ValueTask DisposeAsync()
    {
        try
        {
            if (_keyboardInterop is not null)
                await _keyboardInterop.DisposeAsync();
        }
        finally
        {
            _keyboardInterop = null;
            await base.DisposeAsync();
        }
    }
}
