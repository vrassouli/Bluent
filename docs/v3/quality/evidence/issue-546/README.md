# DockContainer API inventory — Issue #546

## Scope

This is a consumer-facing API inventory and compatibility task. It does not reimplement DockContainer runtime behavior or introduce component features.

- Issue: https://github.com/vrassouli/Bluent/issues/546
- Task branch: v3/issue-546-dockcontainer-api
- Integration base at branch creation: b4275527201c6d335804cf0a9a8b42c7f89af754 (bluent-v3)
- Public type: Bluent.UI.Components.DockContainer, assembly Bluent.UI
- Component source: src/Bluent.UI/Components/DockPanelComponent/DockContainer.razor(.cs)
- Canonical API reference: docs/v3/components/dock-panel.md
- Compiled API inventory: docs/v3/design/DOCKPANEL-API-ASSET-INVENTORY.md
- Family design/behavior contract: docs/v3/design/DOCKPANEL-DESIGN-AND-API-CONTRACT.md
- Task Skill: .agents/skills/bluent-v3-dockcontainer/SKILL.md
- Focused tests: tests/RegexSampleGeneratorTest/DockContainerPublicApiTests.cs

## Editable design provenance

Authoritative file: **Bluent v3 Design System**, file ID b64f6665-c9ab-80b5-8008-c4ac99d9d000.

