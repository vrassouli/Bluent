using Bluent.UI.Components.DataGridComponent.Resources;
using Bluent.UI.Extensions;
using Microsoft.AspNetCore.Components;
using Microsoft.Extensions.Localization;
using System.Globalization;
using System.Linq.Expressions;

namespace Bluent.UI.Components;

public class DataGridColumn<TItem> : ComponentBase, IDisposable
    where TItem : class
{
    private Expression<Func<TItem, object?>>? _cachedField;
    private Func<TItem, object?>? _fieldFunc;
    private bool _isRegistered;
    private bool _registeredFrozen;

    [CascadingParameter] public DataGrid<TItem> DataGrid { get; set; } = default!;
    [Parameter] public string? Header { get; set; }
    [Parameter] public Expression<Func<TItem, object?>>? Field { get; set; }
    [Parameter] public Func<TItem, IEnumerable<string>>? CellClasses { get; set; }
    [Parameter] public Func<IEnumerable<string>>? HeaderClasses { get; set; }
    [Parameter] public RenderFragment<TItem>? ChildContent { get; set; }
    [Parameter] public string? Format { get; set; }
    [Parameter] public double Width { get; set; } = 150;
    [Parameter] public bool Wrap { get; set; }

    /// <summary>
    /// Keeps this column at the logical inline-start edge of the grid.
    /// </summary>
    [Parameter] public bool Frozen { get; set; }

    /// <summary>
    /// Legacy spelling retained for source and binary compatibility. Use <see cref="Frozen"/>.
    /// </summary>
    [Parameter] public bool Freezed { get; set; }

    /// <summary>
    /// Enables a keyboard-accessible sort action in this column's header.
    /// </summary>
    [Parameter] public bool Sortable { get; set; }

    /// <summary>
    /// The current sort state supplied by the consumer. The column does not sort data itself.
    /// </summary>
    [Parameter] public DataGridSortDirection SortDirection { get; set; }

    /// <summary>
    /// Requests the consumer to apply the next sort direction through its data provider.
    /// </summary>
    [Parameter] public EventCallback<DataGridSortDirection> OnSort { get; set; }

    [Inject] private IStringLocalizer<DataGridResources> Localizer { get; set; } = default!;

    internal bool IsFrozen => Frozen || Freezed;

    protected override void OnInitialized()
    {
        if (DataGrid is null)
            throw new InvalidOperationException(
                $"{nameof(DataGridColumn<TItem>)} must be nested inside a {nameof(DataGrid<TItem>)}.");

        DataGrid.AddColumn(this);
        _isRegistered = true;
        _registeredFrozen = IsFrozen;

        base.OnInitialized();
    }

    protected override void OnParametersSet()
    {
        if (!double.IsFinite(Width) || Width <= 0)
            throw new ArgumentOutOfRangeException(nameof(Width), Width, "Column width must be a positive finite number of pixels.");

        if (!Enum.IsDefined(typeof(DataGridSortDirection), SortDirection))
            throw new ArgumentOutOfRangeException(nameof(SortDirection), SortDirection, "The sort direction is not supported.");

        if (Sortable && !OnSort.HasDelegate)
            throw new InvalidOperationException(
                $"{nameof(DataGridColumn<TItem>)} with {nameof(Sortable)} enabled must provide an {nameof(OnSort)} callback.");

        if (!Sortable && SortDirection != DataGridSortDirection.None)
            throw new InvalidOperationException(
                $"{nameof(SortDirection)} can only be set when {nameof(Sortable)} is enabled.");

        if (!ReferenceEquals(_cachedField, Field))
        {
            _cachedField = Field;
            _fieldFunc = Field?.Compile();
        }

        if (_isRegistered && _registeredFrozen != IsFrozen)
        {
            DataGrid.AddColumn(this);
            _registeredFrozen = IsFrozen;
        }

        base.OnParametersSet();
    }

    public void Dispose()
    {
        if (_isRegistered && DataGrid is not null)
        {
            DataGrid.RemoveColumn(this);
            _isRegistered = false;
        }
    }

    internal string GetHeader()
    {
        return Header ?? Field?.GetDisplayName() ?? string.Empty;
    }

    internal object? GetData(TItem item)
    {
        if (_fieldFunc is not null)
        {
            var value = _fieldFunc.Invoke(item);

            if (value is Enum enumVal)
                value = enumVal.GetDisplayName();

            if (!string.IsNullOrEmpty(Format))
                return string.Format(CultureInfo.CurrentCulture, Format, value);

            return value;
        }

        return null;
    }

    internal string GetStyle()
    {
        return $"width:{Width.ToString(CultureInfo.InvariantCulture)}px";
    }

    internal DataGridSortDirection GetNextSortDirection()
    {
        return SortDirection switch
        {
            DataGridSortDirection.None => DataGridSortDirection.Ascending,
            DataGridSortDirection.Ascending => DataGridSortDirection.Descending,
            DataGridSortDirection.Descending => DataGridSortDirection.None,
            _ => DataGridSortDirection.None
        };
    }

    internal Task RequestSortAsync()
    {
        return Sortable && OnSort.HasDelegate
            ? OnSort.InvokeAsync(GetNextSortDirection())
            : Task.CompletedTask;
    }

    internal string GetSortButtonLabel()
    {
        var resourceKey = GetNextSortDirection() switch
        {
            DataGridSortDirection.Ascending => "SortColumnAscending",
            DataGridSortDirection.Descending => "SortColumnDescending",
            DataGridSortDirection.None => "ClearColumnSort",
            _ => "SortColumnAscending"
        };

        return Localizer[resourceKey, GetHeader()].Value;
    }

    internal string GetSortIndicator()
    {
        return SortDirection switch
        {
            DataGridSortDirection.Ascending => "↑",
            DataGridSortDirection.Descending => "↓",
            _ => "↕"
        };
    }

    internal string? GetAriaSortValue()
    {
        return SortDirection switch
        {
            DataGridSortDirection.Ascending => "ascending",
            DataGridSortDirection.Descending => "descending",
            _ => null
        };
    }

    internal IEnumerable<string> GetClasses(TItem? item)
    {
        yield return "cell";

        if (item is not null && CellClasses is not null)
        {
            foreach (var cellClass in CellClasses(item))
                yield return cellClass;
        }
        else if (item is null && HeaderClasses is not null)
        {
            foreach (var cellClass in HeaderClasses())
                yield return cellClass;
        }

        if (item is null && Sortable)
            yield return "is-sortable";

        if (item is null && SortDirection == DataGridSortDirection.Ascending)
            yield return "is-sorted-ascending";
        else if (item is null && SortDirection == DataGridSortDirection.Descending)
            yield return "is-sorted-descending";
    }
}
