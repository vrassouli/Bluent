using System.Net;
using System.Reflection;
using System.Text.RegularExpressions;
using Bluent.UI.Components;
using Bluent.UI.Extensions;
using Microsoft.AspNetCore.Components;
using Microsoft.AspNetCore.Components.Web;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Logging.Abstractions;
using Microsoft.JSInterop;

namespace RegexSampleGeneratorTest;

public class CardContentRenderTests
{
    [Test]
    public void DirectParameterSurfaceIsExactlyTheChildContentFragment()
    {
        var parameters = typeof(CardContent)
            .GetProperties(BindingFlags.Instance | BindingFlags.Public | BindingFlags.DeclaredOnly)
            .Where(property => property.GetCustomAttribute<ParameterAttribute>() is not null)
            .ToDictionary(property => property.Name, property => property.PropertyType);

        Assert.That(parameters, Is.EquivalentTo(new Dictionary<string, Type>
        {
            [nameof(CardContent.ChildContent)] = typeof(RenderFragment)
        }));
        Assert.That(parameters.Keys, Does.Not.Contain("Size"));
        Assert.That(parameters.Keys, Does.Not.Contain("Appearance"));
        Assert.That(parameters.Keys, Does.Not.Contain("OnClick"));
        Assert.That(parameters.Keys, Does.Not.Contain("Selected"));
        Assert.That(parameters.Keys, Does.Not.Contain("Href"));
    }

    [Test]
    public async Task EmptyAndDefaultContentRenderOnlyThePresentationalWrapper()
    {
        var defaultMarkup = await RenderAsync<CardContent>([]);
        var emptyMarkup = await RenderAsync<CardContent>(new Dictionary<string, object?>
        {
            [nameof(CardContent.ChildContent)] = (RenderFragment)(_ => { })
        });

        Assert.Multiple(() =>
        {
            Assert.That(defaultMarkup, Does.Contain("class=\"card-content "));
            Assert.That(emptyMarkup, Does.Contain("class=\"card-content "));
            Assert.That(defaultMarkup, Does.Not.Contain("role="));
            Assert.That(defaultMarkup, Does.Not.Contain("tabindex="));
            Assert.That(defaultMarkup, Does.Not.Contain("aria-checked="));
            Assert.That(emptyMarkup, Does.Not.Contain("role="));
            Assert.That(emptyMarkup, Does.Not.Contain("tabindex="));
            Assert.That(emptyMarkup, Does.Not.Contain("aria-checked="));
            Assert.That(emptyMarkup, Does.Not.Contain("No content"));
        });
    }

    [Test]
    public async Task CallerFragmentPreservesRichContentAndSourceOrder()
    {
        var markup = await RenderAsync<CardContent>(new Dictionary<string, object?>
        {
            [nameof(CardContent.ChildContent)] = (RenderFragment)(builder =>
            {
                builder.OpenElement(0, "h3");
                builder.AddContent(1, "Summary");
                builder.CloseElement();
                builder.OpenElement(2, "p");
                builder.AddContent(3, "Details");
                builder.CloseElement();
                builder.OpenElement(4, "button");
                builder.AddAttribute(5, "type", "button");
                builder.AddContent(6, "Open");
                builder.CloseElement();
            })
        });

        Assert.Multiple(() =>
        {
            Assert.That(markup, Does.Contain("<h3>Summary</h3>"));
            Assert.That(markup, Does.Contain("<p>Details</p>"));
            Assert.That(markup, Does.Contain("<button type=\"button\">Open</button>"));
            Assert.That(markup.IndexOf("<h3>", StringComparison.Ordinal), Is.LessThan(markup.IndexOf("<p>", StringComparison.Ordinal)));
            Assert.That(markup.IndexOf("<p>", StringComparison.Ordinal), Is.LessThan(markup.IndexOf("<button", StringComparison.Ordinal)));
        });
    }

    [Test]
    public async Task InheritedAttributesAndLogicalDirectionAreForwardedToTheSlotRoot()
    {
        var markup = await RenderAsync<CardContent>(new Dictionary<string, object?>
        {
            [nameof(CardContent.Class)] = "consumer-content",
            [nameof(CardContent.Style)] = "color: red",
            [nameof(CardContent.AdditionalAttributes)] = new Dictionary<string, object>
            {
                ["id"] = "summary-body",
                ["data-testid"] = "card-content-body",
                ["aria-describedby"] = "summary-help",
                ["dir"] = "rtl",
                ["lang"] = "fa"
            },
            [nameof(CardContent.ChildContent)] = Fragment("p", "محتوای کارت")
        });

        Assert.Multiple(() =>
        {
            Assert.That(markup, Does.Contain("id=\"summary-body\""));
            Assert.That(markup, Does.Contain("class=\"card-content consumer-content\""));
            Assert.That(markup, Does.Contain("style=\"color: red\""));
            Assert.That(markup, Does.Contain("data-testid=\"card-content-body\""));
            Assert.That(markup, Does.Contain("aria-describedby=\"summary-help\""));
            Assert.That(markup, Does.Contain("dir=\"rtl\""));
            Assert.That(markup, Does.Contain("lang=\"fa\""));
            Assert.That(WebUtility.HtmlDecode(markup), Does.Contain("<p>محتوای کارت</p>"));
        });
    }

