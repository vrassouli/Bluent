# Data Grid Column — Bluent 3.0.0 consumer reference

> Contract baseline: v3.0.0 (1886403f11e4c547d9b394b0d269e743c15f3dd5).
> API tables are generated from the compiled public-contract snapshot.

## DataGridColumn

- Package: Bluent.UI
- Namespace: Bluent.UI.Components
- CLR type: Bluent.UI.Components.DataGridColumn`1
- Family: DataGrid
- Demo route: /components/data-grid-columns
- Consumer role: nested-child
- Parent component: DataGrid
- Composition: DataGridColumn is supplied through DataGrid.Columns.


### Generic parameters and constraints

- Parameters: TItem
- Constraint: TItem : class

### Direct parameters

| Name | CLR type | Kind | EditorRequired | Default |
|---|---|---|---:|---|
| CellClasses | System.Func`2<!0,System.Collections.Generic.IEnumerable`1<String>> | parameter | No | Not explicitly initialized in source |
| ChildContent | Microsoft.AspNetCore.Components.RenderFragment`1<!0> | render-fragment | No | Not explicitly initialized in source |
| Field | System.Linq.Expressions.Expression`1<System.Func`2<!0,Object>> | parameter | No | Not explicitly initialized in source |
| Format | String | parameter | No | Not explicitly initialized in source |
| Freezed | Boolean | parameter | No | Not explicitly initialized in source |
| Frozen | Boolean | parameter | No | Not explicitly initialized in source |
| Header | String | parameter | No | Not explicitly initialized in source |
| HeaderClasses | System.Func`1<System.Collections.Generic.IEnumerable`1<String>> | parameter | No | Not explicitly initialized in source |
| OnSort | Microsoft.AspNetCore.Components.EventCallback`1<Bluent.UI.Components.DataGridSortDirection> | event-callback | No | Not explicitly initialized in source |
| SortDirection | Bluent.UI.Components.DataGridSortDirection | parameter | No | Not explicitly initialized in source |
| Sortable | Boolean | parameter | No | Not explicitly initialized in source |
| Width | Double | parameter | No | 150 |
| Wrap | Boolean | parameter | No | Not explicitly initialized in source |
### Inherited Bluent and framework parameters

None recorded in the compiled contract.
### Cascading parameters (not consumer-settable)

| Name | CLR type | Kind | EditorRequired | Default |
|---|---|---|---:|---|
| DataGrid | Bluent.UI.Components.DataGrid`1<!0> | cascading-parameter | No | Not explicitly initialized in source |
### Declared public CLR methods

These are public CLR declarations, not automatically supported consumer operations. Call only methods documented as consumer-callable.

- Dispose():Void | generic=0

### Referenced public types

Use only the exact enum members listed in the Enum members section and the enum catalog; do not infer missing members.

- Bluent.UI.Components.DataGridSortDirection
- Bluent.UI.Components.DataGrid`1<!0


### Enum members

#### Bluent.UI.Components.DataGridSortDirection

None, Ascending, Descending

### Defaults and content slots

Defaults shown in the API tables are source declaration initializers. When no initializer is shown, the default is not inferred. RenderFragment parameters are Razor content slots; cascading parameters are supplied by the owning parent and are not consumer-settable.

# Curated consumer guidance

## Purpose and ownership

DataGridColumn<TItem> declares one column inside a matching DataGrid<TItem>. It defines the header and value expression, width, custom cell content, styling hooks, frozen placement and optional consumer-controlled sorting affordance.
## Frozen placement

Frozen columns are registered and rendered before scrollable columns, independent of their declaration order. Their sticky positioning uses logical inset-inline-start, so the fixed edge follows LTR/RTL writing direction. Frozen cells remain siblings in the same row and the same virtualizer stream; this component never creates a second data stream.

Frozen is the canonical name for new code. Freezed is retained as a functional compatibility alias; setting either property to true freezes the column.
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
