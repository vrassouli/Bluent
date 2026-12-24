# Bluent v3 HierarchyTreeBrowser — Issue #491

> **Merged into the unreleased v3 integration branch.** PR [#653](https://github.com/vrassouli/Bluent/pull/653) merged into `bluent-v3` on 2026-12-14 as `631803aaa669af50a8a12dba6029aff38fc36cbd`. Exact PR head `51efdfb310b4840a35b3e9efe1e89af9e0fb86eb` passed 10/10 hosted workflows. The v3 NuGet package remains unreleased. `HierarchyItemBrowser` remains a separate child scope under #539.

## Sources of truth

- Issue: https://github.com/vrassouli/Bluent/issues/491
- Canonical v3 reference: `docs/v3/components/hierarchy-tree-browser.md`
- Design/API contract: `docs/v3/design/HIERARCHY-TREE-BROWSER-DESIGN-AND-API-CONTRACT.md`
- API/assets: `docs/v3/design/HIERARCHY-TREE-BROWSER-API-ASSET-INVENTORY.md`
- Migration: `docs/v3/design/MIGRATION-IMPACT-LEDGER.md`, M75
- Evidence: `docs/v3/quality/evidence/issue-491/README.md`
- Owned Penpot: Bluent v3 Design System, file `b64f6665-c9ab-80b5-8008-c4ac99d9d000`, page 99 `cc9c0965-9d7a-8047-8009-186647e86c5e`; boards `cc9c0965-9d7a-8047-8009-18674436d54f`, `cc9c0965-9d7a-8047-8009-18674684d9e6`, `cc9c0965-9d7a-8047-8009-186748995d11`. These are AI-authored engineering design drafts; no human designer sign-off or pixel-diff certification is claimed.
- Browser source: `src/Bluent.UI.Utilities/Hierarchy/HierarchyTreeBrowser.razor(.cs)`.
- Recursive renderer: `src/Bluent.UI.Utilities/Hierarchy/HierarchyTreeItem.razor(.cs)`; keep its public CLR export for compatibility, but consumers should use `HierarchyTreeBrowser`.
- Shared semantic/keyboard owner: `src/Bluent.UI/Components/TreeComponent/`; see `docs/v3/components/tree.md` and `.agents/skills/bluent-v3-tree/SKILL.md`.
- Showcase: `/components/hierarchy-tree-browsers`, `src/Bluent.UI.Demo.Pages/Pages/Components/HierarchyTreeBrowsers.razor`.
- Renderer tests: `tests/RegexSampleGeneratorTest/HierarchyTreeBrowserRenderSemanticsTests.cs`.
- Production InteractiveServer fixture: `/compatibility/hierarchy-tree-browsers-server`, `src/Bluent.UI.Demo.SSR/Components/Pages/HierarchyTreeBrowsersServerProbe.razor`.
- Repeatable local/hosted Chrome or Edge CDP runtime probe: `scripts/quality/probe_v3_hierarchy_treebrowser.mjs`; Windows runner: `scripts/quality/run_v3_hierarchy_treebrowser_acceptance.ps1`; dedicated four-cell job: `hierarchy-treebrowser-491` in `.github/workflows/v3-compatibility-browsers.yml`; local JSON/PNG evidence under `docs/v3/quality/evidence/issue-491/runtime/`.

## API and ownership rules

- Preserve the existing direct parameters exactly: `GetHierarchyItems`, `ItemIcon`, `ItemOptions`, `OnItemDeselected`, `OnItemSelected`, `OnPathSelected`, `RootItemExpandedIcon`, `RootItemIcon`, `RootOnly`.
- Preserve the existing public methods exactly: `AddItem(HierarchyTreeItem)`, `IsSelected(HierarchyTreeItem)`, `OnItemClicked(HierarchyTreeItem)`, `RefreshAsync()`, `RemoveItem(HierarchyTreeItem)`. The `AddItem`, `IsSelected` and `OnItemClicked` methods are implementation-coupled renderer-registration/selection exports, not recommended consumer data commands; `RefreshAsync` is the supported refresh method. Do not add a new public API to solve this task.
- `ReadHierarchyItemsDelegate` receives null for root data or a slash-separated branch path for children. Provider is application-owned; sibling names must be unique within a path. `HierarchyRootItem` marks an expandable branch; `HierarchyItem` is a leaf; `Data` is opaque consumer metadata.
- Forward `AdditionalAttributes` to the composed `Tree` so consumers can supply `aria-label`, `aria-labelledby` and `data-*`. The shared Tree owns and filters structural `role`, `tabindex`, `id`, class and style. Do not introduce a parallel ARIA or keyboard system.
- Tree owns tree/treeitem/group roles, level/position metadata, one roving Tab stop, focus, Up/Down/Home/End and direction-aware Left/Right, Enter and Space. Keep focus, selection and checkbox state distinct. Do not infer `aria-selected`.
- `ItemOptions` is presentational only. Do not put buttons, links, checkboxes, inputs or other independently interactive descendants inside a treeitem.
- Preserve the `HierarchyTreeItem` exported type/signatures. It remains a recursive renderer, not an independently consumer-authored component.
- Latest request wins for child loading. A collapsed or disposed node must ignore a late provider result. Refresh marshals onto the component dispatcher and enumerates a snapshot because descendants can register/unregister while awaited provider calls complete. A production InteractiveServer probe invokes the refresh from a worker thread.
- No async cancellation/paging, accessible virtualization, search/filter, DnD, checkbox-selection, add/rename/delete, loading/empty/error slots, JS module, CSS bundle, global token or package dependency is introduced. Do not claim these capabilities.
- `HierarchyItemBrowser` is #539 scope. Do not edit its implementation or silently fold it into #491.

## Verification

```bash
dotnet test tests/RegexSampleGeneratorTest/RegexSampleGeneratorTest.csproj --configuration Release --no-restore --filter FullyQualifiedName~HierarchyTreeBrowserRenderSemanticsTests
dotnet build src/Bluent.UI.Utilities/Bluent.UI.Utilities.csproj --configuration Release --no-restore -warnaserror
dotnet build src/Bluent.UI.Demo.Pages/Bluent.UI.Demo.Pages.csproj --configuration Release --no-restore -warnaserror
dotnet build src/Bluent.UI.Demo.SSR/Bluent.UI.Demo.SSR.csproj --configuration Release --no-restore -warnaserror
python scripts/quality/check_v3_docs_contract.py
python scripts/quality/check_v3_skill_contract.py
python scripts/quality/check_markdown_links.py
python scripts/quality/audit_v3_public_inventory.py --check
dotnet build Bluent.sln --configuration Release --no-restore -warnaserror
dotnet test Bluent.sln --configuration Release --no-build --no-restore
git diff --check
```

The dedicated GitHub Actions four-cell matrix runs only for PR head `v3/issue-491-hierarchy`. Browser forced-colors emulation and Chromium AX are not native Windows Contrast Themes or spoken screen-reader acceptance. Never claim unrun tests.

## Branch/release guardrail

All files, docs, Skill, tests, demo and generated evidence remain on `v3/issue-491-hierarchy` and its PR targets `bluent-v3`. Never merge/cherry-pick into `Dev`, `main` or stable/2.x; do not publish packages or deploy. Keep Project #5 In progress until a reviewable PR, required evidence and exact-head CI are ready; then Review. Done only after acceptance and merge into `bluent-v3`.
