using System.Globalization;
using Bluent.Core;
using Bluent.UI.Charts.Interops;
using Bluent.UI.Charts.Interops.Abstractions;
using Microsoft.AspNetCore.Components;
using Microsoft.AspNetCore.Components.Rendering;
using Microsoft.JSInterop;

namespace Bluent.UI.Charts.Components;

public class Gauge : BluentComponentBase, IGaugeHost, IAsyncDisposable
{
    private static readonly HashSet<string> GaugeOwnedAttributes = new(StringComparer.OrdinalIgnoreCase)
    {
        "id",
        "class",
        "style",
        "role",
        "aria-valuemin",
        "aria-valuemax",
        "aria-valuenow",
        "aria-valuetext"
    };

    private bool _isGaugeInitialized;
    private double? _appliedValue;
    private Func<double, Task<string>>? _appliedFormatValue;
    private GaugeConfig? _appliedConfiguration;
    private GaugeInterop _interop = default!;

    [Parameter]
    public Func<double, Task<string>> FormatValue { get; set; } =
        value => Task.FromResult(value.ToString(CultureInfo.CurrentCulture));

    [Parameter] public int StartAngle { get; set; } = 135;
    [Parameter] public int EndAngle { get; set; } = 45;
    [Parameter] public int Radius { get; set; } = 40;
    [Parameter] public double Min { get; set; }
    [Parameter] public double Max { get; set; } = 100;
    [Parameter] public bool HideValue { get; set; }
    [Parameter] public string? GaugeClass { get; set; }
    [Parameter] public string? DialClass { get; set; }
    [Parameter] public string? ValueDialClass { get; set; }
    [Parameter] public string? ValueClass { get; set; }
    [Parameter] public string? ViewBox { get; set; }
    [Parameter] public Dictionary<double, string>? Colors { get; set; }
    [Parameter] public double Value { get; set; }
    [Parameter] public bool DisableAnimation { get; set; }

    [Inject] private IJSRuntime JsRuntime { get; set; } = default!;

    protected override void OnInitialized()
    {
        _interop = new GaugeInterop(this, JsRuntime);
        base.OnInitialized();
    }

    protected override async Task OnParametersSetAsync()
    {
        ValidateParameters();

        if (_isGaugeInitialized)
        {
            var configuration = CreateConfiguration();
            var configurationChanged = !ConfigurationsEqual(_appliedConfiguration, configuration);
            var valueChanged = _appliedValue != Value;
            var formatterChanged = !Equals(_appliedFormatValue, FormatValue);

            if (configurationChanged)
            {
                await _interop.UpdateConfigurationAsync(configuration);
            }

            if (configurationChanged || valueChanged || formatterChanged)
            {
                var animate = valueChanged && !configurationChanged && !DisableAnimation;
                await _interop.SetValueAsync(Value, animate);
            }

            _appliedConfiguration = configuration;
            _appliedValue = Value;
            _appliedFormatValue = FormatValue;
        }

        await base.OnParametersSetAsync();
    }

    protected override void BuildRenderTree(RenderTreeBuilder builder)
    {
        var sequence = 0;
        var attributes = AdditionalAttributes?
            .Where(attribute => !GaugeOwnedAttributes.Contains(attribute.Key));

        builder.OpenElement(sequence++, "div");
        builder.AddMultipleAttributes(sequence++, attributes);
        builder.AddAttribute(sequence++, "id", Id);
        builder.AddAttribute(sequence++, "class", GetComponentClass());
        builder.AddAttribute(sequence++, "style", Style);
        builder.AddAttribute(sequence++, "role", "meter");
        builder.AddAttribute(sequence++, "aria-valuemin", FormatAriaNumber(Min));
        builder.AddAttribute(sequence++, "aria-valuemax", FormatAriaNumber(Max));
        builder.AddAttribute(sequence++, "aria-valuenow", FormatAriaNumber(Math.Clamp(Value, Min, Max)));
        builder.CloseElement();
    }

