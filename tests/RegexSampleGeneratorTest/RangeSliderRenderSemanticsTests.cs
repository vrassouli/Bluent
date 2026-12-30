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

public sealed class RangeSliderRenderSemanticsTests
{
    [Test]
    public async Task Renders_two_named_sliders_with_dependent_aria_bounds()
    {
        var markup = await RenderAsync<int>(new()
        {
            [nameof(RangeSlider<int>.Min)] = 10,
            [nameof(RangeSlider<int>.Max)] = 110,
            [nameof(RangeSlider<int>.Value)] = new ValueRange<int>(25, 90),
            [nameof(RangeSlider<int>.Label)] = "Price",
            [nameof(RangeSlider<int>.MinThumbLabel)] = "Lower limit",
            [nameof(RangeSlider<int>.MaxThumbLabel)] = "Upper limit",
            [nameof(RangeSlider<int>.MinValueText)] = "$25",
            [nameof(RangeSlider<int>.MaxValueText)] = "$90",
            [nameof(RangeSlider<int>.ShowValue)] = true
        });
        var thumbs = ThumbTags(markup);
        var root = RootTag(markup);

        Assert.Multiple(() =>
        {
            Assert.That(thumbs, Has.Length.EqualTo(2));
            Assert.That(Attribute(root, "role"), Is.EqualTo("group"));
            Assert.That(Attribute(root, "aria-labelledby"), Does.Contain("-label"));
            Assert.That(Attribute(thumbs[0], "aria-valuemin"), Is.EqualTo("10"));
            Assert.That(Attribute(thumbs[0], "aria-valuemax"), Is.EqualTo("90"));
            Assert.That(Attribute(thumbs[0], "aria-valuenow"), Is.EqualTo("25"));
            Assert.That(Attribute(thumbs[0], "aria-valuetext"), Is.EqualTo("$25"));
            Assert.That(Attribute(thumbs[0], "aria-label"), Does.Contain("Lower limit"));
            Assert.That(Attribute(thumbs[1], "aria-valuemin"), Is.EqualTo("25"));
            Assert.That(Attribute(thumbs[1], "aria-valuemax"), Is.EqualTo("110"));
            Assert.That(Attribute(thumbs[1], "aria-valuenow"), Is.EqualTo("90"));
            Assert.That(Attribute(thumbs[1], "aria-valuetext"), Is.EqualTo("$90"));
            Assert.That(Attribute(thumbs[1], "aria-label"), Does.Contain("Upper limit"));
            Assert.That(thumbs.All(tag => Attribute(tag, "tabindex") == "0"), Is.True);
            Assert.That(markup, Does.Contain("$25 – $90"));
        });
    }

    [Test]
    public async Task Disabled_removes_both_thumbs_from_the_tab_order()
    {
        var markup = await RenderAsync<int>(new()
        {
            [nameof(RangeSlider<int>.Label)] = "Price",
            [nameof(RangeSlider<int>.Value)] = new ValueRange<int>(20, 80),
            [nameof(RangeSlider<int>.Disabled)] = true
        });
        var thumbs = ThumbTags(markup);
        Assert.Multiple(() =>
        {
            Assert.That(thumbs, Has.Length.EqualTo(2));
            Assert.That(thumbs.All(tag => Attribute(tag, "tabindex") == "-1"), Is.True);
            Assert.That(thumbs.All(tag => Attribute(tag, "aria-disabled") == "true"), Is.True);
            Assert.That(Attribute(RootTag(markup), "class"), Does.Contain("disabled"));
        });
    }

    [Test]
    public async Task Allows_equal_endpoints_and_collapses_the_dynamic_bounds()
    {
        var markup = await RenderAsync<int>(new()
        {
            [nameof(RangeSlider<int>.Min)] = 0,
            [nameof(RangeSlider<int>.Max)] = 100,
            [nameof(RangeSlider<int>.Value)] = new ValueRange<int>(50, 50)
        });
        var thumbs = ThumbTags(markup);
        Assert.Multiple(() =>
        {
            Assert.That(Attribute(thumbs[0], "aria-valuemax"), Is.EqualTo("50"));
            Assert.That(Attribute(thumbs[0], "aria-valuenow"), Is.EqualTo("50"));
            Assert.That(Attribute(thumbs[1], "aria-valuemin"), Is.EqualTo("50"));
            Assert.That(Attribute(thumbs[1], "aria-valuenow"), Is.EqualTo("50"));
        });
    }

