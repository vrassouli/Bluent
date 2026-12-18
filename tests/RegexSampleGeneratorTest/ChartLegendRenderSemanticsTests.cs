using System.Reflection;
using System.Text.Json;
using Bluent.UI.Charts.ChartJs;
using Bluent.UI.Charts.Components;
using Microsoft.AspNetCore.Components;

namespace RegexSampleGeneratorTest;

public sealed class ChartLegendRenderSemanticsTests
{
    [TestCase(Position.Top, "top")]
    [TestCase(Position.Right, "right")]
    [TestCase(Position.Bottom, "bottom")]
    [TestCase(Position.Left, "left")]
    public void RegistersTheSelectedChartJsPosition(Position position, string expectedPosition)
    {
        var chart = new TestChart();
        var legend = CreateLegend(chart, position, display: true);
        legend.ApplyParameters();
        Assert.That(chart.RegisteredPlugins, Has.Count.EqualTo(1));
        var plugin = chart.RegisteredPlugins.Single();
        Assert.That(plugin.GetType().Name, Is.EqualTo("ChartLegendPlugin"));
        using var payload = JsonDocument.Parse(JsonSerializer.Serialize(plugin));
        Assert.Multiple(() =>
        {
            Assert.That(payload.RootElement.GetProperty("Position").GetString(), Is.EqualTo(expectedPosition));
            Assert.That(payload.RootElement.GetProperty("Display").GetBoolean(), Is.True);
            Assert.That(payload.RootElement.TryGetProperty("Key", out _), Is.False);
        });
    }

    [Test]
    public void OmitsPositionWhenLegendIsHidden()
    {
        var chart = new TestChart();
        var legend = CreateLegend(chart, Position.Left, display: false);
        legend.ApplyParameters();
        using var payload = JsonDocument.Parse(JsonSerializer.Serialize(chart.RegisteredPlugins.Single()));
        Assert.Multiple(() =>
        {
            Assert.That(payload.RootElement.GetProperty("Display").GetBoolean(), Is.False);
            Assert.That(payload.RootElement.TryGetProperty("Position", out _), Is.False);
        });
    }

    [Test]
    public void ReplacesThePreviouslyRegisteredPluginWhenParametersChange()
    {
        var chart = new TestChart();
        var legend = CreateLegend(chart, Position.Bottom);
        legend.ApplyParameters();
        var initialPlugin = chart.RegisteredPlugins.Single();
        SetParameter(legend, nameof(Legend.Position), Position.Right);
        legend.ApplyParameters();
        var updatedPlugin = chart.RegisteredPlugins.Single();
        Assert.Multiple(() =>
        {
            Assert.That(chart.RegisteredPlugins, Has.Count.EqualTo(1));
            Assert.That(updatedPlugin, Is.Not.SameAs(initialPlugin));
        });
        using var payload = JsonDocument.Parse(JsonSerializer.Serialize(updatedPlugin));
        Assert.That(payload.RootElement.GetProperty("Position").GetString(), Is.EqualTo("right"));
    }

    [Test]
    public void DisposeUnregistersTheCurrentPluginAndIsIdempotent()
    {
        var chart = new TestChart();
        var legend = CreateLegend(chart);
        legend.ApplyParameters();
        legend.Dispose();
        legend.Dispose();
        Assert.That(chart.RegisteredPlugins, Is.Empty);
    }

    [Test]
    public void RequiresACascadingChartParent()
    {
        var legend = new TestLegend();
        var exception = Assert.Throws<InvalidOperationException>(legend.ApplyParameters);
        Assert.That(exception!.Message, Does.Contain("Legend").And.Contain("Chart"));
    }

    [Test]
    public void PreservesExactlyTheTwoDirectPublicParameters()
    {
        var parameters = typeof(Legend)
            .GetProperties(BindingFlags.Public | BindingFlags.Instance | BindingFlags.DeclaredOnly)
            .Where(property => property.GetCustomAttributes<ParameterAttribute>(inherit: true).Any())
            .Select(property => property.Name)
            .OrderBy(name => name, StringComparer.Ordinal)
            .ToArray();
        Assert.That(parameters, Is.EqualTo(new[] { nameof(Legend.Display), nameof(Legend.Position) }));
    }

    [Test]
    public void KeepsTheExistingParameterDefaults()
    {
        var legend = new TestLegend();
        Assert.Multiple(() =>
        {
            Assert.That(legend.Position, Is.EqualTo(Position.Bottom));
            Assert.That(legend.Display, Is.True);
        });
    }

    [Test]
    public void ChartsShowcaseExposesLegendVisibilityAndAllFourPositions()
    {
        var root = Path.GetFullPath(Path.Combine(TestContext.CurrentContext.TestDirectory, "..", "..", "..", "..", ".."));
        var demo = File.ReadAllText(Path.Combine(root, "src", "Bluent.UI.Demo.Pages", "Pages", "Components", "Charts.razor"));
        Assert.Multiple(() =>
        {
            Assert.That(demo, Does.Contain("<Legend Position=\"@_legendPosition\" Display=\"@_showLegend\" />"));
            Assert.That(demo, Does.Contain("ToggleLegend"));
            Assert.That(demo, Does.Contain("CycleLegendPosition"));
            Assert.That(demo, Does.Contain("Position.Bottom => Position.Top"));
            Assert.That(demo, Does.Contain("Position.Top => Position.Left"));
            Assert.That(demo, Does.Contain("Position.Left => Position.Right"));
            Assert.That(demo, Does.Contain("_ => Position.Bottom"));
        });
    }

    private static TestLegend CreateLegend(TestChart? chart = null, Position position = Position.Bottom, bool display = true)
    {
        var legend = new TestLegend();
        SetParameter(legend, nameof(Legend.Chart), chart);
        SetParameter(legend, nameof(Legend.Position), position);
        SetParameter(legend, nameof(Legend.Display), display);
        return legend;
    }

    private static void SetParameter(Legend legend, string name, object? value)
        => typeof(Legend).GetProperty(name, BindingFlags.Public | BindingFlags.Instance)!.SetValue(legend, value);

    private sealed class TestChart : ChartJs
    {
        public IReadOnlyList<ChartPlugin> RegisteredPlugins => PluginsList;
    }

    private sealed class TestLegend : Legend
    {
        public void ApplyParameters() => base.OnParametersSet();
    }
}