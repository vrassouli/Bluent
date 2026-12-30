using System.Globalization;
using System.Reflection;
using System.Text.RegularExpressions;
using Bluent.UI.Components;
using Bluent.UI.Extensions;
using Microsoft.AspNetCore.Components;
using Microsoft.AspNetCore.Components.Web;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Logging.Abstractions;
using Microsoft.JSInterop;

namespace RegexSampleGeneratorTest;

public sealed class TimeFieldRenderSemanticsTests
{
    [Test]
    public async Task TimeOnlyRendersNativeTextInputWithCanonicalClockTime()
    {
        var markup = await RenderTimeFieldAsync<TimeOnly>(new Dictionary<string, object?>
        {
            [nameof(TimeField<TimeOnly>.Value)] = new TimeOnly(9, 5, 7),
            ["id"] = "appointment-time",
            ["aria-label"] = "Appointment time",
            ["aria-describedby"] = "appointment-time-help",
            ["data-qa"] = "time-only"
        });

        var input = GetInputTag(markup);

        Assert.Multiple(() =>
        {
            Assert.That(markup, Does.Contain("bui-field"));
            Assert.That(input, Does.Contain("type=\"text\""));
            Assert.That(GetAttribute(input, "id"), Is.EqualTo("appointment-time"));
            Assert.That(GetAttribute(input, "name"), Is.EqualTo("_temp"), "HtmlRenderer has no ValueExpression in this specimen; InputBase uses its fallback field name.");
            Assert.That(GetAttribute(input, "value"), Is.EqualTo("09:05"));
            Assert.That(GetAttribute(input, "dir"), Is.EqualTo("ltr"));
            Assert.That(GetAttribute(input, "autocomplete"), Is.EqualTo("off"));
            Assert.That(GetAttribute(input, "aria-label"), Is.EqualTo("Appointment time"));
            Assert.That(GetAttribute(input, "aria-describedby"), Is.EqualTo("appointment-time-help"));
            Assert.That(GetAttribute(input, "data-qa"), Is.EqualTo("time-only"));
            Assert.That(input, Does.Not.Contain("aria-haspopup"));
            Assert.That(markup, Does.Not.Contain("role=\"spinbutton\""));
        });
    }

    [Test]
    public async Task SecondsPrecisionUsesZeroPaddedHoursMinutesAndSeconds()
    {
        var markup = await RenderTimeFieldAsync<TimeOnly>(new Dictionary<string, object?>
        {
            [nameof(TimeField<TimeOnly>.Value)] = new TimeOnly(9, 5, 7),
            [nameof(TimeField<TimeOnly>.Seconds)] = true,
            ["id"] = "time-with-seconds"
        });

        Assert.That(GetAttribute(GetInputTag(markup), "value"), Is.EqualTo("09:05:07"));
    }

    [Test]
    public async Task CultureControlsClockSeparatorInRenderedValue()
    {
        var culture = (CultureInfo)CultureInfo.InvariantCulture.Clone();
        culture.DateTimeFormat.TimeSeparator = ".";

        var markup = await RenderTimeFieldAsync<TimeOnly>(new Dictionary<string, object?>
        {
            [nameof(TimeField<TimeOnly>.Value)] = new TimeOnly(9, 5),
            [nameof(TimeField<TimeOnly>.Culture)] = culture,
            ["id"] = "culture-time"
        });

        Assert.That(GetAttribute(GetInputTag(markup), "value"), Is.EqualTo("09.05"));
    }

    [Test]
    public async Task TimeSpanUsesDayPrefixForValuesAboveTwentyFourHours()
    {
        var markup = await RenderTimeFieldAsync<TimeSpan>(new Dictionary<string, object?>
        {
            [nameof(TimeField<TimeSpan>.Value)] = TimeSpan.FromHours(27).Add(TimeSpan.FromMinutes(5)),
            ["id"] = "duration"
        });

        Assert.That(GetAttribute(GetInputTag(markup), "value"), Is.EqualTo("1.03:05"));
    }

    [Test]
    public async Task NegativeTimeSpanAndSecondsRenderWithoutLosingTheirSign()
    {
        var markup = await RenderTimeFieldAsync<TimeSpan>(new Dictionary<string, object?>
        {
            [nameof(TimeField<TimeSpan>.Value)] = -(TimeSpan.FromHours(27).Add(TimeSpan.FromMinutes(5)).Add(TimeSpan.FromSeconds(9))),
            [nameof(TimeField<TimeSpan>.Seconds)] = true
        });

        Assert.That(GetAttribute(GetInputTag(markup), "value"), Is.EqualTo("-1.03:05:09"));
    }

