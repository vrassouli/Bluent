# UndoToolbarButton API and asset inventory

**Issue:** [#543](https://github.com/vrassouli/Bluent/issues/543)
**Status:** unreleased v3; additive component-specific contract, demo and verification coverage
**Package:** Bluent.UI.Utilities

| Surface | Source of truth | Ownership / verification |
|---|---|---|
| Component | src/Bluent.UI.Utilities/ToolbarButtons/UndoToolbarButton.razor | Existing v3 family implementation; no product-runtime source change required by #543. |
| Direct parameters | CommandManager, Text, Tooltip | Exactly three direct properties; CommandManager is nullable-annotated and EditorRequired. |
| Command state | Bluent.Core.CommandManager.CanUndo | CommandManager owns the completed-command stack and availability predicate. |
| Activation | CommandManager.Undo() | UndoToolbarButton delegates; CommandManager owns command execution and history mutation. |
| State notifications | CommandExecuted, SavePointChanged | The helper observes both because Reset clears stacks and publishes SavePointChanged. |
| UI composition | Bluent.UI.Components.ToolbarButton | Owns the native button, ArrowUndo icon, disabled semantics, tooltip and accessible-name forwarding. |
| Parent navigation | Bluent.UI.Components.Toolbar | Owns toolbar semantics, keyboard focus/navigation and RTL visual order. |
| Icon | FluentIcons.ArrowUndo | Existing shared Fluent icon definition; no new icon asset. |
| Style / theme | Existing ToolbarButton and Button component styles | No new CSS, token, font, image, animation or JS module. |
| Focused tests | tests/RegexSampleGeneratorTest/UndoToolbarButtonRenderSemanticsTests.cs | Independent component state/API/lifecycle renderer regression coverage. |
| Demo | src/Bluent.UI.Demo.Pages/Pages/Components/UndoToolbarButtons.razor | Dedicated interactive example with save-point, reset, manager replacement and Persian RTL icon-only specimen. |
| Canonical reference | docs/v3/components/undo-toolbar-button.md | Independent child reference; family-level behavior remains in ToolbarButtons reference. |
| Design | docs/v3/design/UNDOTOOLBARBUTTON-DESIGN-AND-API-CONTRACT.md | Three editable Penpot engineering boards on Page 126. |
| Task Skill | .agents/skills/bluent-v3-undotoolbarbutton/SKILL.md | Source-backed implementation and validation constraints. |
| Evidence | docs/v3/quality/evidence/issue-543/README.md | Retained task-specific verification and honest coverage limits. |

## Compiled API boundary

The direct parameter surface remains unchanged. This task introduces no new public CLR member, enum, event, service, JavaScript export, CSS token, localization resource, package reference or native asset. The existing component source and compiled inventory remain authoritative for the actual CLR shape.

## Dependencies

- ToolbarButtons family contract and shared SavePointChanged behavior: Issue #493.
- Independent Redo sibling contract: Issue #542.
- ToolbarButton: Issue #522.
- Parent Toolbar: Issue #473.
- CommandManager: Bluent.Core.
- The focused tests and dedicated demo are consumers; they do not create a second history or extend these dependencies.
