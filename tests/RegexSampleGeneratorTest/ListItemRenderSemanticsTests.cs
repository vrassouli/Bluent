using System.Reflection;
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

public sealed class ListItemRenderSemanticsTests
{
    [Test]
    public async Task DisabledNavigationItemDoesNotExposeAnActiveHyperlink()
    {
        var markup = await RenderItemAsync(
            new Dictionary<string, object?>
            {
                [nameof(ListItem.Text)] = "Unavailable reports",
                [nameof(ListItem.Href)] = "/reports"
            },
            new Dictionary<string, object>
            {
                ["disabled"] = true,
                ["aria-label"] = "Reports are unavailable",
                ["data-testid"] = "disabled-reports"
            });

        Assert.Multiple(() =>
        {
            Assert.That(markup, Does.Contain("role=\"link\""));
            Assert.That(markup, Does.Contain("aria-disabled=\"true\""));
            Assert.That(markup, Does.Contain("tabindex=\"-1\""));
            Assert.That(markup, Does.Contain("aria-label=\"Reports are unavailable\""));
            Assert.That(markup, Does.Contain("data-testid=\"disabled-reports\""));
            Assert.That(markup, Does.Not.Contain("href="));
            Assert.That(markup, Does.Not.Contain("onclick"));
        });
    }

    [Test]
    public async Task HtmlBooleanDisabledStringIsRecognizedAsDisabled()
    {
        var markup = await RenderItemAsync(
            new Dictionary<string, object?>
            {
                [nameof(ListItem.Text)] = "Archived",
                [nameof(ListItem.Href)] = "/archive"
            },
            new Dictionary<string, object>
            {
                ["disabled"] = "disabled"
            });

        Assert.Multiple(() =>
        {
            Assert.That(markup, Does.Contain("aria-disabled=\"true\""));
            Assert.That(markup, Does.Not.Contain("href="));
        });
    }

    [Test]
    public async Task ExplicitFalseDisabledAttributeKeepsNativeNavigationEnabled()
    {
        var markup = await RenderItemAsync(
            new Dictionary<string, object?>
            {
                [nameof(ListItem.Text)] = "Reports",
                [nameof(ListItem.Href)] = "/reports"
            },
            new Dictionary<string, object>
            {
                ["disabled"] = false
            });

        Assert.Multiple(() =>
        {
            Assert.That(markup, Does.Contain("href=\"/reports\""));
            Assert.That(markup, Does.Not.Contain("aria-disabled"));
        });
    }

    [Test]
    public async Task NavigationItemUsesNativeAnchorAndCurrentRouteState()
    {
        var markup = await RenderItemAsync(new Dictionary<string, object?>
        {
            [nameof(ListItem.Text)] = "List items",
            [nameof(ListItem.Href)] = "/components/list-items"
        });

        Assert.Multiple(() =>
        {
            Assert.That(markup, Does.Contain("<ul"));
            Assert.That(markup, Does.Contain("<li"));
            Assert.That(markup, Does.Contain("<a"));
            Assert.That(markup, Does.Contain("href=\"/components/list-items\""));
            Assert.That(markup, Does.Contain("aria-current=\"page\""));
            Assert.That(markup, Does.Not.Contain("role=\"option\""));
        });
    }

    [Test]
    public async Task ActionItemUsesNativeButtonAndForwardsItsAccessibleName()
    {
        var markup = await RenderItemAsync(
            new Dictionary<string, object?>
            {
                [nameof(ListItem.Text)] = "Refresh",
                [nameof(ListItem.OnClick)] = EventCallback.Factory.Create(this, () => { })
            },
            new Dictionary<string, object>
            {
                ["aria-label"] = "Refresh data",
                ["data-testid"] = "refresh-action"
            });

        Assert.Multiple(() =>
        {
            Assert.That(markup, Does.Contain("<button"));
            Assert.That(markup, Does.Contain("type=\"button\""));
            Assert.That(markup, Does.Contain("aria-label=\"Refresh data\""));
            Assert.That(markup, Does.Contain("data-testid=\"refresh-action\""));
            Assert.That(markup, Does.Not.Contain("<a"));
        });
    }

