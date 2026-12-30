# ContextMenu

> **Unreleased v3 · Issue #768 · implemented on task branch; release gates pending**

`ContextMenu` attaches a contextual command surface to consumer-owned content. It is a composition component: the consumer supplies the target through `ChildContent` and commands through `Items`. It reuses Bluent's existing Popover, MenuList and MenuItem infrastructure.

It does not provide default commands, a second menu keyboard implementation, or a new positioning system.

## Basic usage

```razor
<ContextMenu aria-label="Document actions">
    <ChildContent>
        <button type="button" class="btn btn-outline-secondary">
            Project document
        </button>
    </ChildContent>
    <Items>
        <MenuItem Title="Open" OnClick="OpenDocument" />
        <MenuItem Title="Rename" OnClick="RenameDocument" />
        <MenuDivider />
        <MenuItem Title="Delete" OnClick="DeleteDocument" />
    </Items>
</ContextMenu>
```

The target should be focusable if users must invoke its context menu from the keyboard. Use the browser's Context Menu key or Shift+F10 while the target is focused. Right-click opens the same surface at the pointer location.

## Public API

Package and namespace: `Bluent.UI` / `Bluent.UI.Components`.

| Parameter | Type | Required | Purpose |
|---|---|---:|---|
| `ChildContent` | `RenderFragment` | Yes | Consumer-owned target content. |
| `Items` | `RenderFragment` | Yes | Contextual MenuItem/MenuItemGroup/MenuDivider content. |

These are the only direct parameters. The component inherits identity, class, style, unmatched attributes and Tooltip parameters from `BluentUiComponentBase`. Do not add a ContextMenu-specific `Placement`, `OnOpen`, `OnClose`, command model, keyboard state or click callback. Commands remain consumer-owned MenuItems.

## Invocation and dismissal

- **Mouse:** the native `contextmenu` event is the primary input. The browser menu is prevented only for eligible descendants inside the ContextMenu target.
- **Keyboard:** browsers dispatch the native `contextmenu` event for the Context Menu key and Shift+F10. The target must already be focusable; ContextMenu does not rewrite consumer tab order.
- **Touch:** native touch `contextmenu` is preferred. A Pointer Events long-press fallback opens after 550 ms when no native event wins the race.
- **Cancellation:** the pending touch gesture is cancelled by movement beyond the 8 CSS-pixel threshold, pointer release/cancel, multi-touch, scroll, window blur or component disposal.
- **Activation safety:** after a successful touch long-press, the synthetic click generated on release is suppressed for the original target so a context invocation does not also activate the underlying control.
- **Duplicate protection:** native and fallback paths are deduplicated when they report the same invocation point.
- **Dismissal:** Escape and outside interaction remain owned by Popover. Focus restoration returns to the original focused element or the closest focusable invocation target when available.

## Native editing and opt-out

Editable descendants retain their browser editing context menu. The component does not intercept contextmenu events originating from:

- `input`, `textarea` or `select`;
- an editable `contenteditable` descendant;
- an element marked with `data-bui-context-menu-ignore`.

Use the opt-out attribute on a nested region that needs the browser's context menu:

```razor
<div data-bui-context-menu-ignore>
    <img src="preview.png" alt="Image preview" />
</div>
```

## Accessibility and layout

- `aria-label` and `aria-labelledby` supplied to ContextMenu are routed to its MenuList, not the layout host. They are mutually exclusive. If neither is supplied, the MenuList receives the fallback accessible name "Context menu".
- MenuList remains the single `role="menu"` owner. MenuItem and nested MenuList retain their existing semantics and keyboard behavior.
- A focusable target is required for keyboard invocation. ContextMenu does not automatically add a tab stop to arbitrary consumer content. Eligible focusable descendants outside native form controls, contenteditable regions and explicit ignore regions receive `aria-haspopup="menu"`, `aria-expanded` and `aria-controls` so native HTML buttons, links and tabindex targets expose the disclosure state.
- Dynamic ChildContent insertions are observed while the menu is closed, so newly added native targets receive the collapsed disclosure state before first invocation. Existing caller-authored `aria-haspopup`, `aria-expanded` or `aria-controls` are preserved; when any are supplied, the consumer owns that target's disclosure relationship.
- The trigger host uses `display: contents` so the composition wrapper does not create a new layout box. Consumer id/class/style and unrelated data/ARIA attributes are retained except for component-owned disclosure and naming attributes.
- The existing Popover surface supplies viewport flip/shift, portal placement, theme propagation, Light/Dark styling, RTL direction and lifecycle cleanup. Keyboard invocation anchors to the target's logical lower edge; pointer invocation anchors to the event's viewport coordinates.

## Ownership boundaries

| Concern | Owner |
|---|---|
| Target markup and contextual commands | Consumer |
| Context-menu event, touch fallback and invocation coordinates | ContextMenu |
| Positioning, portal, collision handling, Escape, outside dismissal and focus restoration | Popover |
| `role="menu"`, item traversal and nested menu behavior | MenuList / MenuItem |
| Command activation and business behavior | Consumer MenuItem callbacks |

Do not add a second Popover registry, Floating UI instance, focus trap or menu keyboard engine.

## Design and evidence

- Issue: [#768](https://github.com/vrassouli/Bluent/issues/768)
- Design/API decision: [CONTEXTMENU-DESIGN-AND-API-CONTRACT.md](../design/CONTEXTMENU-DESIGN-AND-API-CONTRACT.md)
- Migration: [M130](../design/MIGRATION-IMPACT-LEDGER.md)
- Evidence: [issue-768 evidence log](../quality/evidence/issue-768/README.md)
- Editable design: Bluent v3 Design System Penpot, Page 141, board "ContextMenu anatomy, interaction & accessibility", authored through VHD-Penpot. The three Penpot boards passed delegated AI design review and implementation-parity spot-check. This is not an independent human designer signature or pixel-diff certification.

This page describes unreleased v3 work. It does not imply availability in stable 2.x or a published v3 NuGet package.