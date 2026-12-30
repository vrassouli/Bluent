# Bluent v3 DockPanel — Issue #482 task Skill

> **Implementation, delegated AI review, local browser acceptance and exact-head hosted CI complete. PR #646 targets `bluent-v3`; this v3 work remains unreleased.**

This Skill applies only to the isolated v3 task branch v3/issue-482-dockpanel targeting bluent-v3. It is not the released 2.x consumer API. Keep stable 2.x docs/assets/packages untouched.

## Sources of truth

1. Issue: https://github.com/vrassouli/Bluent/issues/482.
2. Canonical component reference: docs/v3/components/dock-panel.md.
3. Design/API contract: docs/v3/design/DOCKPANEL-DESIGN-AND-API-CONTRACT.md.
4. Public API/asset inventory: docs/v3/design/DOCKPANEL-API-ASSET-INVENTORY.md.
5. Evidence: docs/v3/quality/evidence/issue-482/README.md; delegated AI review: docs/v3/quality/reviews/issue-482.md.
6. Penpot file b64f6665-c9ab-80b5-8008-c4ac99d9d000, page 92 051a1ecc-751a-80d6-8009-17261af01e17; editable boards 051a1ecc-751a-80d6-8009-172684171015, 051a1ecc-751a-80d6-8009-172687788750, 051a1ecc-751a-80d6-8009-17268a5fd287, 1af586cb-2d33-8029-8009-172e11d27dbf. They are DRAFT, not human sign-off or pixel-diff certification.
7. Component source src/Bluent.UI/Components/DockPanelComponent/; service src/Bluent.UI/Services/DockService.cs; styles src/Bluent.UI/Styles/Components/_dock-panel.scss.
8. Demo /components/dock-panels, src/Bluent.UI.Demo.Pages/Pages/Components/DockPanels.razor.
9. Tests tests/RegexSampleGeneratorTest/DockPanelRenderSemanticsTests.cs.

## Public contract

- Preserve DockPanel direct parameters: DockName, Icon, Title, ChildContent, HeaderContent, MoreActionsContent; preserve Activate(), SetDockName(string), SetStateHasChanged().
- Preserve DockBar direct parameters: DockName, DisplayTitle, Orientation, RotateItems.
- Preserve DockContainer existing DockName, DefaultSize, DockMode; the only additive component parameter is DockModeChanged : EventCallback<DockMode>.
- DockMode currently has Pinned and Floating.
- Preserve the existing IDockService members. DockAreaUpdateEventArgs keeps the existing one-string CLR constructor and adds a two-argument mode payload; PanelDockModeChanged is the only event expected to populate that property.
- Do not add a drag/drop manager, tab tear-off, floating OS window, persistence, provider, density/size API, independent keyboard resize model or a separate DockBar keyboard model.
- SplitPanel owns region sizing, constraints, resize semantics and keyboard/pointer interaction. Popover/MenuList own the More actions menu.

## Non-negotiable behavior

- Each DockPanel registration belongs to exactly one DockName. A name change removes the previous registration before adding the new one. Dispose is idempotent and clears the active reference only if the disposing panel owns it.
- A non-active panel cannot deactivate the current active panel. An explicitly empty dock area stays empty until a panel is activated.
- DockBar must unsubscribe every service event with -= during DisposeAsync; use the renderer dispatcher for service-driven rerenders and ignore queued work after disposal.
- Every same-name DockContainer observes the shared mode and active-panel state. If consumers bind DockMode, all same-name views should bind to the same parent-owned value.
- Static SSR renders initial markup but performs no DOM measurement/pointer registration. Interactive renderers own those browser operations. Teardown must tolerate disconnected/cancelled JS interop.
- DockBar is a named role=group containing native toggle Buttons (aria-pressed comes from Button). Do not use tablist semantics or invent roving focus/arrow keys. Consumers name the group.
- Active DockContainer is a labelled role=region; no empty landmark when no panel is active. More and Close have localized accessible names.
- Use logical inline/block styles for Start/End/Top/Bottom. Reduced motion and forced-colors rules use system/shared values.
- Keep English and fa-IR resources aligned. Do not add global tokens or external assets.

## Verification

Run the focused checks first:

    dotnet test tests/RegexSampleGeneratorTest/RegexSampleGeneratorTest.csproj --configuration Release --no-restore --filter FullyQualifiedName~DockPanelRenderSemanticsTests
    npm run build:scss --prefix src/Bluent.UI
    dotnet build src/Bluent.UI/Bluent.UI.csproj --configuration Release --no-restore -warnaserror
    dotnet build src/Bluent.UI.Demo.Pages/Bluent.UI.Demo.Pages.csproj --configuration Release --no-restore -warnaserror
    python scripts/quality/check_v3_docs_contract.py
    python scripts/quality/check_v3_skill_contract.py
    python scripts/quality/check_markdown_links.py
    python scripts/quality/audit_v3_public_inventory.py --check
    dotnet build Bluent.sln --configuration Release --no-restore -warnaserror
    dotnet test Bluent.sln --configuration Release --no-build --no-restore

A passing build/HtmlRenderer suite is not browser/AT acceptance. Record exact browsers, renderer modes, viewport, theme, direction and assertion count. Browser-emulated forced-colors is not native Windows Contrast Themes; AX-tree inspection is not spoken screen-reader acceptance.

## Branch policy

Create/open a PR targeting bluent-v3; never merge to Dev, main, stable or a released 2.x branch. Record delegated AI review and exact-head CI. Keep Project #5 in Review while the PR is open; mark Done only after the PR is merged into bluent-v3 and the issue is closed. This task does not authorize release, tag, deployment or integration into Dev/main.
