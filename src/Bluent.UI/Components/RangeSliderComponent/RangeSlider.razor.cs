using System.Globalization;
using Bluent.UI.Components.NumericFieldComponent.Internal;
using Bluent.UI.Components.RangeSliderComponent.Resources;
using Bluent.UI.Interops.Abstractions;
using Bluent.UI.Services.Abstractions;
using Microsoft.AspNetCore.Components;
using Microsoft.AspNetCore.Components.Web;
using Microsoft.Extensions.Localization;
using Microsoft.JSInterop;

namespace Bluent.UI.Components;

/// <summary>
/// A two-endpoint numeric range control. The lower and upper thumbs keep their
/// identities and are constrained by one another; the values may be equal.
/// </summary>
public partial class RangeSlider<TValue> : IPointerMoveEventHandler, IPointerUpEventHandler
{
    private enum ActiveThumb { Lower, Upper }

    private TValue _effectiveMin = default!;
    private TValue _effectiveMax = default!;
    private TValue _minDefault = default!;
    private TValue _maxDefault = default!;
    private decimal _minAsDecimal;
    private decimal _maxAsDecimal;
    private double _minAsDouble;
    private double _maxAsDouble;
    private bool _usesFloatingPoint;
    private bool _minHasValue;
    private bool _maxHasValue;
    private bool _stepHasValue;
    private bool _valueHasValue;
    private bool _valueChangedLocally;
    private bool _isRtl;
    private int _thumbSize = 20;
    private long? _pointerId;
    private ActiveThumb _activeThumb;
    private ValueRange<TValue> _localRange = default!;
    private ElementReference _rootElement;
    private IJSObjectReference? _keyboardModule;
    private IJSObjectReference? _keyboardBinding;
    private ElementReference _lowerThumbElement;
    private ElementReference _upperThumbElement;

    [Parameter] public TValue? Min { get; set; }
    [Parameter] public TValue? Max { get; set; }
    [Parameter] public ValueRange<TValue>? Value { get; set; }
    [Parameter] public EventCallback<ValueRange<TValue>?> ValueChanged { get; set; }
    [Parameter] public TValue? Step { get; set; }
    [Parameter] public int? ThumbSize { get; set; }
    [Parameter] public Orientation Orientation { get; set; } = Orientation.Horizontal;
    [Parameter] public SliderSize Size { get; set; } = SliderSize.Medium;
    [Parameter] public bool Disabled { get; set; }
    [Parameter] public string? Label { get; set; }
    [Parameter] public string? MinThumbLabel { get; set; }
    [Parameter] public string? MaxThumbLabel { get; set; }
    [Parameter] public string? MinValueText { get; set; }
    [Parameter] public string? MaxValueText { get; set; }
    [Parameter] public bool ShowValue { get; set; }

    [Inject] private IDomHelper Dom { get; set; } = default!;
    [Inject] private IJSRuntime JsRuntime { get; set; } = default!;
    [Inject] private IStringLocalizer<RangeSliderResources> Localizer { get; set; } = default!;

    private string RailSelector => $"#{Id} > .rail";
    private string LabelId => $"{Id}-label";
    private string AriaOrientation => Orientation == Orientation.Vertical ? "vertical" : "horizontal";
    private string AriaLowerMin => NumericFieldValuePipeline.FormatAriaValue(_effectiveMin) ?? "0";
    private string AriaLowerMax => NumericFieldValuePipeline.FormatAriaValue(GetCurrentRange().Max) ?? AriaLowerMin;
    private string AriaUpperMin => NumericFieldValuePipeline.FormatAriaValue(GetCurrentRange().Min) ?? AriaLowerMin;
    private string AriaUpperMax => NumericFieldValuePipeline.FormatAriaValue(_effectiveMax) ?? "100";
    private string AriaLowerNow => NumericFieldValuePipeline.FormatAriaValue(GetCurrentRange().Min) ?? AriaLowerMin;
    private string AriaUpperNow => NumericFieldValuePipeline.FormatAriaValue(GetCurrentRange().Max) ?? AriaUpperMax;
    private string LowerAccessibleLabel => GetThumbAccessibleLabel(true);
    private string UpperAccessibleLabel => GetThumbAccessibleLabel(false);
    private string? AccessibleDescribedBy => EmptyToNull(GetAdditionalAttribute("aria-describedby"));
    private string? GroupLabelledBy => !string.IsNullOrWhiteSpace(Label) ? LabelId : EmptyToNull(GetAdditionalAttribute("aria-labelledby"));

