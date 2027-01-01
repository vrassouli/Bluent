# Card Preview — Bluent 3.0.0 consumer reference

> Contract baseline: v3.0.0 (1886403f11e4c547d9b394b0d269e743c15f3dd5).
> API tables are generated from the compiled public-contract snapshot.

## CardPreview

- Package: Bluent.UI
- Namespace: Bluent.UI.Components
- CLR type: Bluent.UI.Components.CardPreview
- Family: Card
- Demo route: /components/card-previews
- Consumer role: nested-child
- Parent component: Card
- Composition: CardPreview is a Card preview slot.

### Direct parameters

| Name | CLR type | Kind | EditorRequired | Default |
|---|---|---|---:|---|
| ChildContent | Microsoft.AspNetCore.Components.RenderFragment | render-fragment | No | Not explicitly initialized in source |
| Logo | Microsoft.AspNetCore.Components.RenderFragment | render-fragment | No | Not explicitly initialized in source |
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

## Composition and visual ownership

CardPreview must be a direct child of Card. It does not render a standalone card surface.

- Card owns the outer border, radius, shadow, background, appearance, size, orientation, theme and root interaction semantics.
- CardPreview owns only the media region, media clipping boundary and optional logo placement.
- The vertical preview width follows the parent content width. Its height and aspect ratio come from the caller's media/content; no fixed vertical ratio is imposed.
- The current horizontal Card layout assigns its direct preview a 64 × 64px slot.
- The preview has no independent size, appearance, orientation, disabled, selected, href, focus or event API.

The parent Card currently supplies Small/Medium/Large spacing (8/12/16px), Filled/FilledAlternative/Outline/Subtle appearance and Vertical/Horizontal orientation. CardPreview consumes those parent styles without duplicating the values.
## Accessibility and interaction contract

CardPreview is presentational. It adds no role, tabindex, keyboard handler, click callback, selection state or live-region behavior.

- Informative images and SVGs need caller-provided alternative text or an accessible name.
- Decorative logo marks should be hidden from the accessibility tree by the caller.
- A static/composite Card may contain preview content and separate native actions.
- A whole-card action, selectable Card or linked Card is the single interaction owner; do not nest independently interactive descendants inside it.
- The focusable/actionable/selected/link/disabled semantics belong to the parent Card. CardPreview never becomes a second focus stop.

The common Tooltip members are inherited, but the plain preview wrapper does not add keyboard focusability. Prefer the parent's Tooltip/interaction surface when a keyboard-discoverable tooltip is needed.
## Themes, state and responsive behavior

Preview media and Logo inherit the host's active Light/Dark/brand tokens through their content and parent Card. CardPreview introduces no private color, border, elevation, motion or focus tokens. Parent Card retains its existing hover/pressed/focus-visible, disabled, forced-colors and reduced-motion behavior.

At narrow widths, the preview shrinks to the available Card inline size and clips overflow. The host remains responsible for page-level responsive layout. DOM order and keyboard order are never reversed for RTL.
## Migration and compatibility

M93 is additive documentation, focused tests and showcase coverage plus a parent-owned SCSS improvement for media fitting/clipping. No CardPreview CLR parameter, component type, JavaScript module, localization resource, NuGet dependency or package ID changes.