- Page 135: **135 · DockContainer public API & consumer contract · #546 · DRAFT**
- Page ID: d4e4783c-f3fd-80a3-8009-1fcaf672f447
- Board 01 — Public API & consumer-facing anatomy: d4e4783c-f3fd-80a3-8009-1fcaf680f366
- Board 02 — Ownership, states & acceptance: d4e4783c-f3fd-80a3-8009-1fcaf8724460
- [Open the editable Penpot page](https://penpot.matemcp.com/?screen=workspace&team-id=b64f6665-c9ab-80b5-8008-c3c17dfc1705&file-id=b64f6665-c9ab-80b5-8008-c4ac99d9d000&page-id=d4e4783c-f3fd-80a3-8009-1fcaf672f447)

The boards are editable engineering design artifacts and intentionally marked DRAFT. No human designer sign-off or screenshot pixel-diff certification is claimed.

## Compiled API findings

Release reflection and the new regression tests confirm:

- Four direct [Parameter] properties: DockName : string (EditorRequired), DefaultSize : int = 150, DockMode : DockMode = Pinned, and DockModeChanged : EventCallback<DockMode>.
- Eight inherited parameters: AdditionalAttributes, Class, Style, Tooltip, TooltipContent, TooltipPlacement, TooltipAppearance, and DisplayTooltipArrow.
- Id is computed in Bluent.Core.BluentComponentBase, not a parameter; it uses unmatched id or generates an identifier.
- SplitPanel is a cascading parameter, not consumer-settable.
- IAsyncDisposable, IPointerUpEventHandler, IPointerMoveEventHandler, and JS-invokable OnPointerUp / OnPointerMove are framework lifecycle/interop contracts, not additional component parameters.
- DockMode values are Pinned and Floating; default construction yields DefaultSize=150 and DockMode=Pinned.

## Existing behavior and consumer evidence reused

- Main demo: /components/dock-panels, src/Bluent.UI.Demo.Pages/Pages/Components/DockPanels.razor — navigation/inspector/diagnostics, nested areas, dynamic registration/disposal, theme and RTL controls.
- Interactive WebAssembly fixture: /compatibility/dock-panels-wasm.
- Interactive Server fixture: /compatibility/dock-panels-server.
- Browser probe: scripts/quality/probe_v3_dockpanel_browser.mjs.
- Family-level browser evidence remains under docs/v3/quality/evidence/issue-482/ and issue-545/; historical family counts are not presented as new exact-head #546 browser results.
- Existing semantics: active content is a labelled role=region, inactive containers do not emit empty landmarks, mode state is shared through the intended scoped IDockService, and Start/End placement is logical for RTL.
- Ownership: IDockService owns registration/active panel/mode; SplitPanel owns region geometry and resize behavior; Button owns native action semantics; Popover/MenuList own menu interaction.
- No DockContainer-specific public-name collision was found in the existing negative compile-control scan. Do not reject unmatched HTML attributes; AdditionalAttributes intentionally captures them.

## Local verification

Initial issue-family baseline before this task:
- dotnet build src/Bluent.UI/Bluent.UI.csproj --configuration Release --no-restore -warnaserror: passed, 0 warnings / 0 errors.
- dotnet test tests/RegexSampleGeneratorTest/RegexSampleGeneratorTest.csproj --configuration Release --no-restore --filter FullyQualifiedName~DockPanelRenderSemanticsTests: passed, 8/8.

New API regression suite:
- dotnet test tests/RegexSampleGeneratorTest/RegexSampleGeneratorTest.csproj --configuration Release --no-restore --filter FullyQualifiedName~DockContainerPublicApiTests: passed, 4/4.

The exact combined test/build/docs/Skill/solution/hosted evidence is recorded below as the task progresses. HtmlRenderer/reflection tests do not establish native OS high contrast or spoken screen-reader acceptance.
## Final local verification

- Combined focused API and family renderer tests: **12/12**.
- Full Release solution tests: **1,065/1,065**.
- Release build of Bluent.UI: **0 warnings / 0 errors**.
- Release build of Bluent.UI.Demo.Pages: **0 warnings / 0 errors**.
- Release build of Bluent.sln: **0 warnings / 0 errors**.
- Docs contract: **PASS, 0 findings**.
- Skills contract: **PASS, 8 reviewed files, 0 errors**.
- Markdown links: **653 files checked**.
- Existing v3 public-inventory audit: **PASS**, 66 retrieval families / 140 source candidates.
- git diff --check: **PASS**.

No source implementation, CSS, JS, localization, package or demo changes are part of this task. Existing #482/#545 family browser reports are historical reused context, not newly generated exact-head #546 browser or native assistive-technology results.
## Local production-renderer browser verification

A fresh Release publish of the current branch was hosted locally in Production and exercised with real headless Chrome against the InteractiveServer compatibility route.

| Browser | Renderer | Assertions | Runtime errors | HTTP failures | Browser cleanup |
|---|---|---:|---:|---:|---:|
| Chrome | InteractiveServer | **33/33 passed** | 0 | 0 | remaining=0 |

The retained corrected-wait run is in browser-production-wait-corrected/ (Chrome report and PNG captures). It covers hydration, named groups, icon-only accessible names, active labelled regions, dynamic panel registration/activation/removal, the 10,000-row virtualized panel, same-DockName container synchronization, Pinned/Floating transitions, consumer error/retry, RTL, Dark theme, compact host-owned density, 390px/320px no-overflow, reduced-motion and browser-emulated forced-colors.

The first run with the repository's unmodified shared probe is preserved in browser-production/ and reported 32/33, with the sole failure being the virtualized-feed final-row assertion. Inspection showed that the probe's wait predicate returned as soon as the initial row window existed, before the asynchronous virtualizer advanced. A temporary copy of the probe corrected only that wait predicate to await the expected final row (>=9950); the rerun passed 33/33. No checked-in probe, component, service, CSS or JavaScript file was modified for this harness correction. The product runtime had zero console/runtime errors and zero failed HTTP responses in both runs.

Only Chrome was available on VHD-PC4; Edge was not installed there. The prior #482/#545 Chrome/Edge and Server/WebAssembly matrices remain historical family evidence. No native Windows Contrast Themes or spoken screen-reader output is claimed.
## Merge closeout

- PR #720 merged into bluent-v3 on 2026-12-20 at 07:00:44 UTC.
- Merge commit: 020993dd3995b671562df34bd3e8648cd80a5ada.
- Final PR head: 443cdab06d2aa39fc7799efb85fa6c85f4b63739.
- Hosted checks: 47 total; 40 success / 7 conditional skips / 0 failures / 0 pending.
- The Release validation job (run 50592085432, job 156108015532) explicitly reports Passed: 1,065, Skipped: 0, Total: 1,065. The original PR description says 1,062; that summary is stale and superseded by the hosted log.
- Issue #546: Closed. Project #5: Done.
- Release boundary: API inventory/docs/test-only integration into bluent-v3; no DockContainer runtime/API behavior or stable 2.x package/release change.
- Evidence boundary: dedicated local browser run is Chrome / production InteractiveServer only, 33/33 assertions. Edge and WebAssembly counts from other DockPanel-family issues are historical reused context, not fresh #546 browser tests. Native Windows Contrast Themes, spoken assistive technology, human design sign-off and pixel-diff certification are not claimed.