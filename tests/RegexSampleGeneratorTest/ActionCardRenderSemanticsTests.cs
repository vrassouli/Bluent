using System.Reflection;
using Bluent.UI.Components;
using Bluent.UI.Extensions;
using Bluent.UI.Icons;
using Microsoft.AspNetCore.Components;
using Microsoft.AspNetCore.Components.Rendering;
using Microsoft.AspNetCore.Components.Web;
using Microsoft.AspNetCore.Components.Web.HtmlRendering;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Logging.Abstractions;
using Microsoft.JSInterop;

namespace RegexSampleGeneratorTest;

public class ActionCardRenderSemanticsTests
{
    [Test]
    public async Task StaticCardKeepsAStableStructuralRootAndDecorativeIcon()
    {
        var markup = await RenderActionCardAsync(new Dictionary<string, object?>
        {
            [nameof(ActionCard.Title)] = "Regional settings",
            [nameof(ActionCard.Description)] = "Choose the regional format",
            [nameof(ActionCard.Icon)] = FluentIcons.GlobeLocation,
            [nameof(ActionCard.Class)] = "custom-action-card",
            [nameof(ActionCard.Style)] = "margin: 8px",
            [nameof(ActionCard.AdditionalAttributes)] = new Dictionary<string, object>
            {
                ["id"] = "regional-settings",
                ["data-testid"] = "action-card"
            }
        });

        Assert.Multiple(() =>
        {
            Assert.That(markup, Does.StartWith("<div "));
            Assert.That(markup, Does.Contain("id=\"regional-settings\""));
            Assert.That(markup, Does.Contain("class=\"bui-action-card custom-action-card\""));
            Assert.That(markup, Does.Contain("style=\"margin: 8px\""));
            Assert.That(markup, Does.Contain("data-testid=\"action-card\""));
            Assert.That(markup, Does.Contain("aria-hidden=\"true\""));
            Assert.That(markup, Does.Not.Contain("tabindex="));
            Assert.That(markup, Does.Not.Contain("<button"));
            Assert.That(markup, Does.Not.Contain("<a "));
        });
    }

    [Test]
    public async Task OnClickUsesANativeButtonAndDoesNotNestHeaderActionsOrDisclosure()
    {
        var markup = await RenderActionCardAsync(new Dictionary<string, object?>
        {
            [nameof(ActionCard.Title)] = "Open reports",
            [nameof(ActionCard.OnClick)] = EventCallback.Factory.Create(this, () => Task.CompletedTask),
            [nameof(ActionCard.ChildContent)] = Content("Expanded report filters"),
            [nameof(ActionCard.HeaderAction)] = Content("<header-action />")
        });

        var primaryStart = markup.IndexOf("<button", StringComparison.Ordinal);
        var primaryEnd = markup.IndexOf("</button>", StringComparison.Ordinal);
        var headerAction = markup.IndexOf("class=\"header-action\"", StringComparison.Ordinal);
        var disclosureStart = markup.IndexOf("class=\"disclosure-trigger\"", StringComparison.Ordinal);

        Assert.Multiple(() =>
        {
            Assert.That(markup, Does.Contain("type=\"button\""));
            Assert.That(markup, Does.Contain("aria-labelledby="));
            Assert.That(markup, Does.Contain("aria-expanded=\"false\""));
            Assert.That(markup, Does.Contain("aria-controls="));
            Assert.That(primaryStart, Is.GreaterThanOrEqualTo(0));
            Assert.That(primaryEnd, Is.GreaterThan(primaryStart));
            Assert.That(headerAction, Is.GreaterThan(primaryEnd), "HeaderAction must be a sibling after the primary control.");
            Assert.That(disclosureStart, Is.GreaterThan(headerAction), "The disclosure trigger must remain an independent sibling.");
            Assert.That(markup, Does.Contain("Expanded report filters"));
            Assert.That(markup, Does.Not.Contain("<button><header-action"));
        });
    }