    protected override async Task OnAfterRenderAsync(bool firstRender)
    {
        if (!_isGaugeInitialized)
        {
            var configuration = CreateConfiguration();
            await _interop.InitializeAsync(configuration);

            _isGaugeInitialized = true;
            _appliedConfiguration = configuration;
            _appliedValue = Value;
            _appliedFormatValue = FormatValue;

            await _interop.SetValueAsync(Value, !DisableAnimation);
        }

        await base.OnAfterRenderAsync(firstRender);
    }

    public async ValueTask DisposeAsync()
    {
        await _interop.DisposeAsync();
        _isGaugeInitialized = false;
        _appliedConfiguration = null;
        _appliedValue = null;
        _appliedFormatValue = null;
    }

    [JSInvokable]
    public Task<string> GetLabelAsync(double value)
    {
        return FormatValue?.Invoke(value) ?? Task.FromResult(string.Empty);
    }

    private GaugeConfig CreateConfiguration() => new()
    {
        StartAngle = StartAngle,
        EndAngle = EndAngle,
        Radius = Radius,
        Min = Min,
        Max = Max,
        ShowValue = !HideValue,
        GaugeClass = GaugeClass,
        DialClass = DialClass,
        ValueDialClass = ValueDialClass,
        ValueClass = ValueClass,
        ViewBox = ViewBox,
        Colors = Colors is null ? null : new Dictionary<double, string>(Colors)
    };

    private void ValidateParameters()
    {
        if (!double.IsFinite(Min))
        {
            throw new ArgumentOutOfRangeException(nameof(Min), "Gauge Min must be a finite number.");
        }

        if (!double.IsFinite(Max) || Max <= Min)
        {
            throw new ArgumentOutOfRangeException(nameof(Max), "Gauge Max must be finite and greater than Min.");
        }

        if (!double.IsFinite(Value))
        {
            throw new ArgumentOutOfRangeException(nameof(Value), "Gauge Value must be a finite number.");
        }

        if (StartAngle <= EndAngle)
        {
            throw new ArgumentOutOfRangeException(nameof(StartAngle), "Gauge StartAngle must be greater than EndAngle.");
        }

        if (Radius <= 0)
        {
            throw new ArgumentOutOfRangeException(nameof(Radius), "Gauge Radius must be greater than zero.");
        }

        if (Colors is not null && Colors.Any(color =>
                !double.IsFinite(color.Key) || string.IsNullOrWhiteSpace(color.Value)))
        {
            throw new ArgumentException("Gauge color thresholds must have finite keys and non-empty CSS colors.", nameof(Colors));
        }
    }

    private static bool ConfigurationsEqual(GaugeConfig? left, GaugeConfig right)
    {
        if (left is null ||
            left.StartAngle != right.StartAngle ||
            left.EndAngle != right.EndAngle ||
            left.Radius != right.Radius ||
            left.Min != right.Min ||
            left.Max != right.Max ||
            left.ShowValue != right.ShowValue ||
            !string.Equals(left.GaugeClass, right.GaugeClass, StringComparison.Ordinal) ||
            !string.Equals(left.DialClass, right.DialClass, StringComparison.Ordinal) ||
            !string.Equals(left.ValueDialClass, right.ValueDialClass, StringComparison.Ordinal) ||
            !string.Equals(left.ValueClass, right.ValueClass, StringComparison.Ordinal) ||
            !string.Equals(left.ViewBox, right.ViewBox, StringComparison.Ordinal))
        {
            return false;
        }

        if (ReferenceEquals(left.Colors, right.Colors))
        {
            return true;
        }

        if (left.Colors is null || right.Colors is null || left.Colors.Count != right.Colors.Count)
        {
            return false;
        }

        return left.Colors.All(pair =>
            right.Colors.TryGetValue(pair.Key, out var color) &&
            string.Equals(pair.Value, color, StringComparison.Ordinal));
    }

    private static string FormatAriaNumber(double value) =>
        value.ToString("R", CultureInfo.InvariantCulture);
}
