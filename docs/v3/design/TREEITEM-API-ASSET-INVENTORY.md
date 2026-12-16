# TreeItem source / API / asset inventory (#520)

> Source-backed inventory for the independent TreeItem row reference. The runtime implementation and shared keyboard behavior are part of Tree #477; this issue documents and demonstrates the TreeItem child contract without cloning the parent widget.

| Area | Current source / contract |
|---|---|
| Component markup | src/Bluent.UI/Components/TreeComponent/TreeItem.razor |
| Component logic | src/Bluent.UI/Components/TreeComponent/TreeItem.razor.cs |
| Parent root / keyboard owner | src/Bluent.UI/Components/TreeComponent/Tree.razor(.cs) |
| Shared keyboard interop | src/Bluent.UI/Components/TreeComponent/TreeKeyboardInterop.cs, src/Bluent.UI.Scripts/src/Tree/TreeKeyboard.ts |
| Component styles | src/Bluent.UI/Styles/Components/_tree.scss |
| Direct parameters | Title, Icon, ExpandedIcon, Expanded, DisableCheckBox, ExpandedChanged, IsChecked, IsCheckedChanged, OnClick, Data, Href, Target, DragData, ChildContent, ItemTemplate, Expandable |
| Cascades | Tree, DndContext, ParentItem |
| Read-only view | Items : IReadOnlyList<TreeItem> (registered child items; not a parameter) |
| Localized resources | None owned by TreeItem. Any new consumer-facing strings must remain caller-supplied unless a separately approved feature needs localization. |
| JS module | No TreeItem-owned module; parent Tree uses the shared Tree keyboard module. |
| Demo | src/Bluent.UI.Demo.Pages/Pages/Components/TreeItems.razor (route wrapper) and TreeItemShowcase.razor, route /components/tree-items |
| Existing family demo | src/Bluent.UI.Demo.Pages/Pages/Components/Trees.razor, route /components/trees |
| Focused tests | tests/RegexSampleGeneratorTest/TreeRenderSemanticsTests.cs |
| Dedicated browser runner | scripts/quality/run_v3_treeitem_showcase.ps1 and scripts/quality/probe_v3_treeitem_showcase.mjs |
| InteractiveServer fixture | src/Bluent.UI.Demo.SSR/Components/Pages/TreeItemsServerProbe.razor |
| Parent browser probes | scripts/quality/run_v3_tree_browser.ps1, scripts/quality/probe_v3_tree_browser.mjs |
| Canonical reference | docs/v3/components/tree-item.md |
| Design / API contract | docs/v3/design/TREEITEM-DESIGN-AND-API-CONTRACT.md |
| Migration | docs/v3/design/MIGRATION-IMPACT-LEDGER.md, M87 |
| Evidence | docs/v3/quality/evidence/issue-520/README.md |
| Task Skill | .agents/skills/bluent-v3-treeitem/SKILL.md |

## Ownership / exclusions

Tree owns root semantics, focus and keyboard navigation, visible hierarchy order, hierarchy metadata and shared DnD context. TreeItem owns the row and item-specific callback/registration lifecycle.

No standalone TreeItem root, selected-node model, async child provider, virtualization adapter, new cascade, size/density parameter, independent keyboard handler, JavaScript, CSS token or package dependency is introduced by this issue.
