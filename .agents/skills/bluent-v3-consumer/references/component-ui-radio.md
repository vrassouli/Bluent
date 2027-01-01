# Radio — Bluent 3.0.0 consumer reference

> Contract baseline: v3.0.0 (1886403f11e4c547d9b394b0d269e743c15f3dd5).
> API tables are generated from the compiled public-contract snapshot.

## Radio

- Package: Bluent.UI
- Namespace: Bluent.UI.Components
- CLR type: Bluent.UI.Components.Radio`1
- Family: RadioGroup
- Demo route: /components/radio-options
- Consumer role: nested-child
- Parent component: RadioGroup
- Composition: Radio is a RadioGroup option.


### Generic parameters and constraints

- Parameters: TValue

### Direct parameters

| Name | CLR type | Kind | EditorRequired | Default |
|---|---|---|---:|---|
| Label | String | parameter | No | Not explicitly initialized in source |
| Value | !0 | parameter | Yes | default! |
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
| RadioGroup | Bluent.UI.Components.RadioGroup`1<!0> | cascading-parameter | No | Not explicitly initialized in source |
### Declared public CLR methods

These are public CLR declarations, not automatically supported consumer operations. Call only methods documented as consumer-callable.

- DisposeAsync():System.Threading.Tasks.ValueTask | generic=0
- GetClasses():System.Collections.Generic.IEnumerable`1<String> | generic=0

### Referenced public types

Use only the exact enum members listed in the Enum members section and the enum catalog; do not infer missing members.

- Bluent.UI.Components.RadioGroup`1<!0


### Enum members

#### Bluent.UI.Components.PopoverAppearance

Default, Brand, Inverted

#### Bluent.UI.Components.Placement

Top, Bottom, Left, Right, TopStart, TopEnd, RightStart, RightEnd, BottomStart, BottomEnd, LeftStart, LeftEnd

### Defaults and content slots

Defaults shown in the API tables are source declaration initializers. When no initializer is shown, the default is not inferred. RenderFragment parameters are Razor content slots; cascading parameters are supplied by the owning parent and are not consumer-settable.

# Curated consumer guidance

## Ownership and semantics

Radio is one option inside a matching RadioGroup<TValue>. The parent owns fieldset/legend, group name, group accessible name, orientation, ItemsLabelPosition, typed InputBase binding, EditContext and validation. The browser owns native same-name radio navigation and focus; no custom keyboard JavaScript is added.

The child renders one native input[type=radio], a decorative 16px indicator label (aria-hidden) and an optional separate readable label. Both labels target the same input id so the visible circle and caption activate the native input. If Label is omitted, the caller must provide an accessible option name with aria-label or aria-labelledby.

The child owns the typed option Value, invariant serialization, checked comparison, input id and input type. Conflicting unmatched type/name/value/checked/tabindex attributes cannot override native input semantics. Id is resolved by the shared base. Class and Style apply to the wrapper; safe non-conflicting aria-*, data-*, title, disabled and other native attributes are forwarded to the input. Parent validation may set aria-invalid.

Inherited Tooltip registration is owned by BluentUiComponentBase; it targets the component id, reacts to mouse-enter/focus and unregisters on async disposal. Radio adds no independent Tooltip or JS implementation.
