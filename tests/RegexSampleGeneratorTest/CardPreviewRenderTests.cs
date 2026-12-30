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

public class CardPreviewRenderTests
{
    [Test]
    public void DirectParameterSurfacePreservesOnlyTheTwoExistingSlots()
    {
        var parameters = typeof(CardPreview)
            .GetProperties(BindingFlags.Instance | BindingFlags.Public | BindingFlags.DeclaredOnly)
            .Where(property => property.GetCustomAttribute<ParameterAttribute>() is not null)
            .ToDictionary(property => property.Name, property => property.PropertyType);

        Assert.That(parameters, Is.EquivalentTo(new Dictionary<string, Type>
        {
            [nameof(CardPreview.ChildContent)] = typeof(RenderFragment),
            [nameof(CardPreview.Logo)] = typeof(RenderFragment)
        }));
        Assert.That(parameters.Keys, Does.Not.Contain("Size"));
        Assert.That(parameters.Keys, Does.Not.Contain("Appearance"));
        Assert.That(parameters.Keys, Does.Not.Contain("Orientation"));
        Assert.That(parameters.Keys, Does.Not.Contain("OnClick"));
        Assert.That(parameters.Keys, Does.Not.Contain("Selected"));
        Assert.That(parameters.Keys, Does.Not.Contain("Href"));
    }

    [Test]
    public async Task MissingSlotsRenderOnlyThePresentationalWrapper()
    {
        var markup = await RenderAsync<CardPreview>([]);
        Assert.Multiple(() =>
        {
            Assert.That(markup, Does.Contain("class=\"card-preview "));
            Assert.That(Regex.Matches(markup, "card-preview").Count, Is.EqualTo(1));
            Assert.That(markup, Does.Not.Contain("class=\"logo\""));
            Assert.That(markup, Does.Not.Contain("role="));
            Assert.That(markup, Does.Not.Contain("tabindex="));
            Assert.That(markup, Does.Not.Contain("aria-checked="));
            Assert.That(markup, Does.Not.Contain("Preview image"));
        });
    }

    [Test]
    public async Task ChildContentAndLogoRenderInTheirDefinedOrder()
    {
        var markup = await RenderAsync<CardPreview>(new Dictionary<string, object?>
        {
            [nameof(CardPreview.ChildContent)] = Fragment("svg", "Preview media"),
            [nameof(CardPreview.Logo)] = Fragment("span", "Word mark")
        });

        Assert.Multiple(() =>
        {
            Assert.That(markup, Does.Contain("<svg>Preview media</svg>"));
            Assert.That(markup, Does.Contain("<div class=\"logo\"><span>Word mark</span></div>"));
            Assert.That(markup.IndexOf("<svg>", StringComparison.Ordinal), Is.LessThan(markup.IndexOf("class=\"logo\"", StringComparison.Ordinal)));
        });
    }

    [Test]
    public async Task EachSlotCanBeProvidedIndependently()
    {
        var childOnly = await RenderAsync<CardPreview>(new Dictionary<string, object?>
        {
            [nameof(CardPreview.ChildContent)] = Fragment("p", "Media description")
        });
        var logoOnly = await RenderAsync<CardPreview>(new Dictionary<string, object?>
        {
            [nameof(CardPreview.Logo)] = Fragment("span", "Logo only")
        });

        Assert.Multiple(() =>
        {
            Assert.That(childOnly, Does.Contain("<p>Media description</p>"));
            Assert.That(childOnly, Does.Not.Contain("class=\"logo\""));
            Assert.That(logoOnly, Does.Contain("<div class=\"logo\"><span>Logo only</span></div>"));
            Assert.That(logoOnly, Does.Not.Contain("<p>"));
        });
    }

    [Test]
    public async Task WrapperForwardsInheritedAttributesAndLogicalDirection()
    {
        var markup = await RenderAsync<CardPreview>(new Dictionary<string, object?>
        {
            [nameof(CardPreview.Class)] = "consumer-preview",
            [nameof(CardPreview.Style)] = "aspect-ratio: 16 / 9",
            [nameof(CardPreview.AdditionalAttributes)] = new Dictionary<string, object>
            {
                ["id"] = "report-preview",
                ["data-testid"] = "card-preview-slot",
                ["aria-describedby"] = "preview-help",
                ["dir"] = "rtl",
                ["lang"] = "fa"
            },
            [nameof(CardPreview.ChildContent)] = Fragment("p", "پیش‌نمایش")
        });

        Assert.Multiple(() =>
        {
            Assert.That(markup, Does.Contain("id=\"report-preview\""));
            Assert.That(markup, Does.Contain("class=\"card-preview consumer-preview\""));
            Assert.That(markup, Does.Contain("style=\"aspect-ratio: 16 / 9\""));
            Assert.That(markup, Does.Contain("data-testid=\"card-preview-slot\""));
            Assert.That(markup, Does.Contain("aria-describedby=\"preview-help\""));
            Assert.That(markup, Does.Contain("dir=\"rtl\""));
            Assert.That(markup, Does.Contain("lang=\"fa\""));
            Assert.That(markup, Does.Contain("&#x67E;&#x6CC;&#x634;&#x200C;&#x646;&#x645;&#x627;&#x6CC;&#x634;"));
        });
    }

