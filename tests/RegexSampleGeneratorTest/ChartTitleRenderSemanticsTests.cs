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

public sealed class ChartTitleRenderSemanticsTests
{
    [Test]
    public void PreservesExactlyTheTenDirectPublicParameters()
    {
        var parameters = typeof(Title)
            .GetProperties(BindingFlags.Public | BindingFlags.Instance | BindingFlags.DeclaredOnly)
            .Where(property => property.GetCustomAttributes<ParameterAttribute>(inherit: true).Any())
            .Select(property => property.Name)
            .OrderBy(name => name, StringComparer.Ordinal)
            .ToArray();

        Assert.That(parameters, Is.EqualTo(new[]
        {
            nameof(Title.Bottom), nameof(Title.Display), nameof(Title.Family), nameof(Title.Left),
            nameof(Title.Right), nameof(Title.Size), nameof(Title.Style), nameof(Title.Text),
            nameof(Title.Top), nameof(Title.Weight)
        }));
    }

    [Test]
    public void KeepsTheExistingParameterDefaults()
    {
        var title = new TestTitle();

        Assert.Multiple(() =>
        {
            Assert.That(title.Display, Is.True);
            Assert.That(title.Text, Is.Null);
            Assert.That(title.Family, Is.Null);
            Assert.That(title.Size, Is.Null);
            Assert.That(title.Weight, Is.Null);
            Assert.That(title.Style, Is.Null);
            Assert.That(title.Bottom, Is.Null);
            Assert.That(title.Left, Is.Null);
            Assert.That(title.Right, Is.Null);
            Assert.That(title.Top, Is.Null);
        });
    }

    [Test]
    public void RegistersTheTitleTextVisibilityFontAndPadding()
    {
        var chart = new TestChart();
        var title = CreateTitle(chart);
        title.Initialize();

        Assert.That(chart.RegisteredPlugins, Has.Count.EqualTo(1));
        var plugin = chart.RegisteredPlugins.Single();
        Assert.That(plugin, Is.TypeOf<ChartTitlePlugin>());

        using var payload = JsonDocument.Parse(JsonSerializer.Serialize(plugin));
        var font = payload.RootElement.GetProperty("Font");
        var padding = payload.RootElement.GetProperty("Padding");

        Assert.Multiple(() =>
        {
            Assert.That(payload.RootElement.GetProperty("Display").GetBoolean(), Is.True);
            Assert.That(payload.RootElement.GetProperty("Text").GetString(), Is.EqualTo("Initial title"));
            Assert.That(font.GetProperty("Family").GetString(), Is.EqualTo("Segoe UI"));
            Assert.That(font.GetProperty("Size").GetInt32(), Is.EqualTo(20));
            Assert.That(font.GetProperty("Weight").GetString(), Is.EqualTo("600"));
            Assert.That(font.GetProperty("Style").GetString(), Is.EqualTo("normal"));
            Assert.That(padding.GetProperty("Bottom").GetInt32(), Is.EqualTo(4));
            Assert.That(padding.GetProperty("Left").GetInt32(), Is.EqualTo(1));
            Assert.That(padding.GetProperty("Right").GetInt32(), Is.EqualTo(2));
            Assert.That(padding.GetProperty("Top").GetInt32(), Is.EqualTo(3));
            Assert.That(payload.RootElement.TryGetProperty("Key", out _), Is.False);
        });
    }

    [Test]
    public void UpdatesTheRegisteredPluginInPlaceWhenAnyTitleParameterChanges()
    {
        var chart = new TestChart();
        var title = CreateTitle(chart);
        title.Initialize();
        var originalPlugin = chart.RegisteredPlugins.Single();

        SetParameter(title, nameof(Title.Display), false);
        SetParameter(title, nameof(Title.Text), "عنوان درآمد ماهانه");
        SetParameter(title, nameof(Title.Family), "Tahoma");
        SetParameter(title, nameof(Title.Size), 24);
        SetParameter(title, nameof(Title.Weight), "700");
        SetParameter(title, nameof(Title.Style), "italic");
        SetParameter(title, nameof(Title.Bottom), 8);
        SetParameter(title, nameof(Title.Left), 5);
        SetParameter(title, nameof(Title.Right), 6);
        SetParameter(title, nameof(Title.Top), 7);
        title.ApplyParameters();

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
            Assert.That(payload.RootElement.GetProperty("Text").GetString(), Is.EqualTo("عنوان درآمد ماهانه"));
            Assert.That(font.GetProperty("Family").GetString(), Is.EqualTo("Tahoma"));
            Assert.That(font.GetProperty("Size").GetInt32(), Is.EqualTo(24));
            Assert.That(font.GetProperty("Weight").GetString(), Is.EqualTo("700"));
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
        var title = CreateTitle(chart);
        title.Initialize();

        title.Dispose();
        title.Dispose();

        Assert.That(chart.RegisteredPlugins, Is.Empty);
    }