    public RangeSlider()
    {
        if (!NumericFieldValuePipeline.IsSupportedType(typeof(TValue)))
            throw new NotSupportedException($"RangeSlider does not support numeric type '{typeof(TValue).Name}'.");
        _minDefault = ConvertFromDecimal(0m);
        _maxDefault = ConvertFromDecimal(100m);
        _effectiveMin = _minDefault;
        _effectiveMax = _maxDefault;
        _localRange = new ValueRange<TValue>(_minDefault, _maxDefault);
    }

    public override Task SetParametersAsync(ParameterView parameters)
    {
        _minHasValue = parameters.TryGetValue<TValue?>(nameof(Min), out var min) && min is not null;
        _maxHasValue = parameters.TryGetValue<TValue?>(nameof(Max), out var max) && max is not null;
        _stepHasValue = parameters.TryGetValue<TValue?>(nameof(Step), out var step) && step is not null;

        if (parameters.TryGetValue<ValueRange<TValue>?>(nameof(Value), out var range))
        {
            _valueHasValue = range is not null;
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
                throw new ArgumentOutOfRangeException(nameof(Min), "RangeSlider Min must be finite.");
            if (!double.IsFinite(_maxAsDouble))
                throw new ArgumentOutOfRangeException(nameof(Max), "RangeSlider Max must be finite.");
            if (_minAsDouble >= _maxAsDouble)
                throw new ArgumentException("RangeSlider Min must be less than Max.");
        }
        else
        {
            _minAsDecimal = Convert.ToDecimal(_effectiveMin, CultureInfo.InvariantCulture);
            _maxAsDecimal = Convert.ToDecimal(_effectiveMax, CultureInfo.InvariantCulture);
            if (_minAsDecimal >= _maxAsDecimal)
                throw new ArgumentException("RangeSlider Min must be less than Max.");
        }

        if (_stepHasValue && !NumericFieldValuePipeline.IsPositiveFinite(Step))
            throw new ArgumentOutOfRangeException(nameof(Step), "RangeSlider Step must be a positive finite number.");
        _thumbSize = ThumbSize ?? (Size == SliderSize.Small ? 16 : 20);
        if (_thumbSize <= 0)
            throw new ArgumentOutOfRangeException(nameof(ThumbSize), "RangeSlider ThumbSize must be greater than zero.");
        ValidateRange(GetCurrentRange());
    }

    public override IEnumerable<string> GetClasses()
    {
        foreach (var cssClass in base.GetClasses())
            yield return cssClass;
        yield return "bui-range-slider";
        if (Size == SliderSize.Small && ThumbSize is null) yield return "small";
        if (Orientation == Orientation.Vertical) yield return "vertical";
        if (Disabled) yield return "disabled";
    }

    private ValueRange<TValue> GetCurrentRange()
    {
        if (_valueHasValue && Value is not null) return Value;
        if (_valueChangedLocally) return _localRange;
        return new ValueRange<TValue>(_effectiveMin, _effectiveMax);
    }

    private void ValidateRange(ValueRange<TValue> range)
    {
        if (range.Min is null || range.Max is null)
            throw new ArgumentException("RangeSlider values cannot be null.", nameof(Value));
        if (!NumericFieldValuePipeline.IsFinite(range.Min) || !NumericFieldValuePipeline.IsFinite(range.Max))
            throw new ArgumentOutOfRangeException(nameof(Value), "RangeSlider values must be finite.");
        if (NumericFieldValuePipeline.Compare(range.Min, range.Max) > 0)
            throw new ArgumentException("RangeSlider Value.Min must be less than or equal to Value.Max.", nameof(Value));
        if (NumericFieldValuePipeline.Compare(range.Min, _effectiveMin) < 0 ||
            NumericFieldValuePipeline.Compare(range.Max, _effectiveMax) > 0)
            throw new ArgumentOutOfRangeException(nameof(Value), "RangeSlider values must remain within Min and Max.");
    }

