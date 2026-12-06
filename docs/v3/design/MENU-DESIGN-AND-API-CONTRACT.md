# Menu — design and API contract (#461)

> **Design source:** approved project Figma fallback in the existing Bluent v3 working file. Penpot was unavailable during this task; no Penpot artifact is claimed.
>
> **Status:** editable task boards created and technically reviewed against source. The boards remain `DRAFT · SOURCE REVIEW`; this is not a separate human designer signature, delegated maintainer sign-off, or pixel-diff acceptance.

## Design provenance

- Working file: [Bluent v3 working file](https://www.figma.com/design/JfxkDgSbNr8W0ppUZPQPHc).
- Existing working page: `14:2` (foundation/token working page). A new page was not created because the file was at its three-page Starter limit; existing Foundation/Card boards were not moved or repurposed.
- Board 1: [Menu anatomy and public API](https://www.figma.com/design/JfxkDgSbNr8W0ppUZPQPHc?node-id=213-169) (`213:169`).
- Board 2: [Keyboard, focus and nested menus](https://www.figma.com/design/JfxkDgSbNr8W0ppUZPQPHc?node-id=213-305) (`213:305`).
- Board 3: [States, themes, density, responsive and RTL](https://www.figma.com/design/JfxkDgSbNr8W0ppUZPQPHc?node-id=213-375) (`213:375`).

Roboto is a temporary Figma canvas font because Segoe UI is absent from the connected font catalog. This does not change the Bluent runtime Segoe UI font stack or decide typography parity. All boards are editable and are linked from [Issue #461](https://github.com/vrassouli/Bluent/issues/461).

## Source/API inventory

Canonical implementation sources:

- `src/Bluent.UI/Components/MenuComponent/Menu.razor(.cs)`
- `src/Bluent.UI/Components/MenuListComponent/MenuList.razor(.cs)`
- `src/Bluent.UI/Components/MenuListComponent/MenuItem.razor(.cs)`
- `src/Bluent.UI/Components/MenuListComponent/MenuItemGroup.razor(.cs)`
- `src/Bluent.UI/Components/MenuListComponent/MenuDivider.cs`
- `src/Bluent.UI/Enums/MenuItemRole.cs`
- `src/Bluent.UI.Scripts/src/Popover/Popover.ts`
- `src/Bluent.UI/Styles/Components/_menu-list.scss`

| Type | Existing direct API | v3 task addition / clarified semantics |
| --- | --- | --- |
| `Menu` | `Trigger`, `Items`, `Placement` | Stable host ID/class/style/attributes/Tooltip retained; recommended Bluent Button trigger receives managed menu disclosure state. |
| `MenuList` | `ChildContent` | Named `role=menu` surface; protected component-owned name/role. |
| `MenuItem` | `Title`, `OnClick`, `ChildContent`, `Icon`, `Checked`, `Data`, `Href` | Add `MenuItemRole Role` and `EventCallback<bool> CheckedChanged`; distinct action, checkbox and radio item roles. Rendered hooks include `menu-item`, `checkable`, `radio` and child icon/label slots. |
| `MenuItemGroup` | required `Title`, optional `ChildContent` | Named `role=group` using visible title. |
| `MenuDivider` | No direct public parameter | `role=separator`, `aria-orientation=horizontal`, `menu-divider` class. |

The `BluentUiComponentBase` inherited member set remains part of the component contract: `Id`, `Class`, `Style`, `AdditionalAttributes`, `Tooltip`, `TooltipContent`, `TooltipPlacement`, `TooltipAppearance`, and `DisplayTooltipArrow`.

## Design decisions

### Composition and naming

`Menu` is a Popover-backed command surface. A Bluent `Button` is the recommended trigger; the managed-menu cascade gives it a stable `aria-controls` relationship, `aria-haspopup=menu` and live `aria-expanded`. `MenuList` owns `role=menu` and either caller `aria-label` / `aria-labelledby` or the fallback name `Menu`. `MenuItemGroup` owns group naming; `MenuDivider` is non-interactive.

Custom trigger controls that do not consume Bluent's managed-menu cascade must implement the same accessible disclosure contract. Menu content stays in the shared Popover portal/keep-surface lifecycle.

### Action and checkable item semantics

`MenuItemRole` is additive and has three values: `MenuItem`, `MenuItemCheckbox`, `MenuItemRadio`. The default remains `MenuItem` for compatibility. Checkable options expose `aria-checked`, a visual indicator, `CheckedChanged(bool)` and remain open when activated; action items close the menu. Controlled selection is driven by `Checked`; if no callback is supplied, checkbox state is held locally. Radio mutual exclusion remains parent-owned. Links and submenu triggers cannot also be checkable.

### Keyboard and focus

Reuse the shared Popover key handling; no Menu-specific competing keyboard controller is introduced. Support ArrowUp/Down, Home/End, Enter/Space, direction-aware submenu arrows, Escape with trigger restoration, full-stack Tab/Shift+Tab dismissal, 700ms type-ahead and disabled-item skipping. Each submenu is a non-modal surface. Scrolling keeps the active item visible.

### Visual states and variants

Supported state design includes default, hover, keyboard focus-visible, checked, disabled, open submenu, group/separator and overflow. The component currently supports a single source-backed row height (32px). No public Size/Appearance/Density parameter exists, so additional variants must not be suggested or added without a separate API decision. Light/Dark rely on existing theme tokens; forced-colors uses system Canvas/CanvasText/Highlight/GrayText. Responsive behavior bounds the menu surface to the viewport. RTL reverses submenu open/close keys, positioning and chevron affordance.

## External reference crosswalk

- [Fluent 2 Menu usage guidance](https://fluent2.microsoft.design/components/web/react/core/menu/usage) — design and interaction reference only; Bluent API/composition remains its own.
- [Fluent UI Web Components Storybook](https://storybooks.fluentui.dev/web-components/) — upstream Web Components are a reference, not a requirement for a one-to-one `Menu` wrapper. Fluent's usage guidance recommends avoiding deep submenu nesting; Bluent's showcase exercises two submenu levels to catch nested portal lifecycle regressions, not to recommend unlimited nesting.
- [WAI-ARIA APG Menu and Menubar Pattern](https://www.w3.org/WAI/ARIA/apg/patterns/menubar/) — keyboard and semantic model. Bluent's established disabled-item focus skip is documented as a deliberate behavior choice rather than a claim of exact APG equivalence. Root trigger Enter/Space and ArrowDown/ArrowUp open the menu; submenu Enter/Space and logical opening arrow do the same.

## Design-to-code parity gates

| Gate | Implementation mapping | Required evidence |
| --- | --- | --- |
| Anatomy | Trigger / Popover / MenuList / item / group / divider / submenu | Rendered DOM roles, stable IDs and portal attachment. |
| Selection | Action / checkbox / radio roles | Renderer tests for checked/unchecked and callback tests for next-value contract. |
| Keyboard | Shared `Popover.ts` menu path | Real browser assertions for every key and every open level. |
| Focus | First/last, return focus and Tab exit | Browser active-element assertions at root and nested levels. |
| RTL | Logical submenu placement and directional keys/chevron | LTR/RTL browser matrix. |
| Theme/contrast | Existing Light/Dark tokens and forced-colors system roles | Real Light/Dark theme tests and browser forced-colors; native OS check distinct. |
| Responsive | Max width/height and focus scroll | Narrow viewport and long-menu scroll browser assertions. |

Do not promote the boards to approved states solely because source or screenshots exist. A visual parity/approval decision requires its own recorded review and evidence.
