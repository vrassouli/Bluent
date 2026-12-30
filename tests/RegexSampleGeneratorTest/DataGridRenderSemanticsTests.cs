using System.Reflection;
using Bluent.Core;
using Bluent.UI.Components;
using Bluent.UI.Components.DataGridComponent.Internal;
using Bluent.UI.Components.DataGridComponent.Resources;
using Bluent.UI.Extensions;
using Microsoft.AspNetCore.Components;
using Microsoft.AspNetCore.Components.Rendering;
using Microsoft.AspNetCore.Components.Web;
using Microsoft.AspNetCore.Components.Web.HtmlRendering;
using Microsoft.AspNetCore.Components.Web.Virtualization;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Localization;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Logging.Abstractions;
using Microsoft.JSInterop;

namespace RegexSampleGeneratorTest;

public sealed class DataGridRenderSemanticsTests
{
    [Test]
    public async Task GridExposesNamedGridSemanticsAndPreservesNativeAttributes()
    {
        var markup = await RenderDataGridAsync(Columns(), ItemsProvider(),
            new Dictionary<string, object?> { ["aria-label"] = "Orders", ["data-testid"] = "orders-grid" });

        Assert.Multiple(() =>
        {
            Assert.That(markup, Does.Contain("role=\"grid\""));
            Assert.That(markup, Does.Contain("aria-label=\"Orders\""));
            Assert.That(markup, Does.Contain("data-testid=\"orders-grid\""));
            Assert.That(markup, Does.Contain("tabindex=\"0\""));
            Assert.That(markup, Does.Contain("aria-colcount=\"2\""));
            Assert.That(markup, Does.Contain("role=\"row\""));
            Assert.That(markup, Does.Contain("role=\"columnheader\""));
            Assert.That(markup, Does.Contain("aria-colindex=\"1\""));
            Assert.That(markup, Does.Contain("aria-colindex=\"2\""));
            Assert.That(markup, Does.Contain("Order ID"));
            Assert.That(markup, Does.Contain("Customer"));
            Assert.That(markup, Does.Contain("-header-0"));
            Assert.That(markup, Does.Contain("-header-1"));
        });
    }

    [Test]
    public async Task FrozenAndScrollableColumnsShareOneGridStream()
    {
        var markup = await RenderDataGridAsync(Columns(frozenFirstColumn: true), ItemsProvider(),
            new Dictionary<string, object?> { ["aria-label"] = "Orders" });

        Assert.Multiple(() =>
        {
            Assert.That(CountOccurrences(markup, "class=\"rowgroups\""), Is.EqualTo(2));
            Assert.That(markup, Does.Not.Contain("rowgroup freezed"));
            Assert.That(markup, Does.Not.Contain("rowgroup main"));
            Assert.That(markup, Does.Contain("is-frozen"));
            Assert.That(markup, Does.Contain("Order ID"));
            Assert.That(markup, Does.Contain("Customer"));
        });
    }

    [Test]
    public async Task DataCellsDoNotStartActiveBeforeTheGridIsActivated()
    {
        var (markup, _) = await RenderAndLoadProviderAsync(ItemsProvider(), Columns());

        Assert.Multiple(() =>
        {
            Assert.That(markup, Does.Not.Contain("is-active"));
            Assert.That(markup, Does.Not.Contain("aria-activedescendant="));
        });
    }

    [Test]
    public async Task PointerActivationMovesTheActiveCellAndActiveDescendantToScrollableCell()
    {
        var (markup, _) = await RenderAndLoadProviderAsync(ItemsProvider(), Columns(), async grid =>
        {
            var handler = typeof(DataGrid<Order>).GetMethod("HandleCellPointerActivationAsync",
                BindingFlags.Instance | BindingFlags.NonPublic);
            Assert.That(handler, Is.Not.Null);
            await (Task)handler!.Invoke(grid, new object[] { (1, 1) })!;
        });

        var activeDescendant = markup.Split("aria-activedescendant=\"", 2)[1].Split('\"', 2)[0];
        Assert.Multiple(() =>
        {
            Assert.That(activeDescendant, Does.EndWith("cell-1-1"));
        });
    }

