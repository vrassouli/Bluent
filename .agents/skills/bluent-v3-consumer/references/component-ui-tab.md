# Tab — Bluent 3.0.0 consumer reference

> Contract baseline: v3.0.0 (1886403f11e4c547d9b394b0d269e743c15f3dd5).
> API tables are generated from the compiled public-contract snapshot.

## Tab

- Package: Bluent.UI
- Namespace: Bluent.UI.Components
- CLR type: Bluent.UI.Components.Tab
- Family: TabList
- Demo route: /components/tab-items
- Consumer role: nested-child
- Parent component: TabList
- Composition: Tab is a TabList entry.

### Direct parameters

| Name | CLR type | Kind | EditorRequired | Default |
|---|---|---|---:|---|
| Actions | Microsoft.AspNetCore.Components.RenderFragment | render-fragment | No | Not explicitly initialized in source |
| ChildContent | Microsoft.AspNetCore.Components.RenderFragment | render-fragment | No | Not explicitly initialized in source |
| Data | Object | parameter | No | Not explicitly initialized in source |
| DeferredLoading | Boolean | parameter | No | Not explicitly initialized in source |
| Href | String | parameter | No | Not explicitly initialized in source |
| Icon | System.Nullable`1<Bluent.UI.Icons.IconDefinition> | parameter | No | Not explicitly initialized in source |
| Match | Microsoft.AspNetCore.Components.Routing.NavLinkMatch | parameter | No | Not explicitly initialized in source |
| MenuLabel | String | parameter | No | default! |
| OnClick | Microsoft.AspNetCore.Components.EventCallback | event-callback | No | Not explicitly initialized in source |
| Orientation | Bluent.UI.Components.Orientation | parameter | No | Orientation.Horizontal |
| Text | String | parameter | No | default! |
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
| Overflow | Bluent.UI.Components.Overflow | cascading-parameter | No | default! |
| RenderContext | Bluent.UI.Components.OverflowComponent.OverflowRenderContext | cascading-parameter | No | Not explicitly initialized in source |
| Popover | Bluent.UI.Components.Popover | cascading-parameter | No | Not explicitly initialized in source |
### Declared public CLR methods

These are public CLR declarations, not automatically supported consumer operations. Call only methods documented as consumer-callable.

- DisposeAsync():System.Threading.Tasks.ValueTask | generic=0

### Referenced public types

Use only the exact enum members listed in the Enum members section and the enum catalog; do not infer missing members.

- Bluent.UI.Components.Orientation
- Bluent.UI.Components.Popover


### Enum members

#### Bluent.UI.Components.Orientation

Horizontal, Vertical

#### Bluent.UI.Components.PopoverAppearance

Default, Brand, Inverted

#### Bluent.UI.Components.Placement

Top, Bottom, Left, Right, TopStart, TopEnd, RightStart, RightEnd, BottomStart, BottomEnd, LeftStart, LeftEnd

### Defaults and content slots

Defaults shown in the API tables are source declaration initializers. When no initializer is shown, the default is not inferred. RenderFragment parameters are Razor content slots; cascading parameters are supplied by the owning parent and are not consumer-settable.

# Curated consumer guidance

## Purpose and ownership

Tab is the declarative child item rendered inside TabList. It describes one panel tab or one route-navigation link, optional panel content, and optional item-local actions. It is independently documented and designed, but it is **not a standalone widget** and must be nested in TabList.

| Owner | Responsibility |
|---|---|
| TabList | Collection registration, selected index, tablist semantics, panel relationships, keyboard/focus model, disabled-item skipping, overflow measurement and More menu. |
| Tab / TabListTabItem | Child item declaration, label/icon/data, native button vs anchor rendering, optional panel fragment, deferred panel creation, item-local callback and sibling Actions slot. |
| Consumer | Parent selected state, route destinations, panel content, accessible names, business actions and application persistence. |

Do not add a second keyboard manager, focus manager, selection model, panel ID generator or overflow implementation to Tab. Those belong to TabList and its rendered child.
## Rendered semantics

- Panel items use native buttons with `role=tab`; TabList supplies selected state, roving tabindex and panel ID relationships.
- A panel relationship is emitted only when ChildContent exists; an empty item does not produce a dangling `aria-controls` or empty tabpanel.
- When Href is supplied, preserve the native anchor and `aria-current`; the navigation list is not a panel tablist.
- Actions remain an adjacent sibling control region, not an interactive descendant of the button/anchor.
- `disabled` is an unmatched native HTML attribute. TabList excludes disabled items from composite keyboard navigation and activation.
- Safe consumer attributes such as `aria-label` and `data-*` are forwarded through the inherited attribute dictionary. Structural state and parent-owned roles are not independently controlled by Tab.
## Interaction and lifecycle ownership

| Capability | Contract |
|---|---|
| Selection | TabList owns SelectedIndex / SelectedIndexChanged and activation. |
| Keyboard | TabList owns Arrow, Home, End and activation behavior. Tab adds no independent key listener. |
| Focus | TabList owns roving tabindex and focus movement; normal Tab / Shift+Tab is not trapped by Tab. |
| Overflow | Shared Overflow and TabList own measurement and the More menu; Tab is registered as an item. |
| Deferred content | DeferredLoading delays panel fragment creation until selection; parent activation policy remains authoritative. |
| Navigation | Href uses native anchor navigation and NavLinkMatch. |
| Actions | The caller owns action names and behavior; action controls are sibling elements. |
| Registration | Tab registers with the cascading TabList and is removed with its lifecycle. Do not cache a separate parent reference or global handler. |
## Visual and accessibility contract

- Appearance and size belong to TabList: `TabListAppearance.Transparent` / `Subtle`, and `TabListSize.Small` / `Medium` / `Large`. Tab has no independent appearance or density parameter.
- Brand is inherited from the active theme, not a Tab or TabList appearance. The selected indicator uses `--colorCompoundBrandStroke` and the selected/hover icon uses `--colorNeutralForeground2BrandSelected`; switching Default, Excel, PowerApps, Teams or another host palette updates these semantic tokens without changing Tab's API.
- Selected, hover, pressed, focus-visible and disabled states are styled by the shared TabList family.
- The focus treatment must remain distinguishable from selection; focus alone does not activate a panel.
- Logical layout follows the host direction; TabList owns RTL-aware keyboard movement.
- Dark theme, narrow overflow, RTL and forced-colors intent use shared family styles. Browser-emulated forced-colors does not certify native OS contrast support.
- Reduced-motion disables the TabList underline/hover movement animation while retaining the selected indicator and focus outline. State and selection never depend on animation.
- For icon-only items use MenuLabel or aria-label. For action controls, provide their own accessible names.
