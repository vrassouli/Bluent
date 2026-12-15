using Bluent.UI.Components;
using Microsoft.AspNetCore.Components;
using System.Globalization;
using System.Reflection;

namespace RegexSampleGeneratorTest;

public sealed class DataGridColumnContractTests
{
    [Test]
    public void FieldExpressionIsRecompiledWhenParameterChanges()
    {
        var column = new DataGridColumn<Order>();
        SetParameter(column, nameof(DataGridColumn<Order>.Field),
            (System.Linq.Expressions.Expression<Func<Order, object?>>)(item => item.Number));
        ApplyParameters(column);
        Assert.That(GetData(column, new Order(12, "First")), Is.EqualTo(12));

        SetParameter(column, nameof(DataGridColumn<Order>.Field),
            (System.Linq.Expressions.Expression<Func<Order, object?>>)(item => item.Name));
        ApplyParameters(column);
        Assert.That(GetData(column, new Order(34, "Second")), Is.EqualTo("Second"));

        SetParameter<System.Linq.Expressions.Expression<Func<Order, object?>>?>(column, nameof(DataGridColumn<Order>.Field), null);
        ApplyParameters(column);
        Assert.That(GetData(column, new Order(56, "Third")), Is.Null);
    }

    [Test]
    public void WidthUsesInvariantCssNumberFormatting()
    {
        var previousCulture = CultureInfo.CurrentCulture;
        try
        {
            CultureInfo.CurrentCulture = CultureInfo.GetCultureInfo("fa-IR");
            var column = new DataGridColumn<Order>();
            SetParameter(column, nameof(DataGridColumn<Order>.Width), 1234.5);
            Assert.That(GetStyle(column), Is.EqualTo("width:1234.5px"));
        }
        finally
        {
            CultureInfo.CurrentCulture = previousCulture;
        }
    }

    [TestCase(0)]
    [TestCase(-1)]
    [TestCase(double.NaN)]
    [TestCase(double.PositiveInfinity)]
    [TestCase(double.NegativeInfinity)]
    public void NonPositiveOrNonFiniteWidthsAreRejected(double width)
    {
        var column = new DataGridColumn<Order>();
        SetParameter(column, nameof(DataGridColumn<Order>.Width), width);
        var exception = Assert.Throws<TargetInvocationException>(() => ApplyParameters(column));
        Assert.That(exception!.InnerException, Is.TypeOf<ArgumentOutOfRangeException>());
    }

    [Test]
    public void SortDirectionCyclesThroughAscendingDescendingAndNone()
    {
        var column = new DataGridColumn<Order>();
        SetParameter(column, nameof(DataGridColumn<Order>.Sortable), true);
        SetParameter(column, nameof(DataGridColumn<Order>.OnSort),
            EventCallback.Factory.Create<DataGridSortDirection>(new object(), _ => Task.CompletedTask));

        Assert.That(GetNextSortDirection(column), Is.EqualTo(DataGridSortDirection.Ascending));
        SetParameter(column, nameof(DataGridColumn<Order>.SortDirection), DataGridSortDirection.Ascending);
        Assert.That(GetNextSortDirection(column), Is.EqualTo(DataGridSortDirection.Descending));
        SetParameter(column, nameof(DataGridColumn<Order>.SortDirection), DataGridSortDirection.Descending);
        Assert.That(GetNextSortDirection(column), Is.EqualTo(DataGridSortDirection.None));
    }

    [Test]
    public void SortableColumnRequiresCallback()
    {
        var column = new DataGridColumn<Order>();
        SetParameter(column, nameof(DataGridColumn<Order>.Sortable), true);
        var exception = Assert.Throws<TargetInvocationException>(() => ApplyParameters(column));
        Assert.That(exception!.InnerException, Is.TypeOf<InvalidOperationException>());
    }

    [Test]
    public void SortDirectionRequiresSortableColumn()
    {
        var column = new DataGridColumn<Order>();
        SetParameter(column, nameof(DataGridColumn<Order>.SortDirection), DataGridSortDirection.Ascending);
        var exception = Assert.Throws<TargetInvocationException>(() => ApplyParameters(column));
        Assert.That(exception!.InnerException, Is.TypeOf<InvalidOperationException>());
    }

    [Test]
    public async Task SortRequestInvokesConsumerCallbackWithoutMutatingColumnState()
    {
        DataGridSortDirection? requested = null;
        var column = new DataGridColumn<Order>();
        SetParameter(column, nameof(DataGridColumn<Order>.Sortable), true);
        SetParameter(column, nameof(DataGridColumn<Order>.SortDirection), DataGridSortDirection.None);
        SetParameter(column, nameof(DataGridColumn<Order>.OnSort),
            EventCallback.Factory.Create<DataGridSortDirection>(new object(), value =>
            {
                requested = value;
                return Task.CompletedTask;
            }));

        await (Task)Invoke(column, "RequestSortAsync")!;

        Assert.Multiple(() =>
        {
            Assert.That(requested, Is.EqualTo(DataGridSortDirection.Ascending));
            Assert.That(column.SortDirection, Is.EqualTo(DataGridSortDirection.None));
        });
    }

    [Test]
    public void ExistingFrozenAliasRemainsAvailableAlongsideCanonicalName()
    {
        var column = new DataGridColumn<Order>();
        SetParameter(column, nameof(DataGridColumn<Order>.Frozen), true);
        Assert.That(typeof(DataGridColumn<Order>).GetProperty(nameof(DataGridColumn<Order>.Freezed)), Is.Not.Null);
        Assert.That(GetProperty(column, "IsFrozen"), Is.True);
    }

    private static void SetParameter<TValue>(DataGridColumn<Order> column, string name, TValue value) =>
        typeof(DataGridColumn<Order>).GetProperty(name)!.SetValue(column, value);
    private static void ApplyParameters(DataGridColumn<Order> column) => Invoke(column, "OnParametersSet");
    private static object? GetData(DataGridColumn<Order> column, Order item) => Invoke(column, "GetData", item);
    private static string GetStyle(DataGridColumn<Order> column) => (string)Invoke(column, "GetStyle")!;
    private static DataGridSortDirection GetNextSortDirection(DataGridColumn<Order> column) =>
        (DataGridSortDirection)Invoke(column, "GetNextSortDirection")!;
    private static object? GetProperty(DataGridColumn<Order> column, string name) =>
        typeof(DataGridColumn<Order>).GetProperty(name, BindingFlags.Instance | BindingFlags.NonPublic)!.GetValue(column);
    private static object? Invoke(DataGridColumn<Order> column, string name, params object?[]? args) =>
        typeof(DataGridColumn<Order>).GetMethod(name, BindingFlags.Instance | BindingFlags.NonPublic)!.Invoke(column, args);

    private sealed record Order(int Number, string Name);
}

