# Toolbar Divider — Bluent 3.0.0 consumer reference

> Contract baseline: v3.0.0 (1886403f11e4c547d9b394b0d269e743c15f3dd5).
> API tables are generated from the compiled public-contract snapshot.

## ToolbarDivider

- Package: Bluent.UI
- Namespace: Bluent.UI.Components
- CLR type: Bluent.UI.Components.ToolbarDivider
- Family: Toolbar
- Demo route: /components/toolbar-dividers
- Consumer role: nested-child
- Parent component: Toolbar
- Composition: ToolbarDivider separates Toolbar action groups.

### Direct parameters

None recorded in the compiled contract.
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

### Enum members

#### Bluent.UI.Components.PopoverAppearance

Default, Brand, Inverted

#### Bluent.UI.Components.Placement

Top, Bottom, Left, Right, TopStart, TopEnd, RightStart, RightEnd, BottomStart, BottomEnd, LeftStart, LeftEnd

### Defaults and content slots

Defaults shown in the API tables are source declaration initializers. When no initializer is shown, the default is not inferred. RenderFragment parameters are Razor content slots; cascading parameters are supplied by the owning parent and are not consumer-settable.

# Curated consumer guidance

## Purpose and ownership

`ToolbarDivider` separates adjacent commands in a `Toolbar`. In the primary toolbar row it is a semantic separator whose orientation is perpendicular to the Toolbar's item flow. When the shared `Overflow` composition renders the item in the overflow menu, `ToolbarDivider` delegates to `MenuDivider`, which is decorative and hidden from the menu accessibility tree.

The divider is not a command, focus stop, named group, menu item, or keyboard-navigation owner. `Toolbar` owns toolbar orientation and roving focus; `Overflow` owns measurement and relocation; `Popover` owns popup positioning, dismissal and focus restoration; `MenuList` owns menu navigation. Use `MenuItemGroup` when a meaningful named menu group is required.
## Styling, themes, RTL and motion

The existing stylesheet uses Fluent semantic tokens: `colorNeutralForeground2`, `colorNeutralStroke2` and `strokeWidthThin`. It uses logical inline/block sizing and borders, so separator geometry follows the Toolbar's layout and supports RTL without left/right-specific rules. Light and Dark colors resolve through the active theme tokens.

In `forced-colors: active`, the separator's pseudo-element borders use the system `CanvasText` color. The divider has no animated state or transition; there is no divider-owned reduced-motion branch. Responsive reflow remains owned by `Overflow`; the divider is rendered in the active primary or overflow context without measuring itself.
## Composition

```razor
<Toolbar aria-label="Document actions">
    <ToolbarButton Text="Open" OnClick="@OpenDocument" />
    <ToolbarDivider />
    <ToolbarButton Text="Save" OnClick="@SaveDocument" />
</Toolbar>
```

For a vertical Toolbar, set the existing parent `Orientation="Orientation.Vertical"`; do not pass orientation to `ToolbarDivider`.
