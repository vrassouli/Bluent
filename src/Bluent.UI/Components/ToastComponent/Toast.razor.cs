using Microsoft.AspNetCore.Components;
using Bluent.UI.Components.ToastComponent;

namespace Bluent.UI.Components;

public partial class Toast
{
    private int? _duration;
    private bool _hiding;
    private bool _closeNotified;
    private bool _pointerOver;
    private bool _hasFocus;
    private volatile bool _disposed;
    private object? _result;
    private Timer? _timer;

    [Parameter] public RenderFragment? ChildContent { get; set; } = default!;
    [Parameter] public int? Duration { get; set; } = 2500;
    [Parameter] public ToastPlacement Placement { get; set; } = ToastPlacement.BottomEnd;
    [Parameter] public EventCallback<dynamic?> OnClose { get; set; }

    [CascadingParameter] private ToastContainer? Container { get; set; }

    private string GetAnnouncementRole()
    {
        var role = GetAnnouncementAttribute("role", "status");
        return Container is not null && role == "status" ? "presentation" : role;
    }

    private string? GetAnnouncementLive()
    {
        // Service-created polite toasts inherit the stable status live region
        // from ToastContainer. Only standalone Toast instances own their root
        // live region; nested status regions created with their text are not
        // reliably announced by screen readers.
        if (Container is not null && GetAnnouncementAttribute("role", "status") == "status")
            return null;

        return GetAnnouncementAttribute("aria-live", "polite");
    }

    private string? GetAnnouncementAtomic()
    {
        return Container is not null && GetAnnouncementAttribute("role", "status") == "status"
            ? null
            : "true";
    }
    private string GetAnnouncementAttribute(string name, string fallback)
    {
        return AdditionalAttributes?.TryGetValue(name, out var value) == true && value is not null
            ? value.ToString() ?? fallback
            : fallback;
    }

    public override IEnumerable<string> GetClasses()
    {
        yield return "bui-toast";
        if (_hiding)
            yield return "hide";
    }

    protected override void OnParametersSet()
    {
        if (_duration != Duration)
        {
            _duration = Duration;
            SetTimer();
        }
        base.OnParametersSet();
    }

    public void Close(dynamic? result = null)
    {
        if (_disposed || _hiding)
            return;
        _hiding = true;
        _result = result;
        DisposeTimer();
        StateHasChanged();
    }

    private async Task AnimationEndedHandler()
    {
        // Both fade and slide animations can raise animationend on the same root.
        if (!_hiding || _closeNotified)
            return;
        _closeNotified = true;
        await OnClose.InvokeAsync(_result);
    }

    private void PointerEnterHandle()
    {
        _pointerOver = true;
        DisposeTimer();
    }

    private void PointerLeaveHandler()
    {
        _pointerOver = false;
        SetTimer();
    }

    private void FocusEnterHandle()
    {
        _hasFocus = true;
        DisposeTimer();
    }

    private void FocusLeaveHandler()
    {
        _hasFocus = false;
        SetTimer();
    }

    private void SetTimer()
    {
        DisposeTimer();
        if (!_disposed && !_hiding && !_pointerOver && !_hasFocus && Duration is not null)
            _timer = new Timer(OnTimerTick, null, Math.Max(0, Duration.Value), Timeout.Infinite);
    }

    private async void OnTimerTick(object? state)
    {
        try
        {
            await InvokeAsync(() =>
            {
                // The timer may already have queued this callback when a
                // pointer/focus event pauses it. Re-check on the renderer so
                // the queued timeout cannot close an actively used toast.
                if (!_disposed && !_pointerOver && !_hasFocus)
                    Close(null);
            });
        }
        catch (ObjectDisposedException) { }
        catch (InvalidOperationException) when (_disposed) { }
    }

    private void DisposeTimer() => Interlocked.Exchange(ref _timer, null)?.Dispose();

    public override ValueTask DisposeAsync()
    {
        _disposed = true;
        DisposeTimer();
        return base.DisposeAsync();
    }
}
