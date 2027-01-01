# Overlay — Bluent 3.0.0 consumer reference

> Contract baseline: v3.0.0 (1886403f11e4c547d9b394b0d269e743c15f3dd5).
> API tables are generated from the compiled public-contract snapshot.

## Overlay

- Package: Bluent.UI
- Namespace: Bluent.UI.Components
- CLR type: Bluent.UI.Components.Overlay
- Family: Overlay
- Demo route: /components/overlays
- Consumer role: standalone-component
- Composition: No parent component is declared by the audited consumer contract.

### Direct parameters

| Name | CLR type | Kind | EditorRequired | Default |
|---|---|---|---:|---|
| ChildContent | Microsoft.AspNetCore.Components.RenderFragment | render-fragment | No | Not explicitly initialized in source |
| OnClick | Microsoft.AspNetCore.Components.EventCallback | event-callback | No | Not explicitly initialized in source |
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

## DOM, click and accessibility contract

The component renders one generic `div.bui-overlay` root. `OnClick` is attached directly to that root. It does not perform pointer-coordinate hit-testing and it does not distinguish a backdrop click from a descendant click that bubbles through `ChildContent`.

When interactive content is placed inside Overlay and should not dismiss its owner, the consumer must stop propagation at the content surface:

```razor
<Overlay OnClick="CloseOverlay">
    <section @onclick:stopPropagation="true">
        <p>Clicking this content does not reach the Overlay root.</p>
        <Button Text="Close" OnClick="CloseOverlay" />
    </section>
</Overlay>
```

Without `@onclick:stopPropagation="true"`, clicks from descendants bubble and invoke the root `OnClick` callback. This is consumer-owned behavior; the primitive's event wiring and public API remain unchanged.

Overlay itself does not add `role="dialog"`, `aria-modal`, an accessible name, a `tabindex`, a focus trap, Escape handling, or a keyboard interaction model. A scrim is not a modal surface and must not be used as the sole indication of modality.
## Layout, theme and motion

| Concern | Contract |
|---|---|
| Coverage | `position: fixed` with `inset: 0px`; covers the viewport, not a local parent |
| Stacking | `z-index: var(--zIndexOverlay)`; owning Dialog/Drawer controls the surface layer above it |
| Background | `var(--colorBackgroundOverlay)`; existing Light token is 40% black and Dark token is 50% black across the brand palettes |
| Standard motion | Existing `fade-in`, `--durationGentle` and `--curveEasyEase` are preserved |
| Reduced motion | `prefers-reduced-motion: reduce` sets animation duration and delay to zero |
| Direction | Scrim geometry is direction-invariant; LTR/RTL content direction remains owned by the child/host |
| Responsive | Fixed viewport coverage does not add width-dependent geometry; validate host reflow at narrow viewports |

The Light token preserves the current 2.x scrim opacity. Dark theme now consumes the existing Dark palette value instead of retaining the Light hard-coded opacity. No new theme token is introduced.
## Usage

### Dismissible standalone scrim

```razor
@using Bluent.UI.Components

<Overlay OnClick="CloseOverlay" />
```

The consumer owns the visible lifecycle. If `ChildContent` contains a panel, the panel must stop propagation when clicks inside should not invoke `OnClick`.

### Dialog/Drawer backdrop

Use `IDialogService` / `IDrawerService` and render the shared `<Containers />` component in the application layout. Do not mount a second Overlay manually. Both containers compose a sibling Overlay layer. Dialog and Drawer each have opt-in named-modal accessibility/keyboard configuration; the responsive in-flow Drawer path remains outside that model.
