using System.Reflection;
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

public sealed class TabContractTests
{
    [Test]
    public void TabKeepsItsExistingDirectParameterSurfaceAndDefaults()
    {
        var parameters = typeof(Tab).GetProperties(BindingFlags.Instance | BindingFlags.Public)
            .Where(property => property.DeclaringType == typeof(Tab) &&
                               property.GetCustomAttribute<ParameterAttribute>() is not null)
            .ToDictionary(property => property.Name, property => property.PropertyType);

        Assert.Multiple(() =>
        {
            Assert.That(parameters.Keys.OrderBy(name => name), Is.EqualTo(new[]
            {
                "Actions", "ChildContent", "Data", "DeferredLoading", "Href", "Icon", "Match",
                "MenuLabel", "OnClick", "Orientation", "Text"
            }.OrderBy(name => name)));
            Assert.That(parameters[nameof(Tab.Text)], Is.EqualTo(typeof(string)));
            Assert.That(parameters[nameof(Tab.MenuLabel)], Is.EqualTo(typeof(string)));
            Assert.That(parameters[nameof(Tab.Icon)], Is.EqualTo(typeof(IconDefinition?)));
            Assert.That(parameters[nameof(Tab.Href)], Is.EqualTo(typeof(string)));
            Assert.That(parameters[nameof(Tab.Match)], Is.EqualTo(typeof(Microsoft.AspNetCore.Components.Routing.NavLinkMatch)));
            Assert.That(parameters[nameof(Tab.Data)], Is.EqualTo(typeof(object)));
            Assert.That(parameters[nameof(Tab.DeferredLoading)], Is.EqualTo(typeof(bool)));
            Assert.That(parameters[nameof(Tab.OnClick)], Is.EqualTo(typeof(EventCallback)));
            Assert.That(parameters[nameof(Tab.Orientation)], Is.EqualTo(typeof(Orientation)));
            Assert.That(parameters[nameof(Tab.ChildContent)], Is.EqualTo(typeof(RenderFragment)));
            Assert.That(parameters[nameof(Tab.Actions)], Is.EqualTo(typeof(RenderFragment)));

            var tab = new Tab();
            Assert.That(tab.Orientation, Is.EqualTo(Orientation.Horizontal));
            Assert.That(tab.DeferredLoading, Is.False);
            Assert.That(tab.Match, Is.EqualTo(default(Microsoft.AspNetCore.Components.Routing.NavLinkMatch)));
        });
    }

    [Test]
    public void TabInheritsTheCommonBluentAndTooltipParameterSurface()
    {
        var parameters = typeof(Tab).GetProperties(BindingFlags.Instance | BindingFlags.Public)
            .Where(property => property.GetCustomAttribute<ParameterAttribute>() is not null)
            .Select(property => property.Name)
            .ToHashSet(StringComparer.Ordinal);

        Assert.That(parameters, Does.Contain("Class"));
        Assert.That(parameters, Does.Contain("Style"));
        Assert.That(parameters, Does.Contain("AdditionalAttributes"));
        Assert.That(parameters, Does.Contain("Tooltip"));
        Assert.That(parameters, Does.Contain("TooltipContent"));
        Assert.That(parameters, Does.Contain("TooltipPlacement"));
        Assert.That(parameters, Does.Contain("TooltipAppearance"));
        Assert.That(parameters, Does.Contain("DisplayTooltipArrow"));
    }

