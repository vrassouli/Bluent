using Bluent.UI.Interops.Abstractions;
using Microsoft.JSInterop;

namespace Bluent.UI.Interops;

internal sealed class DataGridInterop : IAsyncDisposable
{
    private readonly IDataGridEventHandler _handler;
    private readonly Lazy<Task<IJSObjectReference>> _moduleTask;
    private IJSObjectReference? _module;
    private IJSObjectReference? _reference;
    private DotNetObjectReference<IDataGridEventHandler>? _handlerReference;

    private DotNetObjectReference<IDataGridEventHandler> HandlerReference =>
        _handlerReference ??= DotNetObjectReference.Create(_handler);

    public DataGridInterop(IDataGridEventHandler handler, IJSRuntime jsRuntime)
    {
        _handler = handler;
        _moduleTask = new(() =>
            jsRuntime.InvokeAsync<IJSObjectReference>(
                "import",
                "./_content/Bluent.UI/bluent.ui.js").AsTask());
    }

    public async Task Initialize()
    {
        try
        {
            await GetModuleAsync();
        }
        catch (JSDisconnectedException)
        {
            // The interactive server circuit may have disconnected.
        }
    }

    public async Task ScrollToRowAsync(int rowIndex, int rowSize)
    {
        if (_reference is null)
            return;

        try
        {
            await _reference.InvokeVoidAsync("scrollToRow", rowIndex, rowSize);
        }
        catch (JSDisconnectedException)
        {
            // A navigation or circuit teardown can race a keyboard event.
        }
    }

    public async ValueTask DisposeAsync()
    {
        try
        {
            if (_reference is not null)
            {
                try
                {
                    await _reference.InvokeVoidAsync("dispose");
                }
                catch (JSDisconnectedException)
                {
                    // The circuit may be disconnected during teardown.
                }

                try
                {
                    await _reference.DisposeAsync();
                }
                catch (JSDisconnectedException)
                {
                    // The JS object reference may already be disconnected.
                }
            }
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
                // The module may already be disconnected.
            }
            finally
            {
                _handlerReference?.Dispose();
                _handlerReference = null;
                _reference = null;
                _module = null;
            }
        }
    }

    private async Task<IJSObjectReference> GetModuleAsync()
    {
        _module ??= await _moduleTask.Value;

        if (_reference is null)
        {
            _reference = await _module.InvokeAsync<IJSObjectReference>(
                "DataGrid.create",
                HandlerReference,
                _handler.Id);
        }

        return _reference;
    }
}
