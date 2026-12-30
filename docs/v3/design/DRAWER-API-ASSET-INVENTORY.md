# Drawer — public API and asset inventory (#460)

This inventory is checked against the current source on v3/issue-460-drawer. Only types and members listed below are supported by this task branch.

Design provenance: owned Penpot file Bluent v3 Design System, page 77. The page title is AI REVIEWED; the three editable Drawer boards remain DESIGN DRAFT pending verified board-level status/sign-off. No independent human designer signature or pixel-diff acceptance is claimed.

## Public component parameters

### Drawer

| Parameter | Type | Default | Contract |
|---|---|---|---|
| ChildContent | RenderFragment? | null | Drawer subtree. |
| Position | DrawerPosition | End | Start, End, Top or Bottom. |
| Size | DrawerSize | Small | Small, Medium, Large or Full. |
| OnClose | EventCallback<dynamic?> | empty | One-shot close result after exit completion. |
| Breakpoint | Breakpoints? | null | Optional responsive transition from fixed surface to in-flow content. |
| IsModal | bool | false | Visual modality only when used directly; service configuration defaults to true. |
| AccessibleName | string? | null | Explicit name for the surface. |
| AccessibleDescription | string? | null | Visible explanatory text; requires a name. |
| CloseButtonLabel | string? | null | Explicit localized accessible name forwarded to DrawerContent. |
| EnableModalKeyboard | bool | false | Opt in to named modal keyboard/focus behavior. |
| InitialFocusTargetId | string? | null | Explicit focus target inside a named modal Drawer. |

Inherited from BluentUiComponentBase / BluentComponentBase: computed Id, Class, Style, AdditionalAttributes, Tooltip parameters (Tooltip, TooltipContent, TooltipPlacement, TooltipAppearance, DisplayTooltipArrow), state helpers and async disposal.

Public methods: Open(), Close(dynamic? result = null), and DismissOnEscape(). DismissOnEscape is the internal keyboard-bridge callback surface; consumers should dismiss through Close(result) or IDrawerService lifecycle. The component overrides DisposeAsync() to release its shared keyboard module and DotNetObjectReference.

### DrawerContent

| Parameter | Type | Default | Contract |
|---|---|---|---|
| ChildContent | RenderFragment? | null | Scrollable content body. |
| FooterContent | RenderFragment? | null | Fixed footer slot below the body. |
| ContentComponentType | Type? | null | Optional dynamic content component. |
| ContentParameters | IDictionary<string, object?>? | null | Parameters forwarded to the dynamic content component. |
| Title | string | required by use | Visible heading text. |
| ShowDismissButton | bool | true | Renders the icon-only dismiss Button. |
| DismissButtonLabel | string? | null | Overrides the localized dismiss name. |

DrawerContent receives its owning Drawer as a cascading parameter. The dismiss button uses the explicit DismissButtonLabel, then the cascaded Drawer.CloseButtonLabel, then a localized fallback.

## Public configuration and enums

### DrawerConfiguration

Constructor: DrawerConfiguration(DrawerPosition position = End, DrawerSize size = Small, bool modal = true).

Public init properties: ThemeScope, AccessibleName, AccessibleDescription, CloseButtonLabel, ReturnFocusTargetId, EnableModalKeyboard and InitialFocusTargetId. Surface naming is always explicit through AccessibleName; the visible DrawerContent title does not use a hidden heading mode.

### DrawerConfigurator

- SetPosition(DrawerPosition)
- SetSize(DrawerSize)
- SetModal(bool)
- SetCloseButton(bool)
- SetThemeScope(PortalThemeScope?)
- SetAccessibleDrawer(string name, string closeButtonLabel)
- SetAccessibleDrawer(string name)
- SetAccessibleDescription(string)
- SetReturnFocusTargetId(string)
- SetModalKeyboardNavigation(bool enabled = true)
- SetInitialFocusTargetId(string)

The configurator validates name/description, close label and focus targets before the service opens the Drawer. Keyboard modality and initial focus require a named modal Drawer.

### Enums

- DrawerPosition: Start, End, Top, Bottom.
- DrawerSize: Small, Medium, Large, Full.

Existing enum values are preserved.

## Service API and events

IDrawerService exposes the existing three overloads:

- Task<dynamic?> ShowAsync(RenderFragment content, DrawerConfiguration? config = null)
- Task<dynamic?> ShowAsync<TContentComponent>(IDictionary<string, object?>? parameters = null, DrawerConfiguration? config = null) where TContentComponent : ComponentBase
- Task<dynamic?> ShowAsync<TContentComponent>(string title, IDictionary<string, object?>? parameters = null, Action<DrawerConfigurator>? builder = null) where TContentComponent : ComponentBase

Drawer.Close(result) supplies the Task<dynamic?> result. Null represents dismissal; consumers may use typed conventions such as true / false for their own actions. DrawerService.ShowDrawer is an internal container event, not an IDrawerService public event.

## Asset inventory

| Asset | Purpose |
|---|---|
| Components/DrawerComponent/Drawer.razor(.cs) | Surface markup, parameters, accessibility and lifecycle. |
| DrawerContainer.razor(.cs) | Stack, sibling Overlay, event ownership and opt-in focus return. |
| DrawerContent.razor(.cs) | Header, dismiss action, body and footer composition. |
| DrawerConfiguration.cs, DrawerConfigurator.cs | Service configuration and validation. |
| DrawerPosition.cs, DrawerSize.cs | Public enum values. |
| Resources/DrawerResources.resx | English dismiss labels. |
| Resources/DrawerResources.fa-IR.resx | Persian dismiss labels. |
| Styles/Components/_drawer.scss | Authored Drawer geometry and states. |
| Styles/Components/components.css | Generated aggregate component CSS. |
| wwwroot/bluent.ui.components.min.css | Published/minified component CSS. |
| wwwroot/v3/issue-418-dialog-focus.preview.js | Shared opt-in Dialog/Drawer focus and modal keyboard behavior. |
| /components/drawers | Interactive showcase: positions/sizes, modal/nonmodal, responsive, accessible modal, nested Drawer, portalled Popover, overflow and Dark/RTL theme scope. |

Internal types include DrawerContext and ShowDrawerEventArgs; neither is a public consumer API. Overlay remains its own component and is rendered as a sibling by DrawerContainer.
