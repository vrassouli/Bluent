# Dropdown Select — Bluent 3.0.0 consumer reference

> Contract baseline: v3.0.0 (1886403f11e4c547d9b394b0d269e743c15f3dd5).
> API tables are generated from the compiled public-contract snapshot.

## DropdownSelect

- Package: Bluent.UI
- Namespace: Bluent.UI.Components
- CLR type: Bluent.UI.Components.DropdownSelect`1
- Family: DropdownSelect
- Demo route: /components/dropdown-selects
- Consumer role: standalone-component
- Composition: No parent component is declared by the audited consumer contract.


### Generic parameters and constraints

- Parameters: TValue

### Direct parameters

| Name | CLR type | Kind | EditorRequired | Default |
|---|---|---|---:|---|
| CanClear | Boolean | parameter | No | true |
| ClearOption | Microsoft.AspNetCore.Components.EventCallback`1<!0> | event-callback | No | Not explicitly initialized in source |
| Dropdown | Microsoft.AspNetCore.Components.RenderFragment | render-fragment | Yes | Required |
| DropdownPlacement | Bluent.UI.Components.Placement | parameter | No | Placement.BottomStart |
| EmptyMessage | String | parameter | No | default! |
| Options | System.Collections.Generic.IEnumerable`1<Bluent.UI.Components.DropdownOption`1<!0>> | parameter | Yes | Enumerable.Empty<DropdownOption<TValue>>() |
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

- Close():Void | generic=0
- GetClasses():System.Collections.Generic.IEnumerable`1<String> | generic=0
- Refresh():Void | generic=0

### Referenced public types

Use only the exact enum members listed in the Enum members section and the enum catalog; do not infer missing members.

- Bluent.UI.Components.Placement


### Enum members

#### Bluent.UI.Components.Placement

Top, Bottom, Left, Right, TopStart, TopEnd, RightStart, RightEnd, BottomStart, BottomEnd, LeftStart, LeftEnd

#### Bluent.UI.Components.PopoverAppearance

Default, Brand, Inverted

### Defaults and content slots

Defaults shown in the API tables are source declaration initializers. When no initializer is shown, the default is not inferred. RenderFragment parameters are Razor content slots; cascading parameters are supplied by the owning parent and are not consumer-settable.

# Curated consumer guidance

## Purpose and composition

`DropdownSelect<TValue>` is the generic value-display and popup-trigger primitive. It renders a native Button trigger, displays its selected `DropdownOption<TValue>` values, exposes clear/dismiss actions, and hosts consumer-supplied popup content through the shared Popover.

`DropdownList<TItem, TValue>` is the opinionated data-backed composition. It owns filtering, item-provider calls, virtualized option rendering, single/multiple selection state, and selection callbacks. Use `DropdownList` for ordinary searchable or multi-select lists; use `DropdownSelect` directly only when the application owns a custom popup interaction.

This is not the native `<select>` component (`SelectField`) and is not a text-entry Combobox. The generic `Dropdown` fragment does not imply `role=listbox`, `role=menu`, or a particular arrow-key model. `DropdownList` is the data-backed listbox composition and supplies its own option semantics and keyboard behavior.
## `DropdownList<TItem, TValue>` composition

`DropdownList<TItem, TValue>` retains its existing public parameters:

- Data and filtering: `ItemsProvider`, `ItemProvider`, `ItemValue`, `ItemText`, `ItemContent`, `FilterPlaceholder`, `HideFilter`, `MaxHeight`, `ItemSize`, `Placeholder`, and `EmptyContent`.
- Single selection: `Value`, `ValueChanged`, and `SelectedItemChanged`.
- Multiple selection: `Values`, `ValuesChanged`, and `SelectedItemsChanged`.
- Presentation: `DropdownPlacement`, `HideClear`, `EmptyDisplayText`, plus inherited base/Tooltip parameters.

`Values` is the parent-owned multi-select source of truth. When it changes, the component resolves each value through `ItemProvider` and reconstructs its selected item snapshot. Callback collections are detached arrays, so consumers do not receive a live mutable internal list. `HideClear=true` disables both single-value clear and multi-value Tag dismissal through the inner `DropdownSelect.CanClear` contract.
## Interaction and accessibility contract

- The trigger is a native Button and supports the browser's Enter/Space activation behavior.
- The shared Popover owns `aria-expanded` / `aria-controls` disclosure state (`AccessibleTriggerState=true`), outside dismissal, Escape dismissal, and trigger focus restoration when closing with `restoreFocus`.
- The generic surface does not move focus on open, trap Tab, or invent menu/listbox option navigation. A custom popup owns its own content semantics and keyboard behavior.
- `DropdownList` exposes a named `role=listbox` surface with `role=option` rows, `aria-selected`, `aria-posinset`, `aria-setsize`, and a live `aria-activedescendant`. The optional filter TextField remains separate from the trigger.
- Focus remains on the listbox viewport while Blazor manages the active option. ArrowUp/ArrowDown, Home/End, PageUp/PageDown and Enter/Space work across the virtualized collection. These semantics are scoped to `DropdownList`; generic `ItemsList` and generic `Popover` behavior is unchanged.
- Custom `ItemContent` inside a listbox option is presentational; do not place nested Buttons, links, inputs or other interactive controls within an option.
- A single selected value's clear action is a sibling native Button with a localized accessible name containing the selected text.
- Multi-value dismissible Tags are siblings of the popup trigger; no interactive control is nested inside the trigger Button. With `CanClear=false` / `HideClear=true`, both clear and per-Tag dismissal are disabled.
- The parent owns `Options`, `Value`, and `Values`; clear/dismiss callbacks request a change but do not mutate consumer state.
- The component has one base visual density (32px minimum field height); it exposes no Size parameter.
## Styling, themes, RTL and responsive behavior

The implementation uses the existing neutral background, stroke, foreground and brand tokens; no global token is added. Native trigger and clear Buttons retain the brand-coloured Button focus ring; the listbox viewport uses the same Button focus-ring token with a dark-theme foreground fallback. Styles use logical inline positioning and `text-align:start`. Selected Tags can wrap within the available field, long single values truncate with an accessible text name, and the shared Popover owns viewport-aware placement. Forced-colors uses system colors and a visible Highlight focus outline; reduced-motion removes the nonessential underline transition.
