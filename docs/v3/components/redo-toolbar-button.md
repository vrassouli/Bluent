# RedoToolbarButton

> **Bluent v3 · Issue #542 · unreleased.** This reference describes the isolated `bluent-v3` implementation. For released 2.x consumers, use the existing [ToolbarButtons reference](../../components/toolbar-buttons.md).

## Purpose and ownership

`RedoToolbarButton` exposes the Redo operation of an editor's existing command history. It is a thin adapter over `ToolbarButton` and `Bluent.Core.CommandManager`; it does not own or duplicate command history.

- `CommandManager` owns the redo stack and the `CanRedo` state.
- `RedoToolbarButton` reflects `CanRedo` through its native disabled state and invokes `CommandManager.Redo()` when activated.
- The parent `Toolbar` owns toolbar naming, roving focus, arrow-key navigation and direction-aware ordering.
- `ToolbarButton` / `Button` own native button activation, disabled semantics, tooltip presentation and focus-visible treatment.
- The host application owns command creation, persistence, localization and document-specific command-manager lifetime.

## Package and namespace

- Package: `Bluent.UI.Utilities`
- Namespace: `Bluent.UI.Utilities`
- Related package: `Bluent.UI`
- Related type: `Bluent.Core.CommandManager`

Import `Bluent.Core` and `Bluent.UI.Utilities` in a consumer Razor file.

## Public API

The component retains exactly these direct parameters:

| Parameter | Type | Required | Contract |
|---|---|---:|---|
| `CommandManager` | `CommandManager?` | Yes | The command manager that owns the editor's history. It is nullable-annotated for the existing component contract; consumers must supply the active manager. |
| `Text` | `string?` | No | Optional visible action text. |
| `Tooltip` | `string?` | No | Optional localized tooltip and icon-only accessible-name fallback. |

No `Disabled`, `CanRedo`, `Command`, `Size`, `Appearance`, callback, keyboard, localization-provider or service API is added. The helper's public parameter names, types, defaults, component name, namespace, package and icon remain compatible.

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

## Demo and verification

The focused showcase at `/components/redo-toolbar-buttons` demonstrates the enabled/disabled transition, Undo then Redo, reset behavior, manager replacement by switching documents, and a Persian RTL icon-only example. The family showcase at `/components/toolbar-buttons` remains the broader Save/Undo/Redo example.

- Component source: `src/Bluent.UI.Utilities/ToolbarButtons/RedoToolbarButton.razor`
- Focused renderer tests: `tests/RegexSampleGeneratorTest/RedoToolbarButtonRenderSemanticsTests.cs`
- Production Edge browser probe: scripts/quality/probe_v3_redotoolbarbutton.mjs; retained report and screenshots: ../quality/evidence/issue-542/runtime/.
- Demo: `src/Bluent.UI.Demo.Pages/Pages/Components/RedoToolbarButtons.razor`
- Design/API contract: [RedoToolbarButton design and API contract](../design/REDOTOOLBARBUTTON-DESIGN-AND-API-CONTRACT.md)
- API/asset inventory: [RedoToolbarButton API and asset inventory](../design/REDOTOOLBARBUTTON-API-ASSET-INVENTORY.md)
- Migration: M105 in the [v3 migration impact ledger](../design/MIGRATION-IMPACT-LEDGER.md)
- Evidence and review: [Issue #542 evidence](../quality/evidence/issue-542/README.md)

This reference does not make a blanket WCAG conformance claim. Browser-emulated forced-colors and browser accessibility-tree inspection are not equivalent to native OS contrast-theme or spoken assistive-technology acceptance.
