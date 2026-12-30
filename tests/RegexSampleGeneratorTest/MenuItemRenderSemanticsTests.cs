using System.Reflection;
using Bluent.UI.Components;
using Bluent.UI.Extensions;
using Microsoft.AspNetCore.Components;
using Microsoft.AspNetCore.Components.Web;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Logging.Abstractions;

namespace RegexSampleGeneratorTest;

public sealed class MenuItemRenderSemanticsTests
{
    [Test]
    public async Task DisabledLeafRemainsFocusableButCannotBecomeNativeLinkOrAcceptStructuralOverrides()
    {
        var attributes = new Dictionary<string, object>
        {
            ["id"] = "disabled-report-command", ["disabled"] = true,
            ["href"] = "/injected-href", ["role"] = "link", ["tabindex"] = "0",
            ["aria-disabled"] = "false", ["aria-checked"] = "true",
            ["aria-haspopup"] = "dialog", ["aria-expanded"] = "true",
            ["aria-controls"] = "injected-surface", ["aria-label"] = "Unavailable report command",
            ["data-testid"] = "disabled-report-command",
            ["onkeydown"] = EventCallback.Factory.Create<KeyboardEventArgs>(this, _ => Task.CompletedTask)
        };

        var markup = await RenderMenuListAsync(MenuItemFragment("Export report", "/reports/export", attributes: attributes));
        Assert.Multiple(() =>
        {
            Assert.That(markup, Does.Contain("id=\"disabled-report-command\""));
            Assert.That(markup, Does.Contain("role=\"menuitem\""));
            Assert.That(markup, Does.Contain("tabindex=\"-1\""));
            Assert.That(markup, Does.Contain("aria-disabled=\"true\""));
            Assert.That(markup, Does.Contain("aria-label=\"Unavailable report command\""));
            Assert.That(markup, Does.Contain("data-testid=\"disabled-report-command\""));
            Assert.That(markup, Does.Contain("Export report"));
            Assert.That(markup, Does.Not.Contain("<a "));
            Assert.That(markup, Does.Not.Contain("href="));
            Assert.That(markup, Does.Not.Contain(" disabled=\""));
            Assert.That(markup, Does.Not.Contain("role=\"link\""));
            Assert.That(markup, Does.Not.Contain("tabindex=\"0\""));
            Assert.That(markup, Does.Not.Contain("aria-disabled=\"false\""));
            Assert.That(markup, Does.Not.Contain("aria-checked="));
            Assert.That(markup, Does.Not.Contain("aria-haspopup=\"dialog\""));
            Assert.That(markup, Does.Not.Contain("aria-expanded=\"true\""));
            Assert.That(markup, Does.Not.Contain("injected-surface"));
            Assert.That(markup, Does.Not.Contain("onkeydown="));
        });
    }

    [Test]
    public async Task EnabledLinkRemainsNativeAnchorAndKeepsSafeConsumerAttributes()
    {
        var markup = await RenderMenuListAsync(MenuItemFragment("Open reports", "/reports", attributes: new Dictionary<string, object>
        {
            ["target"] = "_blank", ["rel"] = "noopener noreferrer",
            ["aria-label"] = "Open reports in a new tab", ["data-testid"] = "reports-link"
        }));
        Assert.Multiple(() =>
        {
            Assert.That(markup, Does.Contain("<a "));
            Assert.That(markup, Does.Contain("href=\"/reports\""));
            Assert.That(markup, Does.Contain("role=\"menuitem\""));
            Assert.That(markup, Does.Contain("tabindex=\"-1\""));
            Assert.That(markup, Does.Contain("target=\"_blank\""));
            Assert.That(markup, Does.Contain("rel=\"noopener noreferrer\""));
            Assert.That(markup, Does.Contain("aria-label=\"Open reports in a new tab\""));
            Assert.That(markup, Does.Contain("data-testid=\"reports-link\""));
            Assert.That(markup, Does.Not.Contain("aria-disabled="));
            Assert.That(markup, Does.Not.Contain(" disabled=\""));
        });
    }

    [Test]
    public async Task DisabledSubmenuTriggerExposesTruthfulAriaAndCannotBeReenabledByCallerAttributes()
    {
        var nestedItems = (RenderFragment)(builder =>
        {
            builder.OpenComponent<MenuList>(0);
            builder.AddAttribute(1, nameof(MenuList.ChildContent), (RenderFragment)(items =>
            {
                items.OpenComponent<MenuItem>(0);
                items.AddAttribute(1, nameof(MenuItem.Title), "Hidden child command");
                items.CloseComponent();
            }));
            builder.CloseComponent();
        });
        var attributes = new Dictionary<string, object>
        {
            ["id"] = "unavailable-submenu", ["disabled"] = true, ["role"] = "button",
            ["tabindex"] = "0", ["aria-disabled"] = "false", ["aria-haspopup"] = "dialog",
            ["aria-expanded"] = "true", ["aria-controls"] = "caller-surface",
            ["href"] = "/injected-href", ["data-testid"] = "unavailable-submenu"
        };
        var markup = await RenderMenuListAsync(MenuItemFragment("Unavailable submenu", childContent: nestedItems, attributes: attributes));
        Assert.Multiple(() =>
        {
            Assert.That(markup, Does.Contain("id=\"unavailable-submenu\""));
            Assert.That(markup, Does.Contain("role=\"menuitem\""));
            Assert.That(markup, Does.Contain("tabindex=\"-1\""));
            Assert.That(markup, Does.Contain("aria-haspopup=\"menu\""));
            Assert.That(markup, Does.Contain("aria-expanded=\"false\""));
            Assert.That(markup, Does.Contain("aria-controls=\"unavailable-submenu_surface\""));
            Assert.That(markup, Does.Contain("aria-disabled=\"true\""));
            Assert.That(markup, Does.Contain("data-testid=\"unavailable-submenu\""));
            Assert.That(markup, Does.Not.Contain(" disabled=\""));
            Assert.That(markup, Does.Not.Contain("role=\"button\""));
            Assert.That(markup, Does.Not.Contain("tabindex=\"0\""));
            Assert.That(markup, Does.Not.Contain("aria-disabled=\"false\""));
            Assert.That(markup, Does.Not.Contain("aria-haspopup=\"dialog\""));
            Assert.That(markup, Does.Not.Contain("aria-expanded=\"true\""));
            Assert.That(markup, Does.Not.Contain("caller-surface"));
            Assert.That(markup, Does.Not.Contain("href="));
        });
    }

