# Data Grid — Bluent 3.0.0 consumer reference

> Contract baseline: v3.0.0 (1886403f11e4c547d9b394b0d269e743c15f3dd5).
> API tables are generated from the compiled public-contract snapshot.

## DataGrid

- Package: Bluent.UI
- Namespace: Bluent.UI.Components
- CLR type: Bluent.UI.Components.DataGrid`1
- Family: DataGrid
- Demo route: /components/data-grids
- Consumer role: standalone-component
- Composition: No parent component is declared by the audited consumer contract.


### Generic parameters and constraints

- Parameters: TItem
- Constraint: TItem : class

### Direct parameters

| Name | CLR type | Kind | EditorRequired | Default |
|---|---|---|---:|---|
| Columns | Microsoft.AspNetCore.Components.RenderFragment | render-fragment | No | Not explicitly initialized in source |
| ItemsProvider | Microsoft.AspNetCore.Components.Web.Virtualization.ItemsProviderDelegate`1<!0> | parameter | No | Not explicitly initialized in source |
| RowSize | Int32 | parameter | No | 32 |
### Inherited Bluent and framework parameters

| Name | CLR type | Kind | EditorRequired | Default |
|---|---|---|---:|---|
| DisplayTooltipArrow | Boolean | parameter | No | Not explicitly initialized in source |
| Tooltip | String | parameter | No | Not explicitly initialized in source |
| TooltipAppearance | Bluent.UI.Components.PopoverAppearance | parameter | No | PopoverAppearance.Default |
| TooltipContent | Microsoft.AspNetCore.Components.RenderFragment | render-fragment | No | Not explicitly initialized in source |
| TooltipPlacement | Bluent.UI.Components.Placement | parameter | No | Placement.Top |
| AdditionalAttributes | System.Collections.Generic.Dictionary`2<String,Object> | parameter | No | Not explicitly initialized in source |
| Class | String | parameter | No | Not explicitly initialized in source |
| Style | String | parameter | No | Not explicitly initialized in source |
### Cascading parameters (not consumer-settable)

None recorded in the compiled contract.
### Declared public CLR methods

These are public CLR declarations, not automatically supported consumer operations. Call only methods documented as consumer-callable.

- DisposeAsync():System.Threading.Tasks.ValueTask | generic=0
- GetClasses():System.Collections.Generic.IEnumerable`1<String> | generic=0
- HandleGridKeyDownAsync(String,Boolean,Int32,Boolean):System.Threading.Tasks.Task | generic=0
- RefreshAsync():System.Threading.Tasks.Task | generic=0


### Enum members

#### Bluent.UI.Components.PopoverAppearance

Default, Brand, Inverted

#### Bluent.UI.Components.Placement

Top, Bottom, Left, Right, TopStart, TopEnd, RightStart, RightEnd, BottomStart, BottomEnd, LeftStart, LeftEnd

### Defaults and content slots

Defaults shown in the API tables are source declaration initializers. When no initializer is shown, the default is not inferred. RenderFragment parameters are Razor content slots; cascading parameters are supplied by the owning parent and are not consumer-settable.

# Curated consumer guidance

## Purpose

`DataGrid<TItem>` presents provider-backed business records as a virtualized, column-oriented grid. The v3 implementation uses one virtualized row stream for the complete row, while frozen columns remain visually fixed at the logical inline-start edge. The header scrolls horizontally in sync with the data viewport.

The grid owns row rendering, virtualization coordination, shared horizontal scrolling, grid-level keyboard navigation, rendered grid semantics, lifecycle, and grid-owned loading/empty/error states. The consumer owns the data source, filtering/sorting/paging policy, authorization, and accessible naming.
## Data source and virtualization

Use a `ItemsProviderDelegate<TItem>` that observes the supplied request's cancellation token and returns the total count for the logical data set.

~~~csharp
private ValueTask<ItemsProviderResult<Order>> LoadOrders(ItemsProviderRequest request)
{
    request.CancellationToken.ThrowIfCancellationRequested();

    var page = _orders
        .Skip(request.StartIndex)
        .Take(request.Count)
        .ToArray();

    return ValueTask.FromResult(
        new ItemsProviderResult<Order>(page, _orders.Count));
}
~~~

### Frozen columns use one row stream

