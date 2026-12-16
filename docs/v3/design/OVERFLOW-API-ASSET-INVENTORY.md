# Overflow public API and asset inventory (#472)

> Snapshot checked against the task branch source on 2026-12-12. This records the composition family as it exists; it does not add a direct consumer-facing Overflow control.

## Public types

| Type | Accessibility / inheritance | Public surface relevant to overflow | Source |
|---|---|---|---|
| Bluent.UI.Components.Overflow | public abstract partial class; inherits BluentUiComponentBase | Direct parameters: ChildContent : RenderFragment?, Orientation : Orientation = Horizontal; public override DisposeAsync(). Protected CheckOverflow(), GetOverflowClasses(), GetOverflowId(). | src/Bluent.UI/Components/OverflowComponent/Overflow.razor.cs and .razor |
| Bluent.UI.Components.OverflowItemComponentBase | public abstract class; inherits BluentUiComponentBase | Cascading RenderContext : OverflowRenderContext? and Overflow : Overflow; protected abstract primary/menu rendering methods. | src/Bluent.UI/Components/OverflowItemComponentBase.cs |
| Bluent.UI.Components.OverflowComponent.OverflowRenderContext | public class | Public RenderOverflowMenuItem : bool { get; set; } and public OverflowRenderContext(bool renderOverflowItem) constructor; NextItemIndex() is internal. | src/Bluent.UI/Components/OverflowComponent/OverflowRenderContext.cs |
| Bluent.UI.Components.Toolbar | Concrete host inheriting Overflow | No direct public parameter declared in the inspected partial; contextual trigger name More commands. | src/Bluent.UI/Components/ToolbarComponent/Toolbar.razor(.cs) |
| Bluent.UI.Components.ToolbarButton | Concrete OverflowItemComponentBase consumer | Text, MenuLabel, Icon, TextClass, OnClick, Href, Dropdown, ShowDropdownIndicator, Toggled, ToggledChanged, DropdownPlacement, Appearance, Size (primary Button only). | src/Bluent.UI/Components/ToolbarComponent/ToolbarButton.cs |
| Bluent.UI.Components.ToolbarDivider | Concrete OverflowItemComponentBase consumer | No direct public parameters in source. | src/Bluent.UI/Components/ToolbarComponent/ToolbarDivider.cs |
| Bluent.UI.Components.TabList | Concrete host inheriting Overflow | Appearance, Size, SelectedIndex, SelectedIndexChanged, OnTabAdded, EmptyContent; wrapper semantics and keyboard behavior remain host-owned. | src/Bluent.UI/Components/TabListComponent/TabList.razor.cs |
| Bluent.UI.Components.Tab | Concrete OverflowItemComponentBase consumer | Text, MenuLabel, Icon, Href, Match, Data, DeferredLoading, OnClick, Orientation, ChildContent, Actions. | src/Bluent.UI/Components/TabListComponent/Tab.cs |

The table lists the overflow-facing direct API of the types in this composition. Inherited members from BluentUiComponentBase, BluentComponentBase and child controls remain part of their respective component contracts and are not re-declared by Overflow.

## Render and behavior inventory

| Asset / behavior | Current contract | Source |
|---|---|---|
| Root layout | .bui-overflow plus horizontal / vertical; overflow:hidden; flex host | src/Bluent.UI/Styles/Components/_overflow.scss |
| Optional primary wrapper | .overflow-items, host opt-in via WrapItemsInContainer | Overflow.razor, Overflow.razor.cs |
| Overflowed primary items | .overflowing class; hidden from primary layout | _overflow.scss, Overflow.ts |
| Trigger | Shared transparent icon Button, FluentIcons.MoreHorizontal, contextual aria-label | Overflow.razor |
| Popup | Shared Popover + Surface + MenuList; KeepSurface; AccessibleTriggerState=true | Overflow.razor |
| Horizontal placement | Placement.BottomEnd | Overflow.razor |
| Vertical placement | Placement.RightStart | Overflow.razor |
| Toolbar item mapping | Button → MenuItem; divider → MenuDivider | ToolbarButton.cs, ToolbarDivider.cs |
| Tab item mapping | TabListTabItem → MenuItem | Tab.cs |
| Resize lifecycle | Host ResizeObserver; owned and disconnected in dispose() | src/Bluent.UI.Scripts/src/Overflow/Overflow.ts |
| Menu mutation lifecycle | Surface MutationObserver; owned and disconnected in dispose() | Overflow.ts |
| .NET interop cleanup | Invoke JS dispose before proxy disposal; then dispose module | src/Bluent.UI/Interops/OverflowInterop.cs |

## Events, binding and variant exclusions

- Overflow declares no EventCallback, @bind value contract, selected/checked state, disabled state, direct Size, Appearance, Shape or density.
- ToolbarButton owns its command event, link, dropdown, toggle and per-command primary Button Size API. Size is not applied to the Overflow MenuItem row.
- TabList / Tab own selected tab state, item activation and panel behavior.
- Button, Popover and MenuList own trigger/menu interaction primitives.
- TabListKeyboardInterop owns panel-tab keyboard movement.
- Standalone Overflow-only appearance/size/disabled variants are not applicable; do not generate direct markup for the abstract class.

## Assets changed by this task

- Source TS: src/Bluent.UI.Scripts/src/Overflow/Overflow.ts.
- Generated ESM/global bundles and maps: src/Bluent.UI.Scripts/dist/bluent.ui.js, bluent.ui.js.map, bluent.ui.global.js, bluent.ui.global.js.map.
- Published package copies: matching four files under src/Bluent.UI/wwwroot/.
- .NET wrapper: src/Bluent.UI/Interops/OverflowInterop.cs.
- Automated regression: tests/RegexSampleGeneratorTest/OverflowInteropLifecycleTests.cs and scripts/quality/test_v3_overflow_lifecycle.py.
- No new icon/font file, CSS token, public enum, service, NuGet dependency or direct component asset is introduced.
