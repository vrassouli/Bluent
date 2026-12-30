using Bluent.UI.Charts.ChartJs;
using Microsoft.AspNetCore.Components;

namespace Bluent.UI.Charts.Components;

public class Legend : ComponentBase, IDisposable
{
    private ChartPlugin? _plugin;

    [CascadingParameter] public ChartJs Chart { get; set; } = default!;
    [Parameter] public Position Position { get; set; } = Position.Bottom;
    [Parameter] public bool Display { get; set; } = true;

    protected override void OnParametersSet()
    {
        if (Chart is null)
        {
            throw new InvalidOperationException($"{nameof(Legend)} should be nested in a Chart component.");
        }

        if (_plugin is not null)
        {
            Chart.Remove(_plugin);
        }

        _plugin = new ChartLegendPlugin(Position, Display);
        Chart.Add(_plugin);
        base.OnParametersSet();
    }

    public void Dispose()
    {
        if (_plugin is not null)
        {
            Chart.Remove(_plugin);
            _plugin = null;
        }
    }
}
