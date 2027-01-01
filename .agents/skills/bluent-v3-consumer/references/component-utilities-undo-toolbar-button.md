# Undo Toolbar Button — Bluent 3.0.0 consumer reference

> Contract baseline: v3.0.0 (1886403f11e4c547d9b394b0d269e743c15f3dd5).
> API tables are generated from the compiled public-contract snapshot.

## UndoToolbarButton

- Package: Bluent.UI.Utilities
- Namespace: Bluent.UI.Utilities
- CLR type: Bluent.UI.Utilities.UndoToolbarButton
- Family: ToolbarButtons
- Demo route: /components/undo-toolbar-buttons
- Consumer role: nested-child
- Parent component: Toolbar
- Composition: UndoToolbarButton is a specialized Toolbar action.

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

UndoToolbarButton exposes the Undo operation of an editor's existing command history. It is a thin adapter over ToolbarButton and Bluent.Core.CommandManager; it does not create, persist or duplicate command history.

- CommandManager owns the completed-command stack and CanUndo.
- UndoToolbarButton reflects CanUndo through the native disabled state and invokes CommandManager.Undo() when activated.
- The parent Toolbar owns toolbar naming, roving focus, arrow-key navigation and direction-aware ordering.
- ToolbarButton / Button own native button activation, disabled semantics, tooltip presentation and focus-visible behavior.
- The host editor owns command creation, persistence, localization and active-document / command-manager lifetime.
## State and activation

| CommandManager state / event | Expected Undo state |
|---|---|
| Null manager or empty completed-command stack | Native disabled |
| Do(command) completes a command | Enabled |
| Undo() removes the newest command while older completed commands remain | Enabled |
| Undo() consumes the last completed command | Native disabled |
| SetSavePoint() records a save point | Unchanged; completed history remains undoable |
| Reset() clears both stacks | Native disabled |

Activation calls the existing CommandManager.Undo(); the helper does not execute the command itself. CommandManager raises CommandExecuted for normal command changes. Reset() clears the undo and redo stacks and raises SavePointChanged (not CommandExecuted), so the component observes both events to avoid a stale enabled state.
## Composition

Place the component inside the existing Toolbar and pass the editor's active manager:

~~~razor
@using Bluent.Core
@using Bluent.UI.Utilities

<Toolbar aria-label="Document edit actions">
    <UndoToolbarButton CommandManager="@Commands"
                       Text="Undo"
                       Tooltip="Undo last edit" />
</Toolbar>
~~~

The editor may replace the manager when the active document changes. UndoToolbarButton detaches both event handlers from the previous manager before subscribing to the replacement.
## Accessibility, keyboard and RTL

- Prefer a visible, localized Text value.
- For an icon-only action, provide a meaningful, localized, non-empty Tooltip; when Text is absent it is forwarded through ToolbarButton.MenuLabel as the accessible-name fallback.
- Toolbar owns the toolbar role/name, single Tab stop, arrow-key movement, Home/End behavior and direction-aware visual ordering.
- Button supplies native Enter/Space activation and native disabled behavior. The helper adds no role, tabindex, key handler, focus manager or duplicate ARIA state.
- RTL affects visual ordering through the parent Toolbar; DOM and keyboard ownership remain with Toolbar. The helper does not introduce a private icon-mirroring rule.
- Light/Dark themes, focus-visible treatment, forced-colors and reduced-motion behavior are inherited from shared components. No private CSS, token or animation is introduced.
## Lifecycle

- Retain one current CommandManager reference.
- On manager identity change, detach CommandExecuted and SavePointChanged from the old instance before subscribing to the new one.
- Marshal UI refresh through InvokeAsync before calling StateHasChanged.
- Ignore stale senders and queued callbacks after disposal.
- Unsubscribe idempotently on Dispose.
