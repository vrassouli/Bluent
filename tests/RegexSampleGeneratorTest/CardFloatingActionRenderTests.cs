using System.Reflection;
using System.Net;
using System.Text.RegularExpressions;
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

public class CardFloatingActionRenderTests
{
    [Test]
    public void DirectParameterSurfaceRemainsExactlyChildContent()
    {
        var parameters = typeof(CardFloatingAction)
            .GetProperties(BindingFlags.Instance | BindingFlags.Public | BindingFlags.DeclaredOnly)
            .Where(property => property.GetCustomAttribute<ParameterAttribute>() is not null)
            .ToDictionary(property => property.Name, property => property.PropertyType);

        Assert.That(parameters, Is.EquivalentTo(new Dictionary<string, Type>
        {
            [nameof(CardFloatingAction.ChildContent)] = typeof(RenderFragment)
        }));
        Assert.That(parameters.Keys, Does.Not.Contain("Size"));
        Assert.That(parameters.Keys, Does.Not.Contain("Appearance"));
        Assert.That(parameters.Keys, Does.Not.Contain("Orientation"));
        Assert.That(parameters.Keys, Does.Not.Contain("OnClick"));
        Assert.That(parameters.Keys, Does.Not.Contain("Href"));
        Assert.That(parameters.Keys, Does.Not.Contain("Selected"));
    }

    [Test]
    public async Task MissingOrEmptyContentRendersOnlyThePresentationalWrapper()
    {
        var omitted = await RenderAsync<CardFloatingAction>(new());
        var empty = await RenderAsync<CardFloatingAction>(new Dictionary<string, object?>
        {
            [nameof(CardFloatingAction.ChildContent)] = (RenderFragment)(_ => { })
        });

        Assert.Multiple(() =>
        {
            Assert.That(omitted, Does.Contain("class=\"card-floating-action"));
            Assert.That(empty, Does.Contain("class=\"card-floating-action"));
            Assert.That(omitted, Does.Not.Contain("role="));
            Assert.That(omitted, Does.Not.Contain("tabindex="));
            Assert.That(omitted, Does.Not.Contain("aria-pressed="));
            Assert.That(omitted, Does.Not.Contain("aria-disabled="));
            Assert.That(empty, Does.Not.Contain("role="));
            Assert.That(empty, Does.Not.Contain("tabindex="));
            Assert.That(empty, Does.Not.Contain("No actions"));
        });
    }

    [Test]
    public async Task ChildContentPreservesNativeControlsAndSourceOrder()
    {
        var markup = await RenderAsync<CardFloatingAction>(new Dictionary<string, object?>
        {
            [nameof(CardFloatingAction.ChildContent)] = (RenderFragment)(builder =>
            {
                builder.OpenElement(0, "button");
                builder.AddAttribute(1, "type", "button");
                builder.AddAttribute(2, "aria-label", "Pin card");
                builder.AddContent(3, "Pin");
                builder.CloseElement();

                builder.OpenElement(4, "a");
                builder.AddAttribute(5, "href", "/details");
                builder.AddContent(6, "Details");
                builder.CloseElement();
            })
        });

        Assert.Multiple(() =>
        {
            Assert.That(markup, Does.Contain("<button type=\"button\" aria-label=\"Pin card\">Pin</button>"));
            Assert.That(markup, Does.Contain("<a href=\"/details\">Details</a>"));
            Assert.That(markup.IndexOf("<button", StringComparison.Ordinal),
                Is.LessThan(markup.IndexOf("<a ", StringComparison.Ordinal)));
            Assert.That(markup, Does.Not.Contain("tabindex="));
            Assert.That(markup, Does.Not.Contain("role="));
        });
    }

    [Test]
    public async Task InheritedAttributesAndLogicalDirectionStayOnTheWrapper()
    {
        var markup = await RenderAsync<CardFloatingAction>(new Dictionary<string, object?>
        {
            [nameof(CardFloatingAction.Class)] = "consumer-floating-action",
            [nameof(CardFloatingAction.Style)] = "inset-inline-end: 8px;",
            [nameof(CardFloatingAction.AdditionalAttributes)] = new Dictionary<string, object>
            {
                ["id"] = "card-actions",
                ["data-testid"] = "floating-actions",
                ["aria-label"] = "Card actions",
                ["dir"] = "rtl",
                ["lang"] = "fa"
            },
            [nameof(CardFloatingAction.ChildContent)] = Fragment("button", "سنجاق")
        });

        Assert.Multiple(() =>
        {
            Assert.That(markup, Does.Contain("id=\"card-actions\""));
            Assert.That(markup, Does.Contain("class=\"card-floating-action consumer-floating-action\""));
            Assert.That(markup, Does.Contain("style=\"inset-inline-end: 8px;\""));
            Assert.That(markup, Does.Contain("data-testid=\"floating-actions\""));
            Assert.That(markup, Does.Contain("aria-label=\"Card actions\""));
            Assert.That(markup, Does.Contain("dir=\"rtl\""));
            Assert.That(markup, Does.Contain("lang=\"fa\""));
            Assert.That(WebUtility.HtmlDecode(markup), Does.Contain("سنجاق"));
        });
    }

