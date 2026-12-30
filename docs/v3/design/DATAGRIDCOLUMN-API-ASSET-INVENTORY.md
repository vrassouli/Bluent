# DataGridColumn — source/API and asset inventory (#508)

> This inventory covers the column component and its direct rendering integration. The root grid and virtualization contract remains owned by #474.

## Public consumer API

| Member | Type | Default | Owner / behavior |
| --- | --- | --- | --- |
| Header | string? | null | Explicit heading; otherwise Field display name. |
| Field | Expression<Func<TItem, object?>>? | null | Default row value expression; compiled delegate is refreshed when expression changes. |
| CellClasses | Func<TItem, IEnumerable<string>>? | null | Per-data-cell class hook. |
| HeaderClasses | Func<IEnumerable<string>>? | null | Header-cell class hook. |
| ChildContent | RenderFragment<TItem>? | null | Custom data-cell content, replacing default value output. |
| Format | string? | null | Current-culture composite formatting for the default value. |
| Width | double | 150 | Positive finite width in CSS pixels; invariant serialization. |
| Wrap | bool | false | Content wrapping hint within fixed row geometry. |
| Frozen | bool | false | Canonical logical inline-start sticky-column declaration. |
| Freezed | bool | false | Compatibility alias retained for existing consumers. |
| Sortable | bool | false | Enables native header sort button; requires OnSort. |
| SortDirection | DataGridSortDirection | None | Controlled sort state. |
| OnSort | EventCallback<DataGridSortDirection> | default | Requests the next direction; consumer/provider performs actual ordering. |

## Source assets

| Asset | Responsibility | Owner |
| --- | --- | --- |
| DataGridColumn.cs | Public parameters, expression cache, formatting, width/frozen validation, sort state/request and localized names | #508 |
| DataGridSortDirection.cs | Controlled None/Ascending/Descending state | #508 |
| Internal/DataGridCell.razor(.cs) | Composes header sort button within the existing columnheader and emits aria-sort | #508 column integration |
| Internal/DataGridRow.razor.cs | Renders frozen columns first and computes frozen offsets | #474 integration; consumes IsFrozen from #508 |
| DataGrid.razor.cs | Maintains registered column order and active-column identity when frozen state changes | #474 integration |
| Styles/Components/_data-grid.scss | Native sort button layout and visible keyboard focus using existing theme roles | #508 column styling |
| Resources/DataGridResources.resx | English sort action labels | #508 |
| Resources/DataGridResources.fa-IR.resx | Persian sort action labels | #508 |
| Demo.Pages/Pages/Components/DataGrids.razor | Demonstrates Frozen, sortable state and provider-owned ordering | #508 composed family demo |
| DataGridColumnContractTests.cs | Expression replacement, width invariance/validation, sort direction and callback ownership | #508 |
| DataGridRenderSemanticsTests.cs | Native header button, localized name and aria-sort rendering alongside #474 grid semantics | Composed family |

## Compatibility boundary

- Keep all pre-existing parameters and defaults.
- Retain Freezed as a public Parameter; do not obsolete it while warning-as-error consumer builds would turn the warning into an avoidable migration warning.
- Frozen is the preferred new spelling. Either property set to true makes the column frozen.
- Existing columns remain non-sortable by default, so existing markup renders no new sort button.
- The DataGrid<TItem> public root parameter/method surface remains unchanged.

## Owner split

- #508 owns the column declaration, value expression/format, width, frozen property names, sort request state and header button.
- #474 owns the single virtualized row pipeline, grid semantics, keyboard model, provider state, shared scroll and lifecycle.
- The consumer/provider owns actual sorting, filtering, paging and authorization.