    [Test]
    public async Task HrefWinsOverOnClickAndUsesANativeAnchorWithIndependentDisclosure()
    {
        var markup = await RenderActionCardAsync(new Dictionary<string, object?>
        {
            [nameof(ActionCard.Title)] = "View workspace",
            [nameof(ActionCard.Href)] = "/workspace",
            [nameof(ActionCard.OnClick)] = EventCallback.Factory.Create(this, () => Task.CompletedTask),
            [nameof(ActionCard.ChildContent)] = Content("Workspace details")
        });

        Assert.Multiple(() =>
        {
            Assert.That(markup, Does.Contain("<a class=\"header-primary\" href=\"/workspace\""));
            Assert.That(markup, Does.Contain("class=\"disclosure-trigger\""));
            Assert.That(markup, Does.Not.Contain("<button class=\"header-primary\""));
            Assert.That(markup, Does.Not.Contain("role=\"button\""));
            Assert.That(markup, Does.Contain("Workspace details"));
        });
    }

    [Test]
    public async Task ExpandOnlyUsesThePrimaryNativeButtonAndLinksThePanel()
    {
        var markup = await RenderActionCardAsync(new Dictionary<string, object?>
        {
            [nameof(ActionCard.Title)] = "Regional preferences",
            [nameof(ActionCard.ChildContent)] = Content("Calendar settings")
        });

        var panelId = ExtractAttribute(markup, "id", "panel");
        Assert.Multiple(() =>
        {
            Assert.That(markup, Does.Contain("<button class=\"header-primary\""));
            Assert.That(markup, Does.Contain("aria-expanded=\"false\""));
            Assert.That(markup, Does.Not.Contain("class=\"disclosure-trigger\""));
            Assert.That(markup, Does.Contain("id=\"" + panelId + "\""));
            Assert.That(markup, Does.Contain("aria-controls=\"" + panelId + "\""));
            Assert.That(markup, Does.Contain("hidden"));
            Assert.That(markup, Does.Contain("Calendar settings"));
        });
    }

    [Test]
    public async Task DisabledActionsAndLinksCannotBeActivatedOrFocused()
    {
        var disabledAction = await RenderActionCardAsync(new Dictionary<string, object?>
        {
            [nameof(ActionCard.Title)] = "Unavailable action",
            [nameof(ActionCard.OnClick)] = EventCallback.Factory.Create(this, () => Task.CompletedTask),
            [nameof(ActionCard.ChildContent)] = Content("Unavailable content"),
            [nameof(ActionCard.AdditionalAttributes)] = new Dictionary<string, object> { ["disabled"] = true }
        });
        var disabledLink = await RenderActionCardAsync(new Dictionary<string, object?>
        {
            [nameof(ActionCard.Title)] = "Unavailable link",
            [nameof(ActionCard.Href)] = "/unavailable",
            [nameof(ActionCard.AdditionalAttributes)] = new Dictionary<string, object> { ["disabled"] = true }
        });

        Assert.Multiple(() =>
        {
            Assert.That(disabledAction, Does.Contain("<button class=\"header-primary\" type=\"button\" disabled"));
            Assert.That(disabledAction, Does.Contain("<button class=\"disclosure-trigger\" type=\"button\" disabled"));
            Assert.That(disabledAction, Does.Contain("class=\"bui-action-card disabled "));
            Assert.That(disabledAction, Does.Not.Contain("bui-action-card active"));
            Assert.That(disabledLink, Does.Contain("role=\"link\""));
            Assert.That(disabledLink, Does.Contain("aria-disabled=\"true\""));
            Assert.That(disabledLink, Does.Contain("tabindex=\"-1\""));
            Assert.That(disabledLink, Does.Not.Contain("href="));
        });
    }

