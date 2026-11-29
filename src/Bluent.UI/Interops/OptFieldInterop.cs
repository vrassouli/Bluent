using Microsoft.JSInterop;

namespace Bluent.UI.Interops;

internal class OptFieldInterop : IAsyncDisposable
{
    private readonly Lazy<Task<IJSObjectReference>> _moduleTask;
    private IJSObjectReference? _module;
    private IJSObjectReference? _reference;
    private bool _disposed;

    public OptFieldInterop(IJSRuntime jsRuntime)
    {
        _moduleTask = new(() =>
            jsRuntime.InvokeAsync<IJSObjectReference>("import", "./_content/Bluent.UI/bluent.ui.js").AsTask());
    }

    public async ValueTask DisposeAsync()
    {
        if (_disposed)
            return;

        _disposed = true;

        try
        {
            if (_reference is not null)
            {
                try
                {
                    await _reference.InvokeVoidAsync("dispose");
                }
                catch (JSDisconnectedException)
                {
                    // Expected when the interactive circuit ends during cleanup.
                }
                catch (TaskCanceledException)
                {
                    // Expected during shutdown/navigation cancellation.
                }
                catch (ObjectDisposedException)
                {
                    // Reference already disposed.
                }

                await _reference.DisposeAsync();
            }
        }
        catch (JSDisconnectedException)
        {
            // Expected when the circuit ends during cleanup.
        }
        catch (ObjectDisposedException)
        {
            // Reference already disposed.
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
                // Module may already be disconnected.
            }
            catch (ObjectDisposedException)
            {
                // Module already disposed.
            }
            finally
            {
                _reference = null;
                _module = null;
            }
        }
    }

    public async Task InitializeAsync(string id)
    {
        if (_disposed)
            return;

        try
        {
            var module = await GetModuleAsync();
            if (!_disposed && module is not null)
                await module.InvokeVoidAsync("init", id);
        }
        catch (JSDisconnectedException)
        {
            // Expected if the interactive circuit closes during initialization.
        }
    }

    public async Task SyncAsync()
    {
        if (_disposed || _reference is null)
            return;

        try
        {
            await _reference.InvokeVoidAsync("sync");
        }
        catch (JSDisconnectedException)
        {
            // Expected if the interactive circuit closes during sync.
        }
    }

    private async Task<IJSObjectReference?> GetModuleAsync()
    {
        if (_disposed)
            return null;

        _module ??= await _moduleTask.Value;
        if (_disposed)
            return null;

        _reference ??= await _module.InvokeAsync<IJSObjectReference>("OtpField.create");
        return _reference;
    }
}
