using System.Reflection;
using System.Text.RegularExpressions;
using Bluent.UI.Components;
using Bluent.UI.Extensions;
using Bluent.UI.Icons;
using Microsoft.AspNetCore.Components;
using Microsoft.AspNetCore.Components.Rendering;
using Microsoft.AspNetCore.Components.Web;
using Microsoft.AspNetCore.Components.Routing;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Logging.Abstractions;
using Microsoft.JSInterop;

namespace RegexSampleGeneratorTest;

public sealed class NavListRenderSemanticsTests
{
    [Test]
    public async Task RootIsNamedNavigationLandmarkContainingAListOfItems()
    {
        var markup = await RenderNavListAsync(NavigationItems(), new Dictionary<string, object?>
        {
            [nameof(NavList.AdditionalAttributes)] = new Dictionary<string, object>
            {
                ["aria-label"] = "Primary navigation",
                ["data-testid"] = "primary-navigation",
                ["role"] = "menu"
            }
        });

        Assert.Multiple(() =>
        {
            Assert.That(markup, Does.Contain("<nav"));
            Assert.That(markup, Does.Contain("aria-label=\"Primary navigation\""));
            Assert.That(markup, Does.Contain("data-testid=\"primary-navigation\""));
            Assert.That(markup, Does.Contain("<ul class=\"items\">"));
            Assert.That(markup, Does.Not.Contain("role=\"menu\""));
            Assert.That(Regex.Matches(markup, "<li\\b").Count, Is.GreaterThanOrEqualTo(4));
        });
    }

    [Test]
    public async Task ExpandableGroupUsesNativeDisclosureButtonAndResolvedSubmenuReference()
    {
        var markup = await RenderNavListAsync(NavigationItems());
        var group = Regex.Match(markup, "<button[^>]*aria-expanded=\"false\"[^>]*aria-controls=\"([^\"]+)\"[^>]*>");
        Assert.That(group.Success, Is.True, markup);
        var submenuId = group.Groups[1].Value;
        var submenu = Regex.Match(markup, $"<ul[^>]*id=\"{Regex.Escape(submenuId)}\"[^>]*hidden[^>]*>");

        Assert.Multiple(() =>
        {
            Assert.That(group.Value, Does.Contain("type=\"button\""));
            Assert.That(markup, Does.Contain("<span class=\"text\">Reports</span>"));
            Assert.That(submenu.Success, Is.True, markup);
            Assert.That(markup, Does.Contain("Quarterly"));
        });
    }

    [Test]
    public async Task HrefGroupKeepsRouteLinkAndDisclosureAsSiblingControls()
    {
        var markup = await RenderNavListAsync(HrefGroupItems());
        var item = Regex.Match(markup, "<li[^>]*class=\"[^\"]*bui-nav-item[^\"]*expandable[^\"]*\"[^>]*>(.*?)</li>", RegexOptions.Singleline);
        Assert.That(item.Success, Is.True, markup);
        var body = item.Groups[1].Value;
        var anchorIndex = body.IndexOf("<a ", StringComparison.Ordinal);
        var buttonIndex = body.IndexOf("<button ", StringComparison.Ordinal);
        var buttonEnd = body.IndexOf("</button>", buttonIndex, StringComparison.Ordinal);
        var buttonMarkup = buttonEnd >= 0 ? body[buttonIndex..(buttonEnd + "</button>".Length)] : string.Empty;

        Assert.Multiple(() =>
        {
            Assert.That(anchorIndex, Is.GreaterThanOrEqualTo(0));
            Assert.That(buttonIndex, Is.GreaterThan(anchorIndex));
            Assert.That(body, Does.Contain("href=\"/components/nav-lists\""));
            Assert.That(body, Does.Contain("aria-current=\"page\""));
            Assert.That(body, Does.Contain("aria-label=\"Expand Reports\""));
            Assert.That(buttonMarkup, Does.Not.Contain("<a "));
        });
    }

