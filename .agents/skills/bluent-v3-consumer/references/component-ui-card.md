# Card — Bluent 3.0.0 consumer reference

> Contract baseline: v3.0.0 (1886403f11e4c547d9b394b0d269e743c15f3dd5).
> API tables are generated from the compiled public-contract snapshot.

## Card

- Package: Bluent.UI
- Namespace: Bluent.UI.Components
- CLR type: Bluent.UI.Components.Card
- Family: Card
- Demo route: /components/cards
- Consumer role: standalone-component
- Composition: No parent component is declared by the audited consumer contract.

### Direct parameters

| Name | CLR type | Kind | EditorRequired | Default |
|---|---|---|---:|---|
| Appearance | Bluent.UI.Components.CardAppearance | parameter | No | CardAppearance.Filled |
| ChildContent | Microsoft.AspNetCore.Components.RenderFragment | render-fragment | No | Not explicitly initialized in source |
| Href | String | parameter | No | Not explicitly initialized in source |
| OnClick | Microsoft.AspNetCore.Components.EventCallback | event-callback | No | Not explicitly initialized in source |
| Orientation | Bluent.UI.Components.CardOrientation | parameter | No | CardOrientation.Vertical |
| Selected | Boolean | parameter | No | Not explicitly initialized in source |
| SelectedChanged | Microsoft.AspNetCore.Components.EventCallback`1<Boolean> | event-callback | No | Not explicitly initialized in source |
| Size | Bluent.UI.Components.CardSize | parameter | No | CardSize.Medium |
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

- Bluent.UI.Components.CardAppearance
- Bluent.UI.Components.CardOrientation
- Bluent.UI.Components.CardSize


### Enum members

#### Bluent.UI.Components.CardAppearance

Filled, FilledAlternative, Outline, Subtle

#### Bluent.UI.Components.CardOrientation

Vertical, Horizontal

#### Bluent.UI.Components.CardSize

Small, Medium, Large

#### Bluent.UI.Components.PopoverAppearance

Default, Brand, Inverted

#### Bluent.UI.Components.Placement

Top, Bottom, Left, Right, TopStart, TopEnd, RightStart, RightEnd, BottomStart, BottomEnd, LeftStart, LeftEnd

### Defaults and content slots

Defaults shown in the API tables are source declaration initializers. When no initializer is shown, the default is not inferred. RenderFragment parameters are Razor content slots; cascading parameters are supplied by the owning parent and are not consumer-settable.

# Curated consumer guidance

## Semantic and keyboard contract

| Use | Root semantics | Keyboard behavior |
|---|---|---|
| Static or composite content | `div[role=group]` | Root is not in the tab order; child controls keep their normal order and behavior |
| Whole-card action (`OnClick`) | `div[role=button][tabindex=0]` | Enter activates on keydown; Space activates on keyup without page scrolling |
| Selectable (`SelectedChanged`) | `div[role=checkbox][tabindex=0]` with `aria-checked` | Space toggles selected value |
| Link (`Href`) | Native `a[href]` | Native link navigation and browser keyboard behavior |

`Href` takes precedence over root-action semantics. If both `Href` and `OnClick` are supplied, the anchor retains native navigation and `OnClick` may observe activation; selection is not interactive for a link. Do not combine `SelectedChanged` with `Href`.

A whole-surface action disabled using the inherited HTML `disabled` attribute in `AdditionalAttributes` does not invoke its callback, exposes `aria-disabled=true`, leaves sequential focus (`tabindex=-1`) and receives the disabled class. A disabled link loses its destination, retains `role=link`, and leaves sequential focus. Card has no dedicated `Disabled` parameter.

**Composition boundary:** static/composite cards may contain independently operable Buttons and Links in their header/footer. Do not put interactive descendants inside an `OnClick`, selectable or `Href` card, because the whole surface owns that interaction model.

A static card with a Tooltip becomes keyboard reachable so its inherited focus-triggered tooltip can be discovered. A caller-provided root `tabindex` is preserved in this static/tooltip case.
## Styling, themes, RTL and responsive behavior

- Existing appearance, size and orientation classes are retained. No public token family is added.
- CSS consumes existing neutral background/foreground/stroke, brand and radius tokens; active surfaces have hover and pressed feedback.
- Focus-visible uses a 2px outline and 2px offset. Dark mode resolves an alternate existing brand focus role.
- Reduced-motion preference removes the Card transition.
- Browser forced-colors uses system `Canvas`, `CanvasText`, `Highlight` and `GrayText`. Emulation is not native Windows Contrast Themes acceptance.
- Layout uses logical inline/block margins and insets for RTL. DOM order and keyboard order are never reversed.
- Content uses `min-inline-size: 0`, `max-inline-size: 100%` and wrapping safeguards. The host owns responsive breakpoints and page-level overflow policy.
## Fluent 2 mapping and Bluent-specific decisions

The surface and its filled/outlined/subtle treatments follow Fluent 2 Card concepts. The v3 implementation adapts the existing Bluent composition slots, four appearances and three sizes instead of copying React-only props.

Semantics follow the actual interaction: static content is a group, one action is button-like, selection is checkbox-like, and a destination is a native link. This is a Blazor-native contract over existing `EventCallback` and `EventCallback<bool>` APIs. Fluent React-specific `focusMode`, managed focus and roving navigation are not added. The card does not invent loading, error or empty-state parameters; callers compose those states through `ChildContent`.

This record does not claim exact upstream API or pixel identity. See the Fluent 2 Card usage guidance.
## Migration and compatibility

Whitespace-only `Href` is treated as absent in v3 (`IsNullOrWhiteSpace`); v2 used `IsNullOrEmpty`, so a whitespace-only value no longer creates a link.

No direct public parameter or enum value is removed. Root output changes by interaction mode: static cards gain `role=group`; whole-card actions gain explicit button semantics and keyboard behavior; selectable cards gain checkbox semantics and selected state; `Href` renders a native anchor. Disabled links lose navigation and keyboard focus. Consumers relying on exact root-tag snapshots, injecting root `role`/navigation through `AdditionalAttributes`, or nesting interactive descendants inside whole-card actions need to review those assumptions.

For the complete CardContent slot parameter surface, inherited attributes, parent ownership, interaction boundary and dedicated demo, see the independent CardContent v3 reference. Existing 2.x consumer guidance remains authoritative for released packages.
