using System.Net;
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

public class CardFooterRenderTests
{
    [Test]
    public void DirectParameterSurfaceRemainsExactlyTheChildContentFragment()
    {
        var parameters = typeof(CardFooter)
            .GetProperties(BindingFlags.Instance | BindingFlags.Public | BindingFlags.DeclaredOnly)
            .Where(property => property.GetCustomAttribute<ParameterAttribute>() is not null)
            .ToDictionary(property => property.Name, property => property.PropertyType);

        Assert.That(parameters, Is.EquivalentTo(new Dictionary<string, Type>
        {
            [nameof(CardFooter.ChildContent)] = typeof(RenderFragment)
        }));
        Assert.That(parameters.Keys, Does.Not.Contain("Size"));
        Assert.That(parameters.Keys, Does.Not.Contain("Appearance"));
        Assert.That(parameters.Keys, Does.Not.Contain("Orientation"));
        Assert.That(parameters.Keys, Does.Not.Contain("Disabled"));
        Assert.That(parameters.Keys, Does.Not.Contain("OnClick"));
        Assert.That(parameters.Keys, Does.Not.Contain("Href"));
    }

    [Test]
    public async Task DefaultAndEmptyContentRenderOnlyThePresentationalWrapper()
    {
        var defaultMarkup = await RenderAsync<CardFooter>([]);
        var emptyMarkup = await RenderAsync<CardFooter>(new Dictionary<string, object?>
        {
            [nameof(CardFooter.ChildContent)] = (RenderFragment)(_ => { })
        });

        Assert.Multiple(() =>
        {
            Assert.That(defaultMarkup, Does.Contain("card-footer"));
            Assert.That(emptyMarkup, Does.Contain("card-footer"));
            Assert.That(defaultMarkup, Does.Not.Contain("role="));
            Assert.That(defaultMarkup, Does.Not.Contain("tabindex="));
            Assert.That(defaultMarkup, Does.Not.Contain("aria-checked="));
            Assert.That(emptyMarkup, Does.Not.Contain("role="));
            Assert.That(emptyMarkup, Does.Not.Contain("tabindex="));
            Assert.That(emptyMarkup, Does.Not.Contain("aria-checked="));
            Assert.That(emptyMarkup, Does.Not.Contain("No actions"));
        });
    }

    [Test]
    public async Task CallerFragmentPreservesAllChildrenAndTheirSourceOrder()
    {
        var markup = await RenderAsync<CardFooter>(new Dictionary<string, object?>
        {
            [nameof(CardFooter.ChildContent)] = (RenderFragment)(builder =>
            {
                builder.OpenElement(0, "button");
                builder.AddAttribute(1, "type", "button");
                builder.AddAttribute(2, "data-action", "cancel");
                builder.AddContent(3, "Cancel");
                builder.CloseElement();
                builder.OpenElement(4, "a");
                builder.AddAttribute(5, "href", "#details");
                builder.AddContent(6, "Details");
                builder.CloseElement();
                builder.OpenElement(7, "button");
                builder.AddAttribute(8, "type", "button");
                builder.AddAttribute(9, "data-action", "approve");
                builder.AddContent(10, "Approve");
                builder.CloseElement();
            })
        });

        var cancel = markup.IndexOf("data-action=\"cancel\"", StringComparison.Ordinal);
        var details = markup.IndexOf("href=\"#details\"", StringComparison.Ordinal);
        var approve = markup.IndexOf("data-action=\"approve\"", StringComparison.Ordinal);

        Assert.Multiple(() =>
        {
            Assert.That(cancel, Is.GreaterThanOrEqualTo(0));
            Assert.That(details, Is.GreaterThan(cancel));
            Assert.That(approve, Is.GreaterThan(details));
            Assert.That(markup, Does.Not.Contain("role="));
            Assert.That(markup, Does.Not.Contain("tabindex="));
        });
    }

