# Dock Panel — Bluent 3.0.0 consumer reference

> Contract baseline: v3.0.0 (1886403f11e4c547d9b394b0d269e743c15f3dd5).
> API tables are generated from the compiled public-contract snapshot.

## DockContainer

- Package: Bluent.UI
- Namespace: Bluent.UI.Components
- CLR type: Bluent.UI.Components.DockContainer
- Family: DockPanel
- Demo route: /components/dock-containers
- Consumer role: dock-host
- Composition: Presents active panel content for a named dock area.

### Direct parameters

| Name | CLR type | Kind | EditorRequired | Default |
|---|---|---|---:|---|
| DefaultSize | Int32 | parameter | No | 150 |
| DismissOnOutsideInteraction | Boolean | parameter | No | true |
| DockMode | Bluent.UI.Components.DockMode | parameter | No | DockMode.Pinned |
| DockModeChanged | Microsoft.AspNetCore.Components.EventCallback`1<Bluent.UI.Components.DockMode> | event-callback | No | Not explicitly initialized in source |
| DockName | String | parameter | Yes | Required |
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
| SplitPanel | Bluent.UI.Components.SplitPanelComponent.Internal.SplitPanel | cascading-parameter | No | Not explicitly initialized in source |
### Declared public CLR methods

These are public CLR declarations, not automatically supported consumer operations. Call only methods documented as consumer-callable.

- DisposeAsync():System.Threading.Tasks.ValueTask | generic=0
- GetClasses():System.Collections.Generic.IEnumerable`1<String> | generic=0
- OnPointerMove(Microsoft.AspNetCore.Components.Web.PointerEventArgs):System.Threading.Tasks.Task | generic=0
- OnPointerUp(Microsoft.AspNetCore.Components.Web.PointerEventArgs):System.Threading.Tasks.Task | generic=0
- RequestDismissFromJs():System.Threading.Tasks.Task | generic=0

### Referenced public types

Use only the exact enum members listed in the Enum members section and the enum catalog; do not infer missing members.

- Bluent.UI.Components.DockMode
- Bluent.UI.Components.SplitPanelComponent.Internal.SplitPanel


### Enum members

#### Bluent.UI.Components.DockMode

Pinned, Floating

#### Bluent.UI.Components.PopoverAppearance

Default, Brand, Inverted

#### Bluent.UI.Components.Placement

Top, Bottom, Left, Right, TopStart, TopEnd, RightStart, RightEnd, BottomStart, BottomEnd, LeftStart, LeftEnd

### Defaults and content slots

Defaults shown in the API tables are source declaration initializers. When no initializer is shown, the default is not inferred. RenderFragment parameters are Razor content slots; cascading parameters are supplied by the owning parent and are not consumer-settable.

## DockPanel

- Package: Bluent.UI
- Namespace: Bluent.UI.Components
- CLR type: Bluent.UI.Components.DockPanel
- Family: DockPanel
- Demo route: /components/dock-panels
- Consumer role: registered-panel-content
- Composition: Registers content with IDockService; it is not a generic visual shell.

### Direct parameters

| Name | CLR type | Kind | EditorRequired | Default |
|---|---|---|---:|---|
| ChildContent | Microsoft.AspNetCore.Components.RenderFragment | render-fragment | Yes | Required |
| DockName | String | parameter | Yes | Required |
| HeaderContent | Microsoft.AspNetCore.Components.RenderFragment | render-fragment | No | Not explicitly initialized in source |
| Icon | System.Nullable`1<Bluent.UI.Icons.IconDefinition> | parameter | Yes | Required |
| MoreActionsContent | Microsoft.AspNetCore.Components.RenderFragment | render-fragment | No | Not explicitly initialized in source |
| Title | String | parameter | Yes | Required |
### Inherited Bluent and framework parameters

None recorded in the compiled contract.
### Cascading parameters (not consumer-settable)

None recorded in the compiled contract.
### Declared public CLR methods

These are public CLR declarations, not automatically supported consumer operations. Call only methods documented as consumer-callable.

- Activate():Void | generic=0
- Dispose():Void | generic=0
- SetDockName(String):Void | generic=0
- SetStateHasChanged():Void | generic=0

### Defaults and content slots

Defaults shown in the API tables are source declaration initializers. When no initializer is shown, the default is not inferred. RenderFragment parameters are Razor content slots; cascading parameters are supplied by the owning parent and are not consumer-settable.

# Curated consumer guidance

## Package and registration

Package: Bluent.UI. Namespace: Bluent.UI.Components.

Register services through AddBluentUI(). The default service lifetime is scoped; applications that override the lifetime must keep the dock service consistent with the component scope.
## Service contract

IDockService is registered by AddBluentUI() and exposes:

- Events: PanelActivated, PanelDeactivated, PanelRegistered, PanelUnregistered, PanelStateHasChanged, PanelDockModeChanged.
- Operations: ActivatePanel, DeactivatePanel, GetActivePanel, GetDockNames, GetRegisteredPanels, NotifyStateHasChanged, RegisterPanel, SetDockMode, UnregisterPanel.

DockAreaUpdateEventArgs retains its existing DockAreaUpdateEventArgs(string dockName) CLR constructor. The additive DockMode property carries the new value only for PanelDockModeChanged; a two-argument constructor is also available for that payload. The IDockService method/event signatures remain otherwise unchanged.

An explicitly deactivated area remains empty until a panel is activated. A panel cannot be registered twice or left registered under its previous name after a move. Empty registration buckets are not presented as available dock targets.
## Accessibility and keyboard behavior

- DockBar is a named group of native Button toggle actions, not a tablist. The Button owns aria-pressed.
- Icon-only DockBar buttons have the panel title as their accessible name; visible-title buttons use their text.
- An active DockContainer is a named role=region using the visible panel title. No empty region landmark is emitted when no panel is active.
- More actions and Close are native buttons with localized accessible names. Menu traversal, popup positioning, dismissal and focus ownership stay with the existing MenuList/Popover implementation.
- Tab / Shift+Tab move through native controls; Enter / Space use native Button activation. There is no dock-owned focus trap.
- Consumers supplying HeaderContent or custom actions remain responsible for naming their own controls.
## Theme, RTL and responsive composition

The component uses existing Bluent neutral, stroke, stacking and focus styling; no new global design token, public density or size API is introduced. English and fa-IR resources cover More actions, Close and the two dock modes. The built-in `DockContainer` header title uses `--colorNeutralForeground1` against the existing `--colorNeutralBackground2` header surface, allowing the active Light/Dark theme to supply a readable foreground without a theme-specific override. This applies equally to nested and independent dock areas in LTR and RTL. A caller-provided `HeaderContent` replaces the built-in title and remains consumer-owned; the built-in title color rule does not style consumer markup.

Floating placement and sizing use logical inline/block positioning (`inset-inline-start`, `inset-inline-end`, `inset-block-start`, `inset-block-end`) so Start/End follow document direction across LTR and RTL. Pinned and Floating region sizing remain independently managed under `SplitPanelContainer`. The host chooses how DockBars and areas reflow at compact widths; the DockPanel family does not promise a built-in responsive tab rail or persistent layout.
## Render modes and lifecycle

DockBar and DockContainer detach service events during disposal. DockContainer also clears its SplitPanel floating/resize/size state, releases its pointer handlers, and tolerates a disconnected/cancelled JS interop teardown. Applications should register DockPanel and its matching DockBar/DockContainer within the same intended Bluent service scope.