    [TestCase(DateTimeKind.Unspecified)]
    [TestCase(DateTimeKind.Utc)]
    [TestCase(DateTimeKind.Local)]
    public async Task DateTimeRendersOnlyItsClockTime(DateTimeKind kind)
    {
        var value = new DateTime(2026, 4, 9, 17, 8, 22, kind);
        var markup = await RenderTimeFieldAsync<DateTime>(new Dictionary<string, object?>
        {
            [nameof(TimeField<DateTime>.Value)] = value,
            ["id"] = "date-time"
        });

        Assert.That(GetAttribute(GetInputTag(markup), "value"), Is.EqualTo("17:08"));
    }

    [Test]
    public async Task SharedFieldSizeClassAndConsumerClassRemainOnTheFieldShell()
    {
        var markup = await RenderTimeFieldAsync<TimeOnly>(new Dictionary<string, object?>
        {
            [nameof(TimeField<TimeOnly>.Value)] = new TimeOnly(9, 30),
            [nameof(TimeField<TimeOnly>.Size)] = FieldSize.Large,
            [nameof(TimeField<TimeOnly>.Class)] = "consumer-time-field",
            [nameof(TimeField<TimeOnly>.Style)] = "max-width: 24rem",
            ["id"] = "large-time"
        });

        Assert.Multiple(() =>
        {
            Assert.That(markup, Does.Contain("bui-field"));
            Assert.That(markup, Does.Contain("large"));
            Assert.That(markup, Does.Contain("consumer-time-field"));
            Assert.That(markup, Does.Contain("style=\"max-width: 24rem\""));
            Assert.That(GetInputTag(markup), Does.Not.Contain("class=\"consumer-time-field\""));
        });
    }

    [Test]
    public async Task StartAndEndAddonsRemainOutsideNativeInput()
    {
        var markup = await RenderTimeFieldAsync<TimeOnly>(new Dictionary<string, object?>
        {
            [nameof(TimeField<TimeOnly>.Value)] = new TimeOnly(9, 30),
            [nameof(TimeField<TimeOnly>.StartAddon)] = (RenderFragment)(builder =>
            {
                builder.OpenElement(0, "span");
                builder.AddAttribute(1, "aria-hidden", "true");
                builder.AddContent(2, "UTC");
                builder.CloseElement();
            }),
            [nameof(TimeField<TimeOnly>.EndAddon)] = (RenderFragment)(builder =>
            {
                builder.OpenElement(0, "span");
                builder.AddAttribute(1, "aria-hidden", "true");
                builder.AddContent(2, "24h");
                builder.CloseElement();
            })
        });

        Assert.Multiple(() =>
        {
            Assert.That(markup, Does.Contain("class=\"start-addon\""));
            Assert.That(markup, Does.Contain("class=\"end-addon\""));
            Assert.That(markup, Does.Contain(">UTC</span>"));
            Assert.That(markup, Does.Contain(">24h</span>"));
            Assert.That(markup.IndexOf("start-addon", StringComparison.Ordinal),
                Is.LessThan(markup.IndexOf("<input", StringComparison.Ordinal)));
            Assert.That(markup.IndexOf("end-addon", StringComparison.Ordinal),
                Is.GreaterThan(markup.IndexOf("<input", StringComparison.Ordinal)));
        });
    }

    [Test]
    public async Task DisabledAndNativeAccessibilityAttributesAreForwarded()
    {
        var markup = await RenderTimeFieldAsync<TimeOnly>(new Dictionary<string, object?>
        {
            [nameof(TimeField<TimeOnly>.Value)] = new TimeOnly(9, 30),
            ["id"] = "disabled-time",
            ["disabled"] = true,
            ["required"] = true,
            ["title"] = "Unavailable appointment time",
            ["aria-label"] = "Disabled appointment time"
        });

        var input = GetInputTag(markup);
        Assert.Multiple(() =>
        {
            Assert.That(input, Does.Contain("disabled"));
            Assert.That(input, Does.Contain("required"));
            Assert.That(GetAttribute(input, "title"), Is.EqualTo("Unavailable appointment time"));
            Assert.That(GetAttribute(input, "aria-label"), Is.EqualTo("Disabled appointment time"));
            Assert.That(markup, Does.Contain("disabled"));
        });
    }

