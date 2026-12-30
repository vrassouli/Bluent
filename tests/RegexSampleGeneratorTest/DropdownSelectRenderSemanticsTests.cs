using System.Globalization;
using Bluent.UI.Components;
using Bluent.UI.Extensions;
using Microsoft.AspNetCore.Components;
using Microsoft.AspNetCore.Components.Web;
using Microsoft.AspNetCore.Components.Web.Virtualization;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Logging.Abstractions;
using Microsoft.JSInterop;

namespace RegexSampleGeneratorTest;

public sealed class DropdownSelectRenderSemanticsTests
{
    [Test]
    public async Task EmptyAndSingleSelectionUseNamedNativeTriggerAndSeparateClearAction()
    {
        var empty = await RenderAsync(Array.Empty<DropdownOption<int>>());
        var selected = await RenderAsync([new DropdownOption<int>("Engineering", 1)]);

        Assert.Multiple(() =>
        {
            Assert.That(empty, Does.Contain("<button"));
            Assert.That(empty, Does.Contain("Select..."));
            Assert.That(selected, Does.Contain("Engineering"));
            Assert.That(Count(selected, "<button"), Is.EqualTo(2),
                "The selection trigger and clear action must be separate native buttons.");
            Assert.That(selected, Does.Contain("aria-label=\"Clear selected value: Engineering\""));
            Assert.That(selected, Does.Not.Contain("<button><button"));
        });
    }

    [Test]
    public async Task MultipleSelectionUsesSiblingDismissButtonsAndASeparateTrigger()
    {
        var markup = await RenderAsync(
        [
            new DropdownOption<int>("Engineering", 1),
            new DropdownOption<int>("Finance", 2)
        ]);

        Assert.Multiple(() =>
        {
            Assert.That(markup, Does.Contain("Engineering"));
            Assert.That(markup, Does.Contain("Finance"));
            Assert.That(Count(markup, "<button"), Is.EqualTo(3),
                "Two dismiss actions and the popup trigger must be sibling buttons.");
            Assert.That(markup, Does.Contain("aria-label=\"Open selection list\""));
            Assert.That(markup, Does.Not.Contain("<button><button"));
        });
    }

    [Test]
    public async Task CanClearFalseRemovesClearAndDismissActions()
    {
        var one = await RenderAsync([new DropdownOption<int>("Engineering", 1)], canClear: false);
        var many = await RenderAsync(
        [
            new DropdownOption<int>("Engineering", 1),
            new DropdownOption<int>("Finance", 2)
        ], canClear: false);

        Assert.Multiple(() =>
        {
            Assert.That(Count(one, "<button"), Is.EqualTo(1));
            Assert.That(Count(many, "<button"), Is.EqualTo(1));
            Assert.That(one, Does.Not.Contain("Clear selected value"));
            Assert.That(many, Does.Not.Contain("Dismiss Engineering"));
            Assert.That(many, Does.Not.Contain("Dismiss Finance"));
        });
    }

    [Test]
    public async Task CallerAccessibleNameWinsForMultipleSelectionTrigger()
    {
        var markup = await RenderAsync(
        [
            new DropdownOption<int>("Engineering", 1),
            new DropdownOption<int>("Finance", 2)
        ], additionalAttributes: new Dictionary<string, object>
        {
            ["aria-label"] = "Selected departments"
        });

        Assert.Multiple(() =>
        {
            Assert.That(markup, Does.Contain("aria-label=\"Selected departments\""));
            Assert.That(markup, Does.Not.Contain("aria-label=\"Open selection list\""));
        });
    }

    [Test]
    public async Task ClearButtonAccessibleNameIsLocalizedForPersianCulture()
    {
        var originalCulture = CultureInfo.CurrentUICulture;
        try
        {
            CultureInfo.CurrentUICulture = CultureInfo.GetCultureInfo("fa-IR");
            var markup = await RenderAsync([new DropdownOption<int>("فناوری", 1)]);
            var decoded = System.Net.WebUtility.HtmlDecode(markup);

            Assert.That(decoded, Does.Contain("پاک کردن مقدار انتخاب‌شده: فناوری"));
        }
        finally
        {
            CultureInfo.CurrentUICulture = originalCulture;
        }
    }

