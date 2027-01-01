# Avatar — Bluent 3.0.0 consumer reference

> Contract baseline: v3.0.0 (1886403f11e4c547d9b394b0d269e743c15f3dd5).
> API tables are generated from the compiled public-contract snapshot.

## Avatar

- Package: Bluent.UI
- Namespace: Bluent.UI.Components
- CLR type: Bluent.UI.Components.Avatar
- Family: Avatar
- Demo route: /components/avatars
- Consumer role: standalone-component
- Composition: No parent component is declared by the audited consumer contract.

### Direct parameters

| Name | CLR type | Kind | EditorRequired | Default |
|---|---|---|---:|---|
| AutoColor | Boolean | parameter | No | Not explicitly initialized in source |
| Color | System.Nullable`1<Bluent.UI.Components.ColorPalette> | parameter | No | Not explicitly initialized in source |
| Icon | System.Nullable`1<Bluent.UI.Icons.IconDefinition> | parameter | No | Not explicitly initialized in source |
| ImageSource | String | parameter | No | Not explicitly initialized in source |
| Initials | String | parameter | No | Not explicitly initialized in source |
| InitialsSeparator | String | parameter | No | Not explicitly initialized in source |
| InitialsSeperator | String | parameter | No | Not explicitly initialized in source |
| Name | String | parameter | No | Not explicitly initialized in source |
| OnClick | Microsoft.AspNetCore.Components.EventCallback | event-callback | No | Not explicitly initialized in source |
| Shape | Bluent.UI.Components.AvatarShape | parameter | No | AvatarShape.Circle |
| Size | Bluent.UI.Components.AvatarSize | parameter | No | AvatarSize.Size32 |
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

| Name | CLR type | Kind | EditorRequired | Default |
|---|---|---|---:|---|
| Popover | Bluent.UI.Components.Popover | cascading-parameter | No | Not explicitly initialized in source |
### Declared public CLR methods

These are public CLR declarations, not automatically supported consumer operations. Call only methods documented as consumer-callable.

- GetClasses():System.Collections.Generic.IEnumerable`1<String> | generic=0

### Referenced public types

Use only the exact enum members listed in the Enum members section and the enum catalog; do not infer missing members.

- Bluent.UI.Components.AvatarShape
- Bluent.UI.Components.AvatarSize
- Bluent.UI.Components.Popover


### Enum members

#### Bluent.UI.Components.ColorPalette

Brand, Nuetral, Red, Green, DarkOrange, Yellow, Berry, LightGreen, Marigold, DarkRed, Cranberry, Pumpkin, Peach, Gold, Brass, Brown, Forest, Seafoam, DarkGreen, LightTeal, Teal, Steel, Blue, RoyalBlue, Cornflower, Navy, Lavender, Purple, Grape, Lilac, Pink, Magenta, Plum, Beige, Mink, Platinum, Anchor

#### Bluent.UI.Components.AvatarShape

Circle, Square

#### Bluent.UI.Components.AvatarSize

Size16, Size20, Size24, Size28, Size32, Size36, Size40, Size48, Size56, Size64, Size72, Size96, Size120, Size128

#### Bluent.UI.Components.PopoverAppearance

Default, Brand, Inverted

#### Bluent.UI.Components.Placement

Top, Bottom, Left, Right, TopStart, TopEnd, RightStart, RightEnd, BottomStart, BottomEnd, LeftStart, LeftEnd

### Defaults and content slots

Defaults shown in the API tables are source declaration initializers. When no initializer is shown, the default is not inferred. RenderFragment parameters are Razor content slots; cascading parameters are supplied by the owning parent and are not consumer-settable.

# Curated consumer guidance

## Basic usage

@using Bluent.UI.Components
    @using Bluent.UI.Icons

    <Avatar Name="Vahid Rassouli" />
    <Avatar Initials="VR" />
    <Avatar Name="Ada Lovelace" ImageSource="/images/ada.jpg" />
    <Avatar Icon="@FluentIcons.People" aria-label="People directory" />
## Content priority and image failure

Exactly one identity representation is rendered at a time:

1. A configured image while it loads successfully.
2. Explicit Initials, otherwise initials derived from the first character of each non-empty name token.
3. The typed Icon.
4. A neutral empty-person marker.

If the image fails, the component records that failure in Blazor state and renders the next available fallback. When ImageSource changes, the failure state resets and the new image is attempted. The root dimensions and identity semantics remain stable. The image has alt="" and aria-hidden="true"; it is not announced separately from the root.

Explicit initials still win over name-derived initials. The previous deterministic AutoColor calculation is preserved. An explicit Color wins over AutoColor.
## Accessibility and interaction

### Accessible name

The root accessible-name precedence is:

1. Caller-supplied aria-labelledby (retained as the naming relationship).
2. Caller-supplied aria-label.
3. Name.
4. Displayed Initials.

When none is available, a static Avatar is decorative and its root is hidden from the accessibility tree. Its inner image/icon/empty marker is decorative too.

An interactive Avatar must have an accessible name. If OnClick or a cascading Popover makes it interactive and no name can be resolved, the component throws an InvalidOperationException rather than rendering an unnamed control. Icon-only actions should supply aria-label or aria-labelledby.

### Static versus interactive root

- Static Avatar renders a div; it is not a control and is not in the tab order by default.
- A named static Avatar with the inherited Tooltip configured receives tabindex="0" so the focus-triggered tooltip can be reached by keyboard. A caller-supplied tabindex takes precedence.
- OnClick or a cascading Popover renders a native button type="button". Native Enter and Space activation are used; no synthetic role="button" or manual key handler is added.
- The native button gets a visible :focus-visible ring. The caller may still provide native button attributes such as disabled, and the callback is suppressed when disabled.
- Caller-provided role, type, aria-label and aria-hidden do not override component-owned root semantics. Caller aria-labelledby, id, class, style, data-* and other non-conflicting attributes remain available.

The Popover lifecycle continues to use the shared Popover trigger contract; Avatar does not implement an independent overlay or focus trap.
## Shape, size and visual behavior

| Axis | Supported values | Behavior |
|---|---|---|
| Shape | Circle / Square | Circle is the person presentation; Square is the group/team presentation |
| Size | 16 / 20 / 24 / 28 / 32 / 36 / 40 / 48 / 56 / 64 / 72 / 96 / 120 / 128 | All legacy size enums are retained; default is 32 |
| Color | Existing ColorPalette values | Existing theme classes are retained; explicit Color wins |
| AutoColor | true / false | Deterministic from initials; no new global color tokens |
| Content | Image / Initials / Icon / Empty | Mutually exclusive visible representation with deterministic fallback |
