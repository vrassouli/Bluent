# Tree — Bluent 3.0.0 consumer reference

> Contract baseline: v3.0.0 (1886403f11e4c547d9b394b0d269e743c15f3dd5).
> API tables are generated from the compiled public-contract snapshot.

## Tree

- Package: Bluent.UI
- Namespace: Bluent.UI.Components
- CLR type: Bluent.UI.Components.Tree
- Family: Tree
- Demo route: /components/trees
- Consumer role: standalone-component
- Composition: No parent component is declared by the audited consumer contract.

### Direct parameters

| Name | CLR type | Kind | EditorRequired | Default |
|---|---|---|---:|---|
| CanDrag | System.Func`2<Object,Boolean> | parameter | No | _ => true |
| CanDrop | System.Func`3<Object,Object,Boolean> | parameter | No | Not explicitly initialized in source |
| CanReorder | System.Func`2<Object,Boolean> | parameter | No | _ => true |
| CheckboxMode | Bluent.UI.Components.TreeCheckboxMode | parameter | No | TreeCheckboxMode.None |
| ChildContent | Microsoft.AspNetCore.Components.RenderFragment | render-fragment | No | Not explicitly initialized in source |
| CircularCheckboxes | Boolean | parameter | No | Not explicitly initialized in source |
| Draggable | Boolean | parameter | No | Not explicitly initialized in source |
| OnClick | Microsoft.AspNetCore.Components.EventCallback`1<Bluent.UI.Components.TreeItem> | event-callback | No | Not explicitly initialized in source |
| OnInsertAfter | Microsoft.AspNetCore.Components.EventCallback`1<Bluent.UI.Components.DndContext> | event-callback | No | Not explicitly initialized in source |
| OnItemDrop | Microsoft.AspNetCore.Components.EventCallback`1<Bluent.UI.Components.DndContext> | event-callback | No | Not explicitly initialized in source |
| Orderable | Boolean | parameter | No | Not explicitly initialized in source |
| ToggleCheckStateOnClick | Boolean | parameter | No | Not explicitly initialized in source |
| ToggleSubItemsOnClick | Boolean | parameter | No | true |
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
| SharedContext | Bluent.UI.Components.DndContext | cascading-parameter | No | Not explicitly initialized in source |
### Declared public CLR methods

These are public CLR declarations, not automatically supported consumer operations. Call only methods documented as consumer-callable.

- GetClasses():System.Collections.Generic.IEnumerable`1<String> | generic=0

### Referenced public types

Use only the exact enum members listed in the Enum members section and the enum catalog; do not infer missing members.

- Bluent.UI.Components.DndContext
- Bluent.UI.Components.TreeCheckboxMode


### Enum members

#### Bluent.UI.Components.TreeCheckboxMode

None, Independent, Cascade, CascadeDown, CascadeUp

#### Bluent.UI.Components.PopoverAppearance

Default, Brand, Inverted

#### Bluent.UI.Components.Placement

Top, Bottom, Left, Right, TopStart, TopEnd, RightStart, RightEnd, BottomStart, BottomEnd, LeftStart, LeftEnd

### Defaults and content slots

Defaults shown in the API tables are source declaration initializers. When no initializer is shown, the default is not inferred. RenderFragment parameters are Razor content slots; cascading parameters are supplied by the owning parent and are not consumer-settable.

# Curated consumer guidance

## Purpose and semantics

Consumers must give each Tree root an accessible name using aria-label or aria-labelledby. Rendered semantics:

- Root: role=tree.
- Each item: role=treeitem, aria-level, aria-posinset and aria-setsize.
- Branch only: aria-expanded=true|false. Leaves omit aria-expanded.
- Nested children: role=group inside their parent treeitem.
- Checkbox mode only: aria-checked=true|false|mixed on the owning treeitem.

The treeitem owns the effective aggregate checked state. The visual nested Checkbox is not a second tab stop or separate accessibility control. Href/Target preserve native anchors without creating extra Tab stops inside the composite.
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
## Dynamic data and explicit non-features

Dynamic composition works when the consumer updates ChildContent with stable Blazor keys. Expandable can expose a branch before children render.
## Visual and runtime behavior

Labels wrap instead of silently clipping. Layout uses logical inline positioning and supports RTL; Persian content is included in the demo. Default row target is 36px. A 28px compact specimen is exploratory, not a public density parameter.

Light/Dark, hover, focus-visible, checked/drag-over, browser-emulated forced-colors and reduced-motion behavior are implemented using existing theme/component styles. Browser media emulation is not native Windows Contrast Themes acceptance.
