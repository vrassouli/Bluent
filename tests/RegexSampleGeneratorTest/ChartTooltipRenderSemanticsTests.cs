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

public sealed class ChartTooltipRenderSemanticsTests
{
    [Test]
    public void PreservesExactlyTheSingleDirectPublicParameter()
    {
        var parameters = typeof(Tooltip)
            .GetProperties(BindingFlags.Public | BindingFlags.Instance | BindingFlags.DeclaredOnly)
            .Where(property => property.GetCustomAttributes<ParameterAttribute>(inherit: true).Any())
            .Select(property => property.Name)
            .OrderBy(name => name, StringComparer.Ordinal)
            .ToArray();

        Assert.That(parameters, Is.EqualTo(new[] { nameof(Tooltip.Enabled) }));
    }

    [Test]
    public void KeepsTooltipEnabledByDefault()
    {
        Assert.That(new TestTooltip().Enabled, Is.True);
    }

    [Test]
    public void RegistersTheExistingPublicChartJsTooltipPluginShape()
    {
        var chart = new TestChart();
        var tooltip = CreateTooltip(chart, enabled: true);
        tooltip.Initialize();

        Assert.That(chart.RegisteredPlugins, Has.Count.EqualTo(1));
        var plugin = chart.RegisteredPlugins.Single();
        Assert.That(plugin, Is.TypeOf<ChartTooltipPlugin>());

        using var payload = JsonDocument.Parse(JsonSerializer.Serialize(plugin));
        Assert.Multiple(() =>
        {
            Assert.That(payload.RootElement.GetProperty("Enabled").GetBoolean(), Is.True);
            Assert.That(payload.RootElement.TryGetProperty("Key", out _), Is.False);
        });
    }

    [Test]
    public void UpdatesTheRegisteredPluginInPlaceWhenEnabledChanges()
    {
        var chart = new TestChart();
        var tooltip = CreateTooltip(chart, enabled: true);
        tooltip.Initialize();
        var originalPlugin = chart.RegisteredPlugins.Single();

        SetParameter(tooltip, nameof(Tooltip.Enabled), false);
        tooltip.ApplyParameters();

        Assert.Multiple(() =>
        {
            Assert.That(chart.RegisteredPlugins, Has.Count.EqualTo(1));
            Assert.That(chart.RegisteredPlugins.Single(), Is.SameAs(originalPlugin));
        });

        using var payload = JsonDocument.Parse(JsonSerializer.Serialize(originalPlugin));
        Assert.That(payload.RootElement.GetProperty("Enabled").GetBoolean(), Is.False);
    }

    [Test]
    public void UpdatesFromDisabledBackToEnabledWithoutReplacingThePlugin()
    {
        var chart = new TestChart();
        var tooltip = CreateTooltip(chart, enabled: false);
        tooltip.Initialize();
        var originalPlugin = chart.RegisteredPlugins.Single();

        SetParameter(tooltip, nameof(Tooltip.Enabled), true);
        tooltip.ApplyParameters();

        Assert.Multiple(() =>
        {
            Assert.That(chart.RegisteredPlugins, Has.Count.EqualTo(1));
            Assert.That(chart.RegisteredPlugins.Single(), Is.SameAs(originalPlugin));
            Assert.That(((ChartTooltipPlugin)originalPlugin).Enabled, Is.True);
        });
    }

    [Test]
    public void DisposeUnregistersThePluginAndIsIdempotent()
    {
        var chart = new TestChart();
        var tooltip = CreateTooltip(chart);
        tooltip.Initialize();

        tooltip.Dispose();
        tooltip.Dispose();

        Assert.That(chart.RegisteredPlugins, Is.Empty);
    }

    [Test]
    public void DisposeIsSafeWhenInitializationNeverRegisteredAPlugin()
    {
        var tooltip = new TestTooltip();

        Assert.DoesNotThrow(tooltip.Dispose);
        Assert.DoesNotThrow(tooltip.Dispose);
    }

    [Test]
    public void RequiresACascadingChartParent()
    {
        var tooltip = new TestTooltip();
        var exception = Assert.Throws<InvalidOperationException>(tooltip.Initialize);

        Assert.That(exception!.Message, Does.Contain("Tooltip").And.Contain("Chart"));
        Assert.DoesNotThrow(tooltip.Dispose);
    }

    [Test]
    public async Task TooltipDoesNotCreateAnIndependentDomNodeOrFocusStop()
    {
        var markup = await RenderChartWithTooltipAsync();

        Assert.Multiple(() =>
        {
            Assert.That(markup, Does.Contain("bui-chart-container"));
            Assert.That(markup, Does.Contain("<canvas"));
            Assert.That(markup, Does.Not.Contain("tabindex"));
            Assert.That(markup, Does.Not.Contain("role=\""));
        });
    }

    [Test]
    public void ChartsShowcaseDemonstratesTooltipVisibilityAndLiveParameterChanges()
    {
        var root = GetRepositoryRoot();
        var demo = File.ReadAllText(Path.Combine(root, "src", "Bluent.UI.Demo.Pages", "Pages", "Components", "Charts.razor"));

        Assert.Multiple(() =>
        {
            Assert.That(demo, Does.Contain("<Tooltip Enabled=\"@_showTooltip\" />"));
            Assert.That(demo, Does.Contain("ToggleTooltip"));
            Assert.That(demo, Does.Contain("Disable tooltip"));
            Assert.That(demo, Does.Contain("Enable tooltip"));
            Assert.That(demo, Does.Contain("private void ToggleTooltip()"));
        });
    }

    [Test]
    public void ParentChartOwnsTooltipKeyboardLiveRegionRtlAndThemeBehavior()
    {
        var root = GetRepositoryRoot();
        var chartScript = File.ReadAllText(Path.Combine(root, "src", "Bluent.UI.Charts.Scripts", "src", "ChartJs.ts"));
        var chartDocs = File.ReadAllText(Path.Combine(root, "docs", "v3", "components", "chart-composition.md"));

        Assert.Multiple(() =>
        {
            Assert.That(chartScript, Does.Contain("textDirection"));
            Assert.That(chartScript, Does.Contain("rtl"));
            Assert.That(chartDocs, Does.Contain("aria-live"));
            Assert.That(chartDocs, Does.Contain("semantic data table"));
            Assert.That(chartDocs, Does.Contain("tooltip"));
        });
    }

    private static TestTooltip CreateTooltip(TestChart? chart = null, bool enabled = true)
    {
        var tooltip = new TestTooltip();
        SetParameter(tooltip, nameof(Tooltip.Chart), chart ?? new TestChart());
        SetParameter(tooltip, nameof(Tooltip.Enabled), enabled);
        return tooltip;
    }

    private static void SetParameter(Tooltip tooltip, string name, object? value)
        => typeof(Tooltip).GetProperty(name, BindingFlags.Public | BindingFlags.Instance)!.SetValue(tooltip, value);

    private static string GetRepositoryRoot()
        => Path.GetFullPath(Path.Combine(TestContext.CurrentContext.TestDirectory, "..", "..", "..", "..", ".."));

    private static async Task<string> RenderChartWithTooltipAsync()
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
                    builder.OpenComponent<Tooltip>(0);
                    builder.AddAttribute(1, nameof(Tooltip.Enabled), true);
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
        public IReadOnlyList<ChartPlugin> RegisteredPlugins => PluginsList;
    }

    private sealed class TestTooltip : Tooltip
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
