using Microsoft.JSInterop;

namespace Bluent.UI.Interops;

internal sealed class NavListKeyboardInterop : IAsyncDisposable
{
    private readonly Lazy<Task<IJSObjectReference>> _moduleTask;
    private IJSObjectReference? _module;

    public NavListKeyboardInterop(IJSRuntime jsRuntime)
    {
        _moduleTask = new(() => jsRuntime.InvokeAsync<IJSObjectReference>(
            "import", "./_content/Bluent.UI/bluent.ui.js").AsTask());
    }

    public async Task<bool> IsFocusWithinAsync(string elementId)
    {
        _module ??= await _moduleTask.Value;
        return await _module.InvokeAsync<bool>("NavListKeyboard.isFocusWithin", elementId);
    }

    public async Task<bool> AttachEscapeHandlerAsync(string elementId, DotNetObjectReference<Bluent.UI.Components.NavList> dotNetReference)
    {
        _module ??= await _moduleTask.Value;
        return await _module.InvokeAsync<bool>("NavListKeyboard.attachEscapeHandler", elementId, dotNetReference);
    }

    public async Task DetachEscapeHandlerAsync(string elementId)
    {
        if (_module is null)
            return;

        await _module.InvokeVoidAsync("NavListKeyboard.detachEscapeHandler", elementId);
    }

    public async ValueTask DisposeAsync()
    {
        if (_module is null)
            return;

        try
        {
            await _module.DisposeAsync();
        }
        catch (JSDisconnectedException)
        {
            // Expected when an InteractiveServer circuit disconnects during teardown.
        }
        finally
        {
            _module = null;
        }
    }
}
