# Tree API and asset inventory (#477)

Status: source/API inventory complete · implementation isolated on v3/issue-477-tree.
Issue: https://github.com/vrassouli/Bluent/issues/477 · target branch: bluent-v3.

## Source and ownership map

| Concern | Current source |
|---|---|
| Root markup / component | src/Bluent.UI/Components/TreeComponent/Tree.razor |
| Root state, semantics and keyboard model | src/Bluent.UI/Components/TreeComponent/Tree.razor.cs |
| Item markup and nested group | src/Bluent.UI/Components/TreeComponent/TreeItem.razor |
| Item state, checkbox propagation, DnD and registration lifecycle | src/Bluent.UI/Components/TreeComponent/TreeItem.razor.cs |
| Checkbox enum | src/Bluent.UI/Components/TreeComponent/TreeCheckboxMode.cs |
| Shared drag context | src/Bluent.UI/Components/DndContext.cs |
| Per-tree JS module interop | src/Bluent.UI/Components/TreeComponent/TreeKeyboardInterop.cs |
| Keyboard listener / direction / link activation | src/Bluent.UI.Scripts/src/Tree/TreeKeyboard.ts |
| JS export | src/Bluent.UI.Scripts/src/index.ts |
| Component style source | src/Bluent.UI/Styles/Components/_tree.scss |
| Generated CSS source and shipped static asset | src/Bluent.UI/Styles/Components/components.css, src/Bluent.UI/wwwroot/bluent.ui.components.min.css |
| Generated ESM/global JS and maps | src/Bluent.UI.Scripts/dist/, src/Bluent.UI/wwwroot/ |
| Main showcase | src/Bluent.UI.Demo.Pages/Pages/Components/Trees.razor |
| Production InteractiveServer fixture | src/Bluent.UI.Demo.SSR/Components/Pages/TreeServerProbe.razor |
| Focused renderer/API regression suite | tests/RegexSampleGeneratorTest/TreeRenderSemanticsTests.cs |
| Existing released consumer contract | docs/components/tree.md (unchanged) |
| v3 reference | docs/v3/components/tree.md |
| v3 design/API contract | docs/v3/design/TREE-DESIGN-AND-API-CONTRACT.md |

## Public API boundary

The task preserves the source-backed direct parameters on Tree and TreeItem. SharedContext remains a CascadingParameter, not a direct Parameter. No new public component parameter, callback, enum value, method, data provider or density API is introduced. Tree.Items and TreeItem.Items remain read-only registered-item views, not parameters.

Tree owns the composite role/name, visible-item sequence, roving keyboard focus, semantic hierarchy metadata, optional aggregate checkbox semantics and the shared DndContext. TreeItem owns its item content, expansion/check state, nested group registration, native link parameters and item-specific drag behavior. Consumers own application data mutation, persistence, authorization and action meaning.

DndContext is also shared with non-Tree components; its public contract is not changed in this task.

## Existing API behavior and integration boundaries

- TreeCheckboxMode: None, Independent, Cascade, CascadeDown, CascadeUp.
- Expanded / ExpandedChanged and IsChecked / IsCheckedChanged remain the existing binding pairs.
- Href / Target keep native anchor behavior; ItemTemplate is presentational.
- OnItemDrop and OnInsertAfter report the drag context; consumer code updates its backing hierarchy.
- ItemsList / DataList<TItem> own flat list selection and provider-backed list virtualization. Their listbox semantics are not copied to Tree.
- NavList owns navigation landmarks and nested navigation behavior. Tree is not a nav or menu.
- Checkbox owns its native input rendering; Tree owns effective aggregate aria-checked semantics.
- HierarchyItemBrowser and its observations under #411 are a separate utility owner, not this component.

## Implemented and tested contract

- Named role=tree root, role=treeitem nodes, role=group nested items, branch-only aria-expanded and one-based level/position/set-size metadata.
- Roving tabindex; no synthetic aria-selected API.
- Arrow/Home/End/Enter/Space/type-ahead, RTL-aware physical horizontal direction and Alt+Arrow sibling reorder.
- Focus restoration when collapse hides the active descendant or when the active item/subtree is removed dynamically.
- Optional aria-checked true/false/mixed without a duplicate nested checkbox focus stop.
- Awaited checkbox cascades and event callbacks.
- DnD self/descendant rejection, root-level sibling insert-after, registration reconciliation and event unsubscription on disposal.
- Static/prerender JS guard, tree-root-scoped keyboard listener and idempotent JS detach path.

## Deliberately unsupported in this task

There is no ItemsProvider, built-in async child-loading contract or accessible Tree virtualization adapter. These are not documented as supported features. A future implementation needs a separate logical hierarchy model and a consumer/API decision covering visible logical order, scroll-to-index, off-screen navigation, loading/error/cancellation, localized status and ARIA metadata.

## Evidence

See docs/v3/quality/evidence/issue-477/README.md for the four current Chrome/Edge × WebAssembly/production InteractiveServer runs, six HtmlRenderer tests, Release builds and residual native accessibility boundaries.
