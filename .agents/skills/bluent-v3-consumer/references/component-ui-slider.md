# Slider — Bluent 3.0.0 consumer reference

> Contract baseline: v3.0.0 (1886403f11e4c547d9b394b0d269e743c15f3dd5).
> API tables are generated from the compiled public-contract snapshot.

## Slider

- Package: Bluent.UI
- Namespace: Bluent.UI.Components
- CLR type: Bluent.UI.Components.Slider`1
- Family: Slider
- Demo route: /components/sliders
- Consumer role: standalone-component
- Composition: No parent component is declared by the audited consumer contract.


### Generic parameters and constraints

- Parameters: TValue

### Direct parameters

| Name | CLR type | Kind | EditorRequired | Default |
|---|---|---|---:|---|
| Disabled | Boolean | parameter | No | Not explicitly initialized in source |
| Label | String | parameter | No | Not explicitly initialized in source |
| Max | !0 | parameter | No | Not explicitly initialized in source |
| Min | !0 | parameter | No | Not explicitly initialized in source |
| Orientation | Bluent.UI.Components.Orientation | parameter | No | Orientation.Horizontal |
| ShowValue | Boolean | parameter | No | Not explicitly initialized in source |
| Size | Bluent.UI.Components.SliderSize | parameter | No | SliderSize.Medium |
| Step | !0 | parameter | No | Not explicitly initialized in source |
| ThumbSize | System.Nullable`1<Int32> | parameter | No | Not explicitly initialized in source |
| Value | !0 | parameter | No | Not explicitly initialized in source |
| ValueChanged | Microsoft.AspNetCore.Components.EventCallback`1<!0> | event-callback | No | Not explicitly initialized in source |
| ValueText | String | parameter | No | Not explicitly initialized in source |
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
- OnPointerMove(Microsoft.AspNetCore.Components.Web.PointerEventArgs):System.Threading.Tasks.Task | generic=0
- OnPointerUp(Microsoft.AspNetCore.Components.Web.PointerEventArgs):System.Threading.Tasks.Task | generic=0
- SetParametersAsync(Microsoft.AspNetCore.Components.ParameterView):System.Threading.Tasks.Task | generic=0

### Referenced public types

Use only the exact enum members listed in the Enum members section and the enum catalog; do not infer missing members.

- Bluent.UI.Components.Orientation
- Bluent.UI.Components.SliderSize


### Enum members

#### Bluent.UI.Components.Orientation

Horizontal, Vertical

#### Bluent.UI.Components.SliderSize

Medium, Small

#### Bluent.UI.Components.PopoverAppearance

Default, Brand, Inverted

#### Bluent.UI.Components.Placement

Top, Bottom, Left, Right, TopStart, TopEnd, RightStart, RightEnd, BottomStart, BottomEnd, LeftStart, LeftEnd

### Defaults and content slots

Defaults shown in the API tables are source declaration initializers. When no initializer is shown, the default is not inferred. RenderFragment parameters are Razor content slots; cascading parameters are supplied by the owning parent and are not consumer-settable.

# Curated consumer guidance

## Purpose and Fluent 2 crosswalk

Slider is a single-value control for selecting an approximate numeric value within a bounded interval. Fluent 2 guidance describes continuous and stepped sliders, pointer/touch/keyboard interaction, horizontal and vertical layouts, a meaningful label, and readable min/max/current-value context. Bluent implements the same basic anatomy with a native Blazor component and a generic numeric binding contract.

The pinned @fluentui/web-components@3.1.3 reference exposes fluent-slider and fluent-slider-label; the corresponding package snapshot does not expose a separate fluent-range-slider. The upstream React Slider is a related but distinct API. Bluent's generic TValue, @bind-Value contract, SliderSize/Orientation enums and ValueText parameter are deliberate Blazor API choices, not a claim of DOM/API identity with the React or Web Components implementations.
## Interaction and accessibility

The focusable thumb exposes role="slider", aria-valuemin, aria-valuemax, aria-valuenow, optional aria-valuetext, aria-orientation, aria-disabled and the accessible-name relationship.

| Input | Horizontal | Vertical |
| --- | --- | --- |
| ArrowRight / ArrowLeft | Increase / decrease in LTR; reversed in RTL so the thumb follows physical movement | No value change |
| ArrowUp / ArrowDown | Increase / decrease | Increase / decrease |
| Home / End | Set Min / Max | Set Min / Max |

PageUp/PageDown and modifier-based accelerated stepping are intentionally not part of this contract. The thumb is the focus target. Disabled sliders use tabindex="-1" and ignore pointer/keyboard changes.

Pointer input uses viewport-relative ClientX/ClientY with the matching getBoundingClientRect() coordinates. The half-thumb inset is accounted for before normalizing the position; the resulting fraction is clamped to [0, 1]. Degenerate/zero usable track geometry is ignored. Horizontal RTL reverses the fraction and keyboard direction. Vertical sliders put the maximum at the top; ArrowUp increases and ArrowDown decreases.

The control listens to pointer move/up/cancel through the shared DOM helper. The small Slider JS module only prevents native page scrolling for the handled slider keys; Blazor owns value changes. Both the listener and its JS module reference are disposed with the component.
## Visual states and styling

Forced-colors styling uses system CanvasText, Highlight and Canvas colors with a solid rail fallback so the track, selected segment and thumb remain distinguishable when gradients are removed. Reduced-motion preferences disable transition/animation duration for the Slider subtree.
