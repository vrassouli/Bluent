# DataGrid — source/API and asset inventory (#474)

> Scope is the grid root and its composed row/cell rendering. The complete `DataGridColumn<TItem>` public declaration inventory is owned by #508 and is intentionally not duplicated here.

## Public consumer surface

| Member | Source | Status |
| --- | --- | --- |
| `DataGrid<TItem>` | `Components/DataGridComponent/DataGrid.razor(.cs)` | Existing generic grid root; `TItem : class`. |
| `ItemsProvider` | `DataGrid.razor.cs` | `ItemsProviderDelegate<TItem>?`; existing. |
| `Columns` | `DataGrid.razor.cs` | `RenderFragment?`; existing. |
| `RowSize` | `DataGrid.razor.cs` | `int`, default 32; existing. |
| `RefreshAsync()` | `DataGrid.razor.cs` | Existing public async refresh method. |
| Inherited attributes | `BluentUiComponentBase` | Includes Id/Class/Style/AdditionalAttributes; root HTML attributes include accessible name. |

## Internal rendering and lifecycle

| Asset | Responsibility | v3 owner |
| --- | --- | --- |
| `DataGrid.razor` | Grid root, header and single virtualized data stream | #474 |
| `DataGrid.razor.cs` | Provider request state, error/empty/loading state, active cell, JS/render lifecycle | #474 |
| `Internal/DataGridRow.razor(.cs)` | Row semantics, visual frozen ordering and row/cell coordinates | #474 |
| `Internal/DataGridCell.razor(.cs)` | Header/data cell roles, ID, column index, frozen offset and content rendering | #474 |
| `Interops/DataGridInterop.cs` | JS module and event-handler reference lifetime | #474 |
| `Interops/Abstractions/IDataGridEventHandler.cs` | Internal keyboard callback contract | #474 |
| `Scripts/src/DataGrid/DataGrid.ts` | Header scroll sync, key forwarding and row scrolling | #474 |
| `Scripts/src/ScrollSync/ScrollSync.ts` | Horizontal scroll synchronization and explicit listener disposal | Shared utility; narrow extension for #474 |
| `Styles/Components/_data-grid.scss` | Grid geometry, sticky cells, focus, async state, forced-colors/reduced-motion | #474 |
| `Components/DataGridComponent/Resources/DataGridResources.resx` | English empty/error messages | #474 |
| `Resources/DataGridResources.fa-IR.resx` | Persian empty/error messages | #474 |
| `Demo.Pages/Pages/Components/DataGrids.razor` | Existing family showcase expanded to accessible/default/frozen/custom-cell examples | #474 |
| `tests/RegexSampleGeneratorTest/DataGridRenderSemanticsTests.cs` | Focused renderer/API/lifecycle/provider state regressions | #474 |

## Public column ownership boundary

`DataGridColumn<TItem>` is a separate consumer component, owned by #508. #474 consumes its existing Header/Field/Width/Freezed/Wrap/template behavior for family composition and CSS integration. Column declaration changes, additional sorting configuration and public column API migration remain outside this issue unless explicitly accepted in #508.

## Grid-owned events and behavior

There are no new public grid callback/event parameters. The JS-to-.NET key callback is internal and forwards supported keys to the grid. Data-provider paging, filter/sort criteria and row-level authorization remain caller/provider responsibilities.

## CSS and theme token dependencies

The implementation uses existing roles from the product theme CSS: neutral foreground/background/stroke, brand background, danger foreground, spacing, stroke width and radius. No new public/global design token, image, font or icon asset is created.

## Fluent crosswalk

- One row stream with frozen sticky cells: Fluent DataGrid frozen-column composition.
- Root `role=grid`, row/header/cell semantics and active descendant: ARIA grid interaction model.
- Provider-owned data operations: retain Blazor ItemsProvider contract; do not imply Fluent React's full sorting/selection APIs.
- Existing Bluent-specific column contract remains separately versioned by #508.

## Exclusions

No grid-owned sorting, filtering, grouping, editing, row selection, column chooser/reorder, action toolbar, direct Items collection parameter or page-number pager is present in the #474 surface. No new `Density`, `LoadingTemplate`, `EmptyTemplate`, `ErrorTemplate`, `SelectedItems`, or sort-state parameter is introduced by this implementation.
