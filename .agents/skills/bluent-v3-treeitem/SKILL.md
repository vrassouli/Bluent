# Bluent v3 TreeItem — Issue #520 Skill

This Skill applies to the independent TreeItem child-component documentation/showcase task on v3/issue-520-treeitem, targeting bluent-v3. It does not replace the released 2.x Tree consumer reference or the parent Tree implementation delivered by #477.

## Sources

- Issue: https://github.com/vrassouli/Bluent/issues/520
- Canonical TreeItem reference: docs/v3/components/tree-item.md
- Design/API contract: docs/v3/design/TREEITEM-DESIGN-AND-API-CONTRACT.md
- Source/API/asset inventory: docs/v3/design/TREEITEM-API-ASSET-INVENTORY.md
- Migration: docs/v3/design/MIGRATION-IMPACT-LEDGER.md, M87
- Penpot file b64f6665-c9ab-80b5-8008-c4ac99d9d000, page 9496bca2-43d8-8054-8009-1aaf5613399d; boards 9496bca2-43d8-8054-8009-1aaf563c8dd7, 9496bca2-43d8-8054-8009-1aaf57a48730, 9496bca2-43d8-8054-8009-1aaf9f4e158c; native row state variant container 9496bca2-43d8-8054-8009-1aafadd70f66.
- Source: src/Bluent.UI/Components/TreeComponent/TreeItem.razor(.cs).
- Parent owner: src/Bluent.UI/Components/TreeComponent/Tree.razor(.cs) and src/Bluent.UI.Scripts/src/Tree/TreeKeyboard.ts.
- Demo: /components/tree-items, src/Bluent.UI.Demo.Pages/Pages/Components/TreeItems.razor and TreeItemShowcase.razor; production Server fixture src/Bluent.UI.Demo.SSR/Components/Pages/TreeItemsServerProbe.razor.
- Tests: tests/RegexSampleGeneratorTest/TreeRenderSemanticsTests.cs.
- Dedicated browser acceptance: scripts/quality/run_v3_treeitem_showcase.ps1 and scripts/quality/probe_v3_treeitem_showcase.mjs. Parent family runner: scripts/quality/run_v3_tree_browser.ps1.

## Non-negotiable API and behavior

- Preserve all 16 current TreeItem direct parameters and their source types/defaults. Tree, DndContext and ParentItem are cascades; Items is a read-only registered-child view.
- TreeItem is valid only within Tree. Do not create a second root, role/tree name, visible-item sequence, roving focus model or keyboard handler.
- Preserve role=treeitem, parent-supplied level/position metadata, branch-only aria-expanded, and checkbox-mode-only aria-checked. Never invent aria-selected.
- Focus, activation and checked state are distinct. Tree exclusively owns ArrowUp/Down, Home/End, Enter, Space-in-checkbox-mode, type-ahead and RTL-aware horizontal keys. Tab is not trapped.
- Href / Target preserve native anchors. ItemTemplate remains presentational; never nest independent interactive descendants.
- TreeItem registers with its current Tree/ParentItem, removes previous registration on reparent, unregisters on disposal and detaches DndContext event subscriptions.
- Keep the existing 36px row target. Do not add size/density, async provider, virtualization, selection API, extra checkbox modes, new JS or package dependencies without a separate approved issue.
- DnD remains consumer-data-owned. Reject self/descendant drops; shared DndContext and Tree own the overall operation.

## Verification

Run from the repo root:

~~~powershell
dotnet test tests/RegexSampleGeneratorTest/RegexSampleGeneratorTest.csproj --configuration Release --no-restore --filter FullyQualifiedName~TreeRenderSemanticsTests
dotnet build src/Bluent.UI/Bluent.UI.csproj --configuration Release --no-restore -warnaserror
dotnet build src/Bluent.UI.Demo.Pages/Bluent.UI.Demo.Pages.csproj --configuration Release --no-restore -warnaserror
python scripts/quality/check_v3_docs_contract.py
python scripts/quality/check_v3_skill_contract.py
python scripts/quality/check_markdown_links.py
python scripts/quality/audit_v3_public_inventory.py --check
dotnet build Bluent.sln --configuration Release --no-restore -warnaserror
dotnet test Bluent.sln --configuration Release --no-build --no-restore
~~~

For browser acceptance, exercise /components/tree-items in Chrome and Edge with WebAssembly and production-published InteractiveServer. The existing /components/trees 98/98 matrix is inherited parent-family evidence, not a substitute for the new route. Record exact cell, runtime, assertion count and failures. Browser-forced-colors is emulation, not native OS contrast; AX snapshots are not spoken screen-reader acceptance.

## Branch and release boundary

All work stays on v3/issue-520-treeitem; PR base is bluent-v3 only. Do not merge to Dev/main, modify 2.x docs/assets, publish stable NuGet, tag, release or deploy. Project #5 follows Backlog -> Ready -> In progress -> Review -> Done. Do not mark Done before accepted merge into bluent-v3.
