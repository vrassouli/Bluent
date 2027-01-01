# List — Bluent 3.0.0 consumer reference

> Contract baseline: v3.0.0 (1886403f11e4c547d9b394b0d269e743c15f3dd5).
> API tables are generated from the compiled public-contract snapshot.

## ItemsList

- Package: Bluent.UI
- Namespace: Bluent.UI.Components
- CLR type: Bluent.UI.Components.ItemsList
- Family: List
- Demo route: /components/lists
- Consumer role: standalone-component
- Composition: No parent component is declared by the audited consumer contract.

### Direct parameters

| Name | CLR type | Kind | EditorRequired | Default |
|---|---|---|---:|---|
| ChildContent | Microsoft.AspNetCore.Components.RenderFragment | render-fragment | No | Not explicitly initialized in source |
| SelectedItemsChanged | Microsoft.AspNetCore.Components.EventCallback`1<System.Collections.Generic.IEnumerable`1<Bluent.UI.Components.ListItem>> | event-callback | No | Not explicitly initialized in source |
| SelectionMode | Bluent.Core.SelectionMode | parameter | No | SelectionMode.Single |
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


### Enum members

#### Bluent.Core.SelectionMode

None, Single, Multiple

#### Bluent.UI.Components.PopoverAppearance

Default, Brand, Inverted

#### Bluent.UI.Components.Placement

Top, Bottom, Left, Right, TopStart, TopEnd, RightStart, RightEnd, BottomStart, BottomEnd, LeftStart, LeftEnd

### Defaults and content slots

Defaults shown in the API tables are source declaration initializers. When no initializer is shown, the default is not inferred. RenderFragment parameters are Razor content slots; cascading parameters are supplied by the owning parent and are not consumer-settable.

## ListItem

- Package: Bluent.UI
- Namespace: Bluent.UI.Components
- CLR type: Bluent.UI.Components.ListItem
- Family: List
- Demo route: /components/list-items
- Consumer role: nested-child
- Parent component: ItemsList
- Composition: ListItem is an ItemsList child.

### Direct parameters

| Name | CLR type | Kind | EditorRequired | Default |
|---|---|---|---:|---|
| Appearance | Bluent.UI.Components.ListItemAppearance | parameter | No | ListItemAppearance.Standard |
| ChildContent | Microsoft.AspNetCore.Components.RenderFragment | render-fragment | No | Not explicitly initialized in source |
| Data | Object | parameter | No | Not explicitly initialized in source |
| Href | String | parameter | No | Not explicitly initialized in source |
| Icon | System.Nullable`1<Bluent.UI.Icons.IconDefinition> | parameter | No | Not explicitly initialized in source |
| Match | Microsoft.AspNetCore.Components.Routing.NavLinkMatch | parameter | No | Not explicitly initialized in source |
| OnClick | Microsoft.AspNetCore.Components.EventCallback | event-callback | No | Not explicitly initialized in source |
| Selected | Boolean | parameter | No | Not explicitly initialized in source |
| SelectedChanged | Microsoft.AspNetCore.Components.EventCallback`1<Boolean> | event-callback | No | Not explicitly initialized in source |
| Size | Bluent.UI.Components.ListItemSize | parameter | No | ListItemSize.Medium |
| Text | String | parameter | No | Not explicitly initialized in source |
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

| Name | CLR type | Kind | EditorRequired | Default |
|---|---|---|---:|---|
| AccordionPanel | Bluent.UI.Components.AccordionPanel | cascading-parameter | No | Not explicitly initialized in source |
| DndContext | Bluent.UI.Components.DndContext | cascading-parameter | No | Not explicitly initialized in source |
| List | Bluent.UI.Components.ItemsList | cascading-parameter | No | Not explicitly initialized in source |
### Declared public CLR methods

These are public CLR declarations, not automatically supported consumer operations. Call only methods documented as consumer-callable.

- DisposeAsync():System.Threading.Tasks.ValueTask | generic=0
- GetClasses():System.Collections.Generic.IEnumerable`1<String> | generic=0

### Referenced public types

Use only the exact enum members listed in the Enum members section and the enum catalog; do not infer missing members.

- Bluent.UI.Components.AccordionPanel
- Bluent.UI.Components.DndContext
- Bluent.UI.Components.ItemsList
- Bluent.UI.Components.ListItemAppearance
- Bluent.UI.Components.ListItemSize


### Enum members

#### Bluent.UI.Components.ListItemAppearance

Standard, Subtle, Outlined

#### Bluent.UI.Components.ListItemSize

Small, Medium, Large

#### Bluent.UI.Components.PopoverAppearance

Default, Brand, Inverted

#### Bluent.UI.Components.Placement

Top, Bottom, Left, Right, TopStart, TopEnd, RightStart, RightEnd, BottomStart, BottomEnd, LeftStart, LeftEnd

### Defaults and content slots

Defaults shown in the API tables are source declaration initializers. When no initializer is shown, the default is not inferred. RenderFragment parameters are Razor content slots; cascading parameters are supplied by the owning parent and are not consumer-settable.

# Curated consumer guidance

## Content and accessibility

- Give each listbox or navigation/action collection an accessible name with `aria-label` or `aria-labelledby`.
- Treat `ChildContent` inside a listbox option as presentational. Do not put links, buttons, inputs, or other interactive descendants inside an option.
- In `SelectionMode.None`, put an action on `ListItem.OnClick` or use the native link path through `Href`; do not place a second interactive control inside the generated action button.
- A disabled option can be supplied with the unmatched `disabled` attribute. It is announced with `aria-disabled`, skipped by roving focus and ignored by the selection handler.
- Focus-visible rings, logical spacing, RTL, reduced motion and forced-colors styles are included in the component stylesheet. Validate the final host theme and browser when overriding component styles.
- The component subscribes to `NavigationManager.LocationChanged` for route matching and unsubscribes during disposal.
## Composition boundaries

`DataList<TItem>` and `DropdownList` intentionally retain their existing legacy composition renderer. This preserves provider/virtualization selection and the dropdown's managed listbox keyboard model. `HierarchyItemBrowser` uses `SelectionMode.None` and owns its selection/action controls separately.

List does not expose a drag API, item provider, virtualization, nested hierarchy, density parameter, popup or portal behavior. `ListItem` size and appearance are limited to the two presentation enums above; disabled remains an HTML attribute. Use Tree, DataList, NavList or MenuList for their distinct interaction models.
