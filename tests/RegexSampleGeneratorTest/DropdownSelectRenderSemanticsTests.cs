using System.Globalization;
using Bluent.UI.Components;
using Bluent.UI.Extensions;
using Microsoft.AspNetCore.Components;
using Microsoft.AspNetCore.Components.Web;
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
