# Redo Toolbar Button — Bluent 3.0.0 consumer reference

> Contract baseline: v3.0.0 (1886403f11e4c547d9b394b0d269e743c15f3dd5).
> API tables are generated from the compiled public-contract snapshot.

## RedoToolbarButton

- Package: Bluent.UI.Utilities
- Namespace: Bluent.UI.Utilities
- CLR type: Bluent.UI.Utilities.RedoToolbarButton
- Family: ToolbarButtons
- Demo route: /components/redo-toolbar-buttons
- Consumer role: nested-child
- Parent component: Toolbar
- Composition: RedoToolbarButton is a specialized Toolbar action.

### Direct parameters

| Name | CLR type | Kind | EditorRequired | Default |
|---|---|---|---:|---|
| CommandManager | Bluent.Core.CommandManager | parameter | Yes | Required |
| Text | String | parameter | No | Not explicitly initialized in source |
| Tooltip | String | parameter | No | Not explicitly initialized in source |
### Inherited Bluent and framework parameters

None recorded in the compiled contract.
### Cascading parameters (not consumer-settable)

None recorded in the compiled contract.
### Declared public CLR methods

These are public CLR declarations, not automatically supported consumer operations. Call only methods documented as consumer-callable.

- Dispose():Void | generic=0

### Defaults and content slots

Defaults shown in the API tables are source declaration initializers. When no initializer is shown, the default is not inferred. RenderFragment parameters are Razor content slots; cascading parameters are supplied by the owning parent and are not consumer-settable.

# Curated consumer guidance

## Purpose and ownership

`RedoToolbarButton` exposes the Redo operation of an editor's existing command history. It is a thin adapter over `ToolbarButton` and `Bluent.Core.CommandManager`; it does not own or duplicate command history.

- `CommandManager` owns the redo stack and the `CanRedo` state.
- `RedoToolbarButton` reflects `CanRedo` through its native disabled state and invokes `CommandManager.Redo()` when activated.
- The parent `Toolbar` owns toolbar naming, roving focus, arrow-key navigation and direction-aware ordering.
- `ToolbarButton` / `Button` own native button activation, disabled semantics, tooltip presentation and focus-visible treatment.
- The host application owns command creation, persistence, localization and document-specific command-manager lifetime.
## State and activation

- With no active manager, or when `CommandManager.CanRedo` is false, the action is disabled.
- After an Undo places a command on the redo stack, `CanRedo` becomes true and the action becomes enabled.
- Activation calls the existing `CommandManager.Redo()`; the helper does not perform command work itself.
- A new `Do(command)` clears the redo stack, so the action becomes disabled.
- `Redo()` publishes `CommandExecuted`; `Reset()` clears the history and publishes `SavePointChanged`. The component observes both events so the disabled state cannot remain stale after reset.
- Replacing the `CommandManager` parameter detaches both subscriptions from the previous instance before attaching to the new one.
- Notifications are marshalled through the Blazor dispatcher. Stale senders and notifications after disposal are ignored; `Dispose()` removes subscriptions.
## Composition

Place the component inside the existing Toolbar; use the same manager that records the editor's commands:

~~~razor
@using Bluent.Core
@using Bluent.UI.Utilities

<Toolbar aria-label="Document history actions">
    <UndoToolbarButton CommandManager="@Commands" Text="Undo" Tooltip="Undo last edit" />
    <RedoToolbarButton CommandManager="@Commands" Text="Redo" Tooltip="Redo last edit" />
</Toolbar>
~~~

The component does not create a command manager, persist a document, or add a second history stack. The parent editor passes its active document's manager and may replace that parameter when the active document changes.
## Accessibility, keyboard and RTL

- Prefer a visible, localized `Text` value.
- For an icon-only action, provide a meaningful, localized, non-empty `Tooltip`. When `Text` is absent, the component forwards the tooltip through `ToolbarButton.MenuLabel` as the accessible-name fallback.
- The icon is not a substitute for a name. The host remains responsible for localized text.
- `Toolbar` owns the toolbar role/name, Tab stop, arrow-key movement and direction-aware visual ordering. The helper adds no `tabindex`, role, keyboard handler or focus manager.
- Native Button behavior supplies Enter/Space activation and the disabled state; the helper does not simulate disabled state with styling.
- Light/Dark themes, focus-visible, forced-colors and reduced-motion behavior are inherited from shared components. No private token, CSS rule or animation is introduced.
- RTL changes visual placement through the parent Toolbar; DOM and keyboard order remain owned by Toolbar. Do not invent a separate arrow-glyph mirroring rule.
