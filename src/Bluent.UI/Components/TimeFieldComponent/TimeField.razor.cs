using Bluent.UI.Components.TimeFieldComponent.Internal;
using Microsoft.AspNetCore.Components;
using Microsoft.Extensions.Localization;
using System.Diagnostics.CodeAnalysis;
using System.Globalization;
using System.Linq;

namespace Bluent.UI.Components;

public partial class TimeField<TValue>
{
    private string _parsingErrorMessage = "The {0} field is not a valid time.";

    /// <summary>
    /// Gets or sets the error message used when displaying a parsing error.
    /// </summary>
    [Parameter] public string ParsingErrorMessage { get; set; } = string.Empty;

    /// <summary>
    /// Gets or sets whether seconds are included in the input and formatted value.
    /// </summary>
    [Parameter] public bool Seconds { get; set; }

    /// <summary>
    /// Gets or sets the culture used for clock-time parsing, formatting and validation messages.
    /// TimeSpan values use an invariant elapsed-time structure.
    /// </summary>
    [Parameter] public CultureInfo Culture { get; set; } = CultureInfo.CurrentUICulture;

    [Inject] private IStringLocalizer<TimeFieldComponent.Resources.TimeField> Localizer { get; set; } = default!;

    public TimeField()
    {
        var type = Nullable.GetUnderlyingType(typeof(TValue)) ?? typeof(TValue);

        if (type != typeof(TimeSpan) &&
            type != typeof(TimeOnly) &&
            type != typeof(DateTime))
        {
            throw new InvalidOperationException($"Unsupported {GetType()} type param '{type}'.");
        }
    }

    /// <inheritdoc />
    protected override void OnParametersSet()
    {
        _parsingErrorMessage = string.IsNullOrEmpty(ParsingErrorMessage)
            ? Localizer["ParsingErrorMessage"]
            : ParsingErrorMessage;

        var currentValueAsString = FormatValueAsString(Value);
        if (currentValueAsString != CurrentValueAsString)
            CurrentValueAsString = currentValueAsString;

        base.OnParametersSet();
    }

    protected override string? FormatValueAsString(TValue? value)
    {
        if (value is null)
            return null;

        return value switch
        {
            TimeOnly timeOnly => TimeFieldValueParser.FormatClockTime(timeOnly, Seconds, Culture),
            DateTime dateTime => TimeFieldValueParser.FormatClockTime(dateTime, Seconds, Culture),
            TimeSpan timeSpan => TimeFieldValueParser.FormatDuration(timeSpan, Seconds),
            _ => null
        };
    }

    protected override bool TryParseValueFromString(
        string? value,
        [MaybeNullWhen(false)] out TValue result,
        [NotNullWhen(false)] out string? validationErrorMessage)
    {
        if (string.IsNullOrWhiteSpace(value))
        {
            if (Nullable.GetUnderlyingType(typeof(TValue)) is not null)
            {
                result = default!;
                validationErrorMessage = null;
                return true;
            }

            return SetParsingError(out result, out validationErrorMessage);
        }

        var type = Nullable.GetUnderlyingType(typeof(TValue)) ?? typeof(TValue);

        if (type == typeof(TimeOnly) &&
            TimeFieldValueParser.TryParseClockTime(value, Seconds, Culture, out var timeOnly))
        {
            result = (TValue)(object)timeOnly;
            validationErrorMessage = null;
            return true;
        }

        if (type == typeof(DateTime) &&
            TimeFieldValueParser.TryParseClockTime(value, Seconds, Culture, out var parsedTime))
        {
            // A DateTime binding represents a time on its existing calendar date.
            // A nullable DateTime that is still empty uses today's date without assuming a time zone.
            var dateTimeValue = Value is DateTime currentDateTime
                ? currentDateTime
                : DateTime.SpecifyKind(DateTime.Today, DateTimeKind.Unspecified);

            var combined = new DateTime(
                dateTimeValue.Year,
                dateTimeValue.Month,
                dateTimeValue.Day,
                parsedTime.Hour,
                parsedTime.Minute,
                parsedTime.Second,
                dateTimeValue.Kind);

            result = (TValue)(object)combined;
            validationErrorMessage = null;
            return true;
        }

        if (type == typeof(TimeSpan) &&
            TimeFieldValueParser.TryParseDuration(value, Seconds, out var duration))
        {
            result = (TValue)(object)duration;
            validationErrorMessage = null;
            return true;
        }

        return SetParsingError(out result, out validationErrorMessage);
    }

    private bool SetParsingError(
        [MaybeNullWhen(false)] out TValue result,
        [NotNullWhen(false)] out string? validationErrorMessage)
    {
        result = default;
        validationErrorMessage = string.Format(
            Culture,
            _parsingErrorMessage,
            DisplayName ?? FieldIdentifier.FieldName);
        return false;
    }

    private bool IsFieldInvalid =>
        EditContext?.GetValidationMessages(FieldIdentifier).Any() == true;

    private string GetTimeFieldClass()
    {
        var classes = new[] { Class, CssClass }
            .Where(value => !string.IsNullOrWhiteSpace(value))
            .SelectMany(value => value!.Split(' ', StringSplitOptions.RemoveEmptyEntries))
            .Where(value => !IsFieldInvalid || !string.Equals(value, "valid", StringComparison.OrdinalIgnoreCase))
            .Distinct(StringComparer.Ordinal)
            .ToList();

        if (IsFieldInvalid && !classes.Contains("invalid", StringComparer.Ordinal))
            classes.Add("invalid");

        return string.Join(' ', classes);
    }

    private string GetMask()
    {
        var type = Nullable.GetUnderlyingType(typeof(TValue)) ?? typeof(TValue);

        return type == typeof(TimeOnly) || type == typeof(DateTime)
            ? TimeFieldValueParser.GetClockTimeMask(Culture, Seconds)
            : TimeFieldValueParser.GetDurationMask(Seconds);
    }
}