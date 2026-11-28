using System.Globalization;
using System.Text.RegularExpressions;
using Bluent.UI.Components.TimeFieldComponent.Internal;

namespace RegexSampleGeneratorTest;

public sealed class TimeFieldValueParserTests
{
    [TestCase("09:30", "en-US", false, 9, 30, 0)]
    [TestCase("9:5", "en-US", false, 9, 5, 0)]
    [TestCase("09:30:45", "en-US", true, 9, 30, 45)]
    [TestCase("9:5:4", "en-US", true, 9, 5, 4)]
    public void TryParseClockTime_accepts_supported_24_hour_shapes(
        string input,
        string cultureName,
        bool seconds,
        int hour,
        int minute,
        int second)
    {
        var success = TimeFieldValueParser.TryParseClockTime(
            input, seconds, CultureInfo.GetCultureInfo(cultureName), out var result);

        Assert.Multiple(() =>
        {
            Assert.That(success, Is.True);
            Assert.That(result, Is.EqualTo(new TimeOnly(hour, minute, second)));
        });
    }

    [TestCase("24:00", false)]
    [TestCase("09:60", false)]
    [TestCase("09:30:45", false)]
    [TestCase("09:30", true)]
    [TestCase("09:30:60", true)]
    [TestCase("9:30 PM", false)]
    public void TryParseClockTime_rejects_out_of_range_or_wrong_precision(string input, bool seconds)
    {
        var success = TimeFieldValueParser.TryParseClockTime(
            input, seconds, CultureInfo.GetCultureInfo("en-US"), out _);

        Assert.That(success, Is.False);
    }

    [Test]
    public void ClockTime_uses_the_culture_time_separator_for_mask_parse_and_format()
    {
        var culture = (CultureInfo)CultureInfo.InvariantCulture.Clone();
        culture.DateTimeFormat.TimeSeparator = ".";

        var mask = TimeFieldValueParser.GetClockTimeMask(culture, seconds: true);
        var parsed = TimeFieldValueParser.TryParseClockTime("09.05.07", true, culture, out var value);
        var formatted = TimeFieldValueParser.FormatClockTime(value, true, culture);

        Assert.Multiple(() =>
        {
            Assert.That(mask, Is.EqualTo(@"^\d{1,2}\.\d{1,2}\.\d{1,2}$"));
            Assert.That(parsed, Is.True);
            Assert.That(value, Is.EqualTo(new TimeOnly(9, 5, 7)));
            Assert.That(formatted, Is.EqualTo("09.05.07"));
        });
    }

    [Test]
    public void ClockTime_format_is_zero_padded_and_uses_24_hour_time()
    {
        var culture = CultureInfo.GetCultureInfo("en-US");
        var value = new TimeOnly(9, 5, 7);

        Assert.Multiple(() =>
        {
            Assert.That(TimeFieldValueParser.FormatClockTime(value, false, culture), Is.EqualTo("09:05"));
            Assert.That(TimeFieldValueParser.FormatClockTime(value, true, culture), Is.EqualTo("09:05:07"));
        });
    }

    [TestCase("09:30", 0, 9, 30, 0)]
    [TestCase("1.03:05", 1, 3, 5, 0)]
    [TestCase("1.03:05:09", 1, 3, 5, 9)]
    [TestCase("-00:30", 0, 0, -30, 0)]
    [TestCase("-1.03:05", -1, -3, -5, 0)]
    public void TryParseDuration_parses_clock_and_day_prefixed_values(
        string input,
        int expectedDays,
        int expectedHours,
        int expectedMinutes,
        int expectedSeconds)
    {
        var seconds = input.Count(character => character == ':') == 2;
        var success = TimeFieldValueParser.TryParseDuration(input, seconds, out var result);
        var expected = new TimeSpan(expectedDays, expectedHours, expectedMinutes, expectedSeconds);

        Assert.Multiple(() =>
        {
            Assert.That(success, Is.True);
            Assert.That(result, Is.EqualTo(expected));
        });
    }

    [TestCase("24:00", false)]
    [TestCase("25:05", false)]
    [TestCase("1.24:00", false)]
    [TestCase("01:60", false)]
    [TestCase("01:02:60", true)]
    [TestCase("1.01:02:03", false)]
    [TestCase("01:02", true)]
    [TestCase("9999999999.00:00", false)]
    public void TryParseDuration_rejects_invalid_ranges_shapes_and_overflow(string input, bool seconds)
    {
        var success = TimeFieldValueParser.TryParseDuration(input, seconds, out _);
        Assert.That(success, Is.False);
    }

    [Test]
    public void Duration_mask_accepts_optional_days_and_negative_values()
    {
        var mask = TimeFieldValueParser.GetDurationMask(seconds: true);

        Assert.Multiple(() =>
        {
            Assert.That(Regex.IsMatch("-1.03:05:09", mask), Is.True);
            Assert.That(Regex.IsMatch("1.03:05:09", mask), Is.True);
            Assert.That(Regex.IsMatch("25:05:09", mask), Is.True,
                "Syntactic mask acceptance is followed by semantic hour-range validation.");
            Assert.That(Regex.IsMatch("1.03:05", mask), Is.False);
        });
    }

    [Test]
    public void FormatDuration_uses_day_prefix_for_24_hours_and_above()
    {
        var dayPrefixed = TimeSpan.Parse("1.03:05", CultureInfo.InvariantCulture);
        var greaterThanOneDay = TimeSpan.FromHours(25).Add(TimeSpan.FromMinutes(5));

        Assert.Multiple(() =>
        {
            Assert.That(TimeFieldValueParser.FormatDuration(dayPrefixed, false), Is.EqualTo("1.03:05"));
            Assert.That(TimeFieldValueParser.FormatDuration(greaterThanOneDay, false), Is.EqualTo("1.01:05"));
        });
    }

    [Test]
    public void FormatDuration_preserves_sign_and_zero_pads_clock_segments()
    {
        Assert.Multiple(() =>
        {
            Assert.That(TimeFieldValueParser.FormatDuration(TimeSpan.FromMinutes(-30), false), Is.EqualTo("-00:30"));
            Assert.That(TimeFieldValueParser.FormatDuration(TimeSpan.FromDays(-1) - TimeSpan.FromHours(3) - TimeSpan.FromMinutes(5), true),
                Is.EqualTo("-1.03:05:00"));
            Assert.That(TimeFieldValueParser.FormatDuration(TimeSpan.Zero, true), Is.EqualTo("00:00:00"));
        });
    }

    [Test]
    public void FormatDuration_handles_TimeSpan_MinValue_without_overflow()
    {
        var formatted = TimeFieldValueParser.FormatDuration(TimeSpan.MinValue, seconds: true);

        Assert.That(formatted, Is.EqualTo("-10675199.02:48:05"));
    }
}