    [Test]
    public async Task StaticCompositeCardOwnsGroupSemanticsAndChildOwnsActionSemantics()
    {
        var content = (RenderFragment)(builder =>
        {
            builder.OpenComponent<CardFloatingAction>(0);
            builder.AddAttribute(1, nameof(CardFloatingAction.ChildContent), (RenderFragment)(child =>
            {
                child.OpenElement(0, "button");
                child.AddAttribute(1, "type", "button");
                child.AddAttribute(2, "aria-label", "Pin card");
                child.AddContent(3, "Pin");
                child.CloseElement();
            }));
            builder.CloseComponent();
        });

        var markup = await RenderAsync<Card>(new Dictionary<string, object?>
        {
            [nameof(Card.ChildContent)] = content
        });

        var wrapper = ExtractFloatingAction(markup);
        Assert.Multiple(() =>
        {
            Assert.That(markup, Does.Contain("role=\"group\""));
            Assert.That(wrapper, Does.Contain("class=\"card-floating-action"));
            Assert.That(wrapper, Does.Contain("<button type=\"button\" aria-label=\"Pin card\">Pin</button>"));
            Assert.That(wrapper, Does.Not.Contain("role="));
            Assert.That(wrapper, Does.Not.Contain("tabindex="));
            Assert.That(markup, Does.Not.Contain("data-bui-card-interaction="));
        });
    }

    [Test]
    public async Task ParentSizeAppearanceAndOrientationRemainTheOnlyVariantAxes()
    {
        foreach (var size in Enum.GetValues<CardSize>())
        foreach (var appearance in Enum.GetValues<CardAppearance>())
        foreach (var orientation in Enum.GetValues<CardOrientation>())
        {
            var content = (RenderFragment)(builder =>
            {
                builder.OpenComponent<CardFloatingAction>(0);
                builder.AddAttribute(1, nameof(CardFloatingAction.ChildContent), Fragment("button", "Pin"));
                builder.CloseComponent();
            });

            var markup = await RenderAsync<Card>(new Dictionary<string, object?>
            {
                [nameof(Card.Size)] = size,
                [nameof(Card.Appearance)] = appearance,
                [nameof(Card.Orientation)] = orientation,
                [nameof(Card.ChildContent)] = content
            });

            var parentClass = Regex.Match(markup, "class=\"([^\"]*bui-card[^\"]*)\"").Groups[1].Value;
            var wrapper = ExtractFloatingAction(markup);

            Assert.That(parentClass, Does.Contain("bui-card"));
            Assert.That(wrapper, Does.Contain("class=\"card-floating-action"));
            Assert.That(wrapper, Does.Not.Contain("small"));
            Assert.That(wrapper, Does.Not.Contain("large"));
            Assert.That(wrapper, Does.Not.Contain("filled-alternative"));
            Assert.That(wrapper, Does.Not.Contain("outline"));
            Assert.That(wrapper, Does.Not.Contain("subtle"));
            if (size == CardSize.Small) Assert.That(parentClass, Does.Contain("small"));
            if (size == CardSize.Large) Assert.That(parentClass, Does.Contain("large"));
            if (appearance == CardAppearance.FilledAlternative) Assert.That(parentClass, Does.Contain("filled-alternative"));
            if (appearance == CardAppearance.Outline) Assert.That(parentClass, Does.Contain("outline"));
            if (appearance == CardAppearance.Subtle) Assert.That(parentClass, Does.Contain("subtle"));
            if (orientation == CardOrientation.Horizontal) Assert.That(parentClass, Does.Contain("horizontal"));
        }
    }

    [Test]
    public async Task TooltipRemainsInheritedWithoutMakingWrapperAnIndependentFocusStop()
    {
        var markup = await RenderAsync<CardFloatingAction>(new Dictionary<string, object?>
        {
            [nameof(CardFloatingAction.Tooltip)] = "Card actions",
            [nameof(CardFloatingAction.ChildContent)] = Fragment("span", "Actions")
        });

        Assert.Multiple(() =>
        {
            Assert.That(markup, Does.Contain("class=\"card-floating-action"));
            Assert.That(markup, Does.Not.Contain("tabindex="));
            Assert.That(markup, Does.Not.Contain("role="));
        });
    }

    private static string ExtractFloatingAction(string markup)
    {
        var match = Regex.Match(markup,
            "<div[^>]*class=\"card-floating-action[^\"]*\"[^>]*>.*?</div>",
            RegexOptions.Singleline);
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
