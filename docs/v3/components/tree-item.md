# TreeItem — Bluent v3 component reference

> Unreleased · Issue #520 · task branch v3/issue-520-treeitem. This v3 child-component contract builds on the Tree family implementation in #477. Released consumers must continue using the existing 2.x Tree reference.

## Purpose and ownership

TreeItem is the reusable row and nested-child composition primitive inside Tree. It is independently documented and designed, but it is not a standalone tree widget and must not be rendered outside a Tree root.

| Owner | Responsibility |
|---|---|
| Tree | Named role=tree root; visible-node order; roving Tab stop; arrow/Home/End/type-ahead navigation; hierarchy metadata; shared drag/drop context; Tree-level callbacks. |
| TreeItem | Row content, icon/disclosure presentation, nested child registration, link destination, expansion state and callback, nullable check state and callback, item-local click callback, and DnD participation. |
| Consumer | Accessible name for each Tree; application data, authorization, persistence, drop mutations and meaningful item actions. |

Do not build a second keyboard manager, focus manager, root role or selection model in TreeItem. The current API does not define an independent selected-node model. Focus, activation and checkbox state remain distinct; do not synthesize aria-selected.

## Public API

Namespace: Bluent.UI.Components.

| Direct parameter | Type | Default / contract |
|---|---|---|
| Title | string | Item text when no ItemTemplate is supplied. |
| Icon | IconDefinition? | Optional leading icon. |
| ExpandedIcon | IconDefinition? | Optional icon for the expanded state. |
| Expanded | bool | Initial/externally supplied expansion state; ExpandedChanged reports user changes. |
| ExpandedChanged | EventCallback<bool> | Next expansion value. |
| Expandable | bool | Advertises a branch before children are rendered. |
| ChildContent | RenderFragment? | Nested TreeItem children. |
| ItemTemplate | RenderFragment? | Presentational replacement for the default title content. |
| DisableCheckBox | bool | Prevents check-state changes for this item. |
| IsChecked | bool? | Nullable check state; null is the mixed state when the owning Tree checkbox mode supports it. |
| IsCheckedChanged | EventCallback<bool?> | Next check-state value. |
| OnClick | EventCallback | Item-local activation callback. |
| Data | object? | Consumer-owned item data. |
| Href | string? | Native anchor destination. |
| Target | string? | Native anchor target. |
| DragData | Func<object> | Drag payload; defaults to Data ?? this. |

Tree, DndContext and ParentItem are cascading parameters, not direct consumer parameters. Items is a public read-only view of registered child items, not a parameter. Common identity, class/style, unmatched attributes and tooltip/lifecycle members are inherited from BluentUiComponentBase.

### Binding examples

~~~razor
@using Bluent.UI.Components

<Tree aria-label="Project files">
    <TreeItem Title="Source" @bind-Expanded="_sourceExpanded">
        <TreeItem Title="TreeItem.razor" />
    </TreeItem>
</Tree>

<Tree CheckboxMode="TreeCheckboxMode.Independent" aria-label="Review tasks">
    <TreeItem Title="Review source"
              IsChecked="@_sourceChecked"
              IsCheckedChanged="OnSourceCheckedChanged" />
</Tree>
~~~

The caller owns the bound values. ExpandedChanged and IsCheckedChanged report the next state; they do not create a standalone data store or persistence layer.

## Rendered semantics

- Root Tree requires a consumer-supplied aria-label or aria-labelledby.
- Each item renders role=treeitem, aria-level, aria-posinset, aria-setsize and a Tree-assigned tabindex.
- Only branches render aria-expanded; leaves omit it.
- Child items render in a nested role=group.
- aria-checked is emitted only when the parent Tree enables a checkbox mode. The effective checked state is exposed on the owning treeitem.
- The visual disclosure and checkbox indicators do not become additional Tab stops or separate accessibility controls.
- TreeItem does not emit aria-selected. Do not infer selection from focus or IsChecked.
- Safe consumer attributes such as aria-label and data-* are forwarded. Tree-owned structural attributes (role, tabindex, id, class/style, hierarchy position, expansion and checked state) cannot be overridden through unmatched attributes.

ItemTemplate is presentational content. Do not place independent interactive descendants inside a treeitem. When an item needs a native link, use Href and Target; the component preserves the anchor and keeps it out of the composite's additional Tab sequence.

## Interaction and state

| State / capability | Contract |
|---|---|
| Branch / leaf | A branch has children or Expandable=true; only a branch exposes expansion state. |
| Collapsed / expanded | Expanded and ExpandedChanged are the existing state pair. Tree owns keyboard disclosure; TreeItem supplies the row and pointer disclosure presentation. |
| Checkbox | Tree.CheckboxMode controls None, Independent, Cascade, CascadeDown or CascadeUp. DisableCheckBox blocks changes for the item. |
| Focus | Tree assigns exactly one visible item to the Tab order. Focus is not selection. |
| Links | Href / Target preserve native anchors. |
| Drag / drop | Tree and DndContext own the shared operation; TreeItem registers item identity and participates in drop-target / insert-after rendering. Consumer updates its own data. |
| Lifecycle | Registration follows the current Tree/ParentItem cascade. Reparenting detaches the previous registration; disposal unregisters and detaches DndContext events. |

### Keyboard owner: Tree

Tree handles ArrowUp/ArrowDown, Home/End, Enter, Space in checkbox mode, locale-aware type-ahead, and direction-aware ArrowLeft/ArrowRight. The horizontal meaning mirrors in RTL. Tab and Shift+Tab are never trapped. TreeItem must not add competing key listeners.

## Visual contract

- Existing v3 row target is 36px. The 28px compact specimen is exploratory only; no public density/size parameter is introduced.
- Logical indentation and disclosure placement mirror in RTL while DOM order remains semantic.
- Long labels wrap/reflow rather than requiring a second horizontal scroll region.
- Row styles are reviewed for rest, hover, focus-visible, checked/mixed, disabled-checkbox, dragging/drop-target and insert-after states.
- Light, Dark, brand and forced-colors intent, Persian RTL and narrow reflow are covered by the owned design boards. Browser-emulated forced-colors does not prove native OS contrast support.

## Demo, tests and design evidence

- Dedicated showcase: /components/tree-items, src/Bluent.UI.Demo.Pages/Pages/Components/TreeItems.razor and TreeItemShowcase.razor.
- Parent family showcase: /components/trees.
- Renderer/API tests: tests/RegexSampleGeneratorTest/TreeRenderSemanticsTests.cs.
- Parent behavior/browser evidence: Tree #477 evidence, docs/v3/quality/evidence/issue-477/README.md.
- Design/API contract: ../design/TREEITEM-DESIGN-AND-API-CONTRACT.md.
- Source/API/asset inventory: ../design/TREEITEM-API-ASSET-INVENTORY.md.
- Migration: ../design/MIGRATION-IMPACT-LEDGER.md, M89.
- Retained evidence: ../quality/evidence/issue-520/README.md.

The dedicated route passes 70/70 local browser assertions across Chrome/Edge and WebAssembly/production InteractiveServer; both Server runs confirmed SignalR WebSocket 101. Native OS Contrast Themes and spoken assistive-technology output were not tested. This work documents and independently demonstrates the existing TreeItem child API; it does not replace or fork the Tree root behavior delivered by #477. Existing 2.x source and consumer documentation remain authoritative for released packages.
