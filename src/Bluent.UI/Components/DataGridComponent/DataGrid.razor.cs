using Bluent.UI.Components.DataGridComponent.Resources;
using Bluent.UI.Interops;
using Bluent.UI.Interops.Abstractions;
using Microsoft.AspNetCore.Components;
using Microsoft.AspNetCore.Components.Web;
using Microsoft.AspNetCore.Components.Web.Virtualization;
using Microsoft.Extensions.Localization;
using Microsoft.Extensions.Logging;
using Microsoft.JSInterop;
using System.Globalization;
using System.Runtime.CompilerServices;

namespace Bluent.UI.Components;

public partial class DataGrid<TItem> : IDataGridEventHandler, IAsyncDisposable
    where TItem : class
{
    private readonly List<DataGridColumn<TItem>> _columns = [];
    private ConditionalWeakTable<TItem, RowIndexHolder> _rowIndexes = new();

    private DataGridInterop? _interop;
    private Virtualize<TItem>? _virtualizer;
    private ItemsProviderDelegate<TItem>? _previousItemsProvider;
    private Exception? _loadError;
    private int? _totalItemCount;
    private int _activeRowIndex;
    private int _activeColumnIndex;
    private bool _hasActiveCell;
    private bool _isGridFocused;
    private int _requestVersion;
    private bool _isLoading;
    private bool _disposed;

    [Parameter] public ItemsProviderDelegate<TItem>? ItemsProvider { get; set; }
    [Parameter] public RenderFragment? Columns { get; set; }
    [Parameter] public int RowSize { get; set; } = 32;

    [Inject] private IJSRuntime JsRuntime { get; set; } = default!;
    [Inject] private ILogger<DataGrid<TItem>> Logger { get; set; } = default!;
    [Inject] private IStringLocalizer<DataGridResources> Localizer { get; set; } = default!;

    internal int EffectiveRowSize => RowSize > 0 ? RowSize : 32;

    protected override void OnInitialized()
    {
        _interop = new DataGridInterop(this, JsRuntime);
        base.OnInitialized();
    }

    protected override async Task OnParametersSetAsync()
    {
        if (_previousItemsProvider != ItemsProvider)
        {
            _previousItemsProvider = ItemsProvider;
            ResetProviderState();

            if (ItemsProvider is null)
                _totalItemCount = 0;

            if (_virtualizer is not null)
                await _virtualizer.RefreshDataAsync();
        }

        await base.OnParametersSetAsync();
    }

    protected override async Task OnAfterRenderAsync(bool firstRender)
    {
        await base.OnAfterRenderAsync(firstRender);

        if (!RendererInfo.IsInteractive)
            return;

        if (firstRender && _interop is not null)
            await _interop.Initialize();
    }

    public override async ValueTask DisposeAsync()
    {
        _disposed = true;
        Interlocked.Increment(ref _requestVersion);

        try
        {
            if (_interop is not null)
                await _interop.DisposeAsync();
        }
        finally
        {
            _interop = null;
            _rowIndexes = new ConditionalWeakTable<TItem, RowIndexHolder>();
            await base.DisposeAsync();
        }
    }

    public override IEnumerable<string> GetClasses()
    {
        yield return "bui-data-grid";
    }

    private string GetGridStyle()
    {
        var rowSize = EffectiveRowSize.ToString(CultureInfo.InvariantCulture);
        var rowSizeStyle = "--bui-data-grid-row-size:" + rowSize + "px";

        return string.IsNullOrWhiteSpace(Style)
            ? rowSizeStyle
            : Style.TrimEnd().TrimEnd(';') + ";" + rowSizeStyle;
    }

    private int? GetAriaRowCount() =>
        _totalItemCount is int total ? total + 1 : null;

    private string? GetActiveDescendant() =>
        _hasActiveCell && _totalItemCount > 0 && _columns.Count > 0
            ? Id + "-cell-" + _activeRowIndex + "-" + _activeColumnIndex
            : null;

    private void HandleGridFocus(FocusEventArgs _)
    {
        _isGridFocused = true;

        if (!_hasActiveCell && _totalItemCount is > 0 && _columns.Count > 0)
            SetActiveCell(0, 0);
    }

    private void HandleGridBlur(FocusEventArgs _) => _isGridFocused = false;

    internal Task HandleCellPointerActivationAsync((int RowIndex, int ColumnIndex) cell)
    {
        if (_disposed || _totalItemCount is not int total || total <= 0 ||
            cell.RowIndex < 0 || cell.RowIndex >= total ||
            cell.ColumnIndex < 0 || cell.ColumnIndex >= _columns.Count)
            return Task.CompletedTask;

        SetActiveCell(cell.RowIndex, cell.ColumnIndex);
        return Task.CompletedTask;
    }

    private void SetActiveCell(int rowIndex, int columnIndex)
    {
        _activeRowIndex = rowIndex;
        _activeColumnIndex = columnIndex;
        _hasActiveCell = true;
    }

    private int GetRowIndex(TItem item) =>
        _rowIndexes.TryGetValue(item, out var rowIndex) ? rowIndex.Value : 0;

    private async ValueTask<ItemsProviderResult<TItem>> LoadItemsAsync(ItemsProviderRequest request)
    {
        var provider = ItemsProvider;
        if (provider is null)
        {
            _isLoading = false;
            _totalItemCount = 0;
            return new ItemsProviderResult<TItem>(Array.Empty<TItem>(), 0);
        }

        var requestVersion = Interlocked.Increment(ref _requestVersion);
        _isLoading = true;

        // Publish the busy state before waiting for the asynchronous provider.
        if (!_disposed)
            await InvokeAsync(StateHasChanged);

        try
        {
            var result = await provider(request);

            if (requestVersion == Volatile.Read(ref _requestVersion))
            {
                _isLoading = false;
                _loadError = null;
                _totalItemCount = result.TotalItemCount;

                var rowIndex = request.StartIndex;
                foreach (var item in result.Items)
                {
                    if (item is null)
                        continue;

                    _rowIndexes.Remove(item);
                    _rowIndexes.Add(item, new RowIndexHolder(rowIndex++));
                }

                if (_totalItemCount > 0 && _activeRowIndex >= _totalItemCount)
                    _activeRowIndex = _totalItemCount.Value - 1;

                if (_isGridFocused && !_hasActiveCell && _totalItemCount > 0 && _columns.Count > 0)
                    SetActiveCell(0, 0);

                if (!_disposed)
                    await InvokeAsync(StateHasChanged);
            }

            return result;
        }
        catch (OperationCanceledException)
        {
            if (requestVersion == Volatile.Read(ref _requestVersion))
                _isLoading = false;

            throw;
        }
        catch (Exception exception)
        {
            if (requestVersion == Volatile.Read(ref _requestVersion))
            {
                _isLoading = false;
                _loadError = exception;
                _totalItemCount = 0;
                _rowIndexes = new ConditionalWeakTable<TItem, RowIndexHolder>();
                Logger.LogError(exception, "DataGrid {GridId} failed to load records.", Id);

                if (!_disposed)
                    await InvokeAsync(StateHasChanged);
            }

            return new ItemsProviderResult<TItem>(Array.Empty<TItem>(), 0);
        }
    }

    private void ResetProviderState()
    {
        Interlocked.Increment(ref _requestVersion);
        _rowIndexes = new ConditionalWeakTable<TItem, RowIndexHolder>();
        _totalItemCount = null;
        _loadError = null;
        _isLoading = false;
    }

    public async Task RefreshAsync()
    {
        ResetProviderState();
        await InvokeAsync(StateHasChanged);
        await Task.Yield();

        if (_virtualizer is not null)
            await _virtualizer.RefreshDataAsync();
    }

    [JSInvokable]
    public async Task HandleGridKeyDownAsync(string key, bool isRtl, int pageSize, bool ctrlKey)
    {
        if (_disposed || _totalItemCount is not int total || total <= 0 || _columns.Count == 0)
            return;

        var lastRow = total - 1;
        var lastColumn = _columns.Count - 1;
        var nextRow = _hasActiveCell ? _activeRowIndex : 0;
        var nextColumn = _hasActiveCell ? _activeColumnIndex : 0;
        var handled = true;

        switch (key)
        {
            case "ArrowDown":
                nextRow++;
                break;
            case "ArrowUp":
                nextRow--;
                break;
            case "ArrowRight":
                nextColumn += isRtl ? -1 : 1;
                break;
            case "ArrowLeft":
                nextColumn += isRtl ? 1 : -1;
                break;
            case "Home" when ctrlKey:
                nextRow = 0;
                nextColumn = 0;
                break;
            case "End" when ctrlKey:
                nextRow = lastRow;
                nextColumn = lastColumn;
                break;
            case "Home":
                nextColumn = 0;
                break;
            case "End":
                nextColumn = lastColumn;
                break;
            case "PageDown":
                nextRow += Math.Max(1, pageSize);
                break;
            case "PageUp":
                nextRow -= Math.Max(1, pageSize);
                break;
            default:
                handled = false;
                break;
        }

        if (!handled)
            return;

        SetActiveCell(Math.Clamp(nextRow, 0, lastRow), Math.Clamp(nextColumn, 0, lastColumn));

        if (_interop is not null)
            await _interop.ScrollToRowAsync(_activeRowIndex, EffectiveRowSize);

        if (!_disposed)
            await InvokeAsync(StateHasChanged);
    }

    internal void AddColumn(DataGridColumn<TItem> column)
    {
        var activeColumn = _columns.ElementAtOrDefault(_activeColumnIndex);
        _columns.Remove(column);

        var insertionIndex = column.IsFrozen
            ? _columns.FindLastIndex(existing => existing.IsFrozen) + 1
            : _columns.Count;

        _columns.Insert(insertionIndex, column);

        var retainedActiveColumn = activeColumn is not null && _columns.Contains(activeColumn)
            ? activeColumn
            : column;

        _activeColumnIndex = Math.Max(0, _columns.IndexOf(retainedActiveColumn));
        _ = InvokeAsync(StateHasChanged);
    }

    internal void RemoveColumn(DataGridColumn<TItem> column)
    {
        if (!_columns.Remove(column))
            return;

        _activeColumnIndex = Math.Clamp(_activeColumnIndex, 0, Math.Max(0, _columns.Count - 1));
        _ = InvokeAsync(StateHasChanged);
    }

    private sealed class RowIndexHolder(int value)
    {
        public int Value { get; } = value;
    }
}
