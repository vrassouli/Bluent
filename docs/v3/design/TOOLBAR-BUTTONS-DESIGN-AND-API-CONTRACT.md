# ToolbarButtons — Fluent 2 design and API contract

**Issue:** [#493](https://github.com/vrassouli/Bluent/issues/493)
**Epic:** [#416](https://github.com/vrassouli/Bluent/issues/416)
**Status:** unreleased v3 task design and implementation contract
**Package:** Bluent.UI.Utilities

## Source-owned design

The authoritative editable design is in the owned Penpot file **Bluent v3 Design System**:

- File ID: b64f6665-c9ab-80b5-8008-c4ac99d9d000
- Page: 101 · ToolbarButtons · #493 (ef59e0f3-774a-8037-8009-195ca448ae38)
- Board 01 — anatomy and public API: ef59e0f3-774a-8037-8009-195ca46d63d3
- Board 02 — command states, themes and responsive behavior: ef59e0f3-774a-8037-8009-195d014e64d7
- Board 03 — accessibility, RTL and lifecycle: ef59e0f3-774a-8037-8009-195d07f8010c

All three boards are editable engineering design artifacts authored for this issue. The delegated review recorded in the evidence file is AI-performed; it is not an independent human designer signature or pixel-diff certification.

## Product intent

ToolbarButtons remains a Utilities family, not a new generic Toolbar API. The three helpers provide a thin, familiar editor command row while reusing the existing ToolbarButton/Toolbar design and interaction owners.

The editor sample is deliberately grounded in the existing CommandManager lifecycle: one manager per document, one save action owned by the host, and no duplicated local history or visual-only undo state.

## Public API contract

Retain exactly the existing direct parameters:

- SaveToolbarButton: required CommandManager, optional Text, optional Tooltip, EventCallback OnSave.
- UndoToolbarButton: required CommandManager?, optional Text, optional Tooltip.
- RedoToolbarButton: required CommandManager?, optional Text, optional Tooltip.

The parameter types, default behavior, namespaces and component names remain compatible. Do not add a Disabled, CanSave, CanUndo, CanRedo, Size, Appearance, Command, SaveAsync, localization provider, or keyboard parameter. Do not add a new service or history model.

## Visual composition and Fluent 2 mapping

- Use the established Bluent Toolbar surface and ToolbarButton composition; preserve existing button geometry, density, spacing, icon alignment and focus-visible behavior.
- Save, Undo and Redo use the existing Fluent icon definitions FluentIcons.Save, FluentIcons.ArrowUndo, and FluentIcons.ArrowRedo.
- Disabled states are driven only by the shared CommandManager, not manually styled or simulated.
- No utility-specific color, radius, typography, elevation or motion token is introduced. Light/Dark, forced-colors and reduced-motion styling continue to be owned by shared Button/Toolbar CSS.
- Responsive behavior is ordinary Toolbar wrapping/overflow ownership; the helper must not implement its own overflow or resize observer.

## State model

| Event/state | Save | Undo | Redo |
|---|---|---|---|
| Initial/reset manager | Disabled | Disabled | Disabled |
| Do(command) after clean point | Enabled | Enabled | Disabled |
| SetSavePoint() | Disabled | Enabled | Disabled |
| Undo away from save point | Enabled | Depends on stack | Enabled |
| Redo back to saved top command | Disabled | Enabled | Disabled |
| Reset() | Disabled | Disabled | Disabled |

The manager publishes CommandExecuted for Do/Undo/Redo and SavePointChanged for save-point/reset transitions. Each helper listens to both relevant notifications. This is necessary for Undo/Redo to react when Reset clears history.

## Accessibility and keyboard ownership

- Visible Text is preferred for discoverability and naming.
- When Text is absent, a non-empty localized Tooltip is forwarded as ToolbarButton.MenuLabel, supplying the icon-only accessible label fallback.
- Keep native Button semantics and the Toolbar's shared keyboard/focus behavior. The helper does not handle Tab, arrow keys, Enter, Space or Escape.
- The host Toolbar owns its accessible name. Do not nest ToolbarButtons or introduce additional toolbars merely to name individual actions.
- LTR/RTL visual ordering is inherited from Toolbar. Do not add a second RTL navigation system or infer new mirroring rules for Undo/Redo glyphs.

## Lifecycle and concurrency boundary

- Keep one subscribed CommandManager reference per helper.
- On parameter identity change, unsubscribe both observed events from the old instance before attaching to the replacement.
- Marshal notifications with InvokeAsync before calling StateHasChanged.
- Ignore a queued notification whose sender is no longer the active manager or whose component is disposed.
- Unsubscribe all observed events deterministically on Dispose.
- Do not modify CommandManager's core behavior in this issue.

## Implementation parity review checklist

- [x] Three-helper anatomy and parameter inventory matches the source contract.
- [x] Command state matrix includes initial, dirty, save point, undo, redo and reset.
- [x] Light/Dark visual specimens use shared component appearance rather than a new token proposal.
- [x] RTL, icon-only label fallback and inherited Toolbar keyboard ownership are documented.
- [x] Event replacement, renderer dispatch and disposal lifecycle are covered in source and tests.
- [ ] Live application screenshots and browser visual parity are recorded in issue evidence.
- [ ] Final exact-head review and CI are recorded before moving the issue to Review.

## Design decisions

1. Preserve the existing public API. Keep this enhancement internal to rendering/lifecycle.
2. Save invokes OnSave; only the host may set a save point once persistence succeeds.
3. Undo/Redo subscribe to SavePointChanged in addition to CommandExecuted, ensuring Reset() does not leave stale enabled states.
4. Icon-only accessible label uses Text, falling back to Tooltip; consumer localization remains caller-owned.
5. Shared Toolbar/ToolbarButton remain the only owners of keyboard, focus, visual tokens and responsive overflow behavior.
