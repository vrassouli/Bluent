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

public sealed class YScaleRenderSemanticsTests
{
    [Test]
    public void PreservesTheInheritedScaleParameterSurfaceWithoutAddingYScaleParameters()
    {
        var parameters = typeof(Scale)
            .GetProperties(BindingFlags.Public | BindingFlags.Instance | BindingFlags.DeclaredOnly)
            .Where(property => property.GetCustomAttributes<ParameterAttribute>(inherit: true).Any())
            .Select(property => property.Name)
            .OrderBy(name => name, StringComparer.Ordinal)
            .ToArray();
        var yScaleParameters = typeof(YScale)
            .GetProperties(BindingFlags.Public | BindingFlags.Instance | BindingFlags.DeclaredOnly)
            .Where(property => property.GetCustomAttributes<ParameterAttribute>(inherit: true).Any());

        Assert.Multiple(() =>
        {
            Assert.That(parameters, Is.EqualTo(new[] { nameof(Scale.Display), nameof(Scale.Text) }));
            Assert.That(yScaleParameters, Is.Empty);
        });
    }

    [Test]
    public void KeepsTheExistingScaleDefaults()
    {
        var scale = new TestYScale();

        Assert.Multiple(() =>
        {
            Assert.That(scale.Display, Is.True);
            Assert.That(scale.Text, Is.Null);
        });
    }

    [Test]
    public void RegistersTheVerticalAxisWithTheExistingChartJsYKeyAndOptionShape()
    {
        var chart = new TestChart();
        var scale = CreateYScale(chart, display: false, text: "Revenue");
        scale.Initialize();

        var registered = chart.RegisteredScales.Single();
        using var payload = JsonDocument.Parse(JsonSerializer.Serialize(registered));

        Assert.Multiple(() =>
        {
            Assert.That(registered.Key, Is.EqualTo("y"));
            Assert.That(payload.RootElement.GetProperty("Key").GetString(), Is.EqualTo("y"));
            Assert.That(payload.RootElement.GetProperty("Display").GetBoolean(), Is.False);
            Assert.That(payload.RootElement.GetProperty("Title").GetProperty("Display").GetBoolean(), Is.True);
            Assert.That(payload.RootElement.GetProperty("Title").GetProperty("Text").GetString(), Is.EqualTo("Revenue"));
        });
    }

    [Test]
    public void UpdatesDisplayAndPersianTitleOnTheSameRegisteredScaleAndTitleInstances()
    {
        var chart = new TestChart();
        var scale = CreateYScale(chart, display: true, text: "Revenue");
        scale.Initialize();
        var originalScale = chart.RegisteredScales.Single();
        var originalTitle = originalScale.Title;

        SetParameter(scale, nameof(Scale.Display), false);
        SetParameter(scale, nameof(Scale.Text), "درآمد");
        scale.ApplyParameters();

        using var payload = JsonDocument.Parse(JsonSerializer.Serialize(originalScale));
        Assert.Multiple(() =>
        {
            Assert.That(chart.RegisteredScales, Has.Count.EqualTo(1));
            Assert.That(chart.RegisteredScales.Single(), Is.SameAs(originalScale));
            Assert.That(originalScale.Title, Is.SameAs(originalTitle));
            Assert.That(payload.RootElement.GetProperty("Key").GetString(), Is.EqualTo("y"));
            Assert.That(payload.RootElement.GetProperty("Display").GetBoolean(), Is.False);
            Assert.That(payload.RootElement.GetProperty("Title").GetProperty("Text").GetString(), Is.EqualTo("درآمد"));
        });
    }

    [Test]
    public void OmitsAnEmptyYAxisTitleAndCanRestoreItWithoutReplacingTheScale()
    {
        var chart = new TestChart();
        var scale = CreateYScale(chart, text: "Revenue");
        scale.Initialize();
        var originalScale = chart.RegisteredScales.Single();

        SetParameter(scale, nameof(Scale.Text), "");
        scale.ApplyParameters();
        Assert.That(originalScale.Title, Is.Null);

        using (var payload = JsonDocument.Parse(JsonSerializer.Serialize(originalScale)))
            Assert.That(payload.RootElement.TryGetProperty("Title", out _), Is.False);

        SetParameter(scale, nameof(Scale.Text), "عنوان محور عمودی");
        scale.ApplyParameters();

        Assert.Multiple(() =>
        {
            Assert.That(chart.RegisteredScales.Single(), Is.SameAs(originalScale));
            Assert.That(originalScale.Title?.Text, Is.EqualTo("عنوان محور عمودی"));
        });
    }

