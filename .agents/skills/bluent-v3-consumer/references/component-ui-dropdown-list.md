# Dropdown List — Bluent 3.0.0 consumer reference

> Contract baseline: v3.0.0 (1886403f11e4c547d9b394b0d269e743c15f3dd5).
> API tables are generated from the compiled public-contract snapshot.

## DropdownList

- Package: Bluent.UI
- Namespace: Bluent.UI.Components
- CLR type: Bluent.UI.Components.DropdownList`2
- Family: DropdownList
- Demo route: /components/dropdown-lists
- Consumer role: standalone-component
- Composition: No parent component is declared by the audited consumer contract.


### Generic parameters and constraints

- Parameters: TItem, TValue
- Constraint: TItem : class

### Direct parameters

| Name | CLR type | Kind | EditorRequired | Default |
|---|---|---|---:|---|
| DropdownPlacement | Bluent.UI.Components.Placement | parameter | No | Placement.BottomStart |
| EmptyContent | Microsoft.AspNetCore.Components.RenderFragment | render-fragment | No | Not explicitly initialized in source |
| EmptyDisplayText | String | parameter | No | default! |
| FilterPlaceholder | String | parameter | No | Not explicitly initialized in source |
| HideClear | Boolean | parameter | No | Not explicitly initialized in source |
| HideFilter | Boolean | parameter | No | Not explicitly initialized in source |
| ItemContent | Microsoft.AspNetCore.Components.RenderFragment`1<!0> | render-fragment | No | Not explicitly initialized in source |
| ItemProvider | System.Func`2<!1,!0> | parameter | Yes | Required |
| ItemSize | Single | parameter | No | 50 |
| ItemText | System.Func`2<!0,String> | parameter | Yes | default! |
| ItemValue | System.Func`2<!0,!1> | parameter | Yes | _ => default |
| ItemsProvider | Bluent.UI.Components.FilteredItemsProviderDelegate`1<!0> | parameter | Yes | default! |
| MaxHeight | Int32 | parameter | No | 180 |
| Placeholder | Microsoft.AspNetCore.Components.RenderFragment`1<Microsoft.AspNetCore.Components.Web.Virtualization.PlaceholderContext> | render-fragment | No | Not explicitly initialized in source |
| SelectedItemChanged | Microsoft.AspNetCore.Components.EventCallback`1<!0> | event-callback | No | Not explicitly initialized in source |
| SelectedItemsChanged | Microsoft.AspNetCore.Components.EventCallback`1<System.Collections.Generic.IEnumerable`1<!0>> | event-callback | No | Not explicitly initialized in source |
| Value | !1 | parameter | No | Not explicitly initialized in source |
| ValueChanged | Microsoft.AspNetCore.Components.EventCallback`1<!1> | event-callback | No | Not explicitly initialized in source |
| Values | System.Collections.Generic.IEnumerable`1<!1> | parameter | No | [] |
| ValuesChanged | Microsoft.AspNetCore.Components.EventCallback`1<System.Collections.Generic.IEnumerable`1<!1>> | event-callback | No | Not explicitly initialized in source |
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

### Referenced public types

Use only the exact enum members listed in the Enum members section and the enum catalog; do not infer missing members.

- Bluent.UI.Components.FilteredItemsProviderDelegate`1<!0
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

`DropdownList<TItem,TValue>` is Bluent's data-backed, filterable, virtualized listbox. It owns provider paging, filtering, active option navigation and selection callbacks. The outer `DropdownSelect<TValue>` renders the selected-value field and trigger Button; shared Popover owns placement, open/close, outside/Escape dismissal and focus restoration.

It is not the native `<select>` component (`SelectField`), nor does it provide type-ahead matching. Use `DropdownList` when the application wants the built-in virtualized listbox and provider contract. Use `DropdownSelect` directly only when the application owns a custom popup interaction and its semantics/keyboard behavior.
## Consumer example

The following source-backed fragment illustrates the provider signatures. The concrete model is an application-owned `Department` class.

```razor
<DropdownList TItem="Department" TValue="int?"
              ItemValue="item => item.Id"
              ItemText="item => item?.Name ?? string.Empty"
              ItemsProvider="LoadDepartments"
              ItemProvider="FindDepartment"
              @bind-Value="SelectedDepartmentId"
              FilterPlaceholder="Filter departments"
              MaxHeight="240"
              aria-label="Department" />
```

```csharp
private ValueTask<ItemsProviderResult<Department>> LoadDepartments(
    FilteredItemsProviderRequest request)
{
    var result = departments
        .Where(item => request.Filter is null || item.Name.Contains(
            request.Filter, StringComparison.OrdinalIgnoreCase))
        .ToArray();

    return ValueTask.FromResult(new ItemsProviderResult<Department>(
        result.Skip(request.StartIndex).Take(request.Count).ToArray(),
        result.Length));
}

private Department? FindDepartment(int? value)
    => departments.FirstOrDefault(item => item.Id == value);
```

The application owns the selected value(s). `ValueChanged` / `ValuesChanged` callbacks notify the consumer; they do not mutate the external model on the consumer's behalf. Multi-select hydration resolves external `Values` through `ItemProvider` and emits detached callback snapshots.
## Interaction and accessibility

- The list viewport is the named `role="listbox"` element and is the active-descendant owner.
- Each option exposes `role="option"`, `aria-selected`, a stable index-derived ID, `aria-posinset` and `aria-setsize`.
- `aria-multiselectable="true"` is emitted only in multi-select mode.
- Active navigation is separate from the selected state; `aria-activedescendant` refers to a resolved active option.
- ArrowUp/ArrowDown, Home/End, PageUp/PageDown, Enter and Space are handled by the listbox. The JS module prevents native page scrolling for handled keys.
- Escape, outside dismissal, popup placement and focus restoration belong to the shared Popover / DropdownSelect wrapper.
- `ItemContent` is presentational. Do not put interactive controls inside an option.
- Whole-control native attributes such as `disabled`, `aria-invalid`, `aria-label` and `data-*` are passed through the inherited attribute surface.

Per-option `Disabled` is not part of the current `ListItem`/`DropdownList` API. Type-ahead matching is also not implemented. Both are explicitly excluded from the current contract and demo. See the design/API contract.
## Styling, themes, RTL and responsive behavior

Existing styles supply a keyboard-visible listbox outline using the Button focus-ring variable, a dark-theme fallback, system Highlight colors for forced-colors, and active-option highlighting from existing neutral hover roles. No new global token or public size/density parameter is introduced. `ItemSize` is the Virtualize estimated row height, not a style-density API. The outer field retains the existing single base size.
## Current implementation and validation

- Scalar one-way `Value` changes now refresh the displayed selected snapshot even without `ValueChanged`; a stale provider response cannot leave an unrelated previous item visible.
- Rapid keyboard navigation cancels a superseded virtualized provider request; filtering and component disposal cancel the outstanding request.
- Focused HtmlRenderer tests: **10/10**.
- Demo.Pages Release build with warnings as errors: 0 warnings / 0 errors.
- Full solution Release build: **0 warnings / 0 errors**; full solution tests: **508/508**.
- Bluent.UI, Demo.Pages and Demo.SSR Release builds with warnings as errors: **0 warnings / 0 errors**.
- Docs contract: **0 findings**; Skills contract: **7 reviewed files / 0 errors**; Markdown links: **342 files / 0 broken links**; `git diff --check` passes.