    [Test]
    public async Task DeferredContentLoadsOnceAndExpandedCallbackReceivesTheNextValue()
    {
        ActionCard? card = null;
        var callbackValues = new List<bool>();
        var services = CreateServices();
        await using var provider = services.BuildServiceProvider();
        await using var renderer = new HtmlRenderer(provider, provider.GetRequiredService<ILoggerFactory>());
        HtmlRootComponent root = default;

        await renderer.Dispatcher.InvokeAsync(async () =>
        {
            root = await renderer.RenderComponentAsync<ActionCardTestHost>(ParameterView.FromDictionary(new Dictionary<string, object?>
            {
                [nameof(ActionCardTestHost.OnReference)] = (Action<ActionCard>)(instance => card = instance),
                [nameof(ActionCardTestHost.OnExpandedChanged)] = (Action<bool>)(value => callbackValues.Add(value))
            }));
            await root.QuiescenceTask;
        });

        var initialMarkup = await renderer.Dispatcher.InvokeAsync(root.ToHtmlString);
        Assert.That(initialMarkup, Does.Not.Contain("Deferred panel payload"));
        Assert.That(card, Is.Not.Null);

        var toggle = typeof(ActionCard).GetMethod("HandleDisclosureClick", BindingFlags.Instance | BindingFlags.NonPublic);
        Assert.That(toggle, Is.Not.Null);

        await renderer.Dispatcher.InvokeAsync(async () => await (Task)toggle!.Invoke(card, null)!);
        var expanded = await renderer.Dispatcher.InvokeAsync(root.ToHtmlString);
        Assert.Multiple(() =>
        {
            Assert.That(callbackValues, Is.EqualTo(new[] { true }));
            Assert.That(expanded, Does.Contain("Deferred panel payload"));
            Assert.That(expanded, Does.Contain("aria-expanded=\"true\""));
            Assert.That(expanded, Does.Not.Contain(" hidden"));
        });

        await renderer.Dispatcher.InvokeAsync(async () => await (Task)toggle!.Invoke(card, null)!);
        var collapsed = await renderer.Dispatcher.InvokeAsync(root.ToHtmlString);
        Assert.Multiple(() =>
        {
            Assert.That(callbackValues, Is.EqualTo(new[] { true, false }));
            Assert.That(collapsed, Does.Contain("Deferred panel payload"));
            Assert.That(collapsed, Does.Contain("aria-expanded=\"false\""));
            Assert.That(collapsed, Does.Contain("hidden"));
        });
    }

    [Test]
    public async Task ActionCardGroupIsAnAccessibleGroupAndPreservesCallerDataAttributes()
    {
        var services = CreateServices();
        await using var provider = services.BuildServiceProvider();
        await using var renderer = new HtmlRenderer(provider, provider.GetRequiredService<ILoggerFactory>());
        var markup = string.Empty;

        await renderer.Dispatcher.InvokeAsync(async () =>
        {
            var component = await renderer.RenderComponentAsync<ActionCardGroup>(ParameterView.FromDictionary(new Dictionary<string, object?>
            {
                [nameof(ActionCardGroup.ChildContent)] = Content("Grouped action"),
                [nameof(ActionCardGroup.AdditionalAttributes)] = new Dictionary<string, object>
                {
                    ["id"] = "settings-group",
                    ["aria-label"] = "Workspace settings",
                    ["data-testid"] = "action-card-group"
                }
            }));
            await component.QuiescenceTask;
            markup = component.ToHtmlString();
        });

        Assert.Multiple(() =>
        {
            Assert.That(markup, Does.Contain("role=\"group\""));
            Assert.That(markup, Does.Contain("id=\"settings-group\""));
            Assert.That(markup, Does.Contain("aria-label=\"Workspace settings\""));
            Assert.That(markup, Does.Contain("data-testid=\"action-card-group\""));
            Assert.That(markup, Does.Contain("Grouped action"));
        });
    }

    private static RenderFragment Content(string text) => builder => builder.AddContent(0, text);

    private static string ExtractAttribute(string markup, string attribute, string suffix)
    {
        var marker = attribute + "=\"";
        var index = markup.IndexOf(marker, StringComparison.Ordinal);
        while (index >= 0)
        {
            var start = index + marker.Length;
            var end = markup.IndexOf('"', start);
            if (end > start)
            {
                var value = markup[start..end];
                if (value.EndsWith(suffix, StringComparison.Ordinal))
                    return value;
            }
            index = markup.IndexOf(marker, start, StringComparison.Ordinal);
        }
        return string.Empty;
    }

