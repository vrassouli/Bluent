using System.Reflection;
using Bluent.UI.Components;
using Bluent.UI.Extensions;
using Microsoft.AspNetCore.Components;
using Microsoft.AspNetCore.Components.Rendering;
using Microsoft.AspNetCore.Components.Web;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Logging.Abstractions;
using Microsoft.JSInterop;

namespace RegexSampleGeneratorTest;

public class CardHeaderRenderTests
{
    [Test]
    public async Task DefaultHeaderRendersOptionalSlotsWithoutInventingInteractionSemantics()
    {
        var markup = await RenderAsync<CardHeader>(new Dictionary<string, object?>
        {
            [nameof(CardHeader.Header)] = Fragment("strong", "Quarterly report"),
            [nameof(CardHeader.Description)] = Fragment("span", "Updated today")
        });

        Assert.Multiple(() =>
        {
            Assert.That(markup, Does.Contain("card-header"));
            Assert.That(markup, Does.Contain("Quarterly report"));
            Assert.That(markup, Does.Contain("Updated today"));
            Assert.That(markup, Does.Not.Contain("contextual-action"));
            Assert.That(markup, Does.Not.Contain("role="));
            Assert.That(markup, Does.Not.Contain("tabindex="));
            Assert.That(markup, Does.Not.Contain("class=\"image\""));
            Assert.That(markup, Does.Not.Contain("class=\"action\""));
        });
    }

    [Test]
    public async Task AllSlotsRenderInLogicalAnatomyOrder()
    {
        var markup = await RenderAsync<CardHeader>(new Dictionary<string, object?>
        {
            [nameof(CardHeader.Image)] = Fragment("span", "Avatar"),
            [nameof(CardHeader.Header)] = Fragment("strong", "Elvia Atkins"),
            [nameof(CardHeader.Description)] = Fragment("span", "Mentioned you"),
            [nameof(CardHeader.Action)] = Fragment("button", "More actions")
        });

        var imageIndex = markup.IndexOf("class=\"image\"", StringComparison.Ordinal);
        var headerIndex = markup.IndexOf("class=\"header\"", StringComparison.Ordinal);
        var descriptionIndex = markup.IndexOf("class=\"description\"", StringComparison.Ordinal);
        var actionIndex = markup.IndexOf("class=\"action\"", StringComparison.Ordinal);

        Assert.Multiple(() =>
        {
            Assert.That(imageIndex, Is.GreaterThanOrEqualTo(0));
            Assert.That(headerIndex, Is.GreaterThan(imageIndex));
            Assert.That(descriptionIndex, Is.GreaterThan(headerIndex));
            Assert.That(actionIndex, Is.GreaterThan(descriptionIndex));
            Assert.That(markup, Does.Contain("Avatar"));
            Assert.That(markup, Does.Contain("Elvia Atkins"));
            Assert.That(markup, Does.Contain("Mentioned you"));
            Assert.That(markup, Does.Contain("More actions"));
        });
    }

    [Test]
    public async Task ContextualActionOnlyAddsTheExistingContextualClass()
    {
        var contextual = await RenderAsync<CardHeader>(new Dictionary<string, object?>
        {
            [nameof(CardHeader.Header)] = Fragment("span", "Contextual"),
            [nameof(CardHeader.Action)] = Fragment("button", "More"),
            [nameof(CardHeader.ContextualAction)] = true
        });

        Assert.Multiple(() =>
        {
            Assert.That(contextual, Does.Contain("contextual-action"));
            Assert.That(contextual, Does.Contain("class=\"action\""));
            Assert.That(contextual, Does.Not.Contain("role="));
            Assert.That(contextual, Does.Not.Contain("tabindex="));
        });
    }

