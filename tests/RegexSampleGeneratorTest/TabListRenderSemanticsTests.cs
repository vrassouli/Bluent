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

public sealed class TabListRenderSemanticsTests
{
    [Test]
    public async Task PanelTabsExposeReciprocalTabAndTabPanelRelationshipsAndRovingTabIndex()
    {
        var markup = await RenderTabListAsync(PanelTabs());
        var tabs = Regex.Matches(markup, "<button[^>]*role=\"tab\"[^>]*>", RegexOptions.Singleline)
            .Select(match => match.Value).ToArray();
        var panels = Regex.Matches(markup, "<div[^>]*role=\"tabpanel\"[^>]*>", RegexOptions.Singleline)
            .Select(match => match.Value).ToArray();

        Assert.Multiple(() =>
        {
            Assert.That(markup, Does.Contain("role=\"tablist\""));
            Assert.That(tabs, Has.Length.EqualTo(2));
            Assert.That(panels, Has.Length.EqualTo(2));
            Assert.That(tabs[0], Does.Contain("aria-selected=\"true\""));
            Assert.That(tabs[0], Does.Contain("tabindex=\"0\""));
            Assert.That(tabs[1], Does.Contain("aria-selected=\"false\""));
            Assert.That(tabs[1], Does.Contain("tabindex=\"-1\""));
            Assert.That(tabs[0], Does.Contain("aria-controls="));
            Assert.That(tabs[1], Does.Contain("aria-controls="));
            Assert.That(markup, Does.Contain("aria-labelledby="));
            Assert.That(markup, Does.Contain(" hidden"));
            Assert.That(markup, Does.Contain("First panel content"));
            Assert.That(markup, Does.Contain("Second panel content"));
        });
    }

    [Test]
    public async Task VerticalTabListExposesVerticalOrientationAndCallerAccessibleNameOnTheComposite()
    {
        var markup = await RenderTabListAsync(PanelTabs(), new Dictionary<string, object?>
        {
            [nameof(TabList.Orientation)] = Orientation.Vertical,
            [nameof(TabList.AdditionalAttributes)] = new Dictionary<string, object>
            {
                ["aria-label"] = "Workspace sections",
                ["data-testid"] = "workspace-tabs"
            }
        });

        Assert.Multiple(() =>
        {
            Assert.That(markup, Does.Contain("role=\"tablist\""));
            Assert.That(markup, Does.Contain("aria-orientation=\"vertical\""));
            Assert.That(markup, Does.Contain("aria-label=\"Workspace sections\""));
            Assert.That(markup, Does.Contain("data-testid=\"workspace-tabs\""));
        });
    }

    [Test]
    public async Task OverflowTriggerHasAnAccessibleMenuButtonNameAndPopupRelationship()
    {
        var markup = await RenderTabListAsync(PanelTabs());
        var trigger = Regex.Matches(markup, "<button[^>]*class=\"[^\"]*overflow-button[^\"]*\"[^>]*>")
            .Select(match => match.Value).Single();

        Assert.Multiple(() =>
        {
            Assert.That(trigger, Does.Contain("aria-label=\"More tabs\""));
            Assert.That(trigger, Does.Contain("aria-haspopup=\"menu\""));
        });
    }

    [Test]
    public async Task DeferredPanelKeepsItsTabPanelRelationshipBeforeContentIsLoaded()
    {
        var content = (RenderFragment)(builder =>
        {
            builder.OpenComponent<Tab>(0);
            builder.AddAttribute(1, nameof(Tab.Text), "Deferred");
            builder.AddAttribute(2, nameof(Tab.DeferredLoading), true);
            builder.AddAttribute(3, nameof(Tab.ChildContent), (RenderFragment)(panel => panel.AddContent(0, "Deferred payload")));
            builder.CloseComponent();
            builder.OpenComponent<Tab>(4);
            builder.AddAttribute(5, nameof(Tab.Text), "Ready");
            builder.AddAttribute(6, nameof(Tab.ChildContent), (RenderFragment)(panel => panel.AddContent(0, "Ready payload")));
            builder.CloseComponent();
        });

        var markup = await RenderTabListAsync(content, new Dictionary<string, object?>
        {
            [nameof(TabList.SelectedIndex)] = 1
        });

        Assert.Multiple(() =>
        {
            Assert.That(Regex.Matches(markup, "role=\"tabpanel\"").Count, Is.EqualTo(2));
            Assert.That(markup, Does.Contain("Deferred"));
            Assert.That(markup, Does.Not.Contain("Deferred payload"));
            Assert.That(markup, Does.Contain("Ready payload"));
        });
    }