    [Test]
    public async Task PointerActivationMovesTheActiveCellToFrozenColumn()
    {
        var (markup, _) = await RenderAndLoadProviderAsync(ItemsProvider(),
            Columns(frozenFirstColumn: false, frozenSecondColumn: true), async grid =>
        {
            var handler = typeof(DataGrid<Order>).GetMethod("HandleCellPointerActivationAsync",
                BindingFlags.Instance | BindingFlags.NonPublic);
            Assert.That(handler, Is.Not.Null);
            await (Task)handler!.Invoke(grid, new object[] { (1, 0) })!;
        });

        var activeDescendant = markup.Split("aria-activedescendant=\"", 2)[1].Split('\"', 2)[0];
        Assert.Multiple(() =>
        {
            Assert.That(activeDescendant, Does.EndWith("cell-1-0"));
        });
    }

    [Test]
    public async Task DataGridRowAppliesTheActiveClassToExactlyOneCellInVisualFrozenColumnOrder()
    {
        var markup = await RenderDataGridRowAsync(activeRowIndex: 1, activeColumnIndex: 0);

        Assert.Multiple(() =>
        {
            Assert.That(CountOccurrences(markup, "is-active"), Is.EqualTo(1));
            Assert.That(markup, Does.Contain("id=\"orders-cell-1-0\" class=\"cell is-frozen is-active\""));
            Assert.That(markup, Does.Contain("id=\"orders-cell-1-1\" class=\"cell\""));
        });
    }

    [Test]
    public async Task GridFocusInitializesTheActiveCellCoordinatesToTheFirstCell()
    {
        await RenderAndLoadProviderAsync(ItemsProvider(), Columns(), async grid =>
        {
            var handler = typeof(DataGrid<Order>).GetMethod("HandleGridFocus",
                BindingFlags.Instance | BindingFlags.NonPublic);
            Assert.That(handler, Is.Not.Null);
            handler!.Invoke(grid, new object[] { new FocusEventArgs() });

            var fields = typeof(DataGrid<Order>);
            Assert.Multiple(() =>
            {
                Assert.That(fields.GetField("_hasActiveCell", BindingFlags.Instance | BindingFlags.NonPublic)!.GetValue(grid), Is.EqualTo(true));
                Assert.That(fields.GetField("_activeRowIndex", BindingFlags.Instance | BindingFlags.NonPublic)!.GetValue(grid), Is.EqualTo(0));
                Assert.That(fields.GetField("_activeColumnIndex", BindingFlags.Instance | BindingFlags.NonPublic)!.GetValue(grid), Is.EqualTo(0));
            });
            await Task.CompletedTask;
        });
    }

    [Test]
    public async Task KeyboardNavigationEstablishesAnActiveCellWhenNoneExists()
    {
        var (markup, _) = await RenderAndLoadProviderAsync(ItemsProvider(), Columns(), async grid =>
        {
            await grid.HandleGridKeyDownAsync("ArrowRight", isRtl: false, pageSize: 1, ctrlKey: false);
        });

        var activeDescendant = markup.Split("aria-activedescendant=\"", 2)[1].Split('\"', 2)[0];
        Assert.That(activeDescendant, Does.EndWith("cell-0-1"));
    }

    [Test]
    public async Task SortableColumnRendersLocalizedNativeButtonAndControlledAriaSort()
    {
        var markup = await RenderDataGridAsync(Columns(sortable: true), ItemsProvider(),
            new Dictionary<string, object?> { ["aria-label"] = "Orders" });

        Assert.Multiple(() =>
        {
            Assert.That(markup, Does.Contain("bui-data-grid-sort-button"));
            Assert.That(markup, Does.Contain("Sort Order ID in descending order"));
            Assert.That(markup, Does.Contain("aria-sort"));
            Assert.That(markup, Does.Contain("ascending"));
            Assert.That(markup, Does.Contain("bui-data-grid-sort-indicator"));
        });
    }

    [Test]
    public async Task EmptyProviderResultRendersStatusInsteadOfAnEmptyVirtualizer()
    {
        var providerCalls = 0;
        ItemsProviderDelegate<Order> provider = _ =>
        {
            Interlocked.Increment(ref providerCalls);
            return ValueTask.FromResult(new ItemsProviderResult<Order>(Array.Empty<Order>(), 0));
        };

        var (markup, _) = await RenderAndLoadProviderAsync(provider, Columns());

        Assert.Multiple(() =>
        {
            Assert.That(providerCalls, Is.EqualTo(1));
            Assert.That(markup, Does.Contain("No records to display."));
            Assert.That(markup, Does.Contain("role=\"status\""));
        });
    }

