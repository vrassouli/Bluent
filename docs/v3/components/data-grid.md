# DataGrid<TItem> — Bluent v3 reference (#474)

> **Status:** implementation in progress on `v3/issue-474-datagrid`; unreleased. The existing [2.x DataGrid reference](../../components/data-grid.md) remains authoritative for released packages.

## Purpose

`DataGrid<TItem>` presents provider-backed business records as a virtualized, column-oriented grid. The v3 implementation uses one virtualized row stream for the complete row, while frozen columns remain visually fixed at the logical inline-start edge. The header scrolls horizontally in sync with the data viewport.

The grid owns row rendering, virtualization coordination, shared horizontal scrolling, grid-level keyboard navigation, rendered grid semantics, lifecycle, and grid-owned loading/empty/error states. The consumer owns the data source, filtering/sorting/paging policy, authorization, and accessible naming.

## Package and namespace

- Package: `Bluent.UI`
- Namespace: `Bluent.UI.Components`
- Generic constraint: `where TItem : class`

~~~razor
@using Bluent.UI.Components
@using Microsoft.AspNetCore.Components.Web.Virtualization
~~~

## Public API

The direct public parameter surface is deliberately unchanged:

| Parameter | Type | Default | Description |
| --- | --- | --- | --- |
| `ItemsProvider` | `ItemsProviderDelegate<TItem>?` | `null` | Asynchronous row source, using Blazor's virtualization request/result contract. |
| `Columns` | `RenderFragment?` | `null` | Child content containing the matching `DataGridColumn<TItem>` definitions. |
| `RowSize` | `int` | `32` | Expected fixed row height in pixels. Non-positive values use the 32px fallback. |

Public method:

~~~csharp
Task RefreshAsync()
~~~

The component also inherits its normal Bluent base members, including `Id`, `Class`, `Style`, and `AdditionalAttributes`. Pass a consumer-owned accessible name through `aria-label` or `aria-labelledby`:

~~~razor
<DataGrid TItem="Order"
          ItemsProvider="LoadOrders"
          RowSize="36"
          aria-label="Orders">
    <Columns>
        <DataGridColumn TItem="Order" Header="Order ID" Field="x => x.Id" Width="140" Frozen />
        <DataGridColumn TItem="Order" Header="Customer" Field="x => x.Customer" Width="240" />
        <DataGridColumn TItem="Order" Header="Total" Field="x => x.Total" Width="120" />
    </Columns>
</DataGrid>
~~~

