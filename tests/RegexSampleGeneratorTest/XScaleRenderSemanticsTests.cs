using System.Reflection;
using System.Text.Json;
using Bluent.UI.Charts.ChartJs;
using Bluent.UI.Charts.Components;
using Microsoft.AspNetCore.Components;
using Microsoft.AspNetCore.Components.Web;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Logging.Abstractions;
using Microsoft.JSInterop;

namespace RegexSampleGeneratorTest;

public sealed class XScaleRenderSemanticsTests
{
    [Test]
    public void PreservesTheExistingInheritedScaleParameterSurface()
    {
        var parameters = typeof(Scale)
            .GetProperties(BindingFlags.Public | BindingFlags.Instance | BindingFlags.DeclaredOnly)
            .Where(property => property.GetCustomAttributes<ParameterAttribute>(inherit: true).Any())
            .Select(property => property.Name)
            .OrderBy(name => name, StringComparer.Ordinal)
            .ToArray();

        Assert.Multiple(() =>
        {
            Assert.That(parameters, Is.EqualTo(new[] { nameof(Scale.Display), nameof(Scale.Text) }));
            Assert.That(typeof(XScale).GetProperties(BindingFlags.Public | BindingFlags.Instance | BindingFlags.DeclaredOnly)
                .Where(property => property.GetCustomAttributes<ParameterAttribute>(inherit: true).Any()), Is.Empty);
            Assert.That(typeof(YScale).GetProperties(BindingFlags.Public | BindingFlags.Instance | BindingFlags.DeclaredOnly)
                .Where(property => property.GetCustomAttributes<ParameterAttribute>(inherit: true).Any()), Is.Empty);
        });
    }

    [Test]
    public void PreservesTheExistingPublicChartScaleMutationSurface()
    {
        Assert.Multiple(() =>
        {
            Assert.That(typeof(ChartScale).GetProperty(nameof(ChartScale.Display))!.GetMethod!.IsPublic, Is.True);
            Assert.That(typeof(ChartScale).GetProperty(nameof(ChartScale.Display))!.SetMethod!.IsPublic, Is.False);
            Assert.That(typeof(ChartScale).GetProperty(nameof(ChartScale.Title))!.GetMethod!.IsPublic, Is.True);
            Assert.That(typeof(ChartScale).GetProperty(nameof(ChartScale.Title))!.SetMethod!.IsPublic, Is.False);
            Assert.That(typeof(ChartScale).GetConstructor(new[] { typeof(string), typeof(bool), typeof(string) }), Is.Not.Null);
        });
    }

    [Test]
    public void KeepsTheExistingScaleDefaults()
    {
        var xScale = new TestXScale();
        var yScale = new TestYScale();

        Assert.Multiple(() =>
        {
            Assert.That(xScale.Display, Is.True);
            Assert.That(xScale.Text, Is.Null);
            Assert.That(yScale.Display, Is.True);
            Assert.That(yScale.Text, Is.Null);
        });
    }

    [Test]
    public void RegistersAnXAxisScaleWithTheExistingChartJsShape()
    {
        var chart = new TestChart();
        var xScale = CreateXScale(chart, display: true, text: "Month");
        xScale.Initialize();

        Assert.That(chart.RegisteredScales, Has.Count.EqualTo(1));
        var scale = chart.RegisteredScales.Single();

        using var payload = JsonDocument.Parse(JsonSerializer.Serialize(scale));
        Assert.Multiple(() =>
        {
            Assert.That(scale.Key, Is.EqualTo("x"));
            Assert.That(payload.RootElement.GetProperty("Key").GetString(), Is.EqualTo("x"));
            Assert.That(payload.RootElement.GetProperty("Display").GetBoolean(), Is.True);
            Assert.That(payload.RootElement.GetProperty("Title").GetProperty("Display").GetBoolean(), Is.True);
            Assert.That(payload.RootElement.GetProperty("Title").GetProperty("Text").GetString(), Is.EqualTo("Month"));
        });
    }

    [Test]
    public void UpdatesDisplayAndTitleOnTheSameRegisteredScaleAndTitleInstances()
    {
        var chart = new TestChart();
        var xScale = CreateXScale(chart, display: true, text: "Month");
        xScale.Initialize();

        var originalScale = chart.RegisteredScales.Single();
        var originalTitle = originalScale.Title;

        SetParameter(xScale, nameof(Scale.Display), false);
        SetParameter(xScale, nameof(Scale.Text), "ماه گزارش");
        xScale.ApplyParameters();

        Assert.Multiple(() =>
        {
            Assert.That(chart.RegisteredScales, Has.Count.EqualTo(1));
            Assert.That(chart.RegisteredScales.Single(), Is.SameAs(originalScale));
            Assert.That(originalScale.Title, Is.SameAs(originalTitle));
        });

        using var payload = JsonDocument.Parse(JsonSerializer.Serialize(originalScale));
        Assert.Multiple(() =>
        {
            Assert.That(payload.RootElement.GetProperty("Display").GetBoolean(), Is.False);
            Assert.That(payload.RootElement.GetProperty("Title").GetProperty("Display").GetBoolean(), Is.True);
            Assert.That(payload.RootElement.GetProperty("Title").GetProperty("Text").GetString(), Is.EqualTo("ماه گزارش"));
        });
    }

