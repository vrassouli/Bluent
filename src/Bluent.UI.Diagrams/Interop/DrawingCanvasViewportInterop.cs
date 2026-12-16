using Microsoft.AspNetCore.Components;
using Microsoft.JSInterop;

namespace Bluent.UI.Diagrams.Interop;

internal sealed class DrawingCanvasViewportInterop : IAsyncDisposable
{
    private readonly Lazy<Task<IJSObjectReference>> _moduleTask;
    private readonly DotNetObjectReference<CallbackTarget> _callbackReference;
    private IJSObjectReference? _module;
    private IJSObjectReference? _observer;
    private bool _disposed;

    public DrawingCanvasViewportInterop(IJSRuntime jsRuntime, Func<double, double, Task> onViewportResized)
    {
        ArgumentNullException.ThrowIfNull(jsRuntime);
        ArgumentNullException.ThrowIfNull(onViewportResized);
        _callbackReference = DotNetObjectReference.Create(new CallbackTarget(onViewportResized));
        _moduleTask = new(() => jsRuntime.InvokeAsync<IJSObjectReference>(
            "import", "./_content/Bluent.UI.Diagrams/fitToViewport.js").AsTask());
    }

    public async ValueTask<ViewportSize> GetViewportSizeAsync(ElementReference element)
    {
        var module = await GetModuleAsync();
        return await module.InvokeAsync<ViewportSize>("getViewportSize", element);
    }

    public async ValueTask ObserveAsync(ElementReference element)
    {
        if (_disposed || _observer is not null)
            return;

        var module = await GetModuleAsync();
        if (_disposed)
            return;

        _observer = await module.InvokeAsync<IJSObjectReference>("observeViewport", element, _callbackReference);
        if (_disposed)
            await DisposeObserverAsync();
    }

    private async Task<IJSObjectReference> GetModuleAsync()
    {
        if (_disposed)
            throw new ObjectDisposedException(nameof(DrawingCanvasViewportInterop));

        var module = await _moduleTask.Value;
        if (_disposed)
        {
            try
            {
                await module.DisposeAsync();
            }
            catch (JSDisconnectedException)
            {
                // The circuit may have closed while the import was completing.
            }

            throw new ObjectDisposedException(nameof(DrawingCanvasViewportInterop));
        }

        _module ??= module;
        return _module;
    }

    public async ValueTask DisposeAsync()
    {
        if (_disposed)
            return;

        _disposed = true;
        try
        {
            await DisposeObserverAsync();
        }
        finally
        {
            try
            {
                var module = _module;
                _module = null;
                if (module is null && _moduleTask.IsValueCreated)
                {
                    try
                    {
                        module = await _moduleTask.Value;
                    }
                    catch (JSDisconnectedException)
                    {
                        // Import could not complete because the circuit already closed.
                    }
                    catch (ObjectDisposedException)
                    {
                        // The JS runtime was already disposed.
                    }
                }

                if (module is not null)
                    await module.DisposeAsync();
            }
            catch (JSDisconnectedException)
            {
                // The InteractiveServer circuit may already be gone.
            }
            catch (ObjectDisposedException)
            {
                // The JS runtime may already have been disposed.
            }
            finally
            {
                _callbackReference.Dispose();
                _observer = null;
                _module = null;
            }
        }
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
        catch (ObjectDisposedException)
        {
            // The JS proxy may already be disposed.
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
            catch (ObjectDisposedException)
            {
                // The JS proxy may already be disposed.
            }
            finally
            {
                _observer = null;
            }
        }
    }

    private sealed class CallbackTarget
    {
        private readonly Func<double, double, Task> _onViewportResized;

        public CallbackTarget(Func<double, double, Task> onViewportResized)
            => _onViewportResized = onViewportResized;

        [JSInvokable]
        public Task OnViewportResizedAsync(double width, double height)
            => _onViewportResized(width, height);
    }
}

internal sealed class ViewportSize
{
    public double Width { get; init; }
    public double Height { get; init; }
}
