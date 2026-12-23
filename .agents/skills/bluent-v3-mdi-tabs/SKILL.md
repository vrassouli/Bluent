# Bluent v3 MdiTab / MdiTabList — Issue #492 task Skill

> **Merged into `bluent-v3` by PR #659 on 2026-12-15** (final PR head `cd987783800704055cd99f8270e99349d3d74362`; merge commit `beecb54a058ea8f70c05b38eede3ab5d71b2fdac`). Issue #492 is closed. This is unreleased v3 source integration, not a stable 2.x package or NuGet release. The legacy 2.x consumer reference remains authoritative for released packages.

## Sources of truth

- Issue: https://github.com/vrassouli/Bluent/issues/492
- Canonical v3 reference: `docs/v3/components/mdi-tabs.md`
- Design/API contract: `docs/v3/design/MDITAB-DESIGN-AND-API-CONTRACT.md`
- API/asset inventory: `docs/v3/design/MDITAB-API-ASSET-INVENTORY.md`
- Migration M79: `docs/v3/design/MIGRATION-IMPACT-LEDGER.md`
- Evidence: `docs/v3/quality/evidence/issue-492/README.md`
- Owned Penpot: Bluent v3 Design System, page 100 `cc9c0965-9d7a-8047-8009-18b34d4237d0`; boards `cc9c0965-9d7a-8047-8009-18b3f7b6db51`, `cc9c0965-9d7a-8047-8009-18b3fb69ec7e`, `cc9c0965-9d7a-8047-8009-18b401c0f33e`.
- MDI source: `src/Bluent.UI.Utilities/MdiTab/`, `src/Bluent.UI.Utilities/Abstractions/`, `src/Bluent.UI.Utilities/Services/`.
- Shared tab source: `src/Bluent.UI/Components/TabListComponent/`, `src/Bluent.UI/Styles/Components/_tab-list.scss`, `src/Bluent.UI.Scripts/src/TabList/TabListKeyboard.ts`.
- Demo: `/mdi`, `src/Bluent.UI.Demo.Pages/Pages/Mdi/` (`Index.razor` + shared `MdiWorkspace.razor/.cs`); production acceptance host: `/compatibility/mdi-server`, `src/Bluent.UI.Demo.SSR/Components/Pages/MdiInteractiveServerProbe.razor`.
- Production browser probe: `scripts/quality/probe_v3_mditab.mjs`; report and screenshots: `docs/v3/quality/evidence/issue-492/`.
- Tests: `tests/RegexSampleGeneratorTest/MdiTabRenderSemanticsTests.cs`, `TabListRenderSemanticsTests.cs`.

## Public API boundaries

Preserve the current public component parameters, public methods, interfaces, toolbar types, callbacks and command signatures listed in the canonical reference and API inventory. No new public consumer parameter, method, event, service, enum or package dependency is approved by #492. `IMdiServiceEvents` is an internal implementation contract only.

`IMdiDocument` components accept the `CommandManager` parameter, expose title/icon/items/dirty-state and implement activation/deactivation callbacks. Use `IMdiService.OpenDocument<T>(id, manager, parameters)` and `CloseDocument(id)`; use stable IDs to select an already-open document. `Add` and `Remove` on `MdiTabList` are retained public renderer-registration methods, not the normal consumer workflow.

## Interaction and accessibility ownership

- `MdiTabList` composes the existing `TabList`; shared TabList owns role=tablist/tab/tabpanel, selected state, roving focus and keyboard behavior.
- Shared `Overflow` owns measurement and moving items to More; Popover/MenuList own popup, menu keyboard behavior and focus return. Shared `TabList` explicitly recalculates after child add/remove and layout-affecting tab text/icon/actions changes; a `ResizeObserver` on the host alone cannot detect child changes when the host width stays constant.
- `Tab.Actions` must render as a sibling of the native tab button; never nest interactive controls. The wrapper and actions are one direct overflow item. Tabs with no Actions retain the direct-child source structure.
- Supply a family-scoped internal identity record derived from `TabId` as `Data` for MDI tabs so the duplicate More-menu render selects the exact primary tab; do not rely on its independent render-context index.
- The close action has a localized accessible name. On removal while focused, restore focus to the active tab; ordinary Tab/Shift+Tab must not be trapped.
- Use host `dir` for RTL and existing shared semantic tokens for light/dark/focus/forced-colors. Do not invent a second MDI keyboard/focus engine or new design tokens.

## Lifecycle and state rules