    [Test]
    public void PublicApiRetainsExistingParametersAndDoesNotInventSizeOrSearchParameters()
    {
        var properties = typeof(DropdownSelect<int>).GetProperties()
            .Where(property => property.GetCustomAttributes(typeof(ParameterAttribute), inherit: true).Length > 0)
            .Select(property => property.Name)
            .ToHashSet(StringComparer.Ordinal);

        Assert.Multiple(() =>
        {
            Assert.That(properties, Does.Contain(nameof(DropdownSelect<int>.DropdownPlacement)));
            Assert.That(properties, Does.Contain(nameof(DropdownSelect<int>.CanClear)));
            Assert.That(properties, Does.Contain(nameof(DropdownSelect<int>.EmptyMessage)));
            Assert.That(properties, Does.Contain(nameof(DropdownSelect<int>.Dropdown)));
            Assert.That(properties, Does.Contain(nameof(DropdownSelect<int>.Options)));
            Assert.That(properties, Does.Contain(nameof(DropdownSelect<int>.ClearOption)));
            Assert.That(properties, Does.Not.Contain("Size"));
            Assert.That(properties, Does.Not.Contain("Search"));
        });
    }

    [Test]
    public void DropdownListHydratesInitialAndExternallyChangedMultiValuesThroughItemProvider()
    {
        var component = new DropdownList<SampleItem, int>();
        var componentType = typeof(DropdownList<SampleItem, int>);
        var items = new[]
        {
            new SampleItem(1, "Engineering"),
            new SampleItem(2, "Finance"),
            new SampleItem(3, "Operations")
        };

        componentType.GetProperty("Values")!.SetValue(component, new[] { 1, 2 });
        componentType.GetProperty("ValuesChanged")!.SetValue(component,
            EventCallback.Factory.Create<IEnumerable<int>>(this, _ => Task.CompletedTask));
        componentType.GetProperty("ItemProvider")!.SetValue(component,
            (Func<int, SampleItem>)(value => items.Single(item => item.Id == value)));
        componentType.GetProperty("ItemValue")!.SetValue(component, (Func<SampleItem, int>)(item => item.Id));
        componentType.GetProperty("ItemText")!.SetValue(component, (Func<SampleItem?, string>)(item => item?.Name ?? string.Empty));

        var synchronize = componentType.GetMethod("SynchronizeMultiSelectValues",
            System.Reflection.BindingFlags.Instance | System.Reflection.BindingFlags.NonPublic)!;
        synchronize.Invoke(component, null);
        var selectedOptions = (IEnumerable<DropdownOption<int>>)componentType
            .GetProperty("SelectedOptions", System.Reflection.BindingFlags.Instance | System.Reflection.BindingFlags.NonPublic)!
            .GetValue(component)!;

        Assert.That(selectedOptions.Select(option => option.Text), Is.EqualTo(new[] { "Engineering", "Finance" }));

        componentType.GetProperty("Values")!.SetValue(component, new[] { 3 });
        synchronize.Invoke(component, null);
        selectedOptions = (IEnumerable<DropdownOption<int>>)componentType
            .GetProperty("SelectedOptions", System.Reflection.BindingFlags.Instance | System.Reflection.BindingFlags.NonPublic)!
            .GetValue(component)!;

        Assert.That(selectedOptions.Select(option => option.Text), Is.EqualTo(new[] { "Operations" }));

        // Replacing the resolver while Values stays unchanged must rehydrate the
        // selected snapshot from the new provider rather than retain old objects.
        var refreshedItems = new[]
        {
            new SampleItem(1, "Engineering (refreshed)"),
            new SampleItem(2, "Finance (refreshed)"),
            new SampleItem(3, "Operations (refreshed)")
        };
        componentType.GetProperty("ItemProvider")!.SetValue(component,
            (Func<int, SampleItem>)(value => refreshedItems.FirstOrDefault(item => item.Id == value)!));
        synchronize.Invoke(component, null);
        selectedOptions = (IEnumerable<DropdownOption<int>>)componentType
            .GetProperty("SelectedOptions", System.Reflection.BindingFlags.Instance | System.Reflection.BindingFlags.NonPublic)!
            .GetValue(component)!;
        Assert.That(selectedOptions.Select(option => option.Text), Is.EqualTo(new[] { "Operations (refreshed)" }));

        componentType.GetProperty("Values")!.SetValue(component, new[] { 2, 999, 2 });
        synchronize.Invoke(component, null);
        selectedOptions = (IEnumerable<DropdownOption<int>>)componentType
            .GetProperty("SelectedOptions", System.Reflection.BindingFlags.Instance | System.Reflection.BindingFlags.NonPublic)!
            .GetValue(component)!;
        Assert.That(selectedOptions.Select(option => option.Text), Is.EqualTo(new[] { "Finance (refreshed)" }));
    }