    [Test]
    public async Task CheckedRemainsAVisualMarkerAndDataRemainsAConsumerParameter()
    {
        var markup = await RenderMenuListAsync(MenuItemFragment("Pinned command", isChecked: true));
        var data = new object();
        var item = new MenuItem();
        SetParameter(item, nameof(MenuItem.Data), data);
        Assert.Multiple(() =>
        {
            Assert.That(markup, Does.Contain(" checked\""));
            Assert.That(markup, Does.Contain("aria-hidden=\"true\""));
            Assert.That(markup, Does.Not.Contain("aria-checked="));
            Assert.That(markup, Does.Not.Contain("menuitemcheckbox"));
            Assert.That(markup, Does.Not.Contain("menuitemradio"));
            Assert.That(item.Data, Is.SameAs(data));
        });
    }

    [Test]
    public async Task DisabledLeafActivationNeverInvokesConsumerCallback()
    {
        var calls = 0;
        var item = new MenuItem();
        SetParameter(item, nameof(MenuItem.OnClick), EventCallback.Factory.Create(this, () => calls++));
        SetParameter(item, nameof(MenuItem.AdditionalAttributes), new Dictionary<string, object> { ["disabled"] = true });
        await InvokeClickHandlerAsync(item);
        Assert.That(calls, Is.Zero);
    }

    [Test]
    public async Task EnabledLeafActivationInvokesConsumerCallbackOnce()
    {
        var calls = 0;
        var item = new MenuItem();
        SetParameter(item, nameof(MenuItem.OnClick), EventCallback.Factory.Create(this, () => calls++));
        await InvokeClickHandlerAsync(item);
        Assert.That(calls, Is.EqualTo(1));
    }

    [Test]
    public void MenuItemKeepsItsExistingPublicParameterSurface()
    {
        var parameters = typeof(MenuItem).GetProperties(BindingFlags.Instance | BindingFlags.Public)
            .Where(property => property.DeclaringType == typeof(MenuItem) && property.GetCustomAttribute<ParameterAttribute>() is not null)
            .Select(property => property.Name)
            .OrderBy(name => name)
            .ToArray();
        Assert.That(parameters, Is.EqualTo(new[] { "Checked", "ChildContent", "Data", "Href", "Icon", "OnClick", "Title" }));
    }

    private static RenderFragment MenuItemFragment(string title, string? href = null, bool isChecked = false,
        Dictionary<string, object>? attributes = null, RenderFragment? childContent = null) => builder =>
    {
        builder.OpenComponent<MenuItem>(0);
        builder.AddAttribute(1, nameof(MenuItem.Title), title);
        if (href is not null) builder.AddAttribute(2, nameof(MenuItem.Href), href);
        if (isChecked) builder.AddAttribute(3, nameof(MenuItem.Checked), true);
        if (attributes is not null) builder.AddAttribute(4, nameof(MenuItem.AdditionalAttributes), attributes);
        if (childContent is not null) builder.AddAttribute(5, nameof(MenuItem.ChildContent), childContent);
        builder.CloseComponent();
    };

    private static async Task<string> RenderMenuListAsync(RenderFragment items)
    {
        var services = new ServiceCollection();
        services.AddSingleton<ILoggerFactory>(NullLoggerFactory.Instance);
        services.AddBluentUI();
        await using var provider = services.BuildServiceProvider();
        await using var renderer = new HtmlRenderer(provider, provider.GetRequiredService<ILoggerFactory>());
        var markup = string.Empty;
        await renderer.Dispatcher.InvokeAsync(async () =>
        {
            var component = await renderer.RenderComponentAsync<MenuList>(ParameterView.FromDictionary(
                new Dictionary<string, object?> { [nameof(MenuList.ChildContent)] = items }));
            await component.QuiescenceTask;
            markup = component.ToHtmlString();
        });
        return markup;
    }

    private static void SetParameter(MenuItem item, string propertyName, object value)
        => typeof(MenuItem).GetProperty(propertyName, BindingFlags.Instance | BindingFlags.Public)!.SetValue(item, value);

    private static async Task InvokeClickHandlerAsync(MenuItem item)
    {
        var handler = typeof(MenuItem).GetMethod("ClickHandler", BindingFlags.Instance | BindingFlags.NonPublic)!;
        await (Task)handler.Invoke(item, null)!;
    }
}