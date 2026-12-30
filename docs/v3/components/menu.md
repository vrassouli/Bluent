# Menu — Bluent v3 implementation reference (#461)

> **Unreleased v3 task-branch contract.** This page describes `Menu` on `v3/issue-461-menu`; it is not the released 2.x contract and does not imply a v3 NuGet release. For released consumers, continue using [Menu (2.x)](../../components/menu.md).

## Scope and ownership

Issue #461 owns the `Menu` component: its public parameters, trigger contract, floating surface, placement, accessible naming, open/close lifecycle and root-menu keyboard entry/exit. `MenuList` is the separately tracked [#462 component](https://github.com/vrassouli/Bluent/issues/462); `MenuItem` is the separately tracked [#517 component](https://github.com/vrassouli/Bluent/issues/517). This task consumes those components but does not expand their public APIs or take over their component-specific design/implementation.

## Purpose and package

- Package: `Bluent.UI`.
- Namespace: `Bluent.UI.Components`.
- Registration: `builder.Services.AddBluentUI()` and the shared `<Containers />` host are required for Popover-backed menus.
- Demo: `/components/menus` (includes existing `MenuItemGroup` and `MenuDivider` composition examples owned separately by #527 and #526).

`Menu` composes a trigger with a Popover-owned surface. It supplies the existing `MenuList` and caller `Items` fragment as surface content. `MenuList` remains the single semantic `role="menu"` element; `Menu` routes its accessible name to that element, while Popover owns the detached surface and disclosure lifecycle. `MenuList`/`MenuItem` behavior remains defined by their own source and issues.

## Minimal usage

```razor
@using Bluent.UI.Components

<Menu Placement="Placement.BottomStart" aria-label="File commands">
    <Trigger>
        <Button Text="File" Icon="@FluentIcons.Document" />
    </Trigger>
    <Items>
        <MenuItem Title="Open" OnClick="OpenFile" />
        <MenuItem Title="Save" OnClick="SaveFile" />
    </Items>
</Menu>
```

A Bluent `Button` is the recommended trigger. `Menu` cascades the existing managed-menu marker to that button. The managed Button emits the initial collapsed `aria-expanded="false"` in every renderer, including InteractiveServer. The shared Popover runtime updates the live value as the surface opens and closes. While managed disclosures exist, a scoped observer reconciles Blazor attribute rewrites and trigger-node replacements against the actual open/closing surface state; it disconnects when no managed trigger remains or Popover is disposed. The trigger retains `aria-haspopup="menu"` and the stable `aria-controls` relationship for the detached surface. A custom trigger remains consumer-owned and must provide equivalent focusable disclosure semantics; the `Trigger` fragment itself is not automatically given keyboard semantics when it is not a Bluent Button.

## Public API inventory

| Member | Type | Required / default | Contract |
| --- | --- | --- | --- |
| `Trigger` | `RenderFragment` | Required | Content for the trigger control. |
| `Items` | `RenderFragment` | Required | Content rendered inside the MenuList within the Popover surface. |
| `Placement` | `Placement` | `Bottom` | Existing Popover placement passed to the root surface. |
| inherited `Id` | `string?` | Base default | Stable root identity and surface/trigger association through the existing Popover implementation. |
| inherited `Class` / `Style` | `string?` | Base default | Root host customization; the host uses `display: contents` so it does not add a layout box. |
| inherited `AdditionalAttributes` | unmatched attributes | None | Unrelated attributes pass to the root host. `aria-label` and `aria-labelledby` are routed to the existing `MenuList` inside the floating surface instead of the host. |
| inherited Tooltip members | Base contract | Base defaults | Existing `BluentUiComponentBase` Tooltip behavior is retained on the Menu host. |

There are no new `Menu` public parameters or enum values in this issue. The public contract stays at the three existing component parameters (`Trigger`, `Items`, `Placement`) plus inherited base members. The MenuItem/MenuList parameter and asset inventories belong to #462/#517.

## Surface accessibility and naming

The existing `Popover` public parameter `AccessibleTriggerState` is used internally by `Menu`. The accessible name is routed to the existing `MenuList` component, which already owns `role="menu"`:

- There is exactly one semantic `role="menu"` element in the root surface: the `MenuList`.
- A caller-provided `aria-label` on `Menu` is passed to the `MenuList`.
- A caller-provided `aria-labelledby` on `Menu` is passed to the `MenuList`.
- When neither is provided, the `MenuList` receives the fallback name `Menu`.
- `aria-label` and `aria-labelledby` are mutually exclusive in the Menu API; use one naming source.
- The Popover's outer surface is a controlled container, not a second nested menu role.
- The root Bluent Button trigger uses `AccessibleTriggerState=true` through the existing managed-menu marker and exposes the Popover's surface ID.

The `Menu` wrapper retains its own inherited identity/class/style/Tooltip lifecycle without changing the layout of its child trigger. The Popover continues to own the portal surface and disposal lifecycle; this issue adds no parallel JS surface registry.

## Interaction and focus contract

The root trigger delegates to the existing shared Popover keyboard controller. When the trigger is a managed Bluent Button:

| Key | Root-menu behavior |
| --- | --- |
| `Enter` / `Space` | Open the root menu. |
| `ArrowDown` | Open the root menu and focus the first navigable menu item (including aria-disabled items). |
| `ArrowUp` | Open the root menu and focus the last navigable menu item (including aria-disabled items). |
| `Escape` | Close the root menu and restore focus to its trigger. |
| `Tab` / `Shift+Tab` | Dismiss the root surface and retain native tab navigation; no focus trap is introduced. |
| Outside pointer interaction | Close the surface through the existing Popover owner. |

The current v3 MenuList policy keeps `aria-disabled="true"` entries in the composite navigation sequence so they may receive focus, while the MenuItem owner blocks activation. This intentionally supersedes the earlier skip-disabled v3 baseline (Migration M47); released 2.x behavior is unchanged.

Once focus enters the menu, item-level navigation, nested submenu behavior, checked/selection roles and item-specific dismissal are provided by `MenuList` and `MenuItem`. They are explicitly out of scope for #461 and are tracked in #462 and #517; this page does not claim their complete accessibility acceptance as part of the Menu root task.

## Placement, themes, RTL and responsive behavior

- `Placement` uses the existing Popover placement enum; this issue does not add placement aliases or a new direction/size API.
- The floating surface continues to use the current Popover theme/portal scope propagation; Menu introduces no new global design tokens or parallel theme service.
- RTL is supported through the existing logical Popover `Placement` values (for example `BottomStart`), and the root demo includes Persian RTL usage. Because the Popover surface is detached from its trigger, the shared Popover runtime copies the trigger's computed `direction` to the Menu surface before positioning so logical start/end alignment is preserved.
- Viewport collision handling, clipping/overflow and responsive surface dimensions are owned by the shared Popover/portal and MenuList layers. Menu adds no second positioning implementation.
- There is no Menu-specific `Size`, `Appearance`, `Density` or animation parameter in this issue.

## Fluent 2 mapping and Bluent-specific composition

The root `Menu` follows the Fluent 2 composition model of a trigger and a transient command surface, but it is not a wrapper around a one-to-one Fluent Web Component. Bluent-specific API composition is `RenderFragment Trigger`, `RenderFragment Items`, `Placement`, `Popover`, `MenuList` and inherited Tooltip behavior. The item role/selection model is deliberately not duplicated here; see [MenuList #462](https://github.com/vrassouli/Bluent/issues/462) and [MenuItem #517](https://github.com/vrassouli/Bluent/issues/517).

References: [Fluent 2 Menu usage guidance](https://fluent2.microsoft.design/components/web/react/core/menu/usage), [Fluent UI Web Components Storybook](https://storybooks.fluentui.dev/web-components/), and [WAI-ARIA APG Menu and Menubar Pattern](https://www.w3.org/WAI/ARIA/apg/patterns/menubar/). These are reference models; Bluent API/composition and its separately owned child component contracts remain authoritative.

## Compatibility and migration

The existing released 2.x `Menu` source/API is unchanged. For the unreleased v3 task branch:

- No new public Menu parameter, component type or enum is added.
- The existing `Trigger`, `Items` and `Placement` parameters remain source-compatible.
- The existing `MenuList` remains the single `role="menu"` element inside the root floating surface.
- Caller `aria-label` / `aria-labelledby` attributes on `Menu` are assigned to that `MenuList`; unrelated attributes and inherited root `Id`/`Class`/`Style` remain on the host.
- The recommended Bluent Button trigger receives managed disclosure state (`aria-haspopup`, `aria-expanded`, `aria-controls`). Custom triggers must provide equivalent disclosure behavior themselves.

The before/after record is [migration impact M46](../design/MIGRATION-IMPACT-LEDGER.md). The released 2.x page [remains authoritative for released packages](../../components/menu.md).

## Validation and known boundaries

The canonical issue and task branch are [#461](https://github.com/vrassouli/Bluent/issues/461) and `v3/issue-461-menu`. The implementation is unreleased and not merged into `bluent-v3`. Local build, renderer, full-suite, source-contract, browser and hosted CI evidence is tracked in [Issue #461 evidence](../quality/evidence/issue-461/README.md).

This issue does not claim complete MenuList/MenuItem keyboard/selection acceptance, pixel-diff design approval, native Windows Contrast Themes, spoken Narrator/NVDA/VoiceOver acceptance or WebAssembly/Edge browser certification without separate evidence. See #462/#517 for the child component acceptance scope.
