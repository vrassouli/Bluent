# Menu — Bluent v3 implementation reference (#461)

> **Unreleased v3 task-branch contract.** This page describes source on `v3/issue-461-menu`; it is not the released 2.x contract and does not imply a v3 NuGet release. For released consumers, continue using [Menu, MenuList and MenuItem (2.x)](../../components/menu.md).

## Purpose and package

- Package: `Bluent.UI`.
- Namespace: `Bluent.UI.Components`.
- Additional enum namespace: `Bluent.UI.Enums` (`MenuItemRole`).
- Registration: `builder.Services.AddBluentUI()` and the shared `<Containers />` host are required for Popover-backed menus.
- Demo: `/components/menus`.

Use `Menu` for a compact set of commands or choices attached to a trigger. Use `MenuList` as the semantic list surface and `MenuItem` for actions, checkable choices, links and nested submenu triggers.

## Minimal action menu

```razor
@using Bluent.UI.Components

<Menu Placement="Placement.BottomStart">
    <Trigger>
        <Button Text="Actions" Icon="@FluentIcons.MoreHorizontal" />
    </Trigger>
    <Items>
        <MenuItem Title="Edit" Icon="@FluentIcons.Edit" OnClick="Edit" />
        <MenuItem Title="Delete" Icon="@FluentIcons.Delete" OnClick="Delete" />
    </Items>
</Menu>
```

`Menu` wraps its `Items` fragment in `MenuList`. The recommended trigger is a Bluent `Button`; `Menu` cascades a managed-menu marker to that button so it exposes the root menu disclosure state (`aria-haspopup="menu"`, live `aria-expanded`, and `aria-controls`). The trigger remains the consumer's focusable control. A custom trigger that is not a Bluent Button must implement the equivalent accessible disclosure contract itself.

## Public API inventory

### Menu

| Member | Type | Default / contract |
| --- | --- | --- |
| `Trigger` | `RenderFragment` | Required trigger content. |
| `Items` | `RenderFragment` | Required menu content; wrapped in `MenuList`. |
| `Placement` | `Placement` | `Bottom`; passed to the internal Popover. |
| inherited base | `Id`, `Class`, `Style`, `AdditionalAttributes`, Tooltip settings | Kept on the transparent menu host; unrelated native/ARIA/data attributes pass through. |

### MenuList

| Member | Type | Default / contract |
| --- | --- | --- |
| `ChildContent` | `RenderFragment?` | Menu entries. |
| inherited base | `Id`, `Class`, `Style`, `AdditionalAttributes`, Tooltip settings | Root attributes/styles; component-owned `role`, id, class, style and accessible naming are protected. |

The root renders `role="menu"`. It accepts a caller `aria-label` or `aria-labelledby`; when neither is supplied the default name is `Menu`. `MenuList` cascades its instance to descendant `MenuItem` entries so the list can align optional icon/selection columns.

### MenuItem

| Member | Type | Default / contract |
| --- | --- | --- |
| `Title` | `string` | Required visible item label. |
| `OnClick` | `EventCallback` | Invoked for action and checkable item activation. |
| `ChildContent` | `RenderFragment?` | `null`; when present, the item is a nested submenu trigger. |
| `Icon` | `IconDefinition?` | `null`; decorative leading icon. |
| `Checked` | `bool` | `false`; existing visual selection value, now used as the controlled state for checkable roles. |
| `CheckedChanged` | `EventCallback<bool>` | Additive callback; receives the next checked value. |
| `Role` | `MenuItemRole` | `MenuItem`; action item by default. |
| `Data` | `object?` | Optional consumer-associated payload; not automatically passed to `OnClick`. |
| `Href` | `string?` | Non-empty enabled links render as native anchors. |
| inherited base | `Id`, `Class`, `Style`, `AdditionalAttributes`, Tooltip settings | Item root attributes/styles; owned role/focus/checked/disabled/submenu attributes are protected. |

`MenuItemRole` values:

| Value | Native accessibility role | Activation |
| --- | --- | --- |
| `MenuItem` | `menuitem` | Runs the command and closes the menu. |
| `MenuItemCheckbox` | `menuitemcheckbox` | Toggles `aria-checked`; leaves the menu open. |
| `MenuItemRadio` | `menuitemradio` | Sets `aria-checked="true"`; leaves the menu open. |

Use a checkable item like this:

```razor
@using Bluent.UI.Enums

<MenuItem Title="Show ruler"
          Role="MenuItemRole.MenuItemCheckbox"
          @bind-Checked="_showRuler" />
```

Radio items are controlled by their parent choice state. The menu item does not maintain or enforce mutual exclusion across siblings:

```razor
<MenuItem Title="Align left"
          Role="MenuItemRole.MenuItemRadio"
          Checked="@(_alignment == Alignment.Left)"
          CheckedChanged="@(value => SetAlignment(Alignment.Left, value))" />
```

When `CheckedChanged` is supplied, `Checked` is the authoritative value and `CheckedChanged` receives the proposed next value. Without a callback, the item toggles an internal value for a self-contained menu. For radio roles, activation reports `true`; the parent updates the selected sibling values. `OnClick` runs after `CheckedChanged` for checkable items.

A checkable role cannot be combined with a submenu (`ChildContent`) or a link (`Href`); the component throws an explanatory `InvalidOperationException`. `Data` remains caller-owned and is not included in callback arguments.

### MenuItemGroup and MenuDivider

- `MenuItemGroup`: required `Title`, optional `ChildContent`, and inherited base members. It renders a `role="group"` root whose accessible name comes from its visible title (`aria-labelledby`).
- `MenuDivider`: no component-specific public parameters; inherited base members remain available. It renders a horizontal `role="separator"` and is not keyboard focusable.

### Rendered CSS hooks and icon usage

