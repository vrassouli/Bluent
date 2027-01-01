# Menu Item Group — Bluent 3.0.0 consumer reference

> Contract baseline: v3.0.0 (1886403f11e4c547d9b394b0d269e743c15f3dd5).
> API tables are generated from the compiled public-contract snapshot.

## MenuItemGroup

- Package: Bluent.UI
- Namespace: Bluent.UI.Components
- CLR type: Bluent.UI.Components.MenuItemGroup
- Family: MenuList
- Demo route: /components/menu-item-groups
- Consumer role: nested-child
- Parent component: MenuList
- Composition: MenuItemGroup groups MenuList items.

### Direct parameters

| Name | CLR type | Kind | EditorRequired | Default |
|---|---|---|---:|---|
| ChildContent | Microsoft.AspNetCore.Components.RenderFragment | render-fragment | No | Not explicitly initialized in source |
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

## Purpose

`MenuItemGroup` gives related commands a visible heading and a named structural group in a MenuList accessibility tree. It is a wrapper, not a second menu or a focus target.

Use it for distinct command categories. Use `MenuDivider` only for decorative visual separation. `MenuList` owns navigation and `MenuItem` owns individual command behavior.
## Semantics and attribute behavior

The root renders `<div role="group">` and `aria-labelledby` references the visible title. The wrapper is not focusable and does not expose a menuitem role.

The component preserves inherited root `id`, `class` and `style` handling. Other safe unmatched attributes such as `data-*`, `dir`, `lang` and supplementary ARIA descriptions are forwarded. Component-owned or conflicting attributes are filtered: `role`, `aria-label`, `aria-labelledby`, `aria-hidden`, `tabindex`, `contenteditable`, `accesskey` and `on*` event attributes. This prevents a consumer attribute from replacing group semantics, breaking the title relationship, or creating an accidental focus/interaction surface.
## Keyboard and ownership

- `MenuList` remains the only owner of the menu's sibling navigation and typeahead sequence.
- `MenuItem` descendants inside this group remain in their parent MenuList sequence in rendered DOM order.
- Nested submenu descendants are excluded from the parent sequence by the existing nearest-`role=menu` boundary.
- ArrowUp/ArrowDown, Home/End, typeahead, activation, dismissal and focus restoration are not implemented by the group.
- The group heading is not a tab stop or arrow-key destination. Tab/Shift+Tab retain existing MenuList/Popover behavior.
## Layout, themes and direction

The component reuses existing `.item-group > .title` styles in `_menu-list.scss` (secondary foreground, semibold heading and current spacing). It adds no private colors, dimensions, theme tokens, transitions, images, scripts or localization resources.

The heading inherits text direction and language from its host/menu context. RTL changes logical layout only; DOM and keyboard order remain unchanged. Responsive sizing and wrapping remain governed by the parent menu surface. The static heading introduces no motion and therefore no reduced-motion override. Existing descendant MenuItem focus styling remains the focus indicator; the group adds none of its own.
## Example

```razor
<Menu aria-label="File commands">
    <Trigger>
        <Button Text="File actions" />
    </Trigger>
    <Items>
        <MenuItemGroup Title="Document">
            <MenuItem Title="New document" OnClick="CreateDocument" />
            <MenuItem Title="Open" OnClick="OpenDocument" />
        </MenuItemGroup>
        <MenuItemGroup Title="Organize">
            <MenuItem Title="Share link" OnClick="ShareLink" />
            <MenuItem Title="Copy link" OnClick="CopyLink" />
        </MenuItemGroup>
        <MenuDivider />
        <MenuItem Title="Help center" OnClick="OpenHelp" />
    </Items>
</Menu>
```

Persian consumers can set `dir="rtl"` and `lang="fa"` on the host/list. The visible title supplies the group's label; no separate internal localization resource is needed.
