using System.Globalization;
using Bluent.UI.Charts.ChartJs;
using Microsoft.AspNetCore.Components;

namespace Bluent.UI.Charts.Components;

public abstract class Dataset : ComponentBase
{
    internal abstract ChartDataset ToDataset(IEnumerable<string> keys);
    internal abstract IEnumerable<object?> Keys { get; }
}

public class Dataset<TKey, TValue> : Dataset, IDisposable
{
    private KeyValuePair<TKey, TValue>[] _dataSnapshot = [];
    private CultureInfo _dataCulture = CultureInfo.CurrentCulture;

    [CascadingParameter] public Chart Chart { get; set; } = default!;
    [Parameter, EditorRequired] public IEnumerable<KeyValuePair<TKey, TValue>> Data { get; set; } = default!;
    [Parameter] public ChartType ChartType { get; set; } = ChartType.Bar;
    [Parameter] public string? Label { get; set; }
    [Parameter] public string? BorderColor { get; set; }
    [Parameter] public string? BackgroundColor { get; set; }
    [Parameter] public int? BorderWidth { get; set; }
    [Parameter] public int? BorderRadius { get; set; }
    [Parameter] public bool BorderSkipped { get; set; }
    [Parameter] public bool Smooth { get; set; }
    [Parameter] public FillTarget? FillTarget { get; set; }

    internal override IEnumerable<object?> Keys =>
        _dataSnapshot.Select(item => (object?)Convert.ToString(item.Key, _dataCulture));

    protected override void OnParametersSet()
    {
        if (Chart is null)
        {
            throw new InvalidOperationException($"{nameof(Dataset)} should be nested in a Chart component.");
        }

        _dataCulture = CultureInfo.CurrentCulture;
        _dataSnapshot = Data?.ToArray() ?? [];
        Chart.Add(this);
        base.OnParametersSet();
    }

    public void Dispose()
    {
        Chart?.Remove(this);
    }

    internal override ChartDataset ToDataset(IEnumerable<string> keys)
    {
        AreaFill? fill = FillTarget is null ? null : new AreaFill(FillTarget.Value);

        return new ChartDataset(ChartType, GetValues(keys))
        {
            Label = Label,
            BackgroundColor = BackgroundColor,
            BorderColor = BorderColor,
            BorderRadius = BorderRadius,
            BorderSkipped = BorderSkipped,
            BorderWidth = BorderWidth,
            Fill = fill,
            Tension = Smooth ? 0.4f : null
        };
    }

    private IEnumerable<TValue> GetValues(IEnumerable<string> keys)
    {
        var valuesByKey = new Dictionary<string, TValue>(StringComparer.Ordinal);

        foreach (var pair in _dataSnapshot)
        {
            var key = Convert.ToString(pair.Key, _dataCulture) ?? string.Empty;
            valuesByKey.TryAdd(key, pair.Value);
        }

        foreach (var key in keys)
        {
            yield return valuesByKey.TryGetValue(key, out var value) ? value : default!;
        }
    }
}