    [Test]
    public async Task TabForwardsItsContentIconRouteActionAndInheritedAttributesToTheVisibleItem()
    {
        var content = (RenderFragment)(builder =>
        {
            builder.OpenComponent<Tab>(0);
            builder.AddAttribute(1, nameof(Tab.Text), "Workspace");
            builder.AddAttribute(2, nameof(Tab.MenuLabel), "Workspace navigation");
            builder.AddAttribute(3, nameof(Tab.Icon), FluentIcons.Folder);
            builder.AddAttribute(4, nameof(Tab.Orientation), Orientation.Vertical);
            builder.AddAttribute(5, nameof(Tab.Tooltip), "Open workspace");
            builder.AddAttribute(6, nameof(Tab.Class), "consumer-tab");
            builder.AddAttribute(7, nameof(Tab.Style), "--consumer-test: 1");
            builder.AddAttribute(8, "data-testid", "workspace-tab");
            builder.AddAttribute(9, "aria-label", "Workspace accessible name");
            builder.AddAttribute(10, nameof(Tab.ChildContent), (RenderFragment)(panel => panel.AddContent(0, "Workspace content")));
            builder.AddAttribute(11, nameof(Tab.Actions), (RenderFragment)(actions =>
            {
                actions.OpenElement(0, "button");
                actions.AddAttribute(1, "type", "button");
                actions.AddAttribute(2, "aria-label", "Close workspace");
                actions.AddContent(3, "Close");
                actions.CloseElement();
            }));
            builder.CloseComponent();
        });

        var markup = await RenderTabListAsync(content);
        var tabButtonStart = markup.IndexOf("role=\"tab\"", StringComparison.Ordinal);
        var tabButtonEnd = markup.IndexOf("</button>", tabButtonStart, StringComparison.Ordinal);
        var actionStart = markup.IndexOf("class=\"tab-item-actions\"", StringComparison.Ordinal);

        Assert.Multiple(() =>
        {
            Assert.That(markup, Does.Contain("Workspace"));
            Assert.That(markup, Does.Contain("Workspace content"));
            Assert.That(markup, Does.Contain("data-testid=\"workspace-tab\""));
            Assert.That(markup, Does.Contain("aria-label=\"Workspace accessible name\""));
            Assert.That(markup, Does.Contain("consumer-tab"));
            Assert.That(markup, Does.Contain("--consumer-test: 1"));
            Assert.That(markup, Does.Contain("aria-label=\"Close workspace\""));
            Assert.That(actionStart, Is.GreaterThan(tabButtonEnd));
            Assert.That(markup.IndexOf("class=\"tab-item-container\"", StringComparison.Ordinal), Is.GreaterThanOrEqualTo(0));
            Assert.That(markup.IndexOf("tab-item vertical", StringComparison.Ordinal), Is.GreaterThanOrEqualTo(0));
        });
    }

    [Test]
    public async Task TabHrefRemainsANativeAnchorAndPreservesMenuLabelAndMatch()
    {
        var content = (RenderFragment)(builder =>
        {
            builder.OpenComponent<Tab>(0);
            builder.AddAttribute(1, nameof(Tab.MenuLabel), "Current settings");
            builder.AddAttribute(2, nameof(Tab.Href), "/components/settings");
            builder.AddAttribute(3, nameof(Tab.Match), Microsoft.AspNetCore.Components.Routing.NavLinkMatch.All);
            builder.AddAttribute(4, nameof(Tab.Icon), FluentIcons.Settings);
            builder.CloseComponent();
        });

        var markup = await RenderTabListAsync(content);
        var anchor = System.Text.RegularExpressions.Regex.Match(markup, "<a[^>]*>");

        Assert.Multiple(() =>
        {
            Assert.That(anchor.Success, Is.True);
            Assert.That(anchor.Value, Does.Contain("href=\"/components/settings\""));
            Assert.That(anchor.Value, Does.Contain("aria-current=\"page\""));
            Assert.That(anchor.Value, Does.Contain("aria-label=\"Current settings\""));
            Assert.That(anchor.Value, Does.Not.Contain("role=\"tab\""));
            Assert.That(anchor.Value, Does.Not.Contain("aria-selected"));
            Assert.That(anchor.Value, Does.Not.Contain("aria-controls"));
        });
    }

    [Test]
    public async Task TabWithNoPanelContentDoesNotCreateAPanelRelationship()
    {
        var content = (RenderFragment)(builder =>
        {
            builder.OpenComponent<Tab>(0);
            builder.AddAttribute(1, nameof(Tab.Text), "Summary");
            builder.CloseComponent();
        });

        var markup = await RenderTabListAsync(content);
        var tab = System.Text.RegularExpressions.Regex.Match(markup, "<button[^>]*role=\"tab\"[^>]*>");

        Assert.Multiple(() =>
        {
            Assert.That(tab.Success, Is.True);
            Assert.That(tab.Value, Does.Not.Contain("aria-controls"));
            Assert.That(markup, Does.Not.Contain("role=\"tabpanel\""));
        });
    }

