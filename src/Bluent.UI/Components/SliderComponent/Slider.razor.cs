using System.Globalization;
using Bluent.UI.Components.NumericFieldComponent.Internal;
using Bluent.UI.Interops.Abstractions;
using Bluent.UI.Services.Abstractions;
using Microsoft.AspNetCore.Components;
using Microsoft.AspNetCore.Components.Web;
using Microsoft.JSInterop;

namespace Bluent.UI.Components;

public partial class Slider<TValue> : IPointerMoveEventHandler, IPointerUpEventHandler
{
    private readonly TValue _minDefault;
    private readonly TValue _maxDefault;
    private TValue _effectiveMin = default!;
    private TValue _effectiveMax = default!;
    private double _minAsDouble;
    private double _maxAsDouble;
    private decimal _minAsDecimal;
    private decimal _maxAsDecimal;
    private bool _usesFloatingPoint;
    private int _thumbSize = 20;
    private long? _pointerId;
    private bool _isRtl;
    private bool _minHasValue;
    private bool _maxHasValue;
    private bool _stepHasValue;
    private bool _valueHasValue;

    private ElementReference _thumbElement;
    private IJSObjectReference? _keyboardModule;
    private IJSObjectReference? _keyboardBinding;

    [Parameter] public TValue? Min { get; set; }
    [Parameter] public TValue? Max { get; set; }
    [Parameter] public TValue? Value { get; set; }
    [Parameter] public TValue? Step { get; set; }
    [Parameter] public EventCallback<TValue?> ValueChanged { get; set; }

    [Parameter] public Orientation Orientation { get; set; } = Orientation.Horizontal;
    [Parameter] public SliderSize Size { get; set; } = SliderSize.Medium;
    [Parameter] public int? ThumbSize { get; set; }
    [Parameter] public bool Disabled { get; set; }
    [Parameter] public string? Label { get; set; }
    [Parameter] public string? ValueText { get; set; }
    [Parameter] public bool ShowValue { get; set; }

    [Inject] private IDomHelper Dom { get; set; } = default!;
    [Inject] private IJSRuntime JsRuntime { get; set; } = default!;

    private string ControlSelector => $"#{Id} > .control";
    private string LabelId => $"{Id}-label";
    private string AriaOrientation => Orientation == Orientation.Vertical ? "vertical" : "horizontal";
    private string AriaValueMin => NumericFieldValuePipeline.FormatAriaValue(_effectiveMin) ?? "0";
    private string AriaValueMax => NumericFieldValuePipeline.FormatAriaValue(_effectiveMax) ?? "100";
    private string AriaValueNow => NumericFieldValuePipeline.FormatAriaValue(GetClampedValue()) ?? AriaValueMin;
    private string VisibleValue => FormatVisibleValue(GetClampedValue());

    private string? AccessibleLabel => !string.IsNullOrWhiteSpace(Label)
        ? null
        : GetAdditionalAttribute("aria-label");

    private string? AccessibleLabelledBy => !string.IsNullOrWhiteSpace(Label)
        ? LabelId
        : GetAdditionalAttribute("aria-labelledby");
    private string? AccessibleDescribedBy => GetAdditionalAttribute("aria-describedby");

    public Slider()
    {
        var valueType = NumericFieldValuePipeline.GetUnderlyingType(typeof(TValue));
        if (!NumericFieldValuePipeline.IsSupportedType(valueType))
            throw new NotSupportedException($"Slider does not support numeric type '{valueType.Name}'.");

        _minDefault = ConvertFromDouble(0d);
        _maxDefault = ConvertFromDouble(100d);
        _effectiveMin = _minDefault;
        _effectiveMax = _maxDefault;
    }

    private bool _valueChangedLocally;

    public override Task SetParametersAsync(ParameterView parameters)
    {
        _minHasValue = parameters.TryGetValue<TValue?>(nameof(Min), out var minValue) && minValue is not null;
        _maxHasValue = parameters.TryGetValue<TValue?>(nameof(Max), out var maxValue) && maxValue is not null;
        _stepHasValue = parameters.TryGetValue<TValue?>(nameof(Step), out var stepValue) && stepValue is not null;

        if (parameters.TryGetValue<TValue?>(nameof(Value), out var value))
        {
            _valueHasValue = value is not null;
            _valueChangedLocally = false;
        }
        else if (!_valueChangedLocally)
        {
            _valueHasValue = false;
        }

        return base.SetParametersAsync(parameters);
    }

