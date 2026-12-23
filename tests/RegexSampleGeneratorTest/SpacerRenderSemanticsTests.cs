using Bluent.UI.Components;
using Bluent.UI.Extensions;
using Microsoft.AspNetCore.Components;
using Microsoft.AspNetCore.Components.Web;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Logging.Abstractions;
using NUnit.Framework;

namespace RegexSampleGeneratorTest;

public sealed class SpacerRenderSemanticsTests
{
    [Test]
    public async Task RendersAnEmptyFlexFillDivWithoutInteractiveSemantics()
    {
        var markup = await RenderAsync(new Dictionary<string, object?>());

        var openTagEnd = markup.IndexOf('>');
        var closeTagStart = markup.IndexOf("</div>", StringComparison.Ordinal);

        Assert.Multiple(() =>
        {
            Assert.That(markup, Does.Contain("<div"));
            Assert.That(markup, Does.Contain("flex-fill"));
            Assert.That(openTagEnd, Is.GreaterThanOrEqualTo(0));
            Assert.That(closeTagStart, Is.GreaterThan(openTagEnd));
            Assert.That(markup[(openTagEnd + 1)..closeTagStart], Is.Empty,
                "Spacer must not render child content or generated text.");
            Assert.That(markup, Does.Not.Contain("role="));
            Assert.That(markup, Does.Not.Contain("aria-"));
            Assert.That(markup, Does.Not.Contain("tabindex="));
            Assert.That(markup, Does.Not.Contain("<span"));
        });
    }

    [Test]
    public async Task ForwardsInheritedClassStyleIdAndUnmatchedAttributes()
    {
        var markup = await RenderAsync(new Dictionary<string, object?>
        {
            [nameof(Spacer.Class)] = "consumer-spacer",
            [nameof(Spacer.Style)] = "margin-inline-start: 4px",
            [nameof(Spacer.AdditionalAttributes)] = new Dictionary<string, object?>
            {
                ["id"] = "toolbar-spacer",
                ["dir"] = "rtl",
                ["data-testid"] = "spacer-root"
            }
        });

        Assert.Multiple(() =>
        {
            Assert.That(markup, Does.Contain("id=\"toolbar-spacer\""));
            Assert.That(markup, Does.Contain("class=\"flex-fill consumer-spacer\""));
            Assert.That(markup, Does.Contain("style=\"margin-inline-start: 4px\""));
            Assert.That(markup, Does.Contain("dir=\"rtl\""));
            Assert.That(markup, Does.Contain("data-testid=\"spacer-root\""));
        });
    }

    private static async Task<string> RenderAsync(Dictionary<string, object?> parameters)
    {
        await using var services = CreateServices();
        await using var renderer = new HtmlRenderer(services, services.GetRequiredService<ILoggerFactory>());
        var markup = string.Empty;

        await renderer.Dispatcher.InvokeAsync(async () =>
        {
            var component = await renderer.RenderComponentAsync<Spacer>(ParameterView.FromDictionary(parameters));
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
