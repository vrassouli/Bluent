# Breadcrumb Item — Bluent 3.0.0 consumer reference

> Contract baseline: v3.0.0 (1886403f11e4c547d9b394b0d269e743c15f3dd5).
> API tables are generated from the compiled public-contract snapshot.

## BreadcrumbItem

- Package: Bluent.UI
- Namespace: Bluent.UI.Components
- CLR type: Bluent.UI.Components.BreadcrumbItem
- Family: Breadcrumb
- Demo route: /components/breadcrumb-items
- Consumer role: nested-child
- Parent component: Breadcrumb
- Composition: BreadcrumbItem is rendered by Breadcrumb.

### Direct parameters

| Name | CLR type | Kind | EditorRequired | Default |
|---|---|---|---:|---|
| Href | String | parameter | No | Not explicitly initialized in source |
| Icon | System.Nullable`1<Bluent.UI.Icons.IconDefinition> | parameter | No | Not explicitly initialized in source |
| OnClick | Microsoft.AspNetCore.Components.EventCallback | event-callback | No | Not explicitly initialized in source |
| Target | String | parameter | No | Not explicitly initialized in source |
| Title | String | parameter | Yes | default! |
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

BreadcrumbItem is one child in a root Breadcrumb navigation trail. It owns the semantics and output of that item; it does not own the containing navigation landmark, ordered list, trail sizing, direction context, overflow/scrolling, or root focus-safe scrollport.
## Separator and icon semantics

A separator is hierarchy decoration, not a destination, item label, or focus target. Its sibling li.separator with aria-hidden="true" is excluded from the accessibility tree, and its icon is also hidden. The correct class is separator (not the legacy misspelling seperator).

The optional item icon is hidden from assistive technology because the visible Title provides the name. If an application needs an informative icon that is not redundant with the title, that is a separate API/design decision rather than inferred behavior in this component.
## Styling, size and direction

- Item height and typography inherit the root’s Small / Medium / Large variables: 24px / 32px / 40px.
- The current text is visually semibold but remains selectable, non-interactive text.
- Ancestor links (`> .item > a`) and callback buttons (`> .item > button`) share identical hover, active, icon-swap, focus-visible, forced-colors and reduced-motion styles.
- Icon sizing follows the inherited root variables and logical inline spacing.
- Document direction is inherited. The separator chevron is mirrored for RTL by the root stylesheet.
- Existing theme variables are reused. No new design token or JavaScript module is introduced.
- Reduced-motion behavior is part of the link/button stylesheet. Native Windows 11 + Edge + production InteractiveServer High Contrast passed 17/17 assertions on the combined root+child preview; native spoken NVDA/Narrator/VoiceOver remains untested.