    [Test]
    public async Task DropdownListDoesNotDisplayStaleSingleSelectionWhenItemProviderCannotResolveExternalValue()
    {
        var component = new DropdownList<SampleItem, int>();
        var componentType = typeof(DropdownList<SampleItem, int>);
        var selectedItems = (List<SampleItem>)componentType
            .GetField("_selectedItems", System.Reflection.BindingFlags.Instance | System.Reflection.BindingFlags.NonPublic)!
            .GetValue(component)!;
        selectedItems.Add(new SampleItem(1, "Engineering"));

        componentType.GetProperty("Value")!.SetValue(component, 2);
        componentType.GetProperty("ItemProvider")!.SetValue(component,
            (Func<int, SampleItem>)(_ => new SampleItem(1, "Wrong item")));
        componentType.GetProperty("ItemValue")!.SetValue(component, (Func<SampleItem, int>)(item => item.Id));
        componentType.GetProperty("ItemText")!.SetValue(component, (Func<SampleItem?, string>)(item => item?.Name ?? string.Empty));

        var onValueChanged = componentType.GetMethod("OnValueChanged",
            System.Reflection.BindingFlags.Instance | System.Reflection.BindingFlags.NonPublic)!;
        await (Task)onValueChanged.Invoke(component, null)!;

        var selectedOptions = (IEnumerable<DropdownOption<int>>)componentType
            .GetProperty("SelectedOptions", System.Reflection.BindingFlags.Instance | System.Reflection.BindingFlags.NonPublic)!
            .GetValue(component)!;

        Assert.Multiple(() =>
        {
            Assert.That(selectedItems, Is.Empty);
            Assert.That(selectedOptions.Single().Value, Is.EqualTo(2));
            Assert.That(selectedOptions.Single().Text, Is.Empty);
        });
    }
    [Test]
    public async Task MultiSelectLifecycleDoesNotRunScalarValueSynchronization()
    {
        var component = new DropdownList<SampleItem, int>();
        var componentType = typeof(DropdownList<SampleItem, int>);
        var selectedItems = (List<SampleItem>)componentType
            .GetField("_selectedItems", System.Reflection.BindingFlags.Instance | System.Reflection.BindingFlags.NonPublic)!
            .GetValue(component)!;
        var selectedItem = new SampleItem(1, "Engineering");
        selectedItems.Add(selectedItem);

        componentType.GetProperty("ValuesChanged")!.SetValue(component,
            EventCallback.Factory.Create<IEnumerable<int>>(this, _ => Task.CompletedTask));
        componentType.GetProperty("Value")!.SetValue(component, 2);
        componentType.GetProperty("ItemProvider")!.SetValue(component,
            (Func<int, SampleItem>)(value => new SampleItem(value, $"Item {value}")));
        componentType.GetProperty("ItemValue")!.SetValue(component, (Func<SampleItem, int>)(item => item.Id));
        componentType.GetProperty("ItemText")!.SetValue(component, (Func<SampleItem?, string>)(item => item?.Name ?? string.Empty));
        componentType.GetField("_value", System.Reflection.BindingFlags.Instance | System.Reflection.BindingFlags.NonPublic)!
            .SetValue(component, 1);

        var onParametersSetAsync = componentType.GetMethod("OnParametersSetAsync",
            System.Reflection.BindingFlags.Instance | System.Reflection.BindingFlags.NonPublic)!;
        await (Task)onParametersSetAsync.Invoke(component, null)!;

        Assert.Multiple(() =>
        {
            Assert.That(selectedItems, Has.Count.EqualTo(1));
            Assert.That(selectedItems[0], Is.SameAs(selectedItem));
            Assert.That(selectedItems[0].Id, Is.EqualTo(1));
        });
    }