    [Test]
    public async Task OptionsRemainOutsideNavigationLinkAndDisclosureButton()
    {
        var markup = await RenderNavListAsync(OptionsItems());
        var item = Regex.Match(markup, "<li[^>]*class=\"[^\"]*bui-nav-item[^\"]*expandable[^\"]*\"[^>]*>(.*?)</li>", RegexOptions.Singleline);
        Assert.That(item.Success, Is.True, markup);
        var body = item.Groups[1].Value;
        var optionsIndex = body.IndexOf("class=\"options\"", StringComparison.Ordinal);
        var linkIndex = body.IndexOf("<a ", StringComparison.Ordinal);
        var disclosureIndex = body.IndexOf("<button ", StringComparison.Ordinal);
        var disclosureEnd = body.IndexOf("</button>", disclosureIndex, StringComparison.Ordinal);

        Assert.Multiple(() =>
        {
            Assert.That(optionsIndex, Is.GreaterThan(disclosureEnd));
            Assert.That(body[disclosureIndex..(disclosureEnd + "</button>".Length)], Does.Not.Contain("Archive"));
            Assert.That(body[optionsIndex..], Does.Contain("Archive"));
        });
    }

    [Test]
    public async Task ItemIdentityAndAccessibleAttributesAreAppliedToTheFocusableControl()
    {
        var markup = await RenderNavListAsync(AttributedItems());
        var anchor = Regex.Match(markup, "<a[^>]*id=\"reports-link\"[^>]*>");
        var itemOpeningTag = Regex.Match(markup, "<li\\b[^>]*>");

        Assert.Multiple(() =>
        {
            Assert.That(anchor.Success, Is.True, markup);
            Assert.That(anchor.Value, Does.Contain("aria-label=\"Open reports destination\""));
            Assert.That(anchor.Value, Does.Contain("title=\"Reports tooltip\""));
            Assert.That(itemOpeningTag.Success, Is.True);
            Assert.That(itemOpeningTag.Value, Does.Not.Contain("id=\"reports-link\""));
            Assert.That(markup, Does.Not.Contain("role=\"menuitem\""));
        });
    }

    [Test]
    public async Task CurrentRouteIsNativeAnchorAndDisabledRouteCannotNavigate()
    {
        var markup = await RenderNavListAsync(RouteItems());
        var current = Regex.Match(markup, "<a[^>]*href=\"/components/nav-lists\"[^>]*>");
        var unavailable = Regex.Match(markup, "<li[^>]*class=\"[^\"]*bui-nav-item[^\"]*disabled[^\"]*\"[^>]*>(.*?)</li>", RegexOptions.Singleline);

        Assert.Multiple(() =>
        {
            Assert.That(current.Success, Is.True, markup);
            Assert.That(current.Value, Does.Contain("aria-current=\"page\""));
            Assert.That(unavailable.Success, Is.True, markup);
            Assert.That(unavailable.Groups[1].Value, Does.Contain("aria-disabled=\"true\""));
            Assert.That(unavailable.Groups[1].Value, Does.Not.Contain("<a "));
            Assert.That(unavailable.Groups[1].Value, Does.Not.Contain("href="));
        });
    }

    [Test]
    public async Task NestedGroupsKeepNativeListStructureWithoutNestedInteractiveControls()
    {
        var markup = await RenderNavListAsync(NestedGroups());
        var anchors = Regex.Matches(markup, "<a\\b[^>]*>(.*?)</a>", RegexOptions.Singleline)
            .Select(match => match.Groups[1].Value).ToArray();
        var buttons = Regex.Matches(markup, "<button\\b[^>]*>(.*?)</button>", RegexOptions.Singleline)
            .Select(match => match.Groups[1].Value).ToArray();

        Assert.Multiple(() =>
        {
            Assert.That(markup, Does.Contain("aria-controls="));
            Assert.That(anchors, Is.Not.Empty);
            Assert.That(anchors.All(value => !value.Contains("<a", StringComparison.Ordinal) && !value.Contains("<button", StringComparison.Ordinal)), Is.True);
            Assert.That(buttons.All(value => !value.Contains("<a", StringComparison.Ordinal) && !value.Contains("<button", StringComparison.Ordinal)), Is.True);
            Assert.That(Regex.Matches(markup, "<nav\\b").Count, Is.EqualTo(1));
            Assert.That(Regex.Matches(markup, "<ul\\b").Count, Is.EqualTo(3));
        });
    }

