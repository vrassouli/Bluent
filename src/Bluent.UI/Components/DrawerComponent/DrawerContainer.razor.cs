using Bluent.UI.Services;
using Bluent.UI.Services.Abstractions;
using Bluent.UI.Services.EventArguments;
using Microsoft.AspNetCore.Components;
using Microsoft.JSInterop;

namespace Bluent.UI.Components.DrawerComponent;

public partial class DrawerContainer : IDisposable
{
    private readonly List<DrawerContext> _contexts = [];
    private string? _pendingFocusTargetId;
    private bool _disposed;

    [Inject] private IServiceProvider Services { get; set; } = default!;
    [Inject] private IDrawerService DrawerService { get; set; } = default!;

    protected override void OnInitialized()
    {
        if (DrawerService is DrawerService service)
            service.ShowDrawer += OnOpenDrawer;

        base.OnInitialized();
    }

    public void Dispose()
    {
        if (_disposed)
            return;

        _disposed = true;

        if (DrawerService is DrawerService service)
            service.ShowDrawer -= OnOpenDrawer;

        // Every service request must complete when its route-local host disappears,
        // regardless of whether the caller opted into the v3 accessibility features.
        var pending = _contexts.ToArray();
        _contexts.Clear();
        _pendingFocusTargetId = null;

        foreach (var context in pending)
            context.ResultTCS.TrySetResult(null);
    }

    protected override async Task OnAfterRenderAsync(bool firstRender)
    {
        await base.OnAfterRenderAsync(firstRender);

        if (_pendingFocusTargetId is not { } targetId)
            return;

        _pendingFocusTargetId = null;

        var jsRuntime = Services.GetService(typeof(IJSRuntime)) as IJSRuntime
            ?? throw new InvalidOperationException("Drawer focus restoration requires IJSRuntime.");

        await using var module = await jsRuntime.InvokeAsync<IJSObjectReference>(
            "import", "./_content/Bluent.UI/v3/issue-418-dialog-focus.preview.js");
        await module.InvokeVoidAsync("restoreFocus", targetId);
    }

    private void OnOpenDrawer(object? sender, ShowDrawerEventArgs e)
    {
        if (_disposed)
        {
            e.Context.ResultTCS.TrySetResult(null);
            return;
        }

        // A newly opened Drawer supersedes a pending delayed focus restoration.
        _pendingFocusTargetId = null;
        _contexts.Add(e.Context);
        StateHasChanged();
    }

    private Task OnDrawerHide(object? result, DrawerContext context)
    {
        context.ResultTCS.TrySetResult(result);

        if (!_contexts.Remove(context))
            return Task.CompletedTask;

        _pendingFocusTargetId = context.Config.ReturnFocusTargetId;
        return InvokeAsync(StateHasChanged);
    }

    private void OverlayClickHandler(DrawerContext context)
    {
        context.DrawerReference?.Close(null);
    }
}
