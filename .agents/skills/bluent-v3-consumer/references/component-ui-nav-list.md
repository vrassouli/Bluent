# Nav List — Bluent 3.0.0 consumer reference

> Contract baseline: v3.0.0 (1886403f11e4c547d9b394b0d269e743c15f3dd5).
> API tables are generated from the compiled public-contract snapshot.

## NavList

- Package: Bluent.UI
- Namespace: Bluent.UI.Components
- CLR type: Bluent.UI.Components.NavList
- Family: NavList
- Demo route: /components/nav-lists
- Consumer role: standalone-component
- Composition: No parent component is declared by the audited consumer contract.

### Direct parameters

| Name | CLR type | Kind | EditorRequired | Default |
|---|---|---|---:|---|
| ChildContent | Microsoft.AspNetCore.Components.RenderFragment | render-fragment | No | Not explicitly initialized in source |
| CollapsedWidth | String | parameter | No | "44px" |
| Compact | Boolean | parameter | No | Not explicitly initialized in source |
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

#### Bluent.UI.Components.PopoverAppearance

Default, Brand, Inverted

#### Bluent.UI.Components.Placement

Top, Bottom, Left, Right, TopStart, TopEnd, RightStart, RightEnd, BottomStart, BottomEnd, LeftStart, LeftEnd

### Defaults and content slots

Defaults shown in the API tables are source declaration initializers. When no initializer is shown, the default is not inferred. RenderFragment parameters are Razor content slots; cascading parameters are supplied by the owning parent and are not consumer-settable.

# Curated consumer guidance

## Interaction and ownership contract

- Use ordinary browser Tab / Shift+Tab order across enabled links, disclosure buttons and item actions. There is no custom roving tabindex, `role="menu"`, or `role="menuitem"` for application navigation.
- Enter activates the focused link or disclosure button. Space activates the native disclosure button.
- Escape collapses the nearest expanded group and returns focus to that group's disclosure control. In a nested tree, a subsequent Escape can collapse the expanded parent.
- When focus leaves the NavList landmark, expanded groups are collapsed. Moving focus between controls inside the same NavList does not collapse them.
- If a controlled `Expanded` value changes from true to false while focus is inside the submenu, focus returns to its disclosure control.
- The existing NavigationManager location subscription is detached during disposal. A native keydown listener is attached only to the owning NavList root; it resolves the nearest expanded group within that same navigation landmark, prevents a single Escape event from collapsing multiple ancestors, and is detached with the component. The .NET callback reference and JS module reference are also disposed.
- Drawer remains the owner of overlay, modal focus containment, outside dismissal and Drawer focus restoration. `AutoCloseDrawer` retains its existing behavior on route activation. NavList adds no second Drawer, portal or focus trap.
- RTL is inherited from the host; logical spacing and directional chevrons adapt. Reduced-motion and forced-colors styles use media queries and system colors respectively.

The detailed design and accessibility decisions, including known limitations, are in the design/API contract.
