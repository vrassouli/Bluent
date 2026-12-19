# Bluent v3 MdiTabList reordering — Issue #540 task Skill

> Task branch: v3/issue-540-mditablist-reorder; PR base bluent-v3. Unreleased v3 change only. Existing released 2.x MDI documentation remains authoritative until a separate v3 release.

## Sources of truth

- Issue #540: https://github.com/vrassouli/Bluent/issues/540
- Canonical component reference: docs/v3/components/mdi-tabs.md
- Reorder design/API: docs/v3/design/MDITAB-REORDER-DESIGN-AND-API-CONTRACT.md
- Base #492 design/API: docs/v3/design/MDITAB-DESIGN-AND-API-CONTRACT.md
- API/asset inventory: docs/v3/design/MDITAB-API-ASSET-INVENTORY.md
- Migration M108: docs/v3/design/MIGRATION-IMPACT-LEDGER.md
- Evidence: docs/v3/quality/evidence/issue-540/README.md
- AI review: docs/v3/quality/evidence/issue-540/AI-REVIEW.md
- Penpot file: Bluent v3 Design System, revision 1482; page 101: 0d7c2902-eb0f-8016-8009-1de839744f52; boards 0d7c2902-eb0f-8016-8009-1de839a26ef4, 0d7c2902-eb0f-8016-8009-1de8a3e439a1, 0d7c2902-eb0f-8016-8009-1de8a64c54e7.
- MDI source: src/Bluent.UI.Utilities/MdiTab/; base Skill: ../bluent-v3-mdi-tabs/SKILL.md.
- Shared TabList: src/Bluent.UI/Components/TabListComponent/; keyboard owner: src/Bluent.UI.Scripts/src/TabList/TabListKeyboard.ts.
- Demo: /mdi, src/Bluent.UI.Demo.Pages/Pages/Mdi/; Production InteractiveServer probe: /compatibility/mdi-server; Production InteractiveWebAssembly probe: /compatibility/mdi-wasm (src/Bluent.UI.Demo.Interactive.Client/Pages/MdiWebAssemblyProbe.razor).
- Tests: MdiTabOrderTests.cs, MdiTabRenderSemanticsTests.cs, TabListRenderSemanticsTests.cs.

## Public API and semantics

- Preserve #492 members/signatures. The only #540 MdiTabList additions are Reorderable : bool = false, TabOrder : IReadOnlyList<string>?, TabOrderChanged : EventCallback<IReadOnlyList<string>>.
- TabOrder uses stable TabId, never indices. Null means session order; a non-null list controls order. Duplicate IDs use their first occurrence, unknown IDs are ignored, and unlisted open docs append by original opening sequence.
- TabOrderChanged sends one immutable ordered ID snapshot after a successful move. The host owns persistence; @bind-TabOrder supports controlled restoration. An empty list restores opening sequence.
- Preserve selected TabId and component instance. Reorder must not call TabChanged or OnActivated/OnDeactivated.
- Shared TabList owns tab semantics, roving tabindex, Arrow/Home/End, RTL focus and overflow measurement. No second MDI keyboard handler.
- Shared TabList public API stays unchanged. MDI calls its internal Data-identity reorder coordination. Both registered lists (_tabs and _tabItems) must synchronize for selected index and More-menu SelectTabByData.
- Tab and Close remain sibling controls inside one composite Overflow item. Never nest interactive controls inside tab button.
- Move earlier/later are native named buttons outside role=tablist, disabled at boundaries, and operate on selected doc (including a tab selected from More).
- Reorder is implemented with native Move earlier/later buttons outside role=tablist. Pointer drag/drop is a future design exploration and is not exposed by #540.
- Localize names/status in English and Persian. Host dir controls RTL; reuse semantic theme roles. More-menu remains owned by Overflow/Popover/MenuList. Forced colors uses system Highlight; reduced motion avoids animated reflow.
- The selected document is reordered; TabOrder persists ordering only. More-menu selects a document; it does not host duplicate reorder buttons.

## Verification

~~~bash
dotnet test tests/RegexSampleGeneratorTest/RegexSampleGeneratorTest.csproj --configuration Release --no-restore --filter 'FullyQualifiedName~TabListRenderSemanticsTests|FullyQualifiedName~MdiTabRenderSemanticsTests|FullyQualifiedName~MdiTabOrderTests'
npm run build --prefix src/Bluent.UI.Scripts
npm run build:scss --prefix src/Bluent.UI
dotnet build src/Bluent.UI.Utilities/Bluent.UI.Utilities.csproj --configuration Release --no-restore -warnaserror
dotnet build src/Bluent.UI.Demo.Pages/Bluent.UI.Demo.Pages.csproj --configuration Release --no-restore -warnaserror
dotnet build src/Bluent.UI.Demo.SSR/Bluent.UI.Demo.SSR.csproj --configuration Release --no-restore -warnaserror
dotnet build src/Bluent.UI.Demo.Interactive.Client/Bluent.UI.Demo.Interactive.Client.csproj --configuration Release --no-restore -warnaserror
dotnet build Bluent.sln --configuration Release --no-restore -warnaserror
dotnet test Bluent.sln --configuration Release --no-build --no-restore
python3 scripts/quality/check_v3_docs_contract.py
python3 scripts/quality/check_v3_skill_contract.py
python3 scripts/quality/check_markdown_links.py
python3 scripts/quality/audit_v3_public_inventory.py --check
git diff --check
~~~

Chrome production evidence is 28/28 for each renderer on Chrome 159.0.8154.112 (1440x1000 and 320x900). Keep reports/screenshots and record the tested source SHA. Edge was not run because it is not installed on the connected MacBook. Exercise Move actions, More-menu selection, controlled-order round-trip, no duplicate docs, selection/activation invariance, boundaries, focus and Tab/Shift+Tab, Persian RTL, narrow viewport, themes, forced colors, reduced motion, cleanup and repeated open/close. Penpot page 101 revision 1482 has been updated to match the shipped global Move earlier/Move later controls and no-drag decision; its anatomy/API board was exported and visually inspected. Existing #492 evidence is predecessor evidence only, not proof of #540. Do not claim spoken AT/native OS Contrast Themes unless actually tested.

## Branch/release boundary

Everything remains on v3/issue-540-mditablist-reorder with PR base bluent-v3. Never merge into Dev/main/stable or publish/deploy 2.x. Follow Project #5 Backlog → Ready → In progress → Review → Done; Done only after accepted merge into bluent-v3.
