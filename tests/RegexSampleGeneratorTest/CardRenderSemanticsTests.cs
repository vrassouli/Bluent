using Bluent.UI.Components;
using Bluent.UI.Extensions;
using Microsoft.AspNetCore.Components;
using Microsoft.AspNetCore.Components.Web;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Logging.Abstractions;
using Microsoft.JSInterop;

namespace RegexSampleGeneratorTest;

public class CardRenderSemanticsTests
{
    [Test]
    public async Task StaticCardIsAGroupAndStaysOutOfTheTabOrder()
    {
        var markup = await RenderCardAsync([]);
        Assert.Multiple(() =>
        {
            Assert.That(markup, Does.StartWith("<div "));
            Assert.That(markup, Does.Contain("class=\"bui-card"));
            Assert.That(markup, Does.Contain("role=\"group\""));
            Assert.That(markup, Does.Not.Contain("tabindex="));
            Assert.That(markup, Does.Not.Contain("data-bui-card-interaction="));
            Assert.That(markup, Does.Not.Contain("aria-checked="));
        });
    }

    [Test]
    public async Task StaticCompositeCardPreservesChildActionsAndRootAttributes()
    {
        var markup = await RenderCardAsync(new Dictionary<string, object?>
        {
            [nameof(Card.ChildContent)] = (RenderFragment)(builder =>
            {
                builder.OpenElement(0, "button");
                builder.AddAttribute(1, "type", "button");
                builder.AddContent(2, "Open");
                builder.CloseElement();
                builder.OpenElement(3, "a");
                builder.AddAttribute(4, "href", "/details");
                builder.AddContent(5, "Details");
                builder.CloseElement();
            }),
            [nameof(Card.AdditionalAttributes)] = new Dictionary<string, object>
            {
                ["id"] = "composite-card",
                ["aria-label"] = "Quarterly report",
                ["data-testid"] = "report-card"
            }
        });
        Assert.Multiple(() =>
        {
            Assert.That(markup, Does.Contain("id=\"composite-card\""));
            Assert.That(markup, Does.Contain("aria-label=\"Quarterly report\""));
            Assert.That(markup, Does.Contain("data-testid=\"report-card\""));
            Assert.That(markup, Does.Contain("<button type=\"button\">Open</button>"));
            Assert.That(markup, Does.Contain("<a href=\"/details\">Details</a>"));
            Assert.That(markup, Does.Contain("role=\"group\""));
        });
    }

    [Test]
    public async Task TooltipMakesStaticCardKeyboardReachableAndCallerTabIndexWins()
    {
        var defaultTabIndex = await RenderCardAsync(new Dictionary<string, object?>
        {
            [nameof(Card.Tooltip)] = "More information"
        });
        var callerTabIndex = await RenderCardAsync(new Dictionary<string, object?>
        {
            [nameof(Card.Tooltip)] = "More information",
            [nameof(Card.AdditionalAttributes)] = new Dictionary<string, object> { ["TaBiNdEx"] = "-1" }
        });
        Assert.Multiple(() =>
        {
            Assert.That(defaultTabIndex, Does.Contain("role=\"group\""));
            Assert.That(defaultTabIndex, Does.Contain("tabindex=\"0\""));
            Assert.That(callerTabIndex, Does.Contain("TaBiNdEx=\"-1\""));
            Assert.That(callerTabIndex, Does.Not.Contain("tabindex=\"0\""));
        });
    }

    [Test]
    public async Task OnClickCardUsesButtonSemanticsAndKeyboardMarker()
    {
        var markup = await RenderCardAsync(new Dictionary<string, object?>
        {
            [nameof(Card.OnClick)] = EventCallback.Factory.Create(this, () => Task.CompletedTask),
            [nameof(Card.ChildContent)] = (RenderFragment)(builder => builder.AddContent(0, "Open details"))
        });
        Assert.Multiple(() =>
        {
            Assert.That(markup, Does.Contain("role=\"button\""));
            Assert.That(markup, Does.Contain("tabindex=\"0\""));
            Assert.That(markup, Does.Contain("data-bui-card-interaction=\"button\""));
            Assert.That(markup, Does.Contain("Open details"));
            Assert.That(markup, Does.Not.Contain("aria-checked="));
        });
    }

    [Test]
    public async Task SelectableCardUsesCheckboxSemanticsAndReflectsSelectedValue()
    {
        var selected = await RenderCardAsync(new Dictionary<string, object?>
        {
            [nameof(Card.Selected)] = true,
            [nameof(Card.SelectedChanged)] = EventCallback.Factory.Create<bool>(this, _ => Task.CompletedTask)
        });
        var unselected = await RenderCardAsync(new Dictionary<string, object?>
        {
            [nameof(Card.Selected)] = false,
            [nameof(Card.SelectedChanged)] = EventCallback.Factory.Create<bool>(this, _ => Task.CompletedTask)
        });
        Assert.Multiple(() =>
        {
            Assert.That(selected, Does.Contain("role=\"checkbox\""));
            Assert.That(selected, Does.Contain("aria-checked=\"true\""));
            Assert.That(selected, Does.Contain("data-bui-card-interaction=\"checkbox\""));
            Assert.That(selected, Does.Contain("selected"));
            Assert.That(unselected, Does.Contain("aria-checked=\"false\""));
            Assert.That(unselected, Does.Not.Contain("class=\"bui-card active selected"));
        });
    }

