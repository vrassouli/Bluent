using System.Reflection;
using Bluent.UI.Components;
using Bluent.UI.Extensions;
using Microsoft.AspNetCore.Components;
using Microsoft.AspNetCore.Components.Web;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Logging.Abstractions;

namespace RegexSampleGeneratorTest;

public sealed class MenuDividerRenderSemanticsTests
{
    [Test]
    public async Task MenuDividerIsDecorativeAndCannotBecomeAMenuItemOrKeyboardStop()
    {
        var markup = await RenderMenuDividerAsync(new Dictionary<string, object?>
        {
            ["role"] = "menuitem",
            ["tabindex"] = "0",
            ["aria-hidden"] = "false",
            ["contenteditable"] = "true",
            ["accesskey"] = "d",
            ["onclick"] = "alert('not allowed')",
            ["onkeydown"] = "alert('not allowed')",
            ["data-testid"] = "menu-divider"
        });

        Assert.Multiple(() =>
        {
            Assert.That(markup, Does.Contain("class=\"menu-divider"));
            Assert.That(markup, Does.Contain("aria-hidden=\"true\""));
            Assert.That(markup, Does.Contain("data-testid=\"menu-divider\""));
            Assert.That(markup, Does.Not.Contain("role="));
            Assert.That(markup, Does.Not.Contain("tabindex="));
            Assert.That(markup, Does.Not.Contain("aria-hidden=\"false\""));
            Assert.That(markup, Does.Not.Contain("contenteditable="));
            Assert.That(markup, Does.Not.Contain("accesskey="));
            Assert.That(markup, Does.Not.Contain("onclick="));
            Assert.That(markup, Does.Not.Contain("onkeydown="));
        });
    }

    [Test]
    public async Task MenuDividerPreservesInheritedIdentityStylingAndSafeConsumerAttributes()
    {
        var markup = await RenderAsync<MenuDivider>(new Dictionary<string, object?>
        {
            [nameof(MenuDivider.Class)] = "consumer-divider",
            [nameof(MenuDivider.Style)] = "margin-block: 8px",
            [nameof(MenuDivider.AdditionalAttributes)] = new Dictionary<string, object>
            {
                ["id"] = "document-menu-divider",
                ["title"] = "Visual separation",
                ["data-testid"] = "document-menu-divider"
            }
        });

        Assert.Multiple(() =>
        {
            Assert.That(markup, Does.Contain("id=\"document-menu-divider\""));
            Assert.That(markup, Does.Contain("class=\"menu-divider consumer-divider\""));
            Assert.That(markup, Does.Contain("style=\"margin-block: 8px\""));
            Assert.That(markup, Does.Contain("title=\"Visual separation\""));
            Assert.That(markup, Does.Contain("data-testid=\"document-menu-divider\""));
            Assert.That(markup, Does.Contain("aria-hidden=\"true\""));
        });
    }
    [Test]
    public void MenuDividerDoesNotDeclareItsOwnPublicParameters()
    {
        var parameters = typeof(MenuDivider).GetProperties(BindingFlags.Instance | BindingFlags.Public)
            .Where(property => property.DeclaringType == typeof(MenuDivider))
            .Where(property => property.GetCustomAttribute<ParameterAttribute>() is not null)
            .Select(property => property.Name)
            .ToArray();

        Assert.That(parameters, Is.Empty);
    }

    private static Task<string> RenderMenuDividerAsync(Dictionary<string, object?>? attributes = null)
    {
        var parameters = new Dictionary<string, object?>();
        if (attributes is not null)
            parameters[nameof(MenuDivider.AdditionalAttributes)] = attributes;

        return RenderAsync<MenuDivider>(parameters);
    }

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