    [Test]
    public async Task Renders_vertical_small_variant_and_independent_value_text()
    {
        var markup = await RenderAsync<int>(new()
        {
            [nameof(RangeSlider<int>.Value)] = new ValueRange<int>(25, 75),
            [nameof(RangeSlider<int>.Orientation)] = Orientation.Vertical,
            [nameof(RangeSlider<int>.Size)] = SliderSize.Small,
            [nameof(RangeSlider<int>.MinValueText)] = "Twenty-five percent",
            [nameof(RangeSlider<int>.MaxValueText)] = "Seventy-five percent"
        });
        var thumbs = ThumbTags(markup);
        var root = RootTag(markup);
        Assert.Multiple(() =>
        {
            Assert.That(Attribute(root, "class"), Does.Contain("vertical"));
            Assert.That(Attribute(root, "class"), Does.Contain("small"));
            Assert.That(thumbs.All(tag => Attribute(tag, "aria-orientation") == "vertical"), Is.True);
            Assert.That(Attribute(thumbs[0], "aria-valuetext"), Is.EqualTo("Twenty-five percent"));
            Assert.That(Attribute(thumbs[1], "aria-valuetext"), Is.EqualTo("Seventy-five percent"));
        });
    }

    [Test]
    public async Task Unbound_range_starts_at_the_overall_min_and_max()
    {
        var markup = await RenderAsync<int>(new()
        {
            [nameof(RangeSlider<int>.Min)] = 10,
            [nameof(RangeSlider<int>.Max)] = 40
        });
        var thumbs = ThumbTags(markup);
        Assert.Multiple(() =>
        {
            Assert.That(Attribute(thumbs[0], "aria-valuenow"), Is.EqualTo("10"));
            Assert.That(Attribute(thumbs[1], "aria-valuenow"), Is.EqualTo("40"));
        });
    }

    [Test]
    public async Task Preserves_the_full_unsigned_64_bit_range_without_double_rounding()
    {
        var maximum = ulong.MaxValue;
        var markup = await RenderAsync<ulong>(new()
        {
            [nameof(RangeSlider<ulong>.Min)] = 0UL,
            [nameof(RangeSlider<ulong>.Max)] = maximum,
            [nameof(RangeSlider<ulong>.Value)] = new ValueRange<ulong>(maximum - 1, maximum)
        });
        var thumbs = ThumbTags(markup);
        var maxText = maximum.ToString(CultureInfo.InvariantCulture);
        Assert.Multiple(() =>
        {
            Assert.That(Attribute(thumbs[0], "aria-valuenow"), Is.EqualTo((maximum - 1).ToString(CultureInfo.InvariantCulture)));
            Assert.That(Attribute(thumbs[1], "aria-valuenow"), Is.EqualTo(maxText));
            Assert.That(Attribute(RootTag(markup), "style"), Does.Contain("--upper-progress:100%"));
        });
    }

    [Test]
    public async Task Handles_decimal_extremes_without_overflow()
    {
        var markup = await RenderAsync<decimal>(new()
        {
            [nameof(RangeSlider<decimal>.Min)] = decimal.MinValue,
            [nameof(RangeSlider<decimal>.Max)] = decimal.MaxValue,
            [nameof(RangeSlider<decimal>.Value)] = new ValueRange<decimal>(0m, decimal.MaxValue)
        });
        var thumbs = ThumbTags(markup);
        var style = Attribute(RootTag(markup), "style");
        Assert.Multiple(() =>
        {
            Assert.That(double.Parse(Regex.Match(style!, @"--lower-progress:([0-9.]+)%").Groups[1].Value, CultureInfo.InvariantCulture), Is.EqualTo(50d).Within(0.01));
            Assert.That(Attribute(thumbs[1], "aria-valuenow"), Is.EqualTo(decimal.MaxValue.ToString(CultureInfo.InvariantCulture)));
        });
    }

    [Test]
    public async Task Formats_visible_endpoints_with_current_culture_but_keeps_aria_values_invariant()
    {
        var originalCulture = CultureInfo.CurrentCulture;
        try
        {
            CultureInfo.CurrentCulture = CultureInfo.GetCultureInfo("de-DE");
            var markup = await RenderAsync<decimal>(new()
            {
                [nameof(RangeSlider<decimal>.Min)] = 0m,
                [nameof(RangeSlider<decimal>.Max)] = 10m,
                [nameof(RangeSlider<decimal>.Value)] = new ValueRange<decimal>(1.5m, 8.5m),
                [nameof(RangeSlider<decimal>.ShowValue)] = true
            });
            var thumbs = ThumbTags(markup);
            Assert.Multiple(() =>
            {
                Assert.That(Attribute(thumbs[0], "aria-valuenow"), Is.EqualTo("1.5"));
                Assert.That(Attribute(thumbs[1], "aria-valuenow"), Is.EqualTo("8.5"));
                Assert.That(markup, Does.Contain("1,5 – 8,5"));
            });
        }
        finally
        {
            CultureInfo.CurrentCulture = originalCulture;
        }
    }

