using System.Reflection;
using Bluent.Core;
using Bluent.UI.Components;
using Bluent.UI.Extensions;
using Microsoft.AspNetCore.Components;
using Microsoft.AspNetCore.Components.Web;
using Microsoft.AspNetCore.Components.Web.HtmlRendering;
using Microsoft.AspNetCore.Components.Web.Virtualization;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Localization;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Logging.Abstractions;
using Microsoft.JSInterop;

namespace RegexSampleGeneratorTest;

public sealed class DataListRenderSemanticsTests
{
    [Test]
    public async Task NonSelectableDataListUsesSemanticListAndPreservesConsumerAttributes()
    {
        var services = CreateServices();
        await using var serviceProvider = services.BuildServiceProvider();
        await using var renderer = new HtmlRenderer(serviceProvider, serviceProvider.GetRequiredService<ILoggerFactory>());
        var parameters = new Dictionary<string, object?>
        {
            [nameof(DataList<Person>.Items)] = new List<Person>
            {
                new("p-1", "Morgan"), new("p-2", "Jordan")
            },
            [nameof(DataList<Person>.ItemTemplate)] = ItemTemplate(),
            [nameof(DataList<Person>.SelectionMode)] = SelectionMode.None,
            [nameof(DataList<Person>.AdditionalAttributes)] = new Dictionary<string, object>
            {
                ["aria-label"] = "Team members",
                ["data-testid"] = "team-members"
            }
        };

        var markup = string.Empty;
        await renderer.Dispatcher.InvokeAsync(async () =>
        {
            var root = await renderer.RenderComponentAsync<DataList<Person>>(ParameterView.FromDictionary(parameters));
            await root.QuiescenceTask;
            markup = root.ToHtmlString();
        });

        Assert.That(markup, Does.Contain("role=\"list\""));
        Assert.That(markup, Does.Contain("aria-label=\"Team members\""));
        Assert.That(markup, Does.Contain("data-testid=\"team-members\""));
        Assert.That(markup, Does.Not.Contain("role=\"listbox\""));
    }

    [Test]
    public async Task SelectableDataListUsesListboxSemantics()
    {
        var services = CreateServices();
        await using var serviceProvider = services.BuildServiceProvider();
        await using var renderer = new HtmlRenderer(serviceProvider, serviceProvider.GetRequiredService<ILoggerFactory>());
        var parameters = new Dictionary<string, object?>
        {
            [nameof(DataList<Person>.Items)] = new List<Person> { new("p-1", "Morgan") },
            [nameof(DataList<Person>.ItemTemplate)] = ItemTemplate(),
            [nameof(DataList<Person>.SelectionMode)] = SelectionMode.Multiple,
            [nameof(DataList<Person>.AdditionalAttributes)] = new Dictionary<string, object>
            {
                ["aria-label"] = "Team members"
            }
        };

        var markup = string.Empty;
        await renderer.Dispatcher.InvokeAsync(async () =>
        {
            var root = await renderer.RenderComponentAsync<DataList<Person>>(ParameterView.FromDictionary(parameters));
            await root.QuiescenceTask;
            markup = root.ToHtmlString();
        });

        Assert.That(markup, Does.Contain("role=\"listbox\""));
        Assert.That(markup, Does.Contain("aria-multiselectable=\"true\""));
        Assert.That(markup, Does.Contain("aria-label=\"Team members\""));
        Assert.That(markup, Does.Not.Contain("role=\"grid\""));
    }

    [Test]
    public void DataListPreservesItsExistingPublicParameterSurface()
    {
        var directParameters = typeof(DataList<Person>)
            .GetProperties(BindingFlags.Instance | BindingFlags.Public)
            .Where(property => property.DeclaringType == typeof(DataList<Person>) &&
                property.GetCustomAttribute<ParameterAttribute>() is not null)
            .Select(property => property.Name)
            .ToHashSet(StringComparer.Ordinal);

        Assert.That(directParameters, Is.EquivalentTo(new[]
        {
            "EmptyContent", "ItemKey", "ItemTemplate", "Items", "ItemsProvider",
            "ItemsSize", "PlaceHolder", "SelectedData", "SelectedDataChanged",
            "SelectedItem", "SelectedItemChanged"
        }));
        Assert.That(typeof(DataList<Person>).GetMethod(nameof(DataList<Person>.RefreshDataAsync)), Is.Not.Null);
        Assert.That(
            typeof(DataList<Person>).GetMethod(
                nameof(IAsyncDisposable.DisposeAsync),
                BindingFlags.Instance | BindingFlags.Public | BindingFlags.DeclaredOnly),
            Is.Null,
            "DataList must not add a declared public DisposeAsync member to its legacy CLR API.");
    }