The complete public contract of `DataGridColumn<TItem>` belongs to [Issue #508](https://github.com/vrassouli/Bluent/issues/508). #474 consumes and integrates that contract but does not redefine it. See the dedicated [DataGridColumn reference](data-grid-column.md) for parameters, frozen-column compatibility and controlled sorting.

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

This provides one logical provider request per virtualized range and keeps frozen and scrollable cells on the same row instance and height. Frozen columns are ordered first in the rendered logical row so their visual position, `aria-colindex`, active-cell coordinates and keyboard navigation agree. Width/frozen-column declaration behavior remains owned by #508.

### Row height

`RowSize` is used as the virtualization item size and the CSS row height. Keep the actual rendered row height fixed and equal to the configured value. Variable-height wrapping rows are not supported by this fixed-size virtualization contract.

## Rendered semantics

- Root: `role="grid"`, `tabindex="0"`, `aria-colcount`, and `aria-rowcount` when the total count is known.
- The root requires a consumer-supplied accessible name using `aria-label` or `aria-labelledby`.
- Header and data containers expose `role="row"` and one-based `aria-rowindex`; the header row is row 1 and data rows begin at row 2.
- Header cells expose `role="columnheader"`; data cells expose `role="gridcell"` and one-based `aria-colindex`.
- The focused grid root uses `aria-activedescendant` to identify the active rendered data cell. Cells themselves remain `tabindex="-1"`.
- `aria-busy` reflects an active provider request. Loading placeholders are hidden from assistive technology.
- Empty results use a localized `role="status"` message. Provider failures use a localized `role="alert"` message and are logged.

Sortable columns expose a native, keyboard-operable button within the column header. The header reports `aria-sort` when its controlled `SortDirection` is ascending or descending. `OnSort` only requests the next direction; the consumer updates the provider/query and refreshes the grid. The DataGrid does not sort or mutate the data collection itself. See the dedicated [DataGridColumn reference](data-grid-column.md) for the complete column API and compatibility contract.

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

When focus is inside a native interactive descendant (for example a button, input, link or editable field), the grid does not consume its keyboard event. The grid does not implement row selection, cell editing, or a command activation model.

## Loading, empty, error and refresh

- Loading: the root sets `aria-busy="true"` while the provider request is pending; virtualizer placeholders retain row geometry.
- Empty: a zero total count renders the localized empty status.
- Error: a provider exception is logged and a localized alert is shown. Refresh or a provider change clears the error state.
- Cancellation: an `OperationCanceledException` is not converted into an error alert.
- Refresh: `RefreshAsync()` resets provider state and asks the single virtualizer to refresh.
- Provider replacement: a changed delegate invalidates stale requests and resets row state.

The component's latest-request guard prevents an older provider completion from overwriting the current grid state. The provider should still honor cancellation and should scope data according to the host application's authorization rules.

## Render mode and lifecycle

JavaScript initialization is skipped when `RendererInfo.IsInteractive` is false, so static SSR/prerender does not attempt browser interop. The interactive module owns header/content horizontal scroll synchronization and key forwarding. Disposal removes the root keyboard listener, scroll listener, JS object references, module reference, and .NET object reference.

Do not infer complete InteractiveServer or production render-mode support from this source record alone; use the browser evidence linked below.

## Styling, RTL and high contrast

The grid consumes existing Bluent semantic theme roles and logical properties. Frozen cells use `inset-inline-start`, so the fixed edge follows the writing direction. Active-cell and root focus indications are visible; forced-colors CSS uses system colors for grid borders, active-cell outline and placeholders. Reduced-motion suppresses placeholder animation.

The expected product font comes from Bluent theme CSS (`Segoe UI` stack). No new global token is introduced by #474.

## Ownership and exclusions

**#474 owns:** grid root and row stream, virtualization coordination, shared scroll lifecycle, grid render-mode handling, grid semantics and keyboard behavior, async states, demo, documentation, tests and evidence.

**#508 owns:** the public `DataGridColumn<TItem>` contract and its field/template/width/frozen/sort-related column properties. #474 verifies the composed family boundary but does not implement that API.

The current DataGrid root API does not establish grid-owned sorting, filtering, grouping, editing, row selection, column reorder, a toolbar, an `Items` collection parameter, or paging controls. Sorting/filtering/paging policy remains with the provider/application unless a separately approved owner issue adds it.

## Design and verification

- [DataGrid design and API contract](../design/DATAGRID-DESIGN-AND-API-CONTRACT.md)
- [DataGrid source/API/asset inventory](../design/DATAGRID-API-ASSET-INVENTORY.md)
- [Issue #474 evidence log](../quality/evidence/issue-474/README.md)
- [Issue #474](https://github.com/vrassouli/Bluent/issues/474)

The editable design is in the approved Figma fallback workspace, Section `422:204`, with three boards `422:205`, `422:319` and `422:416`. Penpot was unavailable in the active session; the Figma Starter plan limit required placing the dedicated section on the existing foundation page. These are editable engineering design artifacts, not independent designer sign-off or pixel-diff certification.

The focused HtmlRenderer/contract suite passes 6/6 and the full Release solution suite passes 590/590; the Release solution build and production SSR publish pass with -warnaserror. Chrome/Edge x WebAssembly/Production InteractiveServer passed 52/52 browser assertions. Native Windows 11 High Contrast Black was also visually checked on Edge/Production InteractiveServer and the original OS setting was restored. Narrator Windows UI Automation semantics and focus transitions were inspected, but spoken output was not independently recorded or heard. The three Figma boards received engineering parity review; they are not independent designer sign-off or pixel-diff certification. See the Issue #474 evidence log for exact evidence boundaries.