    [Test]
    public async Task StaticItemDoesNotCreateAnUnnecessaryTabStop()
    {
        var markup = await RenderItemAsync(new Dictionary<string, object?>
        {
            [nameof(ListItem.Text)] = "Last synchronized"
        });

        Assert.Multiple(() =>
        {
            Assert.That(markup, Does.Contain("<li"));
            Assert.That(markup, Does.Contain("Last synchronized"));
            Assert.That(markup, Does.Not.Contain("<button"));
            Assert.That(markup, Does.Not.Contain("<a"));
            Assert.That(markup, Does.Not.Contain("tabindex="));
        });
    }

    [Test]
    public async Task ChildContentRemainsPresentationalAndOverridesTextFallback()
    {
        var childContent = (RenderFragment)(builder => builder.AddContent(0, "Custom item content"));
        var markup = await RenderItemAsync(new Dictionary<string, object?>
        {
            [nameof(ListItem.Text)] = "Fallback text",
            [nameof(ListItem.ChildContent)] = childContent
        });

        Assert.Multiple(() =>
        {
            Assert.That(markup, Does.Contain("Custom item content"));
            Assert.That(markup, Does.Not.Contain("Fallback text"));
        });
    }

    [Test]
    public void ListItemExposesItsScopedPresentationParameters()
    {
        var parameters = typeof(ListItem)
            .GetProperties(BindingFlags.Instance | BindingFlags.Public)
            .Where(property =>
                property.DeclaringType == typeof(ListItem) &&
                property.GetCustomAttribute<ParameterAttribute>() is not null)
            .Select(property => property.Name)
            .OrderBy(name => name)
            .ToArray();

        Assert.That(parameters, Is.EqualTo(new[]
        {
            "Appearance", "ChildContent", "Data", "Href", "Icon", "Match", "OnClick",
            "Selected", "SelectedChanged", "Size", "Text"
        }));
    }


    [Test]
    public async Task ListItemAppliesNonDefaultSizeAndAppearanceClasses()
    {
        var markup = await RenderItemAsync(new Dictionary<string, object?>
        {
            [nameof(ListItem.Text)] = "Compact outlined item",
            [nameof(ListItem.Size)] = ListItemSize.Small,
            [nameof(ListItem.Appearance)] = ListItemAppearance.Outlined
        });

        Assert.That(markup, Does.Contain("class=\"listitem small outlined"));
    }

    [Test]
    public async Task ListItemUsesMediumStandardAsItsDefaultPresentation()
    {
        var markup = await RenderItemAsync(new Dictionary<string, object?>
        {
            [nameof(ListItem.Text)] = "Default item"
        });

        Assert.That(markup, Does.Contain("class=\"listitem "));
        Assert.That(markup, Does.Not.Contain("small"));
        Assert.That(markup, Does.Not.Contain("large"));
        Assert.That(markup, Does.Not.Contain("subtle"));
        Assert.That(markup, Does.Not.Contain("outlined"));
    }

    [Test]
    public async Task ListItemAppliesLargeSubtlePresentationClasses()
    {
        var markup = await RenderItemAsync(new Dictionary<string, object?>
        {
            [nameof(ListItem.Text)] = "Large subtle item",
            [nameof(ListItem.Size)] = ListItemSize.Large,
            [nameof(ListItem.Appearance)] = ListItemAppearance.Subtle
        });

        Assert.That(markup, Does.Contain("class=\"listitem large subtle"));
    }

