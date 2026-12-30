using Bluent.UI.Components;
using Bluent.UI.Extensions;
using Microsoft.AspNetCore.Components;
using Microsoft.AspNetCore.Components.Web;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Logging.Abstractions;
using System.Reflection;

namespace RegexSampleGeneratorTest;

public sealed class MenuListRenderSemanticsTests
{
    [Test]
    public async Task MenuListRendersOneNamedMenuWithFallbackAccessibleName()
    {
        var markup = await RenderMenuListAsync(new Dictionary<string, object?>
        {
            [nameof(MenuList.ChildContent)] = MenuItems()
        });

        Assert.Multiple(() =>
        {
            Assert.That(markup, Does.Contain("role=\"menu\""));
            Assert.That(markup, Does.Contain("aria-label=\"Menu\""));
            Assert.That(markup, Does.Contain("bui-menu-list"));
            Assert.That(markup, Does.Contain("Open file"));
        });
    }

    [Test]
    public async Task MenuListKeepsItsSemanticRoleAndCallerAttributes()
    {
        var markup = await RenderMenuListAsync(new Dictionary<string, object?>
        {
            ["role"] = "none",
            ["id"] = "caller-menu-list-id",
            ["class"] = "caller-menu-list-class",
            ["style"] = "display:block",
            ["aria-label"] = "File commands",
            ["data-testid"] = "file-command-list",
            [nameof(MenuList.ChildContent)] = MenuItems()
        });

        Assert.Multiple(() =>
        {
            Assert.That(markup, Does.Contain("id=\"caller-menu-list-id\""));
            Assert.That(markup, Does.Contain("role=\"menu\""));
            Assert.That(markup, Does.Contain("aria-label=\"File commands\""));
            Assert.That(markup, Does.Contain("bui-menu-list caller-menu-list-class"));
            Assert.That(markup, Does.Contain("display:block"));
            Assert.That(markup, Does.Contain("data-testid=\"file-command-list\""));
            Assert.That(markup, Does.Not.Contain("role=\"none\""));
        });
    }

    [Test]
    public async Task MenuListPrefersLabelledByOverLabelAndPreservesChildOrderAndDisabledState()
    {
        var markup = await RenderMenuListAsync(new Dictionary<string, object?>
        {
            ["aria-label"] = "Fallback label",
            ["aria-labelledby"] = "file-menu-heading",
            [nameof(MenuList.ChildContent)] = (RenderFragment)(builder =>
            {
                builder.OpenComponent<MenuItem>(0);
                builder.AddAttribute(1, nameof(MenuItem.Title), "Open file");
                builder.CloseComponent();
                builder.OpenComponent<MenuItem>(2);
                builder.AddAttribute(3, nameof(MenuItem.Title), "Delete file");
                builder.AddAttribute(4, "disabled", true);
                builder.AddAttribute(5, "data-testid", "disabled-delete");
                builder.CloseComponent();
            })
        });

        Assert.Multiple(() =>
        {
            Assert.That(markup, Does.Contain("aria-labelledby=\"file-menu-heading\""));
            Assert.That(markup, Does.Not.Contain("aria-label=\"Fallback label\""));
            Assert.That(markup, Does.Contain("role=\"menuitem\""));
            Assert.That(markup, Does.Contain("aria-disabled=\"true\""));
            Assert.That(markup, Does.Contain("data-testid=\"disabled-delete\""));
            Assert.That(markup.IndexOf("Open file", StringComparison.Ordinal), Is.LessThan(markup.IndexOf("Delete file", StringComparison.Ordinal)));
        });
    }

    [Test]
    public void MenuListKeepsItsSingleExistingPublicParameter()
    {
        Assert.That(
            typeof(MenuList).GetProperties(BindingFlags.Instance | BindingFlags.Public)
                .Where(property => property.DeclaringType == typeof(MenuList))
                .Select(property => property.Name)
                .OrderBy(name => name),
            Is.EqualTo(new[] { "ChildContent" }));
    }

    private static RenderFragment MenuItems() => builder =>
    {
        builder.OpenComponent<MenuItem>(0);
        builder.AddAttribute(1, nameof(MenuItem.Title), "Open file");
        builder.CloseComponent();
    };

    private static Task<string> RenderMenuListAsync(Dictionary<string, object?> parameters)
        => RenderAsync<MenuList>(parameters);

    private static async Task<string> RenderAsync<TComponent>(Dictionary<string, object?> parameters)
        where TComponent : IComponent
    {
        var services = new ServiceCollection();
        services.AddSingleton<ILoggerFactory>(NullLoggerFactory.Instance);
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
}
