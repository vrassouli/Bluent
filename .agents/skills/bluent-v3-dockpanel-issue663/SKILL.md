# Bluent v3 DockPanel — Issue #663 task Skill

> Active, unreleased v3 defect follow-up. Keep this task on `v3/issue-663-dockpanel-layout-final`, targeting `bluent-v3`. This is not a released 2.x change. Do not alter the completed #482 DockPanel parent Skill or the #546/#545 consumer inventory Skills.

## Sources of truth

- Issue: https://github.com/vrassouli/Bluent/issues/663.
- Replacement PR: https://github.com/vrassouli/Bluent/pull/727 (the former #724 was closed as superseded).
- Parent DockPanel implementation: #482, PR #646, merged into `bluent-v3`.
- DockContainer consumer inventory: #546, PR #720; DockBar inventory: #545, PR #717.
- Canonical reference: `docs/v3/components/dock-panel.md`.
- Design/API contract: `docs/v3/design/DOCKPANEL-DESIGN-AND-API-CONTRACT.md`.
- Evidence: `docs/v3/quality/evidence/issue-663/README.md`.
- Review: `docs/v3/quality/reviews/issue-663.md`.
- Owned Penpot: Bluent v3 Design System, file `b64f6665-c9ab-80b5-8008-c4ac99d9d000`, Page 137 `7a328fe9-730b-808a-8009-1ff9e5f8e0ab`, board `7a328fe9-730b-808a-8009-1ff9e6378274` (`DRAFT`).
- Component source: `src/Bluent.UI/Components/DockPanelComponent/`.
- Styles: `src/Bluent.UI/Styles/Components/_dock-panel.scss`.
- Demo: `/components/dock-panels`, `src/Bluent.UI.Demo.Pages/Pages/Components/DockPanels.razor`.
- Focused tests: `tests/RegexSampleGeneratorTest/DockPanelRenderSemanticsTests.cs`.
- Issue-specific source guard: `scripts/quality/test_v3_dockpanel_issue663_contract.py`.
- Production InteractiveServer probe/runner: `scripts/quality/probe_v3_dockpanel_issue663_browser.mjs`, `scripts/quality/run_v3_dockpanel_issue663_browser.ps1`.

## Defect diagnosis and implementation decisions

- The open DockContainer previously drew only a border; its content root had no opaque surface. Use existing `colorNeutralBackground1` plus `colorNeutralStroke1`; retain the existing header `colorNeutralBackground2`.
- Floating retains the existing SplitPanel-owned absolute positioning and `zIndexFloatingContainer`. Add existing `shadow4` and cap the floating panel at 100% of the containing region's inline and block sizes. Do not introduce a global portal or new z-index scale.
- DockContainer is a flex item in the host slot: use `flex: 1 1 auto`, while keeping `min-inline-size: 0`, `min-block-size: 0` and the existing docked `block-size: 100%` rule. SplitPanel remains the owner of area constraints, resize behavior and sizing API.
- A Floating DockContainer overlays its own Start/End content region. Persistent Navigation/Inspector DockBars therefore belong in `StartSide` / `EndSide`, with the paired DockContainers in `Start` / `End`; do not put those siblings inside the same content region and then raise a global z-index.
- Keep small-screen slot order explicit in the demo. No new public parameters, service members, component types or theme tokens are added.

## Public API and behavior boundary

Preserve the current `DockPanel`, `DockBar`, `DockContainer`, `DockMode`, `IDockService`, and `SplitPanelContainer` APIs exactly. This issue is a CSS/composition/documentation defect fix. Keep the existing named `role=group` DockBar buttons and active labelled DockContainer region; do not add a focus manager, portal, roving focus, keyboard model, resize system or additional ARIA widget behavior. SplitPanel owns region sizing and its established DOM slot order.

## Validation

Run from the repository root:

```powershell
npm run build:scss --prefix src/Bluent.UI
dotnet test tests/RegexSampleGeneratorTest/RegexSampleGeneratorTest.csproj --configuration Release --no-restore --filter FullyQualifiedName~DockPanelRenderSemanticsTests
dotnet build src/Bluent.UI/Bluent.UI.csproj --configuration Release --no-restore -warnaserror
dotnet build src/Bluent.UI.Demo.Pages/Bluent.UI.Demo.Pages.csproj --configuration Release --no-restore -warnaserror
python scripts/quality/test_v3_dockpanel_issue663_contract.py -v  # 11/11 source, markup, docs and browser-probe guards
python scripts/quality/check_v3_docs_contract.py
python scripts/quality/check_v3_skill_contract.py
python scripts/quality/check_markdown_links.py
python scripts/quality/audit_v3_public_inventory.py --check
dotnet build Bluent.sln --configuration Release --no-restore -warnaserror
dotnet test Bluent.sln --configuration Release --no-build --no-restore
powershell -NoProfile -ExecutionPolicy Bypass -File scripts/quality/run_v3_dockpanel_issue663_browser.ps1 -ChromeOnly
powershell -NoProfile -ExecutionPolicy Bypass -File scripts/quality/run_v3_dockpanel_issue663_browser.ps1 -EdgeOnly
# After rebase, regenerate wwwroot component CSS from bundleconfig.json and verify no conflict markers remain
```

The retained browser matrix is production-published InteractiveServer, Chrome and Edge, 69 assertions each. It verifies real pointer dragging of Start/End separators to configured minimum and maximum bounds; both sides' Floating/Pinned transitions; opaque/elevated surfaces; bounded containment and rail separation; genuinely nested DockPanel composition, nested Floating locality, independent SplitPanel/DockName mode isolation, parent-child unmount/remount registration; host sizing; dynamic registration/disposal; 10,000-item virtualization; shared DockName mode; RTL; Dark theme; density; and narrow layouts. Browser-emulated forced-colors and reduced-motion are emulation only; native Windows Contrast Themes and spoken AT must not be claimed unless separately performed.

Keep all task changes on the isolated v3 branch and PR base `bluent-v3`; never merge or publish to stable `Dev`/`main`/2.x. Keep the Project #5 workflow status honest: `Review` only after PR and exact-head CI evidence are ready; `Done` only after acceptance, merge into `bluent-v3` and issue closure.
