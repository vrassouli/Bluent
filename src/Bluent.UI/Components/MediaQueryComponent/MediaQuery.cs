using Bluent.UI.Interops;
using Microsoft.AspNetCore.Components;
using Microsoft.JSInterop;
using Bluent.UI.Services.Abstractions;

namespace Bluent.UI.Components;

/// <summary>Observes the active Bluent viewport breakpoint.</summary>
public class MediaQuery : ComponentBase, IAsyncDisposable
{
    private MediaQueryInterop? _interop;
    private Breakpoints? _currentBreakpoint;
    private bool _disposed;

    [Inject] public IDomHelper DomHelper { get; set; } = null!;

    [Inject] private IJSRuntime JsRuntime { get; set; } = default!;

    /// <summary>Raised after the initial interactive breakpoint is resolved and whenever it changes.</summary>
    [Parameter] public EventCallback<Breakpoints> OnChange { get; set; }

    protected override async Task OnAfterRenderAsync(bool firstRender)
    {
        if (firstRender && RendererInfo.IsInteractive && !_disposed)
        {
            _interop = new MediaQueryInterop(this, JsRuntime);
            await _interop.InitializeAsync();
        }

        await base.OnAfterRenderAsync(firstRender);
    }

    internal Task HandleBreakpointChangedAsync(int breakpointValue)
    {
        if (_disposed || !Enum.IsDefined(typeof(Breakpoints), breakpointValue))
            return Task.CompletedTask;

        var breakpoint = (Breakpoints)breakpointValue;
        return InvokeAsync(async () =>
        {
            if (_disposed || _currentBreakpoint == breakpoint)
                return;

            _currentBreakpoint = breakpoint;
            await OnChange.InvokeAsync(breakpoint);
        });
    }

    async ValueTask IAsyncDisposable.DisposeAsync()
    {
        if (_disposed)
            return;

        _disposed = true;
        try
        {
            if (_interop is not null)
                await _interop.DisposeAsync();
        }
        finally
        {
            _interop = null;
        }
    }
}