    [Test]
    public async Task StaticCompositeCardOwnsGroupSemanticsWhileBodyDescendantsKeepNativeRoles()
    {
        var markup = await RenderAsync<Card>(new Dictionary<string, object?>
        {
            [nameof(Card.ChildContent)] = (RenderFragment)(builder =>
            {
                builder.OpenComponent<CardContent>(0);
                builder.AddAttribute(1, nameof(CardContent.ChildContent), (RenderFragment)(content =>
                {
                    content.OpenElement(0, "button");
                    content.AddAttribute(1, "type", "button");
                    content.AddContent(2, "Open details");
                    content.CloseElement();
                    content.OpenElement(3, "a");
                    content.AddAttribute(4, "href", "/details");
                    content.AddContent(5, "View details");
                    content.CloseElement();
                }));
                builder.CloseComponent();
            })
        });

        Assert.Multiple(() =>
        {
            Assert.That(markup, Does.Contain("role=\"group\""));
            Assert.That(markup, Does.Contain("class=\"card-content "));
            Assert.That(markup, Does.Contain("<button type=\"button\">Open details</button>"));
            Assert.That(markup, Does.Contain("<a href=\"/details\">View details</a>"));
            Assert.That(markup, Does.Not.Contain("tabindex=\""));
            Assert.That(markup, Does.Not.Contain("aria-checked="));
        });
    }

    [Test]
    public async Task InteractiveParentOwnsButtonSemanticsWithoutMakingCardContentInteractive()
    {
        var markup = await RenderAsync<Card>(new Dictionary<string, object?>
        {
            [nameof(Card.OnClick)] = EventCallback.Factory.Create(this, () => Task.CompletedTask),
            [nameof(Card.ChildContent)] = (RenderFragment)(builder =>
            {
                builder.OpenComponent<CardContent>(0);
                builder.AddAttribute(1, nameof(CardContent.ChildContent), Fragment("p", "Open the report"));
                builder.CloseComponent();
            })
        });

        var body = ExtractCardContent(markup);
        Assert.Multiple(() =>
        {
            Assert.That(markup, Does.Contain("role=\"button\""));
            Assert.That(markup, Does.Contain("tabindex=\"0\""));
            Assert.That(body, Does.Contain("class=\"card-content "));
            Assert.That(body, Does.Not.Contain("role="));
            Assert.That(body, Does.Not.Contain("tabindex="));
            Assert.That(body, Does.Not.Contain("aria-checked="));
        });
    }

    [Test]
    public async Task AllExistingParentSizesAndAppearancesAreInheritedWithoutSlotVariants()
    {
        foreach (var size in Enum.GetValues<CardSize>())
        foreach (var appearance in Enum.GetValues<CardAppearance>())
        {
            var markup = await RenderAsync<Card>(new Dictionary<string, object?>
            {
                [nameof(Card.Size)] = size,
                [nameof(Card.Appearance)] = appearance,
                [nameof(Card.ChildContent)] = (RenderFragment)(builder =>
                {
                    builder.OpenComponent<CardContent>(0);
                    builder.AddAttribute(1, nameof(CardContent.ChildContent), Fragment("p", "Inherited parent presentation"));
                    builder.CloseComponent();
                })
            });

            var body = ExtractCardContent(markup);
            var parentClass = Regex.Match(markup, "<div[^>]*\\bclass=\"([^\"]*)\"").Groups[1].Value;
            var expectedSizeClass = size switch
            {
                CardSize.Small => "small",
                CardSize.Large => "large",
                _ => null
            };
            var expectedAppearanceClass = appearance switch
            {
                CardAppearance.FilledAlternative => "filled-alternative",
                CardAppearance.Outline => "outline",
                CardAppearance.Subtle => "subtle",
                _ => null
            };

            Assert.That(parentClass, Does.Contain("bui-card"));
            if (expectedSizeClass is not null)
                Assert.That(parentClass, Does.Contain(expectedSizeClass), $"{size} parent size must remain visible.");
            if (expectedAppearanceClass is not null)
                Assert.That(parentClass, Does.Contain(expectedAppearanceClass), $"{appearance} parent appearance must remain visible.");

            Assert.That(body, Does.Contain("class=\"card-content "));
            Assert.That(body, Does.Not.Contain("small"));
            Assert.That(body, Does.Not.Contain("large"));
            Assert.That(body, Does.Not.Contain("filled-alternative"));
            Assert.That(body, Does.Not.Contain("outline"));
            Assert.That(body, Does.Not.Contain("subtle"));
        }
    }

