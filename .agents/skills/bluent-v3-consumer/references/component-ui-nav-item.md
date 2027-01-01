# Nav Item — Bluent 3.0.0 consumer reference

> Contract baseline: v3.0.0 (1886403f11e4c547d9b394b0d269e743c15f3dd5).
> API tables are generated from the compiled public-contract snapshot.

## NavItem

- Package: Bluent.UI
- Namespace: Bluent.UI.Components
- CLR type: Bluent.UI.Components.NavItem
- Family: NavList
- Demo route: /components/nav-items
- Consumer role: nested-child
- Parent component: NavList
- Composition: NavItem is a NavList entry.

### Direct parameters

| Name | CLR type | Kind | EditorRequired | Default |
|---|---|---|---:|---|
| AutoCloseDrawer | Boolean | parameter | No | true |
| ChildContent | Microsoft.AspNetCore.Components.RenderFragment | render-fragment | No | Not explicitly initialized in source |
| Expanded | Boolean | parameter | No | Not explicitly initialized in source |
| ExpandedChanged | Microsoft.AspNetCore.Components.EventCallback`1<Boolean> | event-callback | No | Not explicitly initialized in source |
| Href | String | parameter | No | Not explicitly initialized in source |
| Icon | System.Nullable`1<Bluent.UI.Icons.IconDefinition> | parameter | Yes | Required |
| Match | Microsoft.AspNetCore.Components.Routing.NavLinkMatch | parameter | No | Not explicitly initialized in source |
| Options | Microsoft.AspNetCore.Components.RenderFragment | render-fragment | No | Not explicitly initialized in source |
| Text | String | parameter | Yes | string.Empty |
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
- GetClasses():System.Collections.Generic.IEnumerable`1<String> | generic=0


### Enum members

#### Bluent.UI.Components.PopoverAppearance

Default, Brand, Inverted

#### Bluent.UI.Components.Placement

Top, Bottom, Left, Right, TopStart, TopEnd, RightStart, RightEnd, BottomStart, BottomEnd, LeftStart, LeftEnd

### Defaults and content slots

Defaults shown in the API tables are source declaration initializers. When no initializer is shown, the default is not inferred. RenderFragment parameters are Razor content slots; cascading parameters are supplied by the owning parent and are not consumer-settable.

# Curated consumer guidance

## DOM and interaction contract

- A leaf destination remains a native `<a href>` inside a semantic `<li>`. The current enabled destination exposes `aria-current="page"`.
- A non-link expandable item uses a native disclosure `<button type="button">` with a meaningful accessible name, `aria-expanded` and `aria-controls` referencing its nested list.
- An expandable item with its own destination keeps the route anchor and disclosure button as **sibling** controls. Nested links are never wrapped by a parent anchor or button.
- `Options` renders in a sibling action region, outside the route/disclosure control. Consumers are responsible for naming and behavior of supplied actions.
- Disabled routes do not render an active `href`; they render non-interactive text with disabled semantics. A disabled destination is never styled as the current route and does not make an ancestor appear to have an active descendant.
- Native Tab / Shift+Tab order is retained. Enter activates an anchor or disclosure button; Space activates a native disclosure button. NavItem does not add roving tabindex, arrow navigation, typeahead, `menu` / `menuitem` roles or a private focus manager.
- Escape, focus-leave collapse, and nested group focus restoration remain owned by the parent NavList. Drawer remains the owner of modal focus and dismissal.
## Visual states and responsive behavior

The current enabled route has a subtle semantic brand background (`colorBrandBackground2`), brand foreground (`colorBrandForeground2`) and a persistent inset brand stroke (`colorBrandStroke1`). Hover and pressed use the corresponding semantic `...Hover` and `...Pressed` tokens. Keyboard focus is a separate visible focus outline; it is not represented by the current-route fill. Disabled rows suppress hover/pressed treatment and use the disabled foreground token.

The shared family stylesheet uses logical layout for RTL, wraps long/localized labels rather than clipping them at narrow widths, supports the existing light/dark/brand theme tokens, maps current-route emphasis to system colors in forced-colors mode, and reduces transitions when `prefers-reduced-motion: reduce` is active. Density and compact presentation are not NavItem-owned. Validate long labels and narrow layouts with the host NavList; do not infer browser reflow from static rendering alone.
