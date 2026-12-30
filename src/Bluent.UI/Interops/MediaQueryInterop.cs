using Bluent.UI.Components;
using Microsoft.JSInterop;

namespace Bluent.UI.Interops;

internal sealed class MediaQueryInterop : IAsyncDisposable
{
    private readonly Lazy<Task<IJSObjectReference>> _moduleTask;
    private readonly DotNetObjectReference<CallbackTarget> _callbackReference;
    private Task? _initializationTask;
    private IJSObjectReference? _module;
    private IJSObjectReference? _observer;
    private bool _disposed;

    public MediaQueryInterop(MediaQuery callback, IJSRuntime jsRuntime)
    {
        _callbackReference = DotNetObjectReference.Create(new CallbackTarget(callback));
        _moduleTask = new(() => jsRuntime.InvokeAsync<IJSObjectReference>(
            "import", "./_content/Bluent.UI/bluent.ui.js").AsTask());
    }

    public Task InitializeAsync()
    {
        if (_disposed)
            return Task.CompletedTask;

        return _initializationTask ??= InitializeCoreAsync();
    }

    private async Task InitializeCoreAsync()
    {
        _module = await _moduleTask.Value;
        if (_disposed)
            return;

        _observer = await _module.InvokeAsync<IJSObjectReference>(
            "MediaQueryObserver.create", _callbackReference);

        if (_disposed)
            await DisposeObserverAsync();
    }

    public async ValueTask DisposeAsync()
    {
        if (_disposed)
            return;

        _disposed = true;
        try
        {
            if (_initializationTask is not null)
            {
                try
                {
                    await _initializationTask;
                }
                catch (JSDisconnectedException)
                {
                    // The InteractiveServer circuit may have gone away during import.
                }
            }

            await DisposeObserverAsync();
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
                // The InteractiveServer circuit may already be gone.
            }
            finally
            {
                _callbackReference.Dispose();
                _observer = null;
                _module = null;
            }
        }
    }


    private sealed class CallbackTarget
    {
        private readonly MediaQuery _component;

        public CallbackTarget(MediaQuery component) => _component = component;

        [JSInvokable]
        public Task OnBreakpointChangedAsync(int breakpointValue)
            => _component.HandleBreakpointChangedAsync(breakpointValue);
    }

    private async ValueTask DisposeObserverAsync()
    {
        if (_observer is null)
            return;

        try
        {
            await _observer.InvokeVoidAsync("dispose");
        }
        catch (JSDisconnectedException)
        {
            // Browser listeners are no longer reachable after circuit loss.
        }
        finally
        {
            try
            {
                await _observer.DisposeAsync();
            }
            catch (JSDisconnectedException)
            {
                // The JS object proxy may already be disconnected.
            }
            finally
            {
                _observer = null;
            }
        }
    }
}
