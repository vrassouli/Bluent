using Bluent.UI.Components;
using Bluent.UI.Extensions;
using Bluent.UI.Icons;
using Microsoft.AspNetCore.Components;
using Microsoft.AspNetCore.Components.Routing;
using Microsoft.AspNetCore.Components.Web;
using Microsoft.AspNetCore.Components.Web.HtmlRendering;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Logging.Abstractions;
using Microsoft.JSInterop;

namespace RegexSampleGeneratorTest;

[TestFixture]
public sealed class NavItemComponentTests
{
    [Test]
    public async Task ChangingMatchRecalculatesCurrentRouteWithoutChangingHref()
    {
        var (provider, renderer, navigationManager) = CreateRenderer();
        await using (provider)
        await using (renderer)
        {
            navigationManager.SetUri("http://localhost/components/nav-lists");
            var parameters = CreateParameters("Components", "/components", NavLinkMatch.Prefix);
            var (root, item) = await RenderAsync(renderer, parameters);

            AssertCurrentRoute(await HtmlAsync(renderer, root), isCurrent: true);

            parameters[nameof(NavItem.Match)] = NavLinkMatch.All;
            await renderer.Dispatcher.InvokeAsync(() => item.SetParametersAsync(ParameterView.FromDictionary(parameters)));

            AssertCurrentRoute(await HtmlAsync(renderer, root), isCurrent: false);
        }
    }

    [Test]
    public async Task ClearingHrefClearsCurrentRouteState()
    {
        var (provider, renderer, navigationManager) = CreateRenderer();
        await using (provider)
        await using (renderer)
        {
            navigationManager.SetUri("http://localhost/components/nav-lists");
            var parameters = CreateParameters("Current page", "/components/nav-lists", NavLinkMatch.All);
            var (root, item) = await RenderAsync(renderer, parameters);

            AssertCurrentRoute(await HtmlAsync(renderer, root), isCurrent: true);

            parameters[nameof(NavItem.Href)] = null;
            await renderer.Dispatcher.InvokeAsync(() => item.SetParametersAsync(ParameterView.FromDictionary(parameters)));

            var markup = await HtmlAsync(renderer, root);
            Assert.That(markup, Does.Not.Contain("aria-current=\"page\""));
            Assert.That(markup, Does.Not.Contain("href=\"/components/nav-lists\""));
            Assert.That(markup, Does.Not.Contain("bui-nav-item active"));
        }
    }

    [Test]
    public async Task DisabledCurrentDestinationIsNotAnActiveRoute()
    {
        var (provider, renderer, navigationManager) = CreateRenderer();
        await using (provider)
        await using (renderer)
        {
            navigationManager.SetUri("http://localhost/components/nav-lists");
            var parameters = CreateParameters("Unavailable", "/components/nav-lists", NavLinkMatch.All);
            parameters[nameof(NavItem.AdditionalAttributes)] = new Dictionary<string, object>
            {
                ["disabled"] = true
            };
            var (root, _) = await RenderAsync(renderer, parameters);

            var markup = await HtmlAsync(renderer, root);
            Assert.Multiple(() =>
            {
                Assert.That(markup, Does.Contain("bui-nav-item disabled"));
                Assert.That(markup, Does.Not.Contain("bui-nav-item active"));
                Assert.That(markup, Does.Contain("aria-disabled=\"true\""));
                Assert.That(markup, Does.Not.Contain("aria-current=\"page\""));
                Assert.That(markup, Does.Not.Contain("href=\"/components/nav-lists\""));
            });
        }
    }

    [Test]
    public async Task DisabledCurrentDescendantDoesNotMarkItsParentAsActive()
    {
        var (provider, renderer, navigationManager) = CreateRenderer();
        await using (provider)
        await using (renderer)
        {
            navigationManager.SetUri("http://localhost/components/nav-lists");
            var childParameters = CreateParameters("Unavailable child", "/components/nav-lists", NavLinkMatch.All);
            childParameters[nameof(NavItem.AdditionalAttributes)] = new Dictionary<string, object>
            {
                ["disabled"] = true
            };
            var parameters = CreateParameters("Workspace", null, NavLinkMatch.Prefix);
            parameters[nameof(NavItem.ChildContent)] = (RenderFragment)(builder =>
            {
                builder.OpenComponent<NavItem>(0);
                builder.AddMultipleAttributes(1, childParameters.Select(pair => new KeyValuePair<string, object>(pair.Key, pair.Value!)));
                builder.CloseComponent();
            });
            var (root, _) = await RenderAsync(renderer, parameters);

            var markup = await HtmlAsync(renderer, root);
            Assert.That(markup, Does.Not.Contain("has-active-descendant"));
            Assert.That(markup, Does.Not.Contain("aria-current=\"page\""));
        }
    }

