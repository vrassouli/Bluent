using Microsoft.JSInterop;

namespace Bluent.UI.Interops;

internal sealed class DockFloatingDismissInterop : IAsyncDisposable
{
    private readonly Lazy<Task<IJSObjectReference>> _moduleTask;
    private IJSObjectReference? _module;
    private string? _attachedDockId;

    public DockFloatingDismissInterop(IJSRuntime jsRuntime)
    {
        _moduleTask = new(() => jsRuntime.InvokeAsync<IJSObjectReference>(
            "import", "./_content/Bluent.UI/bluent.ui.js").AsTask());
    }

    public async Task AttachAsync<TCallback>(
        string dockId,
        string dockName,
        DotNetObjectReference<TCallback> callbackRef,
        bool shouldFocus)
        where TCallback : class
    {
        if (!string.Equals(_attachedDockId, dockId, StringComparison.Ordinal))
        {
            await DetachAsync();
        }

        _module = await _moduleTask.Value;
        _attachedDockId = dockId;
        await _module.InvokeVoidAsync("DockFloatingDismiss.attach", dockId, dockName, callbackRef, shouldFocus);
    }

    public async Task DetachAsync()
    {
        if (_module is null || _attachedDockId is null)
        {
            _attachedDockId = null;
            return;
        }

        var dockId = _attachedDockId;
        _attachedDockId = null;

        try
        {
            await _module.InvokeVoidAsync("DockFloatingDismiss.detach", dockId);
        }
        catch (JSDisconnectedException)
        {
            // Expected when an InteractiveServer circuit disconnects during teardown.
        }
        catch (TaskCanceledException)
        {
            // Renderer shutdown may cancel in-flight interop calls.
        }
    }

    public async ValueTask DisposeAsync()
    {
        await DetachAsync();

        if (_module is not null)
        {
            try
            {
                await _module.DisposeAsync();
            }
            catch (JSDisconnectedException)
            {
                // The module can already be disconnected.
            }
            catch (TaskCanceledException)
            {
                // Ignore cancellation during shutdown.
            }
            finally
            {
                _module = null;
            }
        }
    }
}
