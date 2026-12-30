using Bluent.UI.Components;
using Bluent.UI.Extensions;
using Bluent.UI.Icons;
using Microsoft.AspNetCore.Components;
using Microsoft.AspNetCore.Components.Web;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Logging.Abstractions;
using Microsoft.JSInterop;

namespace RegexSampleGeneratorTest;

public class BadgeRenderSemanticsTests
{
    [Test]
    public async Task PlainBadgeRemainsNonFocusableAndHasNoImplicitInteractiveSemantics()
    {
        var markup = await RenderBadgeAsync(new Dictionary<string, object?>
        {
            [nameof(Badge.Text)] = "Approved"
        });

        Assert.Multiple(() =>
        {
            Assert.That(markup, Does.Contain("bui-badge filled medium circular brand"));
            Assert.That(markup, Does.Contain("<div class=\"text\" dir=\"auto\">Approved</div>"));
            Assert.That(markup, Does.Not.Contain("tabindex="));
            Assert.That(markup, Does.Not.Contain("aria-live="));
            Assert.That(markup, Does.Not.Contain("role="));
        });
    }

    [Test]
    public async Task TooltipMakesBadgeKeyboardReachableForTheInheritedFocusTrigger()
    {
        var markup = await RenderBadgeAsync(new Dictionary<string, object?>
        {
            [nameof(Badge.Text)] = "More information",
            [nameof(Badge.Tooltip)] = "Additional details"
        });

        Assert.That(markup, Does.Contain("tabindex=\"0\""));
    }

    [Test]
    public async Task ExplicitTabIndexTakesPrecedenceOverTooltipDefault()
    {
        var markup = await RenderBadgeAsync(new Dictionary<string, object?>
        {
            [nameof(Badge.Tooltip)] = "Additional details",
            [nameof(Badge.AdditionalAttributes)] = new Dictionary<string, object>
            {
                ["tabindex"] = "-1"
            }
        });

        Assert.That(markup, Does.Contain("tabindex=\"-1\""));
        Assert.That(markup, Does.Not.Contain("tabindex=\"0\""));
    }

    [Test]
    public async Task TooltipContentAlsoMakesBadgeKeyboardReachable()
    {
        var markup = await RenderBadgeAsync(new Dictionary<string, object?>
        {
            [nameof(Badge.TooltipContent)] = (RenderFragment)(builder =>
            {
                builder.AddContent(0, "Additional details");
            })
        });

        Assert.That(markup, Does.Contain("tabindex=\"0\""));
    }

    [Test]
    public async Task LegacyAndCanonicalSevereColorsKeepDistinctSourceNamesAndMatchingClasses()
    {
        var legacy = await RenderBadgeAsync(new Dictionary<string, object?>
        {
            [nameof(Badge.Color)] = BadgeColor.Sever
        });
        var canonical = await RenderBadgeAsync(new Dictionary<string, object?>
        {
            [nameof(Badge.Color)] = BadgeColor.Severe
        });

        Assert.Multiple(() =>
        {
            Assert.That(legacy, Does.Contain("bui-badge filled medium circular sever"));
            Assert.That(canonical, Does.Contain("bui-badge filled medium circular severe"));
        });
    }

    [Test]
    public async Task ShadowAnimationRequiresDropShadow()
    {
        var withoutShadow = await RenderBadgeAsync(new Dictionary<string, object?>
        {
            [nameof(Badge.AnimateShadow)] = true
        });
        var withShadow = await RenderBadgeAsync(new Dictionary<string, object?>
        {
            [nameof(Badge.DropShadow)] = true,
            [nameof(Badge.AnimateShadow)] = true
        });

        Assert.Multiple(() =>
        {
            Assert.That(withoutShadow, Does.Not.Contain("animated"));
            Assert.That(withShadow, Does.Contain("drop-shadow animated"));
        });
    }

    [Test]
    public void IconParameterUsesTheTypedIconDefinitionContractAndBadgeDoesNotExposeChildContent()
    {
        Assert.Multiple(() =>
        {
            Assert.That(typeof(Badge).GetProperty(nameof(Badge.Icon))!.PropertyType, Is.EqualTo(typeof(IconDefinition?)));
            Assert.That(typeof(Badge).GetProperty("ChildContent"), Is.Null);
        });
    }

    [Test]
    public async Task DecorativeIconIsHiddenFromTheAccessibilityTree()
    {
        var markup = await RenderBadgeAsync(new Dictionary<string, object?>
        {
            [nameof(Badge.Text)] = "Approved",
            [nameof(Badge.Icon)] = IconDefinition.FromCss("bui-icon-checkmark")
        });

        Assert.That(markup, Does.Contain("aria-hidden=\"true\""));
    }

    [Test]
    public async Task AdditionalAttributesAreForwardedToTheRoot()
    {
        var markup = await RenderBadgeAsync(new Dictionary<string, object?>
        {
            [nameof(Badge.AdditionalAttributes)] = new Dictionary<string, object>
            {
                ["aria-label"] = "Three unread notifications",
                ["data-testid"] = "notification-badge"
            }
        });

        Assert.Multiple(() =>
        {
            Assert.That(markup, Does.Contain("aria-label=\"Three unread notifications\""));
            Assert.That(markup, Does.Contain("data-testid=\"notification-badge\""));
        });
    }
    private static async Task<string> RenderBadgeAsync(Dictionary<string, object?> parameters)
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
            var component = await renderer.RenderComponentAsync<Badge>(ParameterView.FromDictionary(parameters));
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
