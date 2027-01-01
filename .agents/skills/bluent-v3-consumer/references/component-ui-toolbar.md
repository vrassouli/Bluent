# Toolbar — Bluent 3.0.0 consumer reference

> Contract baseline: v3.0.0 (1886403f11e4c547d9b394b0d269e743c15f3dd5).
> API tables are generated from the compiled public-contract snapshot.

## Toolbar

- Package: Bluent.UI
- Namespace: Bluent.UI.Components
- CLR type: Bluent.UI.Components.Toolbar
- Family: Toolbar
- Demo route: /components/toolbars
- Consumer role: standalone-component
- Composition: No parent component is declared by the audited consumer contract.

### Direct parameters

None recorded in the compiled contract.
### Inherited Bluent and framework parameters

| Name | CLR type | Kind | EditorRequired | Default |
|---|---|---|---:|---|
| ChildContent | Microsoft.AspNetCore.Components.RenderFragment | render-fragment | No | Not explicitly initialized in source |
| Orientation | Bluent.UI.Components.Orientation | parameter | No | Orientation.Horizontal |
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

- GetClasses():System.Collections.Generic.IEnumerable`1<String> | generic=0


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

## Purpose

Toolbar groups related commands into a named horizontal or vertical action surface. It inherits the shared abstract Overflow composition; it does not own responsive measurement or a second popup/menu implementation. Button owns primary command behavior, Popover owns disclosure/position/dismiss/focus restoration, and MenuList owns menu navigation.
## Usage

~~~razor
@using Bluent.UI.Components
@using Bluent.UI.Extensions

<Toolbar aria-label="Document actions">
    <ToolbarButton Text="Open" Icon="@FluentIcons.FolderOpen"
                   Appearance="ToolbarButtonAppearance.Primary" OnClick="@OpenDocument" />
    <ToolbarButton Text="Save" Icon="@FluentIcons.Save" OnClick="@SaveDocument" />
    <ToolbarDivider />
    <ToolbarButton MenuLabel="Undo" Icon="@FluentIcons.ArrowUndo"
                   Tooltip="Undo" OnClick="@Undo" />
</Toolbar>
~~~

Name the Toolbar with aria-label or aria-labelledby. A tooltip is not a replacement for the toolbar or icon-only action name.
## Keyboard and focus

The toolbar has one sequential Tab stop. Horizontal Left/Right moves in visual order (reverse direction in RTL); vertical Up/Down moves between commands. Home/End reach the first/last visible enabled command; movement wraps. Disabled and overflow-hidden primary commands are excluded. Enter/Space remain native activation; Tab/Shift+Tab leave normally.

When focus is inside a Dropdown or Overflow MenuList, the Toolbar handler does not intercept its keys. MenuList owns menu traversal; Popover owns close/dismiss/focus restoration. A Toolbar-root-scoped observer synchronizes the roving Tab stop when the existing overflowing class or native control state changes; it does not duplicate Overflow observers. If that mutation hides the previously focused command while focus is already inside a detached Popover/MenuList surface, Toolbar updates its next sequential Tab stop without moving active focus out of the popup; Popover/MenuList retain focus ownership.
## Styling, themes, RTL and hosting

Use existing Button/theme tokens and logical CSS; no global theme token, font, icon asset, package or DI registration is added. Static rendering can display initial markup, but DOM-measured Overflow and arrow-key navigation require interactivity.
