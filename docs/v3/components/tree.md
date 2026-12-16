# Tree â€” Bluent v3 component reference

> **Unreleased Â· Issue #477 Â· task branch v3/issue-477-tree.** This v3 reference is for the isolated bluent-v3 program, not a released package. Released consumers must continue using the [2.x Tree reference](../../components/tree.md).

## Identity and design

The independently documented [TreeItem component reference](tree-item.md) covers the row API and states while preserving this page as the source of truth for the parent Tree keyboard, focus and hierarchy contract.

- Package / namespace: Bluent.UI / Bluent.UI.Components.
- Source: src/Bluent.UI/Components/TreeComponent/.
- Issue: https://github.com/vrassouli/Bluent/issues/477
- Owned Penpot file: Bluent v3 Design System, Page 86. Boards: anatomy/API f7ee29a8-1f36-8010-8008-15f1b0944167; states/theme/responsive f7ee29a8-1f36-8010-8008-15f1b659f783; keyboard/accessibility/RTL/lifecycle f7ee29a8-1f36-8010-8008-15f1bc701137.
- Review marker: AI REVIEWED Â· DELEGATED. This records the agent's design/engineering review, not a human designer signature, pixel-diff certification or native OS/AT acceptance.

## Purpose and semantics

Tree is a hierarchical exploration and action component, not a Listbox, Menu, NavList or DataList. Its current public API has no selected-node model. Focus, activation/navigation and check state are separate. Do not synthesize aria-selected from focus or IsChecked.

Consumers must give each Tree root an accessible name using aria-label or aria-labelledby. Rendered semantics:

- Root: role=tree.
- Each item: role=treeitem, aria-level, aria-posinset and aria-setsize.
- Branch only: aria-expanded=true|false. Leaves omit aria-expanded.
- Nested children: role=group inside their parent treeitem.
- Checkbox mode only: aria-checked=true|false|mixed on the owning treeitem.

The treeitem owns the effective aggregate checked state. The visual nested Checkbox is not a second tab stop or separate accessibility control. Href/Target preserve native anchors without creating extra Tab stops inside the composite.

## Existing public API

### Tree

| Parameter | Type | Default / behavior |
|---|---|---|
| ChildContent | RenderFragment? | Composed TreeItem children. |
| CheckboxMode | TreeCheckboxMode | None. |
| CircularCheckboxes | bool | false. |
| Draggable | bool | false. |
| Orderable | bool | false. |
| ToggleSubItemsOnClick | bool | true. |
| ToggleCheckStateOnClick | bool | false. |
| OnClick | EventCallback<TreeItem> | Tree-level item callback. |
| OnItemDrop | EventCallback<DndContext> | Drop-onto-item callback. |
| OnInsertAfter | EventCallback<DndContext> | Insert-after callback. |
| CanDrop | Func<object, object, bool>? | Optional source/target guard. |
| CanDrag | Func<object, bool> | Defaults to allow. |
| CanReorder | Func<object, bool> | Defaults to allow. |

SharedContext is a CascadingParameter that supplies an optional DndContext; it is not a direct component parameter. Tree.Items is a public read-only view of registered root items, not a parameter.

### TreeItem

| Parameter | Type | Default / behavior |
|---|---|---|
| Title | string | Item text/name. |
| Icon, ExpandedIcon | IconDefinition? | Optional leading / expanded icons. |
| Expanded | bool | false; ExpandedChanged / @bind-Expanded. |
| ExpandedChanged | EventCallback<bool> | Expanded-state notification. |
| DisableCheckBox | bool | false. |
| IsChecked | bool? | false; IsCheckedChanged / @bind-IsChecked. |
| IsCheckedChanged | EventCallback<bool?> | Nullable check-state callback. |
| OnClick | EventCallback | Item activation callback. |
| Data | object? | Consumer-owned data. |
| Href, Target | string? | Native link destination/target. |
| DragData | Func<object> | Defaults to Data ?? this. |
| ChildContent, ItemTemplate | RenderFragment? | Nested items or presentational content. |
| Expandable | bool | Allows a branch before children are present. |

TreeItem also receives cascading Tree, DndContext and ParentItem. Its public Items property is a read-only registered-child view, not a parameter. Both components inherit common identity, class/style, AdditionalAttributes and tooltip/lifecycle members from BluentUiComponentBase.

TreeCheckboxMode values: None, Independent, Cascade, CascadeDown and CascadeUp. These are existing checkbox propagation modes, not selection modes.

## Usage

~~~razor
@using Bluent.UI.Components

