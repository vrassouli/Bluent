# Toolbar Button Item — Bluent 3.0.0 consumer reference

> Contract baseline: v3.0.0 (1886403f11e4c547d9b394b0d269e743c15f3dd5).
> API tables are generated from the compiled public-contract snapshot.

## ToolbarButtonItem

- Package: Bluent.UI
- Namespace: Bluent.UI.Components.ToolbarComponent
- CLR type: Bluent.UI.Components.ToolbarComponent.ToolbarButtonItem
- Family: Toolbar
- Demo route: /components/toolbar-button-items
- Consumer role: nested-child
- Parent component: Toolbar
- Composition: ToolbarButtonItem is a Toolbar action item.

### Direct parameters

| Name | CLR type | Kind | EditorRequired | Default |
|---|---|---|---:|---|
| Appearance | Bluent.UI.Components.ToolbarButtonAppearance | parameter | No | ToolbarButtonAppearance.Default |
| Dropdown | Microsoft.AspNetCore.Components.RenderFragment | render-fragment | No | Not explicitly initialized in source |
| Icon | System.Nullable`1<Bluent.UI.Icons.IconDefinition> | parameter | No | Not explicitly initialized in source |
| MenuLabel | String | parameter | No | Not explicitly initialized in source |
| OnClick | Microsoft.AspNetCore.Components.EventCallback | event-callback | No | Not explicitly initialized in source |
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

None recorded in the compiled contract.
### Declared public CLR methods

These are public CLR declarations, not automatically supported consumer operations. Call only methods documented as consumer-callable.

- GetClasses():System.Collections.Generic.IEnumerable`1<String> | generic=0

### Referenced public types

Use only the exact enum members listed in the Enum members section and the enum catalog; do not infer missing members.

- Bluent.UI.Components.ToolbarButtonAppearance


### Enum members

#### Bluent.UI.Components.ToolbarButtonAppearance

Default, Primary, Subtle

#### Bluent.UI.Components.PopoverAppearance

Default, Brand, Inverted

#### Bluent.UI.Components.Placement

Top, Bottom, Left, Right, TopStart, TopEnd, RightStart, RightEnd, BottomStart, BottomEnd, LeftStart, LeftEnd

### Defaults and content slots

Defaults shown in the API tables are source declaration initializers. When no initializer is shown, the default is not inferred. RenderFragment parameters are Razor content slots; cascading parameters are supplied by the owning parent and are not consumer-settable.

# Curated consumer guidance

## Purpose and ownership

`ToolbarButtonItem` renders a standalone command button. Depending on its parameters, it renders one native button, one Popover-trigger button, or a split pair consisting of a command button and a separate Popover trigger.

It does **not** derive from `OverflowItemComponentBase`. It is not measured or relocated by responsive `Overflow`, and it does not receive `Toolbar`'s roving Tab stop, arrow-key navigation, orientation or RTL keyboard behavior. Use the v3 `ToolbarButton` when composing commands inside `Toolbar`.

The component delegates popup placement, dismissal and focus restoration to `Popover`. `Dropdown` is a generic `RenderFragment`; it does not automatically receive `role="menu"`, menu-item semantics or arrow-key navigation. Use `MenuList` explicitly when the supplied surface is intended to be an application menu.
## Accessibility and keyboard boundaries

- Prefer visible `Text` for the button's accessible name.
- For icon-only simple and dropdown-only commands, `MenuLabel` is preserved as a public compatibility parameter, but the current `ToolbarButtonItem` markup does not consume it. Do not infer modern `ToolbarButton` naming semantics for this legacy type.
- Native buttons provide their normal Tab, Enter and Space activation behavior. The shared `bui-toolbar-button` style supplies a visible `:focus-visible` ring (with a Dark-theme variant and system Highlight in browser-emulated forced-colors); reduced-motion preference disables the transition. This component does not implement a toolbar composite-widget keyboard model.
- `Popover` owns popup lifecycle, dismissal and focus restoration. Generic dropdown fragments do not imply menu roles, focus trapping or menu navigation.
- In split mode, the provided `id` belongs to the dropdown trigger. Do not expect the same ID on the primary action button. Boolean `disabled` values are mirrored; a present non-null string value follows native HTML Boolean-attribute semantics (even the string `"false"` means disabled).
- The component has no independent responsive, compact-width, forced-colors or reduced-motion policy beyond its existing native controls and shared styling.
