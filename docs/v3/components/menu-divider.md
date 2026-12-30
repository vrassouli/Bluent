# MenuDivider v3

> **Integrated into `bluent-v3` via PR #694 · unreleased.** Issue #526 is closed. Released consumers must continue using the existing 2.x component reference until v3 is released.

`MenuDivider` is a visual-only separator for adjacent commands inside a `MenuList`. It is not a command, a keyboard stop, or a semantic group. Use `MenuItemGroup` when a meaningful named group is required.

## Package and source

- Package: `Bluent.UI`
- Namespace: `Bluent.UI.Components`
- Source: `src/Bluent.UI/Components/MenuListComponent/MenuDivider.cs`
- Styles: `src/Bluent.UI/Styles/Components/_menu-list.scss`
- Demo: `/components/menus#menudivider-rtl-showcase`
- Focused tests: `tests/RegexSampleGeneratorTest/MenuDividerRenderSemanticsTests.cs`

## Public API

`MenuDivider` declares **no component-specific public parameters**. The current component shape is intentionally preserved; there is no `Orientation`, `Size`, `Inset`, `Variant`, click callback, accessible-name, selection, or keyboard API.

It inherits the standard Bluent component surface:

| Member | Contract |
| --- | --- |
| `Id` | Component identity; uses a consumer-supplied `id` attribute when present, otherwise generates an ID. |
| `Class` | Optional consumer CSS class, merged after `menu-divider`. |
| `Style` | Optional consumer inline style. |
| `AdditionalAttributes` | Safe unmatched attributes such as `data-*`, `title`, `dir`, and other non-structural metadata. |
| `Tooltip`, `TooltipContent`, `TooltipPlacement`, `TooltipAppearance`, `DisplayTooltipArrow` | Inherited Bluent tooltip parameters. A decorative divider is not a keyboard target; do not use Tooltip as a substitute for a meaningful group or command name. |

The component renders one `div.menu-divider` with `aria-hidden="true"`. Caller-supplied `role`, `tabindex`, `aria-hidden`, `contenteditable`, `accesskey`, and event-handler attributes (`on*`) are filtered so unmatched attributes cannot turn the decorative line into a menu item, focus stop, editable surface, or interactive target. Consumer `Id`, `Class`, `Style`, and safe metadata remain supported.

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

## Design, compatibility and verification

See the [MenuDivider design/API contract](../design/MENUDIVIDER-DESIGN-AND-API-CONTRACT.md), [migration M96](../design/MIGRATION-IMPACT-LEDGER.md), and [issue #526 evidence ledger](../quality/evidence/issue-526/README.md). The work is isolated to the v3 task branch; it does not change the released 2.x source, docs, package, or assets.
