using Microsoft.JSInterop;

namespace Bluent.UI.Interops;

internal sealed class ToolbarKeyboardInterop : IAsyncDisposable
{
    private readonly Lazy<Task<IJSObjectReference>> _moduleTask;
    private IJSObjectReference? _module;
    private string? _elementId;

    public ToolbarKeyboardInterop(IJSRuntime jsRuntime)
    {
        _moduleTask = new(() => jsRuntime.InvokeAsync<IJSObjectReference>(
            "import", "./_content/Bluent.UI/bluent.ui.js").AsTask());
    }

    public async Task AttachAsync(string elementId)
    {
        _elementId = elementId;
        _module = await _moduleTask.Value;
        await _module.InvokeVoidAsync("ToolbarKeyboard.attach", elementId);
    }

    public async Task SyncAsync()
    {
        if (_module is not null && _elementId is not null)
            await _module.InvokeVoidAsync("ToolbarKeyboard.sync", _elementId);
    }

    public async ValueTask DisposeAsync()
    {
        try
        {
            if (_module is not null && _elementId is not null)
                await _module.InvokeVoidAsync("ToolbarKeyboard.detach", _elementId);
        }
        catch (JSDisconnectedException)
        {
            // Expected when an InteractiveServer circuit disconnects during teardown.
        }
        finally
        {
            try
            {
                if (_module is not null)
                    await _module.DisposeAsync();
            }
            catch (JSDisconnectedException)
            {
                // The module can already be disconnected.
            }
            finally
            {
                _module = null;
                _elementId = null;
            }
        }
    }
}
