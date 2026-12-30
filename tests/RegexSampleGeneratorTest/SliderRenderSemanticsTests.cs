using System.Globalization;
using System.Net;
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

public sealed class SliderRenderSemanticsTests
{
    [Test]
    public async Task Renders_a_named_slider_with_range_value_and_value_text()
    {
        var markup = await RenderAsync(new Dictionary<string, object?>
        {
            [nameof(Slider<int>.Min)] = 10,
            [nameof(Slider<int>.Max)] = 110,
            [nameof(Slider<int>.Value)] = 60,
            [nameof(Slider<int>.Label)] = "Volume",
            [nameof(Slider<int>.ValueText)] = "Medium",
            [nameof(Slider<int>.ShowValue)] = true
        });

        var thumb = Regex.Match(markup, @"<div\b[^>]*role=""slider""[^>]*>").Value;

        Assert.Multiple(() =>
        {
            Assert.That(thumb, Is.Not.Empty);
            Assert.That(Attribute(thumb, "tabindex"), Is.EqualTo("0"));
            Assert.That(Attribute(thumb, "aria-valuemin"), Is.EqualTo("10"));
            Assert.That(Attribute(thumb, "aria-valuemax"), Is.EqualTo("110"));
            Assert.That(Attribute(thumb, "aria-valuenow"), Is.EqualTo("60"));
            Assert.That(Attribute(thumb, "aria-valuetext"), Is.EqualTo("Medium"));
            Assert.That(Attribute(thumb, "aria-orientation"), Is.EqualTo("horizontal"));
            Assert.That(Attribute(thumb, "aria-labelledby"), Does.Contain("-label"));
            Assert.That(markup, Does.Contain(">Volume</span>"));
            Assert.That(markup, Does.Contain("<output"));
            Assert.That(markup, Does.Contain(">60</output>"));
        });
    }

    [Test]
    public async Task Preserves_the_full_unsigned_64_bit_range_without_double_rounding()
    {
        var maximum = ulong.MaxValue;
        var markup = await RenderUInt64Async(new Dictionary<string, object?>
        {
            [nameof(Slider<ulong>.Min)] = 0UL,
            [nameof(Slider<ulong>.Max)] = maximum,
            [nameof(Slider<ulong>.Value)] = maximum,
            [nameof(Slider<ulong>.Label)] = "Unsigned range",
            [nameof(Slider<ulong>.ShowValue)] = true
        });

        var thumb = Regex.Match(markup, @"<div\b[^>]*role=""slider""[^>]*>").Value;
        var root = Regex.Match(markup, @"^<div\b[^>]*>").Value;
        var exactMaximum = maximum.ToString(CultureInfo.InvariantCulture);

        Assert.Multiple(() =>
        {
            Assert.That(Attribute(thumb, "aria-valuemax"), Is.EqualTo(exactMaximum));
            Assert.That(Attribute(thumb, "aria-valuenow"), Is.EqualTo(exactMaximum));
            Assert.That(Attribute(root, "style"), Does.Contain("--progress:100%"));
            Assert.That(markup, Does.Contain(">" + exactMaximum + "</output>"));
        });
    }

    [Test]
    public void Interpolates_the_full_double_range_without_overflow()
    {
        var midpoint = InvokeSliderHelper<double>(
            typeof(Slider<double>),
            "InterpolateDouble",
            -double.MaxValue,
            double.MaxValue,
            0.5d);

        Assert.Multiple(() =>
        {
            Assert.That(double.IsFinite(midpoint), Is.True);
            Assert.That(midpoint, Is.EqualTo(0d));
        });
    }

