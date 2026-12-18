using System.Reflection;
using System.Collections;
using Bluent.UI.Charts.ChartJs;
using Bluent.UI.Charts.Components;
using Microsoft.AspNetCore.Components;

namespace RegexSampleGeneratorTest;

public sealed class ChartColorsRenderSemanticsTests
{
    [Test]
    public void PreservesTheParameterlessChildComponentApi()
    {
        var directParameters = typeof(Colors)
            .GetProperties(BindingFlags.Public | BindingFlags.Instance | BindingFlags.DeclaredOnly)
            .Where(property => property.GetCustomAttributes(typeof(ParameterAttribute), inherit: true).Length != 0)
            .Select(property => property.Name)
            .ToArray();

        Assert.That(directParameters, Is.Empty);
    }

    [Test]
    public void RegistersTheEnabledChartJsColorsPluginAndRemovesItOnDispose()
    {
        var chart = new Chart();
        var colors = new Colors();
        typeof(Colors).GetProperty(nameof(Colors.Chart))!.SetValue(colors, chart);

        typeof(Colors).GetMethod("OnInitialized", BindingFlags.Instance | BindingFlags.NonPublic)!
            .Invoke(colors, null);

        var options = typeof(Chart)
            .GetMethod("BuildChartOptions", BindingFlags.Instance | BindingFlags.NonPublic)!
            .Invoke(chart, null)!;
        var plugins = options.GetType().GetProperty("Plugins", BindingFlags.Instance | BindingFlags.Public)!
            .GetValue(options)!;
        var enumerator = ((IEnumerable)plugins).GetEnumerator();
        Assert.That(enumerator.MoveNext(), Is.True);
        var entry = enumerator.Current!;
        var plugin = (ChartPlugin)entry.GetType().GetProperty("Value")!.GetValue(entry)!;

        Assert.Multiple(() =>
        {
            Assert.That(entry.GetType().GetProperty("Key")!.GetValue(entry), Is.EqualTo("colors"));
            Assert.That(plugin, Is.TypeOf<ChartColorsPlugin>());
            Assert.That(((ChartColorsPlugin)plugin).Enabled, Is.True);
        });

        colors.Dispose();

        var afterDispose = typeof(Chart)
            .GetMethod("BuildChartOptions", BindingFlags.Instance | BindingFlags.NonPublic)!
            .Invoke(chart, null)!;
        Assert.That(afterDispose.GetType().GetProperty("Plugins")!.GetValue(afterDispose), Is.Null);
    }

    [Test]
    public void RejectsColorsOutsideAChartParent()
    {
        var colors = new Colors();
        var exception = Assert.Throws<TargetInvocationException>(() =>
            typeof(Colors).GetMethod("OnInitialized", BindingFlags.Instance | BindingFlags.NonPublic)!
                .Invoke(colors, null));

        Assert.That(exception!.InnerException, Is.TypeOf<InvalidOperationException>());
        Assert.That(exception.InnerException!.Message, Does.Contain("nested in a Chart"));
        Assert.DoesNotThrow(colors.Dispose, "Failed initialization must not throw again during component disposal.");
    }

    [Test]
    public void DemoShowsAutomaticThemeAwareColorsAndACompanionDataTable()
    {
        var root = Path.GetFullPath(Path.Combine(
            TestContext.CurrentContext.TestDirectory, "..", "..", "..", "..", ".."));
        var demo = File.ReadAllText(Path.Combine(
            root, "src", "Bluent.UI.Demo.Pages", "Pages", "Components", "Charts.razor"));
        var sectionStart = demo.IndexOf("<h3>Automatic Fluent colors</h3>", StringComparison.Ordinal);
        var sectionEnd = demo.IndexOf("<h3>Chart types</h3>", sectionStart, StringComparison.Ordinal);
        Assert.That(sectionStart, Is.GreaterThanOrEqualTo(0));
        Assert.That(sectionEnd, Is.GreaterThan(sectionStart));
        var automaticSection = demo[sectionStart..sectionEnd];

        Assert.Multiple(() =>
        {
            Assert.That(automaticSection, Does.Contain("<Colors />"));
            Assert.That(automaticSection, Does.Contain("Dataset ChartType="));
            Assert.That(automaticSection, Does.Contain("Data="));
            Assert.That(automaticSection, Does.Contain("Label="));
            Assert.That(automaticSection, Does.Contain("aria-label"));
            Assert.That(automaticSection, Does.Contain("aria-describedby"));
            Assert.That(automaticSection, Does.Contain("automatic-chart-colors-description"));
            Assert.That(automaticSection, Does.Contain("<table"));
            Assert.That(automaticSection, Does.Contain("@foreach (var month in _months)"));
            Assert.That(demo, Does.Contain("<Colors />"));
        });
    }

    [Test]
    public void AppliesThemePaletteOnlyWhenTheOptInPluginIsEnabledAndNoExplicitColorsExist()
    {
        var root = Path.GetFullPath(Path.Combine(
            TestContext.CurrentContext.TestDirectory, "..", "..", "..", "..", ".."));
        var script = File.ReadAllText(Path.Combine(
            root, "src", "Bluent.UI.Charts.Scripts", "src", "ChartJs.ts"));

        Assert.Multiple(() =>
        {
            Assert.That(script, Does.Contain("const colorsPluginEnabled = sourcePlugins.colors?.enabled === true;"));
            Assert.That(script, Does.Contain("const shouldUseThemeColors = colorsPluginEnabled && !hasExplicitColors;"));
            Assert.That(script, Does.Contain("const hasExplicitColors ="));
            Assert.That(script, Does.Contain("if (source.borderColor === undefined)"));
            Assert.That(script, Does.Contain("if (source.backgroundColor === undefined)"));
            Assert.That(script, Does.Contain("const palette = forcedColors"));
            Assert.That(script, Does.Contain("const translucentPalette = palette.map"));
            Assert.That(script, Does.Not.Contain("Chart.defaults.set"));
        });
    }
}
