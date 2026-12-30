using System.Reflection;
using Bluent.UI.Components;
using Bluent.UI.Extensions;
using Microsoft.AspNetCore.Components;
using Microsoft.AspNetCore.Components.Web;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Logging.Abstractions;
using Microsoft.JSInterop;

namespace RegexSampleGeneratorTest;

public sealed class BreadcrumbRenderSemanticsTests
{
    [Test]
    public async Task BreadcrumbRendersNavigationLandmarkAndOrderedListWithConsumerName()
    {
        var markup = await RenderBreadcrumbAsync(new Dictionary<string, object?>
        {
            [nameof(Breadcrumb.AdditionalAttributes)] = new Dictionary<string, object>
            {
                ["aria-label"] = "Breadcrumb",
                ["data-testid"] = "orders-breadcrumb",
                ["id"] = "orders-path"
            },
            [nameof(Breadcrumb.ChildContent)] = (RenderFragment)(builder =>
            {
                builder.OpenElement(0, "li");
                builder.AddContent(1, "Orders");
                builder.CloseElement();
            })
        });

        Assert.Multiple(() =>
        {
            Assert.That(markup, Does.Contain("<nav"));
            Assert.That(markup, Does.Contain("aria-label=\"Breadcrumb\""));
            Assert.That(markup, Does.Contain("data-testid=\"orders-breadcrumb\""));
            Assert.That(markup, Does.Contain("id=\"orders-path\""));
            Assert.That(markup, Does.Contain("<ol class=\"list\">"));
            Assert.That(markup, Does.Contain("<li>Orders</li>"));
            Assert.That(markup, Does.Not.Contain("role="));
            Assert.That(markup, Does.Not.Contain("tabindex="));
        });
    }

    [Test]
    public async Task BreadcrumbDoesNotInventAnEnglishAccessibleName()
    {
        var markup = await RenderBreadcrumbAsync(new Dictionary<string, object?>());

        Assert.Multiple(() =>
        {
            Assert.That(markup, Does.Contain("<nav"));
            Assert.That(markup, Does.Not.Contain("aria-label="));
            Assert.That(markup, Does.Not.Contain("aria-labelledby="));
        });
    }

    [TestCase(BreadcrumbSize.Small, "bui-breadcrumb small")]
    [TestCase(BreadcrumbSize.Medium, "bui-breadcrumb")]
    [TestCase(BreadcrumbSize.Large, "bui-breadcrumb large")]
    public async Task BreadcrumbMapsSupportedSizesToStableClasses(BreadcrumbSize size, string expectedClass)
    {
        var markup = await RenderBreadcrumbAsync(new Dictionary<string, object?>
        {
            [nameof(Breadcrumb.Size)] = size,
            [nameof(Breadcrumb.Class)] = "custom-trail"
        });

        Assert.That(markup, Does.Contain($"class=\"{expectedClass} custom-trail\""));
    }

    [Test]
    public void BreadcrumbRetainsTheExistingDirectPublicParameterSurface()
    {
        var directParameters = typeof(Breadcrumb)
            .GetProperties(BindingFlags.Instance | BindingFlags.Public | BindingFlags.DeclaredOnly)
            .Where(property => property.GetCustomAttribute<ParameterAttribute>() is not null)
            .Select(property => property.Name)
            .ToArray();

        Assert.That(directParameters, Is.EquivalentTo(new[] { "ChildContent", "Size" }));
    }

    [Test]
    public void BreadcrumbInheritsCommonAttributesAndTooltipWithoutAddingNavigationApi()
    {
        var inheritedParameters = typeof(Breadcrumb)
            .GetProperties(BindingFlags.Instance | BindingFlags.Public)
            .Where(property => property.GetCustomAttribute<ParameterAttribute>() is not null)
            .Select(property => property.Name)
            .ToArray();

        Assert.Multiple(() =>
        {
            Assert.That(inheritedParameters, Does.Contain("AdditionalAttributes"));
            Assert.That(inheritedParameters, Does.Contain("Class"));
            Assert.That(inheritedParameters, Does.Contain("Style"));
            Assert.That(inheritedParameters, Does.Contain("Tooltip"));
            Assert.That(inheritedParameters, Does.Contain("TooltipContent"));
            Assert.That(typeof(Breadcrumb).GetProperty(nameof(Bluent.Core.BluentComponentBase.Id)), Is.Not.Null);
            Assert.That(typeof(Breadcrumb).GetProperty("Items"), Is.Null);
            Assert.That(typeof(Breadcrumb).GetProperty("OnClick"), Is.Null);
            Assert.That(typeof(Breadcrumb).GetProperty("Overflow"), Is.Null);
        });
    }

    private static async Task<string> RenderBreadcrumbAsync(Dictionary<string, object?> parameters)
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
            var component = await renderer.RenderComponentAsync<Breadcrumb>(ParameterView.FromDictionary(parameters));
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
