using Bluent.UI.Charts.ChartJs;
using Bluent.UI.Charts.Interops.Abstractions;
using Microsoft.JSInterop;
using System.Text.Json;
using System.Text.Json.Serialization;

namespace Bluent.UI.Charts.Interops;

internal sealed class ChartJsInterop : IAsyncDisposable
{
    private readonly IChartJsHost _host;
    private readonly Lazy<Task<IJSObjectReference>> _moduleTask;
    private readonly Lazy<Task<IJSObjectReference>> _chartTask;
    private IJSObjectReference? _module;
    private IJSObjectReference? _reference;
    private DotNetObjectReference<IChartJsHost>? _hostReference;

    private DotNetObjectReference<IChartJsHost> HostReference =>
        _hostReference ??= DotNetObjectReference.Create(_host);

    public ChartJsInterop(IChartJsHost host, IJSRuntime jsRuntime)
    {
        _host = host;
        _moduleTask = new(() =>
            jsRuntime.InvokeAsync<IJSObjectReference>(
                "import",
                "./_content/Bluent.UI.Charts/bluent.ui.charts.js").AsTask());
        _chartTask = new(CreateChartAsync);
    }

    public async ValueTask DisposeAsync()
    {
        try
        {
            await DestroyAsync();
        }
        catch (JSDisconnectedException)
        {
            // The browser context is already gone; JS resources disappear with it.
        }

        if (_reference is not null)
        {
            try
            {
                await _reference.DisposeAsync();
            }
            catch (JSDisconnectedException)
            {
                // The browser context is already gone.
            }
        }

        if (_module is not null)
        {
            try
            {
                await _module.DisposeAsync();
            }
            catch (JSDisconnectedException)
            {
                // The browser context is already gone.
            }
        }

        _hostReference?.Dispose();
        _reference = null;
        _module = null;
        _hostReference = null;
    }

    public async Task InitializeAsync(ChartConfig config)
    {
#if DEBUG
        var jsonOptions = new JsonSerializerOptions
        {
            DefaultIgnoreCondition = JsonIgnoreCondition.WhenWritingDefault
        };
        Console.WriteLine(JsonSerializer.Serialize(config, jsonOptions));
#endif

        var chart = await GetChartAsync();
        await chart.InvokeVoidAsync("init", config);
    }

    public async Task DestroyAsync()
    {
        if (!_chartTask.IsValueCreated)
        {
            return;
        }

        var chart = await _chartTask.Value;
        await chart.InvokeVoidAsync("destroy");
    }

    public async Task UpdateAsync(ChartConfig config)
    {
#if DEBUG
        var jsonOptions = new JsonSerializerOptions
        {
            DefaultIgnoreCondition = JsonIgnoreCondition.WhenWritingDefault
        };
        Console.WriteLine(JsonSerializer.Serialize(config, jsonOptions));
#endif

        var chart = await GetChartAsync();
        await chart.InvokeVoidAsync("update", config);
    }

    private Task<IJSObjectReference> GetChartAsync() => _chartTask.Value;

    private async Task<IJSObjectReference> CreateChartAsync()
    {
        _module = await _moduleTask.Value;
        _reference = await _module.InvokeAsync<IJSObjectReference>(
            "ChartJs.create", HostReference, _host.Id);
        return _reference;
    }
}