    [Test]
    public async Task HrefItemsRemainNativeNavigationAnchorsAndNeverBecomePanelTabs()
    {
        var content = (RenderFragment)(builder =>
        {
            builder.OpenComponent<Tab>(0);
            builder.AddAttribute(1, nameof(Tab.Text), "Tab lists");
            builder.AddAttribute(2, nameof(Tab.Href), "/components/tablists");
            builder.AddAttribute(3, nameof(Tab.Match), Microsoft.AspNetCore.Components.Routing.NavLinkMatch.All);
            builder.CloseComponent();
            builder.OpenComponent<Tab>(4);
            builder.AddAttribute(5, nameof(Tab.Text), "Buttons");
            builder.AddAttribute(6, nameof(Tab.Href), "/components/buttons");
            builder.CloseComponent();
            builder.OpenComponent<Tab>(7);
            builder.AddAttribute(8, nameof(Tab.MenuLabel), "Settings route");
            builder.AddAttribute(9, nameof(Tab.Href), "/components/settings");
            builder.CloseComponent();
        });

        var markup = await RenderTabListAsync(content);
        Assert.Multiple(() =>
        {
            Assert.That(markup, Does.Contain("<a "));
            Assert.That(markup, Does.Contain("href=\"/components/tablists\""));
            Assert.That(markup, Does.Contain("aria-current=\"page\""));
            Assert.That(markup, Does.Contain("aria-label=\"Settings route\""));
            Assert.That(markup, Does.Not.Contain("Settings route</span>"));
            Assert.That(markup, Does.Not.Contain("role=\"tablist\""));
            Assert.That(markup, Does.Not.Contain("role=\"tab\""));
            Assert.That(markup, Does.Not.Contain("role=\"tabpanel\""));
            Assert.That(markup, Does.Not.Contain("aria-selected="));
            var routeAnchors = Regex.Matches(markup, "<a[^>]*>")
                .Select(match => match.Value).ToArray();
            Assert.That(routeAnchors, Is.Not.Empty);
            Assert.That(routeAnchors.All(anchor => !anchor.Contains("aria-controls=")), Is.True);
        });
    }

    [Test]
    public async Task DisabledPanelTabIsNeverTheRovingTabStop()
    {
        var content = (RenderFragment)(builder =>
        {
            builder.OpenComponent<Tab>(0);
            builder.AddAttribute(1, nameof(Tab.Text), "Unavailable");
            builder.AddAttribute(2, "disabled", true);
            builder.AddAttribute(3, nameof(Tab.ChildContent), (RenderFragment)(panel => panel.AddContent(0, "Unavailable content")));
            builder.CloseComponent();
            builder.OpenComponent<Tab>(4);
            builder.AddAttribute(5, nameof(Tab.Text), "Available");
            builder.AddAttribute(6, nameof(Tab.ChildContent), (RenderFragment)(panel => panel.AddContent(0, "Available content")));
            builder.CloseComponent();
        });

        var markup = await RenderTabListAsync(content);
        var tabs = Regex.Matches(markup, "<button[^>]*role=\"tab\"[^>]*>")
            .Select(match => match.Value).ToArray();

        Assert.Multiple(() =>
        {
            Assert.That(tabs, Has.Length.EqualTo(2));
            Assert.That(tabs[0], Does.Contain("disabled"));
            Assert.That(tabs[0], Does.Contain("tabindex=\"-1\""));
            Assert.That(tabs[1], Does.Contain("tabindex=\"0\""));
        });
    }

