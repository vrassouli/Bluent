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

public sealed class ChartSubtitleRenderSemanticsTests
{
    [Test]
    public void PreservesExactlyTheTenDirectPublicParameters()
    {
        var parameters = typeof(Subtitle)
            .GetProperties(BindingFlags.Public | BindingFlags.Instance | BindingFlags.DeclaredOnly)
            .Where(property => property.GetCustomAttributes<ParameterAttribute>(inherit: true).Any())
            .Select(property => property.Name)
            .OrderBy(name => name, StringComparer.Ordinal)
            .ToArray();

        Assert.That(parameters, Is.EqualTo(new[]
        {
            nameof(Subtitle.Bottom),
            nameof(Subtitle.Display),
            nameof(Subtitle.Family),
            nameof(Subtitle.Left),
            nameof(Subtitle.Right),
            nameof(Subtitle.Size),
            nameof(Subtitle.Style),
            nameof(Subtitle.Text),
            nameof(Subtitle.Top),
            nameof(Subtitle.Weight)
        }));
    }

    [Test]
    public void KeepsTheExistingParameterDefaults()
    {
        var subtitle = new TestSubtitle();

        Assert.Multiple(() =>
        {
            Assert.That(subtitle.Display, Is.True);
            Assert.That(subtitle.Text, Is.Null);
            Assert.That(subtitle.Family, Is.Null);
            Assert.That(subtitle.Size, Is.Null);
            Assert.That(subtitle.Weight, Is.Null);
            Assert.That(subtitle.Style, Is.Null);
            Assert.That(subtitle.Bottom, Is.Null);
            Assert.That(subtitle.Left, Is.Null);
            Assert.That(subtitle.Right, Is.Null);
            Assert.That(subtitle.Top, Is.Null);
        });
    }

    [Test]
    public void RegistersTheSubtitleTextVisibilityFontAndPadding()
    {
        var chart = new TestChart();
        var subtitle = CreateSubtitle(chart);
        subtitle.Initialize();

        Assert.That(chart.RegisteredPlugins, Has.Count.EqualTo(1));
        var plugin = chart.RegisteredPlugins.Single();
        Assert.That(plugin.GetType().Name, Is.EqualTo("ChartSubtitlePlugin"));

        using var payload = JsonDocument.Parse(JsonSerializer.Serialize(plugin));
        var font = payload.RootElement.GetProperty("Font");
        var padding = payload.RootElement.GetProperty("Padding");

        Assert.Multiple(() =>
        {
            Assert.That(payload.RootElement.GetProperty("Display").GetBoolean(), Is.True);
            Assert.That(payload.RootElement.GetProperty("Text").GetString(), Is.EqualTo("Initial subtitle"));
            Assert.That(font.GetProperty("Family").GetString(), Is.EqualTo("Segoe UI"));
            Assert.That(font.GetProperty("Size").GetInt32(), Is.EqualTo(14));
            Assert.That(font.GetProperty("Weight").GetString(), Is.EqualTo("400"));
            Assert.That(font.GetProperty("Style").GetString(), Is.EqualTo("normal"));
            Assert.That(padding.GetProperty("Bottom").GetInt32(), Is.EqualTo(4));
            Assert.That(padding.GetProperty("Left").GetInt32(), Is.EqualTo(1));
            Assert.That(padding.GetProperty("Right").GetInt32(), Is.EqualTo(2));
            Assert.That(padding.GetProperty("Top").GetInt32(), Is.EqualTo(3));
            Assert.That(payload.RootElement.TryGetProperty("Key", out _), Is.False);
        });
    }

