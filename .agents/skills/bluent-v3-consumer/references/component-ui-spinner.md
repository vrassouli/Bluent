# Spinner — Bluent 3.0.0 consumer reference

> Contract baseline: v3.0.0 (1886403f11e4c547d9b394b0d269e743c15f3dd5).
> API tables are generated from the compiled public-contract snapshot.

## Spinner

- Package: Bluent.UI
- Namespace: Bluent.UI.Components
- CLR type: Bluent.UI.Components.Spinner
- Family: Spinner
- Demo route: /components/spinners
- Consumer role: standalone-component
- Composition: No parent component is declared by the audited consumer contract.

### Direct parameters

| Name | CLR type | Kind | EditorRequired | Default |
|---|---|---|---:|---|
| Appearance | Bluent.UI.Components.SpinnerAppearance | parameter | No | SpinnerAppearance.Primary |
| Label | String | parameter | No | Not explicitly initialized in source |
| LabelPosition | Bluent.UI.Components.SpinnerLabelPosition | parameter | No | SpinnerLabelPosition.Below |
| Size | Bluent.UI.Components.SpinnerSize | parameter | No | SpinnerSize.Medium |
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

- Bluent.UI.Components.SpinnerAppearance
- Bluent.UI.Components.SpinnerLabelPosition
- Bluent.UI.Components.SpinnerSize


### Enum members

#### Bluent.UI.Components.SpinnerAppearance

Primary, Inverted

#### Bluent.UI.Components.SpinnerLabelPosition

Before, After, Above, Below

#### Bluent.UI.Components.SpinnerSize

ExtraTiny, Tiny, ExtraSmall, Small, Medium, Large, ExtraLarge, Huge

#### Bluent.UI.Components.PopoverAppearance

Default, Brand, Inverted

#### Bluent.UI.Components.Placement

Top, Bottom, Left, Right, TopStart, TopEnd, RightStart, RightEnd, BottomStart, BottomEnd, LeftStart, LeftEnd

### Defaults and content slots

Defaults shown in the API tables are source declaration initializers. When no initializer is shown, the default is not inferred. RenderFragment parameters are Razor content slots; cascading parameters are supplied by the owning parent and are not consumer-settable.

# Curated consumer guidance

## DOM, semantics and interaction

With a non-empty Label, the root exposes role="status" and an aria-labelledby reference to the visible label span. The ring is hidden from the accessibility tree. The label element is a span, not a native form label. No redundant aria-live is added because status already supplies polite live-region semantics.

When Label is null, empty or whitespace-only, the ring is decorative and hidden from assistive technology. Spinner does not create an empty status, live region or aria-busy attribute. The host must supply its own status message when an unlabeled indicator represents an operation that needs to be announced.

The host owns the operation and its busy region. Set aria-busy="true" on the content being updated when appropriate, then clear it when the operation completes. Spinner does not mark the whole page busy.

Spinner is non-interactive: no tab stop, focus state, click handler, keyboard command, cancellation or completion callback is provided.
## Appearance and layout

| Axis | Values | Behavior |
|---|---|---|
| Appearance | Primary / Inverted | Token-driven foreground and track; Inverted is intended for a compatible branded surface |
| Size | Eight existing values | 16–44 px ring diameter |
| Label position | Before / After / Above / Below | Logical flex placement; Below is the default |
| Motion | Normal / reduced | Rotation is replaced by a stable partial ring under prefers-reduced-motion |
| Contrast | Normal / forced colors | Forced-colors uses system Canvas, CanvasText and Highlight colors |
| Direction | LTR / RTL | Logical layout; label text uses dir="auto" |

No component-specific global tokens or new theme parameters are introduced.
## Usage

### Labelled operation

    @using Bluent.UI.Components

    <section aria-busy="true">
        <Spinner Label="Saving changes" />
    </section>

The visible label also names the status region. The host owns aria-busy on the content region being updated.

### Unlabelled visual with host-owned announcement

    <div role="status">
        <Spinner />
        <span class="visually-hidden">Loading payment history</span>
    </div>

This keeps the Spinner decorative and lets the host provide the announcement text. Do not add a second status/live region around a labelled Spinner unless a distinct host-level announcement is actually required.

### Inverted appearance

    <div style="background-color: var(--colorBrandBackgroundStatic);">
        <Spinner Appearance="SpinnerAppearance.Inverted"
                 Label="Loading account details" />
    </div>

The host is responsible for choosing a surface that provides adequate contrast.

### Size and label position

    <Spinner Size="SpinnerSize.Large"
             LabelPosition="SpinnerLabelPosition.After"
             Label="Refreshing records" />
