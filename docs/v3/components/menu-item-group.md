# MenuItemGroup

> Bluent v3 component work for Issue [#527](https://github.com/vrassouli/Bluent/issues/527). This v3 work is unreleased; the existing 2.x package contract remains authoritative for released consumers.

## Purpose

`MenuItemGroup` gives related commands a visible heading and a named structural group in a MenuList accessibility tree. It is a wrapper, not a second menu or a focus target.

Use it for distinct command categories. Use `MenuDivider` only for decorative visual separation. `MenuList` owns navigation and `MenuItem` owns individual command behavior.

## Public API

Package: `Bluent.UI` · Namespace: `Bluent.UI.Components`.

| Parameter | Type | Default / behavior |
| --- | --- | --- |
| `Title` | `string` | Required. Marked `[EditorRequired]`; displayed as the group heading and used as its accessible name. |
| `ChildContent` | `RenderFragment?` | Optional fragment containing the group's menu commands. |

Inherited members are provided by `BluentUiComponentBase`: `Id`, `Class`, `Style`, `AdditionalAttributes` and the Tooltip-family parameters. There are exactly two direct public parameters. No event, enum, keyboard callback, selection parameter or component-specific style API is introduced.

The component uses inherited `Id` as the group root identity. Its visible title receives the derived `{Id}-title` identifier.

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

## Related contracts

- [MenuList](menu-list.md) — menu container, accessible name and navigation.
- [MenuItem](menu-item.md) — command semantics, activation, disabled and submenu behavior.
- [Menu family integration contract](../design/MENU-FAMILY-INTEGRATION-CONTRACT.md).
- [Issue #527 design/API contract](../design/MENUITEMGROUP-DESIGN-AND-API-CONTRACT.md).
- [Issue #527 evidence](../quality/evidence/issue-527/README.md).
