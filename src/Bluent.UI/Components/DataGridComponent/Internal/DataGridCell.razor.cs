using Microsoft.AspNetCore.Components;
using System.Globalization;

namespace Bluent.UI.Components.DataGridComponent.Internal;

public partial class DataGridCell<TItem>
    where TItem : class
{
    [Parameter, EditorRequired] public DataGridColumn<TItem> Column { get; set; } = default!;
    [Parameter] public TItem? Item { get; set; }
    [Parameter, EditorRequired] public string GridId { get; set; } = string.Empty;
    [Parameter] public int RowIndex { get; set; }
    [Parameter] public int ColumnIndex { get; set; }
    [Parameter] public bool IsHeader { get; set; }
    [Parameter] public bool IsActive { get; set; }
    [Parameter] public double FrozenOffset { get; set; }
    [CascadingParameter] private DataGrid<TItem>? OwnerGrid { get; set; }

    private Task HandlePointerActivationAsync() =>
        IsHeader || OwnerGrid is null
            ? Task.CompletedTask
            : OwnerGrid.HandleCellPointerActivationAsync((RowIndex, ColumnIndex));

    private string GetCellId() =>
        IsHeader
            ? GridId + "-header-" + ColumnIndex
            : GridId + "-cell-" + RowIndex + "-" + ColumnIndex;

    private string GetClass()
    {
        var classes = Column.GetClasses(Item).ToList();

        if (Column.IsFrozen)
            classes.Add("is-frozen");

        if (IsHeader)
            classes.Add("header-cell");

        if (IsActive)
            classes.Add("is-active");

        return string.Join(' ', classes.Where(value => !string.IsNullOrWhiteSpace(value)));
    }

    private string GetStyle()
    {
        var style = Column.GetStyle();

        if (Column.IsFrozen)
        {
            var offset = FrozenOffset.ToString(CultureInfo.InvariantCulture);
            style += ";inset-inline-start:" + offset + "px";
        }

        return style;
    }

    private string GetContentClass() =>
        Column.Wrap ? "content" : "content text-truncate";

    private RenderFragment? GetContent()
    {
        if (IsHeader)
        {
            return builder =>
            {
                if (Column.Sortable)
                {
                    builder.OpenElement(0, "button");
                    builder.AddAttribute(1, "type", "button");
                    builder.AddAttribute(2, "class", "bui-data-grid-sort-button");
                    builder.AddAttribute(3, "aria-label", Column.GetSortButtonLabel());
                    builder.AddAttribute(4, "onclick", EventCallback.Factory.Create(this, Column.RequestSortAsync));

                    builder.OpenElement(5, "span");
                    builder.AddAttribute(6, "class", GetContentClass());
                    builder.AddContent(7, Column.GetHeader());
                    builder.CloseElement();

                    builder.OpenElement(8, "span");
                    builder.AddAttribute(9, "class", "bui-data-grid-sort-indicator");
                    builder.AddAttribute(10, "aria-hidden", "true");
                    builder.AddContent(11, Column.GetSortIndicator());
                    builder.CloseElement();

                    builder.CloseElement();
                }
                else
                {
                    builder.OpenElement(0, "div");
                    builder.AddAttribute(1, "class", GetContentClass());
                    builder.AddContent(2, Column.GetHeader());
                    builder.CloseElement();
                }
            };
        }

        if (Item is null)
            return null;

        if (Column.ChildContent is not null)
            return Column.ChildContent.Invoke(Item);

        return builder =>
        {
            builder.OpenElement(0, "div");
            builder.AddAttribute(1, "class", GetContentClass());
            builder.AddContent(2, Column.GetData(Item));
            builder.CloseElement();
        };
    }
}
