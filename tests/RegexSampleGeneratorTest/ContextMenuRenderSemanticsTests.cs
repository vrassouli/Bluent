using Bluent.UI.Components;
using Bluent.UI.Extensions;
using Microsoft.AspNetCore.Components;
using Microsoft.AspNetCore.Components.Web;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Logging.Abstractions;
using System.Reflection;

namespace RegexSampleGeneratorTest;

public sealed class ContextMenuRenderSemanticsTests
{
    [Test]
    public async Task ContextMenuRendersConsumerTargetAndMenuItemsWithoutAddingAWrapperLayout()
    {
        var markup = await RenderContextMenuAsync(new Dictionary<string, object?>
        {
            [nameof(ContextMenu.ChildContent)] = (RenderFragment)(builder =>
            {
                builder.OpenElement(0, "button");
                builder.AddAttribute(1, "type", "button");
                builder.AddContent(2, "Project document");
                builder.CloseElement();
            }),
            [nameof(ContextMenu.Items)] = MenuItems(),
            [nameof(ContextMenu.Class)] = "custom-context-menu",
            [nameof(ContextMenu.Style)] = "--custom-token: 1;",
            ["id"] = "document-context-menu",
            ["data-testid"] = "context-menu-root",
            ["aria-label"] = "Document actions",
            ["dir"] = "rtl"
        });

        Assert.Multiple(() =>
        {
            Assert.That(markup, Does.Contain("id=\"document-context-menu\""));
            Assert.That(markup, Does.Contain("bui-context-menu"));
            Assert.That(markup, Does.Contain("custom-context-menu"));
            Assert.That(markup, Does.Contain("display: contents;"));
            Assert.That(markup, Does.Contain("--custom-token: 1;"));
            Assert.That(markup, Does.Contain("data-testid=\"context-menu-root\""));
            Assert.That(markup, Does.Contain("aria-haspopup=\"menu\""));
            Assert.That(markup, Does.Contain("tabindex=\"-1\""));
            Assert.That(markup, Does.Contain("dir=\"rtl\""));
            Assert.That(markup, Does.Contain("Project document"));
            Assert.That(markup, Does.Not.Contain("aria-label=\"Document actions\""));
        });
    }

    [Test]
    public void ContextMenuRoutesAccessibleNameToMenuListAndFiltersComponentOwnedAttributes()
    {
        var explicitLabel = new ContextMenu();
        SetAdditionalAttributes(explicitLabel, new Dictionary<string, object>
        {
            ["id"] = "caller-id",
            ["class"] = "caller-class",
            ["style"] = "color: red;",
            ["role"] = "presentation",
            ["tabindex"] = "0",
            ["aria-haspopup"] = "dialog",
            ["aria-expanded"] = "true",
            ["aria-controls"] = "caller-controls",
            ["aria-label"] = "Document actions",
            ["aria-labelledby"] = "document-heading",
            ["data-testid"] = "context-menu"
        });

        var labelledBy = new ContextMenu();
        SetAdditionalAttributes(labelledBy, new Dictionary<string, object>
        {
            ["aria-labelledby"] = "document-heading"
        });

        var unnamed = new ContextMenu();

        var attributes = (IEnumerable<KeyValuePair<string, object>>)typeof(ContextMenu)
            .GetMethod("GetContextMenuAttributes", BindingFlags.Instance | BindingFlags.NonPublic)!
            .Invoke(explicitLabel, null)!;

        Assert.Multiple(() =>
        {
            Assert.That(InvokeMenuListLabel(explicitLabel), Is.EqualTo("Document actions"));
            Assert.That(InvokeMenuListLabelledBy(explicitLabel), Is.Null);
            Assert.That(InvokeMenuListLabel(labelledBy), Is.Null);
            Assert.That(InvokeMenuListLabelledBy(labelledBy), Is.EqualTo("document-heading"));
            Assert.That(InvokeMenuListLabel(unnamed), Is.EqualTo("Context menu"));
            Assert.That(attributes.Select(attribute => attribute.Key), Is.EquivalentTo(new[] { "data-testid" }));
        });
    }

    [Test]
    public void ContextMenuExposesOnlyItsTwoNamedContentSlotsAsDirectParameters()
    {
        Assert.That(typeof(ContextMenu).GetProperties(BindingFlags.Instance | BindingFlags.Public)
            .Where(property => property.DeclaringType == typeof(ContextMenu))
            .Select(property => property.Name)
            .OrderBy(name => name),
            Is.EqualTo(new[] { "ChildContent", "Items" }));
        Assert.That(typeof(ContextMenu).GetProperty(nameof(ContextMenu.ChildContent))!.PropertyType,
            Is.EqualTo(typeof(RenderFragment)));
        Assert.That(typeof(ContextMenu).GetProperty(nameof(ContextMenu.Items))!.PropertyType,
            Is.EqualTo(typeof(RenderFragment)));
    }

    private static void SetAdditionalAttributes(ContextMenu contextMenu, IReadOnlyDictionary<string, object> attributes)
    {
        typeof(BluentUiComponentBase).GetProperty("AdditionalAttributes")!.SetValue(contextMenu, attributes);
    }

    private static string? InvokeMenuListLabel(ContextMenu contextMenu)
        => (string?)typeof(ContextMenu).GetMethod("GetMenuListAriaLabel", BindingFlags.Instance | BindingFlags.NonPublic)!.Invoke(contextMenu, null);

    private static string? InvokeMenuListLabelledBy(ContextMenu contextMenu)
        => (string?)typeof(ContextMenu).GetMethod("GetMenuListAriaLabelledBy", BindingFlags.Instance | BindingFlags.NonPublic)!.Invoke(contextMenu, null);

    private static RenderFragment MenuItems() => builder =>
    {
        builder.OpenComponent<MenuItem>(0);
        builder.AddAttribute(1, nameof(MenuItem.Title), "Open");
        builder.CloseComponent();
    };

    private static Task<string> RenderContextMenuAsync(Dictionary<string, object?> parameters)
        => RenderAsync<ContextMenu>(parameters);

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
