# Progress Bar — Bluent 3.0.0 consumer reference

> Contract baseline: v3.0.0 (1886403f11e4c547d9b394b0d269e743c15f3dd5).
> API tables are generated from the compiled public-contract snapshot.

## ProgressBar

- Package: Bluent.UI
- Namespace: Bluent.UI.Components
- CLR type: Bluent.UI.Components.ProgressBar
- Family: ProgressBar
- Demo route: /components/progress-bars
- Consumer role: standalone-component
- Composition: No parent component is declared by the audited consumer contract.

### Direct parameters

| Name | CLR type | Kind | EditorRequired | Default |
|---|---|---|---:|---|
| Color | Bluent.UI.Components.ProgressBarColor | parameter | No | ProgressBarColor.Brand |
| Icon | System.Nullable`1<Bluent.UI.Icons.IconDefinition> | parameter | No | Not explicitly initialized in source |
| Indeterminate | Boolean | parameter | No | Not explicitly initialized in source |
| Message | String | parameter | No | Not explicitly initialized in source |
| Size | Bluent.UI.Components.ProgressBarSize | parameter | No | ProgressBarSize.Small |
| Value | Single | parameter | No | Not explicitly initialized in source |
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

- Bluent.UI.Components.ProgressBarColor
- Bluent.UI.Components.ProgressBarSize


### Enum members

#### Bluent.UI.Components.ProgressBarColor

Brand, Success, Error, Warning

#### Bluent.UI.Components.ProgressBarSize

Small, Large

#### Bluent.UI.Components.PopoverAppearance

Default, Brand, Inverted

#### Bluent.UI.Components.Placement

Top, Bottom, Left, Right, TopStart, TopEnd, RightStart, RightEnd, BottomStart, BottomEnd, LeftStart, LeftEnd

### Defaults and content slots

Defaults shown in the API tables are source declaration initializers. When no initializer is shown, the default is not inferred. RenderFragment parameters are Razor content slots; cascading parameters are supplied by the owning parent and are not consumer-settable.

# Curated consumer guidance

## DOM, accessibility and behavior

The root exposes role=progressbar, aria-valuemin=0 and aria-valuemax=100.

- A non-empty visible Message names the bar via aria-labelledby to a stable message element ID derived from the component Id. Whitespace-only messages are absent.
- Without a visible Message, the consumer must provide aria-label or aria-labelledby through AdditionalAttributes.
- Determinate aria-valuenow and CSS width use the same clamped value and CultureInfo.InvariantCulture.
- NaN maps to 0; positive and negative infinity clamp to 100 and 0 respectively.
- Indeterminate omits aria-valuenow and inline percentage width, even if Value is populated.
- Optional Icon is aria-hidden=true. The component is informational, not interactive: no tabindex, focus ring, hover/pressed state, pointer action or keyboard handler.
- The host owns the operation lifecycle, task outcome text, live announcements and aria-busy on the region being updated. ProgressBar is not a live region and does not mark the page busy.
- A value of 100 is not proof of success; communicate completion or failure explicitly.
## Visual and responsive behavior

| Axis | Contract |
|---|---|
| Size / color | Existing Small/Large and Brand/Success/Warning/Error retained. |
| Direction | Determinate fill starts at inline-start; indeterminate motion reverses in RTL. |
| Width | Parent-controlled full inline width; long messages wrap. |
| Reduced motion | Determinate transition disabled; indeterminate segment moves once then rests. |
| Forced colors | Canvas track, CanvasText boundary and Highlight fill. |
| Theme | Existing theme tokens only; no global token or new theme API. |
## Usage

@using Bluent.UI.Components
    <ProgressBar Value="68" Message="Uploading project files" />
    <ProgressBar Indeterminate Message="Preparing report…" />
    <ProgressBar Value="42" aria-label="Database synchronization progress" />

The first two examples use the visible message as the accessible name. The third supplies aria-label. The consumer owns aria-busy and any separate status announcements.
## 2.x migration boundary

The six direct parameters, enum members and defaults are unchanged. Invariant-culture CSS formatting is retained. DOM changes add progress range semantics and a visible-message naming relationship. Consumers depending on private descendant markup should recheck selectors. No 2.x docs, source or package is changed.