    [Test]
    public void NavItemKeepsItsSourceBackedPublicParameterSurface()
    {
        var parameters = typeof(NavItem).GetProperties(System.Reflection.BindingFlags.Instance | System.Reflection.BindingFlags.Public)
            .Where(property => property.DeclaringType == typeof(NavItem) && property.GetCustomAttributes(typeof(ParameterAttribute), inherit: true).Length > 0)
            .Select(property => property.Name)
            .OrderBy(name => name)
            .ToArray();

        Assert.That(parameters, Is.EqualTo(new[]
        {
            "AutoCloseDrawer", "ChildContent", "Expanded", "ExpandedChanged", "Href", "Icon", "Match", "Options", "Text"
        }));
    }

    private static Dictionary<string, object?> CreateParameters(string text, string? href, NavLinkMatch match) => new()
    {
        [nameof(NavItem.Text)] = text,
        [nameof(NavItem.Icon)] = FluentIcons.Navigation,
        [nameof(NavItem.Href)] = href,
        [nameof(NavItem.Match)] = match
    };

    private static (ServiceProvider Provider, HtmlRenderer Renderer, TestNavigationManager NavigationManager) CreateRenderer()
    {
        var services = new ServiceCollection();
        services.AddSingleton<ILoggerFactory>(NullLoggerFactory.Instance);
        services.AddSingleton<IJSRuntime, NoOpJsRuntime>();
        services.AddBluentUI();
        services.AddSingleton<TestNavigationManager>();
        services.AddSingleton<NavigationManager>(provider => provider.GetRequiredService<TestNavigationManager>());
        var provider = services.BuildServiceProvider();
        var renderer = new HtmlRenderer(provider, provider.GetRequiredService<ILoggerFactory>());
        return (provider, renderer, provider.GetRequiredService<TestNavigationManager>());
    }

    private static async Task<(HtmlRootComponent Root, NavItem Item)> RenderAsync(HtmlRenderer renderer, Dictionary<string, object?> parameters)
    {
        NavItem? item = null;
        var hostParameters = new Dictionary<string, object?>
        {
            [nameof(NavItemHost.ChildParameters)] = parameters,
            [nameof(NavItemHost.OnItemReady)] = (Action<NavItem>)(instance => item = instance)
        };

        HtmlRootComponent root = default;
        await renderer.Dispatcher.InvokeAsync(async () =>
        {
            root = await renderer.RenderComponentAsync<NavItemHost>(ParameterView.FromDictionary(hostParameters));
            await root.QuiescenceTask;
        });

        return (root, item ?? throw new InvalidOperationException("NavItem reference was not captured."));
    }

    private static Task<string> HtmlAsync(HtmlRenderer renderer, HtmlRootComponent root)
        => renderer.Dispatcher.InvokeAsync(root.ToHtmlString);

    private static void AssertCurrentRoute(string markup, bool isCurrent)
    {
        if (isCurrent)
        {
            Assert.That(markup, Does.Contain("bui-nav-item active"));
            Assert.That(markup, Does.Contain("aria-current=\"page\""));
        }
        else
        {
            Assert.That(markup, Does.Not.Contain("bui-nav-item active"));
            Assert.That(markup, Does.Not.Contain("aria-current=\"page\""));
        }
    }


    private sealed class NavItemHost : ComponentBase
    {
        [Parameter] public Dictionary<string, object?> ChildParameters { get; set; } = new();
        [Parameter] public Action<NavItem>? OnItemReady { get; set; }

        protected override void BuildRenderTree(Microsoft.AspNetCore.Components.Rendering.RenderTreeBuilder builder)
        {
            builder.OpenComponent<NavItem>(0);
            builder.AddMultipleAttributes(1, ChildParameters.Select(pair => new KeyValuePair<string, object>(pair.Key, pair.Value!)));
            builder.AddComponentReferenceCapture(2, instance => OnItemReady?.Invoke((NavItem)instance));
            builder.CloseComponent();
        }
    }

    private sealed class TestNavigationManager : NavigationManager
    {
        public TestNavigationManager() => Initialize("http://localhost/", "http://localhost/components/nav-lists");

        public void SetUri(string uri) => Uri = uri;

        protected override void NavigateToCore(string uri, bool forceLoad) => Uri = ToAbsoluteUri(uri).ToString();
    }

    private sealed class NoOpJsRuntime : IJSRuntime
    {
        public ValueTask<TValue> InvokeAsync<TValue>(string identifier, object?[]? args)
            => ValueTask.FromResult(default(TValue)!);

        public ValueTask<TValue> InvokeAsync<TValue>(string identifier, CancellationToken cancellationToken, object?[]? args)
            => ValueTask.FromResult(default(TValue)!);
    }
}
