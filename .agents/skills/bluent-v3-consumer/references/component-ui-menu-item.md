# Menu Item — Bluent 3.0.0 consumer reference

> Contract baseline: v3.0.0 (1886403f11e4c547d9b394b0d269e743c15f3dd5).
> API tables are generated from the compiled public-contract snapshot.

## MenuItem

- Package: Bluent.UI
- Namespace: Bluent.UI.Components
- CLR type: Bluent.UI.Components.MenuItem
- Family: MenuList
- Demo route: /components/menu-items
- Consumer role: nested-child
- Parent component: MenuList
- Composition: MenuItem is a MenuList command item.

### Direct parameters

| Name | CLR type | Kind | EditorRequired | Default |
|---|---|---|---:|---|
| Checked | Boolean | parameter | No | Not explicitly initialized in source |
| ChildContent | Microsoft.AspNetCore.Components.RenderFragment | render-fragment | No | Not explicitly initialized in source |
| Data | Object | parameter | No | Not explicitly initialized in source |
| Href | String | parameter | No | Not explicitly initialized in source |
| Icon | System.Nullable`1<Bluent.UI.Icons.IconDefinition> | parameter | No | Not explicitly initialized in source |
| OnClick | Microsoft.AspNetCore.Components.EventCallback | event-callback | No | Not explicitly initialized in source |
| Title | String | parameter | Yes | default! |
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
| MenuList | Bluent.UI.Components.MenuList | cascading-parameter | No | Not explicitly initialized in source |
| Popover | Bluent.UI.Components.Popover | cascading-parameter | No | Not explicitly initialized in source |
### Declared public CLR methods

These are public CLR declarations, not automatically supported consumer operations. Call only methods documented as consumer-callable.

- DisposeAsync():System.Threading.Tasks.ValueTask | generic=0
- GetClasses():System.Collections.Generic.IEnumerable`1<String> | generic=0

### Referenced public types

Use only the exact enum members listed in the Enum members section and the enum catalog; do not infer missing members.

- Bluent.UI.Components.MenuList
- Bluent.UI.Components.Popover


### Enum members

#### Bluent.UI.Components.PopoverAppearance

Default, Brand, Inverted

#### Bluent.UI.Components.Placement

Top, Bottom, Left, Right, TopStart, TopEnd, RightStart, RightEnd, BottomStart, BottomEnd, LeftStart, LeftEnd

### Defaults and content slots

Defaults shown in the API tables are source declaration initializers. When no initializer is shown, the default is not inferred. RenderFragment parameters are Razor content slots; cascading parameters are supplied by the owning parent and are not consumer-settable.

# Curated consumer guidance

## Purpose and composition

`MenuItem` is one command entry inside a `MenuList`. It is either a leaf command, an enabled native link, or a submenu trigger. The root Menu owns the trigger and root surface. MenuList owns list naming, direct-child sequence and sibling navigation. MenuItem owns item state and activation; the shared Popover owns the detached submenu surface, dismissal and focus mechanics.
## Disabled behavior

Both disabled leaf items and disabled submenu triggers expose `aria-disabled="true"`. A disabled link is not rendered as an active anchor and has no `href`; the fallback `div` does not receive a native `disabled` attribute. Disabled items reject pointer, Enter, Space and submenu-open activation. Disabled submenu triggers cannot open from hover.

Disabled items remain in the MenuList Arrow/typeahead sequence and can receive programmatic focus, but they never activate. This is the accepted APG-aligned v3 behavior; it is not retroactively applied to released 2.x packages.

MenuItem owns the hard activation guard. MenuList owns sibling traversal. Popover's existing dispatcher is the sole keyboard owner; MenuItem does not add a competing `onkeydown` listener.
## Checked, Data and consumer attributes

`Checked` remains a visual checkmark marker on a regular `menuitem`. It does not imply `menuitemcheckbox`, `menuitemradio`, `aria-checked`, a toggle callback or a selection model. `Data` remains available for consumer metadata such as TabList overflow-generated MenuItems; MenuItem does not interpret it internally.

MenuItem owns structural identity, role, tabindex, disabled ARIA, submenu disclosure state and its activation/keyboard event boundary. Conflicting unmatched attributes cannot replace those semantics or inject duplicate click/keyboard handlers. Safe attributes such as `aria-label`, `data-*`, `target` and `rel` are retained. Use the `Href` parameter rather than an unmatched `href` attribute.
## Ownership and migration

- Shared Popover owns portal, placement, stack, dismissal and reusable focus lifecycle.