    protected override void OnParametersSet()
    {
        _effectiveMin = _minHasValue && Min is not null ? Min : _minDefault;
        _effectiveMax = _maxHasValue && Max is not null ? Max : _maxDefault;

        var numericType = NumericFieldValuePipeline.GetUnderlyingType(typeof(TValue));
        _usesFloatingPoint = numericType == typeof(float) || numericType == typeof(double);

        if (_usesFloatingPoint)
        {
            _minAsDouble = Convert.ToDouble(_effectiveMin, CultureInfo.InvariantCulture);
            _maxAsDouble = Convert.ToDouble(_effectiveMax, CultureInfo.InvariantCulture);

            if (!double.IsFinite(_minAsDouble))
                throw new ArgumentOutOfRangeException(nameof(Min), "Slider Min must be finite.");

            if (!double.IsFinite(_maxAsDouble))
                throw new ArgumentOutOfRangeException(nameof(Max), "Slider Max must be finite.");

            if (_minAsDouble >= _maxAsDouble)
                throw new ArgumentException("Slider Min must be less than Max.");

            if (Value is not null && !double.IsFinite(Convert.ToDouble(Value, CultureInfo.InvariantCulture)))
                throw new ArgumentOutOfRangeException(nameof(Value), "Slider Value must be finite.");
        }
        else
        {
            _minAsDecimal = Convert.ToDecimal(_effectiveMin, CultureInfo.InvariantCulture);
            _maxAsDecimal = Convert.ToDecimal(_effectiveMax, CultureInfo.InvariantCulture);

            if (_minAsDecimal >= _maxAsDecimal)
                throw new ArgumentException("Slider Min must be less than Max.");
        }

        if (_stepHasValue && !NumericFieldValuePipeline.IsPositiveFinite(Step))
            throw new ArgumentOutOfRangeException(nameof(Step), "Slider Step must be a positive finite number.");

        _thumbSize = ThumbSize ?? (Size == SliderSize.Small ? 16 : 20);
        if (_thumbSize <= 0)
            throw new ArgumentOutOfRangeException(nameof(ThumbSize), "Slider ThumbSize must be greater than zero.");
    }

    public override IEnumerable<string> GetClasses()
    {
        foreach (var cssClass in base.GetClasses())
            yield return cssClass;

        yield return "bui-slider";

        if (Size == SliderSize.Small && ThumbSize is null)
            yield return "small";

        if (Orientation == Orientation.Vertical)
            yield return "vertical";

        if (Disabled)
            yield return "disabled";
    }

    private string GetStyle()
    {
        return $"{Style}; --progress:{CalculateProgress().ToString("0.########", CultureInfo.InvariantCulture)}%; --thumb-size:{_thumbSize}px;";
    }

    protected override async Task OnAfterRenderAsync(bool firstRender)
    {
        try
        {
            if (firstRender)
            {
                _keyboardModule = await JsRuntime.InvokeAsync<IJSObjectReference>(
                    "import", "./_content/Bluent.UI/bluent.ui.slider.js");
                _keyboardBinding = await _keyboardModule.InvokeAsync<IJSObjectReference>(
                    "attachSliderKeyboard", _thumbElement);
            }

            var rect = await Dom.GetBoundingClientRectAsync(ControlSelector);
            if (rect is not null)
                _isRtl = string.Equals(rect.Direction, "rtl", StringComparison.OrdinalIgnoreCase);
        }
        catch (JSDisconnectedException)
        {
            // Interactive Server can disconnect while the component is being removed.
        }

        await base.OnAfterRenderAsync(firstRender);
    }

    private async Task OnPointerDown(PointerEventArgs args)
    {
        if (Disabled || args.Button != 0)
            return;

        _pointerId = args.PointerId;

        try
        {
            await Dom.RegisterPointerMoveHandler(this);
            await Dom.RegisterPointerUpHandler(this);
            await _thumbElement.FocusAsync(preventScroll: true);
            await CalculateValueFromPoint(args);
        }
        catch
        {
            await StopPointerTrackingAsync();
            throw;
        }
    }

