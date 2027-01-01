# Stack — Bluent 3.0.0 consumer reference

> Contract baseline: v3.0.0 (1886403f11e4c547d9b394b0d269e743c15f3dd5).
> API tables are generated from the compiled public-contract snapshot.

## Stack

- Package: Bluent.UI
- Namespace: Bluent.UI.Components
- CLR type: Bluent.UI.Components.Stack
- Family: Stack
- Demo route: /components/stacks
- Consumer role: standalone-component
- Composition: No parent component is declared by the audited consumer contract.

### Direct parameters

| Name | CLR type | Kind | EditorRequired | Default |
|---|---|---|---:|---|
| ChildContent | Microsoft.AspNetCore.Components.RenderFragment | render-fragment | No | Not explicitly initialized in source |
| Fill | Boolean | parameter | No | Not explicitly initialized in source |
| HorizontalAlignment | Bluent.UI.Components.StackAlignment | parameter | No | StackAlignment.Stretch |
| HorizontalGap | String | parameter | No | Not explicitly initialized in source |
| Orientation | Bluent.UI.Components.Orientation | parameter | No | Orientation.Horizontal |
| Overflow | Bluent.UI.Components.StackOverflow | parameter | No | StackOverflow.Default |
| Reverse | Boolean | parameter | No | Not explicitly initialized in source |
| VerticalAlignment | Bluent.UI.Components.StackAlignment | parameter | No | StackAlignment.Stretch |
| VerticalGap | String | parameter | No | Not explicitly initialized in source |
| Wrap | Boolean | parameter | No | Not explicitly initialized in source |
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

- Bluent.UI.Components.Orientation
- Bluent.UI.Components.StackAlignment
- Bluent.UI.Components.StackOverflow


### Enum members

#### Bluent.UI.Components.StackAlignment

Start, Center, End, Stretch

#### Bluent.UI.Components.Orientation

Horizontal, Vertical

#### Bluent.UI.Components.StackOverflow

Default, Auto, Hidden

#### Bluent.UI.Components.PopoverAppearance

Default, Brand, Inverted

#### Bluent.UI.Components.Placement

Top, Bottom, Left, Right, TopStart, TopEnd, RightStart, RightEnd, BottomStart, BottomEnd, LeftStart, LeftEnd

### Defaults and content slots

Defaults shown in the API tables are source declaration initializers. When no initializer is shown, the default is not inferred. RenderFragment parameters are Razor content slots; cascading parameters are supplied by the owning parent and are not consumer-settable.

# Curated consumer guidance

## Fluent 2 mapping and deliberate Bluent scope

Stack is a Bluent one-dimensional layout helper built on native CSS flexbox, not a user-facing Fluent Web Component or a one-to-one wrapper around a Fluent 2 interactive control. The alignment is with Fluent 2 layout principles: predictable flex composition, semantic spacing tokens, logical writing direction, theme-neutral structure and host-owned semantics.

The component deliberately has no visual appearance, surface, elevation, size/density, selection, loading, error or disabled state. Those concepts belong to child controls or the host layout. No roving focus or arrow-key navigation is introduced: Stack is not a Toolbar, Menu, List or other composite widget.
## DOM, lifecycle and accessibility

- Root: one generic `div.bui-stack.d-flex` with orientation/alignment/overflow utility classes and the supplied child fragment.
- No generated `role`, `aria-label`, live region, selection state or keyboard event handling. No `tabindex` is emitted by default; when inherited Tooltip/TooltipContent is configured, Stack adds `tabindex="0"` so the focus-triggered tooltip is keyboard reachable, unless the consumer explicitly supplies a `tabindex` value.
- Child DOM order is preserved. Child controls keep their own native semantics and sequential Tab order; Stack does not implement roving focus or arrow-key navigation.
- `dir="rtl"` is inherited from the host/document. `Reverse` remains an explicit flex order change and is not inferred from RTL.
- `BluentUiComponentBase` provides inherited Tooltip support. When configured, the shared tooltip service owns trigger registration and cleanup, and the root receives a sequential tab stop for its focus trigger (unless overridden by the consumer). With no tooltip configured, Stack adds no component-owned tab stop or JS behavior.
- The root uses `display:flex`, `box-sizing:border-box` and `min-width:0` to allow nested layout containers to shrink within constrained flex parents.
- Light/dark/brand/forced-colors appearance is inherited from the host and children. Stack paints no surface or color of its own and adds no global token family.

Use a semantic component when the child collection represents navigation, a list, toolbar actions, menu items or a selection group. A generic Stack should not be assigned a semantic role merely because it visually contains related items.
## Migration and compatibility

The new `HorizontalGap` and `VerticalGap` parameters are additive. Existing markup, enum values, defaults, `ChildContent`, `Fill`, `Wrap`, `Reverse`, `Overflow`, `Class`, `Style`, Tooltip and unmatched attributes remain available. With both gap parameters unset, prior consumer `gap-*` classes continue to apply. The root gains `bui-stack`, an explicit `flex-row` class for the normal horizontal direction, and the `min-width:0` shrink behavior. Consumers that query the exact generated class string or rely on the old automatic min-content minimum should recheck their selectors/layout constraints. Released 2.x source, documentation, CSS assets and NuGet packages are unchanged.
