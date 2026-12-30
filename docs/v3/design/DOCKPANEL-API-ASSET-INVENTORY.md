# DockPanel — public API and asset inventory (#482)

## Source map

| Responsibility | File |
|---|---|
| DockPanel registration/content component | src/Bluent.UI/Components/DockPanelComponent/DockPanel.cs |
| DockBar markup and event lifecycle | src/Bluent.UI/Components/DockPanelComponent/DockBar.razor, .razor.cs |
| DockContainer markup and SplitPanel/menu behavior | src/Bluent.UI/Components/DockPanelComponent/DockContainer.razor, .razor.cs |
| Dock mode enum | src/Bluent.UI/Components/DockPanelComponent/DockMode.cs |
| Dock service | src/Bluent.UI/Services/DockService.cs |
| Public service/event contracts | src/Bluent.UI/Services/Abstractions/IDockService.cs |
| English/fa-IR resources | src/Bluent.UI/Components/DockPanelComponent/Resources/DockPanelResources.resx, DockPanelResources.fa-IR.resx, marker class DockPanelResources.cs |
| Styles | src/Bluent.UI/Styles/Components/_dock-panel.scss |
| Compiled styles | src/Bluent.UI/Styles/Components/components.css, src/Bluent.UI/wwwroot/bluent.ui.components.min.css |
| Demo | src/Bluent.UI.Demo.Pages/Pages/Components/DockPanels.razor |
| Focused renderer/API/service tests | tests/RegexSampleGeneratorTest/DockPanelRenderSemanticsTests.cs, DockContainerPublicApiTests.cs |

## Direct public component parameters

### DockPanel

| Name | Type | Required / default |
|---|---|---|
| DockName | string | EditorRequired |
| Icon | IconDefinition? | EditorRequired |
| Title | string | EditorRequired |
| ChildContent | RenderFragment | EditorRequired |
| HeaderContent | RenderFragment? | null |
| MoreActionsContent | RenderFragment? | null |

Public methods: Activate(), SetDockName(string), SetStateHasChanged().

### DockBar

| Name | Type | Required / default |
|---|---|---|
| DockName | string | EditorRequired |
| DisplayTitle | bool | false |
| Orientation | Orientation | Horizontal |
| RotateItems | bool | false |

### DockContainer

| Name | Type | Required / default |
|---|---|---|
| DockName | string | EditorRequired |
| DefaultSize | int | 150 |
| DockMode | DockMode | Pinned |
| DockModeChanged | EventCallback<DockMode> | default |

## Compiled CLR consumer surface (Issue #546)

A Release-assembly reflection audit confirms the public type is **Bluent.UI.Components.DockContainer** in assembly **Bluent.UI**. The four rows above are the complete component-owned [Parameter] surface; do not infer extra component parameters from public CLR properties or interop plumbing.

The eight inherited [Parameter] properties are:

| Base class | Name | CLR type | Default / behavior |
|---|---|---|---|
| BluentComponentBase | AdditionalAttributes | Dictionary<string, object>? | Captures unmatched HTML attributes, including a caller-supplied id. |
| BluentComponentBase | Class | string? | Additional root CSS classes. |
| BluentComponentBase | Style | string? | Additional root inline styles. |
| BluentUiComponentBase | Tooltip | string? | Optional inherited tooltip text. |
| BluentUiComponentBase | TooltipContent | RenderFragment? | Optional inherited tooltip fragment. |
| BluentUiComponentBase | TooltipPlacement | Placement | Top. |
| BluentUiComponentBase | TooltipAppearance | PopoverAppearance | Default. |
| BluentUiComponentBase | DisplayTooltipArrow | bool | false. |

Two public properties are deliberately outside that parameter list:

- Id is computed by Bluent.Core.BluentComponentBase; it uses the unmatched id value when supplied, otherwise it generates an identifier. It is not a [Parameter].
- SplitPanel : SplitPanel? is a [CascadingParameter] used to coordinate the containing region. It is not set directly by a consumer.

The component implements IAsyncDisposable, IPointerUpEventHandler and IPointerMoveEventHandler. Public OnPointerUp(PointerEventArgs) and OnPointerMove(PointerEventArgs) methods are [JSInvokable] pointer-bridge entry points, not additional Blazor parameters or consumer callbacks. DockModeChanged is the only direct consumer callback; the component has no generic parameter or ChildContent parameter.

DockContainer is a Bluent composition primitive, not a one-to-one Fluent 2 Web component. Fluent 2 informs the composed Button, menu/popover and interaction conventions; IDockService owns named-area state and SplitPanel owns the region geometry/resize model.

No DockContainer-specific public-name collision was found in the existing negative compile-control scan. Do not add a failure fixture for ordinary unmatched HTML attributes: AdditionalAttributes intentionally captures them.

DockMode values: Pinned, Floating.

The component families inherit the normal Bluent base attributes and tooltip surface. IDockService remains registered through AddBluentUI(ServiceLifetime lifetime = Scoped); the default is Scoped.

## Service contract delta

No method or event signature is added to IDockService. The existing PanelDockModeChanged event reuses DockAreaUpdateEventArgs; DockAreaUpdateEventArgs.DockMode is populated for that event.

The existing DockAreaUpdateEventArgs(string dockName) constructor remains available as a CLR overload. A new (string dockName, DockMode? dockMode) overload transports the changed mode. Existing events continue to supply only the dock name.

DockContainer.DockModeChanged is the only new component parameter. It is additive and follows Blazor's @bind-DockMode convention.

## Runtime/assets

- No new JavaScript bundle, module, interop asset, native package, font or icon asset.
- Existing IDomHelper registers pointer handlers and measures the rendered container only in an interactive renderer.
- Sass source is imported by the existing component stylesheet and the shipped component CSS is regenerated by the normal Bluent Sass/bundler pipeline.
- Two embedded resources supply English and fa-IR labels for More actions, Close, Pinned and Floating.
- The demo composes SplitPanel, nested Dock areas, dynamic registration/disposal, host Light/Dark/RTL/density controls, and a Blazor Virtualize feed inside DockPanel content. The demo owns the sample data and loading/empty/error state.
