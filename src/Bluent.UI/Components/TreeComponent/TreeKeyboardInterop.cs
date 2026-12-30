using Microsoft.AspNetCore.Components;
using Microsoft.JSInterop;

namespace Bluent.UI.Components;

internal sealed class TreeKeyboardInterop(IJSRuntime jsRuntime)
{
    private Task<IJSObjectReference>? _moduleTask;
    private bool _attached;

    private Task<IJSObjectReference> GetModuleAsync() =>
        _moduleTask ??= jsRuntime.InvokeAsync<IJSObjectReference>(
            "import", "./_content/Bluent.UI/bluent.ui.js").AsTask();

    public async Task AttachAsync(ElementReference element)
    {
        if (_attached)
            return;

        var module = await GetModuleAsync();
        await module.InvokeVoidAsync("attachTreeKeyboard", element);
        _attached = true;
    }

    public async Task<bool> GetIsRtlAsync(ElementReference element)
    {
        var module = await GetModuleAsync();
        return await module.InvokeAsync<bool>("isTreeRtl", element);
    }

    public async Task ActivateItemAsync(ElementReference element)
    {
        var module = await GetModuleAsync();
        await module.InvokeVoidAsync("activateTreeItem", element);
    }

    public async ValueTask DisposeAsync(ElementReference element)
    {
        if (_moduleTask is null)
            return;

        try
        {
            var module = await _moduleTask;
            if (_attached)
                await module.InvokeVoidAsync("detachTreeKeyboard", element);
            await module.DisposeAsync();
        }
        catch (JSDisconnectedException)
        {
            // InteractiveServer may already have lost its JS circuit.
        }
        catch (ObjectDisposedException)
        {
            // The JS runtime may have been disposed by the renderer.
        }
    }
}