    [Test]
    public async Task StaticCompositeParentKeepsNativeChildActionsOutsidePreviewSemantics()
    {
        var markup = await RenderAsync<Card>(new Dictionary<string, object?>
        {
            [nameof(Card.ChildContent)] = (RenderFragment)(builder =>
            {
                builder.OpenComponent<CardPreview>(0);
                builder.AddAttribute(1, nameof(CardPreview.ChildContent), Fragment("p", "Document preview"));
                builder.CloseComponent();
                builder.OpenElement(2, "button");
                builder.AddAttribute(3, "type", "button");
                builder.AddContent(4, "Open document");
                builder.CloseElement();
            })
        });

        var preview = ExtractPreview(markup);
        Assert.Multiple(() =>
        {
            Assert.That(markup, Does.Contain("role=\"group\""));
            Assert.That(preview, Does.Contain("class=\"card-preview "));
            Assert.That(preview, Does.Not.Contain("role="));
            Assert.That(preview, Does.Not.Contain("tabindex="));
            Assert.That(markup, Does.Contain("<button type=\"button\">Open document</button>"));
        });
    }

    [Test]
    public async Task ActionParentOwnsButtonRoleKeyboardAndFocusSemantics()
    {
        var markup = await RenderAsync<Card>(new Dictionary<string, object?>
        {
            [nameof(Card.OnClick)] = EventCallback.Factory.Create(this, () => Task.CompletedTask),
            [nameof(Card.ChildContent)] = (RenderFragment)(builder =>
            {
                builder.OpenComponent<CardPreview>(0);
                builder.AddAttribute(1, nameof(CardPreview.ChildContent), Fragment("p", "Open preview"));
                builder.CloseComponent();
            })
        });
        var preview = ExtractPreview(markup);

        Assert.Multiple(() =>
        {
            Assert.That(markup, Does.Contain("role=\"button\""));
            Assert.That(markup, Does.Contain("tabindex=\"0\""));
            Assert.That(preview, Does.Not.Contain("role="));
            Assert.That(preview, Does.Not.Contain("tabindex="));
            Assert.That(preview, Does.Not.Contain("aria-pressed="));
        });
    }

    [Test]
    public async Task SelectableParentOwnsCheckboxStateOutsidePreview()
    {
        var markup = await RenderAsync<Card>(new Dictionary<string, object?>
        {
            [nameof(Card.Selected)] = true,
            [nameof(Card.SelectedChanged)] = EventCallback.Factory.Create<bool>(this, _ => Task.CompletedTask),
            [nameof(Card.ChildContent)] = (RenderFragment)(builder =>
            {
                builder.OpenComponent<CardPreview>(0);
                builder.AddAttribute(1, nameof(CardPreview.ChildContent), Fragment("p", "Selected preview"));
                builder.CloseComponent();
            })
        });
        var preview = ExtractPreview(markup);

        Assert.Multiple(() =>
        {
            Assert.That(markup, Does.Contain("role=\"checkbox\""));
            Assert.That(markup, Does.Contain("aria-checked=\"true\""));
            Assert.That(preview, Does.Not.Contain("role="));
            Assert.That(preview, Does.Not.Contain("aria-checked="));
            Assert.That(preview, Does.Not.Contain("tabindex="));
        });
    }

    [Test]
    public async Task LinkParentKeepsNativeAnchorSemanticsOutsidePreview()
    {
        var markup = await RenderAsync<Card>(new Dictionary<string, object?>
        {
            [nameof(Card.Href)] = "/documents/42",
            [nameof(Card.ChildContent)] = (RenderFragment)(builder =>
            {
                builder.OpenComponent<CardPreview>(0);
                builder.AddAttribute(1, nameof(CardPreview.ChildContent), Fragment("p", "Open linked document"));
                builder.CloseComponent();
            })
        });
        var preview = ExtractPreview(markup);

        Assert.Multiple(() =>
        {
            Assert.That(markup, Does.Contain("<a href=\"/documents/42\""));
            Assert.That(preview, Does.Not.Contain("role="));
            Assert.That(preview, Does.Not.Contain("tabindex="));
            Assert.That(preview, Does.Not.Contain("href="));
        });
    }