    [Test]
    public void Snaps_decimal_values_across_the_full_signed_range_without_overflow()
    {
        var midpoint = InvokeSliderHelper<decimal>(
            typeof(Slider<decimal>),
            "SnapDecimalValue",
            0m,
            decimal.MinValue,
            decimal.MaxValue,
            1m);
        var roundedMidpoint = InvokeSliderHelper<decimal>(
            typeof(Slider<decimal>),
            "SnapDecimalValue",
            6m,
            -5m,
            10m,
            4m);

        Assert.Multiple(() =>
        {
            Assert.That(midpoint, Is.EqualTo(0m));
            Assert.That(roundedMidpoint, Is.EqualTo(7m));
        });
    }

    [Test]
    public async Task Unbound_slider_starts_at_the_nonzero_minimum()
    {
        var markup = await RenderAsync(new Dictionary<string, object?>
        {
            [nameof(Slider<int>.Min)] = 10,
            [nameof(Slider<int>.Max)] = 40,
            [nameof(Slider<int>.Label)] = "Starts at Min",
            [nameof(Slider<int>.ShowValue)] = true
        });

        var thumb = Regex.Match(markup, @"<div\b[^>]*role=""slider""[^>]*>").Value;

        Assert.Multiple(() =>
        {
            Assert.That(Attribute(thumb, "aria-valuemin"), Is.EqualTo("10"));
            Assert.That(Attribute(thumb, "aria-valuemax"), Is.EqualTo("40"));
            Assert.That(Attribute(thumb, "aria-valuenow"), Is.EqualTo("10"));
            Assert.That(markup, Does.Contain(">10</output>"));
        });
    }

    [Test]
    public async Task Formats_visible_value_with_current_culture_and_keeps_aria_numeric()
    {
        var originalCulture = CultureInfo.CurrentCulture;
        try
        {
            CultureInfo.CurrentCulture = CultureInfo.GetCultureInfo("de-DE");

            var markup = await RenderDoubleAsync(new Dictionary<string, object?>
            {
                [nameof(Slider<double>.Min)] = 0d,
                [nameof(Slider<double>.Max)] = 1d,
                [nameof(Slider<double>.Value)] = 0.5d,
                [nameof(Slider<double>.Label)] = "Progress",
                [nameof(Slider<double>.ShowValue)] = true
            });

            var thumb = Regex.Match(markup, @"<div\b[^>]*role=""slider""[^>]*>").Value;
            Assert.Multiple(() =>
            {
                Assert.That(Attribute(thumb, "aria-valuenow"), Is.EqualTo("0.5"));
                Assert.That(markup, Does.Contain(">0,5</output>"));
            });
        }
        finally
        {
            CultureInfo.CurrentCulture = originalCulture;
        }
    }
    [Test]
    public async Task Disabled_slider_is_removed_from_tab_order()
    {
        var markup = await RenderAsync(new Dictionary<string, object?>
        {
            [nameof(Slider<int>.Label)] = "Brightness",
            [nameof(Slider<int>.Disabled)] = true,
            [nameof(Slider<int>.Value)] = 40
        });

        var thumb = Regex.Match(markup, @"<div\b[^>]*role=""slider""[^>]*>").Value;
        var root = Regex.Match(markup, @"^<div\b[^>]*>").Value;

        Assert.Multiple(() =>
        {
            Assert.That(Attribute(thumb, "tabindex"), Is.EqualTo("-1"));
            Assert.That(Attribute(thumb, "aria-disabled"), Is.EqualTo("true"));
            Assert.That(Attribute(root, "class"), Does.Contain("disabled"));
        });
    }

    [Test]
    public async Task Renders_vertical_and_small_variants()
    {
        var markup = await RenderAsync(new Dictionary<string, object?>
        {
            [nameof(Slider<int>.Label)] = "Zoom",
            [nameof(Slider<int>.Orientation)] = Orientation.Vertical,
            [nameof(Slider<int>.Size)] = SliderSize.Small,
            [nameof(Slider<int>.Step)] = 5,
            [nameof(Slider<int>.Value)] = 25
        });

        var thumb = Regex.Match(markup, @"<div\b[^>]*role=""slider""[^>]*>").Value;
        var root = Regex.Match(markup, @"^<div\b[^>]*>").Value;

        Assert.Multiple(() =>
        {
            Assert.That(Attribute(thumb, "aria-orientation"), Is.EqualTo("vertical"));
            Assert.That(Attribute(thumb, "aria-valuenow"), Is.EqualTo("25"));
            Assert.That(Attribute(root, "class"), Does.Contain("vertical"));
            Assert.That(Attribute(root, "class"), Does.Contain("small"));
        });
    }

