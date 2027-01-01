# Breadcrumb — Bluent 3.0.0 consumer reference

> Contract baseline: v3.0.0 (1886403f11e4c547d9b394b0d269e743c15f3dd5).
> API tables are generated from the compiled public-contract snapshot.

## Breadcrumb

- Package: Bluent.UI
- Namespace: Bluent.UI.Components
- CLR type: Bluent.UI.Components.Breadcrumb
- Family: Breadcrumb
- Demo route: /components/breadcrumbs
- Consumer role: standalone-component
- Composition: No parent component is declared by the audited consumer contract.

### Direct parameters

| Name | CLR type | Kind | EditorRequired | Default |
|---|---|---|---:|---|
| ChildContent | Microsoft.AspNetCore.Components.RenderFragment | render-fragment | No | Not explicitly initialized in source |
| Size | Bluent.UI.Components.BreadcrumbSize | parameter | No | BreadcrumbSize.Medium |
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

- Bluent.UI.Components.BreadcrumbSize


### Enum members

#### Bluent.UI.Components.BreadcrumbSize

Small, Medium, Large

#### Bluent.UI.Components.PopoverAppearance

Default, Brand, Inverted

#### Bluent.UI.Components.Placement

Top, Bottom, Left, Right, TopStart, TopEnd, RightStart, RightEnd, BottomStart, BottomEnd, LeftStart, LeftEnd

### Defaults and content slots

Defaults shown in the API tables are source declaration initializers. When no initializer is shown, the default is not inferred. RenderFragment parameters are Razor content slots; cascading parameters are supplied by the owning parent and are not consumer-settable.

# Curated consumer guidance

## Installation and namespace

Package: `Bluent.UI`
Namespace: `Bluent.UI.Components`

```razor
@using Bluent.UI.Components
```
## Usage

```razor
<Breadcrumb aria-label="Breadcrumb">
    <BreadcrumbItem Title="Home" Href="/" />
    <BreadcrumbItem Title="Projects" Href="/projects" />
    <BreadcrumbItem Title="Orders" Href="/projects/orders" />
    <BreadcrumbItem Title="Order 42" />
</Breadcrumb>
```

The navigation label is supplied by the consumer through the inherited `AdditionalAttributes` capture. Localize the label to the page language. The component intentionally does not hard-code an English landmark name.

A BreadcrumbItem without an Href renders non-interactive current-page text inside its owning li[aria-current="page"]. Ancestor destinations remain native links; separator list items and redundant icons are hidden from the accessibility tree.
## Sizing and layout

| Size | Item height | Text token | Icon size |
|---|---:|---|---:|
| Small | 24px | `fontSizeBase200` | 16px |
| Medium | 32px | `fontSizeBase300` | 20px |
| Large | 40px | `fontSizeBase400` | 22px |

The trail remains on one line. The ordered list is horizontally scrollable when its children exceed the available inline size; it does not wrap into multiple rows. Native links remain the keyboard targets. The scrollport reserves a 5px inset on all four sides (with a compensating negative block margin), keeping the complete 2px outline plus 2px offset visible at either horizontal edge and at the top/bottom. The browser probe verifies the focused-link ring geometry at both horizontal scroll limits; no custom keyboard-scroll JavaScript is added.

The horizontal-scroll behavior is a deliberately small family-level fallback. Fluent 2 also describes a collapsed overflow-menu treatment for constrained trails. The current Bluent public API has no overflow-menu, disclosure, or item-collection contract, so no functional ellipsis/menu is implied by this implementation.
## Semantics and interaction

- Breadcrumb renders a `nav` landmark containing an `ol`.
- Give the navigation landmark an accessible name with `aria-label` or `aria-labelledby` supplied by the consumer.
- Ancestor destinations should be native links. Do not replace native navigation with click-only text.
- The breadcrumb pattern has no special arrow-key interaction. Use normal Tab/Shift+Tab traversal and Enter activation for links.
- Separators are sibling list items with aria-hidden="true"; they are not destinations or focus targets.
- An item without Href renders as non-interactive text, and its owning list item exposes aria-current="page". Ancestor items remain native anchors.
## Keyboard focus, contrast, and motion

Keyboard focus on an ancestor link is shown with a 2px solid outline and a 2px offset. The outline uses the shared `--colorStrokeFocus2` token, with the system `Highlight` color as a fallback. The `:focus-visible` treatment is owned by the Breadcrumb root stylesheet so mouse activation does not create an unnecessary persistent focus ring.

In browser forced-colors mode, the focus ring falls back to the system `Highlight` color and retains native forced-color adjustment. Under `prefers-reduced-motion: reduce`, Breadcrumb link transitions are disabled.
## Direction, theme, and motion

Direction follows the host `dir` context. The existing separator icon is mirrored in RTL through the host direction selector; labels and icon spacing use the component's logical inline spacing. The size and color styles use existing Fluent-derived tokens; this task adds no global design token, density, or theme parameter. No JavaScript interaction or custom keyboard listener is owned by the Breadcrumb root.
## Fluent 2 mapping

The family follows the Fluent 2 hierarchy model: a concise trail, a named navigation landmark, ordered structure, native link actions, and a distinct current page. The current API is intentionally smaller than the full Fluent 2 feature guidance. In particular, functional overflow menus, disabled-focusable items, and automatic long-label tooltip/truncation behavior are not claimed.

References:
- Fluent 2 Breadcrumb usage
- WAI-ARIA APG Breadcrumb Pattern