    [JSInvokable]
    public async Task OnPointerMove(PointerEventArgs args)
    {
        if (Disabled || args.PointerId != _pointerId)
            return;

        await CalculateValueFromPoint(args);
    }

    [JSInvokable]
    public async Task OnPointerUp(PointerEventArgs args)
    {
        if (args.PointerId != _pointerId)
            return;

        await StopPointerTrackingAsync();
    }

    private async Task CalculateValueFromPoint(PointerEventArgs args)
    {
        var rect = await Dom.GetBoundingClientRectAsync(ControlSelector);
        if (rect is null)
            return;

        _isRtl = string.Equals(rect.Direction, "rtl", StringComparison.OrdinalIgnoreCase);

        var dimension = Orientation == Orientation.Vertical ? rect.Height : rect.Width;
        var usableSize = dimension - _thumbSize;
        if (!double.IsFinite(dimension) || usableSize <= 0)
            return;

        double fraction;
        if (Orientation == Orientation.Vertical)
        {
            fraction = (rect.Bottom - args.ClientY - (_thumbSize / 2d)) / usableSize;
        }
        else
        {
            fraction = (args.ClientX - rect.Left - (_thumbSize / 2d)) / usableSize;
            if (_isRtl)
                fraction = 1d - fraction;
        }

        fraction = Math.Clamp(fraction, 0d, 1d);

        if (_usesFloatingPoint)
        {
            var nextValue = InterpolateDouble(_minAsDouble, _maxAsDouble, fraction);
            if (_stepHasValue)
            {
                var step = Convert.ToDouble(Step, CultureInfo.InvariantCulture);
                var stepsFromMin = Math.Round((nextValue - _minAsDouble) / step, MidpointRounding.AwayFromZero);
                nextValue = _minAsDouble + (stepsFromMin * step);
            }

            await SetValueFromDoubleAsync(Math.Clamp(nextValue, _minAsDouble, _maxAsDouble));
        }
        else
        {
            var fractionDecimal = Convert.ToDecimal(fraction, CultureInfo.InvariantCulture);
            var nextValue = InterpolateDecimal(_minAsDecimal, _maxAsDecimal, fractionDecimal);

            if (_stepHasValue)
            {
                var step = Convert.ToDecimal(Step, CultureInfo.InvariantCulture);
                nextValue = SnapDecimalValue(nextValue, _minAsDecimal, _maxAsDecimal, step);
            }

            await SetValueFromDecimalAsync(Math.Clamp(nextValue, _minAsDecimal, _maxAsDecimal));
        }
    }

    private async Task HandleKeyDown(KeyboardEventArgs args)
    {
        if (Disabled)
            return;

        try
        {
            var rect = await Dom.GetBoundingClientRectAsync(ControlSelector);
            if (rect is not null)
                _isRtl = string.Equals(rect.Direction, "rtl", StringComparison.OrdinalIgnoreCase);
        }
        catch (JSDisconnectedException)
        {
            return;
        }

        var direction = args.Key switch
        {
            "ArrowLeft" when Orientation == Orientation.Horizontal => _isRtl ? 1 : -1,
            "ArrowRight" when Orientation == Orientation.Horizontal => _isRtl ? -1 : 1,
            "ArrowUp" => 1,
            "ArrowDown" => -1,
            _ => 0
        };

        if (direction != 0)
        {
            await StepValueAsync(direction);
            return;
        }

        if (args.Key == "Home")
        {
            await SetBoundAsync(_effectiveMin);
        }
        else if (args.Key == "End")
        {
            await SetBoundAsync(_effectiveMax);
        }
    }

    private async Task StepValueAsync(int direction)
    {
        var stepValue = _stepHasValue ? Step! : ConvertFromDouble(1d);
        var currentValue = _valueHasValue ? Value! : _effectiveMin;

        if (!NumericFieldValuePipeline.TryStep(
                currentValue,
                stepValue,
                _effectiveMin,
                _effectiveMax,
                hasCurrentValue: _valueHasValue,
                hasMinimum: true,
                hasMaximum: true,
                direction,
                out var nextValue))
        {
            return;
        }

        if (NumericFieldValuePipeline.Compare(currentValue, nextValue) == 0)
            return;

        Value = nextValue;
        _valueHasValue = true;
        _valueChangedLocally = true;
        await ValueChanged.InvokeAsync(Value);
        await InvokeAsync(StateHasChanged);
    }