    [Test]
    public async Task SelectableParentKeepsCheckboxSemanticsOutsideTheContentSlot()
    {
        var markup = await RenderAsync<Card>(new Dictionary<string, object?>
        {
            [nameof(Card.Selected)] = false,
            [nameof(Card.SelectedChanged)] = EventCallback.Factory.Create<bool>(this, _ => Task.CompletedTask),
            [nameof(Card.ChildContent)] = (RenderFragment)(builder =>
            {
                builder.OpenComponent<CardContent>(0);
                builder.AddAttribute(1, nameof(CardContent.ChildContent), Fragment("p", "Selectable body"));
                builder.CloseComponent();
            })
        });

        var body = ExtractCardContent(markup);
        Assert.Multiple(() =>
        {
            Assert.That(markup, Does.Contain("role=\"checkbox\""));
            Assert.That(markup, Does.Contain("aria-checked=\"false\""));
            Assert.That(markup, Does.Contain("tabindex=\"0\""));
            Assert.That(markup, Does.Contain("data-bui-card-interaction=\"checkbox\""));
            Assert.That(body, Does.Contain("class=\"card-content "));
            Assert.That(body, Does.Not.Contain("role="));
            Assert.That(body, Does.Not.Contain("aria-checked="));
            Assert.That(body, Does.Not.Contain("tabindex="));
        });
    }

    [Test]
    public async Task LinkParentOwnsNativeAnchorSemanticsOutsideTheContentSlot()
    {
        var markup = await RenderAsync<Card>(new Dictionary<string, object?>
        {
            [nameof(Card.Href)] = "/card-details",
            [nameof(Card.ChildContent)] = (RenderFragment)(builder =>
            {
                builder.OpenComponent<CardContent>(0);
                builder.AddAttribute(1, nameof(CardContent.ChildContent), Fragment("p", "Linked body"));
                builder.CloseComponent();
            })
        });

        var body = ExtractCardContent(markup);
        Assert.Multiple(() =>
        {
            Assert.That(markup, Does.Contain("<a href=\"/card-details\""));
            Assert.That(markup, Does.Contain("class=\"bui-card"));
            Assert.That(body, Does.Contain("class=\"card-content "));
            Assert.That(body, Does.Not.Contain("role="));
            Assert.That(body, Does.Not.Contain("tabindex="));
            Assert.That(body, Does.Not.Contain("href="));
        });
    }

    [Test]
    public async Task DisabledParentOwnsDisabledActionStateOutsideTheContentSlot()
    {
        var markup = await RenderAsync<Card>(new Dictionary<string, object?>
        {
            [nameof(Card.OnClick)] = EventCallback.Factory.Create(this, () => Task.CompletedTask),
            [nameof(Card.AdditionalAttributes)] = new Dictionary<string, object>
            {
                ["disabled"] = true,
                ["aria-label"] = "Disabled card"
            },
            [nameof(Card.ChildContent)] = (RenderFragment)(builder =>
            {
                builder.OpenComponent<CardContent>(0);
                builder.AddAttribute(1, nameof(CardContent.ChildContent), Fragment("p", "Disabled body"));
                builder.CloseComponent();
            })
        });

        var body = ExtractCardContent(markup);
        Assert.Multiple(() =>
        {
            Assert.That(markup, Does.Contain("role=\"button\""));
            Assert.That(markup, Does.Contain("aria-disabled=\"true\""));
            Assert.That(markup, Does.Contain("tabindex=\"-1\""));
            Assert.That(markup, Does.Contain("class=\"bui-card disabled"));
            Assert.That(body, Does.Contain("class=\"card-content "));
            Assert.That(body, Does.Not.Contain("aria-disabled="));
            Assert.That(body, Does.Not.Contain("tabindex="));
            Assert.That(body, Does.Not.Contain("role="));
        });
    }

    [Test]
    public async Task DisabledLinkKeepsLinkIdentityWithoutNavigationOrSlotSemantics()
    {
        var markup = await RenderAsync<Card>(new Dictionary<string, object?>
        {
            [nameof(Card.Href)] = "/card-details",
            [nameof(Card.AdditionalAttributes)] = new Dictionary<string, object>
            {
                ["disabled"] = true
            },
            [nameof(Card.ChildContent)] = (RenderFragment)(builder =>
            {
                builder.OpenComponent<CardContent>(0);
                builder.AddAttribute(1, nameof(CardContent.ChildContent), Fragment("p", "Disabled linked body"));
                builder.CloseComponent();
            })
        });

        var body = ExtractCardContent(markup);
        Assert.Multiple(() =>
        {
            Assert.That(markup, Does.Contain("role=\"link\""));
            Assert.That(markup, Does.Contain("aria-disabled=\"true\""));
            Assert.That(markup, Does.Contain("tabindex=\"-1\""));
            Assert.That(markup, Does.Not.Contain("href=\"/card-details\""));
            Assert.That(body, Does.Contain("class=\"card-content "));
            Assert.That(body, Does.Not.Contain("role="));
            Assert.That(body, Does.Not.Contain("aria-disabled="));
            Assert.That(body, Does.Not.Contain("tabindex="));
        });
    }
    private static string ExtractCardContent(string markup)
    {
        var match = Regex.Match(markup, "<div[^>]*class=\"card-content[^\"]*\"[^>]*>.*?</div>", RegexOptions.Singleline);
        return match.Success ? match.Value : string.Empty;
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