- Clone the supplied `Dictionary<string, object?>` before adding `CommandManager`; every render must get a fresh copy. A consumer can mutate its dictionary and call `IMdiService.TabItemStateHasChanged()` to propagate parameter changes. When the resolved manager reference changes, move MDI/document subscriptions in `OnParametersSet` without replacing the document instance.
- Subscribe to the resolved command manager; update subscriptions when it changes and detach on idempotent disposal.
- Guard missing cascading parent in `MdiTab` disposal, capture and close. A Popover-hosted tab may not have a parent list.
- Correlate open documents and rendered tabs by `TabId`, not by index. Preserve active ID on inactive close; choose a valid neighbor when closing the active document.
- Marshal external event callbacks with `InvokeAsync`; ignore late callbacks after disposal.
- Keep built-in MDI event publishing behind internal `IMdiServiceEvents`; do not make it public as part of this issue.
- Host application owns persistence, authorization, save confirmation, transport and routing.

## Verification

~~~bash
npm run build --prefix src/Bluent.UI.Scripts
npm run build:scss --prefix src/Bluent.UI
dotnet test tests/RegexSampleGeneratorTest/RegexSampleGeneratorTest.csproj --configuration Release --no-restore --filter 'FullyQualifiedName~TabListRenderSemanticsTests|FullyQualifiedName~MdiTabRenderSemanticsTests'
dotnet build src/Bluent.UI.Utilities/Bluent.UI.Utilities.csproj --configuration Release --no-restore -warnaserror
dotnet build src/Bluent.UI.Demo.Pages/Bluent.UI.Demo.Pages.csproj --configuration Release --no-restore -warnaserror
dotnet build src/Bluent.UI.Demo.SSR/Bluent.UI.Demo.SSR.csproj --configuration Release --no-restore -warnaserror
dotnet build Bluent.sln --configuration Release --no-restore -warnaserror
dotnet test Bluent.sln --configuration Release --no-build --no-restore
python3 scripts/quality/check_v3_docs_contract.py
python3 scripts/quality/check_v3_skill_contract.py
python3 scripts/quality/check_markdown_links.py
~~~

A Release build or HtmlRenderer test is not browser acceptance. Production-published InteractiveServer CDP probes pass Chrome 15/15 and Edge 15/15 at product source commit `7f81e0d10611861dde1d29f0370ad9c2a58128b6`, including fixed/duplicate IDs, multiple documents, dynamic parameters, manager replacement, 320px Overflow/More menu, Escape, close-focus restoration and runtime-error checks. Each browser also completed a bounded 3-warm-up + 30-cycle real open/close soak; tab count returned to baseline and DOM count stayed within the documented tolerance. This is a lifecycle smoke test, not a comprehensive memory-leak/performance benchmark. The owned Penpot page-100 boards were inspected as an AI engineering/design review; this is not human designer sign-off or pixel-diff certification. Earlier Chrome Development-profile probes cover RTL, themes and wider keyboard navigation. Native Windows High Contrast Black is verified in headed Edge on Production InteractiveServer: **18/18**, with native forced-colors: active and prefers-contrast: more (no DevTools emulation), visible 2px :focus-visible rings on the selected tab and Close action, a 30-cycle lifecycle soak (3 tabs / 669 DOM nodes before and after), and exact restoration of original Windows flags/scheme. The isolated Edge profile was cleaned up. Spoken Narrator/NVDA/VoiceOver output remains unverified and is not claimed.

## Release isolation

The original task branch was `v3/issue-492-mdi-tabs`, targeting `bluent-v3`. PR #659 merged to `bluent-v3` on 2026-12-15 and Issue #492 closed; the task is not a stable 2.x merge or NuGet release. Do not cherry-pick the v3 changes to `Dev`/`main` or stable branches, change released 2.x docs/assets, publish stable NuGet packages or deploy.
## Post-merge M79 boundary and later M109 extension (2026-12-23)

- PR #659 final head: `cd987783800704055cd99f8270e99349d3d74362`; merge commit: `beecb54a058ea8f70c05b38eede3ab5d71b2fdac`; Issue #492 closed 2026-12-15.
- At the M79 merge, `MdiTabList` direct parameters were `TabChanged`, `Class` and `EmptyContent`. `MdiTab` direct parameters were `ComponentType`, `TabId`, `Parameters`, `CommandManager` and `Class`; its public `Document` property remained available. `IMdiServiceEvents` stays internal.
- Do not attribute M109/Issue #540 reorder parameters to #492. `Reorderable`, `TabOrder` and `TabOrderChanged` were introduced later by PR #708 (merged 2026-12-19; merge commit `8b3af0ea26de5645192aa306ccf4e75bbee0a131`).
- This Skill describes the accepted M79 lifecycle/action composition baseline; consult the separate MdiTabList reorder Skill for M109 behavior.