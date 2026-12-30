using Microsoft.AspNetCore.Components;

namespace Bluent.UI.Components.DataGridComponent.Internal;

public partial class DataGridRow<TItem>
    where TItem : class
{
    private DataGridColumn<TItem>[] _renderedColumns = [];

    [Parameter, EditorRequired] public IEnumerable<DataGridColumn<TItem>> Columns { get; set; } = [];
    [Parameter] public TItem? Item { get; set; }
    [Parameter, EditorRequired] public string GridId { get; set; } = string.Empty;
    [Parameter] public bool IsHeader { get; set; }
    [Parameter] public int RowIndex { get; set; }
    [Parameter] public int ActiveRowIndex { get; set; }
    [Parameter] public int ActiveColumnIndex { get; set; }

    protected override void OnParametersSet()
    {
        var columns = Columns.ToArray();

        _renderedColumns = columns.Where(column => column.IsFrozen)
            .Concat(columns.Where(column => !column.IsFrozen))
            .ToArray();

        base.OnParametersSet();
    }

    private double GetFrozenOffset(int columnIndex)
    {
        var offset = 0d;

        for (var index = 0; index < columnIndex; index++)
        {
            if (_renderedColumns[index].IsFrozen)
                offset += _renderedColumns[index].Width;
        }

        return offset;
    }
}