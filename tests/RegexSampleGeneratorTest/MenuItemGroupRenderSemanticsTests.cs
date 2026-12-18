using System.Reflection;
using Bluent.UI.Components;
using Bluent.UI.Extensions;
using Microsoft.AspNetCore.Components;
using Microsoft.AspNetCore.Components.Web;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Logging.Abstractions;

namespace RegexSampleGeneratorTest;

public sealed class MenuItemGroupRenderSemanticsTests
{
    [Test]
    public async Task MenuItemGroupExposesNamedGroupAndKeepsChildCommandsInTheGroup()
    {
        var markup = await RenderAsync<MenuItemGroup>(new Dictionary<string, object?>
        {
            [nameof(MenuItemGroup.AdditionalAttributes)] = new Dictionary<string, object>
            {
                ["id"] = "document-commands",
                ["data-testid"] = "document-commands"
            },
            [nameof(MenuItemGroup.Title)] = "Document",
            [nameof(MenuItemGroup.ChildContent)] = Content("New document")
        });

        Assert.Multiple(() =>
        {
            Assert.That(markup, Does.Contain("id=\"document-commands\""));
            Assert.That(markup, Does.Contain("role=\"group\""));
            Assert.That(markup, Does.Contain("aria-labelledby=\"document-commands-title\""));
            Assert.That(markup, Does.Contain("<div id=\"document-commands-title\" class=\"title\">Document</div>"));
            Assert.That(markup, Does.Contain("New document"));
            Assert.That(markup, Does.Contain("data-testid=\"document-commands\""));
            Assert.That(markup, Does.Not.Contain("tabindex="));
            Assert.That(markup, Does.Not.Contain("onclick="));
            Assert.That(markup, Does.Not.Contain("onkeydown="));
        });
    }

    [Test]
    public async Task MenuItemGroupRejectsConflictingOrInteractiveRootAttributes()
    {
        var markup = await RenderAsync<MenuItemGroup>(new Dictionary<string, object?>
        {
            [nameof(MenuItemGroup.AdditionalAttributes)] = new Dictionary<string, object>
            {
                ["id"] = "safe-group-id", ["role"] = "menuitem", ["class"] = "injected-class",
                ["style"] = "display:none", ["aria-label"] = "Conflicting label",
                ["aria-labelledby"] = "external-label", ["aria-hidden"] = "true",
                ["tabindex"] = "0", ["contenteditable"] = "true", ["accesskey"] = "g",
                ["onclick"] = "alert('not allowed')", ["onkeydown"] = "alert('not allowed')",
                ["data-testid"] = "safe-group", ["title"] = "Safe description",
                ["dir"] = "rtl", ["lang"] = "fa", ["aria-describedby"] = "group-help"
            },
            [nameof(MenuItemGroup.Class)] = "consumer-class",
            [nameof(MenuItemGroup.Style)] = "margin-block: 8px",
            [nameof(MenuItemGroup.Title)] = "Ø§Ø³Ù†Ø§Ø¯"
        });

        Assert.Multiple(() =>
        {
            Assert.That(markup, Does.Contain("id=\"safe-group-id\""));
            Assert.That(markup, Does.Contain("role=\"group\""));
            Assert.That(markup, Does.Contain("class=\"item-group consumer-class\""));
            Assert.That(markup, Does.Contain("style=\"margin-block: 8px\""));
            Assert.That(markup, Does.Contain("aria-labelledby=\"safe-group-id-title\""));
            Assert.That(markup, Does.Contain("data-testid=\"safe-group\""));
            Assert.That(markup, Does.Contain("title=\"Safe description\""));
            Assert.That(markup, Does.Contain("dir=\"rtl\""));
            Assert.That(markup, Does.Contain("lang=\"fa\""));
            Assert.That(markup, Does.Contain("aria-describedby=\"group-help\""));
            Assert.That(markup, Does.Not.Contain("role=\"menuitem\""));
            Assert.That(markup, Does.Not.Contain("injected-class"));
            Assert.That(markup, Does.Not.Contain("display:none"));
            Assert.That(markup, Does.Not.Contain("Conflicting label"));
            Assert.That(markup, Does.Not.Contain("external-label"));
            Assert.That(markup, Does.Not.Contain("aria-hidden="));
            Assert.That(markup, Does.Not.Contain("tabindex="));
            Assert.That(markup, Does.Not.Contain("contenteditable="));
            Assert.That(markup, Does.Not.Contain("accesskey="));
            Assert.That(markup, Does.Not.Contain("onclick="));
            Assert.That(markup, Does.Not.Contain("onkeydown="));
        });
    }

    [Test]
    public void MenuItemGroupKeepsItsSourceBackedDirectParameterContract()
    {
        var parameters = typeof(MenuItemGroup).GetProperties(BindingFlags.Instance | BindingFlags.Public)
            .Where(property => property.DeclaringType == typeof(MenuItemGroup))
            .Where(property => property.GetCustomAttribute<ParameterAttribute>() is not null)
            .ToArray();

        Assert.That(parameters.Select(property => property.Name),
            Is.EquivalentTo(new[] { nameof(MenuItemGroup.Title), nameof(MenuItemGroup.ChildContent) }));
        Assert.That(parameters.Single(property => property.Name == nameof(MenuItemGroup.Title))
            .GetCustomAttribute<EditorRequiredAttribute>(), Is.Not.Null);
        Assert.That(parameters.Single(property => property.Name == nameof(MenuItemGroup.ChildContent))
            .PropertyType, Is.EqualTo(typeof(RenderFragment)));
    }

    [Test]
    public async Task MenuItemGroupSupportsAnEmptyOptionalChildFragment()
    {
        var markup = await RenderAsync<MenuItemGroup>(new Dictionary<string, object?>
        {
            [nameof(MenuItemGroup.Title)] = "Empty group"
        });

        Assert.That(markup, Does.Contain("role=\"group\""));
    }

    private static RenderFragment Content(string value) => builder => builder.AddContent(0, value);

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