    [Test]
    public async Task DataListDisposesThroughItsExistingAsyncDisposableContract()
    {
        var component = new DataList<Person>();

        await ((IAsyncDisposable)component).DisposeAsync();

        var disposed = (bool)typeof(DataList<Person>)
            .GetField("_disposed", BindingFlags.Instance | BindingFlags.NonPublic)!
            .GetValue(component)!;

        Assert.That(disposed, Is.True);
    }

    [Test]
    public async Task EmptyCollectionRendersLocalizedStatus()
    {
        var services = CreateServices();
        await using var serviceProvider = services.BuildServiceProvider();
        await using var renderer = new HtmlRenderer(serviceProvider, serviceProvider.GetRequiredService<ILoggerFactory>());
        var parameters = new Dictionary<string, object?>
        {
            [nameof(DataList<Person>.Items)] = new List<Person>(),
            [nameof(DataList<Person>.ItemTemplate)] = ItemTemplate(),
            [nameof(DataList<Person>.SelectionMode)] = SelectionMode.None
        };

        var markup = string.Empty;
        await renderer.Dispatcher.InvokeAsync(async () =>
        {
            var root = await renderer.RenderComponentAsync<DataList<Person>>(ParameterView.FromDictionary(parameters));
            await root.QuiescenceTask;
            markup = root.ToHtmlString();
        });

        Assert.That(markup, Does.Contain("No records to display."));
        Assert.That(markup, Does.Contain("role=\"status\""));
    }

    [Test]
    public async Task SupplyingBothDataSourcesIsRejected()
    {
        var services = CreateServices();
        await using var serviceProvider = services.BuildServiceProvider();
        await using var renderer = new HtmlRenderer(serviceProvider, serviceProvider.GetRequiredService<ILoggerFactory>());
        var parameters = new Dictionary<string, object?>
        {
            [nameof(DataList<Person>.Items)] = new List<Person> { new("p-1", "Morgan") },
            [nameof(DataList<Person>.ItemsProvider)] = (ItemsProviderDelegate<Person>)(_ =>
                ValueTask.FromResult(new ItemsProviderResult<Person>([], 0))),
            [nameof(DataList<Person>.ItemTemplate)] = ItemTemplate()
        };

        Assert.ThrowsAsync<InvalidOperationException>(async () =>
            await renderer.Dispatcher.InvokeAsync(async () =>
            {
                await renderer.RenderComponentAsync<DataList<Person>>(ParameterView.FromDictionary(parameters));
            }));
    }

    [Test]
    public async Task ProviderReceivesTheRequestedRangeAndCancellationToken()
    {
        var component = new DataList<Person>();
        SetDisposedForIsolatedProviderInvocation(component);
        using var cancellation = new CancellationTokenSource();
        var people = new[] { new Person("p-10", "Ari"), new Person("p-11", "Lee") };
        ItemsProviderRequest? receivedRequest = null;
        SetParameter(component, nameof(DataList<Person>.ItemsProvider), (ItemsProviderDelegate<Person>)(request =>
        {
            receivedRequest = request;
            return ValueTask.FromResult(new ItemsProviderResult<Person>(people, 100));
        }));

        var request = new ItemsProviderRequest(10, 2, cancellation.Token);
        var result = await InvokeProviderAsync(component, request);

        Assert.Multiple(() =>
        {
            Assert.That(receivedRequest.HasValue, Is.True);
            Assert.That(receivedRequest!.Value.StartIndex, Is.EqualTo(10));
            Assert.That(receivedRequest.Value.Count, Is.EqualTo(2));
            Assert.That(receivedRequest.Value.CancellationToken, Is.EqualTo(cancellation.Token));
            Assert.That(result.TotalItemCount, Is.EqualTo(100));
            Assert.That(result.Items, Is.EqualTo(people));
        });
    }

