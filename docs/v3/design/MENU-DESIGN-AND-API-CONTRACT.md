# Menu — design and API contract (#461)

> **Design source:** approved project Figma fallback in the existing Bluent v3 working file. Penpot was unavailable during this task; no Penpot artifact is claimed.
>
> **Status:** editable task boards created and technically reviewed against the source-backed Menu contract. The boards remain `DRAFT · SOURCE REVIEW`; this is not a separate human designer signature, delegated maintainer sign-off or pixel-diff acceptance.

## Design provenance

- Working file: [Bluent v3 working file](https://www.figma.com/design/JfxkDgSbNr8W0ppUZPQPHc).
- Existing working page: `14:2` (Foundation/token working page). A new page was not created because the file was at its three-page Starter limit; existing Foundation/Card boards were not moved or repurposed.
- Board 1: [Menu anatomy and public API](https://www.figma.com/design/JfxkDgSbNr8W0ppUZPQPHc?node-id=213-169) (`213:169`).
- Board 2: [Keyboard, focus and root disclosure](https://www.figma.com/design/JfxkDgSbNr8W0ppUZPQPHc?node-id=213-305) (`213:305`).
- Board 3: [Root states, placement, themes, responsive and RTL](https://www.figma.com/design/JfxkDgSbNr8W0ppUZPQPHc?node-id=213-375) (`213:375`).

Roboto is a temporary Figma canvas font because Segoe UI is absent from the connected font catalog. This does not change the Bluent runtime Segoe UI font stack or decide typography parity. All boards are editable and linked from [Issue #461](https://github.com/vrassouli/Bluent/issues/461). They remain DRAFT with the status ENGINEERING PARITY CHECKED · MAINTAINER SIGN-OFF PENDING; this records engineering checks, not independent human approval or pixel-diff certification.

## Scope boundary from the v3 public component inventory

- #461 owns `Menu` (sequence 34/66).
- #462 owns `MenuList` (sequence 35/66).
- #517 owns the independent `MenuItem` design and implementation.

The Menu root consumes the child components but does not add their roles, selection API, events or CSS contract. The existing Component Lab foundation was accepted via #421 / merged PR #557; the remaining census there does not block this component. Child component redesign stays with its own issue and workflow state.

## Family integration reference

The coordination contract for root Menu (#461), MenuList (#462), MenuItem (#517) and shared Popover is maintained separately in [MENU-FAMILY-INTEGRATION-CONTRACT.md](MENU-FAMILY-INTEGRATION-CONTRACT.md). That document is **DRAFT**: it records current source discrepancies and the target cross-component interaction matrix, but does not approve child APIs or change their workflow status.

## Source/API inventory

Canonical implementation sources:

- `src/Bluent.UI/Components/MenuComponent/Menu.razor(.cs)` — owned by #461.
- `src/Bluent.UI/Components/PopoverComponent/Popover.razor(.cs)` and `PopoverSurface` — shared foundation contract, consumed without modifying its public API.
- `src/Bluent.UI/Components/MenuListComponent/MenuList.razor(.cs)` — dependency, owned by #462.
- `src/Bluent.UI/Components/MenuListComponent/MenuItem.razor(.cs)` — dependency, owned by #517.

| Type | Existing direct public API | #461 decision |
| --- | --- | --- |
| `Menu` | `Trigger` (`RenderFragment`, required); `Items` (`RenderFragment`, required); `Placement` (`Placement`, defaults to `Bottom`). | Preserve all three parameters. No new public Menu parameter or type. |
| inherited component base | `Id`, `Class`, `Style`, `AdditionalAttributes`, Tooltip settings. | Retain them on a transparent host. Route `aria-label` and `aria-labelledby` unmatched attributes to the floating surface; pass unrelated attributes to the host. |
| `Popover` | Existing public `AccessibleTriggerState`, `Placement`, `TriggerEvents`, `DisplayArrow`, `KeepSurface`. | Consume these existing parameters internally; do not extend Popover or duplicate its JS lifecycle. The outer surface is a controlled container, not a second `role=menu` node. |
| `MenuList` / `MenuItem` | Existing child-component API. | Do not alter it in #461. Link to #462 and #517 for their own public inventory and contract decisions. |

## Design decisions

### Trigger and host composition

`Menu` is a Popover-backed command surface. A Bluent `Button` is the recommended trigger. The existing `BluentButtonManagedMenuTrigger` cascade makes that Button publish a menu disclosure relationship; the Popover is configured with `AccessibleTriggerState=true`. The managed Button emits the initial collapsed `aria-expanded=false` in every renderer, including InteractiveServer. The shared Popover runtime updates the live value on open/close and uses a scoped MutationObserver while managed disclosures exist to reconcile Blazor attribute rewrites and trigger-node replacements against the actual open/closing surface state. The observer disconnects when the last managed trigger is unbound or Popover is disposed. A non-Bluent custom trigger remains caller-owned and must implement equivalent accessible disclosure semantics. The host uses `display: contents` to preserve `Menu` inherited identity/class/style/Tooltip without creating another layout box.

### Surface role and accessible naming

The existing `MenuList` is the single semantic `role=menu` node; the detached Popover surface remains a controlled container around it. The caller's `aria-label` or `aria-labelledby` on `Menu` is routed to the `MenuList`; the fallback accessible name is `Menu` if neither is supplied. No new `Menu` naming parameter is added.

### Root trigger keyboard and lifecycle

Root trigger Enter/Space, ArrowDown and ArrowUp open the surface through the shared Popover trigger handler; Escape closes it and restores focus; Tab/Shift+Tab dismiss the root surface without trapping native tab order. Outside pointer dismissal and positioning continue through the shared Popover owner. Item-level behavior, nested submenu navigation and selection semantics are the child component contract (#462/#517), not duplicated in the root component.

### Placement, themes and RTL

Use existing `Placement` values and portal theme-scope propagation. RTL callers use logical placements such as `BottomStart`. Since the Popover surface is detached from the trigger subtree, shared Popover `showSurface` copies the trigger's computed direction to Menu surfaces before placement; this preserves logical start/end alignment for RTL. No new Menu size/density/appearance/animation or theme token is invented. Responsive collision/positioning remains in the Popover layer; child list overflow belongs to #462.

## External reference crosswalk

- [Fluent 2 Menu usage guidance](https://fluent2.microsoft.design/components/web/react/core/menu/usage) — root composition and trigger/surface reference only.
- [Fluent UI Web Components Storybook](https://storybooks.fluentui.dev/web-components/) — upstream Web Components are a reference, not a requirement for a one-to-one Bluent wrapper.
- [WAI-ARIA APG Menu and Menubar Pattern](https://www.w3.org/WAI/ARIA/apg/patterns/menubar/) — root menu role, accessible naming and entry/exit reference. The full item keyboard and submenu matrix is completed by the separately owned #462/#517 scope.

## Design-to-code parity gates

| Gate | Implementation mapping | Required evidence |
| --- | --- | --- |
| Root anatomy | Menu host / Trigger fragment / Popover / MenuList surface | Rendered DOM host, trigger, surface association and detached portal. |
| Public API | Trigger / Items / Placement and inherited base members | Compiled source-contract and reflection tests; no unreviewed API drift. |
| Accessible trigger | Managed Bluent Button disclosure state | Browser snapshot for `aria-haspopup`, live `aria-expanded`, `aria-controls`; custom-trigger note. |
| Surface naming | The existing `MenuList` is the single `role=menu` node; Menu routes label/labelledby or fallback `Menu` to it. | Browser AX snapshot verifies one menu role with the expected name. |
| Keyboard lifecycle | Shared Popover trigger key handler | Root Enter/Space/ArrowDown/ArrowUp, Escape restore, Tab exit. |
| Placement/RTL | Existing logical `Placement` values and portal scope | Browser LTR/RTL placement bounds; RTL asserts that the detached surface inherits the trigger direction and BottomStart aligns to the logical start edge. Local Chrome WASM and InteractiveServer probes: 35/35 each. |
| Visual states | Closed/open/hover/focus/placement variants | Figma review and browser Light/Dark/forced-colors snapshots. Child item states remain #462/#517. |

Do not promote the boards to approved states solely because source or screenshots exist. A visual parity/approval decision requires its own recorded review and evidence.
