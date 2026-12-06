using Bluent.UI.Components;
using Bluent.UI.Enums;
using Bluent.UI.Extensions;
using Microsoft.AspNetCore.Components;
using Microsoft.AspNetCore.Components.Web;
using Microsoft.AspNetCore.Components.Rendering;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Logging.Abstractions;

namespace RegexSampleGeneratorTest;

public sealed class MenuRenderSemanticsTests
{
    [Test]
    public async Task MenuWithBluentButtonTriggerExposesManagedMenuDisclosureAttributes()
    {
        var markup = await RenderAsync<Menu>(new Dictionary<string, object?>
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
        });
    }

    [Test]
    public async Task MenuListUsesFallbackAccessibleNameWhenCallerDoesNotProvideOne()
    {
        var markup = await RenderMenuListAsync(MenuItems());

        Assert.Multiple(() =>
        {
            Assert.That(markup, Does.Contain("role=\"menu\""));
            Assert.That(markup, Does.Contain("aria-label=\"Menu\""));
            Assert.That(markup, Does.Not.Contain("aria-labelledby="));
        });
    }

    [Test]
    public async Task MenuListHasNamedMenuSemanticsAndPreservesUnrelatedAttributes()
    {
        var markup = await RenderMenuListAsync(MenuItems(), new Dictionary<string, object>
        {
            ["aria-label"] = "Document commands",
            ["data-testid"] = "document-menu"
        });

        Assert.Multiple(() =>
        {
            Assert.That(markup, Does.Contain("role=\"menu\""));
            Assert.That(markup, Does.Contain("aria-label=\"Document commands\""));
            Assert.That(markup, Does.Contain("data-testid=\"document-menu\""));
        });
    }

    [Test]
    public async Task ActionItemKeepsMenuitemRoleAndProtectsComponentOwnedAttributes()
    {
        var markup = await RenderMenuListAsync(builder =>
        {
            builder.OpenComponent<MenuItem>(0);
            builder.AddAttribute(1, nameof(MenuItem.Title), "Open");
            builder.AddAttribute(2, nameof(MenuItem.AdditionalAttributes), new Dictionary<string, object>
            {
                ["role"] = "button",
                ["tabindex"] = "0",
                ["aria-checked"] = "true",
                ["data-command"] = "open"
            });
            builder.CloseComponent();
        });

        Assert.Multiple(() =>
        {
            Assert.That(markup, Does.Contain("role=\"menuitem\""));
            Assert.That(markup, Does.Contain("tabindex=\"-1\""));
            Assert.That(markup, Does.Not.Contain("role=\"button\""));
            Assert.That(markup, Does.Not.Contain("aria-checked=\"true\""));
            Assert.That(markup, Does.Contain("data-command=\"open\""));
        });
    }

    [Test]
    public async Task CheckboxMenuItemExposesCheckedStateAndSelectionIndicator()
    {
        var selected = await RenderMenuListAsync(builder => AddCheckableItem(builder, MenuItemRole.MenuItemCheckbox, true));
        var unselected = await RenderMenuListAsync(builder => AddCheckableItem(builder, MenuItemRole.MenuItemCheckbox, false));

        Assert.Multiple(() =>
        {
            Assert.That(selected, Does.Contain("role=\"menuitemcheckbox\""));
            Assert.That(selected, Does.Contain("aria-checked=\"true\""));
            Assert.That(selected, Does.Contain("bui-icon"));
            Assert.That(unselected, Does.Contain("role=\"menuitemcheckbox\""));
            Assert.That(unselected, Does.Contain("aria-checked=\"false\""));
        });
    }

    [Test]
    public void CheckableMenuItemCannotAlsoOwnASubmenu()
    {
        var exception = Assert.ThrowsAsync<InvalidOperationException>(async () =>
            await RenderMenuListAsync(builder =>
            {
                builder.OpenComponent<MenuItem>(0);
                builder.AddAttribute(1, nameof(MenuItem.Title), "Options");
                builder.AddAttribute(2, nameof(MenuItem.Role), MenuItemRole.MenuItemCheckbox);
                builder.AddAttribute(3, nameof(MenuItem.ChildContent), (RenderFragment)(child => child.AddContent(0, "Nested")));
                builder.CloseComponent();
            }));

        Assert.That(exception!.Message, Does.Contain("submenu"));
    }

    [Test]
    public void CheckableMenuItemCannotAlsoBeALink()
    {
        var exception = Assert.ThrowsAsync<InvalidOperationException>(async () =>
            await RenderMenuListAsync(builder =>
            {
                builder.OpenComponent<MenuItem>(0);
                builder.AddAttribute(1, nameof(MenuItem.Title), "Open website");
                builder.AddAttribute(2, nameof(MenuItem.Role), MenuItemRole.MenuItemRadio);
                builder.AddAttribute(3, nameof(MenuItem.Href), "https://example.com/");
                builder.CloseComponent();
            }));

        Assert.That(exception!.Message, Does.Contain("linked"));
    }

    [Test]
    public async Task RadioMenuItemExposesCheckedStateAndRadioIndicator()
    {
        var selected = await RenderMenuListAsync(builder => AddCheckableItem(builder, MenuItemRole.MenuItemRadio, true));
        var unselected = await RenderMenuListAsync(builder => AddCheckableItem(builder, MenuItemRole.MenuItemRadio, false));

        Assert.Multiple(() =>
        {
            Assert.That(selected, Does.Contain("role=\"menuitemradio\""));
            Assert.That(selected, Does.Contain("aria-checked=\"true\""));
            Assert.That(selected, Does.Contain("radio-indicator"));
            Assert.That(unselected, Does.Contain("role=\"menuitemradio\""));
            Assert.That(unselected, Does.Contain("aria-checked=\"false\""));
        });
    }

    [Test]
    public async Task GroupUsesItsVisibleTitleAsAccessibleName()
    {
        var markup = await RenderAsync<MenuItemGroup>(new Dictionary<string, object?>
        {
            [nameof(MenuItemGroup.Title)] = "File actions",
            [nameof(MenuItemGroup.ChildContent)] = (RenderFragment)(builder =>
            {
                builder.OpenElement(0, "span");
                builder.AddContent(1, "Open");
                builder.CloseElement();
            })
        });

        Assert.Multiple(() =>
        {
            Assert.That(markup, Does.Contain("role=\"group\""));
            Assert.That(markup, Does.Contain("aria-labelledby=\""));
            Assert.That(markup, Does.Contain(">File actions</div>"));
            Assert.That(markup, Does.Contain("Open"));
        });
    }

    [Test]
    public async Task DividerIsAHorizontalNonInteractiveSeparator()
    {
        var markup = await RenderAsync<MenuDivider>(new Dictionary<string, object?>());

        Assert.Multiple(() =>
        {
            Assert.That(markup, Does.Contain("role=\"separator\""));
            Assert.That(markup, Does.Contain("aria-orientation=\"horizontal\""));
            Assert.That(markup, Does.Contain("class=\"menu-divider"));
            Assert.That(markup, Does.Not.Contain("tabindex="));
        });
    }

    [Test]
    public void PublicSelectionApiIsAdditiveAndRetainsExistingParameters()
    {
        Assert.Multiple(() =>
        {
            Assert.That(typeof(MenuItem).GetProperty(nameof(MenuItem.Title))!.PropertyType, Is.EqualTo(typeof(string)));
            Assert.That(typeof(MenuItem).GetProperty(nameof(MenuItem.OnClick))!.PropertyType, Is.EqualTo(typeof(EventCallback)));
            Assert.That(typeof(MenuItem).GetProperty(nameof(MenuItem.Checked))!.PropertyType, Is.EqualTo(typeof(bool)));
            Assert.That(typeof(MenuItem).GetProperty(nameof(MenuItem.CheckedChanged))!.PropertyType, Is.EqualTo(typeof(EventCallback<bool>)));
            Assert.That(typeof(MenuItem).GetProperty(nameof(MenuItem.Role))!.PropertyType, Is.EqualTo(typeof(MenuItemRole)));
            Assert.That(Enum.GetNames<MenuItemRole>(), Is.EqualTo(new[] { "MenuItem", "MenuItemCheckbox", "MenuItemRadio" }));
            Assert.That(typeof(MenuItem).GetProperty(nameof(MenuItem.Href))!.PropertyType, Is.EqualTo(typeof(string)));
            Assert.That(typeof(MenuItem).GetProperty(nameof(MenuItem.ChildContent))!.PropertyType, Is.EqualTo(typeof(RenderFragment)));
        });
    }

    private static RenderFragment MenuItems() => builder =>
    {
        builder.OpenComponent<MenuItem>(0);
        builder.AddAttribute(1, nameof(MenuItem.Title), "Open");
        builder.CloseComponent();
    };

    private static void AddCheckableItem(RenderTreeBuilder builder, MenuItemRole role, bool isChecked)
    {
        builder.OpenComponent<MenuItem>(0);
        builder.AddAttribute(1, nameof(MenuItem.Title), "Show rulers");
        builder.AddAttribute(2, nameof(MenuItem.Role), role);
        builder.AddAttribute(3, nameof(MenuItem.Checked), isChecked);
        builder.CloseComponent();
    }

    private static Task<string> RenderMenuListAsync(RenderFragment content, IReadOnlyDictionary<string, object>? attributes = null)
        => RenderAsync<MenuList>(new Dictionary<string, object?>
        {
            [nameof(MenuList.ChildContent)] = content,
            [nameof(MenuList.AdditionalAttributes)] = attributes
        });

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