    [Test]
    public void Rejects_invalid_range_and_step()
    {
        Assert.ThrowsAsync<ArgumentException>(async () =>
            await RenderAsync(new Dictionary<string, object?>
            {
                [nameof(Slider<int>.Min)] = 10,
                [nameof(Slider<int>.Max)] = 10
            }));

        Assert.ThrowsAsync<ArgumentOutOfRangeException>(async () =>
            await RenderAsync(new Dictionary<string, object?>
            {
                [nameof(Slider<int>.Step)] = 0
            }));
    }

    private static async Task<string> RenderAsync(Dictionary<string, object?> parameters)
    {
        var services = new ServiceCollection();
        services.AddSingleton<ILoggerFactory>(NullLoggerFactory.Instance);
        services.AddSingleton<IJSRuntime, NoOpJsRuntime>();
        services.AddBluentUI();

        await using var provider = services.BuildServiceProvider();
        await using var renderer = new HtmlRenderer(provider, provider.GetRequiredService<ILoggerFactory>());
        var markup = string.Empty;

        await renderer.Dispatcher.InvokeAsync(async () =>
        {
            var component = await renderer.RenderComponentAsync<Slider<int>>(ParameterView.FromDictionary(parameters));
            await component.QuiescenceTask;
            markup = component.ToHtmlString();
        });

        return markup;
    }

    private static async Task<string> RenderUInt64Async(Dictionary<string, object?> parameters)
    {
        var services = new ServiceCollection();
        services.AddSingleton<ILoggerFactory>(NullLoggerFactory.Instance);
        services.AddSingleton<IJSRuntime, NoOpJsRuntime>();
        services.AddBluentUI();

        await using var provider = services.BuildServiceProvider();
        await using var renderer = new HtmlRenderer(provider, provider.GetRequiredService<ILoggerFactory>());
        var markup = string.Empty;

        await renderer.Dispatcher.InvokeAsync(async () =>
        {
            var component = await renderer.RenderComponentAsync<Slider<ulong>>(ParameterView.FromDictionary(parameters));
            await component.QuiescenceTask;
            markup = component.ToHtmlString();
        });

        return markup;
    }

    [Test]
    public void Decimal_pointer_snap_and_conversion_strip_trailing_zeros()
    {
        var fraction = Convert.ToDecimal(0.2300000000001234d, System.Globalization.CultureInfo.InvariantCulture);
        var interpolated = InvokeSliderHelper<decimal>(typeof(Slider<decimal>), "InterpolateDecimal", 0m, 10000m, fraction);
        var snapped = InvokeSliderHelper<decimal>(typeof(Slider<decimal>), "SnapDecimalValue", interpolated, 0m, 10000m, 100m);
        var converted = InvokeSliderHelper<decimal>(typeof(Slider<decimal>), "ConvertFromDecimal", snapped);

        Assert.That(converted, Is.EqualTo(2300m));
        Assert.That(converted.ToString(System.Globalization.CultureInfo.InvariantCulture), Is.EqualTo("2300"));

        var fractional = InvokeSliderHelper<decimal>(typeof(Slider<decimal>), "ConvertFromDecimal", 12.500000000000m);
        Assert.That(fractional.ToString(System.Globalization.CultureInfo.InvariantCulture), Is.EqualTo("12.5"));

        var negZero = InvokeSliderHelper<decimal>(typeof(Slider<decimal>), "ConvertFromDecimal", -0.000000000000m);
        Assert.That(negZero.ToString(System.Globalization.CultureInfo.InvariantCulture), Is.EqualTo("0"));

        Assert.That(
            InvokeSliderHelper<decimal>(typeof(Slider<decimal>), "ConvertFromDecimal", decimal.MaxValue),
            Is.EqualTo(decimal.MaxValue));
        Assert.That(
            InvokeSliderHelper<decimal>(typeof(Slider<decimal>), "ConvertFromDecimal", decimal.MinValue),
            Is.EqualTo(decimal.MinValue));
    }

