# Overflow composition

> **Bluent v3 task-branch record — Issue #472; unreleased.** Overflow is shared infrastructure, not a consumer-instantiable component. This page documents the existing abstract composition contract and concrete consumers; it does not introduce a standalone Overflow API.

## Identity

| Field | Verified value |
|---|---|
| Package / namespace | Bluent.UI / Bluent.UI.Components |
| Public host type | public abstract partial class Overflow |
| Shared item base | OverflowItemComponentBase |
| Render context | Bluent.UI.Components.OverflowComponent.OverflowRenderContext |
| Task branch | v3/issue-472-overflow |
| Integration target | bluent-v3 |
| Issue | [#472](https://github.com/vrassouli/Bluent/issues/472) |
| Design / API decision | [Design and API contract](../design/OVERFLOW-DESIGN-AND-API-CONTRACT.md) |
| API / asset inventory | [Inventory](../design/OVERFLOW-API-ASSET-INVENTORY.md) |

## What it is

Overflow is an abstract composition base inherited by controls that keep a primary strip and an equivalent menu representation. The same ChildContent is rendered twice under OverflowRenderContext:

1. Primary content receives RenderOverflowMenuItem = false.
2. The retained Popover surface contains a MenuList, where the same content receives RenderOverflowMenuItem = true.

OverflowItemComponentBase chooses the concrete primary or menu renderer from that cascading context. The host base supplies the common menu trigger, positioning, overflow measurement and lifecycle. Concrete host/item pairs remain the consumer-facing API.

**Do not use a direct Overflow element in application Razor.** It is abstract. Use an actual host such as Toolbar with ToolbarButton / ToolbarDivider, or TabList with Tab.

## Source-backed host API

The direct public parameters on Overflow are:

| Parameter | Type | Default | Contract |
|---|---|---|---|
| ChildContent | RenderFragment? | null | Content rendered in both primary and overflow-menu contexts. |
| Orientation | Orientation | Horizontal | Selects horizontal/vertical layout, measurement axis and Popover placement. |

The type inherits common Bluent component and Tooltip members through BluentUiComponentBase. It exposes no independent Size, Appearance, Shape, Disabled, Value, event callback, or @bind contract. Protected CheckOverflow() is a host extension hook; it schedules a measurement for the next interactive render. CloseOverflowAsync(bool restoreFocus = false) is internal and used by concrete consumers.

The separate public abstract OverflowItemComponentBase receives cascading Overflow and OverflowRenderContext references and requires concrete item types to implement primary and menu render methods. OverflowRenderContext is a public support type in Bluent.UI.Components.OverflowComponent; it carries the RenderOverflowMenuItem flag and an internal item-index sequence.

## Concrete consumers

### Toolbar

- Host: Toolbar inherits Overflow.
- Contextual trigger name: **More commands**.
- Items: ToolbarButton and ToolbarDivider.
- Primary rendering uses Bluent Button; menu rendering uses MenuItem and MenuDivider.
- ToolbarButton carries its command/link/dropdown/toggled properties into the corresponding primary and menu representation.

Existing showcase: [components/toolbars](../../../src/Bluent.UI.Demo.Pages/Pages/Components/Toolbars.razor).

~~~razor
<Toolbar>
    <ToolbarButton Text="Open" Icon="@FluentIcons.FolderOpen" OnClick="OpenDocument" />
    <ToolbarButton Text="Save" Icon="@FluentIcons.Save" OnClick="SaveDocument" />
    <ToolbarDivider />
    <ToolbarButton Text="Undo" Icon="@FluentIcons.ArrowUndo" OnClick="Undo" />
</Toolbar>
~~~

### TabList

- Host: TabList inherits Overflow.
- Contextual trigger name: **More tabs**.
- Items: Tab.
- TabList opts into an overflow-items wrapper so its primary tab semantics can remain on the inner container. The overflow trigger stays outside the tablist.
- The menu representation is a MenuItem; it is not a second role=tab.
- TabListKeyboardInterop owns panel-tab arrow/Home/End focus movement. Overflow must not add another keyboard dispatcher.
- Popover/MenuList own open/close, dismissal and focus restoration. The existing managed-menu Button cascade prevents a competing Button/Tooltip Popover.

Existing showcase: [components/tablists](../../../src/Bluent.UI.Demo.Pages/Pages/Components/TabLists.razor), including the Keyboard and Overflow specimen.

~~~razor
<TabList aria-label="Workspace pages" SelectedIndex="0">
    <Tab Text="Overview" />
    <Tab Text="Documents" />
    <Tab Text="Activity" />
    <Tab Text="Settings" />
</TabList>
~~~

These are consumer examples of the host/item pairs, not examples of a standalone Overflow component.

## Layout and measurement

The root receives .bui-overflow and one orientation class. The optional .overflow-items container is used by hosts that need a separate semantic/measurement wrapper. Items that move to the menu are marked .overflowing; CSS hides them in the primary strip while the retained menu surface presents their corresponding menu representation. The More trigger remains hidden until at least one item overflows.

Horizontal measurement uses logical inline padding and direction-aware element geometry. Vertical measurement uses block-axis geometry. When an .overflow-items wrapper is present and items do not fit, the calculation reserves the trigger's measured width/height before deciding the trailing hidden set. The same trailing index is applied to primary and menu children.

The JS instance observes host size with ResizeObserver and the retained menu subtree with MutationObserver. It owns both observers and exposes an idempotent dispose(). OverflowInterop must invoke that cleanup before releasing the JS object reference; releasing an IJSObjectReference alone does not disconnect browser observers.

## Accessibility and interaction ownership

The shared trigger is a transparent icon Button with a contextual accessible name supplied by the concrete host. Current names are More commands and More tabs. The shared Popover exposes trigger disclosure state and owns positioning, dismissal and focus restoration.

Semantics belong to the concrete host and item:
- Toolbar commands use Button semantics in the primary surface and MenuItem semantics in the menu surface.
- Panel TabLists keep tablist / tab semantics on primary content; the detached menu contains MenuItem representations.
- TabList arrow-key behavior belongs to TabListKeyboardInterop, not Overflow.
- MenuList owns menu-item traversal. Do not copy its keyboard handling into Overflow.

Horizontal hosts currently request Placement.BottomEnd; vertical hosts request Placement.RightStart. Runtime placement and direction must be verified with the actual Popover/Floating UI implementation; the source request alone is not proof of RTL mirroring.

## State and variant applicability

| Standalone-control criterion | Overflow disposition | Actual owner |
|---|---|---|
| Size / density | Not applicable as a standalone variant | Concrete host (for example TabList.Size) |
| Appearance / shape | Not applicable as a standalone variant | Concrete host and its child controls |
| Disabled / read-only | Not an Overflow state | Concrete commands/items and their host |
| Selected / checked | Not an Overflow state | TabList / Tab or ToolbarButton |
| Focus / keyboard | Shared trigger only; no host-wide keyboard model | Button, Popover, MenuList, TabListKeyboardInterop |
| Rest / hover / pressed | Trigger inherits Button states; menu items inherit MenuItem states | Shared Button / MenuItem |
| Theme | Uses the existing consumer and shared component tokens | Bluent theme system |
| Responsive | Recalculates item visibility from host geometry | Overflow measurement |
| RTL | Geometry reads computed direction and logical inline padding; portal placement needs runtime verification | Overflow + Popover |

No direct API variants should be inferred from these consumer-owned states.

## Hosting and limitations

Overflow measurement is initialized after an interactive render because it depends on DOM geometry and JS observers. Static markup can render the initial composition, but without an interactive renderer the responsive reclassification is not performed. The shared Popover surface is retained for measurement and reuse.

No new service registration, public event, global token, icon asset or package is introduced by this issue. Native OS High Contrast and spoken screen-reader output are separate evidence gates; Chromium forced-colors emulation is not a substitute.

## Validation

See [Issue #472 evidence](../quality/evidence/issue-472/README.md) for exact commands, local results and remaining checks. This page is source-backed documentation for an unreleased v3 task branch, not a claim that the wider #416 family acceptance checklist is complete.


### ToolbarButton size boundary (#522)

ToolbarButton `Size` applies only to its primary shared Button representation. If responsive Overflow moves the command into a MenuItem, that item uses the shared menu row sizing; the per-command ButtonSize is not forwarded into MenuItem.