    [Test]
    public void UpdatesTheRegisteredPluginInPlaceWhenAnySubtitleParameterChanges()
    {
        var chart = new TestChart();
        var subtitle = CreateSubtitle(chart);
        subtitle.Initialize();
        var originalPlugin = chart.RegisteredPlugins.Single();

        SetParameter(subtitle, nameof(Subtitle.Display), false);
        SetParameter(subtitle, nameof(Subtitle.Text), "Updated Persian subtitle");
        SetParameter(subtitle, nameof(Subtitle.Family), "Tahoma");
        SetParameter(subtitle, nameof(Subtitle.Size), 18);
        SetParameter(subtitle, nameof(Subtitle.Weight), "600");
        SetParameter(subtitle, nameof(Subtitle.Style), "italic");
        SetParameter(subtitle, nameof(Subtitle.Bottom), 8);
        SetParameter(subtitle, nameof(Subtitle.Left), 5);
        SetParameter(subtitle, nameof(Subtitle.Right), 6);
        SetParameter(subtitle, nameof(Subtitle.Top), 7);
        subtitle.ApplyParameters();

        Assert.Multiple(() =>
        {
            Assert.That(chart.RegisteredPlugins, Has.Count.EqualTo(1));
            Assert.That(chart.RegisteredPlugins.Single(), Is.SameAs(originalPlugin));
        });

        using var payload = JsonDocument.Parse(JsonSerializer.Serialize(originalPlugin));
        var font = payload.RootElement.GetProperty("Font");
        var padding = payload.RootElement.GetProperty("Padding");

        Assert.Multiple(() =>
        {
            Assert.That(payload.RootElement.GetProperty("Display").GetBoolean(), Is.False);
            Assert.That(payload.RootElement.GetProperty("Text").GetString(), Is.EqualTo("Updated Persian subtitle"));
            Assert.That(font.GetProperty("Family").GetString(), Is.EqualTo("Tahoma"));
            Assert.That(font.GetProperty("Size").GetInt32(), Is.EqualTo(18));
            Assert.That(font.GetProperty("Weight").GetString(), Is.EqualTo("600"));
            Assert.That(font.GetProperty("Style").GetString(), Is.EqualTo("italic"));
            Assert.That(padding.GetProperty("Bottom").GetInt32(), Is.EqualTo(8));
            Assert.That(padding.GetProperty("Left").GetInt32(), Is.EqualTo(5));
            Assert.That(padding.GetProperty("Right").GetInt32(), Is.EqualTo(6));
            Assert.That(padding.GetProperty("Top").GetInt32(), Is.EqualTo(7));
        });
    }

    [Test]
    public void DisposeUnregistersTheCurrentPluginAndIsIdempotent()
    {
        var chart = new TestChart();
        var subtitle = CreateSubtitle(chart);
        subtitle.Initialize();

        subtitle.Dispose();
        subtitle.Dispose();

        Assert.That(chart.RegisteredPlugins, Is.Empty);
    }

    [Test]
    public void DisposeIsSafeWhenInitializationNeverRegisteredAPlugin()
    {
        var subtitle = new TestSubtitle();

        Assert.DoesNotThrow(subtitle.Dispose);
        Assert.DoesNotThrow(subtitle.Dispose);
    }

    [Test]
    public void RequiresACascadingChartParent()
    {
        var subtitle = new TestSubtitle();
        var exception = Assert.Throws<InvalidOperationException>(subtitle.Initialize);
        Assert.That(exception!.Message, Does.Contain("Subtitle").And.Contain("Chart"));
        Assert.DoesNotThrow(subtitle.Dispose);
    }

    [Test]
    public void SubtitleDoesNotCreateAnIndependentDomNodeOrFocusStop()
    {
        var markup = RenderChartWithSubtitleAsync().GetAwaiter().GetResult();

        Assert.Multiple(() =>
        {
            Assert.That(markup, Does.Contain("bui-chart-container"));
            Assert.That(markup, Does.Contain("<canvas"));
            Assert.That(markup, Does.Not.Contain("Revenue subtitle is supporting context"));
            Assert.That(markup, Does.Not.Contain("tabindex"));
            Assert.That(markup, Does.Not.Contain("role=\""));
        });
    }

