using System.Collections.Generic;
using System.Threading.Tasks;
using Bluent.UI.Components;
using Bluent.UI.Extensions;
using Microsoft.AspNetCore.Components;
using Microsoft.AspNetCore.Components.Web;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Logging.Abstractions;
using NUnit.Framework;

namespace RegexSampleGeneratorTest;

public sealed class ButtonGroupRenderSemanticsTests
{
    [Test]
    public async Task RendersNamedGroupAndPassesThroughNativeAttributes()
    {
        var markup = await RenderAsync(new Dictionary<string, object?>
        {
            [nameof(ButtonGroup.AdditionalAttributes)] = new Dictionary<string, object?>
            {
                ["id"] = "formatting-actions",
                ["aria-label"] = "Formatting actions",
                ["data-testid"] = "formatting-actions"
            },
            [nameof(ButtonGroup.ChildContent)] = Buttons("Bold", "Italic")
        });

        Assert.That(markup, Does.Contain("role=\"group\""));
        Assert.That(markup, Does.Contain("id=\"formatting-actions\""));
        Assert.That(markup, Does.Contain("aria-label=\"Formatting actions\""));
        Assert.That(markup, Does.Contain("data-testid=\"formatting-actions\""));
    }

    [Test]
    public async Task PreservesInheritedClassAndStyleOnTheGroupRoot()
    {
        var markup = await RenderAsync(new Dictionary<string, object?>
        {
            [nameof(ButtonGroup.Class)] = "consumer-group",
            [nameof(ButtonGroup.Style)] = "margin-inline-start: 8px",
            [nameof(ButtonGroup.ChildContent)] = Buttons("Cut", "Copy")
        });

        Assert.That(markup, Does.Contain("class=\"bui-button-group consumer-group\""));
        Assert.That(markup, Does.Contain("style=\"margin-inline-start: 8px\""));
    }

    [Test]
    public async Task KeepsChildOrderAndDoesNotCreateCompositeKeyboardState()
    {
        var markup = await RenderAsync(new Dictionary<string, object?>
        {
            [nameof(ButtonGroup.ChildContent)] = Buttons("Cut", "Copy", "Paste")
        });

        var cut = markup.IndexOf("Cut", StringComparison.Ordinal);
        var copy = markup.IndexOf("Copy", StringComparison.Ordinal);
        var paste = markup.IndexOf("Paste", StringComparison.Ordinal);

        Assert.That(cut, Is.GreaterThanOrEqualTo(0));
        Assert.That(copy, Is.GreaterThan(cut));
        Assert.That(paste, Is.GreaterThan(copy));
        Assert.That(markup, Does.Not.Contain("tabindex="));
        Assert.That(markup, Does.Not.Contain("aria-pressed="));
        Assert.That(markup, Does.Contain("role=\"group\""));
    }

    private static RenderFragment Buttons(params string[] labels) => builder =>
    {
        var sequence = 0;
        foreach (var label in labels)
        {
            builder.OpenElement(sequence++, "button");
            builder.AddAttribute(sequence++, "type", "button");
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
            var component = await renderer.RenderComponentAsync<ButtonGroup>(ParameterView.FromDictionary(parameters));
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