# RedoToolbarButton — Fluent 2 design and API contract

**Issue:** [#542](https://github.com/vrassouli/Bluent/issues/542)
**Epic:** [#416](https://github.com/vrassouli/Bluent/issues/416)
**Status:** unreleased v3 engineering design and implementation contract
**Package:** Bluent.UI.Utilities

## Authoritative editable design

The authoritative editable engineering design is in the owned Penpot file **Bluent v3 Design System**:

- File ID: `b64f6665-c9ab-80b5-8008-c4ac99d9d000`
- Page 124 · RedoToolbarButton anatomy, states & accessibility · #542
- Page ID: `0d68bf3d-d0b1-80ec-8009-1e7abb47400c`
- Board 01 — anatomy and public API: `0d68bf3d-d0b1-80ec-8009-1e7abb7aad63`
- Board 02 — redo availability and lifecycle: `0d68bf3d-d0b1-80ec-8009-1e7abd59dccb`
- Board 03 — accessibility, RTL and inherited themes: `0d68bf3d-d0b1-80ec-8009-1e7ac151091d`

The three boards are editable engineering artifacts. The delegated review is AI-performed; it is not independent human designer sign-off or pixel-diff certification.

## Product intent

RedoToolbarButton is an independent, discoverable contract for one member of the ToolbarButtons utility family. It remains a thin adapter over the existing ToolbarButton and CommandManager types. It does not create a second history, a new Toolbar interaction model or a new visual token family.

## Public API contract

Preserve exactly these direct parameters:

- `CommandManager : CommandManager?` — [Parameter, EditorRequired], required by the editor contract.
- `Text : string?` — optional visible action text.
- `Tooltip : string?` — optional tooltip and icon-only accessible-name fallback.

Keep the existing component name, namespace (`Bluent.UI.Utilities`), package (`Bluent.UI.Utilities`), and `FluentIcons.ArrowRedo` icon. Do not add `CanRedo`, `Disabled`, `OnRedo`, `Command`, appearance, size, keyboard, localization or service parameters.

## State and behavior

| Source state/event | Expected Redo state |
|---|---|
| Null manager or empty redo stack | Native disabled |
| `Undo()` moves a command to the redo stack | Enabled |
| `Redo()` consumes the next redo command | Re-evaluate `CanRedo` |
| `Do(command)` clears the redo stack | Native disabled |
| `Reset()` clears both stacks | Native disabled |

The helper observes `CommandExecuted` and `SavePointChanged`. The latter is required because `CommandManager.Reset()` publishes SavePointChanged and does not publish CommandExecuted.

## Ownership and Fluent 2 mapping

- **RedoToolbarButton:** exposes the existing redo command and derived availability only.
- **ToolbarButton / Button:** native button, action activation, disabled semantics, tooltip/name fallback and focus-visible presentation.
- **Toolbar:** toolbar semantics and accessible name, roving focus, arrow-key navigation and RTL visual order.
- **Host editor:** command history, persistence, command text localization and active-document lifetime.

The button reuses the established ToolbarButton geometry and Fluent Redo icon. It introduces no local border, radius, color, spacing, typography, elevation or motion token. Responsive sizing/overflow and all shared appearance variants remain with Toolbar/ToolbarButton.

## Accessibility and direction

- Visible Text is preferred for naming and discoverability.
- When Text is empty, a non-empty localized Tooltip is passed as ToolbarButton.MenuLabel.
- The helper adds no role, tabindex, aria-pressed, keyboard handler, key listener or separate focus registry.
- The native button remains natively disabled while CanRedo is false.
- Parent Toolbar owns the accessible toolbar name, Tab stop, arrow navigation and direction-aware ordering.
- LTR/RTL preserves DOM and keyboard order. No independent icon mirroring is introduced by this component.

## Lifecycle contract

- Retain one current CommandManager reference.
- On identity change, detach CommandExecuted and SavePointChanged from the prior manager before subscribing to the replacement.
- Marshal state refresh with InvokeAsync before StateHasChanged.
- Ignore stale senders and queued notifications after disposal.
- Unsubscribe idempotently on Dispose.
- Do not change CommandManager's core stack, exception or event semantics in this issue.

## Acceptance checklist

- [x] Public source and direct parameter surface reviewed; three existing parameters are retained.
- [x] Existing #493 source establishes shared family behavior and Reset notifications.
- [x] Three editable Penpot boards document anatomy/API, state transitions, accessibility/RTL and inherited styling.
- [ ] Dedicated Redo renderer regressions pass on the final task head.
- [ ] Dedicated interactive showcase builds and is checked in a real browser.
- [ ] LTR/RTL, desktop/mobile, Light/Dark and inherited keyboard semantics are verified in browser.
- [ ] Forced-colors browser emulation and reduced-motion behavior are verified or explicitly recorded as inherited.
- [ ] Release solution build/test and hosted exact-head PR checks pass.
- [ ] Final AI-performed review record identifies findings, evidence, exact commit and residual limitations.

## Design decisions

1. Preserve the public API and source behavior from the #493 family implementation; do not add helper-specific interaction state.
2. CanRedo remains the single enabled-state source. A host must pass its active document manager.
3. Reset invalidates redo through SavePointChanged; both event subscriptions stay.
4. Tooltip only supplies the fallback name when visible Text is absent; application localization remains consumer-owned.
5. Toolbar and ToolbarButton remain sole owners of keyboard, focus, disabled native semantics, RTL, responsive behavior, theming and motion.