    [Test]
    public async Task HrefRendersNativeAnchorAndKeepsNativeNavigationSemantics()
    {
        var markup = await RenderCardAsync(new Dictionary<string, object?>
        {
            [nameof(Card.Href)] = "/reports/quarterly",
            [nameof(Card.ChildContent)] = (RenderFragment)(builder => builder.AddContent(0, "Quarterly report"))
        });
        Assert.Multiple(() =>
        {
            Assert.That(markup, Does.StartWith("<a "));
            Assert.That(markup, Does.Contain("href=\"/reports/quarterly\""));
            Assert.That(markup, Does.Contain("class=\"bui-card active"));
            Assert.That(markup, Does.Not.Contain("role=\"button\""));
            Assert.That(markup, Does.Not.Contain("data-bui-card-interaction="));
        });
    }

    [Test]
    public async Task DisabledActionCardIsNotFocusableOrMarkedActive()
    {
        var markup = await RenderCardAsync(new Dictionary<string, object?>
        {
            [nameof(Card.OnClick)] = EventCallback.Factory.Create(this, () => Task.CompletedTask),
            [nameof(Card.AdditionalAttributes)] = new Dictionary<string, object> { ["disabled"] = true }
        });
        Assert.Multiple(() =>
        {
            Assert.That(markup, Does.Contain("role=\"button\""));
            Assert.That(markup, Does.Contain("aria-disabled=\"true\""));
            Assert.That(markup, Does.Contain("tabindex=\"-1\""));
            Assert.That(markup, Does.Contain("class=\"bui-card disabled"));
            Assert.That(markup, Does.Not.Contain("class=\"bui-card active"));
            Assert.That(markup, Does.Not.Contain(" disabled=\""));
        });
    }

    [Test]
    public async Task DisabledHrefRemainsAUnavailableLinkWithoutAnHref()
    {
        var markup = await RenderCardAsync(new Dictionary<string, object?>
        {
            [nameof(Card.Href)] = "/reports/quarterly",
            [nameof(Card.AdditionalAttributes)] = new Dictionary<string, object>
            {
                ["disabled"] = true,
                ["href"] = "/overridden"
            }
        });
        Assert.Multiple(() =>
        {
            Assert.That(markup, Does.StartWith("<div "));
            Assert.That(markup, Does.Contain("role=\"link\""));
            Assert.That(markup, Does.Contain("aria-disabled=\"true\""));
            Assert.That(markup, Does.Contain("tabindex=\"-1\""));
            Assert.That(markup, Does.Contain("class=\"bui-card disabled"));
            Assert.That(markup, Does.Not.Contain("href="));
            Assert.That(markup, Does.Not.Contain(" disabled=\""));
        });
    }

    [Test]
    public async Task AdditionalAttributesCannotOverrideCardOwnedSemanticsOrNavigation()
    {
        var actionMarkup = await RenderCardAsync(new Dictionary<string, object?>
        {
            [nameof(Card.OnClick)] = EventCallback.Factory.Create(this, () => Task.CompletedTask),
            [nameof(Card.AdditionalAttributes)] = new Dictionary<string, object>
            {
                ["role"] = "link",
                ["TaBiNdEx"] = "-1",
                ["aria-disabled"] = "true",
                ["data-bui-card-interaction"] = "checkbox",
                ["href"] = "/unexpected",
            }
        });
        var linkMarkup = await RenderCardAsync(new Dictionary<string, object?>
        {
            [nameof(Card.Href)] = "/canonical",
            [nameof(Card.AdditionalAttributes)] = new Dictionary<string, object>
            {
                ["href"] = "/unexpected",
                ["role"] = "button"
            }
        });
        Assert.Multiple(() =>
        {
            Assert.That(actionMarkup, Does.Contain("role=\"button\""));
            Assert.That(actionMarkup, Does.Contain("tabindex=\"0\""));
            Assert.That(actionMarkup, Does.Contain("data-bui-card-interaction=\"button\""));
            Assert.That(actionMarkup, Does.Not.Contain("href="));
            Assert.That(actionMarkup, Does.Not.Contain("aria-disabled="));
            Assert.That(linkMarkup, Does.StartWith("<a "));
            Assert.That(linkMarkup, Does.Contain("href=\"/canonical\""));
            Assert.That(linkMarkup, Does.Not.Contain("href=\"/unexpected\""));
            Assert.That(linkMarkup, Does.Not.Contain("role=\"button\""));
        });
    }

    [Test]
    public async Task ExistingAppearanceSizeAndOrientationValuesRemainAvailable()
    {
        var markup = await RenderCardAsync(new Dictionary<string, object?>
        {
            [nameof(Card.Orientation)] = CardOrientation.Horizontal,
            [nameof(Card.Size)] = CardSize.Large,
            [nameof(Card.Appearance)] = CardAppearance.Outline
        });
        Assert.Multiple(() =>
        {
            Assert.That(markup, Does.Contain("horizontal"));
            Assert.That(markup, Does.Contain("large"));
            Assert.That(markup, Does.Contain("outline"));
            Assert.That(Enum.GetValues<CardAppearance>(), Is.EqualTo(new[]
            {
                CardAppearance.Filled, CardAppearance.FilledAlternative,
                CardAppearance.Outline, CardAppearance.Subtle
            }));
            Assert.That(Enum.GetValues<CardSize>(), Is.EqualTo(new[]
            {
                CardSize.Small, CardSize.Medium, CardSize.Large
            }));
            Assert.That(Enum.GetValues<CardOrientation>(), Is.EqualTo(new[]
            {
                CardOrientation.Vertical, CardOrientation.Horizontal
            }));
        });
    }

    private static async Task<string> RenderCardAsync(Dictionary<string, object?> parameters)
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
            var component = await renderer.RenderComponentAsync<Card>(ParameterView.FromDictionary(parameters));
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
            string identifier, CancellationToken cancellationToken, object?[]? args)
            => ValueTask.FromResult(default(TValue)!);
    }
}