    private static async Task<string> RenderActionCardAsync(Dictionary<string, object?> parameters)
    {
        var services = CreateServices();
        await using var provider = services.BuildServiceProvider();
        await using var renderer = new HtmlRenderer(provider, provider.GetRequiredService<ILoggerFactory>());
        var markup = string.Empty;

        await renderer.Dispatcher.InvokeAsync(async () =>
        {
            var component = await renderer.RenderComponentAsync<ActionCard>(ParameterView.FromDictionary(parameters));
            await component.QuiescenceTask;
            markup = component.ToHtmlString();
        });

        return markup;
    }

    private static ServiceCollection CreateServices()
    {
        var services = new ServiceCollection();
        services.AddSingleton<ILoggerFactory>(NullLoggerFactory.Instance);
        services.AddSingleton<IJSRuntime, NoOpJsRuntime>();
        services.AddBluentUI();
        return services;
    }

    private sealed class ActionCardTestHost : ComponentBase
    {
        [Parameter] public Action<ActionCard>? OnReference { get; set; }
        [Parameter] public Action<bool>? OnExpandedChanged { get; set; }

        private bool _isExpanded;

        protected override void BuildRenderTree(RenderTreeBuilder builder)
        {
            builder.OpenComponent<ActionCard>(0);
            builder.AddAttribute(1, nameof(ActionCard.Title), "Deferred settings");
            builder.AddAttribute(2, nameof(ActionCard.IsExpanded), _isExpanded);
            builder.AddAttribute(3, nameof(ActionCard.DeferredLoading), true);
            builder.AddAttribute(4, nameof(ActionCard.ChildContent), Content("Deferred panel payload"));
            builder.AddAttribute(5, nameof(ActionCard.IsExpandedChanged), EventCallback.Factory.Create<bool>(this, HandleExpandedChanged));
            builder.AddComponentReferenceCapture(6, instance => OnReference?.Invoke((ActionCard)instance));
            builder.CloseComponent();
        }

        private Task HandleExpandedChanged(bool value)
        {
            _isExpanded = value;
            OnExpandedChanged?.Invoke(value);
            StateHasChanged();
            return Task.CompletedTask;
        }
    }

    private sealed class NoOpJsRuntime : IJSRuntime
    {
        public ValueTask<TValue> InvokeAsync<TValue>(string identifier, object?[]? args)
            => ValueTask.FromResult(default(TValue)!);

        public ValueTask<TValue> InvokeAsync<TValue>(string identifier, CancellationToken cancellationToken, object?[]? args)
            => ValueTask.FromResult(default(TValue)!);
    }
    [Test]
    public async Task TooltipMakesTheCardRootKeyboardReachableAndPreservesCallerNamingAndTabIndex()
    {
        var defaultRoot = await RenderActionCardAsync(new Dictionary<string, object?>
        {
            [nameof(ActionCard.Title)] = "Workspace help",
            [nameof(ActionCard.Tooltip)] = "Additional information"
        });
        var customRoot = await RenderActionCardAsync(new Dictionary<string, object?>
        {
            [nameof(ActionCard.Title)] = "Workspace help",
            [nameof(ActionCard.Tooltip)] = "Additional information",
            [nameof(ActionCard.AdditionalAttributes)] = new Dictionary<string, object>
            {
                ["tabindex"] = "-1",
                ["aria-label"] = "Custom workspace label"
            }
        });

        var defaultRootMarkup = defaultRoot[..defaultRoot.IndexOf("<div class=\"header\"", StringComparison.Ordinal)];
        var customRootMarkup = customRoot[..customRoot.IndexOf("<div class=\"header\"", StringComparison.Ordinal)];
        Assert.Multiple(() =>
        {
            Assert.That(defaultRootMarkup, Does.Contain("role=\"group\""));
            Assert.That(defaultRootMarkup, Does.Contain("tabindex=\"0\""));
            Assert.That(defaultRootMarkup, Does.Contain("aria-labelledby="));
            Assert.That(customRootMarkup, Does.Contain("tabindex=\"-1\""));
            Assert.That(customRootMarkup, Does.Contain("aria-label=\"Custom workspace label\""));
            Assert.That(customRootMarkup, Does.Not.Contain("aria-labelledby="));
        });
    }
}