    [Test]
    public void ChartsShowcaseCoversAllSubtitleParametersVisibilityThemesAndPersianRtl()
    {
        var root = GetRepositoryRoot();
        var demo = File.ReadAllText(Path.Combine(root, "src", "Bluent.UI.Demo.Pages", "Pages", "Components", "Charts.razor"));

        Assert.Multiple(() =>
        {
            Assert.That(demo, Does.Contain("<Subtitle Text=\"@_lineSubTitle\" Display=\"@_showSubtitle\""));
            Assert.That(demo, Does.Contain("Family=\"@_subtitleFamily\""));
            Assert.That(demo, Does.Contain("Size=\"@_subtitleSize\""));
            Assert.That(demo, Does.Contain("Weight=\"@_subtitleWeight\""));
            Assert.That(demo, Does.Contain("Style=\"@_subtitleStyle\""));
            Assert.That(demo, Does.Contain("Bottom=\"@_subtitleBottom\""));
            Assert.That(demo, Does.Contain("Left=\"@_subtitleLeft\""));
            Assert.That(demo, Does.Contain("Right=\"@_subtitleRight\""));
            Assert.That(demo, Does.Contain("Top=\"@_subtitleTop\""));
            Assert.That(demo, Does.Contain("ToggleSubtitle"));
            Assert.That(demo, Does.Contain("Hide subtitle"));
            Assert.That(demo, Does.Contain("Show subtitle"));
            Assert.That(demo, Does.Contain("Actual and forecast values · USD thousands"));
            Assert.That(demo, Does.Contain("مقادیر واقعی و پیش‌بینی‌شده"));
        });
    }

    [Test]
    public void SubtitleUsesTheSecondaryFluentForegroundWhileTitleAndConsumerOverridesRemainIntact()
    {
        var script = File.ReadAllText(Path.Combine(
            GetRepositoryRoot(), "src", "Bluent.UI.Charts.Scripts", "src", "ChartJs.ts"));
        var subtitleColor = "color: pluginName === \"subtitle\" ? secondary : foreground,";
        var defaultIndex = script.IndexOf(subtitleColor, StringComparison.Ordinal);
        var overrideIndex = script.IndexOf("...(plugin ?? {})", defaultIndex, StringComparison.Ordinal);

        Assert.Multiple(() =>
        {
            Assert.That(defaultIndex, Is.GreaterThanOrEqualTo(0));
            Assert.That(overrideIndex, Is.GreaterThan(defaultIndex));
            Assert.That(script, Does.Contain("const secondary ="));
            Assert.That(script, Does.Contain("const foreground ="));
        });
    }

    private static TestSubtitle CreateSubtitle(TestChart? chart = null)
    {
        var subtitle = new TestSubtitle();
        SetParameter(subtitle, nameof(Subtitle.Chart), chart ?? new TestChart());
        SetParameter(subtitle, nameof(Subtitle.Display), true);
        SetParameter(subtitle, nameof(Subtitle.Text), "Initial subtitle");
        SetParameter(subtitle, nameof(Subtitle.Family), "Segoe UI");
        SetParameter(subtitle, nameof(Subtitle.Size), 14);
        SetParameter(subtitle, nameof(Subtitle.Weight), "400");
        SetParameter(subtitle, nameof(Subtitle.Style), "normal");
        SetParameter(subtitle, nameof(Subtitle.Bottom), 4);
        SetParameter(subtitle, nameof(Subtitle.Left), 1);
        SetParameter(subtitle, nameof(Subtitle.Right), 2);
        SetParameter(subtitle, nameof(Subtitle.Top), 3);
        return subtitle;
    }

    private static void SetParameter(Subtitle subtitle, string name, object? value)
        => typeof(Subtitle).GetProperty(name, BindingFlags.Public | BindingFlags.Instance)!.SetValue(subtitle, value);

    private static string GetRepositoryRoot()
        => Path.GetFullPath(Path.Combine(TestContext.CurrentContext.TestDirectory, "..", "..", "..", "..", ".."));

    private static async Task<string> RenderChartWithSubtitleAsync()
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
                    builder.OpenComponent<Subtitle>(0);
                    builder.AddAttribute(1, nameof(Subtitle.Text), "Revenue subtitle is supporting context");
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

    private sealed class TestSubtitle : Subtitle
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