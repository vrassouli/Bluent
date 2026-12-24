# Bluent v3 DockBar — Issue #545 task Skill

> **Completed and merged into bluent-v3 via PR #717 on 2026-12-20** (merge commit b4275527201c6d335804cf0a9a8b42c7f89af754; final PR head 93dce34a59fd2f9d488bd0a6b8395e650164ffa0). Issue #545 is Closed and Project #5 is Done. This remains unreleased v3 integration work; existing 2.x NuGet consumers continue to use the existing DockPanel reference and 2.x Skill.

## Sources of truth

- Issue: https://github.com/vrassouli/Bluent/issues/545
- Canonical reference: docs/v3/components/dock-bar.md
- Design/API contract: docs/v3/design/DOCKBAR-DESIGN-AND-API-CONTRACT.md
- Compiled API/asset inventory: docs/v3/design/DOCKBAR-API-ASSET-INVENTORY.md
- Evidence: docs/v3/quality/evidence/issue-545/README.md
- Migration: docs/v3/design/MIGRATION-IMPACT-LEDGER.md, M115
- Parent family: docs/v3/components/dock-panel.md, docs/v3/design/DOCKPANEL-DESIGN-AND-API-CONTRACT.md, docs/v3/design/DOCKPANEL-API-ASSET-INVENTORY.md, M70 and .agents/skills/bluent-v3-dockpanel/SKILL.md
- Penpot: Bluent v3 Design System, file b64f6665-c9ab-80b5-8008-c4ac99d9d000, Page 132 ece5d74f-da10-808d-8009-1f385c1828b7; boards ece5d74f-da10-808d-8009-1f385c783b86 and ece5d74f-da10-808d-8009-1f39186a7644 (DRAFT).
- Source: src/Bluent.UI/Components/DockPanelComponent/DockBar.razor(.cs)
- Demo: /components/dock-panels, src/Bluent.UI.Demo.Pages/Pages/Components/DockPanels.razor
- Tests: tests/RegexSampleGeneratorTest/DockPanelRenderSemanticsTests.cs

## Public API — preserve exactly

Direct parameters:
- DockName : string — [EditorRequired], case-sensitive named dock key.
- DisplayTitle : bool = false.
- Orientation : Orientation = Orientation.Horizontal.
- RotateItems : bool = false.

Inherited parameters:
- Id, Class, Style, AdditionalAttributes.
- Tooltip, TooltipContent, TooltipPlacement, TooltipAppearance, DisplayTooltipArrow.

Public methods: override GetClasses() and DisposeAsync(); SetStateHasChanged() is inherited. No DockBar-specific event, callback, @bind- parameter, generic argument or child-content slot exists. Do not invent any.

## Ownership and non-negotiable behavior

- DockBar queries only IDockService.GetRegisteredPanels(DockName) and creates one Bluent Button for each panel.
- DisplayTitle=false passes panel Title as the child Button's accessible name and Tooltip; DisplayTitle=true renders the title as text.
- Orientation sets the root row/column and is forwarded to each Button. RotateItems is only forwarded to Button Rotated; shared Button CSS owns direction-sensitive writing mode.
- Root remains role=group; consumer must supply aria-label or aria-labelledby.
- Child Button owns native button semantics, focus, Enter/Space, aria-pressed, disabled behavior and focus-visible styling. DockBar does not add roving tabindex, arrow-key navigation, tablist or Toolbar semantics.
- No built-in wrapping, responsive breakpoint, scroll policy or overflow menu. The host owns DockBar placement and responsive composition.
- DockPanel, DockBar and DockContainer for a given area must resolve the intended shared scoped IDockService; do not introduce duplicate service scopes/hosts.
- DockContainer owns active content / labelled region. SplitPanel owns region geometry, sizing and resizing.
- DockBar subscribes to five IDockService events: PanelActivated, PanelDeactivated, PanelRegistered, PanelUnregistered and PanelDockModeChanged. Filter exact DockName, dispatch via InvokeAsync, and detach all five handlers with -= in DisposeAsync. Recheck disposed state inside queued work.
- The v3 event-disposal correction was delivered in #482 / PR #646. Do not duplicate or regress that fix.
- Static SSR is initial markup only; interactive renderers own Button event handling.
- Keep 2.x source, documentation, assets and published packages unchanged.

## Fluent 2 and accessibility boundary

There is no direct Fluent 2 Web DockBar primitive claimed here. DockBar is a Bluent-specific composition of Buttons and named DockPanel service state. Do not substitute TabList or Toolbar interaction assumptions. The component has no independent ARIA selection model beyond child Button aria-pressed state.

Never infer native Windows Contrast Themes or spoken Narrator/NVDA/VoiceOver acceptance from source, HtmlRenderer or browser forced-colors emulation.

## Verification

Run from repository root:

~~~powershell
dotnet test tests/RegexSampleGeneratorTest/RegexSampleGeneratorTest.csproj --configuration Release --filter FullyQualifiedName~DockPanelRenderSemanticsTests
dotnet build src/Bluent.UI/Bluent.UI.csproj --configuration Release -warnaserror
dotnet build src/Bluent.UI.Demo.Pages/Bluent.UI.Demo.Pages.csproj --configuration Release -warnaserror
npm run build:scss --prefix src/Bluent.UI
python scripts/quality/check_v3_docs_contract.py
python scripts/quality/check_v3_skill_contract.py
python scripts/quality/check_markdown_links.py
python scripts/quality/audit_v3_public_inventory.py --check
dotnet build Bluent.sln --configuration Release -warnaserror
dotnet test Bluent.sln --configuration Release --no-build
~~~

Before Review, run the real demo in desktop and narrow viewports, Light/Dark, LTR/RTL and supported interactive renderers. Record exact browsers, render modes, viewports, test assertions and source SHA. Browser-emulated forced-colors is not native OS contrast; a DOM/AX snapshot is not spoken screen-reader acceptance.

## Branch and issue workflow

Use the real Project #5 Status: Backlog → Ready → In progress → Review → Done. This task is complete and merged into bluent-v3. Do not merge into Dev, main or stable, and do not publish NuGet, tag or deploy. Issue #545 is Closed and Project #5 is Done; the v3 source remains unreleased.
