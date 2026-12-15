using System.Collections;
using System.Reflection;
using Bluent.UI.Charts.ChartJs;
using Bluent.UI.Charts.Components;
using Bluent.UI.Extensions;
using Microsoft.AspNetCore.Components;
using Microsoft.AspNetCore.Components.Rendering;
using Microsoft.AspNetCore.Components.Web;
using Microsoft.AspNetCore.Components.Web.HtmlRendering;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Logging.Abstractions;
using Microsoft.JSInterop;

namespace RegexSampleGeneratorTest;

public sealed class ChartDatasetRenderSemanticsTests
{
    [Test]
    public async Task DatasetRegistersWithItsChartAndDoesNotRenderAnIndependentControl()
    {
        await using var session = await RenderHarnessAsync();

        var registered = GetRegisteredDatasets(session.Capture.Chart!);
        var markup = await session.Renderer.Dispatcher.InvokeAsync(() => session.Root.ToHtmlString());

        Assert.Multiple(() =>
        {
            Assert.That(registered, Has.Count.EqualTo(2));
            Assert.That(registered[0], Is.SameAs(session.Capture.First));
            Assert.That(registered[1], Is.SameAs(session.Capture.Second));
            Assert.That(markup, Does.Contain("<canvas"));
            Assert.That(markup, Does.Not.Contain("bui-dataset"));
            Assert.That(markup, Does.Not.Contain("<dataset"));
        });
    }

    [Test]
    public async Task DatasetRequiresAChartParent()
    {
        await using var services = CreateServices();
        await using var renderer = new HtmlRenderer(services, services.GetRequiredService<ILoggerFactory>());
        var parameters = ParameterView.FromDictionary(new Dictionary<string, object?>
        {
            [nameof(Dataset<string, int>.Data)] = new Dictionary<string, int> { ["Jan"] = 10 }
        });

        var exception = Assert.ThrowsAsync<InvalidOperationException>(async () =>
            await renderer.Dispatcher.InvokeAsync(async () =>
            {
                var root = await renderer.RenderComponentAsync<Dataset<string, int>>(parameters);
                await root.QuiescenceTask;
            }));

        Assert.That(exception!.Message, Does.Contain("should be nested in a Chart"));
    }
    [Test]
    public async Task DatasetSnapshotsItsEnumerableOnceAndRefreshesWhenParametersChange()
    {
        var source = new CountingEnumerable<KeyValuePair<string, int>>(
        [
            new("Jan", 10),
            new("Feb", 20)
        ]);

        await using var session = await RenderHarnessAsync(firstData: source);

        Assert.That(source.EnumerationCount, Is.EqualTo(1));

        var beforeRefresh = GetProjectedValues(session.Capture.First!, ["Jan", "Feb", "Mar"]);
        Assert.That(beforeRefresh, Is.EqualTo(new object?[] { 10, 20, 0 }));

        source.Items.Add(new("Mar", 30));
        var retainedSnapshot = GetProjectedValues(session.Capture.First!, ["Jan", "Feb", "Mar"]);
        Assert.That(retainedSnapshot, Is.EqualTo(new object?[] { 10, 20, 0 }));

        await session.Renderer.Dispatcher.InvokeAsync(() => session.Capture.Harness!.RefreshAsync());

        Assert.That(source.EnumerationCount, Is.EqualTo(2));
        var refreshed = GetProjectedValues(session.Capture.First!, ["Jan", "Feb", "Mar"]);
        Assert.That(refreshed, Is.EqualTo(new object?[] { 10, 20, 30 }));
    }

    [Test]
    public async Task DatasetUsesTheFirstDuplicateKeyAndTheDefaultValueForMissingKeys()
    {
        await using var session = await RenderHarnessAsync(
            firstData:
            [
                new("Jan", 10),
                new("Feb", 20),
                new("Feb", 99)
            ]);

        var values = GetProjectedValues(session.Capture.First!, ["Feb", "Mar", "Jan"]);

        Assert.That(values, Is.EqualTo(new object?[] { 20, 0, 10 }));
    }

