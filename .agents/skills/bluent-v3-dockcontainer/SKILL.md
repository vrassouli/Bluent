# Bluent v3 DockContainer — Issue #546 consumer API inventory Skill

> Use this Skill for the consumer-facing DockContainer CLR/API inventory and compatibility guard in [Issue #546](https://github.com/vrassouli/Bluent/issues/546). The broader DockPanel family behavior, service contract and DockBar/DockPanel interactions remain in the [family Skill #482](../bluent-v3-dockpanel/SKILL.md). This is unreleased v3 work; the existing 2.x consumer reference remains authoritative for released packages.

## Sources of truth

- Issue: https://github.com/vrassouli/Bluent/issues/546
- Family Skill and behavior contract: ../bluent-v3-dockpanel/SKILL.md
- Canonical v3 reference: ../../../docs/v3/components/dock-panel.md
- Compiled API/asset inventory: ../../../docs/v3/design/DOCKPANEL-API-ASSET-INVENTORY.md
- Design/API contract: ../../../docs/v3/design/DOCKPANEL-DESIGN-AND-API-CONTRACT.md
- Migration: ../../../docs/v3/design/MIGRATION-IMPACT-LEDGER.md — M117
- Evidence: ../../../docs/v3/quality/evidence/issue-546/README.md
- Source: src/Bluent.UI/Components/DockPanelComponent/DockContainer.razor(.cs)
- Tests: tests/RegexSampleGeneratorTest/DockContainerPublicApiTests.cs and DockPanelRenderSemanticsTests.cs
- Demo: /components/dock-panels, src/Bluent.UI.Demo.Pages/Pages/Components/DockPanels.razor
- Interactive fixtures: /compatibility/dock-panels-wasm, /compatibility/dock-panels-server
- Owned Penpot: **Bluent v3 Design System**, file b64f6665-c9ab-80b5-8008-c4ac99d9d000, page 135 d4e4783c-f3fd-80a3-8009-1fcaf672f447; Board 01 d4e4783c-f3fd-80a3-8009-1fcaf680f366, Board 02 d4e4783c-f3fd-80a3-8009-1fcaf8724460. Both boards are editable DRAFT artifacts, not human designer sign-off or pixel-diff certification.

## Compiled public API — preserve exactly

- Public CLR type: Bluent.UI.Components.DockContainer; assembly: Bluent.UI.
- Direct [Parameter] properties:
  - DockName : string, marked [EditorRequired].
  - DefaultSize : int = 150; used when entering Floating with no existing region size.
  - DockMode : DockMode = Pinned; current enum values are Pinned and Floating.
  - DockModeChanged : EventCallback<DockMode>; standard @bind-DockMode callback.
- Exactly eight inherited [Parameter] properties:
  - BluentComponentBase: AdditionalAttributes (capture unmatched values, including id), Class, Style.
  - BluentUiComponentBase: Tooltip, TooltipContent, TooltipPlacement = Top, TooltipAppearance = Default, DisplayTooltipArrow = false.
- Id is a computed public property from Bluent.Core.BluentComponentBase; it reads an unmatched id or generates an identifier. It is not a [Parameter].
- SplitPanel : SplitPanel? is a [CascadingParameter], not consumer-settable.
- OnPointerUp(PointerEventArgs) and OnPointerMove(PointerEventArgs) are JS-invokable pointer bridge callbacks. IAsyncDisposable, IPointerUpEventHandler and IPointerMoveEventHandler are lifecycle/interop interfaces, not extra consumer parameters.
- Do not invent ChildContent, generic parameters, additional callbacks, independent resize controls or new public methods.

## Ownership and Fluent 2 boundary

- IDockService owns panel registration, active panel and mode for a named dock area.
- SplitPanel owns region geometry, size constraints, resizing, and pointer/keyboard resize behavior.
- Button owns native action semantics and focus/activation behavior.
- Popover/MenuList own More-menu positioning, traversal, dismissal and focus.
- DockContainer presents the active panel and coordinates the existing composition. It is a Bluent-specific composition primitive; do not claim a one-to-one Fluent 2 Web DockContainer component. Fluent 2 is a reference for composed primitives and visual/interaction principles, not an API template.
- All DockPanel-family consumers must resolve the intended shared scoped IDockService from AddBluentUI().

## Behavior and accessibility contract

- Only active content emits a labelled role=region; an inactive container must not emit an empty region landmark.
- Same-name containers observe shared active-panel and mode state.
- Static SSR renders initial state without DOM measurement or pointer registration. Browser measurement and pointer bridge registration belong to interactive renderers.
- DockContainer subscribes to six service events and detaches all six during idempotent async disposal; pointer handlers are also unregistered when interactive, tolerating disconnected/cancelled JS interop.
- Start/End sizing is logical for RTL. Keep English and fa-IR labels aligned.
- Do not duplicate SplitPanel resize/keyboard logic, Button focus/activation, or Popover/MenuList menu behavior inside DockContainer.
- Reduced-motion and forced-colors source styles are documented, but browser emulation is not native Windows Contrast Themes and AX-tree inspection is not spoken screen-reader acceptance.

## Compile controls and scope

- The existing scan found no DockContainer-specific public-name collision fixture. Do not invent one without a real consumer collision.
- Do not make a negative compile test reject unknown HTML attributes: AdditionalAttributes is intentionally capture-unmatched.
- This issue is API inventory/docs/Skill/test coverage only. Do not reimplement or alter DockContainer runtime behavior, add a product feature, change the demo redundantly, or modify released 2.x files/packages.
- Keep changes on v3/issue-546-dockcontainer-api; PR base is bluent-v3 only. Never merge to Dev/main, release, tag, publish or deploy from this issue.

## Verification

Run from repository root:

~~~powershell
dotnet test tests/RegexSampleGeneratorTest/RegexSampleGeneratorTest.csproj --configuration Release --no-restore --filter FullyQualifiedName~DockContainerPublicApiTests
dotnet test tests/RegexSampleGeneratorTest/RegexSampleGeneratorTest.csproj --configuration Release --no-restore --filter FullyQualifiedName~DockPanelRenderSemanticsTests
dotnet build src/Bluent.UI/Bluent.UI.csproj --configuration Release --no-restore -warnaserror
dotnet build src/Bluent.UI.Demo.Pages/Bluent.UI.Demo.Pages.csproj --configuration Release --no-restore -warnaserror
python scripts/quality/check_v3_docs_contract.py
python scripts/quality/check_v3_skill_contract.py
python scripts/quality/check_markdown_links.py
python scripts/quality/audit_v3_public_inventory.py --check
dotnet build Bluent.sln --configuration Release --no-restore -warnaserror
dotnet test Bluent.sln --configuration Release --no-build --no-restore
~~~

Family browser results in Issues #482/#545 are historical context, not new exact-head #546 runtime acceptance. Record any freshly executed browser cells, runtime mode, browser, viewport, theme and direction separately.