    private async Task SetBoundAsync(TValue value)
    {
        if (NumericFieldValuePipeline.Compare(GetClampedValue(), value) == 0)
            return;

        Value = value;
        _valueHasValue = true;
        _valueChangedLocally = true;
        await ValueChanged.InvokeAsync(Value);
        await InvokeAsync(StateHasChanged);
    }

    private async Task SetValueFromDoubleAsync(double numericValue) =>
        await SetValueAsync(ConvertFromDouble(numericValue));

    private async Task SetValueFromDecimalAsync(decimal numericValue) =>
        await SetValueAsync(ConvertFromDecimal(numericValue));

    private async Task SetValueAsync(TValue value)
    {
        if (value is decimal decimalValue)
            value = (TValue)(object)NormalizeDecimal(decimalValue);

        var current = GetClampedValue();
        if (NumericFieldValuePipeline.Compare(current, value) == 0)
            return;

        Value = value;
        _valueHasValue = true;
        _valueChangedLocally = true;
        await ValueChanged.InvokeAsync(Value);
        await InvokeAsync(StateHasChanged);
    }

    private double CalculateProgress()
    {
        if (_usesFloatingPoint)
        {
            var current = Math.Clamp(Convert.ToDouble(GetClampedValue(), CultureInfo.InvariantCulture), _minAsDouble, _maxAsDouble);
            var span = _maxAsDouble - _minAsDouble;
            if (double.IsFinite(span))
                return ((current - _minAsDouble) / span) * 100d;

            // Avoid overflowing the span for ranges that straddle the double limits.
            return ((current / 2d - _minAsDouble / 2d) / (_maxAsDouble / 2d - _minAsDouble / 2d)) * 100d;
        }

        var currentDecimal = Math.Clamp(Convert.ToDecimal(GetClampedValue(), CultureInfo.InvariantCulture), _minAsDecimal, _maxAsDecimal);
        decimal numerator;
        decimal denominator;
        try
        {
            numerator = currentDecimal - _minAsDecimal;
            denominator = _maxAsDecimal - _minAsDecimal;
        }
        catch (OverflowException)
        {
            // Halving avoids overflow only for opposite-sign extreme decimal bounds.
            numerator = currentDecimal / 2m - _minAsDecimal / 2m;
            denominator = _maxAsDecimal / 2m - _minAsDecimal / 2m;
        }

        return (double)(numerator / denominator * 100m);
    }

    private TValue GetClampedValue()
    {
        if (_usesFloatingPoint)
        {
            var current = !_valueHasValue || Value is null ? _minAsDouble : Convert.ToDouble(Value, CultureInfo.InvariantCulture);
            return ConvertFromDouble(Math.Clamp(current, _minAsDouble, _maxAsDouble));
        }

        var currentDecimal = !_valueHasValue || Value is null ? _minAsDecimal : Convert.ToDecimal(Value, CultureInfo.InvariantCulture);
        return ConvertFromDecimal(Math.Clamp(currentDecimal, _minAsDecimal, _maxAsDecimal));
    }

    private string FormatVisibleValue(TValue value)
    {
        if (value is decimal decimalValue)
            return NormalizeDecimal(decimalValue).ToString(null, CultureInfo.CurrentCulture);

        if (value is IFormattable formattable)
            return formattable.ToString(null, CultureInfo.CurrentCulture) ?? string.Empty;

        return Convert.ToString(value, CultureInfo.CurrentCulture) ?? string.Empty;
    }

    private string? GetAdditionalAttribute(string name)
    {
        if (AdditionalAttributes is null)
            return null;

        var attribute = AdditionalAttributes.FirstOrDefault(pair =>
            string.Equals(pair.Key, name, StringComparison.OrdinalIgnoreCase));

        return attribute.Value?.ToString();
    }

    private static double InterpolateDouble(double minimum, double maximum, double fraction)
    {
        // Weighted interpolation avoids overflowing Max - Min when the interval crosses zero.
        if (minimum < 0d && maximum > 0d)
            return (minimum * (1d - fraction)) + (maximum * fraction);

        return minimum + ((maximum - minimum) * fraction);
    }

