# Toolbar Buttons — Bluent 3.0.0 consumer reference

> Contract baseline: v3.0.0 (1886403f11e4c547d9b394b0d269e743c15f3dd5).
> API tables are generated from the compiled public-contract snapshot.

## SaveToolbarButton

- Package: Bluent.UI.Utilities
- Namespace: Bluent.UI.Utilities
- CLR type: Bluent.UI.Utilities.SaveToolbarButton
- Family: ToolbarButtons
- Demo route: /components/toolbar-buttons
- Consumer role: nested-child
- Parent component: Toolbar
- Composition: SaveToolbarButton is a specialized Toolbar action.

### Direct parameters

| Name | CLR type | Kind | EditorRequired | Default |
|---|---|---|---:|---|
| CommandManager | Bluent.Core.CommandManager | parameter | Yes | Required |
| OnSave | Microsoft.AspNetCore.Components.EventCallback | event-callback | No | Not explicitly initialized in source |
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

SaveToolbarButton, UndoToolbarButton, and RedoToolbarButton are small adapters over Bluent ToolbarButton and an application-owned Bluent.Core.CommandManager.

- CommandManager owns command history, save-point identity and the derived HasChanges, CanUndo and CanRedo states.
- The helpers expose those states and invoke the existing save/undo/redo action. They do not create another history, persist application data, or decide when a save point is committed.
- The parent Toolbar owns roving focus and arrow-key navigation. ToolbarButton / Button own native button activation, disabled semantics, tooltip presentation and focus styling.
- The application owns localized command text and tooltips, persistence, and the point at which a successful save is committed.
## State and activation

- Save is enabled only while CommandManager.HasChanges is true. Clicking it invokes OnSave; the helper does not call SetSavePoint() or Reset().
- Undo is enabled from CommandManager.CanUndo and invokes CommandManager.Undo().
- Redo is enabled from CommandManager.CanRedo and invokes CommandManager.Redo().
- Each helper observes CommandExecuted and SavePointChanged. The latter matters because CommandManager.Reset() clears both history stacks and publishes SavePointChanged rather than CommandExecuted.
- After a consumer parameter change replaces the CommandManager instance, the previous event handlers are detached before the new instance is observed.
- Event-driven rendering is marshalled through the Blazor component dispatcher. A late notification during renderer disposal is ignored, and all active subscriptions are removed by Dispose().

### Save-point ownership

A typical host callback first persists its document and then records its new save point:

~~~razor
<SaveToolbarButton CommandManager="@Commands"
                   Text="Save"
                   Tooltip="Save document"
                   OnSave="SaveAsync" />
~~~

~~~csharp
private async Task SaveAsync()
{
    await documentStore.SaveAsync(Document);
    Commands.SetSavePoint();
}
~~~

The save point must be recorded only after the host's save operation succeeds. The helper deliberately does not assume a persistence mechanism or silently mark failed saves as clean.
## Composition

~~~razor
<Toolbar aria-label="Document actions">
    <SaveToolbarButton CommandManager="@Commands"
                       Text="Save"
                       Tooltip="Save document"
                       OnSave="SaveAsync" />
    <ToolbarDivider />
    <UndoToolbarButton CommandManager="@Commands"
                       Text="Undo"
                       Tooltip="Undo last edit" />
    <RedoToolbarButton CommandManager="@Commands"
                       Text="Redo"
                       Tooltip="Redo last edit" />
</Toolbar>
~~~

Use the same CommandManager instance that records the editor's commands. Pass the active document's manager when switching between documents; the helpers switch event subscriptions when that parameter identity changes.
## Accessibility, RTL and themes

- Prefer a visible, localized Text label.
- For icon-only actions, provide a meaningful localized Tooltip. When Text is empty, the helper passes Tooltip through ToolbarButton.MenuLabel, which supplies the contextual button/menu accessible-name fallback.
- The icon itself is not a substitute for a name. Avoid empty text and tooltip values for icon-only actions.
- Toolbar owns keyboard traversal and direction-aware visual ordering. Do not add a second helper-level arrow-key manager.
- The icons represent semantic Save, Undo and Redo actions. The helpers add no new mirroring policy; directional glyph behavior follows the shared icon and host direction rules.
- Appearance, focus-visible treatment, disabled state, dark theme, forced-colors behavior and reduced-motion behavior are inherited from the existing Bluent toolbar/button implementation. This family adds no component-specific colors or motion.
## Migration and compatibility

This change is source-compatible for consumers of the existing three components. Direct parameter names and types, icons, callback ownership, and command methods remain unchanged. The observable correctness improvements are:

1. Undo and Redo now refresh after SavePointChanged, so CommandManager.Reset() immediately disables both actions.
2. Icon-only helpers use the localized Tooltip as their MenuLabel fallback when Text is omitted.
3. Command notifications are renderer-dispatched, stale manager events are ignored after replacement, and subscriptions are detached on disposal.