    [Test]
    public async Task DatasetRefreshMovesRegistrationsIntoCurrentChildDeclarationOrder()
    {
        await using var session = await RenderHarnessAsync();

        Assert.That(GetRegisteredDatasets(session.Capture.Chart!),
            Is.EqualTo(new Dataset[] { session.Capture.First!, session.Capture.Second! }));

        await session.Renderer.Dispatcher.InvokeAsync(() =>
        {
            session.Capture.Harness!.Reverse = true;
            return session.Capture.Harness.RefreshAsync();
        });

        Assert.That(GetRegisteredDatasets(session.Capture.Chart!),
            Is.EqualTo(new Dataset[] { session.Capture.Second!, session.Capture.First! }));
    }

    [Test]
    public async Task DatasetDisposalUnregistersTheChildFromItsChart()
    {
        await using var session = await RenderHarnessAsync();

        session.Capture.Second!.Dispose();
        session.Capture.Second.Dispose();

        Assert.That(GetRegisteredDatasets(session.Capture.Chart!),
            Is.EqualTo(new Dataset[] { session.Capture.First! }));
    }

    [Test]
    public void DatasetExposesOnlyTheSourceDefinedConsumerParameters()
    {
        var parameters = typeof(Dataset<string, int>)
            .GetProperties(BindingFlags.Public | BindingFlags.Instance | BindingFlags.DeclaredOnly)
            .Where(property => property.GetCustomAttribute<ParameterAttribute>() is not null)
            .Select(property => property.Name)
            .OrderBy(name => name, StringComparer.Ordinal)
            .ToArray();

        Assert.That(parameters, Is.EqualTo(new[]
        {
            nameof(Dataset<string, int>.BackgroundColor),
            nameof(Dataset<string, int>.BorderColor),
            nameof(Dataset<string, int>.BorderRadius),
            nameof(Dataset<string, int>.BorderSkipped),
            nameof(Dataset<string, int>.BorderWidth),
            nameof(Dataset<string, int>.ChartType),
            nameof(Dataset<string, int>.Data),
            nameof(Dataset<string, int>.FillTarget),
            nameof(Dataset<string, int>.Label),
            nameof(Dataset<string, int>.Smooth)
        }));
    }

    [Test]
    public async Task DatasetMapsAllExistingSeriesOptionsWithoutAddingASeparateRuntimeContract()
    {
        await using var session = await RenderHarnessAsync(
            firstData: [new("Jan", 10)],
            firstChartType: ChartType.Line,
            firstLabel: "Actual",
            firstBorderColor: "#0F6CBD",
            firstBackgroundColor: "#DCEAF7",
            firstBorderWidth: 3,
            firstBorderRadius: 6,
            firstBorderSkipped: true,
            firstSmooth: true,
            firstFillTarget: FillTarget.Start);

        var projected = CreateChartDataset(session.Capture.First!, ["Jan"]);
        var type = projected.GetType();

        Assert.Multiple(() =>
        {
            Assert.That(type.GetProperty("Type")!.GetValue(projected), Is.EqualTo("line"));
            Assert.That(type.GetProperty("Label")!.GetValue(projected), Is.EqualTo("Actual"));
            Assert.That(type.GetProperty("BorderColor")!.GetValue(projected), Is.EqualTo("#0F6CBD"));
            Assert.That(type.GetProperty("BackgroundColor")!.GetValue(projected), Is.EqualTo("#DCEAF7"));
            Assert.That(type.GetProperty("BorderWidth")!.GetValue(projected), Is.EqualTo(3));
            Assert.That(type.GetProperty("BorderRadius")!.GetValue(projected), Is.EqualTo(6));
            Assert.That(type.GetProperty("BorderSkipped")!.GetValue(projected), Is.EqualTo(true));
            Assert.That(type.GetProperty("Tension")!.GetValue(projected), Is.EqualTo(0.4f));
            Assert.That(type.GetProperty("Fill")!.GetValue(projected), Is.Not.Null);
            Assert.That(GetProjectedValues(session.Capture.First!, ["Jan"]), Is.EqualTo(new object?[] { 10 }));
        });
    }

