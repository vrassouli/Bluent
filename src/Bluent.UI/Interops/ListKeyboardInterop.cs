using Microsoft.AspNetCore.Components;
using Microsoft.JSInterop;

namespace Bluent.UI.Interops;

internal sealed class ListKeyboardInterop : IAsyncDisposable
{
    private readonly Lazy<Task<IJSObjectReference>> _moduleTask;
    private IJSObjectReference? _module;
    private ElementReference? _element;

    public ListKeyboardInterop(IJSRuntime jsRuntime)
    {
        _moduleTask = new(() => jsRuntime.InvokeAsync<IJSObjectReference>(
            "import", "./_content/Bluent.UI/bluent.ui.js").AsTask());
    }

    public async Task AttachAsync(ElementReference element)
    {
        _element = element;
        _module = await _moduleTask.Value;
        await _module.InvokeAsync<bool>("attachListKeyboard", element);
    }

    public async ValueTask<bool> ScrollToVirtualItemAsync(ElementReference element, int index, float itemSize)
    {
        _module ??= await _moduleTask.Value;
        return await _module.InvokeAsync<bool>("scrollToVirtualListItem", element, index, itemSize);
    }
    public async ValueTask DisposeAsync()
    {
        try
        {
            if (_module is not null && _element is { } element)
                await _module.InvokeVoidAsync("detachListKeyboard", element);
        }
        catch (JSDisconnectedException)
        {
            // Expected when an InteractiveServer circuit disconnects during teardown.
        }
        finally
        {
            try
            {
                if (_module is not null)
                    await _module.DisposeAsync();
            }
            catch (JSDisconnectedException)
            {
                // The module can already be disconnected.
            }
            finally
            {
                _module = null;
                _element = null;
            }
        }
    }
}