    [Test]
    public void DisposeIsSafeWhenInitializationNeverRegisteredAPlugin()
    {
        var title = new TestTitle();

        Assert.DoesNotThrow(title.Dispose);
        Assert.DoesNotThrow(title.Dispose);
    }

    [Test]
    public void RequiresACascadingChartParent()
    {
        var title = new TestTitle();
        var exception = Assert.Throws<InvalidOperationException>(title.Initialize);

        Assert.That(exception!.Message, Does.Contain("Title").And.Contain("Chart"));
        Assert.DoesNotThrow(title.Dispose);
    }

    [Test]
    public void TitleDoesNotCreateAnIndependentDomNodeOrFocusStop()
    {
        var markup = RenderChartWithTitleAsync().GetAwaiter().GetResult();

        Assert.Multiple(() =>
        {
            Assert.That(markup, Does.Contain("bui-chart-container"));
            Assert.That(markup, Does.Contain("<canvas"));
            Assert.That(markup, Does.Not.Contain("Revenue title is painted on the canvas"));
            Assert.That(markup, Does.Not.Contain("tabindex"));
            Assert.That(markup, Does.Not.Contain("role=\""));
        });
    }

    [Test]
    public void ChartsShowcaseCoversAllTitleParametersVisibilityThemesAndPersianRtl()
    {
        var root = GetRepositoryRoot();
        var demo = File.ReadAllText(Path.Combine(root, "src", "Bluent.UI.Demo.Pages", "Pages", "Components", "Charts.razor"));

        Assert.Multiple(() =>
        {
            Assert.That(demo, Does.Contain("<Title Text=\"@_chartTitle\" Display=\"@_showTitle\""));
            Assert.That(demo, Does.Contain("Family=\"@_titleFamily\""));
            Assert.That(demo, Does.Contain("Size=\"@_titleSize\""));
            Assert.That(demo, Does.Contain("Weight=\"@_titleWeight\""));
            Assert.That(demo, Does.Contain("Style=\"@_titleStyle\""));
            Assert.That(demo, Does.Contain("Bottom=\"@_titleBottom\""));
            Assert.That(demo, Does.Contain("Left=\"@_titleLeft\""));
            Assert.That(demo, Does.Contain("Right=\"@_titleRight\""));
            Assert.That(demo, Does.Contain("Top=\"@_titleTop\""));
            Assert.That(demo, Does.Contain("ToggleTitle"));
            Assert.That(demo, Does.Contain("Hide title"));
            Assert.That(demo, Does.Contain("Show title"));
            Assert.That(demo, Does.Contain("روند درآمد ماهانه"));
        });
    }

    [Test]
    public void TitleKeepsThePrimaryFluentForegroundAndConsumerOverridesIntact()
    {
        var script = File.ReadAllText(Path.Combine(
            GetRepositoryRoot(), "src", "Bluent.UI.Charts.Scripts", "src", "ChartJs.ts"));
        var titleColor = "color: pluginName === \"subtitle\" ? secondary : foreground,";
        var defaultIndex = script.IndexOf(titleColor, StringComparison.Ordinal);
        var overrideIndex = script.IndexOf("...(plugin ?? {})", defaultIndex, StringComparison.Ordinal);

        Assert.Multiple(() =>
        {
            Assert.That(defaultIndex, Is.GreaterThanOrEqualTo(0));
            Assert.That(overrideIndex, Is.GreaterThan(defaultIndex));
            Assert.That(script, Does.Contain("const secondary ="));
            Assert.That(script, Does.Contain("const foreground ="));
        });
    }

    private static TestTitle CreateTitle(TestChart? chart = null)
    {
        var title = new TestTitle();
        SetParameter(title, nameof(Title.Chart), chart ?? new TestChart());
        SetParameter(title, nameof(Title.Display), true);
        SetParameter(title, nameof(Title.Text), "Initial title");
        SetParameter(title, nameof(Title.Family), "Segoe UI");
        SetParameter(title, nameof(Title.Size), 20);
        SetParameter(title, nameof(Title.Weight), "600");
        SetParameter(title, nameof(Title.Style), "normal");
        SetParameter(title, nameof(Title.Bottom), 4);
        SetParameter(title, nameof(Title.Left), 1);
        SetParameter(title, nameof(Title.Right), 2);
        SetParameter(title, nameof(Title.Top), 3);
        return title;
    }

    private static void SetParameter(Title title, string name, object? value)
        => typeof(Title).GetProperty(name, BindingFlags.Public | BindingFlags.Instance)!.SetValue(title, value);

    private static string GetRepositoryRoot()
        => Path.GetFullPath(Path.Combine(TestContext.CurrentContext.TestDirectory, "..", "..", "..", "..", ".."));

    private static async Task<string> RenderChartWithTitleAsync()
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
                    builder.OpenComponent<Title>(0);
                    builder.AddAttribute(1, nameof(Title.Text), "Revenue title is painted on the canvas");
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

    private sealed class TestTitle : Title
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
