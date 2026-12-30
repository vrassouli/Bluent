using Bluent.UI.Charts.Interops.Abstractions;
using Microsoft.JSInterop;

namespace Bluent.UI.Charts.Interops;

internal sealed class GaugeInterop : IAsyncDisposable
{
    private readonly IGaugeHost _host;
    private readonly Lazy<Task<IJSObjectReference>> _moduleTask;
    private IJSObjectReference? _module;
    private IJSObjectReference? _reference;
    private DotNetObjectReference<IGaugeHost>? _hostReference;

    private DotNetObjectReference<IGaugeHost> HostReference =>
        _hostReference ??= DotNetObjectReference.Create(_host);

    public GaugeInterop(IGaugeHost host, IJSRuntime jsRuntime)
    {
        _host = host;
        _moduleTask = new(() =>
            jsRuntime.InvokeAsync<IJSObjectReference>(
                "import",
                "./_content/Bluent.UI.Charts/bluent.ui.charts.js").AsTask());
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

    public async Task InitializeAsync(GaugeConfig config)
    {
        var gauge = await GetGaugeAsync();
        await gauge.InvokeVoidAsync("init", config);
    }

    public async Task UpdateConfigurationAsync(GaugeConfig config)
    {
        var gauge = await GetGaugeAsync();
        await gauge.InvokeVoidAsync("update", config);
    }

    public async Task SetValueAsync(double value, bool animated)
    {
        var gauge = await GetGaugeAsync();

        if (animated)
        {
            await gauge.InvokeVoidAsync("setValueAnimated", value);
        }
        else
        {
            await gauge.InvokeVoidAsync("setValue", value);
        }
    }

    public async Task DestroyAsync()
    {
        if (_reference is null)
        {
            return;
        }

        await _reference.InvokeVoidAsync("destroy");
    }

    private async Task<IJSObjectReference> GetGaugeAsync()
    {
        if (_module is null)
        {
            _module = await _moduleTask.Value;
        }

        if (_reference is null)
        {
            _reference = await _module.InvokeAsync<IJSObjectReference>(
                "Gauge.create", HostReference, _host.Id);
        }

        return _reference;
    }
}

internal sealed class GaugeConfig
{
    public int? StartAngle { get; init; }
    public int? EndAngle { get; init; }
    public int? Radius { get; init; }
    public double? Min { get; init; }
    public double? Max { get; init; }
    public bool ShowValue { get; init; }
    public string? GaugeClass { get; init; }
    public string? DialClass { get; init; }
    public string? ValueDialClass { get; init; }
    public string? ValueClass { get; init; }
    public string? ViewBox { get; init; }
    public Dictionary<double, string>? Colors { get; init; }
}
