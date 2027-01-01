# Dock Bar — Bluent 3.0.0 consumer reference

> Contract baseline: v3.0.0 (1886403f11e4c547d9b394b0d269e743c15f3dd5).
> API tables are generated from the compiled public-contract snapshot.

## DockBar

- Package: Bluent.UI
- Namespace: Bluent.UI.Components
- CLR type: Bluent.UI.Components.DockBar
- Family: DockPanel
- Demo route: /components/dock-bars
- Consumer role: dock-navigation
- Composition: Presents navigation/actions for a named dock area.

### Direct parameters

| Name | CLR type | Kind | EditorRequired | Default |
|---|---|---|---:|---|
| DisplayTitle | Boolean | parameter | No | Not explicitly initialized in source |
| DockName | String | parameter | Yes | Required |
| Orientation | Bluent.UI.Components.Orientation | parameter | No | Orientation.Horizontal |
| RotateItems | Boolean | parameter | No | Not explicitly initialized in source |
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

None recorded in the compiled contract.
### Declared public CLR methods

These are public CLR declarations, not automatically supported consumer operations. Call only methods documented as consumer-callable.

- DisposeAsync():System.Threading.Tasks.ValueTask | generic=0
- GetClasses():System.Collections.Generic.IEnumerable`1<String> | generic=0

### Referenced public types

Use only the exact enum members listed in the Enum members section and the enum catalog; do not infer missing members.

- Bluent.UI.Components.Orientation


### Enum members

#### Bluent.UI.Components.Orientation

Horizontal, Vertical

#### Bluent.UI.Components.PopoverAppearance

Default, Brand, Inverted

#### Bluent.UI.Components.Placement

Top, Bottom, Left, Right, TopStart, TopEnd, RightStart, RightEnd, BottomStart, BottomEnd, LeftStart, LeftEnd

### Defaults and content slots

Defaults shown in the API tables are source declaration initializers. When no initializer is shown, the default is not inferred. RenderFragment parameters are Razor content slots; cascading parameters are supplied by the owning parent and are not consumer-settable.

# Curated consumer guidance

## Purpose and composition

DockBar renders the registered DockPanel items for one named dock area as a group of Bluent Button components. It lets a consumer activate or deactivate the corresponding panel; it does not render panel content itself.

Use it with DockPanel registrations that share the same DockName, and normally pair it with a DockContainer for the active content. DockService owns panel registration and active state. SplitPanel owns region geometry and resizing.

~~~razor
@using Bluent.UI.Components

<DockBar DockName="inspector"
         DisplayTitle
         aria-label="Inspector panels" />

<DockContainer DockName="inspector" />

<DockPanel DockName="inspector"
           Icon="@FluentIcons.Settings"
           Title="Properties">
    <InspectorProperties />
</DockPanel>
~~~

The runnable consumer fixture is the DockPanels showcase at /components/dock-panels.
## Package and service registration

Register the Bluent UI services once at the application composition root with AddBluentUI(). The IDockService registration defaults to Scoped. A DockBar, its matching DockPanel instances, and their DockContainer must resolve the intended shared scoped service instance. Do not create multiple service scopes for the same dock area.
## Events and binding

DockBar declares no public event or callback parameters and has no @bind- contract. Child Buttons own their native click callbacks and aria-pressed state. Clicking the active panel deactivates it; clicking another panel activates that panel through IDockService.
## Semantics and keyboard ownership

- Root semantics are role=group, not role=tablist.
- The consumer owns the group's accessible name.
- Each child is a Bluent Button with native button semantics. The child Button owns focus, the visible focus indicator, Enter/Space activation and aria-pressed (true for the active panel, false otherwise).
- DisplayTitle=false supplies the individual panel title as the icon-only Button's aria-label and Tooltip. With DisplayTitle=true, the title is visible text and the component does not duplicate it as an explicit aria-label.
- DockBar does not implement roving tabindex, arrow-key navigation, selection-following-focus or a second keyboard dispatcher. Do not treat it as a tab strip or Toolbar.
- Disabled-state behavior is not a separate DockBar feature; child disabled semantics remain owned by the child component contract.
## Styling, themes, RTL and responsive behavior

The current root style is a flex row with a small gap; Orientation.Vertical switches it to a column. The root has no built-in wrapping, breakpoint, scroll container or overflow menu. RotateItems is passed to Button; the shared Button stylesheet owns the rotated writing mode, including its direction-aware RTL rule.

The host owns the bar's placement, available size, responsive composition and overflow strategy. Use the existing Bluent theme / shared Button styles; this component introduces no private theme tokens or custom assets. Verify host compositions in both LTR and RTL rather than assuming the DockBar itself reorders items.
## Services, lifecycle and render modes

- DockBar injects IDockService and subscribes to PanelActivated, PanelDeactivated, PanelRegistered, PanelUnregistered and PanelDockModeChanged.
- Notifications are filtered by the exact DockName and marshalled to the Blazor renderer dispatcher with InvokeAsync.
- DisposeAsync marks the component disposed and detaches all five event handlers with -=.
- Static SSR can emit initial group/Button markup, but it does not make click handlers interactive. Panel activation through the buttons requires an interactive Blazor renderer.

| Render mode | Contract |
| --- | --- |
| Static SSR | Initial markup only; no interactive panel switching. |
| Interactive Server | Button events and scoped service updates are handled by the interactive renderer. |
| Interactive WebAssembly | Button events and scoped service updates are handled in the client renderer. |
| Interactive Auto | Depends on the active interactive renderer after activation. |