    [Test]
    public void OmitsAnEmptyAxisTitleAndCanRestoreItWithoutReplacingTheScale()
    {
        var chart = new TestChart();
        var xScale = CreateXScale(chart, text: "Month");
        xScale.Initialize();
        var originalScale = chart.RegisteredScales.Single();

        SetParameter(xScale, nameof(Scale.Text), null);
        xScale.ApplyParameters();
        Assert.That(originalScale.Title, Is.Null);

        using (var payload = JsonDocument.Parse(JsonSerializer.Serialize(originalScale)))
            Assert.That(payload.RootElement.TryGetProperty("Title", out _), Is.False);

        SetParameter(xScale, nameof(Scale.Text), "Reporting month");
        xScale.ApplyParameters();

        Assert.Multiple(() =>
        {
            Assert.That(chart.RegisteredScales.Single(), Is.SameAs(originalScale));
            Assert.That(originalScale.Title?.Text, Is.EqualTo("Reporting month"));
        });
    }

    [Test]
    public void DisposeUnregistersTheRegisteredScaleAndIsIdempotent()
    {
        var chart = new TestChart();
        var xScale = CreateXScale(chart);
        xScale.Initialize();

        xScale.Dispose();
        xScale.Dispose();

        Assert.That(chart.RegisteredScales, Is.Empty);
    }

    [Test]
    public void DisposeIsSafeBeforeInitialization()
    {
        var xScale = new TestXScale();

        Assert.DoesNotThrow(xScale.Dispose);
        Assert.DoesNotThrow(xScale.Dispose);
    }

    [Test]
    public void RequiresACascadingChartParent()
    {
        var xScale = new TestXScale();
        var exception = Assert.Throws<InvalidOperationException>(xScale.Initialize);

        Assert.That(exception!.Message, Does.Contain("XScale").And.Contain("Chart"));
        Assert.DoesNotThrow(xScale.Dispose);
    }

    [Test]
    public void AllowsOnlyOneXAxisScalePerChart()
    {
        var chart = new TestChart();
        var first = CreateXScale(chart, text: "First");
        var second = CreateXScale(chart, text: "Second");
        first.Initialize();

        var exception = Assert.Throws<InvalidOperationException>(second.Initialize);

        Assert.Multiple(() =>
        {
            Assert.That(exception!.Message, Does.Contain("one scale child").And.Contain("'x'"));
            Assert.That(chart.RegisteredScales, Has.Count.EqualTo(1));
            Assert.That(chart.RegisteredScales.Single().Title?.Text, Is.EqualTo("First"));
        });

        second.Dispose();
        first.Dispose();
    }

    [Test]
    public void YAxisUsesTheSameInPlaceLifecycleWithoutChangingItsKey()
    {
        var chart = new TestChart();
        var yScale = CreateYScale(chart, display: true, text: "Revenue");
        yScale.Initialize();

        var originalScale = chart.RegisteredScales.Single();
        SetParameter(yScale, nameof(Scale.Display), false);
        SetParameter(yScale, nameof(Scale.Text), "درآمد");
        yScale.ApplyParameters();

        using var payload = JsonDocument.Parse(JsonSerializer.Serialize(originalScale));
        Assert.Multiple(() =>
        {
            Assert.That(chart.RegisteredScales.Single(), Is.SameAs(originalScale));
            Assert.That(originalScale.Key, Is.EqualTo("y"));
            Assert.That(payload.RootElement.GetProperty("Display").GetBoolean(), Is.False);
            Assert.That(payload.RootElement.GetProperty("Title").GetProperty("Text").GetString(), Is.EqualTo("درآمد"));
        });
    }

    [Test]
    public async Task XScaleDoesNotCreateAnIndependentDomNodeOrFocusStop()
    {
        var markup = await RenderChartWithXScaleAsync();

        Assert.Multiple(() =>
        {
            Assert.That(markup, Does.Contain("bui-chart-container"));
            Assert.That(markup, Does.Contain("<canvas"));
            Assert.That(markup, Does.Not.Contain("Month title is painted inside the canvas"));
            Assert.That(markup, Does.Not.Contain("tabindex"));
            Assert.That(markup, Does.Not.Contain("role=\""));
        });
    }

