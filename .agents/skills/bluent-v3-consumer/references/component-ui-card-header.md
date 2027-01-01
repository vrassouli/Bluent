# Card Header — Bluent 3.0.0 consumer reference

> Contract baseline: v3.0.0 (1886403f11e4c547d9b394b0d269e743c15f3dd5).
> API tables are generated from the compiled public-contract snapshot.

## CardHeader

- Package: Bluent.UI
- Namespace: Bluent.UI.Components
- CLR type: Bluent.UI.Components.CardHeader
- Family: Card
- Demo route: /components/card-headers
- Consumer role: nested-child
- Parent component: Card
- Composition: CardHeader is a Card header slot.

### Direct parameters

| Name | CLR type | Kind | EditorRequired | Default |
|---|---|---|---:|---|
| Action | Microsoft.AspNetCore.Components.RenderFragment | render-fragment | No | Not explicitly initialized in source |
| ContextualAction | Boolean | parameter | No | Not explicitly initialized in source |
| Description | Microsoft.AspNetCore.Components.RenderFragment | render-fragment | No | Not explicitly initialized in source |
| Header | Microsoft.AspNetCore.Components.RenderFragment | render-fragment | No | Not explicitly initialized in source |
| Image | Microsoft.AspNetCore.Components.RenderFragment | render-fragment | No | Not explicitly initialized in source |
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

## Purpose and ownership

`CardHeader` is a presentational composition slot used inside `Card`. It arranges optional leading content, title content, supporting description and a trailing action. It does not own the outer card surface or turn the header into an interactive control.

- Package / namespace: `Bluent.UI` / `Bluent.UI.Components`
- Design/API contract: CardHeader contract
- API/asset inventory: CardHeader inventory
## Composition and semantics

The rendered order is Image, then a text wrapper containing Header and Description, then Action. Omitted fragments do not render their slot wrappers.

Header and Description are opaque caller-provided fragments. Choose appropriate heading levels and text semantics in the consuming context. Supply meaningful alternative text or mark decorative imagery as hidden from assistive technology.

Action is not automatically a button. When interactive, provide an independently named native control (for example, Bluent Button or an anchor). If the header contains a child action, compose it inside a static/composite Card. The parent Card owns the root interaction model and group/action/link semantics. Do not nest child controls inside a whole-card action, selectable card or link.

CardHeader itself does not add a role, tab stop, keyboard handler, event listener or focus manager. Keyboard operation and focus remain with the native controls supplied in its fragments and the parent Card.
## Layout, direction and states

The current Card stylesheet provides a 12px header gap, a non-shrinking Image at inline-start, a flexible text region with `min-inline-size: 0`, and a non-shrinking Action at inline-end. Header text is single-line and ellipsized; Description may wrap. Logical margins and start-aligned text support LTR and RTL without DOM reordering.

`ContextualAction` is a parent-CSS behavior, not a new event:
- On fine hover pointers, the Action is hidden at rest and revealed when the parent Card is hovered or has focus within.
- On coarse/touch pointers, the fine-pointer rule does not apply, so the Action remains available.
- The parent Card provides the shared theme, focus-visible, reduced-motion and forced-colors rules. CardHeader adds no independent theme or motion API.

Card size and appearance are selected on the parent `Card` using the existing `CardSize` and `CardAppearance` values. Do not pass these to CardHeader.
