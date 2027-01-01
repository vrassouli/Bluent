# Card Content — Bluent 3.0.0 consumer reference

> Contract baseline: v3.0.0 (1886403f11e4c547d9b394b0d269e743c15f3dd5).
> API tables are generated from the compiled public-contract snapshot.

## CardContent

- Package: Bluent.UI
- Namespace: Bluent.UI.Components
- CLR type: Bluent.UI.Components.CardContent
- Family: Card
- Demo route: /components/card-contents
- Consumer role: nested-child
- Parent component: Card
- Composition: CardContent is a Card content slot.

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

## Rendering and composition

- The root is a plain div with the intrinsic card-content class, computed id, combined class and supplied style; ChildContent is rendered as-is.
- null or an empty fragment produces an empty wrapper. No placeholder, empty-state text, heading or additional DOM is synthesized.
- Caller-owned paragraphs, headings, lists, tables, links, images, Bluent controls and native HTML controls can be composed inside the body.
- The wrapper adds no role, tabindex, aria-checked, keyboard listener, focus management or independent interactive state.
- Additional attributes such as data-*, aria-describedby, dir and lang are forwarded to the slot root. Descendant controls keep their native semantics and source order.
## Parent Card owns layout and appearance

| Parent Card property | Existing values | Ownership |
|---|---|---|
| Size | Small / Medium / Large | Card spacing: 8 / 12 / 16 px; Medium is default. |
| Appearance | Filled / FilledAlternative / Outline / Subtle | Card background, border and surface; Filled is default. |
| Orientation | Vertical / Horizontal | Parent flex direction and composition. |
| Theme / state | Light / Dark / brand host context, hover, pressed, selected, disabled, focus-visible | Parent Card and shared semantic theme tokens. |
| Motion / contrast | Reduced motion and browser forced-colors | Shared Card styles and system color roles. |

CardContent itself adds no size/appearance class, private surface token, border, elevation, padding or transition. Existing parent CSS applies min-inline-size: 0, margin: 0 and overflow-wrap: anywhere to direct .card-content children.
## Semantic and keyboard boundary

Card determines the root interaction mode:

| Parent composition | Parent root | CardContent responsibility |
|---|---|---|
| Static / composite | div[role=group] | Plain body wrapper; independent child controls remain operable. |
| Whole-card action (OnClick) | div[role=button][tabindex=0] | No nested role or focus stop; don't add independently interactive descendants. |
| Selectable (SelectedChanged) | div[role=checkbox][tabindex=0] with aria-checked | No nested checkbox state or keyboard behavior. |
| Link (Href) | Native a[href] | Plain body wrapper; no nested interactive descendants. |
| Disabled action | Parent action semantics with aria-disabled=true and tabindex=-1 | No disabled state of its own; parent suppresses activation. |
| Disabled link | Parent role=link with aria-disabled=true and tabindex=-1; href omitted | No link role, href or focus stop of its own. |

Never put buttons, links, inputs or other independently interactive descendants inside a Card acting as a whole-surface button, selectable checkbox or link. Choose a static/composite Card when the body contains its own controls. This matches the completed parent Card contract and CardHeader contract.

Tooltip API members are inherited, but CardContent does not add a tab stop. Do not assume a tooltip on a plain body wrapper makes that wrapper keyboard-focusable; use the parent Card's tooltip/accessible interaction model when the whole surface is intended to expose it.
## RTL, responsive and accessibility

- Content direction can come from the document or be expressed on the slot using dir / lang; the demo includes Persian dir="rtl" lang="fa".
- DOM order is never reversed for RTL. Child controls retain natural source and keyboard order.
- The slot remains shrinkable inside its parent; existing Card CSS safely wraps long unbroken content.
- Use semantic caller markup: meaningful heading levels, descriptive link names, lists and correctly labelled controls. The wrapper does not invent a landmark or heading.
- Disabled action and disabled link behavior stay on the Card root; the body wrapper is not separately disabled or focusable.
- The slot introduces no animation, focus ring or pointer interaction. Parent Card owns reduced-motion, focus-visible and forced-colors styling. Descendant controls own their native interaction behavior.
## Fluent 2 mapping

The main-body region follows Fluent 2 Card composition: a neutral content region within a parent-owned Card surface. This Blazor-native composition wrapper preserves Bluent's existing API rather than introducing independent density, selection state or managed focus.