    private static async Task<DatasetRenderSession> RenderHarnessAsync(
        IEnumerable<KeyValuePair<string, int>>? firstData = null,
        ChartType firstChartType = ChartType.Bar,
        string? firstLabel = "First",
        string? firstBorderColor = null,
        string? firstBackgroundColor = null,
        int? firstBorderWidth = null,
        int? firstBorderRadius = null,
        bool firstBorderSkipped = false,
        bool firstSmooth = false,
        FillTarget? firstFillTarget = null)
    {
        var services = CreateServices();
        var renderer = new HtmlRenderer(services, services.GetRequiredService<ILoggerFactory>());
        var capture = new DatasetHarnessCapture
        {
            FirstData = firstData ?? [new("Jan", 10), new("Feb", 20)],
            SecondData = [new("Feb", 200d), new("Mar", 300d)],
            FirstChartType = firstChartType,
            FirstLabel = firstLabel,
            FirstBorderColor = firstBorderColor,
            FirstBackgroundColor = firstBackgroundColor,
            FirstBorderWidth = firstBorderWidth,
            FirstBorderRadius = firstBorderRadius,
            FirstBorderSkipped = firstBorderSkipped,
            FirstSmooth = firstSmooth,
            FirstFillTarget = firstFillTarget
        };

        try
        {
            HtmlRootComponent root = default!;
            await renderer.Dispatcher.InvokeAsync(async () =>
            {
                root = await renderer.RenderComponentAsync<DatasetHarness>(
                    ParameterView.FromDictionary(new Dictionary<string, object?> { [nameof(DatasetHarness.Capture)] = capture }));
                await root.QuiescenceTask;
            });

            return new DatasetRenderSession(services, renderer, root, capture);
        }
        catch
        {
            await renderer.DisposeAsync();
            await services.DisposeAsync();
            throw;
        }
    }

    private static ServiceProvider CreateServices()
    {
        var services = new ServiceCollection();
        services.AddSingleton<ILoggerFactory>(NullLoggerFactory.Instance);
        services.AddSingleton<IJSRuntime, TestJsRuntime>();
        services.AddBluentUI();
        return services.BuildServiceProvider();
    }

    private static List<Dataset> GetRegisteredDatasets(Chart chart)
    {
        var property = typeof(Chart).GetProperty(
            "DatasetsList",
            BindingFlags.Instance | BindingFlags.NonPublic)
            ?? throw new InvalidOperationException("Chart dataset registry was not found.");

        return ((IEnumerable)property.GetValue(chart)!).Cast<Dataset>().ToList();
    }

    private static object CreateChartDataset(Dataset dataset, IEnumerable<string> keys)
    {
        var method = typeof(Dataset).GetMethod(
            "ToDataset",
            BindingFlags.Instance | BindingFlags.NonPublic)
            ?? throw new InvalidOperationException("Dataset projection method was not found.");

        return method.Invoke(dataset, [keys])
            ?? throw new InvalidOperationException("Dataset projection returned null.");
    }

    private static object?[] GetProjectedValues(Dataset dataset, IEnumerable<string> keys)
    {
        var chartDataset = CreateChartDataset(dataset, keys);
        var data = chartDataset.GetType().GetProperty("Data")!.GetValue(chartDataset)!;
        return ((IEnumerable)data).Cast<object?>().ToArray();
    }

    private sealed class TestJsRuntime : IJSRuntime
    {
        public ValueTask<TValue> InvokeAsync<TValue>(string identifier, object?[]? args) =>
            ValueTask.FromException<TValue>(new NotSupportedException("Static renderer must not invoke browser interop."));

        public ValueTask<TValue> InvokeAsync<TValue>(string identifier, CancellationToken cancellationToken, object?[]? args) =>
            ValueTask.FromException<TValue>(new NotSupportedException("Static renderer must not invoke browser interop."));
    }

    private sealed class CountingEnumerable<T>(IEnumerable<T> items) : IEnumerable<T>
    {
        public List<T> Items { get; } = items.ToList();
        public int EnumerationCount { get; private set; }

        public IEnumerator<T> GetEnumerator()
        {
            EnumerationCount++;
            return Items.GetEnumerator();
        }

        IEnumerator IEnumerable.GetEnumerator() => GetEnumerator();
    }

    private sealed class DatasetRenderSession(
        ServiceProvider services,
        HtmlRenderer renderer,
        HtmlRootComponent root,
        DatasetHarnessCapture capture) : IAsyncDisposable
    {
        public HtmlRenderer Renderer { get; } = renderer;
        public HtmlRootComponent Root { get; } = root;
        public DatasetHarnessCapture Capture { get; } = capture;

        public async ValueTask DisposeAsync()
        {
            await Renderer.DisposeAsync();
            await services.DisposeAsync();
        }
    }

