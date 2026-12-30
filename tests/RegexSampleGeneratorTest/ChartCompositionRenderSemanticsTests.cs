using Bluent.UI.Charts.Components;
using Bluent.UI.Extensions;
using Microsoft.AspNetCore.Components;
using Microsoft.AspNetCore.Components.Web;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Logging.Abstractions;
using Microsoft.JSInterop;

namespace RegexSampleGeneratorTest;

public sealed class ChartCompositionRenderSemanticsTests
{
    [Test]
    public async Task RendersChartJsCanvasInsideDedicatedResponsiveContainer()
    {
        var markup = await RenderAsync(new Dictionary<string, object?>
        {
            [nameof(Chart.ChildContent)] = (RenderFragment)(builder =>
            {
                builder.OpenElement(0, "span");
                builder.AddContent(1, "Chart child content");
                builder.CloseElement();
            })
        });

        Assert.Multiple(() =>
        {
            Assert.That(markup, Does.Contain("class=\"bui-chart-container\""));
            Assert.That(markup, Does.Contain("position: relative; width: 100%; max-width: 100%; min-width: 0;"));
            Assert.That(markup, Does.Contain("bui-chart-canvas"));
            Assert.That(markup, Does.Match(@"(?s)<div class=""bui-chart-container""[^>]*>\s*<canvas[^>]*></canvas>\s*</div>"));
            Assert.That(markup, Does.Contain("Chart child content"));
        });
    }

    [Test]
    public async Task KeepsConsumerAttributesAndStylesOnTheCanvas()
    {
        var markup = await RenderAsync(new Dictionary<string, object?>
        {
            [nameof(Chart.Class)] = "consumer-chart",
            [nameof(Chart.Style)] = "height: 18rem;",
            [nameof(Chart.AdditionalAttributes)] = new Dictionary<string, object>
            {
                ["id"] = "requests-chart",
                ["dir"] = "rtl",
                ["data-testid"] = "requests-chart-canvas",
                ["aria-label"] = "Requests over time"
            }
        });

        Assert.Multiple(() =>
        {
            Assert.That(markup, Does.Contain("id=\"requests-chart\""));
            Assert.That(markup, Does.Contain("class=\" consumer-chart bui-chart-canvas\""));
            Assert.That(markup, Does.Contain("style=\"height: 18rem;\""));
            Assert.That(markup, Does.Contain("data-bui-chart-custom-height=\"true\""));
            Assert.That(markup, Does.Contain("dir=\"rtl\""));
            Assert.That(markup, Does.Contain("data-testid=\"requests-chart-canvas\""));
            Assert.That(markup, Does.Contain("aria-label=\"Requests over time\""));
        });
    }

    [Test]
    public void ShipsAWidthBoundedCanvasThatRetainsDefaultAspectRatioAndCallerHeight()
    {
        var root = Path.GetFullPath(Path.Combine(
            TestContext.CurrentContext.TestDirectory,
            "..", "..", "..", "..", ".."));
        var styles = Path.Combine(root, "src", "Bluent.UI", "Styles", "Components");
        var sass = File.ReadAllText(Path.Combine(styles, "_chart.scss"));
        var entry = File.ReadAllText(Path.Combine(styles, "components.scss"));

        Assert.Multiple(() =>
        {
            Assert.That(entry, Does.Contain("@import \"_chart.scss\""));
            Assert.That(sass, Does.Contain("max-inline-size: 100%"));
            Assert.That(sass, Does.Contain("min-inline-size: 0"));
            Assert.That(sass, Does.Contain("block-size: auto !important"));
            Assert.That(sass, Does.Contain("data-bui-chart-custom-height"));
        });
    }

