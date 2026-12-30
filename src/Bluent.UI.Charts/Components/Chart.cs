using System.Collections;
using Bluent.Core;
using Bluent.UI.Charts.ChartJs;
using Bluent.UI.Charts.Interops;
using Bluent.UI.Charts.Interops.Abstractions;
using Microsoft.AspNetCore.Components;
using Microsoft.AspNetCore.Components.Rendering;
using Microsoft.JSInterop;

namespace Bluent.UI.Charts.Components;

public abstract class ChartJs : BluentComponentBase 
{ 
    protected List<ChartPlugin> PluginsList { get; } = new();
    protected List<ChartScale> ScalesList { get; } = new();

    internal void Add(ChartPlugin plugin)
    {
        PluginsList.Add(plugin);
    }

    internal void Remove(ChartPlugin plugin)
    {
        PluginsList.Remove(plugin);
    }

    internal void Add(ChartScale scale)
    {
        var existing = ScalesList.FirstOrDefault(candidate =>
            string.Equals(candidate.Key, scale.Key, StringComparison.Ordinal));

        if (existing is not null)
        {
            if (ReferenceEquals(existing, scale))
                return;

            throw new InvalidOperationException(
                $"A Chart can contain only one scale child for the '{scale.Key}' axis.");
        }

        ScalesList.Add(scale);
    }

    internal void Remove(ChartScale scale)
    {
        ScalesList.Remove(scale);
    }
}
public class Chart : ChartJs, IChartJsHost, IAsyncDisposable
{
    private ChartJsInterop _interop = default!;
    private Task? _initializationTask;
    private bool _isInitialized;
    [Inject] private IJSRuntime JsRuntime { get; set; } = default!;
    // [Parameter] public IEnumerable<string>? Labels { get; set; }
    [Parameter] public RenderFragment? ChildContent { get; set; }

    protected List<Dataset> DatasetsList { get; } = new();

    protected override void OnInitialized()
    {
        _interop = new ChartJsInterop(this, JsRuntime);

        base.OnInitialized();
    }

    protected override void BuildRenderTree(RenderTreeBuilder builder)
    {
        var seq = -1;

        builder.OpenComponent<CascadingValue<Chart>>(++seq);
        builder.AddComponentParameter(++seq, nameof(CascadingValue<>.Value), this);
        builder.AddComponentParameter(++seq, nameof(CascadingValue<>.IsFixed), true);
        builder.AddComponentParameter(++seq, nameof(CascadingValue<>.ChildContent), ChildContent);
        builder.CloseComponent();

        // Chart.js measures the canvas parent for responsive sizing. Keep a
        // dedicated, shrinkable positioning context between the canvas and
        // arbitrary consumer layout so CSS text scaling cannot leave a stale
        // intrinsic canvas width outside the available inline size.
        builder.OpenElement(++seq, "div");
        builder.AddAttribute(++seq, "class", "bui-chart-container");
        builder.AddAttribute(++seq, "style", "position: relative; width: 100%; max-width: 100%; min-width: 0;");

        builder.OpenElement(++seq, "canvas");
        builder.AddMultipleAttributes(++seq, AdditionalAttributes);
        builder.AddAttribute(++seq, "id", Id);
        builder.AddAttribute(++seq, "class", $"{GetComponentClass()} bui-chart-canvas");
        if (HasExplicitCanvasHeight())
        {
            builder.AddAttribute(++seq, "data-bui-chart-custom-height", "true");
        }
        builder.AddAttribute(++seq, "style", Style);
        builder.CloseElement();

        builder.CloseElement();
    }

    private bool HasExplicitCanvasHeight()
    {
        return Style?.Split(';').Any(declaration =>
        {
            var separator = declaration.IndexOf(':');
            if (separator <= 0) return false;

            var property = declaration[..separator].Trim();
            return property.Equals("height", StringComparison.OrdinalIgnoreCase)
                || property.Equals("block-size", StringComparison.OrdinalIgnoreCase);
        }) == true;
    }

