# Bluent v3 UndoToolbarButton — Issue #543 implementation Skill

> Unreleased v3 work only. This Skill applies to Issue #543 on v3/issue-543-undotoolbarbutton, targeting bluent-v3. It is not a released consumer API. Existing 2.x documentation and package behavior remain authoritative for released consumers.

## Sources of truth

- Issue: https://github.com/vrassouli/Bluent/issues/543
- Canonical reference: docs/v3/components/undo-toolbar-button.md
- Design/API contract: docs/v3/design/UNDOTOOLBARBUTTON-DESIGN-AND-API-CONTRACT.md
- API/asset inventory: docs/v3/design/UNDOTOOLBARBUTTON-API-ASSET-INVENTORY.md
- Migration: docs/v3/design/MIGRATION-IMPACT-LEDGER.md, M107
- Evidence: docs/v3/quality/evidence/issue-543/README.md
- Review: docs/v3/quality/reviews/issue-543.md
- Owned Penpot file: Bluent v3 Design System, Page 126; exact board IDs are recorded in the design/API contract.
- Component: src/Bluent.UI.Utilities/ToolbarButtons/UndoToolbarButton.razor
- Related state owner: src/Bluent.Core/CommandManager.cs
- UI owners: src/Bluent.UI/Components/ToolbarComponent/ToolbarButton.cs, Toolbar.razor
- Demo: /components/undo-toolbar-buttons, src/Bluent.UI.Demo.Pages/Pages/Components/UndoToolbarButtons.razor
- Tests: tests/RegexSampleGeneratorTest/UndoToolbarButtonRenderSemanticsTests.cs

## Public API and behavior

Preserve exactly these three direct nullable parameters:

- CommandManager : CommandManager? — [Parameter, EditorRequired].
- Text : string?.
- Tooltip : string?.

Keep namespace/package Bluent.UI.Utilities and icon FluentIcons.ArrowUndo. Do not add CanUndo, Disabled, OnUndo, Command, Size, Appearance, keyboard, localization-provider or service API. Do not duplicate inherited base parameters.

CommandManager.CanUndo is the single source of truth. Delegate activation to CommandManager.Undo(). Preserve native disabled semantics by passing disabled to the shared ToolbarButton. The helper observes both CommandExecuted and SavePointChanged: SetSavePoint does not remove Undo history, while Reset clears stacks and publishes SavePointChanged rather than CommandExecuted.

On manager replacement detach both subscriptions from the old instance before subscribing to the new one. Dispatch refresh using InvokeAsync before StateHasChanged; ignore stale senders and callbacks after disposal; dispose both subscriptions idempotently.

## Ownership boundaries

- CommandManager owns history, CanUndo and Undo execution.
- ToolbarButton / Button own native button semantics, activation, tooltip/name fallback, disabled state, focus-visible and shared styling.
- Toolbar owns semantics, roving focus, keyboard navigation, Home/End, Tab exit and RTL ordering.
- The host editor owns command construction, persistence, localization and active document lifetime.

Never introduce a parallel keyboard handler, focus manager, role, tabindex, independent aria state, CSS/token, icon/font asset, package, service or JS module.

Visible Text is preferred. For icon-only use, supply a meaningful localized non-empty Tooltip; the existing ToolbarButton MenuLabel fallback supplies an accessible name unless the caller already supplies ARIA naming.

## Browser probe and CI
- Production runner: scripts/quality/run_v3_undotoolbarbutton.ps1 -Browser Edge and -Browser Chrome.
- CDP probe: scripts/quality/probe_v3_undotoolbarbutton.mjs; launches a uniquely named temporary Chromium profile, tests the production-published SSR host, and retains JSON plus desktop/320px screenshots under docs/v3/quality/evidence/issue-543/runtime/.
- The v3 compatibility workflow includes the undotoolbarbutton-543 Chrome/Edge matrix for pull requests from this task branch. It uploads reports and screenshots even on failure.
- Browser test scope and limitations are recorded in the evidence README; do not overstate InteractiveAuto as separately forced WebAssembly and InteractiveServer coverage.
## Verification

Run from the repository root:

~~~powershell
dotnet test tests/RegexSampleGeneratorTest/RegexSampleGeneratorTest.csproj --configuration Release --no-restore --filter FullyQualifiedName~UndoToolbarButtonRenderSemanticsTests
dotnet build src/Bluent.UI.Utilities/Bluent.UI.Utilities.csproj --configuration Release --no-restore -warnaserror
dotnet build src/Bluent.UI.Demo.Pages/Bluent.UI.Demo.Pages.csproj --configuration Release --no-restore -warnaserror
python scripts/quality/check_v3_docs_contract.py
python scripts/quality/check_v3_skill_contract.py
python scripts/quality/check_markdown_links.py
python scripts/quality/audit_v3_public_inventory.py --check
dotnet build Bluent.sln --configuration Release --no-restore -warnaserror
dotnet test Bluent.sln --configuration Release --no-build --no-restore
~~~

For runtime acceptance, exercise the dedicated showcase in Chrome and Edge and record the actual host/render mode. Cover empty and populated history, save-point preserving availability, Undo and Reset, independent-manager switching, native disabled semantics, a localized Persian RTL icon-only action, keyboard Tab/Enter/Space and parent Toolbar focus ownership, Light/Dark, browser-emulated forced-colors/reduced-motion and 320px horizontal overflow. Retain exact-head JSON reports and screenshots. Do not claim native Windows Contrast Themes or spoken screen-reader validation unless actually performed.

## Release boundary

All work stays on v3/issue-543-undotoolbarbutton; PR base is bluent-v3 only. Never merge/cherry-pick to Dev/main/stable/2.x, publish stable NuGet packages or deploy. Project #5 must follow Backlog → Ready → In progress → Review → Done. Review requires a reviewable PR and exact-head evidence; Done requires accepted merge into bluent-v3 and issue closure. AI review and design evidence must be labelled honestly; never claim a human designer/reviewer signed off.
