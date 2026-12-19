# UndoToolbarButton — Fluent 2 design and API contract

**Issue:** [#543](https://github.com/vrassouli/Bluent/issues/543)
**Epic:** [#416](https://github.com/vrassouli/Bluent/issues/416)
**Status:** unreleased v3 engineering design and implementation contract
**Package:** Bluent.UI.Utilities

## Authoritative editable design

The editable engineering design is in the owned Penpot file **Bluent v3 Design System**:

- File ID: b64f6665-c9ab-80b5-8008-c4ac99d9d000
- Page 126 — UndoToolbarButton anatomy, states & accessibility — 0d68bf3d-d0b1-80ec-8009-1e8ac08116be
- Board 01 — anatomy and public API — 0d68bf3d-d0b1-80ec-8009-1e8af854629d
- Board 02 — availability and lifecycle — 0d68bf3d-d0b1-80ec-8009-1e8afa6fe13c
- Board 03 — accessibility, RTL and inherited themes — 0d68bf3d-d0b1-80ec-8009-1e8aff51ab97

[Open the editable Page 126 in Penpot](https://pixa.akbaramd.ir/#/workspace?team-id=b64f6665-c9ab-80b5-8008-c3c17dfc1705&file-id=b64f6665-c9ab-80b5-8008-c4ac99d9d000&page-id=0d68bf3d-d0b1-80ec-8009-1e8ac08116be&layout=layers).

The boards are AI-authored editable engineering artifacts. They record design intent and implementation constraints; they are not independent human designer sign-off, pixel-diff certification or a claim of final brand approval.

## Product intent

UndoToolbarButton is an independent, discoverable contract for one member of the ToolbarButtons utility family. It remains a thin adapter over the existing ToolbarButton and CommandManager types. It must not add a second history, keyboard model, focus manager or visual token family.

## Public API contract

Preserve exactly these direct parameters:

- CommandManager : CommandManager? — [Parameter, EditorRequired]; the active editor history source.
- Text : string? — optional visible action text.
- Tooltip : string? — optional tooltip and icon-only accessible-name fallback.

Keep the existing component name, namespace (Bluent.UI.Utilities), package (Bluent.UI.Utilities) and FluentIcons.ArrowUndo. Do not add CanUndo, Disabled, OnUndo, Command, Size, Appearance, keyboard, localization or service parameters. Inherited component attributes must not be redeclared as direct parameters.

## State and command behavior

| CommandManager transition | CanUndo | Button contract |
|---|---:|---|
| Null manager / empty completed-command stack | false | Native disabled |
| Do(command) completes | true | Enabled |
| Undo() leaves an older completed command | true | Remains enabled |
| Undo() consumes the last completed command | false | Native disabled |
| SetSavePoint() | unchanged | Does not disable Undo |
| Reset() clears the undo and redo stacks | false | Native disabled after SavePointChanged refresh |

UndoToolbarButton delegates activation to CommandManager.Undo(). It does not own execution, persistence or history.

## Ownership and Fluent 2 mapping

- **UndoToolbarButton:** one Undo action and derived availability only.
- **CommandManager:** command stacks, CanUndo, command execution and history mutation.
- **ToolbarButton / Button:** native button semantics, activation, disabled behavior, tooltip/name fallback, focus-visible and shared sizing/appearance.
- **Toolbar:** toolbar role/name, orientation, roving focus, arrow-key navigation, Home/End, Tab exit and RTL directionality.
- **Host editor:** document state, command construction, persistence, localization and active-manager lifetime.

The helper reuses the established ToolbarButton geometry and Fluent Undo icon. It introduces no local border, radius, color, spacing, typography, elevation, focus ring or motion token. Responsive sizing and overflow remain with Toolbar / ToolbarButton / Overflow.

## Accessibility and direction

- Visible, localized Text is preferred for discoverability and the control name.
- When Text is empty, a meaningful non-empty localized Tooltip is passed through ToolbarButton.MenuLabel.
- The shared ToolbarButton adds the icon-only aria-label fallback only when the caller did not already provide aria-label or aria-labelledby.
- The native button remains disabled while CanUndo is false. Do not simulate disabled state with CSS.
- The helper adds no role, tabindex, aria-pressed, custom key event, or focus registry.
- Toolbar owns visual ordering and keyboard direction. RTL must not reorder the DOM or create a component-specific glyph flip.
- Light/Dark, forced-colors and reduced-motion rules remain inherited from shared components.

## Lifecycle contract

- Keep one current CommandManager reference.
- On reference replacement, unsubscribe both CommandExecuted and SavePointChanged from the previous instance before attaching to the new one.
- Observe both events: Do / Undo / Redo use CommandExecuted; Reset() clears both stacks and only notifies through SavePointChanged.
- Marshal the component refresh through InvokeAsync before StateHasChanged.
- Ignore stale-manager notifications and callbacks after disposal.
- Detach both subscriptions idempotently from Dispose.
- Do not modify CommandManager core event ordering, stack semantics or exception behavior as part of this component task.

## Acceptance checklist

- [x] Existing source/API and family behavior inspected; exactly three direct parameters retained.
- [x] Editable Page 126 contains anatomy/API, state/lifecycle and accessibility/RTL/theme boards.
- [x] Focused renderer regressions cover state transitions, SavePoint, Reset, manager replacement, tooltip naming, disposal and API shape.
- [x] Dedicated InteractiveAuto showcase builds in Release.
- [ ] Published browser probe and retained screenshots/reports complete on final task head.
- [ ] Chrome and Edge interaction, keyboard, RTL, theme and 320px layout evidence complete.
- [ ] Documentation, Skills, inventory and Markdown-link contracts pass on final task head.
- [ ] Release solution build and full test suite pass on final task head.
- [ ] Exact-head hosted CI passes for the PR to bluent-v3.

## Review boundary

Review is AI-performed and must be described as such. Browser forced-colors emulation is not native Windows Contrast Themes, browser accessibility-tree inspection is not spoken screen-reader acceptance, and a design board is not human designer approval or pixel-diff certification.
