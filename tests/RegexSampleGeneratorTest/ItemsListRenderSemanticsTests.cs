using System.Reflection;
using System.Text.RegularExpressions;
using Bluent.Core;
using Bluent.UI.Components;
using Bluent.UI.Extensions;
using Microsoft.AspNetCore.Components;
using Microsoft.AspNetCore.Components.Web;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Logging.Abstractions;
using Microsoft.JSInterop;

namespace RegexSampleGeneratorTest;

public sealed class ItemsListRenderSemanticsTests
{
    [Test]
    public async Task SingleSelectionUsesNamedListboxWithRovingNativeOptions()
    {
        var markup = await RenderItemsListAsync(ListItems(("Invoices", true), ("Payments", false)));
        var options = Regex.Matches(markup, @"<div[^>]*role=""option""[^>]*>")
            .Select(match => match.Value).ToArray();

        Assert.Multiple(() =>
        {
            Assert.That(markup, Does.Contain(@"role=""listbox"""));
            Assert.That(markup, Does.Not.Contain("aria-multiselectable"));
            Assert.That(options, Has.Length.EqualTo(2));
            Assert.That(options[0], Does.Contain(@"aria-selected=""true"""));
            Assert.That(options[0], Does.Contain(@"tabindex=""0"""));
            Assert.That(options[1], Does.Contain(@"aria-selected=""false"""));
            Assert.That(options[1], Does.Contain(@"tabindex=""-1"""));
            Assert.That(markup, Does.Contain("Invoices"));
            Assert.That(markup, Does.Contain("Payments"));
        });
    }

    [Test]
    public async Task MultipleSelectionUsesDecorativeMarkersWithoutNestedCheckboxes()
    {
        var markup = await RenderItemsListAsync(
            ListItems(("Invoices", true), ("Payments", false)),
            new Dictionary<string, object?>
            {
                [nameof(ItemsList.SelectionMode)] = SelectionMode.Multiple
            });
        var options = Regex.Matches(markup, @"<div[^>]*role=""option""[^>]*>")
            .Select(match => match.Value).ToArray();

        Assert.Multiple(() =>
        {
            Assert.That(markup, Does.Contain(@"role=""listbox"""));
            Assert.That(markup, Does.Contain(@"aria-multiselectable=""true"""));
            Assert.That(options, Has.Length.EqualTo(2));
            Assert.That(Regex.Matches(markup, @"class=""selector""").Count, Is.EqualTo(2));
            Assert.That(markup, Does.Contain(@"class=""bui-list-option-check"""));
            Assert.That(markup, Does.Contain(@"aria-hidden=""true"""));
            Assert.That(markup, Does.Not.Contain("<input"));
            Assert.That(markup, Does.Not.Contain(@"role=""checkbox"""));
        });
    }

    [Test]
    public async Task HrefItemsUseNativeListNavigationAndCurrentRoute()
    {
        var content = (RenderFragment)(builder =>
        {
            builder.OpenComponent<ListItem>(0);
            builder.AddAttribute(1, nameof(ListItem.Text), "Lists");
            builder.AddAttribute(2, nameof(ListItem.Href), "/components/lists");
            builder.CloseComponent();
            builder.OpenComponent<ListItem>(3);
            builder.AddAttribute(4, nameof(ListItem.Text), "Buttons");
            builder.AddAttribute(5, nameof(ListItem.Href), "/components/buttons");
            builder.CloseComponent();
        });

        var markup = await RenderItemsListAsync(content);
        Assert.Multiple(() =>
        {
            Assert.That(markup, Does.Contain("<ul"));
            Assert.That(markup, Does.Contain(@"role=""list"""));
            Assert.That(markup, Does.Contain("<li"));
            Assert.That(markup, Does.Contain("<a"));
            Assert.That(markup, Does.Contain(@"href=""/components/lists"""));
            Assert.That(markup, Does.Contain(@"aria-current=""page"""));
            Assert.That(markup, Does.Not.Contain(@"role=""listbox"""));
            Assert.That(markup, Does.Not.Contain(@"role=""option"""));
        });
    }

    [Test]
    public async Task NoneModeUsesListSemanticsAndNativeActionButtons()
    {
        var content = (RenderFragment)(builder =>
        {
            builder.OpenComponent<ListItem>(0);
            builder.AddAttribute(1, nameof(ListItem.Text), "Refresh");
            builder.AddAttribute(2, nameof(ListItem.OnClick), EventCallback.Factory.Create(this, () => { }));
            builder.CloseComponent();
            builder.OpenComponent<ListItem>(3);
            builder.AddAttribute(4, nameof(ListItem.Text), "Last updated");
            builder.CloseComponent();
        });

        var markup = await RenderItemsListAsync(content, new Dictionary<string, object?>
        {
            [nameof(ItemsList.SelectionMode)] = SelectionMode.None
        });
        Assert.Multiple(() =>
        {
            Assert.That(markup, Does.Contain("<ul"));
            Assert.That(markup, Does.Contain(@"role=""list"""));
            Assert.That(markup, Does.Contain("<li"));
            Assert.That(markup, Does.Contain("<button"));
            Assert.That(markup, Does.Contain("Refresh"));
            Assert.That(markup, Does.Contain("Last updated"));
            Assert.That(markup, Does.Not.Contain(@"role=""listbox"""));
        });
    }

