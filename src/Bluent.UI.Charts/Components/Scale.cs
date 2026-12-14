using Bluent.UI.Charts.ChartJs;
using Microsoft.AspNetCore.Components;

namespace Bluent.UI.Charts.Components;

public abstract class Scale : ComponentBase, IDisposable
{
    private ChartScale? _scale;
    private readonly string _key;

    [CascadingParameter] public ChartJs Chart { get; set; } = default!;
    [Parameter] public bool Display { get; set; } = true;
    [Parameter] public string? Text { get; set; }

    protected Scale(string key)
    {
        _key = key;
    }

    protected override void OnParametersSet()
    {
        if (Chart is null)
        {
            throw new InvalidOperationException($"{GetType().Name} should be nested in a Chart component.");
        }

        if (_scale is not null)
        {
            Chart.Remove(_scale);
        }

        _scale = new ChartScale(_key, Display, Text);
        Chart.Add(_scale);
        base.OnParametersSet();
    }

    public void Dispose()
    {
        if (_scale is not null)
        {
            Chart.Remove(_scale);
            _scale = null;
        }
    }
}
