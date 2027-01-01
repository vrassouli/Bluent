# Data Pager — Bluent 3.0.0 consumer reference

> Contract baseline: v3.0.0 (1886403f11e4c547d9b394b0d269e743c15f3dd5).
> API tables are generated from the compiled public-contract snapshot.

## DataPager

- Package: Bluent.UI
- Namespace: Bluent.UI.Components
- CLR type: Bluent.UI.Components.DataPager
- Family: DataPager
- Demo route: /components/data-pagers
- Consumer role: standalone-component
- Composition: No parent component is declared by the audited consumer contract.

### Direct parameters

| Name | CLR type | Kind | EditorRequired | Default |
|---|---|---|---:|---|
| ButtonShape | Bluent.UI.Components.ButtonShape | parameter | No | ButtonShape.Circular |
| FirstButtonIcon | System.Nullable`1<Bluent.UI.Icons.IconDefinition> | parameter | No | FluentIcons.ArrowPrevious |
| FirstPageText | String | parameter | No | Not explicitly initialized in source |
| LastButtonIcon | System.Nullable`1<Bluent.UI.Icons.IconDefinition> | parameter | No | FluentIcons.ArrowNext |
| LastPageText | String | parameter | No | Not explicitly initialized in source |
| MaxPageButtons | Int32 | parameter | No | 5 |
| NextButtonIcon | System.Nullable`1<Bluent.UI.Icons.IconDefinition> | parameter | No | FluentIcons.ChevronRight |
| NextPageText | String | parameter | No | Not explicitly initialized in source |
| Page | Int32 | parameter | No | 1 |
| PageChanged | Microsoft.AspNetCore.Components.EventCallback`1<Int32> | event-callback | No | Not explicitly initialized in source |
| PageCount | Int32 | parameter | Yes | Required |
| PageQueryParameter | String | parameter | No | Not explicitly initialized in source |
| PreviousButtonIcon | System.Nullable`1<Bluent.UI.Icons.IconDefinition> | parameter | No | FluentIcons.ChevronLeft |
| PreviousPageText | String | parameter | No | Not explicitly initialized in source |
| ShowFirstPage | Boolean | parameter | No | true |
| ShowLastPage | Boolean | parameter | No | true |
| ShowNextPage | Boolean | parameter | No | Not explicitly initialized in source |
| ShowPreviousPage | Boolean | parameter | No | Not explicitly initialized in source |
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

- GetClasses():System.Collections.Generic.IEnumerable`1<String> | generic=0

### Referenced public types

Use only the exact enum members listed in the Enum members section and the enum catalog; do not infer missing members.

- Bluent.UI.Components.ButtonShape


### Enum members

#### Bluent.UI.Components.ButtonShape

Rounded, Circular, Square

#### Bluent.UI.Components.PopoverAppearance

Default, Brand, Inverted

#### Bluent.UI.Components.Placement

Top, Bottom, Left, Right, TopStart, TopEnd, RightStart, RightEnd, BottomStart, BottomEnd, LeftStart, LeftEnd

### Defaults and content slots

Defaults shown in the API tables are source declaration initializers. When no initializer is shown, the default is not inferred. RenderFragment parameters are Razor content slots; cascading parameters are supplied by the owning parent and are not consumer-settable.

# Curated consumer guidance

## Purpose and ownership

`DataPager` renders a bounded set of page-navigation controls for a paged result set. It supports callback mode for controlled parent state and URL mode for native query-string links.

DataPager owns the visible page window, navigation affordances, callback/link behavior, and accessible navigation semantics. The consuming view or DataGrid owns data acquisition, page size, cancellation, refresh/disposal, totals, virtualization, and loading/empty/error presentation. DataPager does not fetch or mutate records.
## Callback mode

When `PageQueryParameter` is null, empty, or whitespace, controls render as native Buttons.

- With `PageChanged` assigned (including `@bind-Page`), the parent owns `Page`. Clicking a different page awaits `PageChanged.InvokeAsync(destination)` and does not write to the component's `Page` parameter.
- Without `PageChanged`, the component maintains local navigation state initialized from `Page`. The `Page` parameter remains an input and is not mutated.
- Re-selecting the current page does not invoke the callback.

```razor
<DataPager Page="@page"
           PageChanged="@OnPageChangedAsync"
           PageCount="200"
           MaxPageButtons="5"
           ShowFirstPage="true"
           ShowPreviousPage="true"
           ShowNextPage="true"
           ShowLastPage="true"
           aria-label="Orders pages" />
```
## Accessibility and keyboard

- The root is a native `<nav>` landmark. A caller-provided `aria-label` or `aria-labelledby` is preserved; otherwise a localized Pagination label is supplied.
- Exactly one page-number control exposes `aria-current="page"`.
- Icon-only first/previous/next/last controls receive localized accessible names. Visible text remains the accessible name when supplied.
- Boundary controls use the native disabled state. Child Buttons/anchors retain their native Tab, Enter, and Space behavior; DataPager introduces no roving tabindex or arrow-key model.
- Icons are decorative within the owning Button; the Button owns the control's accessible name.
## Visual, responsive and direction behavior

- Child controls reuse Bluent Button shape, appearance, focus, hover, pressed, and disabled styling; the current page uses the primary appearance.
- The root and child ButtonGroups wrap rather than clip at narrow widths.
- Directional icons mirror in RTL while numeric page order remains ascending. Logical layout is used; DOM order is not reversed.
- Theme colors and focus states are inherited from shared Button styles; DataPager adds no global design token.
