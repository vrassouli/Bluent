namespace Bluent.UI.Interops.Abstractions;

internal interface IAudioCaptureEventHandler
{
    Task OnAudioCaptured(byte[] buffer);
    Task OnAudioCaptureError(string reason);
}