    [Test]
    public void ChartsShowcaseCoversCategoryNumericAndLiveAxisConfiguration()
    {
        var root = GetRepositoryRoot();
        var chartsDemo = File.ReadAllText(Path.Combine(root, "src", "Bluent.UI.Demo.Pages", "Pages", "Components", "Charts.razor"));
        var builderDemo = File.ReadAllText(Path.Combine(root, "src", "Bluent.UI.Demo.Pages", "Pages", "Components", "DynamicChartBuilder.razor"));

        Assert.Multiple(() =>
        {
            Assert.That(chartsDemo, Does.Contain("<XScale Text=\"Measurement\" />"));
            Assert.That(chartsDemo, Does.Contain("<YScale Text=\"Observed value\" />"));
            Assert.That(builderDemo, Does.Contain("<XScale Text=\"@_settings.XAxisTitle\" Display=\"@_settings.ShowXAxis\" />"));
            Assert.That(builderDemo, Does.Contain("DisplayName(\"X axis title\")"));
            Assert.That(builderDemo, Does.Contain("DisplayName(\"Show X axis\")"));
            Assert.That(chartsDemo, Does.Contain("dir=\"rtl\""));
        });
    }

    private static TestXScale CreateXScale(TestChart? chart = null, bool display = true, string? text = null)
    {
        var scale = new TestXScale();
        SetParameter(scale, nameof(Scale.Chart), chart ?? new TestChart());
        SetParameter(scale, nameof(Scale.Display), display);
        SetParameter(scale, nameof(Scale.Text), text);
        return scale;
    }

    private static TestYScale CreateYScale(TestChart? chart = null, bool display = true, string? text = null)
    {
        var scale = new TestYScale();
        SetParameter(scale, nameof(Scale.Chart), chart ?? new TestChart());
        SetParameter(scale, nameof(Scale.Display), display);
        SetParameter(scale, nameof(Scale.Text), text);
        return scale;
    }

    private static void SetParameter(Scale scale, string name, object? value)
        => typeof(Scale).GetProperty(name, BindingFlags.Public | BindingFlags.Instance)!.SetValue(scale, value);

    private static string GetRepositoryRoot()
        => Path.GetFullPath(Path.Combine(TestContext.CurrentContext.TestDirectory, "..", "..", "..", "..", ".."));

    private static async Task<string> RenderChartWithXScaleAsync()
    {
        await using var services = CreateServices();
        await using var renderer = new HtmlRenderer(services, services.GetRequiredService<ILoggerFactory>());
        var markup = string.Empty;

        await renderer.Dispatcher.InvokeAsync(async () =>
        {
            var parameters = new Dictionary<string, object?>
            {
                [nameof(Chart.ChildContent)] = (RenderFragment)(builder =>
                {
                    builder.OpenComponent<XScale>(0);
                    builder.AddAttribute(1, nameof(Scale.Text), "Month title is painted inside the canvas");
                    builder.CloseComponent();
                })
            };

            var component = await renderer.RenderComponentAsync<Chart>(ParameterView.FromDictionary(parameters));
            await component.QuiescenceTask;
            markup = component.ToHtmlString();
        });

        return markup;
    }

    private static ServiceProvider CreateServices()
    {
        var services = new ServiceCollection();
        services.AddSingleton<ILoggerFactory>(NullLoggerFactory.Instance);
        services.AddSingleton<IJSRuntime, TestJsRuntime>();
        return services.BuildServiceProvider();
    }

    private sealed class TestChart : ChartJs
    {
        public IReadOnlyList<ChartScale> RegisteredScales => ScalesList;
    }

    private sealed class TestXScale : XScale
    {
        public void Initialize() => base.OnInitialized();
        public void ApplyParameters() => base.OnParametersSet();
    }

    private sealed class TestYScale : YScale
    {
        public void Initialize() => base.OnInitialized();
        public void ApplyParameters() => base.OnParametersSet();
    }

    private sealed class TestJsRuntime : IJSRuntime
    {
        public ValueTask<TValue> InvokeAsync<TValue>(string identifier, object?[]? args)
            => ValueTask.FromException<TValue>(new NotSupportedException("Static renderer must not invoke browser interop."));

        public ValueTask<TValue> InvokeAsync<TValue>(string identifier, CancellationToken cancellationToken, object?[]? args)
            => ValueTask.FromException<TValue>(new NotSupportedException("Static renderer must not invoke browser interop."));
    }
}