    [Test]
    public async Task Decimal_slider_renders_normalized_aria_and_output_without_trailing_zeros()
    {
        var services = new ServiceCollection();
        services.AddSingleton<ILoggerFactory>(NullLoggerFactory.Instance);
        services.AddSingleton<IJSRuntime, NoOpJsRuntime>();
        services.AddBluentUI();

        await using var provider = services.BuildServiceProvider();
        await using var renderer = new HtmlRenderer(provider, provider.GetRequiredService<ILoggerFactory>());
        var markup = string.Empty;

        await renderer.Dispatcher.InvokeAsync(async () =>
        {
            var component = await renderer.RenderComponentAsync<Slider<decimal>>(ParameterView.FromDictionary(new Dictionary<string, object?>
            {
                [nameof(Slider<decimal>.Min)] = 0m,
                [nameof(Slider<decimal>.Max)] = 10000m,
                [nameof(Slider<decimal>.Step)] = 100m,
                [nameof(Slider<decimal>.Value)] = 2300.000000000000m,
                [nameof(Slider<decimal>.ShowValue)] = true
            }));
            await component.QuiescenceTask;
            markup = component.ToHtmlString();
        });

        var sliderTag = Regex.Match(markup, @"<div\b[^>]*role=""slider""[^>]*>").Value;
        Assert.That(Attribute(sliderTag, "aria-valuenow"), Is.EqualTo("2300"));
        Assert.That(markup, Does.Contain(">2300</output>"));
        Assert.That(markup, Does.Not.Contain("2300.000000000000"));
    }

    private static async Task<string> RenderDoubleAsync(Dictionary<string, object?> parameters)
    {
        var services = new ServiceCollection();
        services.AddSingleton<ILoggerFactory>(NullLoggerFactory.Instance);
        services.AddSingleton<IJSRuntime, NoOpJsRuntime>();
        services.AddBluentUI();

        await using var provider = services.BuildServiceProvider();
        await using var renderer = new HtmlRenderer(provider, provider.GetRequiredService<ILoggerFactory>());
        var markup = string.Empty;

        await renderer.Dispatcher.InvokeAsync(async () =>
        {
            var component = await renderer.RenderComponentAsync<Slider<double>>(ParameterView.FromDictionary(parameters));
            await component.QuiescenceTask;
            markup = component.ToHtmlString();
        });

        return markup;
    }
    private static T InvokeSliderHelper<T>(Type componentType, string methodName, params object[] arguments)
    {
        var method = componentType.GetMethod(methodName, BindingFlags.NonPublic | BindingFlags.Static);
        Assert.That(method, Is.Not.Null, $"Expected private Slider helper '{methodName}' to exist.");
        return (T)method!.Invoke(null, arguments)!;
    }

    private static string? Attribute(string tag, string name)
    {
        var match = Regex.Match(tag, $@"\b{Regex.Escape(name)}=""([^""]*)""", RegexOptions.IgnoreCase);
        return match.Success ? WebUtility.HtmlDecode(match.Groups[1].Value) : null;
    }

    private sealed class NoOpJsRuntime : IJSRuntime
    {
        public ValueTask<TValue> InvokeAsync<TValue>(string identifier, object?[]? args) =>
            ValueTask.FromResult(default(TValue)!);

        public ValueTask<TValue> InvokeAsync<TValue>(
            string identifier,
            CancellationToken cancellationToken,
            object?[]? args) => ValueTask.FromResult(default(TValue)!);
    }
}
