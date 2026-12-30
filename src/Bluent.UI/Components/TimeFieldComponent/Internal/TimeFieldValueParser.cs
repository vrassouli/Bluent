using System.Globalization;
using System.Text.RegularExpressions;

namespace Bluent.UI.Components.TimeFieldComponent.Internal;

/// <summary>
/// Defines the textual contract for the typed TimeField values.
/// Clock times are culture-aware; durations use an invariant elapsed-time shape.
/// </summary>
internal static class TimeFieldValueParser
{
    private static readonly string[] ClockTimeFormats =
    [
        "H:m", "H:mm", "HH:m", "HH:mm"
    ];

    private static readonly string[] ClockTimeWithSecondsFormats =
    [
        "H:m:s", "H:m:ss", "H:mm:s", "H:mm:ss",
        "HH:m:s", "HH:m:ss", "HH:mm:s", "HH:mm:ss"
    ];

    private static readonly Regex DurationWithoutSeconds = new(
        @"^(?<sign>-)?(?:(?<days>\d{1,10})\.)?(?<hours>\d{1,2}):(?<minutes>\d{1,2})$",
        RegexOptions.CultureInvariant | RegexOptions.Compiled);

    private static readonly Regex DurationWithSeconds = new(
        @"^(?<sign>-)?(?:(?<days>\d{1,10})\.)?(?<hours>\d{1,2}):(?<minutes>\d{1,2}):(?<seconds>\d{1,2})$",
        RegexOptions.CultureInvariant | RegexOptions.Compiled);

    public static string GetClockTimeMask(CultureInfo culture, bool seconds)
    {
        ArgumentNullException.ThrowIfNull(culture);

        var separator = Regex.Escape(culture.DateTimeFormat.TimeSeparator);
        var pattern = $@"^\d{{1,2}}{separator}\d{{1,2}}";

        if (seconds)
            pattern += $@"{separator}\d{{1,2}}";

        return pattern + "$";
    }

    public static string GetDurationMask(bool seconds)
    {
        var pattern = @"^-?(?:\d{1,10}\.)?\d{1,2}:\d{1,2}";

        if (seconds)
            pattern += @":\d{1,2}";

        return pattern + "$";
    }

    public static string FormatClockTime(TimeOnly value, bool seconds, CultureInfo culture)
    {
        ArgumentNullException.ThrowIfNull(culture);
        return value.ToString(seconds ? "HH:mm:ss" : "HH:mm", culture);
    }

    public static string FormatClockTime(DateTime value, bool seconds, CultureInfo culture)
    {
        ArgumentNullException.ThrowIfNull(culture);
        return value.ToString(seconds ? "HH:mm:ss" : "HH:mm", culture);
    }

    public static string FormatDuration(TimeSpan value, bool seconds)
    {
        // Work with an unsigned magnitude so TimeSpan.MinValue is safe as well.
        var ticks = value.Ticks;
        var magnitude = ticks < 0
            ? (ulong)(-(ticks + 1)) + 1UL
            : (ulong)ticks;

        var totalSeconds = magnitude / (ulong)TimeSpan.TicksPerSecond;
        var days = totalSeconds / 86_400UL;
        var hours = (totalSeconds % 86_400UL) / 3_600UL;
        var minutes = (totalSeconds % 3_600UL) / 60UL;
        var remainingSeconds = totalSeconds % 60UL;

        var sign = ticks < 0 ? "-" : string.Empty;
        var dayPrefix = days > 0 ? days.ToString(CultureInfo.InvariantCulture) + "." : string.Empty;
        var result = $"{sign}{dayPrefix}{hours:D2}:{minutes:D2}";

        return seconds ? $"{result}:{remainingSeconds:D2}" : result;
    }

    public static bool TryParseClockTime(
        string? value,
        bool seconds,
        CultureInfo culture,
        out TimeOnly result)
    {
        ArgumentNullException.ThrowIfNull(culture);
        result = default;

        if (string.IsNullOrWhiteSpace(value))
            return false;

        var formats = seconds ? ClockTimeWithSecondsFormats : ClockTimeFormats;
        return TimeOnly.TryParseExact(
            value,
            formats,
            culture,
            DateTimeStyles.None,
            out result);
    }

    public static bool TryParseDuration(string? value, bool seconds, out TimeSpan result)
    {
        result = default;

        if (string.IsNullOrWhiteSpace(value))
            return false;

        var match = (seconds ? DurationWithSeconds : DurationWithoutSeconds).Match(value);
        if (!match.Success)
            return false;

        if (!TryReadComponent(match, "days", defaultValue: 0, out var days) ||
            !TryReadComponent(match, "hours", defaultValue: 0, out var hours) ||
            !TryReadComponent(match, "minutes", defaultValue: 0, out var minutes) ||
            !TryReadComponent(match, "seconds", defaultValue: 0, out var remainingSeconds))
        {
            return false;
        }

        // The day prefix is the explicit way to represent durations >= 24 hours.
        // Clock hours, minutes and seconds are therefore bounded to their normal ranges.
        if (hours > 23 || minutes > 59 || remainingSeconds > 59)
            return false;

        try
        {
            var totalSeconds = checked(
                checked(days * 86_400L) +
                checked(hours * 3_600L) +
                checked(minutes * 60L) +
                remainingSeconds);

            var ticks = checked(totalSeconds * TimeSpan.TicksPerSecond);
            if (match.Groups["sign"].Success)
                ticks = checked(-ticks);

            result = TimeSpan.FromTicks(ticks);
            return true;
        }
        catch (OverflowException)
        {
            return false;
        }
    }

    private static bool TryReadComponent(
        Match match,
        string groupName,
        long defaultValue,
        out long value)
    {
        var group = match.Groups[groupName];
        if (!group.Success)
        {
            value = defaultValue;
            return true;
        }

        return long.TryParse(
            group.Value,
            NumberStyles.None,
            CultureInfo.InvariantCulture,
            out value);
    }
}
