# Card Floating Action — Bluent 3.0.0 consumer reference

> Contract baseline: v3.0.0 (1886403f11e4c547d9b394b0d269e743c15f3dd5).
> API tables are generated from the compiled public-contract snapshot.

## CardFloatingAction

- Package: Bluent.UI
- Namespace: Bluent.UI.Components
- CLR type: Bluent.UI.Components.CardFloatingAction
- Family: Card
- Demo route: /components/card-floating-actions
- Consumer role: nested-child
- Parent component: Card
- Composition: CardFloatingAction is a Card action slot.

### Direct parameters

| Name | CLR type | Kind | EditorRequired | Default |
|---|---|---|---:|---|
| ChildContent | Microsoft.AspNetCore.Components.RenderFragment | render-fragment | No | Not explicitly initialized in source |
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

## Composition and ownership

CardFloatingAction must be a direct child of Card. It is a positioned content slot, not a standalone surface.

- Card owns the positioning context, overlay offset, z-index, surface, border, radius, shadow, size, appearance, orientation, theme and root interaction semantics.
- CardFloatingAction owns only its wrapper and the caller-provided fragment.
- The current parent rule is `position: absolute; z-index: 1; inset-block-start: 4px; inset-inline-end: 4px`. Logical properties mirror the physical corner in RTL without changing DOM order.
- Parent Card size remains Small/Medium/Large (8/12/16px padding); appearance remains Filled/FilledAlternative/Outline/Subtle; orientation remains Vertical/Horizontal.
- The overlay is anchored to the Card root, not CardPreview or CardHeader. The horizontal preview retains its separate 64 × 64px parent slot.

Use a static/composite Card when the fragment contains an independently operable Button or Link. Never nest interactive descendants inside an active whole-card `OnClick` action, selectable Card, or linked Card. If a child is icon-only, the caller must give the actual Button or Link a meaningful accessible name.
## Accessibility and interaction

CardFloatingAction itself is presentational. It adds no role, tabindex, keyboard behavior, click handler, aria-pressed, aria-disabled, or live region.

- The parent Card exposes its appropriate static/composite group, whole-card action, checkbox, link or disabled-link semantics.
- The descendant native control owns its name, focus ring, disabled state, pointer/keyboard/touch activation and any pressed state.
- Do not rely on hover to reveal the only action; a persistent child control remains discoverable to keyboard and touch users.
- Preserve caller fragment/DOM order. RTL changes logical placement only; it does not reverse sequential focus order.
- Inherited Tooltip members remain available, but the wrapper does not create its own keyboard focus stop. Prefer a focusable descendant Button's Tooltip or the parent Card tooltip when keyboard discoverability is required.
## Themes and responsive behavior

The slot introduces no private color, typography, border, shadow, focus or motion tokens. Its child content consumes the surrounding Card and host tokens for Light, Dark and brand contexts. Parent Card owns disabled, hover, pressed, focus-visible, forced-colors and reduced-motion behavior.

At narrow widths, the host controls the Card width and wrapping. The wrapper remains anchored to the Card root; the consumer must keep the supplied action group compact enough for the card's available inline space. Verify geometry at 320px and in both writing directions.
## Fluent 2 mapping

Fluent 2 exposes a floatingAction slot on Card as a top-right overlay and commonly combines it with selectable-card cues. Bluent retains the consumer-owned RenderFragment model and logical top/end placement while preserving its existing parent-owned Card interaction contract. React-specific focusMode or selection behavior is not copied into this child.

References: Fluent 2 Card usage, Fluent UI React Card types, Fluent UI React Card rendering.
## Migration and compatibility

M97 is additive documentation, design discovery, renderer tests and showcase coverage. CardFloatingAction keeps its existing one-parameter CLR API; no enum, JavaScript module, localization resource, design token, package dependency or package ID is added.
