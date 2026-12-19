# UndoToolbarButton

> **Bluent v3 · Issue #543 · unreleased.** This reference describes the isolated v3 implementation and independent consumer contract. For released 2.x consumers, the existing [ToolbarButtons reference](../../components/toolbar-buttons.md) remains authoritative.

## Purpose and ownership

UndoToolbarButton exposes the Undo operation of an editor's existing command history. It is a thin adapter over ToolbarButton and Bluent.Core.CommandManager; it does not create, persist or duplicate command history.

- CommandManager owns the completed-command stack and CanUndo.
- UndoToolbarButton reflects CanUndo through the native disabled state and invokes CommandManager.Undo() when activated.
- The parent Toolbar owns toolbar naming, roving focus, arrow-key navigation and direction-aware ordering.
- ToolbarButton / Button own native button activation, disabled semantics, tooltip presentation and focus-visible behavior.
- The host editor owns command creation, persistence, localization and active-document / command-manager lifetime.

## Package and namespace

- Package: Bluent.UI.Utilities
- Namespace: Bluent.UI.Utilities
- Related package: Bluent.UI
- Related type: Bluent.Core.CommandManager

Import Bluent.Core and Bluent.UI.Utilities in a consumer Razor file.

## Public API

The component retains exactly these direct parameters:

| Parameter | Type | Required | Contract |
|---|---|---:|---|
| CommandManager | CommandManager? | Yes | The active editor's command manager. It is nullable-annotated for source compatibility and marked EditorRequired; consumers must supply the active instance. |
| Text | string? | No | Optional visible action label. |
| Tooltip | string? | No | Optional tooltip and icon-only accessible-name fallback. |

The component remains in Bluent.UI.Utilities and uses the existing FluentIcons.ArrowUndo glyph. It adds no CanUndo, Disabled, Command, Size, Appearance, callback, keyboard, localization-provider or service parameter. Inherited attributes and visual behavior continue to be provided by ToolbarButton.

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
- Do not change CommandManager stack, exception or event semantics in this issue.

## Demo and verification

The dedicated showcase at /components/undo-toolbar-buttons demonstrates:
- Empty history and native disabled state.
- Adding one or more edits and undoing the latest command.
- A save-point operation that leaves Undo available.
- Reset, including the SavePointChanged refresh path.
- Switching between independent document CommandManager instances.
- Persian RTL icon-only naming through the localized Tooltip fallback.

Related implementation and evidence:

- Component source: src/Bluent.UI.Utilities/ToolbarButtons/UndoToolbarButton.razor
- Focused renderer tests: tests/RegexSampleGeneratorTest/UndoToolbarButtonRenderSemanticsTests.cs
- Demo: src/Bluent.UI.Demo.Pages/Pages/Components/UndoToolbarButtons.razor
- Design/API contract: [UndoToolbarButton design and API contract](../design/UNDOTOOLBARBUTTON-DESIGN-AND-API-CONTRACT.md)
- API/asset inventory: [UndoToolbarButton API and asset inventory](../design/UNDOTOOLBARBUTTON-API-ASSET-INVENTORY.md)
- Migration: M106 in the [v3 migration impact ledger](../design/MIGRATION-IMPACT-LEDGER.md)
- Evidence and review: [Issue #543 evidence](../quality/evidence/issue-543/README.md)

This reference does not make a blanket WCAG conformance claim. Browser-emulated forced-colors and browser accessibility-tree inspection are not equivalent to native OS contrast-theme or spoken assistive-technology acceptance.