    [Test]
    public async Task ProviderExceptionRendersAlertAndDoesNotEscapeVirtualize()
    {
        ItemsProviderDelegate<Order> provider = _ =>
            ValueTask.FromException<ItemsProviderResult<Order>>(new InvalidOperationException("Provider failed"));

        var (markup, _) = await RenderAndLoadProviderAsync(provider, Columns());

        Assert.Multiple(() =>
        {
            Assert.That(markup, Does.Contain("Unable to load records."));
            Assert.That(markup, Does.Contain("role=\"alert\""));
        });
    }

    [Test]
    public void DataGridKeepsItsExistingPublicParameterSurface()
    {
        var parameters = typeof(DataGrid<Order>)
            .GetProperties(BindingFlags.Instance | BindingFlags.Public)
            .Where(property => property.DeclaringType == typeof(DataGrid<Order>) &&
                property.GetCustomAttribute<ParameterAttribute>() is not null)
            .Select(property => property.Name)
            .OrderBy(name => name)
            .ToArray();

        Assert.That(parameters, Is.EqualTo(new[] { "Columns", "ItemsProvider", "RowSize" }));
        Assert.That(typeof(DataGrid<Order>).GetMethod(nameof(DataGrid<Order>.RefreshAsync)), Is.Not.Null);
    }

    [Test]
    public async Task StaticRenderingDoesNotInitializeGridJavascript()
    {
        var jsRuntime = new TestJsRuntime();
        var services = CreateServices(jsRuntime);
        await using var serviceProvider = services.BuildServiceProvider();
        await using var renderer = new HtmlRenderer(serviceProvider, serviceProvider.GetRequiredService<ILoggerFactory>());

        await renderer.Dispatcher.InvokeAsync(async () =>
        {
            var parameters = new Dictionary<string, object?>
            {
                [nameof(DataGrid<Order>.Columns)] = Columns(),
                [nameof(DataGrid<Order>.ItemsProvider)] = ItemsProvider(),
                [nameof(DataGrid<Order>.AdditionalAttributes)] = new Dictionary<string, object>
                {
                    ["aria-label"] = "Orders"
                }
            };
            var component = await renderer.RenderComponentAsync<DataGrid<Order>>(ParameterView.FromDictionary(parameters));
            await component.QuiescenceTask;
        });

        Assert.That(jsRuntime.Invocations, Is.Empty);
    }

    private static RenderFragment Columns(
        bool frozenFirstColumn = true,
        bool sortable = false,
        bool frozenSecondColumn = false) => builder =>
    {
        var sequence = 0;
        builder.OpenComponent<DataGridColumn<Order>>(sequence++);
        builder.AddAttribute(sequence++, nameof(DataGridColumn<Order>.Header), "Order ID");
        builder.AddAttribute(sequence++, nameof(DataGridColumn<Order>.Width), 140d);
        builder.AddAttribute(sequence++, nameof(DataGridColumn<Order>.Freezed), frozenFirstColumn);
        if (sortable)
        {
            builder.AddAttribute(sequence++, nameof(DataGridColumn<Order>.Sortable), true);
            builder.AddAttribute(sequence++, nameof(DataGridColumn<Order>.SortDirection), DataGridSortDirection.Ascending);
            builder.AddAttribute(sequence++, nameof(DataGridColumn<Order>.OnSort),
                EventCallback.Factory.Create<DataGridSortDirection>(new object(), _ => Task.CompletedTask));
        }
        builder.CloseComponent();
        builder.OpenComponent<DataGridColumn<Order>>(sequence++);
        builder.AddAttribute(sequence++, nameof(DataGridColumn<Order>.Header), "Customer");
        builder.AddAttribute(sequence++, nameof(DataGridColumn<Order>.Width), 240d);
        builder.AddAttribute(sequence++, nameof(DataGridColumn<Order>.Freezed), frozenSecondColumn);
        builder.CloseComponent();
    };

    private static ItemsProviderDelegate<Order> ItemsProvider() => _ =>
    {
        IReadOnlyList<Order> items = [new Order("ORD-1042", "Contoso"), new Order("ORD-1041", "Northwind")];
        return ValueTask.FromResult(new ItemsProviderResult<Order>(items, items.Count));
    };

