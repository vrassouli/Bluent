using Bluent.UI.Services;
using Bluent.UI.Services.Abstractions;
using Bluent.UI.Services.EventArguments;
using Microsoft.AspNetCore.Components;

namespace Bluent.UI.Components.ToastComponent;

public partial class ToastContainer : IDisposable
{
    private const int MaxVisibleToastsPerPlacement = 4;
    private readonly List<ToastContext> _contexts = new();
    private volatile bool _disposed;

    [Inject] private IToastService ToastService { get; set; } = default!;

    private static Dictionary<string, object> GetAnnouncementAttributes(ToastIntend intend)
    {
        var polite = intend is ToastIntend.None or ToastIntend.Info;
        return new Dictionary<string, object>
        {
            ["role"] = polite ? "status" : "alert",
            ["aria-live"] = polite ? "polite" : "assertive"
        };
    }


    protected override void OnInitialized()
    {
        if (ToastService is ToastService toastService)
            toastService.ShowToast += OnShowToast;
        base.OnInitialized();
    }

    public void Dispose()
    {
        if (_disposed)
            return;
        _disposed = true;
        if (ToastService is ToastService toastService)
            toastService.ShowToast -= OnShowToast;
        foreach (var context in _contexts)
            context.ResultTCS.TrySetResult(null);
        _contexts.Clear();
    }

    private async void OnShowToast(object? sender, ShowToastEventArgs e)
    {
        try
        {
            await InvokeAsync(() => AddToast(e.Context));
        }
        catch (ObjectDisposedException)
        {
            e.Context.ResultTCS.TrySetResult(null);
        }
        catch (InvalidOperationException) when (_disposed)
        {
            e.Context.ResultTCS.TrySetResult(null);
        }
    }

    private void AddToast(ToastContext context)
    {
        if (_disposed)
        {
            context.ResultTCS.TrySetResult(null);
            return;
        }

        var samePlacement = _contexts.Where(x => x.Config.Placement == context.Config.Placement).ToArray();
        if (samePlacement.Length >= MaxVisibleToastsPerPlacement)
        {
            // Prefer newest feedback while bounding each independent toaster.
            // Eviction completes like timeout/dismissal instead of leaving ShowAsync pending.
            var oldest = samePlacement[0];
            _contexts.Remove(oldest);
            oldest.ResultTCS.TrySetResult(null);
        }

        _contexts.Add(context);
        StateHasChanged();
    }

    private void OnToastClose(dynamic? result, ToastContext context)
    {
        if (!_contexts.Remove(context))
            return;
        context.ResultTCS.TrySetResult(result);
        StateHasChanged();
    }
}
