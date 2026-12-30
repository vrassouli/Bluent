using Bluent.UI.Charts.ChartJs;
using Microsoft.AspNetCore.Components;

namespace Bluent.UI.Charts.Components;

/// <summary>
/// Configures the native Chart.js canvas tooltip for a parent <see cref="Chart"/>.
/// </summary>
public class Tooltip : ComponentBase, IDisposable
{
    private ChartTooltipPlugin? _plugin;

    [CascadingParameter] public ChartJs Chart { get; set; } = default!;
    [Parameter] public bool Enabled { get; set; } = true;

    protected override void OnInitialized()
    {
        if (Chart is null)
        {
            throw new InvalidOperationException($"{nameof(Tooltip)} should be nested in a Chart component.");
        }

        _plugin = new ChartTooltipPlugin(Enabled);
        Chart.Add(_plugin);
        base.OnInitialized();
    }

    protected override void OnParametersSet()
    {
        if (Chart is null)
        {
            throw new InvalidOperationException($"{nameof(Tooltip)} should be nested in a Chart component.");
        }

        if (_plugin is not null)
        {
            _plugin.Enabled = Enabled;
        }

        base.OnParametersSet();
    }

    public void Dispose()
    {
        if (_plugin is null)
        {
            return;
        }

        Chart?.Remove(_plugin);
        _plugin = null;
    }
}