    [Test]
    public async Task DisabledActionParentOwnsDisabledStateOutsidePreview()
    {
        var markup = await RenderAsync<Card>(new Dictionary<string, object?>
        {
            [nameof(Card.OnClick)] = EventCallback.Factory.Create(this, () => Task.CompletedTask),
            [nameof(Card.AdditionalAttributes)] = new Dictionary<string, object>
            {
                ["disabled"] = true,
                ["aria-label"] = "Disabled preview card"
            },
            [nameof(Card.ChildContent)] = (RenderFragment)(builder =>
            {
                builder.OpenComponent<CardPreview>(0);
                builder.AddAttribute(1, nameof(CardPreview.ChildContent), Fragment("p", "Unavailable preview"));
                builder.CloseComponent();
            })
        });
        var preview = ExtractPreview(markup);

        Assert.Multiple(() =>
        {
            Assert.That(markup, Does.Contain("aria-disabled=\"true\""));
            Assert.That(markup, Does.Contain("tabindex=\"-1\""));
            Assert.That(preview, Does.Not.Contain("aria-disabled="));
            Assert.That(preview, Does.Not.Contain("tabindex="));
            Assert.That(preview, Does.Not.Contain("role="));
        });
    }

    [Test]
    public async Task ParentSizeAppearanceAndOrientationRemainTheOnlyVariantAxes()
    {
        foreach (var size in Enum.GetValues<CardSize>())
        foreach (var appearance in Enum.GetValues<CardAppearance>())
        foreach (var orientation in Enum.GetValues<CardOrientation>())
        {
            var markup = await RenderAsync<Card>(new Dictionary<string, object?>
            {
                [nameof(Card.Size)] = size,
                [nameof(Card.Appearance)] = appearance,
                [nameof(Card.Orientation)] = orientation,
                [nameof(Card.ChildContent)] = (RenderFragment)(builder =>
                {
                    builder.OpenComponent<CardPreview>(0);
                    builder.AddAttribute(1, nameof(CardPreview.ChildContent), Fragment("p", "Inherited preview"));
                    builder.CloseComponent();
                })
            });
            var parentClass = Regex.Match(markup, "<div[^>]*\\bclass=\"([^\"]*)\"").Groups[1].Value;
            var preview = ExtractPreview(markup);

            Assert.That(parentClass, Does.Contain("bui-card"));
            Assert.That(preview, Does.Contain("class=\"card-preview "));
            Assert.That(preview, Does.Not.Contain("small"));
            Assert.That(preview, Does.Not.Contain("large"));
            Assert.That(preview, Does.Not.Contain("filled-alternative"));
            Assert.That(preview, Does.Not.Contain("outline"));
            Assert.That(preview, Does.Not.Contain("subtle"));
            if (size == CardSize.Small) Assert.That(parentClass, Does.Contain("small"));
            if (size == CardSize.Large) Assert.That(parentClass, Does.Contain("large"));
            if (appearance == CardAppearance.FilledAlternative) Assert.That(parentClass, Does.Contain("filled-alternative"));
            if (appearance == CardAppearance.Outline) Assert.That(parentClass, Does.Contain("outline"));
            if (appearance == CardAppearance.Subtle) Assert.That(parentClass, Does.Contain("subtle"));
            if (orientation == CardOrientation.Horizontal) Assert.That(parentClass, Does.Contain("horizontal"));
        }
    }

    [Test]
    public async Task TooltipRemainsInheritedAndPreviewDoesNotAddItsOwnTabStop()
    {
        var markup = await RenderAsync<CardPreview>(new Dictionary<string, object?>
        {
            [nameof(CardPreview.Tooltip)] = "Preview description",
            [nameof(CardPreview.ChildContent)] = Fragment("p", "Image content")
        });

        Assert.Multiple(() =>
        {
            Assert.That(markup, Does.Contain("class=\"card-preview "));
            Assert.That(markup, Does.Not.Contain("tabindex="));
            Assert.That(markup, Does.Not.Contain("role="));
        });
    }

    private static string ExtractPreview(string markup)
    {
        var match = Regex.Match(markup, "<div[^>]*class=\"card-preview[^\"]*\"[^>]*>.*?</div>", RegexOptions.Singleline);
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

        public ValueTask<TValue> InvokeAsync<TValue>(string identifier, CancellationToken cancellationToken, object?[]? args)
            => ValueTask.FromResult(default(TValue)!);
    }
}
