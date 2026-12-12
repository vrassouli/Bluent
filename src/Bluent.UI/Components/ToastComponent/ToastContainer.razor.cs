using Bluent.UI.Services;
using Bluent.UI.Services.Abstractions;
using Bluent.UI.Services.EventArguments;
using Microsoft.AspNetCore.Components;

namespace Bluent.UI.Components.ToastComponent;

public partial class ToastContainer : IDisposable
{
    private const int MaxVisibleToastsPerPlacement = 4;
    private static readonly ToastPlacement[] StackPlacements = Enum.GetValues<ToastPlacement>();
    private readonly List<ToastContext> _contexts = new();
    private readonly Dictionary<ToastContext, int> _slotIndices = new();
    private volatile bool _disposed;

    [Inject] private IToastService ToastService { get; set; } = default!;

    private static bool IsPolite(ToastIntend intend) => intend is ToastIntend.None or ToastIntend.Info;

    private ToastContext? GetSlotContext(ToastPlacement placement, int slotIndex)
    {
        return _slotIndices.FirstOrDefault(x => x.Key.Config.Placement == placement && x.Value == slotIndex).Key;
    }

    private static Dictionary<string, object> GetAnnouncementAttributes(ToastIntend intend)
    {
        var polite = IsPolite(intend);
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
        _slotIndices.Clear();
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
            _slotIndices.Remove(oldest);
            oldest.ResultTCS.TrySetResult(null);
        }

        var occupiedSlots = _slotIndices
            .Where(x => x.Key.Config.Placement == context.Config.Placement)
            .Select(x => x.Value)
            .ToHashSet();
        var slotIndex = Enumerable.Range(0, MaxVisibleToastsPerPlacement)
            .First(index => !occupiedSlots.Contains(index));

        _contexts.Add(context);
        _slotIndices.Add(context, slotIndex);
        StateHasChanged();
    }

    private void OnToastClose(dynamic? result, ToastContext context)
    {
        if (!_contexts.Remove(context))
            return;

        _slotIndices.Remove(context);
        context.ResultTCS.TrySetResult(result);
        StateHasChanged();
    }
}
