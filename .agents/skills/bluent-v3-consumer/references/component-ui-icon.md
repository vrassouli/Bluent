# Icon — Bluent 3.0.0 consumer reference

> Contract baseline: v3.0.0 (1886403f11e4c547d9b394b0d269e743c15f3dd5).
> API tables are generated from the compiled public-contract snapshot.

## Icon

- Package: Bluent.UI
- Namespace: Bluent.UI.Components
- CLR type: Bluent.UI.Components.Icon
- Family: Icon
- Demo route: /components/icons
- Consumer role: standalone-component
- Composition: No parent component is declared by the audited consumer contract.

### Direct parameters

| Name | CLR type | Kind | EditorRequired | Default |
|---|---|---|---:|---|
| Value | System.Nullable`1<Bluent.UI.Icons.IconDefinition> | parameter | Yes | Required |
| Variant | Bluent.UI.Icons.IconVariant | parameter | No | IconVariant.Regular |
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

- Bluent.UI.Icons.IconVariant


### Enum members

#### Bluent.UI.Icons.IconVariant

Regular, Filled

#### Bluent.UI.Components.PopoverAppearance

Default, Brand, Inverted

#### Bluent.UI.Components.Placement

Top, Bottom, Left, Right, TopStart, TopEnd, RightStart, RightEnd, BottomStart, BottomEnd, LeftStart, LeftEnd

### Defaults and content slots

Defaults shown in the API tables are source declaration initializers. When no initializer is shown, the default is not inferred. RenderFragment parameters are Razor content slots; cascading parameters are supplied by the owning parent and are not consumer-settable.

# Curated consumer guidance

## Basic usage

```razor
<Icon Value="@FluentIcons.Save" />
<Button Text="Save" Icon="@FluentIcons.Save" />
```
## Accessibility

The `Icon` component does not automatically decide whether an icon is decorative or meaningful and does not synthesize `alt`, `aria-label`, or `aria-hidden` semantics. Supply appropriate unmatched attributes/context according to usage. In particular, icon-only interactive controls need an accessible name on the control, not merely a visual icon.

Image-backed icons render an `<img>`; consumers should not assume an automatic alt value is supplied.
## DOM roots, attribute precedence and trust boundary

- CSS class source renders `<i class="bui-icon ...">`.
- Trusted SVG source renders `<span class="bui-icon ...">` and inserts the supplied markup using Blazor `MarkupString`.
- Image source renders `<img class="bui-icon ..." src="...">`.
- `AdditionalAttributes`, generated/supplied `Id`, computed `Class`, and `Style` are forwarded to the selected root by `AddCommonAttributes`.
- `FromSvg` is not a sanitizer. Only developer-owned, app-owned trusted SVG may be passed. A valid SVG `viewBox` is required for predictable scaling; authored SVG dimensions/fills/strokes remain source-owned.
- Decorative/informative intent is not inferred. Use `aria-hidden="true"` for decorative CSS/SVG glyphs; use `alt=""` plus `aria-hidden="true"` for decorative images; informative roots need a meaningful `role`/`aria-label` or `alt` at the usage site. A parent interactive control owns its own contextual action name.
- Icon roots are not interactive controls and do not create their own keyboard tab stop. A parent control supplies interaction and keyboard behavior.
## Upstream mapping boundary

The pinned `@fluentui/web-components@3.1.3` catalog does not expose a generic Fluent Web Component named Icon. The upstream assets compared here are from the pinned `@fluentui/svg-icons@1.1.344` package, alongside the repository's bundled CSS font. The SVG package contains Color assets, but its package README deprecates Color assets; this does not justify a public `IconVariant.Color`. This implementation therefore compares icon assets and rendering behavior, not a fictional one-to-one Fluent Icon element.

The page-47 comparison board contains seven Regular/Filled pairs of pinned SVG/font-outline specimens. Those path specimens are fitted to geometry bounds for silhouette inspection, not native font metrics or browser pixel-parity acceptance. The browser font sweep independently found three intrinsic 0.952em glyph advances (19.04px at 20px): `hand_wave_filled`, `person_passkey_filled`, `person_passkey_regular`. These are source font metrics, not CSS normalization defects.
## Design locations and review state

| Page 47 board | Node ID | Geometry audit |
|---|---|---:|
| Icon visual master | `63d7b719-8065-801f-8008-e345641fc17f` | 250 descendants; 0 out of bounds |
| Contextual states & catalog inventory | `63d7b719-8065-801f-8008-e38a3d009b0d` | 98 descendants; 0 out of bounds |
| Pinned Fluent asset comparison | `63d7b719-8065-801f-8008-e38bdc4a0b01` | 153 descendants; 0 out of bounds |

Two boards had direct-child coordinates corrected relative to their parent boards; nested descendants were left untouched. All three boards were exported after correction.

### Maintainer design decision — 2026-11-04

The maintainer accepted the visual design direction and the three page-47 Icon boards for the current implementation scope. This approves the component design direction, anatomy, contextual-state presentation and selected asset comparison as shown; it does **not** claim exhaustive 5,694-glyph pixel parity or native OS/assistive-technology acceptance.