    [Test]
    public async Task TabForwardsNativeDisabledAndTheParentExcludesItFromTheRovingTabStop()
    {
        var content = (RenderFragment)(builder =>
        {
            builder.OpenComponent<Tab>(0);
            builder.AddAttribute(1, nameof(Tab.Text), "Enabled");
            builder.AddAttribute(2, nameof(Tab.ChildContent), (RenderFragment)(panel => panel.AddContent(0, "Enabled panel")));
            builder.CloseComponent();

            builder.OpenComponent<Tab>(3);
            builder.AddAttribute(4, nameof(Tab.Text), "Unavailable");
            builder.AddAttribute(5, "disabled", true);
            builder.AddAttribute(6, nameof(Tab.ChildContent), (RenderFragment)(panel => panel.AddContent(0, "Disabled panel")));
            builder.CloseComponent();
        });

        var markup = await RenderTabListAsync(content);
        var disabledButton = System.Text.RegularExpressions.Regex.Match(
            markup,
            "<button(?=[^>]*disabled)(?=[^>]*role=\"tab\")[^>]*>");

        Assert.Multiple(() =>
        {
            Assert.That(disabledButton.Success, Is.True, markup);
            Assert.That(disabledButton.Value, Does.Contain("disabled"));
            Assert.That(disabledButton.Value, Does.Contain("tabindex=\"-1\""));
            Assert.That(disabledButton.Value, Does.Contain("aria-selected=\"false\""));
        });
    }

    [Test]
    public void TabHasNoComponentOwnedKeyboardOrSelectionParameter()
    {
        var parameters = typeof(Tab).GetProperties(BindingFlags.Instance | BindingFlags.Public)
            .Where(property => property.DeclaringType == typeof(Tab) &&
                               property.GetCustomAttribute<ParameterAttribute>() is not null)
            .Select(property => property.Name)
            .ToArray();

        Assert.That(parameters, Does.Not.Contain("Selected"));
        Assert.That(parameters, Does.Not.Contain("Disabled"));
        Assert.That(parameters, Does.Not.Contain("TabIndex"));
        Assert.That(parameters, Does.Not.Contain("Active"));
        Assert.That(parameters, Does.Not.Contain("Label"));
    }

    private static async Task<string> RenderTabListAsync(RenderFragment childContent)
    {
        var services = new ServiceCollection();
        services.AddSingleton<ILoggerFactory>(NullLoggerFactory.Instance);
        services.AddSingleton<IJSRuntime, TestJsRuntime>();
        services.AddSingleton<NavigationManager, TestNavigationManager>();
        services.AddBluentUI();
        await using var provider = services.BuildServiceProvider();
        await using var renderer = new HtmlRenderer(provider, provider.GetRequiredService<ILoggerFactory>());

        var parameters = new Dictionary<string, object?>
        {
            [nameof(TabList.ChildContent)] = childContent
        };
        var markup = string.Empty;
        await renderer.Dispatcher.InvokeAsync(async () =>
        {
            var component = await renderer.RenderComponentAsync<TabList>(ParameterView.FromDictionary(parameters));
            await component.QuiescenceTask;
            markup = component.ToHtmlString();
        });

        return markup;
    }

    private sealed class TestNavigationManager : NavigationManager
    {
        public TestNavigationManager() => Initialize("http://localhost/", "http://localhost/components/settings");

        protected override void NavigateToCore(string uri, bool forceLoad) => Uri = ToAbsoluteUri(uri).ToString();
    }

    private sealed class TestJsRuntime : IJSRuntime
    {
        public ValueTask<TValue> InvokeAsync<TValue>(string identifier, object?[]? args)
            => ValueTask.FromException<TValue>(new NotSupportedException("JavaScript interop is not available in static renderer tests."));

        public ValueTask<TValue> InvokeAsync<TValue>(string identifier, CancellationToken cancellationToken, object?[]? args)
            => ValueTask.FromException<TValue>(new NotSupportedException("JavaScript interop is not available in static renderer tests."));
    }
}
