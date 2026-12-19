# RedoToolbarButton API and asset inventory

**Issue:** [#542](https://github.com/vrassouli/Bluent/issues/542)
**Status:** unreleased v3; additive component-specific contract and verification coverage
**Package:** Bluent.UI.Utilities

| Surface | Source of truth | Ownership / verification |
|---|---|---|
| Component | `src/Bluent.UI.Utilities/ToolbarButtons/RedoToolbarButton.razor` | Existing source; no runtime API change in #542. |
| Direct parameters | `CommandManager`, `Text`, `Tooltip` | Three direct properties; CommandManager is EditorRequired and nullable-annotated. |
| Command state | `Bluent.Core.CommandManager.CanRedo` | CommandManager owns the redo stack and availability predicate. |
| Activation | `CommandManager.Redo()` | RedoToolbarButton delegates; CommandManager owns execution and history mutation. |
| State notifications | `CommandExecuted`, `SavePointChanged` | Helper observes both to refresh normal commands and Reset(). |
| UI composition | `Bluent.UI.Components.ToolbarButton` | Owns button, icon, native disabled semantics and tooltip/name forwarding. |
| Parent navigation | `Bluent.UI.Components.Toolbar` | Owns toolbar semantics, keyboard focus/navigation and RTL visual order. |
| Icon | `FluentIcons.ArrowRedo` | Existing shared Fluent icon definition; no new icon asset. |
| Style / theme | Existing ToolbarButton and Button component styles | No new CSS, token, font, image, animation or JS module. |
| Focused tests | `tests/RegexSampleGeneratorTest/RedoToolbarButtonRenderSemanticsTests.cs` | Independent component state/API/lifecycle regression coverage. |
| Runtime probe | scripts/quality/probe_v3_redotoolbarbutton.mjs | Production-published SSR interactive behavior, accessible name, manager switching, desktop/mobile viewport, browser errors and retained screenshots. |
| Demo | `src/Bluent.UI.Demo.Pages/Pages/Components/RedoToolbarButtons.razor` | Dedicated interactive sample and Persian RTL icon-only specimen. |
| Canonical reference | `docs/v3/components/redo-toolbar-button.md` | This child reference; family details remain in the ToolbarButtons reference. |
| Design | `docs/v3/design/REDOTOOLBARBUTTON-DESIGN-AND-API-CONTRACT.md` | Three editable Penpot boards on page 124. |
| Task Skill | `.agents/skills/bluent-v3-redotoolbarbutton/SKILL.md` | Source-backed implementation and validation constraints. |
| Evidence | `docs/v3/quality/evidence/issue-542/README.md` | Retained task-specific proof and honest coverage limits. |

## Compiled API boundary

The direct parameter surface is unchanged. No new public CLR member, enum, event, service, JavaScript export, CSS token, localization resource, package reference or native asset is introduced by the standalone contract work. The existing source and compiled inventory entries remain the authority for actual CLR shape.

## Dependencies

- ToolbarButtons family contract: Issue #493.
- ToolbarButton and Toolbar keyboard ownership: Issue #522.
- Toolbar parent behavior: Issue #473.
- CommandManager: Bluent.Core.
- The focused test and demo are consumers; they do not alter these dependencies.