    private static async Task<(string Markup, int ProviderCalls)> RenderAndLoadProviderAsync(
        ItemsProviderDelegate<Order> itemsProvider,
        RenderFragment columns,
        Func<DataGrid<Order>, Task>? afterLoad = null)
    {
        var providerCalls = 0;
        ItemsProviderDelegate<Order> countingProvider = request =>
        {
            Interlocked.Increment(ref providerCalls);
            return itemsProvider(request);
        };

        var services = CreateServices(new TestJsRuntime());
        await using var serviceProvider = services.BuildServiceProvider();
        await using var renderer = new HtmlRenderer(serviceProvider, serviceProvider.GetRequiredService<ILoggerFactory>());
        DataGrid<Order>? grid = null;
        var markup = string.Empty;

        await renderer.Dispatcher.InvokeAsync(async () =>
        {
            var parameters = new Dictionary<string, object?>
            {
                [nameof(CapturingGridHost.Columns)] = columns,
                [nameof(CapturingGridHost.ItemsProvider)] = countingProvider,
                [nameof(CapturingGridHost.Capture)] = (Action<DataGrid<Order>>)(component => grid = component)
            };
            var root = await renderer.RenderComponentAsync<CapturingGridHost>(ParameterView.FromDictionary(parameters));
            await root.QuiescenceTask;
            Assert.That(grid, Is.Not.Null);

            var loadMethod = typeof(DataGrid<Order>).GetMethod("LoadItemsAsync", BindingFlags.Instance | BindingFlags.NonPublic);
            Assert.That(loadMethod, Is.Not.Null);
            var request = new ItemsProviderRequest(0, 10, CancellationToken.None);
            var pending = (ValueTask<ItemsProviderResult<Order>>)loadMethod!.Invoke(grid, new object[] { request })!;
            await pending;
            await root.QuiescenceTask;

            if (afterLoad is not null)
            {
                await afterLoad(grid!);
                typeof(ComponentBase).GetMethod("StateHasChanged", BindingFlags.Instance | BindingFlags.NonPublic)!
                    .Invoke(grid, null);
            }

            await root.QuiescenceTask;
            markup = root.ToHtmlString();
        });

        return (markup, providerCalls);
    }

    private static async Task<string> RenderDataGridRowAsync(int activeRowIndex, int activeColumnIndex)
    {
        var services = CreateServices(new TestJsRuntime());
        await using var serviceProvider = services.BuildServiceProvider();
        await using var renderer = new HtmlRenderer(serviceProvider, serviceProvider.GetRequiredService<ILoggerFactory>());

#pragma warning disable BL0005 // These parameter objects are passed to DataGridRow, not rendered as standalone components.
        var scrollableColumn = new DataGridColumn<Order> { Header = "Customer", Width = 240 };
        var frozenColumn = new DataGridColumn<Order> { Header = "Order ID", Width = 140, Frozen = true };
#pragma warning restore BL0005
        var parameters = new Dictionary<string, object?>
        {
            [nameof(DataGridRow<Order>.Columns)] = new[] { scrollableColumn, frozenColumn },
            [nameof(DataGridRow<Order>.Item)] = new Order("ORD-1042", "Contoso"),
            [nameof(DataGridRow<Order>.GridId)] = "orders",
            [nameof(DataGridRow<Order>.RowIndex)] = 1,
            [nameof(DataGridRow<Order>.ActiveRowIndex)] = activeRowIndex,
            [nameof(DataGridRow<Order>.ActiveColumnIndex)] = activeColumnIndex
        };

        var markup = string.Empty;
        await renderer.Dispatcher.InvokeAsync(async () =>
        {
            var component = await renderer.RenderComponentAsync<DataGridRow<Order>>(ParameterView.FromDictionary(parameters));
            await component.QuiescenceTask;
            markup = component.ToHtmlString();
        });

        return markup;
    }

