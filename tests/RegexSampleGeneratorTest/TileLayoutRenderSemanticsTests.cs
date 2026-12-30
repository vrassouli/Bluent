using System.Reflection;
using Bluent.UI.Components;
using Bluent.UI.Extensions;
using Microsoft.AspNetCore.Components;
using Microsoft.AspNetCore.Components.Web;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Logging.Abstractions;
using NUnit.Framework;

namespace RegexSampleGeneratorTest;

public sealed class TileLayoutRenderSemanticsTests
{
    [Test]
    public async Task RendersTheExistingGridContractAndDefaultCssLengths()
    {
        var markup = await RenderAsync(new Dictionary<string, object?>
        {
            [nameof(TileLayout.ChildContent)] = Content("First tile", "Second tile")
        });

        Assert.Multiple(() =>
        {
            Assert.That(markup, Does.Contain("bui-tile-layout"));
            Assert.That(markup, Does.Contain("--tile-cell-width:300px"));
            Assert.That(markup, Does.Contain("--tile-cell-gap:1rem"));
            Assert.That(markup, Does.Contain("First tile"));
            Assert.That(markup, Does.Contain("Second tile"));
            Assert.That(markup.IndexOf("First tile", StringComparison.Ordinal), Is.LessThan(markup.IndexOf("Second tile", StringComparison.Ordinal)));
        });
    }

    [Test]
    public async Task UsesCallerCssLengthsAndPreservesInheritedAttributesAndStyles()
    {
        var markup = await RenderAsync(new Dictionary<string, object?>
        {
            [nameof(TileLayout.CellMinWidth)] = "18rem",
            [nameof(TileLayout.CellGap)] = "var(--spacingHorizontalM)",
            [nameof(TileLayout.Class)] = "consumer-layout gap-3",
            [nameof(TileLayout.Style)] = "max-width: 42rem; margin-inline: auto",
            [nameof(TileLayout.AdditionalAttributes)] = new Dictionary<string, object?>
            {
                ["id"] = "tile-layout-test",
                ["dir"] = "rtl",
                ["data-testid"] = "tile-layout-root",
                ["aria-label"] = "Reports"
            },
            [nameof(TileLayout.ChildContent)] = Content("Report")
        });

        Assert.Multiple(() =>
        {
            Assert.That(markup, Does.Contain("--tile-cell-width:18rem"));
            Assert.That(markup, Does.Contain("--tile-cell-gap:var(--spacingHorizontalM)"));
            Assert.That(markup, Does.Contain("consumer-layout gap-3"));
            Assert.That(markup, Does.Contain("max-width: 42rem"));
            Assert.That(markup, Does.Contain("margin-inline: auto"));
            Assert.That(markup, Does.Contain("id=\"tile-layout-test\""));
            Assert.That(markup, Does.Contain("dir=\"rtl\""));
            Assert.That(markup, Does.Contain("data-testid=\"tile-layout-root\""));
            Assert.That(markup, Does.Contain("aria-label=\"Reports\""));
        });
    }

    [Test]
    public async Task DoesNotInventGridSemanticsOrOverrideNativeChildKeyboardBehavior()
    {
        var markup = await RenderAsync(new Dictionary<string, object?>
        {
            [nameof(TileLayout.ChildContent)] = (RenderFragment)(builder =>
            {
                builder.OpenElement(0, "button");
                builder.AddAttribute(1, "type", "button");
                builder.AddContent(2, "Open report");
                builder.CloseElement();
                builder.OpenElement(3, "a");
                builder.AddAttribute(4, "href", "/reports");
                builder.AddContent(5, "All reports");
                builder.CloseElement();
            })
        });

        Assert.Multiple(() =>
        {
            Assert.That(markup, Does.Contain("<button type=\"button\">Open report</button>"));
            Assert.That(markup, Does.Contain("<a href=\"/reports\">All reports</a>"));
            Assert.That(markup, Does.Not.Contain("role=\"grid\""));
            Assert.That(markup, Does.Not.Contain("role=\"list\""));
            Assert.That(markup, Does.Not.Contain("role=\"listbox\""));
            Assert.That(markup, Does.Not.Contain("tabindex="));
            Assert.That(markup, Does.Not.Contain("aria-activedescendant"));
        });
    }

    [Test]
    public void DirectPublicParametersRemainSourceCompatible()
    {
        var directParameters = typeof(TileLayout)
            .GetProperties(BindingFlags.Public | BindingFlags.Instance | BindingFlags.DeclaredOnly)
            .Where(property => property.GetCustomAttribute<ParameterAttribute>() is not null)
            .Select(property => property.Name)
            .OrderBy(name => name, StringComparer.Ordinal)
            .ToArray();

        Assert.That(directParameters, Is.EqualTo(new[]
        {
            nameof(TileLayout.CellGap),
            nameof(TileLayout.CellMinWidth),
            nameof(TileLayout.ChildContent)
        }));
    }

    [Test]
    public void StylesheetUsesResponsiveMinimumTrackAndLogicalShrinkConstraints()
    {
        var stylesheetPath = Path.Combine(
            TestContext.CurrentContext.TestDirectory,
            "..", "..", "..", "..", "..",
            "src", "Bluent.UI", "Styles", "Components", "_tile-layout.scss");
        var stylesheet = File.ReadAllText(Path.GetFullPath(stylesheetPath));
        var demoStylesheetPath = Path.GetFullPath(Path.Combine(
            TestContext.CurrentContext.TestDirectory,
            "..", "..", "..", "..", "..",
            "src", "Bluent.UI.Demo.Pages", "Pages", "Components", "TileLayouts.razor.css"));
        var demoStylesheet = File.ReadAllText(demoStylesheetPath);

        Assert.Multiple(() =>
        {
            Assert.That(stylesheet, Does.Contain("minmax(min(100%, var(--tile-cell-width)), 1fr)"));
            Assert.That(stylesheet, Does.Contain("min-inline-size: 0"));
            Assert.That(stylesheet, Does.Contain("max-inline-size: 100%"));
            Assert.That(stylesheet, Does.Contain("box-sizing: border-box"));
            Assert.That(stylesheet, Does.Not.Contain("overflow: hidden"));
            Assert.That(stylesheet, Does.Not.Contain("overflow-x: auto"));
            Assert.That(demoStylesheet, Does.Contain("outline: 2px solid var(--colorBrandBackground)"));
            Assert.That(demoStylesheet, Does.Contain("outline-color: Highlight"));
            Assert.That(demoStylesheet, Does.Not.Contain("--colorStrokeFocus2"));
        });
    }

    private static RenderFragment Content(params string[] labels) => builder =>
    {
        var sequence = 0;
        foreach (var label in labels)
        {
            builder.OpenElement(sequence++, "article");
            builder.AddContent(sequence++, label);
            builder.CloseElement();
        }
    };

    private static async Task<string> RenderAsync(Dictionary<string, object?> parameters)
    {
        await using var services = CreateServices();
        await using var renderer = new HtmlRenderer(services, services.GetRequiredService<ILoggerFactory>());
        var markup = string.Empty;

        await renderer.Dispatcher.InvokeAsync(async () =>
        {
            var component = await renderer.RenderComponentAsync<TileLayout>(ParameterView.FromDictionary(parameters));
            await component.QuiescenceTask;
            markup = component.ToHtmlString();
        });

        return markup;
    }

    private static ServiceProvider CreateServices()
    {
        var services = new ServiceCollection();
        services.AddSingleton<ILoggerFactory>(NullLoggerFactory.Instance);
        services.AddBluentUI();
        return services.BuildServiceProvider();
    }
}
