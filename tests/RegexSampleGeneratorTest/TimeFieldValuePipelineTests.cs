using System.Diagnostics.CodeAnalysis;
using System.Globalization;
using Bluent.UI.Components;

namespace RegexSampleGeneratorTest;

public sealed class TimeFieldValuePipelineTests
{
    [Test]
    public void TimeOnly_binding_round_trips_with_canonical_24_hour_format()
    {
        var field = new TestableTimeField<TimeOnly>();
        field.Configure(new TimeOnly(9, 5, 7), CultureInfo.GetCultureInfo("en-US"));

        Assert.Multiple(() =>
        {
            Assert.That(field.Format(field.Value), Is.EqualTo("09:05"));
            Assert.That(field.Parse("21:45", out var parsed, out var error), Is.True);
            Assert.That(parsed, Is.EqualTo(new TimeOnly(21, 45)));
            Assert.That(error, Is.Null);
        });
    }

    [Test]
    public void TimeOnly_with_seconds_parses_seconds_and_formats_zero_padded()
    {
        var field = new TestableTimeField<TimeOnly>();
        field.Configure(new TimeOnly(9, 5), CultureInfo.GetCultureInfo("en-US"), seconds: true);

        Assert.Multiple(() =>
        {
            Assert.That(field.Format(field.Value), Is.EqualTo("09:05:00"));
            Assert.That(field.Parse("21:45:09", out var parsed, out _), Is.True);
            Assert.That(parsed, Is.EqualTo(new TimeOnly(21, 45, 9)));
        });
    }

    [TestCase(DateTimeKind.Unspecified)]
    [TestCase(DateTimeKind.Utc)]
    [TestCase(DateTimeKind.Local)]
    public void DateTime_binding_preserves_calendar_date_and_kind(DateTimeKind kind)
    {
        var original = new DateTime(2026, 4, 9, 8, 15, 30, kind);
        var field = new TestableTimeField<DateTime>();
        field.Configure(original, CultureInfo.GetCultureInfo("en-US"));

        var success = field.Parse("21:45", out var parsed, out var error);

        Assert.Multiple(() =>
        {
            Assert.That(success, Is.True);
            Assert.That(parsed, Is.EqualTo(new DateTime(2026, 4, 9, 21, 45, 0, kind)));
            Assert.That(parsed.Kind, Is.EqualTo(kind));
            Assert.That(error, Is.Null);
        });
    }

    [Test]
    public void Nullable_DateTime_without_an_existing_value_uses_today_and_unspecified_kind()
    {
        var field = new TestableTimeField<DateTime?>();
        field.Configure(null, CultureInfo.GetCultureInfo("en-US"));

        var success = field.Parse("21:45", out var parsed, out _);

        Assert.Multiple(() =>
        {
            Assert.That(success, Is.True);
            Assert.That(parsed, Is.EqualTo(DateTime.SpecifyKind(DateTime.Today, DateTimeKind.Unspecified)
                .AddHours(21).AddMinutes(45)));
            Assert.That(parsed!.Value.Kind, Is.EqualTo(DateTimeKind.Unspecified));
        });
    }

    [Test]
    public void Nullable_bindings_accept_empty_input_as_null()
    {
        var timeOnly = new TestableTimeField<TimeOnly?>();
        timeOnly.Configure(new TimeOnly(9, 30));
        var dateTime = new TestableTimeField<DateTime?>();
        dateTime.Configure(new DateTime(2026, 4, 9, 9, 30, 0));
        var duration = new TestableTimeField<TimeSpan?>();
        duration.Configure(TimeSpan.FromMinutes(90));

        var timeOnlySuccess = timeOnly.Parse(string.Empty, out var timeOnlyResult, out _);
        var dateTimeSuccess = dateTime.Parse(null, out var dateTimeResult, out _);
        var durationSuccess = duration.Parse(" ", out var durationResult, out _);

        Assert.Multiple(() =>
        {
            Assert.That(timeOnlySuccess, Is.True);
            Assert.That(timeOnlyResult, Is.Null);
            Assert.That(dateTimeSuccess, Is.True);
            Assert.That(dateTimeResult, Is.Null);
            Assert.That(durationSuccess, Is.True);
            Assert.That(durationResult, Is.Null);
        });
    }

    [Test]
    public void Non_nullable_binding_rejects_empty_input()
    {
        var field = new TestableTimeField<TimeOnly>();
        field.Configure(new TimeOnly(9, 30), parsingErrorMessage: "The {0} field is not a valid time.");

        var success = field.Parse(string.Empty, out _, out var error);

        Assert.That(success, Is.False);
        Assert.That(error, Is.Not.Null);
    }

    [Test]
    public void DateTime_seconds_false_clears_seconds_and_fractional_ticks()
    {
        var original = new DateTime(2026, 4, 9, 8, 15, 30, 456, DateTimeKind.Utc);
        var field = new TestableTimeField<DateTime>();
        field.Configure(original, CultureInfo.InvariantCulture);

        Assert.That(field.Parse("09:45", out var parsed, out _), Is.True);
        Assert.That(parsed, Is.EqualTo(new DateTime(2026, 4, 9, 9, 45, 0, DateTimeKind.Utc)));
        Assert.That(parsed.Kind, Is.EqualTo(DateTimeKind.Utc));
    }

    [Test]
    public void TimeSpan_pipeline_formats_and_parses_day_prefixed_durations()
    {
        var value = TimeSpan.FromHours(27).Add(TimeSpan.FromMinutes(5)).Add(TimeSpan.FromSeconds(9));
        var field = new TestableTimeField<TimeSpan>();
        field.Configure(value, CultureInfo.GetCultureInfo("fa-IR"), seconds: true);

        Assert.Multiple(() =>
        {
            Assert.That(field.Format(field.Value), Is.EqualTo("1.03:05:09"));
            Assert.That(field.Parse("-1.03:05:09", out var parsed, out _), Is.True);
            Assert.That(parsed, Is.EqualTo(-value));
        });
    }

    [Test]
    public void Unsupported_generic_type_is_rejected()
    {
        Assert.Throws<InvalidOperationException>(() => new TestableTimeField<int>());
    }

    private sealed class TestableTimeField<TValue> : TimeField<TValue>
    {
        public void Configure(
            TValue? value,
            CultureInfo? culture = null,
            bool seconds = false,
            string? parsingErrorMessage = null)
        {
            Value = value;
            Culture = culture ?? CultureInfo.CurrentUICulture;
            Seconds = seconds;
            ParsingErrorMessage = parsingErrorMessage ?? string.Empty;
        }

        public string? Format(TValue? value) => FormatValueAsString(value);

        public bool Parse(
            string? value,
            [MaybeNullWhen(false)] out TValue result,
            [NotNullWhen(false)] out string? error) =>
            TryParseValueFromString(value, out result, out error);
    }
}