    [Test]
    public void Rejects_invalid_bounds_values_and_steps()
    {
        Assert.ThrowsAsync<ArgumentException>(async () => await RenderAsync<int>(new()
        {
            [nameof(RangeSlider<int>.Min)] = 10,
            [nameof(RangeSlider<int>.Max)] = 10
        }));
        Assert.ThrowsAsync<ArgumentException>(async () => await RenderAsync<int>(new()
        {
            [nameof(RangeSlider<int>.Value)] = new ValueRange<int>(80, 20)
        }));
        Assert.ThrowsAsync<ArgumentOutOfRangeException>(async () => await RenderAsync<int>(new()
        {
            [nameof(RangeSlider<int>.Step)] = 0
        }));
    }

    [Test]
    public void Interpolates_and_snaps_extreme_numeric_ranges_safely()
    {
        var midpoint = InvokeRangeSliderHelper<double>("InterpolateDouble", -double.MaxValue, double.MaxValue, 0.5d);
        var snapped = InvokeRangeSliderHelper<decimal>("SnapDecimalValue", 0m, decimal.MinValue, decimal.MaxValue, 1m);
        Assert.Multiple(() =>
        {
            Assert.That(double.IsFinite(midpoint), Is.True);
            Assert.That(midpoint, Is.EqualTo(0d));
            Assert.That(snapped, Is.EqualTo(0m));
        });
    }

    [Test]
    public async Task Preserves_consumer_aria_labelledby_and_describedby_attributes()
    {
        var markup = await RenderAsync<int>(new()
        {
            ["aria-label"] = "Budget",
            ["aria-labelledby"] = "budget-heading",
            ["aria-describedby"] = "budget-help",
            [nameof(RangeSlider<int>.Value)] = new ValueRange<int>(10, 70)
        });
        var thumbs = ThumbTags(markup);
        var root = RootTag(markup);

        Assert.Multiple(() =>
        {
            Assert.That(Attribute(root, "aria-labelledby"), Is.EqualTo("budget-heading"));
            Assert.That(Attribute(thumbs[0], "aria-label"), Is.EqualTo("Budget, Minimum value"));
            Assert.That(Attribute(thumbs[1], "aria-label"), Is.EqualTo("Budget, Maximum value"));
            Assert.That(thumbs.All(tag => Attribute(tag, "aria-describedby") == "budget-help"), Is.True);
        });
    }

    [Test]
    public async Task Omits_empty_description_and_localizes_default_thumb_names()
    {
        var originalUiCulture = CultureInfo.CurrentUICulture;
        try
        {
            CultureInfo.CurrentUICulture = CultureInfo.GetCultureInfo("fa-IR");
            var markup = await RenderAsync<int>(new()
            {
                [nameof(RangeSlider<int>.Value)] = new ValueRange<int>(20, 80)
            });
            var thumbs = ThumbTags(markup);

            Assert.Multiple(() =>
            {
                Assert.That(Attribute(thumbs[0], "aria-label"), Is.EqualTo("حداقل مقدار"));
                Assert.That(Attribute(thumbs[1], "aria-label"), Is.EqualTo("حداکثر مقدار"));
                Assert.That(thumbs.All(tag => Attribute(tag, "aria-describedby") is null), Is.True);
            });
        }
        finally
        {
            CultureInfo.CurrentUICulture = originalUiCulture;
        }
    }

    [Test]
    public async Task Expands_the_visual_thumb_for_custom_size()
    {
        var markup = await RenderAsync<int>(new()
        {
            [nameof(RangeSlider<int>.Value)] = new ValueRange<int>(15, 85),
            [nameof(RangeSlider<int>.Size)] = SliderSize.Small,
            [nameof(RangeSlider<int>.ThumbSize)] = 36
        });
        Assert.That(Attribute(RootTag(markup), "style"), Does.Contain("--thumb-size:36px"));
    }