    private static decimal InterpolateDecimal(decimal minimum, decimal maximum, decimal fraction)
    {
        // Weighted interpolation avoids overflowing Max - Min when the interval crosses zero.
        if (minimum < 0m && maximum > 0m)
            return (minimum * (1m - fraction)) + (maximum * fraction);

        return minimum + ((maximum - minimum) * fraction);
    }

    private static decimal SnapDecimalValue(decimal value, decimal minimum, decimal maximum, decimal step)
    {
        // Work with the remainder instead of a quotient: (value - minimum) / step can
        // overflow even when the snapped value itself is representable.
        decimal distanceRemainder;
        if (minimum < 0m && value >= 0m)
        {
            // Avoid evaluating value - minimum for intervals spanning decimal.MinValue
            // through decimal.MaxValue. Both remainders are smaller than Step.
            var minimumRemainder = -(minimum % step);
            var valueRemainder = value % step;
            var complement = step - valueRemainder;
            distanceRemainder = minimumRemainder >= complement
                ? minimumRemainder - complement
                : minimumRemainder + valueRemainder;
        }
        else
        {
            distanceRemainder = (value - minimum) % step;
        }

        var lower = value - distanceRemainder;
        if (distanceRemainder < step - distanceRemainder)
            return lower;

        // Midpoints round away from the minimum. If the next step is beyond Max,
        // clamp to Max; when Max - lower itself exceeds Decimal's range, Step cannot
        // exceed that remaining distance and lower + Step is still representable.
        try
        {
            var remaining = maximum - lower;
            return step > remaining ? maximum : lower + step;
        }
        catch (OverflowException)
        {
            return lower + step;
        }
    }

    private static decimal NormalizeDecimal(decimal value) =>
        value == 0m ? 0m : value / 1.0000000000000000000000000000m;

    private static TValue ConvertFromDecimal(decimal value)
    {
        var targetType = NumericFieldValuePipeline.GetUnderlyingType(typeof(TValue));
        if (targetType == typeof(decimal))
            return (TValue)(object)NormalizeDecimal(value);

        value = Math.Round(value, MidpointRounding.AwayFromZero);
        var converted = Convert.ChangeType(value, targetType, CultureInfo.InvariantCulture);
        return (TValue)converted;
    }

    private static TValue ConvertFromDouble(double value)
    {
        var targetType = NumericFieldValuePipeline.GetUnderlyingType(typeof(TValue));

        if (targetType == typeof(decimal))
        {
            var decimalValue = NormalizeDecimal(Convert.ToDecimal(value, CultureInfo.InvariantCulture));
            return (TValue)(object)decimalValue;
        }

        if (targetType == typeof(float))
            return (TValue)(object)checked((float)value);

        if (targetType == typeof(double))
            return (TValue)(object)value;

        value = Math.Round(value, MidpointRounding.AwayFromZero);
        var converted = Convert.ChangeType(value, targetType, CultureInfo.InvariantCulture);
        return (TValue)converted;
    }

    private async Task StopPointerTrackingAsync()
    {
        if (_pointerId is null)
            return;

        _pointerId = null;

        try
        {
            await Dom.UnregisterPointerMoveHandler(this);
        }
        catch (JSDisconnectedException)
        {
            // The service still disposes its DotNetObjectReference in its finally block.
        }

        try
        {
            await Dom.UnregisterPointerUpHandler(this);
        }
        catch (JSDisconnectedException)
        {
            // The service still disposes its DotNetObjectReference in its finally block.
        }
    }

    public override async ValueTask DisposeAsync()
    {
        await StopPointerTrackingAsync();

        try
        {
            if (_keyboardBinding is not null)
            {
                await _keyboardBinding.InvokeVoidAsync("dispose");
                await _keyboardBinding.DisposeAsync();
            }
        }
        catch (JSDisconnectedException)
        {
            // Browser listeners are torn down with the disconnected document.
        }
        finally
        {
            _keyboardBinding = null;
        }

        try
        {
            if (_keyboardModule is not null)
                await _keyboardModule.DisposeAsync();
        }
        catch (JSDisconnectedException)
        {
            // The interactive Server circuit may already be gone.
        }
        finally
        {
            _keyboardModule = null;
        }

        await base.DisposeAsync();
    }
}
