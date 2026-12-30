using System.Collections.Generic;
using System.Linq;
using System.Reflection;
using System.Text.RegularExpressions;
using System.Threading.Tasks;
using Bluent.UI.Components;
using Bluent.UI.Components.OverflowComponent;
using Bluent.UI.Components.ToolbarComponent;
using Bluent.UI.Extensions;
using Microsoft.AspNetCore.Components;
using Microsoft.AspNetCore.Components.Web;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Logging.Abstractions;
using NUnit.Framework;

namespace RegexSampleGeneratorTest;

public sealed class ToolbarButtonItemContractTests
{
    [Test]
    public void KeepsTheSourceBackedStandalonePublicApi()
    {
        var componentType = typeof(ToolbarButtonItem);
        var directParameters = componentType.GetProperties(BindingFlags.Instance | BindingFlags.Public | BindingFlags.DeclaredOnly)
            .Where(property => property.GetCustomAttribute<ParameterAttribute>() is not null)
            .Select(property => property.Name).OrderBy(name => name).ToArray();

        Assert.Multiple(() =>
        {
            Assert.That(componentType.IsPublic, Is.True);
            Assert.That(componentType.IsAbstract, Is.False);
            Assert.That(componentType.Namespace, Is.EqualTo("Bluent.UI.Components.ToolbarComponent"));
            Assert.That(componentType.BaseType, Is.EqualTo(typeof(BluentUiComponentBase)));
            Assert.That(componentType.IsAssignableTo(typeof(OverflowItemComponentBase)), Is.False);
            Assert.That(directParameters, Is.EqualTo(new[] { "Appearance", "Dropdown", "Icon", "MenuLabel", "OnClick", "Text" }));
            Assert.That(componentType.GetProperty(nameof(ToolbarButtonItem.Appearance))!.PropertyType, Is.EqualTo(typeof(ToolbarButtonAppearance)));
            Assert.That(componentType.GetProperty(nameof(ToolbarButtonItem.Dropdown))!.PropertyType, Is.EqualTo(typeof(RenderFragment)));
            Assert.That(componentType.GetProperty(nameof(ToolbarButtonItem.MenuLabel))!.PropertyType, Is.EqualTo(typeof(string)));
        });
    }

    [Test]
    public async Task SimpleCommandRendersNativeButtonAndPreservesConsumerAttributes()
    {
        var markup = await RenderAsync(new Dictionary<string, object?>
        {
            [nameof(ToolbarButtonItem.Text)] = "Save changes",
            [nameof(ToolbarButtonItem.Appearance)] = ToolbarButtonAppearance.Primary,
            [nameof(ToolbarButtonItem.OnClick)] = EventCallback.Factory.Create(this, () => { }),
            [nameof(ToolbarButtonItem.Class)] = "consumer-command",
            [nameof(ToolbarButtonItem.Style)] = "margin-inline-start: 8px",
            [nameof(ToolbarButtonItem.AdditionalAttributes)] = new Dictionary<string, object?>
            {
                ["id"] = "save-command", ["aria-label"] = "Save changes", ["data-testid"] = "save-command"
            }
        });

        Assert.Multiple(() =>
        {
            Assert.That(markup, Does.Contain("<button"));
            Assert.That(markup, Does.Contain("id=\"save-command\""));
            Assert.That(markup, Does.Contain("aria-label=\"Save changes\""));
            Assert.That(markup, Does.Contain("data-testid=\"save-command\""));
            Assert.That(markup, Does.Contain("class=\"bui-toolbar-button toolbar-button primary consumer-command\""));
            Assert.That(markup, Does.Contain("margin-inline-start: 8px"));
            Assert.That(markup, Does.Contain("Save changes"));
            Assert.That(markup, Does.Not.Contain("role=\"toolbar\""));
            Assert.That(markup, Does.Not.Contain("tabindex="));
        });
    }

    [Test]
    public async Task MenuLabelRemainsACompatibilityParameterWithoutInventedRenderSemantics()
    {
        var markup = await RenderAsync(new Dictionary<string, object?>
        {
            [nameof(ToolbarButtonItem.Text)] = "",
            [nameof(ToolbarButtonItem.MenuLabel)] = "Open actions"
        });

        Assert.Multiple(() =>
        {
            Assert.That(markup, Does.Contain("<button"));
            Assert.That(markup, Does.Not.Contain("aria-label="));
            Assert.That(markup, Does.Not.Contain("Open actions"));
        });
    }

    [Test]
    public async Task DropdownOnlyUsesTheButtonAsPopoverTriggerWithoutInventingMenuLabelSemantics()
    {
        var markup = await RenderAsync(new Dictionary<string, object?>
        {
            [nameof(ToolbarButtonItem.Text)] = "",
            [nameof(ToolbarButtonItem.Dropdown)] = Fragment("New record"),
            [nameof(ToolbarButtonItem.MenuLabel)] = "Insert menu",
            [nameof(ToolbarButtonItem.AdditionalAttributes)] = new Dictionary<string, object?>
            {
                ["id"] = "insert-trigger"
            }
        });

        Assert.Multiple(() =>
        {
            Assert.That(markup, Does.Contain("id=\"insert-trigger\""));
            Assert.That(markup, Does.Not.Contain("aria-label="));
            Assert.That(markup, Does.Contain("dropdown-icon"));
            Assert.That(markup, Does.Contain("bui-toolbar-button toolbar-button"));
            Assert.That(markup, Does.Not.Contain("role=\"menu\""));
        });
    }