    [Test]
    public void NavListAndNavItemKeepTheirExistingPublicParameterSurface()
    {
        var navListParameters = typeof(NavList).GetProperties(BindingFlags.Instance | BindingFlags.Public)
            .Where(property => property.DeclaringType == typeof(NavList) && property.GetCustomAttribute<ParameterAttribute>() is not null)
            .Select(property => property.Name)
            .OrderBy(name => name)
            .ToArray();
        var navItemParameters = typeof(NavItem).GetProperties(BindingFlags.Instance | BindingFlags.Public)
            .Where(property => property.DeclaringType == typeof(NavItem) && property.GetCustomAttribute<ParameterAttribute>() is not null)
            .Select(property => property.Name)
            .OrderBy(name => name)
            .ToArray();

        Assert.Multiple(() =>
        {
            Assert.That(navListParameters, Is.EqualTo(new[] { "ChildContent", "CollapsedWidth", "Compact" }));
            Assert.That(navItemParameters, Is.EqualTo(new[] { "AutoCloseDrawer", "ChildContent", "Expanded", "ExpandedChanged", "Href", "Icon", "Match", "Options", "Text" }));
        });
    }

    private static RenderFragment NavigationItems() => builder =>
    {
        builder.OpenComponent<NavItem>(0);
        builder.AddAttribute(1, nameof(NavItem.Text), "Home");
        builder.AddAttribute(2, nameof(NavItem.Icon), FluentIcons.Home);
        builder.AddAttribute(3, nameof(NavItem.Href), "/home");
        builder.CloseComponent();
        builder.OpenComponent<NavItem>(4);
        builder.AddAttribute(5, nameof(NavItem.Text), "Reports");
        builder.AddAttribute(6, nameof(NavItem.Icon), FluentIcons.Document);
        builder.AddAttribute(7, nameof(NavItem.Expanded), false);
        builder.AddAttribute(8, nameof(NavItem.ChildContent), (RenderFragment)(child =>
        {
            child.OpenComponent<NavItem>(0);
            child.AddAttribute(1, nameof(NavItem.Text), "Quarterly");
            child.AddAttribute(2, nameof(NavItem.Icon), FluentIcons.ChartMultiple);
            child.AddAttribute(3, nameof(NavItem.Href), "/reports/quarterly");
            child.CloseComponent();
        }));
        builder.CloseComponent();
        builder.OpenComponent<NavItem>(9);
        builder.AddAttribute(10, nameof(NavItem.Text), "Settings");
        builder.AddAttribute(11, nameof(NavItem.Icon), FluentIcons.Settings);
        builder.AddAttribute(12, nameof(NavItem.Href), "/settings");
        builder.CloseComponent();
    };

    private static RenderFragment HrefGroupItems() => builder =>
    {
        builder.OpenComponent<NavItem>(0);
        builder.AddAttribute(1, nameof(NavItem.Text), "Reports");
        builder.AddAttribute(2, nameof(NavItem.Icon), FluentIcons.Document);
        builder.AddAttribute(3, nameof(NavItem.Href), "/components/nav-lists");
        builder.AddAttribute(4, nameof(NavItem.Match), NavLinkMatch.All);
        builder.AddAttribute(5, nameof(NavItem.ChildContent), (RenderFragment)(child =>
        {
            child.OpenComponent<NavItem>(0);
            child.AddAttribute(1, nameof(NavItem.Text), "Quarterly");
            child.AddAttribute(2, nameof(NavItem.Icon), FluentIcons.ChartMultiple);
            child.AddAttribute(3, nameof(NavItem.Href), "/reports/quarterly");
            child.CloseComponent();
        }));
        builder.CloseComponent();
    };