<Tree aria-label="Project navigation">
    <TreeItem Title="Workspace" Expanded>
        <TreeItem Title="Bluent" Expanded>
            <TreeItem Title="Components">
                <TreeItem Title="Tree" />
                <TreeItem Title="Button" />
            </TreeItem>
            <TreeItem Title="Documentation" />
        </TreeItem>
        <TreeItem Title="PuyaStudio" />
    </TreeItem>
</Tree>
~~~

Checkbox mode uses the existing nullable IsChecked / IsCheckedChanged pair. The sample page contains complete independent, cascade, cascade-up and cascade-down scenarios.

## Keyboard and focus

The tree is one composite Tab stop; Tab and Shift+Tab leave it.

| Key | LTR | RTL |
|---|---|---|
| ArrowDown / ArrowUp | Next / previous visible item | Same |
| ArrowRight | Expand branch; otherwise enter first child | Collapse; otherwise move to parent |
| ArrowLeft | Collapse; otherwise move to parent | Expand branch; otherwise enter first child |
| Home / End | First / last visible item | Same |
| Enter | Activate default action or native link | Same |
| Space | Toggle check state when CheckboxMode is enabled | Same |
| Printable characters | Locale-aware type-ahead | Same |
| Alt+ArrowUp / Alt+ArrowDown | Request sibling reorder when Orderable is enabled | Same |

Focus is visually distinct from checked state. Moving focus does not set aria-selected. Horizontal navigation follows the visual hierarchy in RTL. Collapsing a branch while a descendant is focused returns focus to the branch. Removing the active item/subtree restores focus to a surviving parent or the first remaining visible item.

## Checkbox and drag/drop

CheckboxMode=None emits no aria-checked. In checkbox modes, the treeitem exposes its effective true/false/mixed state. The visual Checkbox is removed from the Tab order and accessibility tree to avoid duplicate controls.

ToggleSubItemsOnClick and ToggleCheckStateOnClick retain their existing defaults and meaning. Disclosure is a separate pointer hit target; keyboard disclosure belongs to the Tree root.

Drag/drop remains application-owned. Tree reports source/target through DndContext, OnItemDrop and OnInsertAfter; the consumer updates its backing hierarchy. Drops onto the source or one of its descendants are rejected. Root siblings participate in insert-after ordering. Callback/cascade work is awaited and drag subscriptions detach on reparent/disposal.

ItemTemplate should be presentational. Do not place independent interactive controls inside a treeitem. Native anchors are supported through Href/Target.

## Dynamic data and explicit non-features

Dynamic composition works when the consumer updates ChildContent with stable Blazor keys. Expandable can expose a branch before children render.

The current Tree API does not provide an ItemsProvider, asynchronous child loading, retry/loading/error/cancellation UI or built-in virtualization. Nesting Virtualize<TItem> inside ChildContent alone does not create accessible tree virtualization. A future adapter needs a logical visible-node sequence, off-screen keyboard navigation, scroll-to-index and correct ARIA sibling metadata; it needs its own API/design/acceptance issue.

## Visual and runtime behavior

Labels wrap instead of silently clipping. Layout uses logical inline positioning and supports RTL; Persian content is included in the demo. Default row target is 36px. A 28px compact specimen is exploratory, not a public density parameter.

Light/Dark, hover, focus-visible, checked/drag-over, browser-emulated forced-colors and reduced-motion behavior are implemented using existing theme/component styles. Browser media emulation is not native Windows Contrast Themes acceptance.

## Demo, tests and evidence

- Demo: src/Bluent.UI.Demo.Pages/Pages/Components/Trees.razor, route /components/trees.
- InteractiveServer fixture: /compatibility/trees-server.
- Focused tests: tests/RegexSampleGeneratorTest/TreeRenderSemanticsTests.cs.
- Browser runner/probe: scripts/quality/run_v3_tree_browser.ps1 and probe_v3_tree_browser.mjs.
- [Design/API contract](../design/TREE-DESIGN-AND-API-CONTRACT.md)
- [Source/API/asset inventory](../design/TREE-API-ASSET-INVENTORY.md)
- [Quality evidence and review](../quality/evidence/issue-477/README.md)
- [Migration M64](../design/MIGRATION-IMPACT-LEDGER.md)

The local Chrome/Edge Ã— WebAssembly/production InteractiveServer matrix passes 98/98 assertions on 2026-12-12. The Server cells also verify active-node removal/focus restoration and SignalR WebSocket 101. Seven focused HtmlRenderer/API tests pass. Native Windows Contrast Themes, spoken screen-reader output, independent human design signature, pixel-diff certification and blanket WCAG certification are not claimed. The 2.x Tree reference remains authoritative.