    protected override async Task OnAfterRenderAsync(bool firstRender)
    {
        // Interactive render modes can prerender the component before JS is
        // available. Track successful JS initialization explicitly instead
        // of assuming the first interactive callback always maps to
        // firstRender=true for the component instance.
        if (!_isInitialized)
        {
            // Cache the in-flight initialization before awaiting it. A render can
            // re-enter this callback while JS module import/object creation is
            // still pending; only one initial Chart.js setup may own the canvas.
            _initializationTask ??= _interop.InitializeAsync(BuildConfig());
            await _initializationTask;
            _isInitialized = true;
        }
        else
        {
            await _interop.UpdateAsync(BuildConfig());
        }

        await base.OnAfterRenderAsync(firstRender);
    }

    public async ValueTask DisposeAsync()
    {
        try
        {
            // Do not dispose the JS chart object while its first initialization
            // call is still using it. This matters when a chart is removed during
            // an InteractiveServer render/hydration cycle.
            if (_initializationTask is not null)
                await _initializationTask;
        }
        catch (JSDisconnectedException)
        {
            // The browser circuit has already ended; JS resources are gone with it.
        }
        finally
        {
            if (_interop != null!)
                await _interop.DisposeAsync();
        }
    }


    internal void Add(Dataset dataset)
    {
        DatasetsList.Remove(dataset);
        DatasetsList.Add(dataset);
        //StateHasChanged();
    }

    internal void Remove(Dataset dataset)
    {
        DatasetsList.Remove(dataset);
        //StateHasChanged();
    }


    internal ChartConfig BuildConfig()
    {
        return new ChartConfig(BuildChartData(BuildDatasets()), BuildChartOptions());
    }

    internal ChartOptions BuildChartOptions()
    {
        ChartOptions options = new ChartOptions();

        foreach (var plugin in PluginsList)
            options.Add(plugin);

        foreach (var scale in ScalesList)
            options.Add(scale);


        return options;
    }

    internal IEnumerable<ChartDataset> BuildDatasets()
    {
        var mergedLabels = MergeOrderedLists(DatasetsList.Select(x => x.Keys));
        return DatasetsList.Select(x => x.ToDataset(mergedLabels));
    }

    internal ChartData BuildChartData(IEnumerable<ChartDataset> datasets)
    {
        var mergedLabels = MergeOrderedLists(DatasetsList.Select(x => x.Keys));
        var data = new ChartData(datasets, mergedLabels);
        return data;
    }
    
    public static List<string> MergeOrderedLists(IEnumerable<IEnumerable> lists)
    {
        ArgumentNullException.ThrowIfNull(lists);

        var graph = new Dictionary<string, HashSet<string>>(StringComparer.Ordinal);
        var indegree = new Dictionary<string, int>(StringComparer.Ordinal);
        var firstSeen = new Dictionary<string, int>(StringComparer.Ordinal);

        foreach (var list in lists)
        {
            if (list is null)
                continue;

            var items = list
                .Cast<object?>()
                .Select(x => Convert.ToString(x, System.Globalization.CultureInfo.CurrentCulture) ?? string.Empty)
                .ToList();

            foreach (var item in items)
            {
                graph.TryAdd(item, new HashSet<string>(StringComparer.Ordinal));
                indegree.TryAdd(item, 0);
                firstSeen.TryAdd(item, firstSeen.Count);
            }

            for (var i = 0; i < items.Count - 1; i++)
            {
                var from = items[i];
                var to = items[i + 1];

                if (from == to)
                    continue;

                if (graph[from].Add(to))
                    indegree[to]++;
            }
        }

        // Keep otherwise-unconstrained labels in their first-seen order.
        var queue = new PriorityQueue<string, int>();
        foreach (var item in indegree.Where(x => x.Value == 0).Select(x => x.Key))
            queue.Enqueue(item, firstSeen[item]);

        var result = new List<string>(indegree.Count);

        while (queue.TryDequeue(out var current, out _))
        {
            result.Add(current);

            foreach (var next in graph[current])
            {
                indegree[next]--;

                if (indegree[next] == 0)
                    queue.Enqueue(next, firstSeen[next]);
            }
        }

        if (result.Count != indegree.Count)
        {
            var conflictingLabels = indegree
                .Where(item => item.Value > 0)
                .OrderBy(item => firstSeen[item.Key])
                .Select(item => item.Key);

            throw new InvalidOperationException(
                $"Lists contain conflicting orderings. Labels involved in the conflict: {string.Join(", ", conflictingLabels)}.");
        }

        return result;
    }

}
