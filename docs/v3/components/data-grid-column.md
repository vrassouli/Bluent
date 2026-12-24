# DataGridColumn<TItem> — Bluent v3 reference (#508)

> **Implemented and merged:** PR #673 merged into `bluent-v3` on 2026-12-15; Issue #508 is closed and Project #5 Status is `Done`. This is unreleased v3 integration; existing 2.x DataGridColumn documentation remains authoritative for released consumers.

## Purpose and ownership

DataGridColumn<TItem> declares one column inside a matching DataGrid<TItem>. It defines the header and value expression, width, custom cell content, styling hooks, frozen placement and optional consumer-controlled sorting affordance.

The column registers itself with the matching DataGrid during initialization and unregisters when disposed. It does not own rows, provider requests, actual sorting a collection, filtering, paging, grid keyboard navigation or the grid accessibility model. The root and single virtualized row stream belong to DataGrid #474.

## Package and namespace

- Package: Bluent.UI
- Namespace: Bluent.UI.Components
- Generic constraint: where TItem : class

## Parameters

| Parameter | Type | Default | Description |
| --- | --- | --- | --- |
| Header | string? | null | Explicit visible header; falls back to the display name of Field, then an empty string. |
| Field | Expression<Func<TItem, object?>>? | null | Reads a value from a row item when no custom ChildContent is provided. The compiled delegate is refreshed when the expression changes. |
| CellClasses | Func<TItem, IEnumerable<string>>? | null | Adds classes to each data cell based on its item. |
| HeaderClasses | Func<IEnumerable<string>>? | null | Adds classes to the header cell. |
| ChildContent | RenderFragment<TItem>? | null | Optional custom cell content; replaces default formatted field-value rendering. |
| Format | string? | null | Applies composite formatting to the default field value using the current culture. |
| Width | double | 150 | Fixed column width in CSS pixels. Must be positive and finite. CSS serialization uses invariant numeric formatting. |
| Wrap | bool | false | Uses the wrapping content class instead of the default truncating content class. It does not change the grid fixed row-height virtualization contract. |
| Frozen | bool | false | Keeps the column at the logical inline-start edge. This is the preferred spelling. |
| Freezed | bool | false | Legacy spelling retained for source and binary compatibility. Frozen OR Freezed determines frozen placement. |
| Sortable | bool | false | Opts the header into a native, keyboard-operable sort button. Requires OnSort. |
| SortDirection | DataGridSortDirection | None | Controlled sort state supplied by the consumer. A non-None direction requires Sortable. |
| OnSort | EventCallback<DataGridSortDirection> | default callback | Receives the next requested direction. The consumer owns the provider/data operation and passes the resulting SortDirection back. |

## Frozen placement

Frozen columns are registered and rendered before scrollable columns, independent of their declaration order. Their sticky positioning uses logical inset-inline-start, so the fixed edge follows LTR/RTL writing direction. Frozen cells remain siblings in the same row and the same virtualizer stream; this component never creates a second data stream.

Frozen is the canonical name for new code. Freezed is retained as a functional compatibility alias; setting either property to true freezes the column.

## Sort contract

Sorting is opt-in and controlled.

    <DataGridColumn TItem="Order"
                    Field="order => order.Total"
                    Header="Total"
                    Sortable
                    SortDirection="@_totalSortDirection"
                    OnSort="ChangeTotalSortAsync" />

The consumer changes its provider/query and refreshes the grid after receiving a request.

    private DataGridSortDirection _totalSortDirection;

    private async Task ChangeTotalSortAsync(DataGridSortDirection direction)
    {
        _totalSortDirection = direction;
        await _ordersGrid.RefreshAsync();
    }

The direction cycle is None → Ascending → Descending → None. The header uses a native button, so Enter and Space retain browser-native activation behavior. Its localized accessible name describes the next requested action and includes the visible column header. The header cell exposes aria-sort="ascending" or aria-sort="descending" only when that direction is active. The neutral state does not assert an active sort.

The column raises a request only. It does not sort an in-memory collection, mutate a provider, choose a default field ordering or coordinate the state of other columns. The consumer is responsible for maintaining one active sorted column when that is the intended product behavior.

## Formatting and validation

- Enum values are rendered using their display name before optional formatting.
- Format uses CultureInfo.CurrentCulture.
- Width rejects zero, negative, NaN and infinite values; valid widths are emitted as invariant CSS pixel values.
- Sortable=true without an OnSort delegate is invalid.
- A non-None SortDirection when Sortable=false is invalid.
- An undefined DataGridSortDirection value is invalid.

## Migration

- Existing Header, Field, class hooks, ChildContent, Format, Width, Wrap and Freezed usages continue to work.
- New code should use Frozen; there is no source-breaking removal of Freezed.
- Existing columns remain non-sortable unless Sortable is explicitly enabled.
- Sorting is an additive opt-in interaction. Consumers that enable it must supply OnSort, own the query/provider update and refresh the grid with the new controlled direction.
- Width must be a positive finite pixel value. Previously undefined/non-finite widths are rejected rather than producing invalid CSS.
- Changing Field after the column has rendered now recompiles the value accessor, avoiding stale values from the previous expression.

The DataGrid root reference documents virtualization, row-height, provider, grid keyboard and async-state contracts.

## Design and implementation

- Issue #508: https://github.com/vrassouli/Bluent/issues/508
- Design/API contract: ../design/DATAGRIDCOLUMN-DESIGN-AND-API-CONTRACT.md
- Source/API/asset inventory: ../design/DATAGRIDCOLUMN-API-ASSET-INVENTORY.md
- DataGrid root design contract: ../design/DATAGRID-DESIGN-AND-API-CONTRACT.md

The editable engineering design is in the owned Bluent v3 Design System Penpot file, page 103, DataGridColumn anatomy and API contract. Four boards cover rendered anatomy, public API/defaults, interaction/RTL/responsive states, and the #474 integration boundary. These are engineering design artifacts, not independent human designer sign-off or pixel-diff certification.
