using Bluent.UI.Components;
using Bluent.UI.Extensions;
using Microsoft.AspNetCore.Components;
using Microsoft.AspNetCore.Components.Web;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Logging.Abstractions;
using System.Reflection;

namespace RegexSampleGeneratorTest;

public sealed class MenuRenderSemanticsTests
{
    [Test]
    public async Task MenuWithBluentButtonTriggerExposesManagedDisclosureAttributes()
    {
        var markup = await RenderMenuAsync(new Dictionary<string, object?>
        {
            [nameof(Menu.Trigger)] = (RenderFragment)(builder =>
            {
                builder.OpenComponent<Button>(0);
                builder.AddAttribute(1, nameof(Button.Text), "File actions");
                builder.CloseComponent();
            }),
            [nameof(Menu.Items)] = MenuItems()
        });

        Assert.Multiple(() =>
        {
            Assert.That(markup, Does.Contain("aria-haspopup=\"menu\""));
            Assert.That(markup, Does.Contain("aria-expanded=\"false\""));
            Assert.That(markup, Does.Contain("aria-controls=\""));
            Assert.That(markup, Does.Contain("File actions"));
            Assert.That(markup, Does.Contain("data-bui-managed-menu-trigger=\"true\""));
        });
    }

    [Test]
    public async Task MenuHostPreservesIdentityStyleAndUnrelatedAttributes()
    {
        var markup = await RenderMenuAsync(new Dictionary<string, object?>
        {
            [nameof(Menu.Trigger)] = (RenderFragment)(builder => builder.AddContent(0, "Trigger")),
            [nameof(Menu.Items)] = MenuItems(),
            [nameof(Menu.Class)] = "custom-menu",
            [nameof(Menu.Style)] = "--custom-token: 1;",
            ["id"] = "file-menu",
            ["data-testid"] = "menu-root",
            ["aria-label"] = "File commands"
        });

        Assert.Multiple(() =>
        {
            Assert.That(markup, Does.Contain("id=\"file-menu\""));
            Assert.That(markup, Does.Contain("bui-menu"));
            Assert.That(markup, Does.Contain("custom-menu"));
            Assert.That(markup, Does.Contain("display: contents;"));
            Assert.That(markup, Does.Contain("--custom-token: 1;"));
            Assert.That(markup, Does.Contain("data-testid=\"menu-root\""));
            Assert.That(markup, Does.Not.Contain("aria-label=\"File commands\""));
        });
    }

    [Test]
    public void MenuRoutesAccessibleNameToMenuListWithoutAddingPublicParameters()
    {
        var explicitLabel = new Menu();
        SetAdditionalAttributes(explicitLabel, new Dictionary<string, object>
        {
            ["aria-label"] = "File commands"
        });

        var labelledBy = new Menu();
        SetAdditionalAttributes(labelledBy, new Dictionary<string, object>
        {
            ["aria-labelledby"] = "file-menu-heading"
        });

        var unnamed = new Menu();

        Assert.Multiple(() =>
        {
            Assert.That(InvokeMenuListLabel(explicitLabel), Is.EqualTo("File commands"));
            Assert.That(InvokeMenuListLabelledBy(labelledBy), Is.EqualTo("file-menu-heading"));
            Assert.That(InvokeMenuListLabel(labelledBy), Is.Null);
            Assert.That(InvokeMenuListLabel(unnamed), Is.EqualTo("Menu"));
            Assert.That(typeof(Menu).GetProperty(nameof(Menu.Trigger))!.PropertyType, Is.EqualTo(typeof(RenderFragment)));
            Assert.That(typeof(Menu).GetProperty(nameof(Menu.Items))!.PropertyType, Is.EqualTo(typeof(RenderFragment)));
            Assert.That(typeof(Menu).GetProperty(nameof(Menu.Placement))!.PropertyType, Is.EqualTo(typeof(Placement)));
            Assert.That(typeof(Menu).GetProperty("Role"), Is.Null);
            Assert.That(typeof(Menu).GetProperty("AccessibleTriggerState"), Is.Null);
        });
    }

    [Test]
    public void MenuDefaultsToBottomPlacementAndKeepsTheOriginalThreeParameters()
    {
        var menu = new Menu();

        Assert.Multiple(() =>
        {
            Assert.That(menu.Placement, Is.EqualTo(Placement.Bottom));
            Assert.That(typeof(Menu).GetProperties(BindingFlags.Instance | BindingFlags.Public)
                .Where(property => property.DeclaringType == typeof(Menu))
                .Select(property => property.Name)
                .OrderBy(name => name), Is.EqualTo(new[] { "Items", "Placement", "Trigger" }));
        });
    }

    [Test]
    public async Task MenuCanUseCustomTriggerContent()
    {
        var markup = await RenderMenuAsync(new Dictionary<string, object?>
        {
            [nameof(Menu.Trigger)] = (RenderFragment)(builder =>
            {
                builder.OpenElement(0, "button");
                builder.AddAttribute(1, "type", "button");
                builder.AddContent(2, "Custom trigger");
                builder.CloseElement();
            }),
            [nameof(Menu.Items)] = MenuItems()
        });

        Assert.That(markup, Does.Contain("Custom trigger"));
    }

    private static void SetAdditionalAttributes(Menu menu, IReadOnlyDictionary<string, object> attributes)
    {
        typeof(BluentUiComponentBase).GetProperty("AdditionalAttributes")!.SetValue(menu, attributes);
    }

    private static string? InvokeMenuListLabel(Menu menu)
        => (string?)typeof(Menu).GetMethod("GetMenuListAriaLabel", BindingFlags.Instance | BindingFlags.NonPublic)!.Invoke(menu, null);

    private static string? InvokeMenuListLabelledBy(Menu menu)
        => (string?)typeof(Menu).GetMethod("GetMenuListAriaLabelledBy", BindingFlags.Instance | BindingFlags.NonPublic)!.Invoke(menu, null);

    private static RenderFragment MenuItems() => builder =>
    {
        builder.OpenComponent<MenuItem>(0);
        builder.AddAttribute(1, nameof(MenuItem.Title), "Open");
        builder.CloseComponent();
    };

    private static Task<string> RenderMenuAsync(Dictionary<string, object?> parameters)
        => RenderAsync<Menu>(parameters);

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
