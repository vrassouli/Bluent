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

public sealed class BreadcrumbItemRenderSemanticsTests
{
    [Test]
    public async Task CurrentItemRendersAsNonLinkWithCurrentPageSemantics()
    {
        var markup = await RenderItemAsync(new Dictionary<string, object?>
        {
            [nameof(BreadcrumbItem.Title)] = "Current page"
        });

        Assert.Multiple(() =>
        {
            Assert.That(markup, Does.Contain("aria-current=" + (char)34 + "page" + (char)34));
            Assert.That(markup, Does.Contain("<li"));
            Assert.That(markup, Does.Contain("<span class=\"current\">"));
            Assert.That(markup, Does.Contain("<span class=\"title\">Current page</span>"));
            Assert.That(markup, Does.Not.Contain("<a "));
            Assert.That(markup, Does.Not.Contain("target="));
            Assert.That(markup, Does.Not.Contain("separator"));
        });
    }

    [Test]
    public async Task AncestorItemRendersNativeAnchorAndDecorativeSeparator()
    {
        var markup = await RenderItemAsync(new Dictionary<string, object?>
        {
            [nameof(BreadcrumbItem.Title)] = "Projects",
            [nameof(BreadcrumbItem.Href)] = "/projects",
            [nameof(BreadcrumbItem.Target)] = "_blank"
        });

        Assert.Multiple(() =>
        {
            Assert.That(markup, Does.Contain("<a href=\"/projects\" target=\"_blank\">"));
            Assert.That(markup, Does.Contain("<span class=\"title\">Projects</span>"));
            Assert.That(markup, Does.Contain("<li class=\"separator\" aria-hidden=\"true\">"));
            Assert.That(markup, Does.Not.Contain("aria-current="));
        });
    }

    [Test]
    public async Task CurrentItemDoesNotForwardNavigationTarget()
    {
        var markup = await RenderItemAsync(new Dictionary<string, object?>
        {
            [nameof(BreadcrumbItem.Title)] = "Orders",
            [nameof(BreadcrumbItem.Target)] = "_blank"
        });

        Assert.Multiple(() =>
        {
            Assert.That(markup, Does.Contain("aria-current=\"page\""));
            Assert.That(markup, Does.Not.Contain("target="));
            Assert.That(markup, Does.Not.Contain("<a "));
        });
    }

    [Test]
    public async Task CurrentItemIconIsDecorativeAndDoesNotCreateAnotherAccessibleName()
    {
        var markup = await RenderItemAsync(new Dictionary<string, object?>
        {
            [nameof(BreadcrumbItem.Title)] = "Home",
            [nameof(BreadcrumbItem.Icon)] = IconDefinition.FromCss("home-regular", "home-filled")
        });

        Assert.Multiple(() =>
        {
            Assert.That(markup, Does.Contain("aria-hidden=\"true\""));
            Assert.That(markup, Does.Contain("home-regular"));
            Assert.That(markup, Does.Contain("home-filled"));
            Assert.That(markup, Does.Contain("<span class=\"title\">Home</span>"));
            Assert.That(markup, Does.Not.Contain("<a "));
            Assert.That(markup, Does.Not.Contain("separator"));
        });

        Assert.That(CountOccurrences(markup, "aria-hidden=\"true\""), Is.EqualTo(2));
    }

    [Test]
    public async Task AncestorItemAndItsSeparatorIconsAreDecorative()
    {
        var markup = await RenderItemAsync(new Dictionary<string, object?>
        {
            [nameof(BreadcrumbItem.Title)] = "Projects",
            [nameof(BreadcrumbItem.Href)] = "/projects",
            [nameof(BreadcrumbItem.Icon)] = IconDefinition.FromCss("folder-regular", "folder-filled")
        });

        Assert.Multiple(() =>
        {
            Assert.That(markup, Does.Contain("<a href=\"/projects\""));
            Assert.That(markup, Does.Contain("<li class=\"separator\" aria-hidden=\"true\">"));
            Assert.That(markup, Does.Contain("folder-regular"));
            Assert.That(markup, Does.Contain("folder-filled"));
        });

        Assert.That(CountOccurrences(markup, "aria-hidden=\"true\""), Is.EqualTo(4));
    }

    [Test]
    public async Task CurrentItemForwardsConsumerAttributesToListItem()
    {
        var markup = await RenderItemAsync(new Dictionary<string, object?>
        {
            [nameof(BreadcrumbItem.Title)] = "Report",
            [nameof(BreadcrumbItem.Class)] = "consumer-class",
            [nameof(BreadcrumbItem.Style)] = "margin-inline: 2px",
            [nameof(BreadcrumbItem.AdditionalAttributes)] = new Dictionary<string, object>
            {
                ["data-testid"] = "current-breadcrumb-item",
                ["data-owner"] = "consumer"
            }
        });

        Assert.Multiple(() =>
        {
            Assert.That(markup, Does.Contain("class=\"item current consumer-class\""));
            Assert.That(markup, Does.Contain("style=\"margin-inline: 2px\""));
            Assert.That(markup, Does.Contain("data-testid=\"current-breadcrumb-item\""));
            Assert.That(markup, Does.Contain("data-owner=\"consumer\""));
            Assert.That(markup, Does.Contain("aria-current=\"page\""));
        });
    }

    [Test]
    public void BreadcrumbItemRetainsItsExistingDirectPublicParameterSurface()
    {
        var directParameters = typeof(BreadcrumbItem)
            .GetProperties(BindingFlags.Instance | BindingFlags.Public | BindingFlags.DeclaredOnly)
            .Where(property => property.GetCustomAttribute<ParameterAttribute>() is not null)
            .Select(property => property.Name)
            .ToArray();

        Assert.That(directParameters, Is.EquivalentTo(new[] { "Title", "Href", "Target", "Icon" }));
    }

    private static int CountOccurrences(string source, string value)
    {
        var count = 0;
        var index = 0;

        while ((index = source.IndexOf(value, index, StringComparison.Ordinal)) >= 0)
        {
            count++;
            index += value.Length;
        }

        return count;
    }

    private static async Task<string> RenderItemAsync(Dictionary<string, object?> parameters)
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
            var component = await renderer.RenderComponentAsync<BreadcrumbItem>(ParameterView.FromDictionary(parameters));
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