    [TestCase("oninput")]
    [TestCase("onchange")]
    public async Task SupportedBindValueEventsRenderSuccessfully(string bindValueEvent)
    {
        var markup = await RenderTimeFieldAsync<TimeOnly>(new Dictionary<string, object?>
        {
            [nameof(TimeField<TimeOnly>.Value)] = new TimeOnly(9, 30),
            [nameof(TimeField<TimeOnly>.BindValueEvent)] = bindValueEvent
        });

        Assert.That(GetAttribute(GetInputTag(markup), "value"), Is.EqualTo("09:30"));
    }

    [Test]
    public void UnsupportedBindValueEventIsRejectedByTheNestedMaskedField()
    {
        Assert.ThrowsAsync<InvalidOperationException>(async () =>
            await RenderTimeFieldAsync<TimeOnly>(new Dictionary<string, object?>
            {
                [nameof(TimeField<TimeOnly>.Value)] = new TimeOnly(9, 30),
                [nameof(TimeField<TimeOnly>.BindValueEvent)] = "onclick"
            }));
    }

    [Test]
    public async Task NullableNullValueRendersAnEmptyInput()
    {
        var markup = await RenderTimeFieldAsync<TimeOnly?>(new Dictionary<string, object?>
        {
            [nameof(TimeField<TimeOnly?>.Value)] = null,
            ["id"] = "nullable-time"
        });

        Assert.That(GetInputTag(markup), Does.Not.Contain("value="), "A null model value is omitted by Blazor attribute rendering and represents an empty textbox.");
    }

    [Test]
    public void PublicParameterSurfaceRemainsLimitedToTimeFieldSpecificOptions()
    {
        var parameters = typeof(TimeField<TimeOnly>).GetProperties(BindingFlags.Instance | BindingFlags.Public)
            .Where(property => property.DeclaringType == typeof(TimeField<TimeOnly>) &&
                property.GetCustomAttribute<ParameterAttribute>() is not null)
            .Select(property => property.Name)
            .OrderBy(name => name)
            .ToArray();

        Assert.That(parameters, Is.EqualTo(new[]
        {
            nameof(TimeField<TimeOnly>.Culture),
            nameof(TimeField<TimeOnly>.ParsingErrorMessage),
            nameof(TimeField<TimeOnly>.Seconds)
        }));
    }

    private static async Task<string> RenderTimeFieldAsync<TValue>(Dictionary<string, object?> parameters)
    {
        await using var services = CreateServices();
        await using var renderer = new HtmlRenderer(services, services.GetRequiredService<ILoggerFactory>());
        var markup = string.Empty;

        await renderer.Dispatcher.InvokeAsync(async () =>
        {
            var component = await renderer.RenderComponentAsync<TimeField<TValue>>(
                ParameterView.FromDictionary(parameters));
            await component.QuiescenceTask;
            markup = component.ToHtmlString();
        });

        return markup;
    }

    private static string GetInputTag(string markup) =>
        Regex.Match(markup, "<input\\b[^>]*>", RegexOptions.IgnoreCase).Value;

    private static string? GetAttribute(string tag, string name)
    {
        var match = Regex.Match(tag, $@"\b{Regex.Escape(name)}=""([^""]*)""", RegexOptions.IgnoreCase);
        return match.Success ? match.Groups[1].Value : null;
    }

    private static ServiceProvider CreateServices()
    {
        var services = new ServiceCollection();
        services.AddSingleton<ILoggerFactory>(NullLoggerFactory.Instance);
        services.AddSingleton<IJSRuntime, NoOpJsRuntime>();
        services.AddBluentUI();
        return services.BuildServiceProvider();
    }

    private sealed class NoOpJsRuntime : IJSRuntime
    {
        public ValueTask<TValue> InvokeAsync<TValue>(string identifier, object?[]? args) =>
            ValueTask.FromResult(default(TValue)!);

        public ValueTask<TValue> InvokeAsync<TValue>(
            string identifier,
            CancellationToken cancellationToken,
            object?[]? args) =>
            ValueTask.FromResult(default(TValue)!);
    }
}
