# Data List — Bluent 3.0.0 consumer reference

> Contract baseline: v3.0.0 (1886403f11e4c547d9b394b0d269e743c15f3dd5).
> API tables are generated from the compiled public-contract snapshot.

## DataList

- Package: Bluent.UI
- Namespace: Bluent.UI.Components
- CLR type: Bluent.UI.Components.DataList`1
- Family: DataList
- Demo route: /components/data-lists
- Consumer role: standalone-component
- Composition: No parent component is declared by the audited consumer contract.


### Generic parameters and constraints

- Parameters: TItem
- Constraint: TItem : class

### Direct parameters

| Name | CLR type | Kind | EditorRequired | Default |
|---|---|---|---:|---|
| EmptyContent | Microsoft.AspNetCore.Components.RenderFragment | render-fragment | No | Not explicitly initialized in source |
| ItemKey | System.Func`2<!0,Object> | parameter | No | item => item |
| ItemTemplate | Microsoft.AspNetCore.Components.RenderFragment`1<!0> | render-fragment | Yes | Required |
| Items | System.Collections.Generic.ICollection`1<!0> | parameter | No | Not explicitly initialized in source |
| ItemsProvider | Microsoft.AspNetCore.Components.Web.Virtualization.ItemsProviderDelegate`1<!0> | parameter | No | Not explicitly initialized in source |
| ItemsSize | Single | parameter | No | 36 |
| PlaceHolder | Microsoft.AspNetCore.Components.RenderFragment`1<Microsoft.AspNetCore.Components.Web.Virtualization.PlaceholderContext> | render-fragment | No | Not explicitly initialized in source |
| SelectedData | System.Collections.Generic.List`1<!0> | parameter | No | new() |
| SelectedDataChanged | Microsoft.AspNetCore.Components.EventCallback`1<System.Collections.Generic.List`1<!0>> | event-callback | No | Not explicitly initialized in source |
| SelectedItem | !0 | parameter | No | Not explicitly initialized in source |
| SelectedItemChanged | Microsoft.AspNetCore.Components.EventCallback`1<!0> | event-callback | No | Not explicitly initialized in source |
### Inherited Bluent and framework parameters

| Name | CLR type | Kind | EditorRequired | Default |
|---|---|---|---:|---|
| ChildContent | Microsoft.AspNetCore.Components.RenderFragment | render-fragment | No | Not explicitly initialized in source |
| SelectedItemsChanged | Microsoft.AspNetCore.Components.EventCallback`1<System.Collections.Generic.IEnumerable`1<Bluent.UI.Components.ListItem>> | event-callback | No | Not explicitly initialized in source |
| SelectionMode | Bluent.Core.SelectionMode | parameter | No | SelectionMode.Single |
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

- RefreshDataAsync():System.Threading.Tasks.Task | generic=0


### Enum members

#### Bluent.Core.SelectionMode

None, Single, Multiple

#### Bluent.UI.Components.PopoverAppearance

Default, Brand, Inverted

#### Bluent.UI.Components.Placement

Top, Bottom, Left, Right, TopStart, TopEnd, RightStart, RightEnd, BottomStart, BottomEnd, LeftStart, LeftEnd

### Defaults and content slots

Defaults shown in the API tables are source declaration initializers. When no initializer is shown, the default is not inferred. RenderFragment parameters are Razor content slots; cascading parameters are supplied by the owning parent and are not consumer-settable.

# Curated consumer guidance

## Purpose and ownership

DataList<TItem> is a data-backed, fixed-size virtualized list. It inherits ItemsList and creates a ListItem for each provider/collection record. It remains a distinct family from ItemsList, DataGrid<TItem>, DropdownList<TItem,TValue>, NavList, and MenuList.

The component owns range loading, virtualization state, absolute item-index tracking, selection synchronization, and provider error/empty states. ItemsList owns the shared listbox keyboard model and ListItem owns row/option rendering and disposal.
## Public contract

The task preserves the existing DataList-owned public surface. Inherited ItemsList parameters such as SelectionMode and SelectedItemsChanged remain available.