    public sealed class DatasetHarnessCapture
    {
        public DatasetHarness? Harness { get; set; }
        public Chart? Chart { get; set; }
        public Dataset<string, int>? First { get; set; }
        public Dataset<string, double>? Second { get; set; }
        public IEnumerable<KeyValuePair<string, int>> FirstData { get; set; } = [];
        public IEnumerable<KeyValuePair<string, double>> SecondData { get; set; } = [];
        public ChartType FirstChartType { get; set; }
        public string? FirstLabel { get; set; }
        public string? FirstBorderColor { get; set; }
        public string? FirstBackgroundColor { get; set; }
        public int? FirstBorderWidth { get; set; }
        public int? FirstBorderRadius { get; set; }
        public bool FirstBorderSkipped { get; set; }
        public bool FirstSmooth { get; set; }
        public FillTarget? FirstFillTarget { get; set; }
    }

    public sealed class DatasetHarness : ComponentBase
    {
        [Parameter, EditorRequired]
        public DatasetHarnessCapture Capture { get; set; } = default!;

        public bool Reverse { get; set; }

        protected override void OnInitialized()
        {
            Capture.Harness = this;
        }

        public Task RefreshAsync() => InvokeAsync(StateHasChanged);

        protected override void BuildRenderTree(RenderTreeBuilder builder)
        {
            builder.OpenComponent<Chart>(0);
            builder.AddComponentParameter(1, nameof(Chart.ChildContent), (RenderFragment)(children =>
            {
                if (Reverse)
                {
                    AddSecond(children, 0);
                    AddFirst(children, 10);
                }
                else
                {
                    AddFirst(children, 0);
                    AddSecond(children, 10);
                }
            }));
            builder.AddComponentReferenceCapture(2, instance => Capture.Chart = (Chart)instance);
            builder.CloseComponent();
        }

        private void AddFirst(RenderTreeBuilder builder, int sequence)
        {
            builder.OpenComponent<Dataset<string, int>>(sequence);
            builder.AddComponentParameter(sequence + 1, nameof(Dataset<string, int>.Data), Capture.FirstData);
            builder.AddComponentParameter(sequence + 2, nameof(Dataset<string, int>.Label), Capture.FirstLabel);
            builder.AddComponentParameter(sequence + 3, nameof(Dataset<string, int>.ChartType), Capture.FirstChartType);
            if (Capture.FirstBorderColor is not null)
                builder.AddComponentParameter(sequence + 4, nameof(Dataset<string, int>.BorderColor), Capture.FirstBorderColor);
            if (Capture.FirstBackgroundColor is not null)
                builder.AddComponentParameter(sequence + 5, nameof(Dataset<string, int>.BackgroundColor), Capture.FirstBackgroundColor);
            if (Capture.FirstBorderWidth is not null)
                builder.AddComponentParameter(sequence + 6, nameof(Dataset<string, int>.BorderWidth), Capture.FirstBorderWidth);
            if (Capture.FirstBorderRadius is not null)
                builder.AddComponentParameter(sequence + 7, nameof(Dataset<string, int>.BorderRadius), Capture.FirstBorderRadius);
            if (Capture.FirstBorderSkipped)
                builder.AddComponentParameter(sequence + 8, nameof(Dataset<string, int>.BorderSkipped), true);
            if (Capture.FirstSmooth)
                builder.AddComponentParameter(sequence + 9, nameof(Dataset<string, int>.Smooth), true);
            if (Capture.FirstFillTarget is not null)
                builder.AddComponentParameter(sequence + 10, nameof(Dataset<string, int>.FillTarget), Capture.FirstFillTarget.Value);
            builder.AddComponentReferenceCapture(sequence + 11, instance => Capture.First = (Dataset<string, int>)instance);
            builder.CloseComponent();
        }

        private void AddSecond(RenderTreeBuilder builder, int sequence)
        {
            builder.OpenComponent<Dataset<string, double>>(sequence);
            builder.AddComponentParameter(sequence + 1, nameof(Dataset<string, double>.Data), Capture.SecondData);
            builder.AddComponentParameter(sequence + 2, nameof(Dataset<string, double>.Label), "Second");
            builder.AddComponentParameter(sequence + 3, nameof(Dataset<string, double>.ChartType), ChartType.Bar);
            builder.AddComponentReferenceCapture(sequence + 4, instance => Capture.Second = (Dataset<string, double>)instance);
            builder.CloseComponent();
        }
    }
}