    [Test]
    public async Task RapidActiveIndexChangesCancelSupersededVirtualizedItemRequests()
    {
        var component = new DropdownList<SampleItem, int>();
        var componentType = typeof(DropdownList<SampleItem, int>);
        var cancellationTokens = new List<CancellationToken>();

        componentType.GetField("_totalItemCount", System.Reflection.BindingFlags.Instance | System.Reflection.BindingFlags.NonPublic)!
            .SetValue(component, 10);
        componentType.GetField("_virtualizer", System.Reflection.BindingFlags.Instance | System.Reflection.BindingFlags.NonPublic)!
            .SetValue(component, new Microsoft.AspNetCore.Components.Web.Virtualization.Virtualize<SampleItem>());
        componentType.GetProperty("ItemsProvider")!.SetValue(component,
            (FilteredItemsProviderDelegate<SampleItem>)(request =>
            {
                cancellationTokens.Add(request.CancellationToken);
                return new ValueTask<ItemsProviderResult<SampleItem>>(WaitUntilCancelledAsync(request.CancellationToken));
            }));

        var setActiveIndex = componentType.GetMethod("SetActiveIndexAsync",
            System.Reflection.BindingFlags.Instance | System.Reflection.BindingFlags.NonPublic)!;
        var firstRequest = (Task)setActiveIndex.Invoke(component, [1])!;
        await Task.Yield();
        var secondRequest = (Task)setActiveIndex.Invoke(component, [2])!;

        Assert.That(cancellationTokens, Has.Count.EqualTo(2));
        Assert.That(cancellationTokens[0].IsCancellationRequested, Is.True,
            "A new active index must cancel the previous provider request.");
        Assert.That(cancellationTokens[1].IsCancellationRequested, Is.False);

        componentType.GetMethod("CancelActiveItemRequest",
            System.Reflection.BindingFlags.Instance | System.Reflection.BindingFlags.NonPublic)!.Invoke(component, null);
        await Task.WhenAll(firstRequest, secondRequest);

        Assert.That(cancellationTokens.All(token => token.IsCancellationRequested), Is.True);
    }

    private static async Task<ItemsProviderResult<SampleItem>> WaitUntilCancelledAsync(CancellationToken cancellationToken)
    {
        await Task.Delay(Timeout.InfiniteTimeSpan, cancellationToken);
        return new ItemsProviderResult<SampleItem>(Array.Empty<SampleItem>(), 0);
    }

    private static async Task<string> RenderAsync(
        IEnumerable<DropdownOption<int>> options,
        bool canClear = true,
        IDictionary<string, object>? additionalAttributes = null)
    {
        var services = new ServiceCollection();
        services.AddSingleton<ILoggerFactory>(NullLoggerFactory.Instance);
        services.AddSingleton<IJSRuntime, NoOpJsRuntime>();
        services.AddBluentUI();

        await using var provider = services.BuildServiceProvider();
        await using var renderer = new HtmlRenderer(provider, provider.GetRequiredService<ILoggerFactory>());

        var parameters = new Dictionary<string, object?>
        {
            [nameof(DropdownSelect<int>.Options)] = options,
            [nameof(DropdownSelect<int>.CanClear)] = canClear,
            [nameof(DropdownSelect<int>.Dropdown)] = (RenderFragment)(builder => builder.AddContent(0, "Popup options"))
        };

        if (additionalAttributes is not null)
            parameters[nameof(DropdownSelect<int>.AdditionalAttributes)] = additionalAttributes;

        var markup = string.Empty;
        await renderer.Dispatcher.InvokeAsync(async () =>
        {
            var component = await renderer.RenderComponentAsync<DropdownSelect<int>>(ParameterView.FromDictionary(parameters));
            await component.QuiescenceTask;
            markup = component.ToHtmlString();
        });

        return markup;
    }

    private static int Count(string value, string needle)
    {
        var count = 0;
        var start = 0;
        while ((start = value.IndexOf(needle, start, StringComparison.Ordinal)) >= 0)
        {
            count++;
            start += needle.Length;
        }

        return count;
    }

    private sealed record SampleItem(int Id, string Name);
    private sealed class NoOpJsRuntime : IJSRuntime
    {
        public ValueTask<TValue> InvokeAsync<TValue>(string identifier, object?[]? args)
            => ValueTask.FromResult(default(TValue)!);

        public ValueTask<TValue> InvokeAsync<TValue>(string identifier, CancellationToken cancellationToken, object?[]? args)
            => ValueTask.FromResult(default(TValue)!);
    }
}