The v3 grid renders each row once. Frozen and scrollable cells are siblings in that same row; frozen cells use logical sticky positioning. The component no longer creates separate frozen and main `Virtualize<TItem>` streams that call the same provider independently.

### Row height

`RowSize` is used as the virtualization item size and the CSS row height. Keep the actual rendered row height fixed and equal to the configured value. Variable-height wrapping rows are not supported by this fixed-size virtualization contract.
## Rendered semantics

- Root: `role="grid"`, `tabindex="0"`, `aria-colcount`, and `aria-rowcount` when the total count is known.
- The root requires a consumer-supplied accessible name using `aria-label` or `aria-labelledby`.
- Header and data containers expose `role="row"` and one-based `aria-rowindex`; the header row is row 1 and data rows begin at row 2.
- Header cells expose `role="columnheader"`; data cells expose `role="gridcell"` and one-based `aria-colindex`.
- The focused grid root uses `aria-activedescendant` to identify the active rendered data cell. Cells themselves remain `tabindex="-1"`; the grid remains the single sequential Tab stop.
- No data cell is marked `is-active` solely because its coordinates default to `(0, 0)`. Focusing the grid initializes the active cell to the first data cell when rows and columns are available; a focus event that precedes provider completion initializes it when data arrives.
- Clicking a plain data cell moves the same grid-owned active row/column coordinates and `aria-activedescendant` to that cell. The pointer path does not create selection state, a new tab stop, or a public API.
- A plain-cell pointer activation focuses the grid root so its one-tab-stop / active-descendant model remains coherent. Clicks within native interactive descendants still activate their containing cell, but do not steal focus from the nested control.
- `aria-busy` reflects an active provider request. Loading placeholders are hidden from assistive technology.
- Empty results use a localized `role="status"` message. Provider failures use a localized `role="alert"` message and are logged.

Sortable columns expose a native, keyboard-operable button within the column header. The header reports `aria-sort` when its controlled `SortDirection` is ascending or descending. `OnSort` only requests the next direction; the consumer updates the provider/query and refreshes the grid. The DataGrid does not sort or mutate the data collection itself. See the dedicated DataGridColumn reference for the complete column API and compatibility contract.
## Keyboard interaction

The root grid is the single sequential Tab stop. Once focused:

| Key | Behavior |
| --- | --- |
| Arrow Up / Down | Move active cell one row. |
| Arrow Left / Right | Move one column; physical direction is interpreted in the current writing direction. |
| Home / End | Move to first / last cell in the current row. |
| Ctrl + Home / Ctrl + End | Move to the first / last cell in the grid. |
| Page Up / Page Down | Move by approximately one visible page of rows. |
| Tab / Shift + Tab | Enter or leave the grid using normal document tab order; focus is not trapped. |

When focus is inside a native interactive descendant (for example a button, input, link or editable field), the grid does not consume its keyboard event. Pointer activation of that descendant keeps focus on the control while updating the containing active cell. The grid does not implement row selection, cell editing, or a command activation model.
## Loading, empty, error and refresh

- Loading: the root sets `aria-busy="true"` while the provider request is pending; virtualizer placeholders retain row geometry.
- Empty: a zero total count renders the localized empty status.
- Error: a provider exception is logged and a localized alert is shown. Refresh or a provider change clears the error state.
- Cancellation: an `OperationCanceledException` is not converted into an error alert.
- Refresh: `RefreshAsync()` resets provider state and asks the single virtualizer to refresh.
- Provider replacement: a changed delegate invalidates stale requests and resets row state.

The component's latest-request guard prevents an older provider completion from overwriting the current grid state. The provider should still honor cancellation and should scope data according to the host application's authorization rules.
## Render mode and lifecycle

JavaScript initialization is skipped when `RendererInfo.IsInteractive` is false, so static SSR/prerender does not attempt browser interop. The interactive module owns header/content horizontal scroll synchronization, key forwarding, and focusing the single grid tab stop for plain-cell pointer activation. Disposal removes the root keyboard and click listeners, scroll listener, JS object references, module reference, and .NET object reference.
## Styling, RTL and high contrast

The grid consumes existing Bluent semantic theme roles and logical properties. Frozen cells use `inset-inline-start`, so the fixed edge follows the writing direction. Active-cell and root focus indications are visible; forced-colors CSS uses system colors for grid borders, active-cell outline and placeholders. Reduced-motion suppresses placeholder animation.
