# Bluent v3 RedoToolbarButton — Issue #542

> Unreleased v3 component contract. Apply only to Issue #542 and branch `v3/issue-542-redotoolbarbutton`, targeting `bluent-v3`. The released 2.x reference remains `docs/components/toolbar-buttons.md`.

## Sources of truth

- Issue: https://github.com/vrassouli/Bluent/issues/542
- Canonical reference: `docs/v3/components/redo-toolbar-button.md`
- Design/API contract: `docs/v3/design/REDOTOOLBARBUTTON-DESIGN-AND-API-CONTRACT.md`
- API/asset inventory: `docs/v3/design/REDOTOOLBARBUTTON-API-ASSET-INVENTORY.md`
- Family contract: `docs/v3/components/toolbar-buttons.md`
- Parent ToolbarButton: `docs/v3/components/toolbar-button.md`
- Parent Toolbar: `docs/v3/components/toolbar.md`
- Migration: M106 in `docs/v3/design/MIGRATION-IMPACT-LEDGER.md`
- Penpot: Bluent v3 Design System, page 124, ID `0d68bf3d-d0b1-80ec-8009-1e7abb47400c`; boards `0d68bf3d-d0b1-80ec-8009-1e7abb7aad63`, `0d68bf3d-d0b1-80ec-8009-1e7abd59dccb`, `0d68bf3d-d0b1-80ec-8009-1e7ac151091d`.
- Source: `src/Bluent.UI.Utilities/ToolbarButtons/RedoToolbarButton.razor`
- Demo: `/components/redo-toolbar-buttons`; source `src/Bluent.UI.Demo.Pages/Pages/Components/RedoToolbarButtons.razor`
- Focused tests: `tests/RegexSampleGeneratorTest/RedoToolbarButtonRenderSemanticsTests.cs`
- Production browser probe: scripts/quality/probe_v3_redotoolbarbutton.mjs; retained runtime evidence under docs/v3/quality/evidence/issue-542/runtime/.

## Non-negotiable API and behavior

- Preserve exactly three direct parameters: required `CommandManager : CommandManager?`, optional `Text : string?`, optional `Tooltip : string?`.
- Keep namespace/package `Bluent.UI.Utilities`, and `FluentIcons.ArrowRedo`.
- `CanRedo` is derived only from the active manager. Null/no manager is disabled; no local redo state is permitted.
- Activation delegates to `CommandManager.Redo()`.
- Subscribe to both `CommandExecuted` and `SavePointChanged`; Reset publishes the latter.
- On manager identity replacement, unsubscribe old before subscribing new. Ignore stale senders.
- Use `InvokeAsync` before `StateHasChanged`; suppress late renderer callbacks after disposal; unsubscribe on Dispose.
- Tooltip is only the accessible-name fallback when visible Text is omitted.
- Do not add a local role, tabindex, keyboard handlers, focus manager, token, CSS, JS, localization provider, service, enum or public API.
- Toolbar owns navigation/focus/RTL ordering. ToolbarButton/Button own native activation, disabled semantics, theme and focus-visible presentation. Host owns history and persistence.

## Demo expectations

- A real editor-like playground starts with Redo disabled.
- Add a command, Undo it and show Redo enabled; activate Redo and show it disabled when no further redo exists.
- New command and Reset clear redo availability.
- Switching document supplies a different CommandManager and proves the helper follows the new instance.
- Include an icon-only Persian RTL sample with a meaningful tooltip.
- Preserve default host Light/Dark styling and narrow viewport reflow; don't add component-private visual rules.

## Verification

From repository root:

~~~powershell
dotnet test tests/RegexSampleGeneratorTest/RegexSampleGeneratorTest.csproj -c Release --no-restore --filter FullyQualifiedName~RedoToolbarButtonRenderSemanticsTests
dotnet build src/Bluent.UI.Utilities/Bluent.UI.Utilities.csproj -c Release --no-restore -warnaserror
dotnet build src/Bluent.UI.Demo.Pages/Bluent.UI.Demo.Pages.csproj -c Release --no-restore -warnaserror
python scripts/quality/check_v3_docs_contract.py
python scripts/quality/check_v3_skill_contract.py
python scripts/quality/check_markdown_links.py
python scripts/quality/audit_v3_public_inventory.py --check
dotnet build Bluent.sln -c Release --no-restore -warnaserror
dotnet test Bluent.sln -c Release --no-build
~~~

Run the focused script against a Release-published SSR host, for example: node scripts/quality/probe_v3_redotoolbarbutton.mjs https://localhost:7181/components/redo-toolbar-buttons, with BLUENT_V3_BROWSER_PATH set to Chrome or Edge. The probe retains a JSON report and desktop/mobile screenshots. It checks enabled/disabled transitions, manager replacement, Text/Tooltip naming, LTR/RTL ArrowLeft/ArrowRight, Home/End, Space, roving Tab stop, focus-visible ring, Light/Dark focus tokens, forced-colors and reduced-motion browser emulation, and 320px reflow. Run the broader Chrome/Edge × WebAssembly/InteractiveServer matrix when available. Distinguish browser forced-colors emulation from native OS contrast themes and browser accessibility-tree inspection from spoken screen-reader output. Do not claim tests that were not run.

## Review boundary

Keep all changes on `v3/issue-542-redotoolbarbutton` from `bluent-v3`; PR targets `bluent-v3`. Never merge/publish/deploy to `Dev`, `main`, stable/v2.x or NuGet. Move Project #5 only through the actual Status field. Review requires a PR, retained evidence and exact-head CI. Done requires accepted merge into `bluent-v3`.