    private string GetStyle()
    {
        var range = GetCurrentRange();
        var lowerProgress = CalculateProgress(range.Min) * 100d;
        var upperProgress = CalculateProgress(range.Max) * 100d;
        var horizontal = Orientation == Orientation.Horizontal;
        var lowerVisual = horizontal && _isRtl ? 100d - lowerProgress : lowerProgress;
        var upperVisual = horizontal && _isRtl ? 100d - upperProgress : upperProgress;
        var start = horizontal ? Math.Min(lowerVisual, upperVisual) : 100d - upperProgress;
        var size = Math.Abs(upperProgress - lowerProgress);
        return $"{Style}; --lower-progress:{FormatPercent(lowerVisual)}%; --upper-progress:{FormatPercent(upperVisual)}%; --range-start:{FormatPercent(start)}%; --range-size:{FormatPercent(size)}%; --thumb-size:{_thumbSize}px;";
    }

    private static string FormatPercent(double value) => value.ToString("0.########", CultureInfo.InvariantCulture);

    private string GetThumbAccessibleLabel(bool lower)
    {
        var endpoint = lower ? MinThumbLabel : MaxThumbLabel;
        var groupName = string.IsNullOrWhiteSpace(Label) ? GetAdditionalAttribute("aria-label") : Label;
        if (!string.IsNullOrWhiteSpace(endpoint))
            return string.IsNullOrWhiteSpace(groupName) ? endpoint : $"{groupName}, {endpoint}";
        var fallback = lower ? Localizer["MinimumValue"].Value : Localizer["MaximumValue"].Value;
        return string.IsNullOrWhiteSpace(groupName) ? fallback : $"{groupName}, {fallback}";
    }

    private static string? EmptyToNull(string value) => string.IsNullOrWhiteSpace(value) ? null : value;

    private string GetAdditionalAttribute(string name)
    {
        if (AdditionalAttributes is null) return string.Empty;
        var attribute = AdditionalAttributes.FirstOrDefault(pair =>
            string.Equals(pair.Key, name, StringComparison.OrdinalIgnoreCase));
        return attribute.Value?.ToString() ?? string.Empty;
    }

    private string FormatVisibleValue(TValue value)
    {
        if (value is decimal decimalValue)
            return NormalizeDecimal(decimalValue).ToString(null, CultureInfo.CurrentCulture);

        if (value is IFormattable formattable)
            return formattable.ToString(null, CultureInfo.CurrentCulture) ?? string.Empty;
        return Convert.ToString(value, CultureInfo.CurrentCulture) ?? string.Empty;
    }

    private string LowerVisibleValue => MinValueText ?? FormatVisibleValue(GetCurrentRange().Min);
    private string UpperVisibleValue => MaxValueText ?? FormatVisibleValue(GetCurrentRange().Max);

    protected override async Task OnAfterRenderAsync(bool firstRender)
    {
        try
        {
            if (firstRender)
            {
                _keyboardModule = await JsRuntime.InvokeAsync<IJSObjectReference>(
                    "import", "./_content/Bluent.UI/bluent.ui.range-slider.js");
                _keyboardBinding = await _keyboardModule.InvokeAsync<IJSObjectReference>(
                    "attachRangeSliderKeyboard", _rootElement);
            }

            var rect = await Dom.GetBoundingClientRectAsync(RailSelector);
            if (rect is not null)
            {
                var isRtl = string.Equals(rect.Direction, "rtl", StringComparison.OrdinalIgnoreCase);
                if (_isRtl != isRtl)
                {
                    _isRtl = isRtl;
                    await InvokeAsync(StateHasChanged);
                }
            }
        }
        catch (JSDisconnectedException)
        {
            // Interactive Server may disconnect while the component is being removed.
        }
        await base.OnAfterRenderAsync(firstRender);
    }

    private async Task OnTrackPointerDown(PointerEventArgs args)
    {
        if (Disabled || args.Button != 0 || _pointerId is not null) return;
        var selected = await SelectNearestThumbAsync(args);
        await BeginPointerTrackingAsync(args, selected);
    }