    [Test]
    public void Rejects_non_finite_floating_point_bounds_and_steps()
    {
        Assert.ThrowsAsync<ArgumentOutOfRangeException>(async () => await RenderAsync<double>(new()
        {
            [nameof(RangeSlider<double>.Min)] = double.NaN,
            [nameof(RangeSlider<double>.Max)] = 100d
        }));
        Assert.ThrowsAsync<ArgumentOutOfRangeException>(async () => await RenderAsync<double>(new()
        {
            [nameof(RangeSlider<double>.Step)] = double.PositiveInfinity
        }));
    }
    [Test]
    public void Decimal_pointer_snap_and_conversion_strip_trailing_zeros()
    {
        var fraction = Convert.ToDecimal(0.2300000000001234d, System.Globalization.CultureInfo.InvariantCulture);
        var interpolated = InvokeRangeSliderHelper<decimal>("InterpolateDecimal", 0m, 10000m, fraction);
        var snapped = InvokeRangeSliderHelper<decimal>("SnapDecimalValue", interpolated, 0m, 10000m, 100m);
        var converted = InvokeRangeSliderHelper<decimal>("ConvertFromDecimal", snapped);

        Assert.That(converted, Is.EqualTo(2300m));
        Assert.That(converted.ToString(System.Globalization.CultureInfo.InvariantCulture), Is.EqualTo("2300"));

        var fractional = InvokeRangeSliderHelper<decimal>("ConvertFromDecimal", 12.500000000000m);
        Assert.That(fractional.ToString(System.Globalization.CultureInfo.InvariantCulture), Is.EqualTo("12.5"));

        var negZero = InvokeRangeSliderHelper<decimal>("ConvertFromDecimal", -0.000000000000m);
        Assert.That(negZero.ToString(System.Globalization.CultureInfo.InvariantCulture), Is.EqualTo("0"));

        Assert.That(InvokeRangeSliderHelper<decimal>("ConvertFromDecimal", decimal.MaxValue), Is.EqualTo(decimal.MaxValue));
        Assert.That(InvokeRangeSliderHelper<decimal>("ConvertFromDecimal", decimal.MinValue), Is.EqualTo(decimal.MinValue));
    }

    [Test]
    public async Task Decimal_range_slider_renders_normalized_aria_and_outputs_without_trailing_zeros()
    {
        var markup = await RenderAsync<decimal>(new()
        {
            [nameof(RangeSlider<decimal>.Min)] = 0m,
            [nameof(RangeSlider<decimal>.Max)] = 10000m,
            [nameof(RangeSlider<decimal>.Step)] = 100m,
            [nameof(RangeSlider<decimal>.Value)] = new ValueRange<decimal>(2300.000000000000m, 7500.500000000000m),
            [nameof(RangeSlider<decimal>.ShowValue)] = true
        });

        var thumbs = ThumbTags(markup);
        Assert.That(thumbs, Has.Length.EqualTo(2));
        Assert.That(Attribute(thumbs[0], "aria-valuenow"), Is.EqualTo("2300"));
        Assert.That(Attribute(thumbs[1], "aria-valuenow"), Is.EqualTo("7500.5"));
        Assert.That(markup, Does.Contain(">2300 \u2013 7500.5</output>"));
        Assert.That(markup, Does.Not.Contain("2300.000000000000"));
        Assert.That(markup, Does.Not.Contain("7500.500000000000"));
    }

    private static async Task<string> RenderAsync<TValue>(Dictionary<string, object?> parameters)
    {
        var services = new ServiceCollection();
        services.AddSingleton<ILoggerFactory>(NullLoggerFactory.Instance);
        services.AddSingleton<IJSRuntime, NoOpJsRuntime>();
        services.AddBluentUI();
        await using var provider = services.BuildServiceProvider();
        await using var renderer = new HtmlRenderer(provider, provider.GetRequiredService<ILoggerFactory>());
        string markup = string.Empty;
        await renderer.Dispatcher.InvokeAsync(async () =>
        {
            var component = await renderer.RenderComponentAsync<RangeSlider<TValue>>(ParameterView.FromDictionary(parameters));
            await component.QuiescenceTask;
            markup = component.ToHtmlString();
        });
        return markup;
    }

    private static string[] ThumbTags(string markup) =>
        Regex.Matches(markup, @"<div\b[^>]*role=""slider""[^>]*>").Select(match => match.Value).ToArray();

    private static string RootTag(string markup) => Regex.Match(markup, @"^<div\b[^>]*>").Value;

    private static string? Attribute(string tag, string name)
    {
        var match = Regex.Match(tag, $@"\b{Regex.Escape(name)}=""([^""]*)""", RegexOptions.IgnoreCase);
        return match.Success ? WebUtility.HtmlDecode(match.Groups[1].Value) : null;
    }

    private static T InvokeRangeSliderHelper<T>(string name, params object[] args)
    {
        var method = typeof(RangeSlider<T>).GetMethod(name, BindingFlags.NonPublic | BindingFlags.Static);
        Assert.That(method, Is.Not.Null, $"Expected RangeSlider helper '{name}' to exist.");
        return (T)method!.Invoke(null, args)!;
    }

    private sealed class NoOpJsRuntime : IJSRuntime
    {
        public ValueTask<TValue> InvokeAsync<TValue>(string identifier, object?[]? args) => ValueTask.FromResult(default(TValue)!);
        public ValueTask<TValue> InvokeAsync<TValue>(string identifier, CancellationToken cancellationToken, object?[]? args) => ValueTask.FromResult(default(TValue)!);
    }
}