    [Test]
    public void RejectsASecondYAxisScaleForTheSameChart()
    {
        var chart = new TestChart();
        var first = CreateYScale(chart, text: "Primary");
        var second = CreateYScale(chart, text: "Duplicate");
        first.Initialize();

        var exception = Assert.Throws<InvalidOperationException>(second.Initialize);

        Assert.Multiple(() =>
        {
            Assert.That(exception!.Message, Does.Contain("one scale child").And.Contain("'y'"));
            Assert.That(chart.RegisteredScales, Has.Count.EqualTo(1));
            Assert.That(chart.RegisteredScales.Single().Title?.Text, Is.EqualTo("Primary"));
        });

        second.Dispose();
        first.Dispose();
    }

    [Test]
    public void AllowsOneHorizontalAndOneVerticalScaleOnTheSameChart()
    {
        var chart = new TestChart();
        var xScale = new TestXScale();
        var yScale = CreateYScale(chart, text: "Revenue");
        SetParameter(xScale, nameof(Scale.Chart), chart);

        xScale.Initialize();
        yScale.Initialize();

        Assert.That(chart.RegisteredScales.Select(scale => scale.Key).OrderBy(key => key), Is.EqualTo(new[] { "x", "y" }));

        yScale.Dispose();
        xScale.Dispose();
    }

    [Test]
    public void DisposeUnregistersTheVerticalScaleAndIsIdempotent()
    {
        var chart = new TestChart();
        var scale = CreateYScale(chart);
        scale.Initialize();

        scale.Dispose();
        scale.Dispose();

        Assert.That(chart.RegisteredScales, Is.Empty);
    }

    [Test]
    public void DisposeIsSafeBeforeInitialization()
    {
        var scale = new TestYScale();

        Assert.DoesNotThrow(scale.Dispose);
        Assert.DoesNotThrow(scale.Dispose);
    }

    [Test]
    public void RequiresTheCascadingChartParent()
    {
        var scale = new TestYScale();
        var exception = Assert.Throws<InvalidOperationException>(scale.Initialize);

        Assert.That(exception!.Message, Does.Contain("YScale").And.Contain("Chart"));
        Assert.DoesNotThrow(scale.Dispose);
    }

    [Test]
    public async Task YScaleDoesNotCreateAnIndependentDomNodeOrFocusStop()
    {
        var markup = await RenderChartWithYScaleAsync();

        Assert.Multiple(() =>
        {
            Assert.That(markup, Does.Contain("bui-chart-container"));
            Assert.That(markup, Does.Contain("<canvas"));
            Assert.That(markup, Does.Not.Contain("Vertical axis title is painted inside the canvas"));
            Assert.That(markup, Does.Not.Contain("tabindex"));
            Assert.That(markup, Does.Not.Contain("role=\""));
        });
    }

    [Test]
    public void ChartsShowcaseCoversVerticalNumericPersianAndLiveAxisConfiguration()
    {
        var root = GetRepositoryRoot();
        var chartsDemo = File.ReadAllText(Path.Combine(root, "src", "Bluent.UI.Demo.Pages", "Pages", "Components", "Charts.razor"));
        var builderDemo = File.ReadAllText(Path.Combine(root, "src", "Bluent.UI.Demo.Pages", "Pages", "Components", "DynamicChartBuilder.razor"));

        Assert.Multiple(() =>
        {
            Assert.That(chartsDemo, Does.Contain("<YScale Text=\"Observed value\" />"));
            Assert.That(chartsDemo, Does.Contain("<YScale Text=\"درآمد\" />"));
            Assert.That(chartsDemo, Does.Contain("ChartType.Scatter"));
            Assert.That(builderDemo, Does.Contain("<YScale Text=\"@_settings.YAxisTitle\" Display=\"@_settings.ShowYAxis\" />"));
            Assert.That(builderDemo, Does.Contain("DisplayName(\"Y axis title\")"));
            Assert.That(builderDemo, Does.Contain("DisplayName(\"Show Y axis\")"));
            Assert.That(chartsDemo, Does.Contain("dir=\"rtl\""));
        });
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

    private static async Task<string> RenderChartWithYScaleAsync()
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
                    builder.OpenComponent<YScale>(0);
                    builder.AddAttribute(1, nameof(Scale.Text), "Vertical axis title is painted inside the canvas");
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
