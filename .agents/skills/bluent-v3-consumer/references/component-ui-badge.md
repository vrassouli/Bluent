# Badge — Bluent 3.0.0 consumer reference

> Contract baseline: v3.0.0 (1886403f11e4c547d9b394b0d269e743c15f3dd5).
> API tables are generated from the compiled public-contract snapshot.

## Badge

- Package: Bluent.UI
- Namespace: Bluent.UI.Components
- CLR type: Bluent.UI.Components.Badge
- Family: Badge
- Demo route: /components/badges
- Consumer role: standalone-component
- Composition: No parent component is declared by the audited consumer contract.

### Direct parameters

| Name | CLR type | Kind | EditorRequired | Default |
|---|---|---|---:|---|
| AnimateShadow | Boolean | parameter | No | Not explicitly initialized in source |
| Appearance | Bluent.UI.Components.BadgeAppearance | parameter | No | BadgeAppearance.Filled |
| Color | Bluent.UI.Components.BadgeColor | parameter | No | BadgeColor.Brand |
| DropShadow | Boolean | parameter | No | Not explicitly initialized in source |
| Icon | System.Nullable`1<Bluent.UI.Icons.IconDefinition> | parameter | No | Not explicitly initialized in source |
| Shape | Bluent.UI.Components.BadgeShape | parameter | No | BadgeShape.Circular |
| Size | Bluent.UI.Components.BadgeSize | parameter | No | BadgeSize.Medium |
| Text | String | parameter | No | Not explicitly initialized in source |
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

- Bluent.UI.Components.BadgeAppearance
- Bluent.UI.Components.BadgeColor
- Bluent.UI.Components.BadgeShape
- Bluent.UI.Components.BadgeSize


### Enum members

#### Bluent.UI.Components.BadgeAppearance

Filled, Ghost, Outlined, Tint

#### Bluent.UI.Components.BadgeColor

Brand, Danger, Important, Informative, Sever, Subtle, Success, Warning, Severe

#### Bluent.UI.Components.BadgeShape

Square, Rounded, Circular

#### Bluent.UI.Components.BadgeSize

Tiny, ExtraSmall, Small, Medium, Large, ExtraLarge

#### Bluent.UI.Components.PopoverAppearance

Default, Brand, Inverted

#### Bluent.UI.Components.Placement

Top, Bottom, Left, Right, TopStart, TopEnd, RightStart, RightEnd, BottomStart, BottomEnd, LeftStart, LeftEnd

### Defaults and content slots

Defaults shown in the API tables are source declaration initializers. When no initializer is shown, the default is not inferred. RenderFragment parameters are Razor content slots; cascading parameters are supplied by the owning parent and are not consumer-settable.

# Curated consumer guidance

## DOM, semantics and interaction

The component renders a root div.bui-badge, an optional Icon, and a .text wrapper. The icon is marked aria-hidden="true" because Badge text or the surrounding context supplies its meaning; the text wrapper uses dir="auto" so mixed Persian/English labels resolve their own writing direction.

- A Badge without a tooltip remains a non-focusable visual marker. It has no implicit role, tabindex, aria-live, keyboard activation or click behavior.
- When Tooltip or TooltipContent is supplied, the root receives tabindex="0" so the inherited tooltip service's focus trigger can be reached by keyboard. A consumer-supplied tabindex takes precedence, including a deliberate negative value.
- AdditionalAttributes continue to pass through to the root, including host-owned aria-label, aria-labelledby, role, data-* and other HTML attributes.
- An icon-only or dot-only Badge has no text-derived accessible name. The host must supply an accessible name or adjacent explanatory content when the information is meaningful.
- A Badge is not itself a button, link, form field or live announcement. When used inside a Button, the Button owns the action and its accessible name.
- Tiny and ExtraSmall are dot-like visual sizes; text is not expected to fit those fixed dimensions. A static string such as +9 is only display text; no count, overflow, showZero, or announcement behavior is implemented.

Tooltip keyboard focus is conditional rather than making every Badge a tab stop. The inherited tooltip container/host still has to be present in the consuming app.
## Appearance and style contract

| Axis | Supported values | Implementation |
|---|---|---|
| Appearance | Filled / Ghost / Outlined / Tint | Existing .filled, .ghost, .outlined, .tint selectors |
| Size | Tiny / ExtraSmall / Small / Medium / Large / ExtraLarge | Kebaberized size class |
| Shape | Square / Rounded / Circular | Square and Rounded override the base circular radius |
| Color | Brand / Danger / Important / Informative / Severe / Subtle / Success / Warning | Theme-backed background and foreground declarations; legacy Sever alias uses the same Severe treatment |
| Shadow | DropShadow / AnimateShadow | Static shadow persists; pulse requires both flags |

### Motion

AnimateShadow uses the existing badge-pulse-shadow animation. Under prefers-reduced-motion: reduce, that animation is disabled while the static shadow remains. No transform, flashing, or layout movement is introduced.

### Color and contrast boundary

No new global token, semantic color alias, package dependency, or JS interop was added. The CSS continues to consume the existing component/theme variables.
