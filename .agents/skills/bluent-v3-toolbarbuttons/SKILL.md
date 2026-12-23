# Bluent v3 ToolbarButtons — Issue #493 implementation Skill

> **Merged into `bluent-v3` by PR #669 on 2026-12-15** (final PR head `e606415f1b874b22085a6a92a88dd15cea249737`; merge commit `2a07b369136394b62e3f45c578ed3bc3f1bd2acf`). Issue #493 is closed. This is unreleased v3 source integration, not a stable 2.x package or NuGet release. Released 2.x consumers continue to use `docs/components/toolbar-buttons.md` and the existing consumer Skill.

## Sources of truth

- Issue: https://github.com/vrassouli/Bluent/issues/493
- Canonical reference: docs/v3/components/toolbar-buttons.md
- Design/API contract: docs/v3/design/TOOLBAR-BUTTONS-DESIGN-AND-API-CONTRACT.md
- API/asset inventory: docs/v3/design/TOOLBAR-BUTTONS-API-ASSET-INVENTORY.md
- Migration: docs/v3/design/MIGRATION-IMPACT-LEDGER.md, M78
- Penpot: Bluent v3 Design System, file b64f6665-c9ab-80b5-8008-c4ac99d9d000, page 101 · ToolbarButtons · #493 (ef59e0f3-774a-8037-8009-195ca448ae38); boards ef59e0f3-774a-8037-8009-195ca46d63d3, ef59e0f3-774a-8037-8009-195d014e64d7, ef59e0f3-774a-8037-8009-195d07f8010c.
- Source: src/Bluent.UI.Utilities/ToolbarButtons/
- Demo: /components/toolbar-buttons, src/Bluent.UI.Demo.Pages/Pages/Components/ToolbarButtons.razor
- Focused tests: tests/RegexSampleGeneratorTest/ToolbarButtonsRenderSemanticsTests.cs
- Evidence: docs/v3/quality/evidence/issue-493/README.md

## Public contract

Preserve the existing three helpers and their direct parameters exactly:

- SaveToolbarButton: required CommandManager, optional Text, Tooltip, EventCallback OnSave.
- UndoToolbarButton / RedoToolbarButton: editor-required CommandManager?, optional Text, Tooltip.
- Existing icons: FluentIcons.Save, FluentIcons.ArrowUndo, FluentIcons.ArrowRedo.
- No new public parameter, binding, command API, token, JS asset, localization provider or CSS family.

## Required behavior

- Save enablement is CommandManager.HasChanges; its click only invokes OnSave. The host owns persistence and calls SetSavePoint() only after successful persistence.
- Undo/Redo enablement is CanUndo / CanRedo; activation calls the existing Undo() / Redo().
- Each helper subscribes to CommandExecuted and SavePointChanged. Reset raises the latter only, so Undo/Redo must observe it to clear stale enabled states.
- On CommandManager identity replacement, unsubscribe the previous instance before subscribing to the new one.
- Renderer notifications use InvokeAsync before StateHasChanged; ignore stale senders and post-dispose notifications; unsubscribe on Dispose.
- Icon-only accessible label is non-empty Text, else localized Tooltip passed through ToolbarButton.MenuLabel.
- Toolbar remains the sole keyboard/focus/RTL navigation owner. Do not add a local key manager or new overflow/responsive behavior.
- Appearance, color, focus, high contrast and reduced motion remain inherited from shared ToolbarButton/Button tokens and CSS.

## Demo expectations

The showcase must demonstrate:
- A working document with Add edit, Save, Undo and Redo.
- Host-owned successful-save simulation and explicit SetSavePoint().
- Switching between two documents with independent CommandManager instances to verify parameter replacement.
- Persian RTL icon-only buttons with tooltip-based naming.
- A live status message and an exact source-backed usage sample.

Keep /components/toolbars separate; it belongs to the generic Toolbar issue #473.

## Verification

Run from repo root:

~~~powershell
dotnet test tests/RegexSampleGeneratorTest/RegexSampleGeneratorTest.csproj --configuration Release --no-restore --filter FullyQualifiedName~ToolbarButtonsRenderSemanticsTests
dotnet build src/Bluent.UI.Utilities/Bluent.UI.Utilities.csproj --configuration Release --no-restore -warnaserror
dotnet build src/Bluent.UI.Demo.Pages/Bluent.UI.Demo.Pages.csproj --configuration Release --no-restore -warnaserror
python scripts/quality/check_v3_docs_contract.py
python scripts/quality/check_v3_skill_contract.py
python scripts/quality/check_markdown_links.py
python scripts/quality/audit_v3_public_inventory.py --check
dotnet build Bluent.sln --configuration Release --no-restore -warnaserror
dotnet test Bluent.sln --configuration Release --no-build --no-restore
~~~

Also exercise the demo in a real browser in LTR/RTL and Light/Dark, test Tab/arrow/Enter/Space through the owning Toolbar, test manager replacement by switching documents, and retain exact-head runtime evidence. Browser emulation is not native Windows Contrast Themes or spoken assistive-technology evidence.

## Release boundary

PR #669 has already merged this v3 work into bluent-v3 only. Do not merge/cherry-pick it to Dev/main or stable 2.x, change released legacy assets, publish stable NuGet packages or deploy. Project #5 must follow Backlog → Ready → In progress → Review → Done. The 2.x consumer reference stays authoritative until a separate v3 release.
## Post-merge integration status (2026-12-23)

- PR #669 was merged into `bluent-v3` on 2026-12-15. Final PR head: `e606415f1b874b22085a6a92a88dd15cea249737`; merge commit: `2a07b369136394b62e3f45c578ed3bc3f1bd2acf`. Issue #493 closed on 2026-12-15.
- Exact-head hosted checks on the final PR head passed the Release build/tests/five-package validation, Docs, Skills, Public Component Census, Local Package Boundary, Component Lab, Chrome/Edge × Server/WASM, Firefox, WebKit and evidence/source contracts. Three unrelated conditional cells were skipped: AppBusyIndicator, DataPager and HierarchyTreeBrowser. No hosted failure remained.
- `ToolbarButtons` and `Bluent.UI.Utilities` are existing 2.x API/package identities. The v3 integration preserves the three helper component names, namespace, direct parameter names/types, icons and callback ownership; the changes are to event subscription behavior, renderer-dispatch safety, and forwarding the existing Text/Tooltip into `ToolbarButton.MenuLabel`. Existing released 2.x files and docs remain unchanged.
- This is v3-only integration. No stable branch merge, NuGet publication or deployment is implied.