    [Test]
    public async Task InheritedAttributesAndLogicalDirectionAreForwardedToTheWrapper()
    {
        var markup = await RenderAsync<CardFooter>(new Dictionary<string, object?>
        {
            [nameof(CardFooter.Class)] = "consumer-footer",
            [nameof(CardFooter.Style)] = "gap: 1rem;",
            [nameof(CardFooter.AdditionalAttributes)] = new Dictionary<string, object>
            {
                ["id"] = "approval-actions",
                ["data-testid"] = "card-footer",
                ["aria-label"] = "Approval actions",
                ["dir"] = "rtl",
                ["lang"] = "fa"
            },
            [nameof(CardFooter.ChildContent)] = Fragment("button", "تأیید")
        });

        Assert.Multiple(() =>
        {
            Assert.That(markup, Does.Contain("id=\"approval-actions\""));
            Assert.That(markup, Does.Contain("card-footer consumer-footer"));
            Assert.That(markup, Does.Contain("style=\"gap: 1rem;\""));
            Assert.That(markup, Does.Contain("data-testid=\"card-footer\""));
            Assert.That(markup, Does.Contain("aria-label=\"Approval actions\""));
            Assert.That(markup, Does.Contain("dir=\"rtl\""));
            Assert.That(markup, Does.Contain("lang=\"fa\""));
            Assert.That(WebUtility.HtmlDecode(markup), Does.Contain("تأیید"));
        });
    }

    [Test]
    public async Task StaticCompositeCardOwnsGroupSemanticsAndFooterControlsStayNative()
    {
        var footer = (RenderFragment)(builder =>
        {
            builder.OpenComponent<CardFooter>(0);
            builder.AddAttribute(1, nameof(CardFooter.ChildContent), (RenderFragment)(content =>
            {
                content.OpenElement(0, "button");
                content.AddAttribute(1, "type", "button");
                content.AddContent(2, "Save");
                content.CloseElement();
                content.OpenElement(3, "a");
                content.AddAttribute(4, "href", "#preview");
                content.AddContent(5, "Preview");
                content.CloseElement();
            }));
            builder.CloseComponent();
        });

        var markup = await RenderAsync<Card>(new Dictionary<string, object?>
        {
            [nameof(Card.ChildContent)] = footer
        });

        Assert.Multiple(() =>
        {
            Assert.That(markup, Does.Contain("role=\"group\""));
            Assert.That(markup, Does.Contain("class=\"card-footer"));
            Assert.That(markup, Does.Contain("<button type=\"button\">Save</button>"));
            Assert.That(markup, Does.Contain("<a href=\"#preview\">Preview</a>"));
            Assert.That(markup, Does.Not.Contain("data-bui-card-interaction=\"button\""));
        });
        Assert.That(markup.IndexOf("Save", StringComparison.Ordinal), Is.LessThan(markup.IndexOf("Preview", StringComparison.Ordinal)));
    }

    [Test]
    public async Task InteractiveWholeCardOwnsItsRoleAndFooterDoesNotCreateNestedInteraction()
    {
        var content = (RenderFragment)(builder =>
        {
            builder.OpenComponent<CardFooter>(0);
            builder.AddAttribute(1, nameof(CardFooter.ChildContent), Fragment("span", "Read-only footer note"));
            builder.CloseComponent();
        });

        var markup = await RenderAsync<Card>(new Dictionary<string, object?>
        {
            [nameof(Card.OnClick)] = EventCallback.Factory.Create(this, () => { }),
            [nameof(Card.ChildContent)] = content
        });

        Assert.Multiple(() =>
        {
            Assert.That(markup, Does.Contain("role=\"button\""));
            Assert.That(markup, Does.Contain("tabindex=\"0\""));
            Assert.That(markup, Does.Contain("card-footer"));
            Assert.That(markup, Does.Not.Contain("role=\"group\""));
            Assert.That(markup, Does.Not.Contain("tabindex=\"-1\""));
        });
    }

    [Test]
    public async Task ParentSizeAndAppearanceDoNotBecomeFooterParameters()
    {
        foreach (var (size, appearance) in new[]
        {
            (CardSize.Small, CardAppearance.Filled),
            (CardSize.Medium, CardAppearance.FilledAlternative),
            (CardSize.Large, CardAppearance.Outline),
            (CardSize.Medium, CardAppearance.Subtle)
        })
        {
            var content = (RenderFragment)(builder =>
            {
                builder.OpenComponent<CardFooter>(0);
                builder.AddAttribute(1, nameof(CardFooter.ChildContent), Fragment("span", "Actions"));
                builder.CloseComponent();
            });

            var markup = await RenderAsync<Card>(new Dictionary<string, object?>
            {
                [nameof(Card.Size)] = size,
                [nameof(Card.Appearance)] = appearance,
                [nameof(Card.ChildContent)] = content
            });

            Assert.That(markup, Does.Contain("card-footer"));
        }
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
