# ToolbarButtons

> **Bluent v3 · Issue #493 · unreleased.** This reference describes the isolated bluent-v3 implementation. The existing [2.x ToolbarButtons reference](../../components/toolbar-buttons.md) remains authoritative for released consumers.

## Purpose and ownership

SaveToolbarButton, UndoToolbarButton, and RedoToolbarButton are small adapters over Bluent ToolbarButton and an application-owned Bluent.Core.CommandManager.

- CommandManager owns command history, save-point identity and the derived HasChanges, CanUndo and CanRedo states.
- The helpers expose those states and invoke the existing save/undo/redo action. They do not create another history, persist application data, or decide when a save point is committed.
- The parent Toolbar owns roving focus and arrow-key navigation. ToolbarButton / Button own native button activation, disabled semantics, tooltip presentation and focus styling.
- The application owns localized command text and tooltips, persistence, and the point at which a successful save is committed.

## Package and namespace

- Package: Bluent.UI.Utilities
- Namespace: Bluent.UI.Utilities
- Main component dependency: Bluent.UI
- Related command type: Bluent.Core.CommandManager

Import Bluent.UI.Utilities and Bluent.Core in consumer Razor files.

## Public API

The v3 implementation preserves the direct parameter surface.

| Component | Direct parameter | Type | Contract |
|---|---|---|---|
| SaveToolbarButton | CommandManager | CommandManager (required) | Shared command manager; required. |
| | Text | string? | Optional visible label. |
| | Tooltip | string? | Optional localized tooltip and icon-only accessible-label fallback. |
| | OnSave | EventCallback | Application-owned save callback. |
| UndoToolbarButton | CommandManager | CommandManager? (required) | Shared command manager; required by the editor contract. |
| | Text | string? | Optional visible label. |
| | Tooltip | string? | Optional localized tooltip and icon-only accessible-label fallback. |
| RedoToolbarButton | CommandManager | CommandManager? (required) | Shared command manager; required by the editor contract. |
| | Text | string? | Optional visible label. |
| | Tooltip | string? | Optional localized tooltip and icon-only accessible-label fallback. |

No new public parameter, event, callback, service, CSS token or JavaScript API is introduced.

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

The dedicated [ToolbarButtons showcase](../../../src/Bluent.UI.Demo.Pages/Pages/Components/ToolbarButtons.razor) includes a working document editor, separate document histories, a save-point transition and a Persian RTL icon-only example.

## Migration and compatibility

This change is source-compatible for consumers of the existing three components. Direct parameter names and types, icons, callback ownership, and command methods remain unchanged. The observable correctness improvements are:

1. Undo and Redo now refresh after SavePointChanged, so CommandManager.Reset() immediately disables both actions.
2. Icon-only helpers use the localized Tooltip as their MenuLabel fallback when Text is omitted.
3. Command notifications are renderer-dispatched, stale manager events are ignored after replacement, and subscriptions are detached on disposal.

The old 2.x reference and assets are not edited. See migration entry M78 in the [v3 migration impact ledger](../design/MIGRATION-IMPACT-LEDGER.md).

## Source and verification

- Components: src/Bluent.UI.Utilities/ToolbarButtons/
- Renderer tests: tests/RegexSampleGeneratorTest/ToolbarButtonsRenderSemanticsTests.cs
- Demo: src/Bluent.UI.Demo.Pages/Pages/Components/ToolbarButtons.razor
- Design: [ToolbarButtons design/API contract](../design/TOOLBAR-BUTTONS-DESIGN-AND-API-CONTRACT.md)
- Full API/asset census: [ToolbarButtons API and asset inventory](../design/TOOLBAR-BUTTONS-API-ASSET-INVENTORY.md)
- Retained results and limitations: [Issue #493 evidence](../quality/evidence/issue-493/README.md)

This component reference makes no blanket WCAG claim and does not imply native Windows Contrast Themes or spoken screen-reader output were tested unless those exact results are recorded in the evidence file.

## Independent component references

The family behavior is documented here; each member also has a focused API and acceptance reference:

- [UndoToolbarButton](undo-toolbar-button.md) - Issue #543.
- [RedoToolbarButton](redo-toolbar-button.md) - Issue #542.
