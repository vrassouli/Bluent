# ToolbarButtons — source/API/asset inventory

**Issue #493 · Bluent.UI.Utilities · source snapshot:** v3/issue-493-toolbarbuttons

## Public component inventory

| Public component | Direct parameters | Source |
|---|---|---|
| SaveToolbarButton | CommandManager, Text, Tooltip, OnSave | src/Bluent.UI.Utilities/ToolbarButtons/SaveToolbarButton.razor |
| UndoToolbarButton | CommandManager, Text, Tooltip | src/Bluent.UI.Utilities/ToolbarButtons/UndoToolbarButton.razor |
| RedoToolbarButton | CommandManager, Text, Tooltip | src/Bluent.UI.Utilities/ToolbarButtons/RedoToolbarButton.razor |

No public method or new parameter is introduced by this issue. All helpers retain the existing Bluent.UI.Utilities namespace and Bluent.UI.Utilities package.

## Related source dependencies

| Symbol/asset | Owner | Use |
|---|---|---|
| CommandManager | Bluent.Core | Command history, dirty state, save-point identity and events |
| ICommand | Bluent.Core | Consumer/editor command abstraction |
| ToolbarButton | Bluent.UI | Native action, icon/text presentation, tooltip/menu label, disabled state |
| ToolbarDivider | Bluent.UI | Separates save from history actions |
| Toolbar | Bluent.UI | Toolbar role/name, keyboard navigation, focus order and direction |
| FluentIcons.Save | Bluent.UI icons | Save action |
| FluentIcons.ArrowUndo | Bluent.UI icons | Undo action |
| FluentIcons.ArrowRedo | Bluent.UI icons | Redo action |

No family-owned CSS, JS module, localized resources, theme token or generated asset is required. Existing shared Toolbar/Button CSS and icon assets remain the rendering dependencies.

## Contract details

- SaveToolbarButton.CommandManager is a required non-null CommandManager.
- UndoToolbarButton.CommandManager and RedoToolbarButton.CommandManager retain their editor-required nullable-annotated contract.
- Text and Tooltip are optional nullable strings.
- OnSave is an optional EventCallback.
- Helpers observe CommandExecuted and SavePointChanged, marshal rendering through the Blazor dispatcher, and detach on manager replacement/disposal.
- Icon-only label resolution is Text when non-empty, otherwise Tooltip.

## Consumer/demo/test routes

- Canonical reference: docs/v3/components/toolbar-buttons.md
- Design contract: docs/v3/design/TOOLBAR-BUTTONS-DESIGN-AND-API-CONTRACT.md
- Demo: src/Bluent.UI.Demo.Pages/Pages/Components/ToolbarButtons.razor, route /components/toolbar-buttons
- Renderer tests: tests/RegexSampleGeneratorTest/ToolbarButtonsRenderSemanticsTests.cs
- Task Skill: .agents/skills/bluent-v3-toolbarbuttons/SKILL.md
- Evidence: docs/v3/quality/evidence/issue-493/README.md

## Explicit non-goals

No new generic Toolbar, toolbar item, command manager, command service, save API, undo/redo binding, CSS token, JavaScript interop, storage layer, localization resource system, or keyboard navigation model is introduced. Existing 2.x reference docs/assets remain unchanged.
