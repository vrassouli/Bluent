# Menu Divider — Bluent 3.0.0 consumer reference

> Contract baseline: v3.0.0 (1886403f11e4c547d9b394b0d269e743c15f3dd5).
> API tables are generated from the compiled public-contract snapshot.

## MenuDivider

- Package: Bluent.UI
- Namespace: Bluent.UI.Components
- CLR type: Bluent.UI.Components.MenuDivider
- Family: MenuList
- Demo route: /components/menu-dividers
- Consumer role: nested-child
- Parent component: MenuList
- Composition: MenuDivider separates MenuList items.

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

## Semantics and keyboard

- The divider is hidden from the accessibility tree because it contributes visual separation only.
- It does not emit `role="separator"`, `role="menuitem"`, or a `tabindex`.
- `MenuList` remains the sole owner of menu navigation. Its direct `role="menuitem"` sequence skips the divider; no event listener or keyboard handler is added here.
- A visual border does not express a logical group relationship. Use `MenuItemGroup` and its heading when commands need a named group.
- `ToolbarDivider` retains its separate primary-toolbar separator semantics; its Overflow representation may compose `MenuDivider`.
## Styling and layout

The divider follows the available inline size of its `MenuList` and uses logical properties:

- `inline-size: 100%`
- `margin-block: 4px`
- `border-block-end: var(--strokeWidthThin) solid var(--colorNeutralStroke2)`
- In `forced-colors: active`, the border uses the system `CanvasText` color.

There is no animated state or transition, so no reduced-motion-specific branch is necessary. Logical inline/block properties keep the layout flow-safe for RTL content; the parent `MenuList` owns the surface padding and command order.
## Composition

```razor
<MenuList aria-label="File commands">
    <MenuItem Title="Open" />
    <MenuDivider data-testid="file-command-divider" />
    <MenuItem Title="Help" />
</MenuList>
```

For a meaningful named section, use the separate grouping component:

```razor
<MenuList aria-label="File commands">
    <MenuItemGroup Title="Document">
        <MenuItem Title="Open" />
        <MenuItem Title="Save" />
    </MenuItemGroup>
    <MenuDivider />
    <MenuItem Title="Help" />
</MenuList>
```

The `/components/menus` showcase retains the existing Menu/Overflow composition and adds a Persian RTL MenuList using `MenuDivider`, inherited `Class`/`Style`, `title`, and `data-testid` attributes.