    [Test]
    public async Task CollectionSourceReturnsOnlyTheRequestedPage()
    {
        var component = new DataList<Person>();
        SetParameter(component, nameof(DataList<Person>.Items), new List<Person>
        {
            new("p-1", "Morgan"),
            new("p-2", "Jordan"),
            new("p-3", "Taylor"),
            new("p-4", "Riley")
        });
        SetDisposedForIsolatedProviderInvocation(component);

        var result = await InvokeProviderAsync(
            component,
            new ItemsProviderRequest(1, 2, CancellationToken.None));

        Assert.That(result.TotalItemCount, Is.EqualTo(4));
        Assert.That(result.Items.Select(person => person.Id), Is.EqualTo(new[] { "p-2", "p-3" }));
    }

    [Test]
    public void ProviderCancellationIsNotConvertedIntoAnEmptyResult()
    {
        var component = new DataList<Person>();
        SetDisposedForIsolatedProviderInvocation(component);
        using var cancellation = new CancellationTokenSource();
        cancellation.Cancel();
        SetParameter(component, nameof(DataList<Person>.ItemsProvider), (ItemsProviderDelegate<Person>)(request =>
        {
            request.CancellationToken.ThrowIfCancellationRequested();
            return ValueTask.FromResult(new ItemsProviderResult<Person>([], 0));
        }));

        Assert.ThrowsAsync<OperationCanceledException>(async () =>
            await InvokeProviderAsync(
                component,
                new ItemsProviderRequest(0, 20, cancellation.Token)));
    }

    private static void SetParameter<TValue>(DataList<Person> component, string name, TValue value) =>
        typeof(DataList<Person>).GetProperty(name, BindingFlags.Instance | BindingFlags.Public)!
            .SetValue(component, value);

    private static void SetDisposedForIsolatedProviderInvocation(DataList<Person> component) =>
        typeof(DataList<Person>)
            .GetField("_disposed", BindingFlags.Instance | BindingFlags.NonPublic)!
            .SetValue(component, true);

    private static async Task<ItemsProviderResult<Person>> InvokeProviderAsync(
        DataList<Person> component,
        ItemsProviderRequest request)
    {
        var method = typeof(DataList<Person>).GetMethod(
            "LoadItemsAsync", BindingFlags.Instance | BindingFlags.NonPublic)!;
        var operation = (ValueTask<ItemsProviderResult<Person>>)method.Invoke(component, [request])!;
        return await operation;
    }

    private static RenderFragment<Person> ItemTemplate() =>
        person => builder => builder.AddContent(0, person.Name);

    private static ServiceCollection CreateServices()
    {
        var services = new ServiceCollection();
        services.AddSingleton<ILoggerFactory>(NullLoggerFactory.Instance);
        services.AddSingleton(typeof(ILogger<>), typeof(NullLogger<>));
        services.AddSingleton(typeof(IStringLocalizer<>), typeof(TestLocalizer<>));
        services.AddSingleton<IJSRuntime, TestJsRuntime>();
        services.AddBluentUI();
        return services;
    }

    private sealed class TestLocalizer<T> : IStringLocalizer<T>
    {
        public LocalizedString this[string name] => new(name, name switch
        {
            "NoRecordsToDisplay" => "No records to display.",
            "UnableToLoadRecords" => "Unable to load records.",
            _ => name
        });
        public LocalizedString this[string name, params object[] arguments] => this[name];
        public IEnumerable<LocalizedString> GetAllStrings(bool includeParentCultures) => [];
    }

    private sealed record Person(string Id, string Name);

    private sealed class TestJsRuntime : IJSRuntime
    {
        public ValueTask<TValue> InvokeAsync<TValue>(string identifier, object?[]? args) =>
            ValueTask.FromResult(default(TValue)!);

        public ValueTask<TValue> InvokeAsync<TValue>(
            string identifier,
            CancellationToken cancellationToken,
            object?[]? args) =>
            ValueTask.FromResult(default(TValue)!);
    }
}