    [Test]
    public async Task DisabledSelectionItemIsAriaDisabledAndExcludedFromRovingFocus()
    {
        var markup = await RenderItemAsync(
            new Dictionary<string, object?> { [nameof(ListItem.Text)] = "Unavailable option" },
            new Dictionary<string, object> { ["disabled"] = true },
            SelectionMode.Single);

        Assert.Multiple(() =>
        {
            Assert.That(markup, Does.Contain("role=\"option\""));
            Assert.That(markup, Does.Contain("aria-disabled=\"true\""));
            Assert.That(markup, Does.Contain("tabindex=\"-1\""));
            Assert.That(markup, Does.Not.Contain(" disabled"));
        });
    }

    [Test]
    public async Task DisabledActionItemKeepsNativeButtonDisabledAttribute()
    {
        var markup = await RenderItemAsync(
            new Dictionary<string, object?>
            {
                [nameof(ListItem.Text)] = "Unavailable action",
                [nameof(ListItem.OnClick)] = EventCallback.Factory.Create(this, () => { })
            },
            new Dictionary<string, object> { ["disabled"] = true });

        Assert.That(markup, Does.Contain("<button"));
        Assert.That(markup, Does.Contain(" disabled"));
    }

    [Test]
    public async Task DisabledActionItemDoesNotInvokeItsCallback()
    {
        var invoked = false;
        var item = new ListItem();
        typeof(ListItem).GetProperty(nameof(ListItem.AdditionalAttributes))!.SetValue(
            item, new Dictionary<string, object> { ["disabled"] = true });
        typeof(ListItem).GetProperty(nameof(ListItem.OnClick))!.SetValue(
            item, EventCallback.Factory.Create(this, () => invoked = true));
        var clickHandler = typeof(ListItem).GetMethod("ClickHandler", BindingFlags.Instance | BindingFlags.NonPublic);

        Assert.That(clickHandler, Is.Not.Null);
        await (Task)clickHandler!.Invoke(item, null)!;

        Assert.That(invoked, Is.False);
    }

    [Test]
    public async Task NullDisabledAttributeDoesNotDisableASelectionItem()
    {
        var markup = await RenderItemAsync(
            new Dictionary<string, object?> { [nameof(ListItem.Text)] = "Available option" },
            new Dictionary<string, object> { ["disabled"] = null! },
            SelectionMode.Single);

        Assert.That(markup, Does.Not.Contain("aria-disabled=\"true\""));
        Assert.That(markup, Does.Contain("tabindex=\"0\""));
    }
    private static async Task<string> RenderItemAsync(
        Dictionary<string, object?> itemParameters,
        Dictionary<string, object>? itemAttributes = null,
        SelectionMode selectionMode = SelectionMode.None)
    {
        var childContent = (RenderFragment)(builder =>
        {
            builder.OpenComponent<ListItem>(0);
            var sequence = 1;
            foreach (var parameter in itemParameters)
                builder.AddAttribute(sequence++, parameter.Key, parameter.Value);

            if (itemAttributes is not null)
                builder.AddAttribute(sequence++, nameof(ListItem.AdditionalAttributes), itemAttributes);

            builder.CloseComponent();
        });

        var services = new ServiceCollection();
        services.AddSingleton<ILoggerFactory>(NullLoggerFactory.Instance);
        services.AddSingleton<NavigationManager, TestNavigationManager>();
        services.AddSingleton<IJSRuntime, TestJsRuntime>();
        services.AddBluentUI();

        await using var provider = services.BuildServiceProvider();
        await using var renderer = new HtmlRenderer(provider, provider.GetRequiredService<ILoggerFactory>());

        var parameters = new Dictionary<string, object?>
        {
            [nameof(ItemsList.ChildContent)] = childContent,
            [nameof(ItemsList.SelectionMode)] = selectionMode,
            [nameof(ItemsList.AdditionalAttributes)] = new Dictionary<string, object>
            {
                ["aria-label"] = "List item test collection"
            }
        };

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
            Initialize("http://localhost/", "http://localhost/components/list-items");
        }

        protected override void NavigateToCore(string uri, bool forceLoad)
        {
            Uri = ToAbsoluteUri(uri).ToString();
        }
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