    [Test]
    public async Task LegacyPresentationCompositionKeepsItsExistingContainerAndChildMarkup()
    {
        var markup = await RenderItemsListAsync(
            ListItems(("Option one", true)),
            new Dictionary<string, object?>
            {
                [nameof(ItemsList.AdditionalAttributes)] = new Dictionary<string, object>
                {
                    ["role"] = "presentation",
                    ["data-testid"] = "dropdown-options"
                }
            });
        Assert.Multiple(() =>
        {
            Assert.That(markup, Does.Contain(@"role=""presentation"""));
            Assert.That(markup, Does.Contain(@"data-testid=""dropdown-options"""));
            Assert.That(markup, Does.Not.Contain(@"role=""option"""));
            Assert.That(markup, Does.Not.Contain("aria-selected"));
            Assert.That(markup, Does.Not.Contain("<ul"));
            Assert.That(markup, Does.Not.Contain(@"role=""listbox"""));
        });
    }

    [Test]
    public async Task CallerCanNameTheCompositeAndPassThroughDataAttributes()
    {
        var markup = await RenderItemsListAsync(
            ListItems(("Invoices", false)),
            new Dictionary<string, object?>
            {
                [nameof(ItemsList.AdditionalAttributes)] = new Dictionary<string, object>
                {
                    ["aria-label"] = "Workspace documents",
                    ["data-testid"] = "workspace-list"
                }
            });
        Assert.Multiple(() =>
        {
            Assert.That(markup, Does.Contain(@"aria-label=""Workspace documents"""));
            Assert.That(markup, Does.Contain(@"data-testid=""workspace-list"""));
            Assert.That(markup, Does.Contain(@"role=""listbox"""));
        });
    }

    [Test]
    public void ItemsListAndListItemExposeTheirApprovedPublicParameterSurfaces()
    {
        Assert.Multiple(() =>
        {
            Assert.That(GetDirectParameters(typeof(ItemsList)), Is.EqualTo(new[]
            {
                "ChildContent", "SelectedItemsChanged", "SelectionMode"
            }));
            Assert.That(GetDirectParameters(typeof(ListItem)), Is.EqualTo(new[]
            {
                "Appearance", "ChildContent", "Data", "Href", "Icon", "Match", "OnClick",
                "Selected", "SelectedChanged", "Size", "Text"
            }));
        });
    }

    private static string[] GetDirectParameters(Type componentType) =>
        componentType.GetProperties(BindingFlags.Instance | BindingFlags.Public)
            .Where(property => property.DeclaringType == componentType &&
                               property.GetCustomAttribute<ParameterAttribute>() is not null)
            .Select(property => property.Name)
            .OrderBy(name => name)
            .ToArray();

    private static RenderFragment ListItems(params (string Text, bool Selected)[] items) => builder =>
    {
        var sequence = 0;
        foreach (var item in items)
        {
            builder.OpenComponent<ListItem>(sequence++);
            builder.AddAttribute(sequence++, nameof(ListItem.Text), item.Text);
            builder.AddAttribute(sequence++, nameof(ListItem.Selected), item.Selected);
            builder.CloseComponent();
        }
    };

    private static async Task<string> RenderItemsListAsync(
        RenderFragment childContent,
        Dictionary<string, object?>? additionalParameters = null)
    {
        var services = new ServiceCollection();
        services.AddSingleton<ILoggerFactory>(NullLoggerFactory.Instance);
        services.AddSingleton<NavigationManager, TestNavigationManager>();
        services.AddSingleton<IJSRuntime, TestJsRuntime>();
        services.AddBluentUI();
        await using var provider = services.BuildServiceProvider();
        await using var renderer = new HtmlRenderer(provider, provider.GetRequiredService<ILoggerFactory>());

        var parameters = additionalParameters is null
            ? new Dictionary<string, object?>()
            : new Dictionary<string, object?>(additionalParameters);
        parameters[nameof(ItemsList.ChildContent)] = childContent;

        var markup = string.Empty;
        await renderer.Dispatcher.InvokeAsync(async () =>
        {
            var component = await renderer.RenderComponentAsync<ItemsList>(ParameterView.FromDictionary(parameters));
            await component.QuiescenceTask;
            markup = component.ToHtmlString();
        });

        return markup;
    }

    private sealed class TestNavigationManager : NavigationManager
    {
        public TestNavigationManager()
        {
            Initialize("http://localhost/", "http://localhost/components/lists");
        }

        protected override void NavigateToCore(string uri, bool forceLoad)
            => Uri = ToAbsoluteUri(uri).ToString();
    }

    private sealed class TestJsRuntime : IJSRuntime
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