    private static RenderFragment OptionsItems() => builder =>
    {
        builder.OpenComponent<NavItem>(0);
        builder.AddAttribute(1, nameof(NavItem.Text), "Projects");
        builder.AddAttribute(2, nameof(NavItem.Icon), FluentIcons.Apps);
        builder.AddAttribute(3, nameof(NavItem.Options), (RenderFragment)(options =>
        {
            options.OpenElement(0, "button");
            options.AddAttribute(1, "type", "button");
            options.AddContent(2, "Archive");
            options.CloseElement();
        }));
        builder.AddAttribute(4, nameof(NavItem.ChildContent), (RenderFragment)(child =>
        {
            child.OpenComponent<NavItem>(0);
            child.AddAttribute(1, nameof(NavItem.Text), "Active project");
            child.AddAttribute(2, nameof(NavItem.Icon), FluentIcons.Folder);
            child.AddAttribute(3, nameof(NavItem.Href), "/projects/active");
            child.CloseComponent();
        }));
        builder.CloseComponent();
    };

    private static RenderFragment AttributedItems() => builder =>
    {
        builder.OpenComponent<NavItem>(0);
        builder.AddAttribute(1, nameof(NavItem.Text), "Reports");
        builder.AddAttribute(2, nameof(NavItem.Icon), FluentIcons.Document);
        builder.AddAttribute(3, nameof(NavItem.Href), "/reports");
        builder.AddAttribute(4, nameof(NavItem.AdditionalAttributes), new Dictionary<string, object>
        {
            ["id"] = "reports-link",
            ["aria-label"] = "Open reports destination",
            ["title"] = "Reports tooltip",
            ["role"] = "menuitem"
        });
        builder.CloseComponent();
    };

    private static RenderFragment RouteItems() => builder =>
    {
        builder.OpenComponent<NavItem>(0);
        builder.AddAttribute(1, nameof(NavItem.Text), "Nav Lists");
        builder.AddAttribute(2, nameof(NavItem.Icon), FluentIcons.List);
        builder.AddAttribute(3, nameof(NavItem.Href), "/components/nav-lists");
        builder.AddAttribute(4, nameof(NavItem.Match), NavLinkMatch.All);
        builder.CloseComponent();
        builder.OpenComponent<NavItem>(5);
        builder.AddAttribute(6, nameof(NavItem.Text), "Unavailable");
        builder.AddAttribute(7, nameof(NavItem.Icon), FluentIcons.Warning);
        builder.AddAttribute(8, "disabled", true);
        builder.AddAttribute(9, nameof(NavItem.Href), "/unavailable");
        builder.CloseComponent();
    };

    private static RenderFragment NestedGroups() => builder =>
    {
        builder.OpenComponent<NavItem>(0);
        builder.AddAttribute(1, nameof(NavItem.Text), "Workspace");
        builder.AddAttribute(2, nameof(NavItem.Icon), FluentIcons.Apps);
        builder.AddAttribute(3, nameof(NavItem.Expanded), true);
        builder.AddAttribute(4, nameof(NavItem.ChildContent), (RenderFragment)(outer =>
        {
            outer.OpenComponent<NavItem>(0);
            outer.AddAttribute(1, nameof(NavItem.Text), "Operations");
            outer.AddAttribute(2, nameof(NavItem.Icon), FluentIcons.Folder);
            outer.AddAttribute(3, nameof(NavItem.Expanded), true);
            outer.AddAttribute(4, nameof(NavItem.ChildContent), (RenderFragment)(inner =>
            {
                inner.OpenComponent<NavItem>(0);
                inner.AddAttribute(1, nameof(NavItem.Text), "Nav Lists");
                inner.AddAttribute(2, nameof(NavItem.Icon), FluentIcons.List);
                inner.AddAttribute(3, nameof(NavItem.Href), "/components/nav-lists");
                inner.CloseComponent();
            }));
            outer.CloseComponent();
        }));
        builder.CloseComponent();
    };

    private static async Task<string> RenderNavListAsync(RenderFragment childContent, Dictionary<string, object?>? additionalParameters = null)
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
        parameters[nameof(NavList.ChildContent)] = childContent;

        var markup = string.Empty;
        await renderer.Dispatcher.InvokeAsync(async () =>
        {
            var component = await renderer.RenderComponentAsync<NavList>(ParameterView.FromDictionary(parameters));
            await component.QuiescenceTask;
            markup = component.ToHtmlString();
        });
        return markup;
    }

    private sealed class TestNavigationManager : NavigationManager
    {
        public TestNavigationManager()
        {
            Initialize("http://localhost/", "http://localhost/components/nav-lists");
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
