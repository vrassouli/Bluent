using Bluent.UI.Interops.Abstractions;
using Microsoft.JSInterop;

namespace Bluent.UI.Interops;

/// <summary>Internal JS callback boundary; keeps interop-only methods off the public component API.</summary>
internal sealed class AudioCaptureEventHandler : IAudioCaptureEventHandler
{
    private readonly Func<byte[], Task> _onCaptured;
    private readonly Func<string, Task> _onError;

    public AudioCaptureEventHandler(Func<byte[], Task> onCaptured, Func<string, Task> onError)
    {
        _onCaptured = onCaptured;
        _onError = onError;
    }

    [JSInvokable]
    public Task OnAudioCaptured(byte[] buffer) => _onCaptured(buffer);

    [JSInvokable]
    public Task OnAudioCaptureError(string reason) => _onError(reason);
}