    private static async Task<string> RenderDataGridAsync(
        RenderFragment columns, ItemsProviderDelegate<Order> itemsProvider, Dictionary<string, object?> additionalAttributes)
    {
        var services = CreateServices(new TestJsRuntime());
        await using var serviceProvider = services.BuildServiceProvider();
        await using var renderer = new HtmlRenderer(serviceProvider, serviceProvider.GetRequiredService<ILoggerFactory>());
        var parameters = new Dictionary<string, object?>
        {
            [nameof(DataGrid<Order>.Columns)] = columns,
            [nameof(DataGrid<Order>.ItemsProvider)] = itemsProvider,
            [nameof(DataGrid<Order>.AdditionalAttributes)] = additionalAttributes.ToDictionary(p => p.Key, p => (object)p.Value!)
        };

        var markup = string.Empty;
        await renderer.Dispatcher.InvokeAsync(async () =>
        {
            var component = await renderer.RenderComponentAsync<DataGrid<Order>>(ParameterView.FromDictionary(parameters));
            await component.QuiescenceTask;
            markup = component.ToHtmlString();
        });
        return markup;
    }

    private static int CountOccurrences(string text, string value)
    {
        var count = 0;
        var index = 0;
        while ((index = text.IndexOf(value, index, StringComparison.Ordinal)) >= 0)
        {
            count++;
            index += value.Length;
        }
        return count;
    }

    private sealed record Order(string Id, string Customer);

    private sealed class CapturingGridHost : ComponentBase
    {
        [Parameter] public RenderFragment? Columns { get; set; }
        [Parameter] public ItemsProviderDelegate<Order>? ItemsProvider { get; set; }
        [Parameter] public Action<DataGrid<Order>>? Capture { get; set; }

        protected override void BuildRenderTree(RenderTreeBuilder builder)
        {
            builder.OpenComponent<DataGrid<Order>>(0);
            builder.AddAttribute(1, nameof(DataGrid<Order>.Columns), Columns);
            builder.AddAttribute(2, nameof(DataGrid<Order>.ItemsProvider), ItemsProvider);
            builder.AddComponentReferenceCapture(3, instance => Capture?.Invoke((DataGrid<Order>)instance));
            builder.CloseComponent();
        }
    }

    private static ServiceCollection CreateServices(TestJsRuntime jsRuntime)
    {
        var services = new ServiceCollection();
        services.AddSingleton<ILoggerFactory>(NullLoggerFactory.Instance);
        services.AddSingleton<ILogger<DataGrid<Order>>>(NullLogger<DataGrid<Order>>.Instance);
        services.AddSingleton<IStringLocalizer<DataGridResources>>(new TestDataGridLocalizer());
        services.AddSingleton<NavigationManager, TestNavigationManager>();
        services.AddSingleton<IJSRuntime>(jsRuntime);
        services.AddBluentUI();
        return services;
    }

    private sealed class TestDataGridLocalizer : IStringLocalizer<DataGridResources>
    {
        public LocalizedString this[string name] => new(name,
            name switch
            {
                "UnableToLoadRecords" => "Unable to load records.",
                "NoRecordsToDisplay" => "No records to display.",
                "SortColumnAscending" => "Sort {0} in ascending order",
                "SortColumnDescending" => "Sort {0} in descending order",
                "ClearColumnSort" => "Clear sorting for {0}",
                _ => name
            },
            resourceNotFound: false);

        public LocalizedString this[string name, params object[] arguments] =>
            new(name, string.Format(this[name].Value, arguments), resourceNotFound: false);

        public IEnumerable<LocalizedString> GetAllStrings(bool includeParentCultures)
        {
            yield return this["UnableToLoadRecords"];
            yield return this["NoRecordsToDisplay"];
        }
    }

    private sealed class TestNavigationManager : NavigationManager
    {
        public TestNavigationManager() => Initialize("http://localhost/", "http://localhost/components/data-grid");
        protected override void NavigateToCore(string uri, bool forceLoad) => Uri = ToAbsoluteUri(uri).ToString();
    }

    private sealed class TestJsRuntime : IJSRuntime
    {
        public List<string> Invocations { get; } = [];
        public ValueTask<TValue> InvokeAsync<TValue>(string identifier, object?[]? args)
        {
            Invocations.Add(identifier);
            return ValueTask.FromResult(default(TValue)!);
        }
        public ValueTask<TValue> InvokeAsync<TValue>(string identifier, CancellationToken cancellationToken, object?[]? args)
        {
            Invocations.Add(identifier);
            return ValueTask.FromResult(default(TValue)!);
        }
    }
}