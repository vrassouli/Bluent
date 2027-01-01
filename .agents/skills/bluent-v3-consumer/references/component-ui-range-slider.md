# Range Slider — Bluent 3.0.0 consumer reference

> Contract baseline: v3.0.0 (1886403f11e4c547d9b394b0d269e743c15f3dd5).
> API tables are generated from the compiled public-contract snapshot.

## RangeSlider

- Package: Bluent.UI
- Namespace: Bluent.UI.Components
- CLR type: Bluent.UI.Components.RangeSlider`1
- Family: RangeSlider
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
| MaxThumbLabel | String | parameter | No | Not explicitly initialized in source |
| MaxValueText | String | parameter | No | Not explicitly initialized in source |
| Min | !0 | parameter | No | Not explicitly initialized in source |
| MinThumbLabel | String | parameter | No | Not explicitly initialized in source |
| MinValueText | String | parameter | No | Not explicitly initialized in source |
| Orientation | Bluent.UI.Components.Orientation | parameter | No | Orientation.Horizontal |
| ShowValue | Boolean | parameter | No | Not explicitly initialized in source |
| Size | Bluent.UI.Components.SliderSize | parameter | No | SliderSize.Medium |
| Step | !0 | parameter | No | Not explicitly initialized in source |
| ThumbSize | System.Nullable`1<Int32> | parameter | No | Not explicitly initialized in source |
| Value | Bluent.UI.Components.ValueRange`1<!0> | parameter | No | Not explicitly initialized in source |
| ValueChanged | Microsoft.AspNetCore.Components.EventCallback`1<Bluent.UI.Components.ValueRange`1<!0>> | event-callback | No | Not explicitly initialized in source |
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
- Bluent.UI.Components.ValueRange`1<!0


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

## Purpose and API

`RangeSlider<TValue>` is Bluent's approved two-thumb numeric interval extension. Both thumbs are independently focusable and draggable; their semantic identities never swap. This is a Bluent-specific extension, not a claim of one-to-one Fluent Web Components parity. Bind the existing `ValueRange<TValue>` model:

```razor
@using Bluent.UI.Components

<RangeSlider TValue="int"
             @bind-Value="_priceRange"
             Min="0"
             Max="1000"
             Step="10"
             Label="Price range"
             MinThumbLabel="Minimum price"
             MaxThumbLabel="Maximum price"
             ShowValue="true" />

@code {
    private ValueRange<int> _priceRange = new(200, 800);
}
```

The existing public `Min`, `Max`, `Value`, `ValueChanged` and `ThumbSize` names and types are retained. New parameters are `Step`, `Orientation`, `Size`, `Disabled`, `Label`, `MinThumbLabel`, `MaxThumbLabel`, `MinValueText`, `MaxValueText` and `ShowValue`. `Orientation` reuses `Orientation.Horizontal` / `Vertical`; `Size` reuses `SliderSize.Medium` / `Small`.

`TValue` must be one of the numeric types supported by `NumericFieldValuePipeline`. Overall bounds default to 0 and 100 and must be finite with `Min < Max`. `Value` must satisfy `Min ≤ Value.Min ≤ Value.Max ≤ Max`; equal endpoints are valid. An omitted/unbound value starts at `[Min, Max]`, including non-zero minima. A supplied `Step` must be positive and finite; a null step enables continuous pointer input and one numeric unit per arrow key. Pointer input snaps from `Min`, and keyboard increments from the active endpoint's current value.
## Final endpoint and keyboard behavior

- Horizontal LTR: Left decreases, Right increases.
- Horizontal RTL: physical Left increases, Right decreases; semantic lower/upper identity and Tab order do not change.
- Vertical: Up increases and Down decreases; maximum is at the top.
- PageUp/PageDown move ten configured steps. Home/End move the active thumb to its current permitted minimum/maximum (the other endpoint is not crossed).
- Disabled prevents pointer/keyboard changes and removes both thumbs from sequential focus.

The rail selects the nearest thumb on pointer-down. A drag stays attached to that selected thumb until pointer-up/cancel; geometry uses `PointerEventArgs.ClientX/ClientY` with the viewport-relative `getBoundingClientRect()` rectangle. Pointer registrations and the keyboard module are disposed with the component.
## Accessibility and visual states

The outer control is a labelled `group`; each endpoint exposes its own `role="slider"`, accessible name, `aria-valuemin`, `aria-valuemax`, `aria-valuenow`, optional `aria-valuetext`, `aria-orientation`, and disabled state. The lower thumb's maximum is the current upper value; the upper thumb's minimum is the current lower value. Provide `Label` or caller-owned `aria-label` / `aria-labelledby`, and optionally distinct `MinThumbLabel` / `MaxThumbLabel`. Caller-provided `aria-describedby` is forwarded to both thumbs. Default lower/upper names are localized in English and `fa-IR`; explicit caller labels take precedence.

Visible output follows `CurrentCulture`; machine-readable ARIA numbers remain invariant-culture numeric strings. Medium has a minimum 32×32 CSS-pixel pointer target; Small has a minimum 24×24 target; a larger `ThumbSize` expands the target. Horizontal and vertical layouts, RTL, light/dark semantic tokens, reduced-motion behavior and browser-emulated Forced Colors are implemented. Forced Colors uses system colors rather than relying on a gradient-only track.
