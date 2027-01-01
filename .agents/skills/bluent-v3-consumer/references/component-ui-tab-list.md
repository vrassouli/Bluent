# Tab List — Bluent 3.0.0 consumer reference

> Contract baseline: v3.0.0 (1886403f11e4c547d9b394b0d269e743c15f3dd5).
> API tables are generated from the compiled public-contract snapshot.

## TabList

- Package: Bluent.UI
- Namespace: Bluent.UI.Components
- CLR type: Bluent.UI.Components.TabList
- Family: TabList
- Demo route: /components/tablists
- Consumer role: standalone-component
- Composition: No parent component is declared by the audited consumer contract.

### Direct parameters

| Name | CLR type | Kind | EditorRequired | Default |
|---|---|---|---:|---|
| Appearance | Bluent.UI.Components.TabListAppearance | parameter | No | TabListAppearance.Transparent |
| EmptyContent | Microsoft.AspNetCore.Components.RenderFragment | render-fragment | No | Not explicitly initialized in source |
| OnTabAdded | Microsoft.AspNetCore.Components.EventCallback`1<Int32> | event-callback | No | Not explicitly initialized in source |
| SelectedIndex | Int32 | parameter | No | -1 |
| SelectedIndexChanged | Microsoft.AspNetCore.Components.EventCallback`1<Int32> | event-callback | No | Not explicitly initialized in source |
| Size | Bluent.UI.Components.TabListSize | parameter | No | TabListSize.Medium |
### Inherited Bluent and framework parameters

| Name | CLR type | Kind | EditorRequired | Default |
|---|---|---|---:|---|
| ChildContent | Microsoft.AspNetCore.Components.RenderFragment | render-fragment | No | Not explicitly initialized in source |
| Orientation | Bluent.UI.Components.Orientation | parameter | No | Orientation.Horizontal |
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
- SetParametersAsync(Microsoft.AspNetCore.Components.ParameterView):System.Threading.Tasks.Task | generic=0

### Referenced public types

Use only the exact enum members listed in the Enum members section and the enum catalog; do not infer missing members.

- Bluent.UI.Components.TabListAppearance
- Bluent.UI.Components.TabListSize


### Enum members

#### Bluent.UI.Components.TabListAppearance

Transparent, Subtle

#### Bluent.UI.Components.TabListSize

Small, Medium, Large

#### Bluent.UI.Components.Orientation

Horizontal, Vertical

#### Bluent.UI.Components.PopoverAppearance

Default, Brand, Inverted

#### Bluent.UI.Components.Placement

Top, Bottom, Left, Right, TopStart, TopEnd, RightStart, RightEnd, BottomStart, BottomEnd, LeftStart, LeftEnd

### Defaults and content slots

Defaults shown in the API tables are source declaration initializers. When no initializer is shown, the default is not inferred. RenderFragment parameters are Razor content slots; cascading parameters are supplied by the owning parent and are not consumer-settable.

# Curated consumer guidance

## Two distinct composition contracts

### Panel tabs

- Horizontal ArrowLeft/ArrowRight follow visual order and reverse in RTL. Vertical lists use ArrowUp/ArrowDown. Home/End reach the first/last enabled visible tab; navigation wraps and skips disabled/hidden overflow items.
- Tab/Shift+Tab leave the composite using normal browser focus order. When focus re-enters, the selected visible tab (or first enabled visible tab when selection is outside the visible range) is restored as the roving tab stop.
- Manual activation is intentional: it avoids eager mounting/loading of `DeferredLoading` panels while the user is only exploring tab focus.
- The scoped keyboard listener and panel-tab-stop observer attach to the TabList host and are disposed with its component. They do not add a competing document-level listener or own the popup lifecycle.

If a tab has no `ChildContent`, it remains selectable but has no `aria-controls` relationship or empty `tabpanel` wrapper. If there are multiple panels, each relationship is stable for the lifetime of the tab item.

### Href navigation

A Tab with `Href` is route navigation, not a panel tab. Its visible element remains a native anchor; an active route uses `aria-current="page"`. It does not receive tab/tabpanel roles, panel `aria-selected`, or panel roving focus. When `Text` is empty, `MenuLabel` supplies the anchor's `aria-label` (unless the consumer supplies an explicit `aria-label`) while remaining the visible overflow-menu title; it is not rendered as extra visible text in the primary strip. A route anchor with neither `Text` nor an accessible-name attribute/`MenuLabel` remains the consumer's responsibility. Do not mix route links into a panel tablist; use a distinct TabList for route navigation.

### Overflow ownership

The shared `Overflow` infrastructure still owns measurement, trigger, Popover surface, MenuList, dismissal and focus return. Its icon-only trigger uses a contextual `aria-label` (`More tabs` for TabList), `aria-haspopup="menu"` and Popover-managed `aria-expanded`; Tooltip is intentionally omitted on this same trigger because Tooltip registers a competing Popover. The TabList-only `.overflow-items` wrapper is an opt-in measurement container; other Overflow-based components retain their existing DOM shape. A visible tab that moves into the overflow menu is represented by `MenuItem` semantics, not a second `role="tab"`. Selecting an overflow item delegates close/focus behavior to the existing shared Popover implementation. No second popup or focus-restoration engine is introduced.
## Fluent 2 mapping and deliberate Bluent behavior

The design follows the Fluent 2 tab visual language (transparent/subtle appearances, selected indicator, orientation, sizes, hover/pressed/disabled/focus-visible states). Bluent retains its existing `Tab`, `Href`, `MenuLabel`, deferred-loading and Overflow composition APIs. The panel activation model is explicitly manual due to deferred content; route anchors and overflow MenuItems keep their native navigation/menu semantics rather than being forced into the panel pattern. This is a deliberate semantics boundary, not a claim of one-to-one React or Web Components API identity.

References: Fluent 2, WAI-ARIA APG Tabs pattern, Fluent UI React Tabs spec.