    [Test]
    public async Task ActionsRenderAsASiblingOfTheTabButtonInsteadOfANestedInteractiveControl()
    {
        var content = (RenderFragment)(builder =>
        {
            builder.OpenComponent<Tab>(0);
            builder.AddAttribute(1, nameof(Tab.Text), "Workspace document");
            builder.AddAttribute(2, nameof(Tab.ChildContent), (RenderFragment)(panel => panel.AddContent(0, "Document content")));
            builder.AddAttribute(3, nameof(Tab.Actions), (RenderFragment)(actions =>
            {
                actions.OpenElement(0, "button");
                actions.AddAttribute(1, "type", "button");
                actions.AddAttribute(2, "aria-label", "Close Workspace document");
                actions.AddContent(3, "Close");
                actions.CloseElement();
            }));
            builder.CloseComponent();
        });

        var markup = await RenderTabListAsync(content);
        var tabStart = markup.IndexOf("role=\"tab\"", StringComparison.Ordinal);
        var tabEnd = markup.IndexOf("</button>", tabStart, StringComparison.Ordinal);
        var actionsStart = markup.IndexOf("class=\"tab-item-actions\"", StringComparison.Ordinal);
        var actionButtonStart = markup.IndexOf("<button", actionsStart, StringComparison.Ordinal);
        var containerEnd = markup.IndexOf("</div>", actionsStart, StringComparison.Ordinal);

        Assert.Multiple(() =>
        {
            Assert.That(markup, Does.Contain("class=\"tab-item-container\""));
            Assert.That(actionsStart, Is.GreaterThan(tabEnd));
            Assert.That(actionButtonStart, Is.GreaterThan(tabEnd));
            Assert.That(containerEnd, Is.GreaterThan(actionButtonStart));
            Assert.That(markup, Does.Contain("aria-label=\"Close Workspace document\""));
        });
    }

    [Test]
    public void TabListKeepsItsExistingPublicParameterSurface()
    {
        var parameters = typeof(TabList).GetProperties(BindingFlags.Instance | BindingFlags.Public)
            .Where(property => property.DeclaringType == typeof(TabList) && property.GetCustomAttribute<ParameterAttribute>() is not null)
            .Select(property => property.Name)
            .OrderBy(name => name)
            .ToArray();

        Assert.That(parameters, Is.EqualTo(new[]
        {
            "Appearance", "EmptyContent", "OnTabAdded", "SelectedIndex", "SelectedIndexChanged", "Size"
        }));
    }

    private static RenderFragment PanelTabs() => builder =>
    {
        builder.OpenComponent<Tab>(0);
        builder.AddAttribute(1, nameof(Tab.Text), "Overview");
        builder.AddAttribute(2, nameof(Tab.ChildContent), (RenderFragment)(panel => panel.AddContent(0, "First panel content")));
        builder.CloseComponent();
        builder.OpenComponent<Tab>(3);
        builder.AddAttribute(4, nameof(Tab.Text), "Activity");
        builder.AddAttribute(5, nameof(Tab.ChildContent), (RenderFragment)(panel => panel.AddContent(0, "Second panel content")));
        builder.CloseComponent();
    };

    private static async Task<string> RenderTabListAsync(RenderFragment childContent, Dictionary<string, object?>? additionalParameters = null)
    {
        var services = new ServiceCollection();
        services.AddSingleton<ILoggerFactory>(NullLoggerFactory.Instance);
        services.AddSingleton<IJSRuntime, TestJsRuntime>();
        services.AddSingleton<NavigationManager, TestNavigationManager>();
        services.AddBluentUI();
        await using var provider = services.BuildServiceProvider();
        await using var renderer = new HtmlRenderer(provider, provider.GetRequiredService<ILoggerFactory>());

        var parameters = additionalParameters is null
            ? new Dictionary<string, object?>()
            : new Dictionary<string, object?>(additionalParameters);
        parameters[nameof(TabList.ChildContent)] = childContent;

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
        public TestNavigationManager()
        {
            Initialize("http://localhost/", "http://localhost/components/tablists");
        }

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
