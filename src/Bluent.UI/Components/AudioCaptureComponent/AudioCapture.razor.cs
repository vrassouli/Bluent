using Bluent.UI.Components.AudioCaptureComponent.Resources;
using Bluent.UI.Interops;
using Microsoft.AspNetCore.Components;
using Microsoft.JSInterop;

namespace Bluent.UI.Components;

public partial class AudioCapture : IAsyncDisposable
{
    private bool _recording;
    private bool _isSupported = true;
    private bool _disposed;
    private string _statusMessage = string.Empty;
    private AudioCaptureInterop _interop = default!;

    [Parameter] public string? Text { get; set; }
    [Parameter] public IconDefinition Icon { get; set; } = FluentIcons.Mic;
    [Parameter] public string Format { get; set; } = "audio/mp3";
    [Parameter] public ButtonAppearance Appearance { get; set; } = ButtonAppearance.Default;
    [Parameter] public EventCallback CaptureStarted { get; set; }
    [Parameter] public EventCallback<byte[]> CaptureEnded { get; set; }
    [Parameter] public EventCallback NotSupported { get; set; }
    [Parameter] public EventCallback NotAvailable { get; set; }

    [Inject] private IJSRuntime JsRuntime { get; set; } = default!;

    protected override void OnInitialized()
    {
        _interop = new AudioCaptureInterop(new AudioCaptureEventHandler(HandleAudioCapturedAsync, OnAudioCaptureErrorAsync), JsRuntime, Id, Format);
        base.OnInitialized();
    }

    protected override async Task OnAfterRenderAsync(bool firstRender)
    {
        if (firstRender)
        {
            var isSupported = await _interop.IsSupportedAsync();
            if (_disposed) return;
            if (!isSupported)
            {
                _isSupported = false;
                _statusMessage = AudioCaptureResources.Get("NotSupported");
                await NotSupported.InvokeAsync();
                StateHasChanged();
            }
        }
        await base.OnAfterRenderAsync(firstRender);
    }

    private Task HandleAudioCapturedAsync(byte[] buffer)
    {
        if (_disposed) return Task.CompletedTask;
        return InvokeAsync(async () =>
        {
            _recording = false;
            _statusMessage = buffer.Length > 0
                ? AudioCaptureResources.Get("RecordingComplete")
                : AudioCaptureResources.Get("NoAudioData");
            StateHasChanged();
            await CaptureEnded.InvokeAsync(buffer);
        });
    }

    // Preserve the original public JS callback signature for existing consumers.
    // New JS interop uses the internal async event-handler proxy above.
    [JSInvokable]
    public void OnAudioCaptured(byte[] buffer) => _ = HandleAudioCapturedAsync(buffer);

    private Task OnAudioCaptureErrorAsync(string reason)
    {
        if (_disposed) return Task.CompletedTask;
        return InvokeAsync(async () =>
        {
            _recording = false;
            _statusMessage = GetFailureMessage(reason);
            StateHasChanged();
            await NotAvailable.InvokeAsync();
        });
    }

    public override async ValueTask DisposeAsync()
    {
        _disposed = true;
        await _interop.DisposeAsync();
        await base.DisposeAsync();
    }

    private async Task HandleOnClickAsync()
    {
        if (_disposed || !_isSupported) return;
        if (_recording)
        {
            await _interop.StopAsync();
            _recording = false;
            _statusMessage = AudioCaptureResources.Get("Finalizing");
            return;
        }

        var result = await _interop.RecordAsync();
        if (_disposed) return;
        if (result.Started)
        {
            _recording = true;
            _statusMessage = AudioCaptureResources.Get("RecordingStarted");
            await CaptureStarted.InvokeAsync();
            return;
        }

        if (result.Reason == "not-supported" || result.Reason == "recorder-unavailable")
        {
            _isSupported = false;
            _statusMessage = GetFailureMessage(result.Reason);
            await NotSupported.InvokeAsync();
        }
        else if (result.Reason != "disposed")
        {
            _statusMessage = GetFailureMessage(result.Reason);
            await NotAvailable.InvokeAsync();
        }
    }

    private static string GetFailureMessage(string? reason) => reason switch
    {
        "permission-denied" => AudioCaptureResources.Get("PermissionDenied"),
        "no-device" => AudioCaptureResources.Get("NoDevice"),
        "device-unavailable" => AudioCaptureResources.Get("DeviceUnavailable"),
        "security-error" => AudioCaptureResources.Get("SecurityError"),
        "recorder-unavailable" or "not-supported" => AudioCaptureResources.Get("NotSupported"),
        "already-recording" => AudioCaptureResources.Get("AlreadyRecording"),
        _ => AudioCaptureResources.Get("CaptureFailed")
    };
}
