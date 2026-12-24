# Bluent v3 MasterContainer — Issue #548 task Skill

> **Completed and merged into bluent-v3 via PR #718 on 2026-12-20 (merge commit 76595683c71e7902ee41ceed6fdd395f142218aa).** Issue #548 is Closed and Project #5 is Done. MasterContainer remains an unreleased v3 API; released 2.x consumers remain governed by the existing 2.x docs and installed package.

## Sources of truth

- Issue: https://github.com/vrassouli/Bluent/issues/548
- Canonical reference: ../../../docs/v3/components/master-container.md
- Design/API contract: ../../../docs/v3/design/MASTERCONTAINER-DESIGN-AND-API-CONTRACT.md
- API/asset inventory: ../../../docs/v3/design/MASTERCONTAINER-API-ASSET-INVENTORY.md
- Migration: M116 in ../../../docs/v3/design/MIGRATION-IMPACT-LEDGER.md
- Evidence: ../../../docs/v3/quality/evidence/issue-548/README.md
- Owned Penpot: Bluent v3 Design System, Page 133; the four editable boards and IDs are in the design/API contract.
- Source: src/Bluent.UI/Components/MasterContainer/MasterContainer.razor(.cs)
- Styles: src/Bluent.UI/Styles/Components/_master-container.scss
- Reused Drawer family: src/Bluent.UI/Components/DrawerComponent/
- Demo: /components/master-containers, src/Bluent.UI.Demo.Pages/Pages/Components/MasterContainers.razor
- Production InteractiveServer probe: /compatibility/master-containers-server, src/Bluent.UI.Demo.SSR/Components/Pages/MasterContainerServerProbe.razor
- Focused tests: tests/RegexSampleGeneratorTest/MasterContainerRenderSemanticsTests.cs

## Public contract — preserve exactly

- Package/namespace: Bluent.UI / Bluent.UI.Components.
- Keep exactly seven direct parameters: MasterPanel : RenderFragment?, DetailPanel : RenderFragment?, Breakpoint : Breakpoints (default Md), MasterWidth : int?, DrawerHeader : string?, OpenDetails : bool (default false), OnClose : EventCallback<dynamic?>.
- Inherited Id, Class, Style and AdditionalAttributes remain available and must be forwarded by the root.
- MasterWidth sets max-width, with a null fallback to the numeric breakpoint. It is not a fixed width.
- OpenDetails is a controlled request; the host should set it false from the OnClose callback to avoid re-opening.
- OnClose must be awaited through the nested Drawer close pipeline.
- Do not add DI services, service registration, a scoped host, duplicate-host registry, new public member, parameter, enum, event, CSS token, focus/keyboard API or package dependency.

## Ownership and accessibility boundaries

- Consumer owns data, selection, navigation, authorization, and both fragments' semantic markup.
- MasterContainer owns only the master/detail flex shell and opening request for its embedded responsive Drawer.
- Drawer owns responsive surface behavior; DrawerContent owns its visible heading/content composition.
- DrawerHeader is not the surface's accessible name. MasterContainer does not create role=dialog, aria-modal, Overlay sibling, focus trap, Escape handler, focus return, named region or keyboard navigation model.
- Below the configured breakpoint the host must provide a reachable close path and appropriately named surrounding context. At/above it, Drawer is in-flow.
- No service host or service-owned disposal exists in MasterContainer.

## Validation

Run from repo root:

~~~bash
dotnet test tests/RegexSampleGeneratorTest/RegexSampleGeneratorTest.csproj --configuration Release --no-restore --filter FullyQualifiedName~MasterContainerRenderSemanticsTests
dotnet build src/Bluent.UI/Bluent.UI.csproj --configuration Release --no-restore -warnaserror
dotnet build src/Bluent.UI.Demo.Pages/Bluent.UI.Demo.Pages.csproj --configuration Release --no-restore -warnaserror
python scripts/quality/check_v3_docs_contract.py
python scripts/quality/check_v3_skill_contract.py
python scripts/quality/check_markdown_links.py
python scripts/quality/audit_v3_public_inventory.py --check
dotnet build Bluent.sln --configuration Release --no-restore -warnaserror
dotnet test Bluent.sln --configuration Release --no-build --no-restore
~~~

Run the dedicated /components/master-containers route in Chrome/Edge, WebAssembly and production-published InteractiveServer. Inspect the real breakpoint transition, OpenDetails/OnClose control loop, LTR/RTL, Light/Dark, responsive overflow, keyboard access, browser-emulated forced-colors and reduced motion. Keep browser-emulated forced-colors distinct from native Windows Contrast Themes, and Chromium accessibility snapshots distinct from spoken Narrator/NVDA/VoiceOver testing.

## Workflow and release boundary

This task was completed on v3/issue-548-mastercontainer and merged into bluent-v3 via PR #718 (merge commit 76595683c71e7902ee41ceed6fdd395f142218aa). Issue #548 is Closed and Project #5 is Done. The component is still unreleased v3 work: do not merge it into Dev/main/2.x, publish NuGet, tag, create a stable release or deploy without separate maintainer authorization. Do not claim human design sign-off or pixel-diff approval from the AI-authored Penpot boards.