| Parameter / method | Type | Default / behavior |
|---|---|---|
| Items | ICollection<TItem>? | Collection-backed source; optional |
| ItemsProvider | ItemsProviderDelegate<TItem>? | Range/cancellation-aware provider; optional |
| ItemsSize | float | 36; finite positive fixed row size |
| ItemTemplate | RenderFragment<TItem>? | Required item content |
| PlaceHolder | RenderFragment<PlaceholderContext>? | Optional virtualizer placeholder; spelling retained |
| EmptyContent | RenderFragment? | Optional empty-state content |
| ItemKey | Func<TItem, object> | Defaults to item itself; supply stable unique identity |
| SelectedData | List<TItem> | Existing mutable selected-record list |
| SelectedItem | TItem? | Current/last selected record |
| SelectedItemChanged | EventCallback<TItem?> | Current/last selected-record callback |
| SelectedDataChanged | EventCallback<List<TItem>> | Receives a detached selected-record snapshot |
| RefreshDataAsync() | Task | Clears provider/index state and refreshes the virtualizer |
## Data source and virtualization

Supply exactly one data source:

- Items for an in-memory ICollection<TItem>.
- ItemsProvider for remote or incremental data.

Supplying both is rejected with InvalidOperationException. Supplying neither produces the empty state. The provider receives Blazor's ItemsProviderRequest, including StartIndex, Count, and CancellationToken; return the requested page and total record count in ItemsProviderResult<TItem>. Cancellation is rethrown to the virtualizer and is not converted into a load-error message.

ItemsSize is passed to Virtualize<TItem>.ItemSize; rendered rows must have a predictable fixed height matching that estimate. DataList keeps its virtualized spacer and row elements in a vertical block flow; in Multiple mode the selection affordance is positioned outside row flow so it does not change measured item height. Give DataList a constrained height/scroll viewport through inherited Style or consumer CSS so the virtualizer can observe the visible range. The built-in collection source uses Skip(StartIndex).Take(Count).

When the source reference changes, DataList resets provider state and refreshes the virtualizer. When mutating the same collection instance or changing data behind a provider, call RefreshDataAsync(). That method also rebuilds the key-to-absolute-index map used for keyboard navigation across virtualized ranges.

A provider exception is logged and produces a localized alert. A zero total count produces the localized empty status or supplied EmptyContent. The component reports loading with aria-busy.
## Semantics and keyboard

DataList chooses its semantic pattern from inherited SelectionMode.

### SelectionMode.Single or Multiple

The root is a named role=listbox; every data row uses the shared role=option renderer with aria-selected and shared roving tabindex behavior. Multiple mode additionally exposes aria-multiselectable=true.

- Consumer must provide aria-label or aria-labelledby on DataList.
- Single: ArrowUp/ArrowDown move focus and selection; Home/End move to first/last record and selection follows focus; Space selects the active option.
- Multiple: ArrowUp/ArrowDown and Home/End move focus; Space toggles the active option without changing focus.
- For virtualized records, arrow navigation can cross the currently rendered window; Home/End can request first/last record materialization before focus moves.
- Tab and Shift+Tab are not trapped. Enter retains native browser behavior.
- ItemTemplate must be presentational in selectable modes. Do not put buttons, links, inputs, or other interactive descendants inside a listbox option.

### SelectionMode.None

The root is a semantic role=list and each record is a non-interactive role=listitem. DataList does not treat row clicks as selection. This mode is appropriate for static content and templates containing independently focusable actions such as links or buttons.
## Selection synchronization and callbacks

The legacy synchronization rules are retained:

- On an external SelectedItem change, DataList clears and replaces SelectedData with that item (or clears it when null), including when SelectionMode is Multiple.
- A user single-select change replaces selected data; a multi-select change adds/removes the record by ItemKey.
- SelectedItem becomes the most recently selected item, or the last remaining selected item after removal.
- DataList continues to mutate the current SelectedData list instance for compatibility. It passes a detached list snapshot to SelectedDataChanged, so consumer mutation of the callback argument does not mutate the component's collection.
- Inherited SelectedItemsChanged remains available and receives a detached snapshot of selected ListItem instances.

Use stable, unique ItemKey values. The key is used for Blazor render identity, selected-record matching, and absolute provider-index mapping.
## Styling, localization, and lifecycle

DataList extends the existing List stylesheet rather than introducing a parallel list visual system. Empty/error states use Bluent neutral/semantic theme roles; placeholder, forced-colors, and reduced-motion behavior follow existing component styles. The demo provides a responsive example without adding public styling tokens.

Default empty/error text is localized for English and Persian (fa-IR). DataList reuses the existing ItemsList JS module and virtualized navigation hook. The module is attached only by the shared interactive list lifecycle and released with inherited async disposal. Static prerender does not perform DOM scrolling or interactive keyboard movement; those behaviors require an interactive render mode.
