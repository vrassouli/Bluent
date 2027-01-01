# Tree Item — Bluent 3.0.0 consumer reference

> Contract baseline: v3.0.0 (1886403f11e4c547d9b394b0d269e743c15f3dd5).
> API tables are generated from the compiled public-contract snapshot.

## TreeItem

- Package: Bluent.UI
- Namespace: Bluent.UI.Components
- CLR type: Bluent.UI.Components.TreeItem
- Family: Tree
- Demo route: /components/tree-items
- Consumer role: nested-child
- Parent component: Tree
- Composition: TreeItem is a Tree node.

### Direct parameters

| Name | CLR type | Kind | EditorRequired | Default |
|---|---|---|---:|---|
| ChildContent | Microsoft.AspNetCore.Components.RenderFragment | render-fragment | No | Not explicitly initialized in source |
| Data | Object | parameter | No | Not explicitly initialized in source |
| DisableCheckBox | Boolean | parameter | No | Not explicitly initialized in source |
| DragData | System.Func`1<Object> | parameter | No | Not explicitly initialized in source |
| Expandable | Boolean | parameter | No | Not explicitly initialized in source |
| Expanded | Boolean | parameter | No | Not explicitly initialized in source |
| ExpandedChanged | Microsoft.AspNetCore.Components.EventCallback`1<Boolean> | event-callback | No | default! |
| ExpandedIcon | System.Nullable`1<Bluent.UI.Icons.IconDefinition> | parameter | No | Not explicitly initialized in source |
| Href | String | parameter | No | Not explicitly initialized in source |
| Icon | System.Nullable`1<Bluent.UI.Icons.IconDefinition> | parameter | No | Not explicitly initialized in source |
| IsChecked | System.Nullable`1<Boolean> | parameter | No | false |
| IsCheckedChanged | Microsoft.AspNetCore.Components.EventCallback`1<System.Nullable`1<Boolean>> | event-callback | No | default! |
| ItemTemplate | Microsoft.AspNetCore.Components.RenderFragment | render-fragment | No | Not explicitly initialized in source |
| OnClick | Microsoft.AspNetCore.Components.EventCallback | event-callback | No | default! |
| Target | String | parameter | No | Not explicitly initialized in source |
| Title | String | parameter | No | default! |
### Inherited Bluent and framework parameters

| Name | CLR type | Kind | EditorRequired | Default |
|---|---|---|---:|---|
| DisplayTooltipArrow | Boolean | parameter | No | Not explicitly initialized in source |
| Tooltip | String | parameter | No | Not explicitly initialized in source |
| TooltipAppearance | Bluent.UI.Components.PopoverAppearance | parameter | No | PopoverAppearance.Default |
| TooltipContent | Microsoft.AspNetCore.Components.RenderFragment | render-fragment | No | Not explicitly initialized in source |
| TooltipPlacement | Bluent.UI.Components.Placement | parameter | No | Placement.Top |
| AdditionalAttributes | System.Collections.Generic.Dictionary`2<String,Object> | parameter | No | Not explicitly initialized in source |
| Class | String | parameter | No | Not explicitly initialized in source |
| Style | String | parameter | No | Not explicitly initialized in source |
### Cascading parameters (not consumer-settable)

| Name | CLR type | Kind | EditorRequired | Default |
|---|---|---|---:|---|
| DndContext | Bluent.UI.Components.DndContext | cascading-parameter | No | Not explicitly initialized in source |
| ParentItem | Bluent.UI.Components.TreeItem | cascading-parameter | No | Not explicitly initialized in source |
| Tree | Bluent.UI.Components.Tree | cascading-parameter | No | Not explicitly initialized in source |
### Declared public CLR methods

These are public CLR declarations, not automatically supported consumer operations. Call only methods documented as consumer-callable.

- DisposeAsync():System.Threading.Tasks.ValueTask | generic=0
- GetClasses():System.Collections.Generic.IEnumerable`1<String> | generic=0

### Referenced public types

Use only the exact enum members listed in the Enum members section and the enum catalog; do not infer missing members.

- Bluent.UI.Components.DndContext
- Bluent.UI.Components.Tree
- Bluent.UI.Components.TreeItem


### Enum members

#### Bluent.UI.Components.PopoverAppearance

Default, Brand, Inverted

#### Bluent.UI.Components.Placement

Top, Bottom, Left, Right, TopStart, TopEnd, RightStart, RightEnd, BottomStart, BottomEnd, LeftStart, LeftEnd

### Defaults and content slots

Defaults shown in the API tables are source declaration initializers. When no initializer is shown, the default is not inferred. RenderFragment parameters are Razor content slots; cascading parameters are supplied by the owning parent and are not consumer-settable.

# Curated consumer guidance

## Purpose and ownership

TreeItem is the reusable row and nested-child composition primitive inside Tree. It is independently documented and designed, but it is not a standalone tree widget and must not be rendered outside a Tree root.

| Owner | Responsibility |
|---|---|
| Tree | Named role=tree root; visible-node order; roving Tab stop; arrow/Home/End/type-ahead navigation; hierarchy metadata; shared drag/drop context; Tree-level callbacks. |
| TreeItem | Row content, icon/disclosure presentation, nested child registration, link destination, expansion state and callback, nullable check state and callback, item-local click callback, and DnD participation. |
| Consumer | Accessible name for each Tree; application data, authorization, persistence, drop mutations and meaningful item actions. |

Do not build a second keyboard manager, focus manager, root role or selection model in TreeItem. The current API does not define an independent selected-node model. Focus, activation and checkbox state remain distinct; do not synthesize aria-selected.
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