    [Test]
    public async Task SplitCommandKeepsUniqueIdAndLeavesMenuLabelWithoutInventedAccessibleNameSemantics()
    {
        var callerAttributes = new Dictionary<string, object?>
        {
            ["id"] = "publish-command",
            ["aria-label"] = "Publish now",
            ["data-testid"] = "publish-command"
        };

        var markup = await RenderAsync(new Dictionary<string, object?>
        {
            [nameof(ToolbarButtonItem.Text)] = "Publish",
            [nameof(ToolbarButtonItem.MenuLabel)] = "Publish options",
            [nameof(ToolbarButtonItem.Dropdown)] = Fragment("Publish options content"),
            [nameof(ToolbarButtonItem.OnClick)] = EventCallback.Factory.Create(this, () => { }),
            [nameof(ToolbarButtonItem.AdditionalAttributes)] = callerAttributes
        });

        var primaryButtonIndex = markup.IndexOf("<button", System.StringComparison.Ordinal);
        var triggerButtonIndex = markup.IndexOf("<button", primaryButtonIndex + 1, System.StringComparison.Ordinal);
        var primaryButton = markup.Substring(primaryButtonIndex, triggerButtonIndex - primaryButtonIndex);
        var triggerButton = markup.Substring(triggerButtonIndex);

        Assert.Multiple(() =>
        {
            Assert.That(markup, Does.Contain("bui-toolbar-button-group"));
            Assert.That(primaryButton, Does.Contain("class=\"bui-toolbar-button toolbar-button "));
            Assert.That(triggerButton, Does.Contain("class=\"bui-toolbar-button toolbar-button  dropdown-button"));
            Assert.That(primaryButton, Does.Contain("aria-label=\"Publish now\""));
            Assert.That(primaryButton, Does.Contain("data-testid=\"publish-command\""));
            Assert.That(primaryButton, Does.Not.Contain(" id=\"publish-command\""));
            Assert.That(triggerButton, Does.Contain("dropdown-button"));
            Assert.That(triggerButton, Does.Contain("id=\"publish-command\""));
            Assert.That(triggerButton, Does.Not.Contain("aria-label="));
            Assert.That(Regex.Matches(markup, "\\sid=\\\"publish-command\\\"").Count, Is.EqualTo(1));
            Assert.That(callerAttributes.ContainsKey("id"), Is.True, "The component must not mutate the consumer's attribute dictionary.");
            Assert.That(markup, Does.Not.Contain("role=\"menu\""));
        });
    }

    [TestCase(true, true)]
    [TestCase("true", true)]
    [TestCase("false", true)]
    [TestCase(false, false)]
    [TestCase(null, false)]
    public async Task SplitDropdownTriggerMirrorsNativeDisabledAttribute(object? disabledValue, bool expectedDisabled)
    {
        var markup = await RenderAsync(new Dictionary<string, object?>
        {
            [nameof(ToolbarButtonItem.Text)] = "Publish",
            [nameof(ToolbarButtonItem.Dropdown)] = Fragment("Publish options"),
            [nameof(ToolbarButtonItem.OnClick)] = EventCallback.Factory.Create(this, () => { }),
            [nameof(ToolbarButtonItem.AdditionalAttributes)] = new Dictionary<string, object?>
            {
                ["disabled"] = disabledValue
            }
        });

        var firstButtonIndex = markup.IndexOf("<button", System.StringComparison.Ordinal);
        var triggerButtonIndex = markup.IndexOf("<button", firstButtonIndex + 1, System.StringComparison.Ordinal);
        var primaryButton = markup.Substring(firstButtonIndex, triggerButtonIndex - firstButtonIndex);
        var triggerButton = markup.Substring(triggerButtonIndex);

        Assert.Multiple(() =>
        {
            Assert.That(primaryButton.Contains(" disabled"), Is.EqualTo(expectedDisabled), markup);
            Assert.That(triggerButton.Contains(" disabled"), Is.EqualTo(expectedDisabled), markup);
        });
    }

    private static RenderFragment Fragment(string content) => builder => builder.AddContent(0, content);

    private static async Task<string> RenderAsync(Dictionary<string, object?> parameters)
    {
        await using var services = CreateServices();
        await using var renderer = new HtmlRenderer(services, services.GetRequiredService<ILoggerFactory>());
        var markup = string.Empty;
        await renderer.Dispatcher.InvokeAsync(async () =>
        {
            var component = await renderer.RenderComponentAsync<ToolbarButtonItem>(ParameterView.FromDictionary(parameters));
            await component.QuiescenceTask;
            markup = component.ToHtmlString();
        });
        return markup;
    }

    private static ServiceProvider CreateServices()
    {
        var services = new ServiceCollection();
        services.AddSingleton<ILoggerFactory>(NullLoggerFactory.Instance);
        services.AddBluentUI();
        return services.BuildServiceProvider();
    }
}
