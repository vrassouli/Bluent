using Bluent.UI.Interops.Abstractions;
using Microsoft.JSInterop;

namespace Bluent.UI.Interops;

internal sealed class AudioCaptureStartResult
{
    public bool Started { get; set; }
    public string? Reason { get; set; }
}

internal class AudioCaptureInterop : IAsyncDisposable
{
    private readonly Lazy<Task<IJSObjectReference>> _moduleTask;
    private readonly AudioCaptureEventHandler _handler;
    private readonly string _id;
    private readonly string _format;
    private IJSObjectReference? _module;
    private IJSObjectReference? _audioCaptureReference;
    private DotNetObjectReference<AudioCaptureEventHandler>? _handlerReference;
    private bool _disposed;

    private DotNetObjectReference<AudioCaptureEventHandler> HandlerReference
    {
        get
        {
            if (_handlerReference == null)
                _handlerReference = DotNetObjectReference.Create(_handler);
            return _handlerReference;
        }
    }

    public AudioCaptureInterop(AudioCaptureEventHandler handler, IJSRuntime jsRuntime, string id, string format)
    {
        _handler = handler;
        _id = id;
        _format = format;
        _moduleTask = new(() => jsRuntime.InvokeAsync<IJSObjectReference>("import", "./_content/Bluent.UI/bluent.ui.js").AsTask());
    }

    public async ValueTask DisposeAsync()
    {
        if (_disposed) return;
        _disposed = true;
        try
        {
            if (_audioCaptureReference is not null)
            {
                try { await _audioCaptureReference.InvokeVoidAsync("dispose"); }
                catch (JSDisconnectedException) { }
                catch (TaskCanceledException) { }
                catch (ObjectDisposedException) { }
                catch (JSException) { }
                try { await _audioCaptureReference.DisposeAsync(); }
                catch (JSDisconnectedException) { }
                catch (ObjectDisposedException) { }
            }
        }
        finally
        {
            try
            {
                if (_module is not null) await _module.DisposeAsync();
            }
            catch (JSDisconnectedException) { }
            catch (ObjectDisposedException) { }
            finally
            {
                _handlerReference?.Dispose();
                _handlerReference = null;
                _audioCaptureReference = null;
                _module = null;
            }
        }
    }

    public async Task<bool> IsSupportedAsync()
    {
        var instance = await GetAudioCaptureAsync();
        return await instance.InvokeAsync<bool>("isSupported");
    }

    public async Task StopAsync()
    {
        if (!_disposed && _audioCaptureReference is not null)
            await _audioCaptureReference.InvokeVoidAsync("stop");
    }

    public async Task<AudioCaptureStartResult> RecordAsync()
    {
        var instance = await GetAudioCaptureAsync();
        return await instance.InvokeAsync<AudioCaptureStartResult>("record");
    }

    private async Task<IJSObjectReference> GetAudioCaptureAsync()
    {
        var module = await GetModuleAsync();
        if (_audioCaptureReference is null)
        {
            var instance = await module.InvokeAsync<IJSObjectReference>("AudioCapture.create", HandlerReference, _id, _format);
            if (_disposed)
            {
                try { await instance.InvokeVoidAsync("dispose"); }
                catch (JSException) { }
                await instance.DisposeAsync();
                throw new ObjectDisposedException(nameof(AudioCaptureInterop));
            }
            _audioCaptureReference = instance;
        }
        return _audioCaptureReference;
    }

    private async Task<IJSObjectReference> GetModuleAsync()
    {
        ObjectDisposedException.ThrowIf(_disposed, this);
        if (_module is null)
        {
            var module = await _moduleTask.Value;
            if (_disposed)
            {
                await module.DisposeAsync();
                throw new ObjectDisposedException(nameof(AudioCaptureInterop));
            }
            _module = module;
        }
        ObjectDisposedException.ThrowIf(_disposed, this);
        return _module;
    }
}