| Component | Root / state classes |
| --- | --- |
| `Menu` | `bui-menu` (transparent host; `display: contents`). |
| `MenuList` | `bui-menu-list`. |
| `MenuItem` | `menu-item`, `disabled`, `checkable`, `radio`; internal slots include `title`, `icon`, `active-icon`, `checked`, `radio-indicator`, and `sub-menu-icon`. |
| `MenuItemGroup` | `item-group`, with a `title` slot. |
| `MenuDivider` | `menu-divider`. |

These names document the current rendered source hooks; they are not a promise that every nested slot class is a stable consumer customization API. Menu item artwork uses the existing `IconDefinition` contract and the bundled Fluent icon definitions; the check/radio indicators are component-owned and decorative (`aria-hidden`). No new menu-specific icon catalogue or external asset dependency is introduced.

## Interaction and focus contract

Menu keyboard behavior reuses the shared Popover controller instead of adding a second, competing keydown system.

| Key | Behavior |
| --- | --- |
| `ArrowDown` / `ArrowUp` | Move to the next / previous enabled item; wrap within the current menu. On the root trigger, open at first / last item. |
| `Home` / `End` | Move to the first / last enabled item in the current menu. |
| `Enter` / `Space` | Open the root menu or submenu; activate an action; toggle a checkbox; select a radio. |
| `ArrowRight` / `ArrowLeft` | Open / close a submenu; logical direction reverses in RTL. |
| `Escape` | Close the active level and restore focus to its trigger. |
| `Tab` / `Shift+Tab` | Close every open menu level without trapping focus; allow native tab navigation to continue. |
| Type-ahead | Prefix-match visible item text using the shared 700 ms buffer; repeated characters cycle. |

Disabled items are skipped by the existing Bluent shared-menu focus policy and activation is blocked. This is a documented Bluent choice; the WAI-ARIA APG Menu and Menubar Pattern notes that disabled menu items may remain focusable, so Bluent must not be described as copying that specific example. Focused items are scrolled into view in bounded/overflowing menus. A submenu is a non-modal sibling surface, not a nested focus trap. Escape from a submenu restores focus to its parent item; Escape from the root restores it to the root trigger.

Nested menus use the shared Popover portal/positioning lifecycle. Their placement changes to the logical opposite side in RTL, and the submenu chevron mirrors. `Tab` dismissal removes the entire open menu stack rather than only the deepest surface.

## Appearance, responsive layout and direction

- The current public API exposes one row density only; the rendered minimum row height is 32px. There is no `Size`, `Appearance`, `Density`, `MaxHeight` or menu-specific animation parameter.
- Surface width is content-based up to 300px and viewport-bounded. Long menus receive a bounded block size and internal vertical scrolling; horizontal overflow is clipped.
- Light and Dark colors continue to come from the established Bluent theme tokens. No new global token namespace is introduced.
- Focus-visible uses a 2px outline and has a forced-colors `Highlight` fallback. Disabled items use system `GrayText` in forced-colors mode. The divider and radio indicator also use system colors.
- Logical RTL layout mirrors the nested submenu affordance and opening/closing arrow direction. Item titles use `dir="auto"`.
- `prefers-reduced-motion` is not used to invent a new menu animation contract; the component relies on the shared Popover surface behavior.

## Fluent 2 mapping and Bluent-specific composition

This component uses the [Fluent 2 Menu interaction and usage guidance](https://fluent2.microsoft.design/components/web/react/core/menu/usage) as a reference, but it is not a wrapper around a one-to-one Fluent Web Component. Bluent-specific composition includes `Menu`/`Popover`, fragment-based `Trigger` and `Items`, `MenuItemGroup`, `MenuDivider`, `IconDefinition`, inherited Tooltip behavior and the optional caller `Data` payload. The three semantic item roles are modeled explicitly. The [WAI-ARIA APG Menu and Menubar Pattern](https://www.w3.org/WAI/ARIA/apg/patterns/menubar/) informs the menu roles, keyboard and focus model; explicit Bluent differences are recorded above. See the [design/API contract](../design/MENU-DESIGN-AND-API-CONTRACT.md) for the source crosswalk and departures.

## Compatibility and migration

The existing released 2.x source/package contract is unchanged. For the unreleased v3 task branch:

- Existing `MenuItem` members are retained; `Role` and `CheckedChanged` are additive.
- Existing `Checked=true` visual behavior remains available on the default action role. Consumers that want toggle semantics should opt into `MenuItemCheckbox` or `MenuItemRadio`.
- `MenuList`, `MenuItemGroup` and `MenuDivider` render stronger ARIA semantics. DOM snapshots that previously expected unnamed generic containers/dividers should be updated.
- Bluent Button triggers receive managed disclosure state automatically. Custom trigger controls must provide equivalent accessible disclosure semantics.
- Nested submenu navigation and full-stack Tab dismissal use the shared keyboard controller; consumers should remove duplicate custom menu key handlers.

The explicit before/after record is [migration impact M45](../design/MIGRATION-IMPACT-LEDGER.md). The release 2.x page [remains authoritative for released packages](../../components/menu.md).

## Validation and known boundaries

The canonical issue and task branch are [#461](https://github.com/vrassouli/Bluent/issues/461) and `v3/issue-461-menu`. The implementation is not released and has not been merged into `bluent-v3`. Local build, renderer, full-suite, source-contract, browser and hosted CI evidence is tracked in [Issue #461 evidence](../quality/evidence/issue-461/README.md).

Renderer tests and browser-emulated forced-colors/AX checks are not a substitute for native Windows Contrast Themes, spoken Narrator/NVDA/VoiceOver acceptance or independent visual/pixel-diff certification. These are reported separately and are not claimed unless evidence is recorded.