    private Task OnLowerPointerDown(PointerEventArgs args) => BeginPointerTrackingAsync(args, ActiveThumb.Lower);
    private Task OnUpperPointerDown(PointerEventArgs args) => BeginPointerTrackingAsync(args, ActiveThumb.Upper);

    private async Task BeginPointerTrackingAsync(PointerEventArgs args, ActiveThumb thumb)
    {
        if (Disabled || args.Button != 0 || _pointerId is not null) return;
        _pointerId = args.PointerId;
        _activeThumb = thumb;
        try
        {
            await Dom.RegisterPointerMoveHandler(this);
            await Dom.RegisterPointerUpHandler(this);
            if (thumb == ActiveThumb.Lower)
                await _lowerThumbElement.FocusAsync(preventScroll: true);
            else
                await _upperThumbElement.FocusAsync(preventScroll: true);
            await CalculateValueFromPointAsync(args);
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
        if (Disabled || args.PointerId != _pointerId) return;
        await CalculateValueFromPointAsync(args);
    }

    [JSInvokable]
    public async Task OnPointerUp(PointerEventArgs args)
    {
        if (args.PointerId != _pointerId) return;
        await StopPointerTrackingAsync();
    }

    private async Task<ActiveThumb> SelectNearestThumbAsync(PointerEventArgs args)
    {
        var rect = await Dom.GetBoundingClientRectAsync(RailSelector);
        if (rect is null) return ActiveThumb.Lower;
        _isRtl = string.Equals(rect.Direction, "rtl", StringComparison.OrdinalIgnoreCase);
        var pointer = GetFractionFromPoint(args, rect);
        var range = GetCurrentRange();
        var lower = CalculateProgress(range.Min);
        var upper = CalculateProgress(range.Max);
        return Math.Abs(pointer - lower) <= Math.Abs(pointer - upper)
            ? ActiveThumb.Lower
            : ActiveThumb.Upper;
    }

    private async Task CalculateValueFromPointAsync(PointerEventArgs args)
    {
        var rect = await Dom.GetBoundingClientRectAsync(RailSelector);
        if (rect is null) return;
        _isRtl = string.Equals(rect.Direction, "rtl", StringComparison.OrdinalIgnoreCase);
        var fraction = Math.Clamp(GetFractionFromPoint(args, rect), 0d, 1d);
        var requested = GetValueFromFraction(fraction);
        var current = GetCurrentRange();
        var lower = current.Min;
        var upper = current.Max;
        if (_activeThumb == ActiveThumb.Lower)
            lower = NumericFieldValuePipeline.Compare(requested, upper) > 0 ? upper : requested;
        else
            upper = NumericFieldValuePipeline.Compare(requested, lower) < 0 ? lower : requested;
        await SetRangeAsync(lower, upper);
    }

    private double GetFractionFromPoint(PointerEventArgs args, DomRect rect)
    {
        if (Orientation == Orientation.Vertical)
        {
            if (!double.IsFinite(rect.Height) || rect.Height <= 0) return 0d;
            return (rect.Bottom - args.ClientY) / rect.Height;
        }
        if (!double.IsFinite(rect.Width) || rect.Width <= 0) return 0d;
        var fraction = (args.ClientX - rect.Left) / rect.Width;
        return _isRtl ? 1d - fraction : fraction;
    }

    private Task OnLowerKeyDown(KeyboardEventArgs args) => HandleKeyDownAsync(args, ActiveThumb.Lower);
    private Task OnUpperKeyDown(KeyboardEventArgs args) => HandleKeyDownAsync(args, ActiveThumb.Upper);

    private bool ShouldPreventDefault(KeyboardEventArgs args) => args.Key is
        "ArrowLeft" or "ArrowRight" or "ArrowUp" or "ArrowDown" or "PageUp" or "PageDown" or "Home" or "End";

    private async Task HandleKeyDownAsync(KeyboardEventArgs args, ActiveThumb thumb)
    {
        if (Disabled) return;
        try
        {
            var rect = await Dom.GetBoundingClientRectAsync(RailSelector);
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
            "PageUp" => 1,
            "PageDown" => -1,
            _ => 0
        };
        if (direction != 0)
        {
            var repeat = args.Key is "PageUp" or "PageDown" ? 10 : 1;
            for (var index = 0; index < repeat; index++)
                if (!await StepThumbAsync(thumb, direction)) break;
            return;
        }

        if (args.Key is "Home" or "End")
        {
            var range = GetCurrentRange();
            if (thumb == ActiveThumb.Lower)
                await SetRangeAsync(args.Key == "Home" ? _effectiveMin : range.Max, range.Max);
            else
                await SetRangeAsync(range.Min, args.Key == "Home" ? range.Min : _effectiveMax);
        }
    }

    private async Task<bool> StepThumbAsync(ActiveThumb thumb, int direction)
    {
        var range = GetCurrentRange();
        var current = thumb == ActiveThumb.Lower ? range.Min : range.Max;
        var minimum = thumb == ActiveThumb.Lower ? _effectiveMin : range.Min;
        var maximum = thumb == ActiveThumb.Lower ? range.Max : _effectiveMax;
        var step = _stepHasValue ? Step! : ConvertFromDecimal(1m);
        if (!NumericFieldValuePipeline.TryStep(current, step, minimum, maximum,
                hasCurrentValue: true, hasMinimum: true, hasMaximum: true,
                direction, out var next))
            return false;
        if (NumericFieldValuePipeline.Compare(current, next) == 0) return false;
        if (thumb == ActiveThumb.Lower)
            await SetRangeAsync(next, range.Max);
        else
            await SetRangeAsync(range.Min, next);
        return true;
    }

    private async Task SetRangeAsync(TValue lower, TValue upper)
    {
        if (lower is decimal lowerDecimal)
            lower = (TValue)(object)NormalizeDecimal(lowerDecimal);
        if (upper is decimal upperDecimal)
            upper = (TValue)(object)NormalizeDecimal(upperDecimal);
        if (NumericFieldValuePipeline.Compare(lower, upper) > 0)
            throw new InvalidOperationException("RangeSlider endpoints cannot cross.");
        var current = GetCurrentRange();
        if (NumericFieldValuePipeline.Compare(current.Min, lower) == 0 &&
            NumericFieldValuePipeline.Compare(current.Max, upper) == 0)
            return;
        var next = new ValueRange<TValue>(lower, upper);
        _localRange = next;
        Value = next;
        _valueHasValue = true;
        _valueChangedLocally = true;
        await ValueChanged.InvokeAsync(next);
        await InvokeAsync(StateHasChanged);
    }

    private TValue GetValueFromFraction(double fraction)
    {
        if (_usesFloatingPoint)
        {
            var value = InterpolateDouble(_minAsDouble, _maxAsDouble, fraction);
            if (_stepHasValue)
                value = SnapDoubleValue(value, _minAsDouble, _maxAsDouble,
                    Convert.ToDouble(Step, CultureInfo.InvariantCulture));
            return ConvertFromDouble(Math.Clamp(value, _minAsDouble, _maxAsDouble));
        }
        var fractionDecimal = Convert.ToDecimal(fraction, CultureInfo.InvariantCulture);
        var decimalValue = InterpolateDecimal(_minAsDecimal, _maxAsDecimal, fractionDecimal);
        if (_stepHasValue)
            decimalValue = SnapDecimalValue(decimalValue, _minAsDecimal, _maxAsDecimal,
                Convert.ToDecimal(Step, CultureInfo.InvariantCulture));
        return ConvertFromDecimal(Math.Clamp(decimalValue, _minAsDecimal, _maxAsDecimal));
    }

    private double CalculateProgress(TValue value)
    {
        if (_usesFloatingPoint)
        {
            var current = Math.Clamp(Convert.ToDouble(value, CultureInfo.InvariantCulture), _minAsDouble, _maxAsDouble);
            var numerator = current - _minAsDouble;
            var denominator = _maxAsDouble - _minAsDouble;
            if (!double.IsFinite(denominator))
            {
                numerator = current / 2d - _minAsDouble / 2d;
                denominator = _maxAsDouble / 2d - _minAsDouble / 2d;
            }
            return Math.Clamp(numerator / denominator, 0d, 1d);
        }

        // Keep the actual numeric value and all public/ARIA values in TValue. Only
        // the visual percentage is converted to double so the full decimal domain
        // (-decimal.MaxValue through +decimal.MaxValue) cannot overflow on subtraction.
        var currentNumber = (double)Convert.ToDecimal(value, CultureInfo.InvariantCulture);
        var minimumNumber = (double)_minAsDecimal;
        var maximumNumber = (double)_maxAsDecimal;
        var denominatorNumber = maximumNumber - minimumNumber;
        var numeratorNumber = currentNumber - minimumNumber;
        return Math.Clamp(numeratorNumber / denominatorNumber, 0d, 1d);
    }

    private static double InterpolateDouble(double minimum, double maximum, double fraction)
    {
        if (minimum < 0d && maximum > 0d)
            return minimum * (1d - fraction) + maximum * fraction;
        return minimum + ((maximum - minimum) * fraction);
    }

    private static decimal InterpolateDecimal(decimal minimum, decimal maximum, decimal fraction)
    {
        if (minimum < 0m && maximum > 0m)
            return minimum * (1m - fraction) + maximum * fraction;
        return minimum + ((maximum - minimum) * fraction);
    }

    private static double SnapDoubleValue(double value, double minimum, double maximum, double step)
    {
        double remainder;
        if (minimum < 0d && value >= 0d)
        {
            var minimumRemainder = -(minimum % step);
            var valueRemainder = value % step;
            var complement = step - valueRemainder;
            remainder = minimumRemainder >= complement
                ? minimumRemainder - complement
                : minimumRemainder + valueRemainder;
        }
        else
            remainder = (value - minimum) % step;

        var lower = Math.Max(minimum, value - remainder);
        if (remainder < step - remainder) return lower;
        var remaining = maximum - lower;
        return step > remaining ? maximum : Math.Min(maximum, lower + step);
    }

    private static decimal SnapDecimalValue(decimal value, decimal minimum, decimal maximum, decimal step)
    {
        decimal remainder;
        if (minimum < 0m && value >= 0m)
        {
            var minimumRemainder = -(minimum % step);
            var valueRemainder = value % step;
            var complement = step - valueRemainder;
            remainder = minimumRemainder >= complement
                ? minimumRemainder - complement
                : minimumRemainder + valueRemainder;
        }
        else
            remainder = (value - minimum) % step;

        var lower = value - remainder;
        if (remainder < step - remainder) return Math.Max(minimum, lower);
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
        if (targetType == typeof(decimal)) return (TValue)(object)NormalizeDecimal(value);
        value = Math.Round(value, MidpointRounding.AwayFromZero);
        return (TValue)Convert.ChangeType(value, targetType, CultureInfo.InvariantCulture);
    }

    private static TValue ConvertFromDouble(double value)
    {
        var targetType = NumericFieldValuePipeline.GetUnderlyingType(typeof(TValue));
        if (targetType == typeof(decimal)) return (TValue)(object)NormalizeDecimal(Convert.ToDecimal(value, CultureInfo.InvariantCulture));
        if (targetType == typeof(float)) return (TValue)(object)checked((float)value);
        if (targetType == typeof(double)) return (TValue)(object)value;
        value = Math.Round(value, MidpointRounding.AwayFromZero);
        return (TValue)Convert.ChangeType(value, targetType, CultureInfo.InvariantCulture);
    }

    private async Task StopPointerTrackingAsync()
    {
        if (_pointerId is null) return;
        _pointerId = null;
        try { await Dom.UnregisterPointerMoveHandler(this); }
        catch (JSDisconnectedException) { /* DotNetObjectReference is disposed by DomHelper. */ }
        catch (ObjectDisposedException) { /* Service is already shutting down. */ }
        try { await Dom.UnregisterPointerUpHandler(this); }
        catch (JSDisconnectedException) { /* DotNetObjectReference is disposed by DomHelper. */ }
        catch (ObjectDisposedException) { /* Service is already shutting down. */ }
    }

    public override async ValueTask DisposeAsync()
    {
        await StopPointerTrackingAsync();
        await base.DisposeAsync();
    }
}