    [Test]
    public async Task AdditionalAttributesAndInheritedBaseMembersRemainAvailable()
    {
        var markup = await RenderAsync<CardHeader>(new Dictionary<string, object?>
        {
            ["id"] = "report-header",
            [nameof(CardHeader.Class)] = "consumer-header",
            [nameof(CardHeader.Style)] = "color: rebeccapurple;",
            ["data-testid"] = "report-card-header",
            ["aria-label"] = "Quarterly report details",
            [nameof(CardHeader.Header)] = Fragment("span", "Quarterly report")
        });

        Assert.Multiple(() =>
        {
            Assert.That(markup, Does.Contain("id=\"report-header\""));
            Assert.That(markup, Does.Contain("consumer-header"));
            Assert.That(markup, Does.Contain("style=\"color: rebeccapurple;\""));
            Assert.That(markup, Does.Contain("data-testid=\"report-card-header\""));
            Assert.That(markup, Does.Contain("aria-label=\"Quarterly report details\""));
        });
    }
    [Test]
    public void DirectParameterSurfaceRemainsExactlyTheFiveSourceBackedMembers()
    {
        var parameters = typeof(CardHeader)
            .GetProperties(BindingFlags.Instance | BindingFlags.Public | BindingFlags.DeclaredOnly)
            .Where(property => property.GetCustomAttribute<ParameterAttribute>() is not null)
            .ToDictionary(property => property.Name, property => property.PropertyType);

        Assert.That(parameters, Is.EquivalentTo(new Dictionary<string, Type>
        {
            [nameof(CardHeader.Image)] = typeof(RenderFragment),
            [nameof(CardHeader.Header)] = typeof(RenderFragment),
            [nameof(CardHeader.Description)] = typeof(RenderFragment),
            [nameof(CardHeader.Action)] = typeof(RenderFragment),
            [nameof(CardHeader.ContextualAction)] = typeof(bool)
        }));

        Assert.That(parameters.Keys, Does.Not.Contain("Size"));
        Assert.That(parameters.Keys, Does.Not.Contain("Appearance"));
        Assert.That(parameters.Keys, Does.Not.Contain("OnClick"));
    }

    [Test]
    public async Task HeaderActionComposesInsideTheStaticCardGroupWithoutNestingAnInteractiveRoot()
    {
        var childContent = (RenderFragment)(builder =>
        {
            builder.OpenComponent<CardHeader>(0);
            builder.AddAttribute(1, nameof(CardHeader.Header), Fragment("strong", "Quarterly report"));
            builder.AddAttribute(2, nameof(CardHeader.Action), Fragment("button", "More actions"));
            builder.CloseComponent();
        });

        var markup = await RenderAsync<Card>(new Dictionary<string, object?>
        {
            [nameof(Card.ChildContent)] = childContent
        });

        Assert.Multiple(() =>
        {
            Assert.That(markup, Does.Contain("role=\"group\""));
            Assert.That(markup, Does.Contain("<button>More actions</button>"));
            Assert.That(markup, Does.Not.Contain("role=\"button\""));
            Assert.That(markup, Does.Not.Contain("data-bui-card-interaction=\"button\""));
        });
    }

    private static RenderFragment Fragment(string tag, string content) => builder =>
    {
        builder.OpenElement(0, tag);
        builder.AddContent(1, content);
        builder.CloseElement();
    };

    private static async Task<string> RenderAsync<TComponent>(Dictionary<string, object?> parameters)
        where TComponent : IComponent
    {
        var services = new ServiceCollection();
        services.AddSingleton<ILoggerFactory>(NullLoggerFactory.Instance);
        services.AddSingleton<IJSRuntime, NoOpJsRuntime>();
        services.AddBluentUI();

        await using var provider = services.BuildServiceProvider();
        await using var renderer = new HtmlRenderer(provider, provider.GetRequiredService<ILoggerFactory>());
        var markup = string.Empty;
        await renderer.Dispatcher.InvokeAsync(async () =>
        {
            var component = await renderer.RenderComponentAsync<TComponent>(ParameterView.FromDictionary(parameters));
            await component.QuiescenceTask;
            markup = component.ToHtmlString();
        });

        return markup;
    }

    private sealed class NoOpJsRuntime : IJSRuntime
    {
        public ValueTask<TValue> InvokeAsync<TValue>(string identifier, object?[]? args)
            => ValueTask.FromResult(default(TValue)!);

        public ValueTask<TValue> InvokeAsync<TValue>(
            string identifier,
            CancellationToken cancellationToken,
            object?[]? args)
            => ValueTask.FromResult(default(TValue)!);
    }
}
