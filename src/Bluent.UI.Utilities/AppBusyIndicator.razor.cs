using Bluent.UI.Utilities.Abstractions;
using Bluent.UI.Utilities.Resources;
using Bluent.UI.Utilities.Services.Events;
using Microsoft.AspNetCore.Components;
using Microsoft.Extensions.Localization;

namespace Bluent.UI.Utilities;

/// <summary>Displays an application-level, non-blocking busy progress indicator.</summary>
public partial class AppBusyIndicator : ComponentBase, IDisposable
{
    private bool _isBusy;
    private bool _disposed;
    private Dictionary<string, object> _progressAttributes = new();

    /// <summary>Gets or sets the inline style applied to the indicator host.</summary>
    [Parameter]
    public string Style { get; set; } = "position: absolute; inset-inline: 0; inset-block-start: 0;";

    /// <summary>Gets or sets the accessible name of the indeterminate progress bar.</summary>
    /// <remarks>When omitted or whitespace, the localized AppBusyIndicator resource is used.</remarks>
    [Parameter]
    public string? AriaLabel { get; set; }

    [Inject]
    private IBusyIndicator Indicator { get; set; } = default!;

    [Inject]
    private IStringLocalizer<AppBusyIndicatorResources> Localizer { get; set; } = default!;

    protected override void OnInitialized()
    {
        // Subscribe first, then read the current snapshot so a state transition cannot be missed
        // between the initial read and event subscription.
        Indicator.StatusChanged += StatusChanged;
        _isBusy = Indicator.IsBusy;
        base.OnInitialized();
    }

    protected override void OnParametersSet()
    {
        var accessibleName = string.IsNullOrWhiteSpace(AriaLabel)
            ? Localizer["ApplicationBusy"].Value
            : AriaLabel.Trim();

        _progressAttributes = new Dictionary<string, object>(StringComparer.OrdinalIgnoreCase)
        {
            ["aria-label"] = accessibleName
        };

        base.OnParametersSet();
    }

    public void Dispose()
    {
        if (_disposed)
            return;

        _disposed = true;
        Indicator.StatusChanged -= StatusChanged;
    }

    private async void StatusChanged(object? sender, BusyIndicatorStatusChangedEventArgs args)
    {
        if (_disposed)
            return;

        try
        {
            await InvokeAsync(() =>
            {
                if (_disposed || _isBusy == args.IsBusy)
                    return;

                _isBusy = args.IsBusy;
                StateHasChanged();
            });
        }
        catch (ObjectDisposedException) when (_disposed)
        {
            // A queued notification may race with renderer disposal.
        }
        catch (InvalidOperationException) when (_disposed)
        {
            // The renderer dispatcher may already be unavailable during teardown.
        }
    }
}