    [Test]
    public void ProvidesSortableCompanionDataAndAConciseLiveTrendSummary()
    {
        var root = Path.GetFullPath(Path.Combine(
            TestContext.CurrentContext.TestDirectory,
            "..", "..", "..", "..", ".."));
        var demo = File.ReadAllText(Path.Combine(
            root, "src", "Bluent.UI.Demo.Pages", "Pages", "Components", "Charts.razor"));

        Assert.Multiple(() =>
        {
            Assert.That(demo, Does.Contain("Data=\"_target\""));
            Assert.That(demo, Does.Contain("Label=\"Target\""));
            Assert.That(demo, Does.Contain("@foreach (var month in SortedMonths)"));
            Assert.That(demo, Does.Contain("aria-sort=\"@GetAriaSort("));
            Assert.That(demo, Does.Contain("@onclick=\"SortByMonth\""));
            Assert.That(demo, Does.Contain("@onclick=\"SortByActual\""));
            Assert.That(demo, Does.Contain("@onclick=\"SortByForecast\""));
            Assert.That(demo, Does.Contain("@onclick=\"SortByTarget\""));
            Assert.That(demo, Does.Contain("aria-live=\"polite\""));
            Assert.That(demo, Does.Contain("@RevenueTrendSummary"));
            Assert.That(demo, Does.Contain("_target = _months.ToDictionary"));
            var reverseStart = demo.IndexOf("@if (_reverseSeriesOrder)", StringComparison.Ordinal);
            var elseStart = demo.IndexOf("else", reverseStart, StringComparison.Ordinal);
            var reverseBranch = demo[reverseStart..elseStart];
            var firstChartEnd = demo.IndexOf("</Chart>", elseStart, StringComparison.Ordinal);
            Assert.That(firstChartEnd, Is.GreaterThan(elseStart));
            var normalBranch = demo[elseStart..firstChartEnd];
            var targetLabel = @"Label=""Target""";
            var forecastLabel = @"Label=""Forecast""";
            var actualLabel = @"Label=""Actual""";

            Assert.Multiple(() =>
            {
                Assert.That(reverseBranch.IndexOf(targetLabel, StringComparison.Ordinal), Is.GreaterThanOrEqualTo(0));
                Assert.That(reverseBranch.IndexOf(targetLabel, StringComparison.Ordinal), Is.EqualTo(reverseBranch.LastIndexOf(targetLabel, StringComparison.Ordinal)));
                Assert.That(reverseBranch.IndexOf(targetLabel, StringComparison.Ordinal), Is.LessThan(reverseBranch.IndexOf(forecastLabel, StringComparison.Ordinal)));
                Assert.That(reverseBranch.IndexOf(forecastLabel, StringComparison.Ordinal), Is.LessThan(reverseBranch.IndexOf(actualLabel, StringComparison.Ordinal)));
                Assert.That(normalBranch.IndexOf(actualLabel, StringComparison.Ordinal), Is.LessThan(normalBranch.IndexOf(forecastLabel, StringComparison.Ordinal)));
                Assert.That(normalBranch.IndexOf(forecastLabel, StringComparison.Ordinal), Is.LessThan(normalBranch.IndexOf(targetLabel, StringComparison.Ordinal)));
                Assert.That(normalBranch.IndexOf(targetLabel, StringComparison.Ordinal), Is.EqualTo(normalBranch.LastIndexOf(targetLabel, StringComparison.Ordinal)));
            });
        });
    }

    [Test]
    public void IgnoresChartLayoutOnlyMutationsWithoutLeakingThemeObservers()
    {
        var root = Path.GetFullPath(Path.Combine(
            TestContext.CurrentContext.TestDirectory,
            "..", "..", "..", "..", ".."));
        var script = File.ReadAllText(Path.Combine(
            root, "src", "Bluent.UI.Charts.Scripts", "src", "ChartJs.ts"));

        Assert.Multiple(() =>
        {
            Assert.That(script, Does.Contain("attributeOldValue: true"));
            Assert.That(script, Does.Contain("private affectsChartTheme(record: MutationRecord): boolean"));
            Assert.That(script, Does.Contain("const layoutOnly = new Set"));
            Assert.That(script, Does.Contain("this._themeObserver?.disconnect();"));
            Assert.That(script, Does.Not.Contain("observeContainerResizes"));
            Assert.That(script, Does.Not.Contain("_containerResizeObserver"));
        });
    }

    [Test]
    public async Task RetainsTheExistingDirectPublicParameterContract()
    {
        var parameters = typeof(Chart)
            .GetProperties(System.Reflection.BindingFlags.Public | System.Reflection.BindingFlags.Instance | System.Reflection.BindingFlags.DeclaredOnly)
            .Where(property => property.GetCustomAttributes(typeof(ParameterAttribute), inherit: true).Length != 0)
            .Select(property => property.Name)
            .OrderBy(name => name, StringComparer.Ordinal)
            .ToArray();

        Assert.That(parameters, Is.EqualTo(new[] { nameof(Chart.ChildContent) }));
    }

    private static async Task<string> RenderAsync(Dictionary<string, object?> parameters)
    {
        await using var services = CreateServices();
        await using var renderer = new HtmlRenderer(services, services.GetRequiredService<ILoggerFactory>());
        var markup = string.Empty;

        await renderer.Dispatcher.InvokeAsync(async () =>
        {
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
        services.AddBluentUI();
        return services.BuildServiceProvider();
    }

    private sealed class TestJsRuntime : IJSRuntime
    {
        public ValueTask<TValue> InvokeAsync<TValue>(string identifier, object?[]? args)
            => ValueTask.FromException<TValue>(new NotSupportedException("Static renderer must not invoke browser interop."));

        public ValueTask<TValue> InvokeAsync<TValue>(string identifier, CancellationToken cancellationToken, object?[]? args)
            => ValueTask.FromException<TValue>(new NotSupportedException("Static renderer must not invoke browser interop."));
    }
}