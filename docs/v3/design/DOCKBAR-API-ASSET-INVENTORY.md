# DockBar — public API and asset inventory (#545)

## Source and compiled type

| Responsibility | File |
| --- | --- |
| Public component markup | src/Bluent.UI/Components/DockPanelComponent/DockBar.razor |
| Public component type, parameters, service subscriptions, toggle/disposal | src/Bluent.UI/Components/DockPanelComponent/DockBar.razor.cs |
| Parent service implementation | src/Bluent.UI/Services/DockService.cs |
| Public service contract | src/Bluent.UI/Services/Abstractions/IDockService.cs |
| Common parameter bases | src/Bluent.UI/Components/BluentUiComponentBase.cs, src/Bluent.Core/BluentComponentBase.cs |
| Child action | src/Bluent.UI/Components/ButtonComponent/Button.razor(.cs) |
| Root and family layout | src/Bluent.UI/Styles/Components/_dock-panel.scss |
| Child Button orientation/rotation | src/Bluent.UI/Styles/Components/_button.scss |
| Consumer example | src/Bluent.UI.Demo.Pages/Pages/Components/DockPanels.razor |
| Focused renderer/service coverage | tests/RegexSampleGeneratorTest/DockPanelRenderSemanticsTests.cs |

Compiled CLR probe on .NET 10 at fcbe99d94831a6f7374b6ca12440d90ca3e30e25 confirmed Bluent.UI.Components.DockBar is public and lives in assembly Bluent.UI.

## Direct public parameters

| Name | CLR type | Required / default | Source |
| --- | --- | --- | --- |
| DockName | System.String | [EditorRequired] | DockBar.razor.cs |
| DisplayTitle | System.Boolean | false | DockBar.razor.cs |
| Orientation | Bluent.UI.Components.Orientation | Orientation.Horizontal | DockBar.razor.cs |
| RotateItems | System.Boolean | false | DockBar.razor.cs |

No DockBar-specific EventCallback, event, two-way binding parameter, generic type, ChildContent slot or public nested type is declared.

## Inherited public parameters

| Name | Declaring base | CLR surface |
| --- | --- | --- |
| Id | BluentComponentBase | string |
| Class | BluentComponentBase | string |
| Style | BluentComponentBase | string |
| AdditionalAttributes | BluentComponentBase | Dictionary<string, object> |
| Tooltip | BluentUiComponentBase | string |
| TooltipContent | BluentUiComponentBase | RenderFragment |
| TooltipPlacement | BluentUiComponentBase | Placement |
| TooltipAppearance | BluentUiComponentBase | PopoverAppearance |
| DisplayTooltipArrow | BluentUiComponentBase | bool |

Public methods observed: override GetClasses(), override DisposeAsync(), inherited SetStateHasChanged(). No additional DockBar public event or callback was observed.

## Render and state contract

- Root DOM: div with unmatched root attributes, id, computed class, style and role=group.
- Panel source: IDockService.GetRegisteredPanels(DockName).
- Each panel produces one child Button with Icon, optional visible Text, Toggled=IsActive(panel), Orientation and Rotated=RotateItems.
- When DisplayTitle=false, panel.Title is passed to the child Button's aria-label and Tooltip; when true it is visible text and those explicit per-button fallback attributes are null.
- Child Button renders native button semantics and exposes aria-pressed from Toggled. Child Button owns Enter/Space and focus. DockBar does not own a keyboard navigation engine.
- Root role=group requires a consumer-provided name. Panel-specific accessible names are not a replacement for the group's name.
- Root class: bui-dock-bar; vertical is appended for Orientation.Vertical.
- Child Button owns bui-button, vertical and rotated visual classes.

## Service and lifecycle dependencies

DockBar injects IDockService. It subscribes to:

1. PanelActivated
2. PanelDeactivated
3. PanelRegistered
4. PanelUnregistered
5. PanelDockModeChanged

All five callbacks share a handler path that filters DockAreaUpdateEventArgs.DockName using ordinal equality and dispatches rerender through InvokeAsync. DisposeAsync sets _disposed and detaches each event with -=. Queued work rechecks _disposed before calling StateHasChanged.

AddBluentUI(ServiceLifetime lifetime = Scoped) registers the dock service with the selected lifetime, defaulting to Scoped. The DockPanel/DockBar/DockContainer composition must resolve one intended service instance per dock area.

## Assets, hosting and ownership

- No DockBar-specific JavaScript module, new icon asset, embedded resource, font, package dependency or public service method/event is added in #545.
- Root and orientation styles live in the existing DockPanel Sass partial; rotated text rendering lives in the shared Button Sass partial.
- DockContainer / SplitPanel own content region, sizing and responsive constraints. DockBar itself does not wrap, collapse or create an overflow menu.
- Static SSR emits initial markup only. Active client interaction requires an interactive renderer.

## Design and docs links

- [Canonical DockBar reference](../components/dock-bar.md)
- [Design/API contract](DOCKBAR-DESIGN-AND-API-CONTRACT.md)
- [Penpot issue page](https://design.penpot.app/#/view/b64f6665-c9ab-80b5-8008-c4ac99d9d000?page-id=ece5d74f-da10-808d-8009-1f385c1828b7)
- Penpot Board 1: ece5d74f-da10-808d-8009-1f385c783b86 (DRAFT)
- Penpot Board 2: ece5d74f-da10-808d-8009-1f39186a7644 (DRAFT)

This inventory is source/compiled-API evidence at the stated baseline. It is not proof of every runtime, browser, native OS accessibility or screen-reader condition.
