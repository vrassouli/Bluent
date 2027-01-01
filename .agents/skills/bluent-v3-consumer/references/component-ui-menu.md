# Menu — Bluent 3.0.0 consumer reference

> Contract baseline: v3.0.0 (1886403f11e4c547d9b394b0d269e743c15f3dd5).
> API tables are generated from the compiled public-contract snapshot.

## Menu

- Package: Bluent.UI
- Namespace: Bluent.UI.Components
- CLR type: Bluent.UI.Components.Menu
- Family: Menu
- Demo route: /components/menus
- Consumer role: standalone-component
- Composition: No parent component is declared by the audited consumer contract.

### Direct parameters

| Name | CLR type | Kind | EditorRequired | Default |
|---|---|---|---:|---|
| Items | Microsoft.AspNetCore.Components.RenderFragment | render-fragment | Yes | default! |
| Placement | Bluent.UI.Components.Placement | parameter | No | Placement.Bottom |
| Trigger | Microsoft.AspNetCore.Components.RenderFragment | render-fragment | Yes | default! |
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

- GetClasses():System.Collections.Generic.IEnumerable`1<String> | generic=0

### Referenced public types

Use only the exact enum members listed in the Enum members section and the enum catalog; do not infer missing members.

- Bluent.UI.Components.Placement


### Enum members

#### Bluent.UI.Components.Placement

Top, Bottom, Left, Right, TopStart, TopEnd, RightStart, RightEnd, BottomStart, BottomEnd, LeftStart, LeftEnd

#### Bluent.UI.Components.PopoverAppearance

Default, Brand, Inverted

### Defaults and content slots

Defaults shown in the API tables are source declaration initializers. When no initializer is shown, the default is not inferred. RenderFragment parameters are Razor content slots; cascading parameters are supplied by the owning parent and are not consumer-settable.

# Curated consumer guidance

## Purpose and package

- Package: `Bluent.UI`.
- Namespace: `Bluent.UI.Components`.
- Registration: `builder.Services.AddBluentUI()` and the shared `<Containers />` host are required for Popover-backed menus.

`Menu` composes a trigger with a Popover-owned surface. It supplies the existing `MenuList` and caller `Items` fragment as surface content. `MenuList` remains the single semantic `role="menu"` element; `Menu` routes its accessible name to that element, while Popover owns the detached surface and disclosure lifecycle. `MenuList`/`MenuItem` behavior remains defined by their own source and issues.
## Minimal usage

```razor
@using Bluent.UI.Components

<Menu Placement="Placement.BottomStart" aria-label="File commands">
    <Trigger>
        <Button Text="File" Icon="@FluentIcons.Document" />
    </Trigger>
    <Items>
        <MenuItem Title="Open" OnClick="OpenFile" />
        <MenuItem Title="Save" OnClick="SaveFile" />
    </Items>
</Menu>
```
## Surface accessibility and naming

The existing `Popover` public parameter `AccessibleTriggerState` is used internally by `Menu`. The accessible name is routed to the existing `MenuList` component, which already owns `role="menu"`:

- There is exactly one semantic `role="menu"` element in the root surface: the `MenuList`.
- A caller-provided `aria-label` on `Menu` is passed to the `MenuList`.
- A caller-provided `aria-labelledby` on `Menu` is passed to the `MenuList`.
- When neither is provided, the `MenuList` receives the fallback name `Menu`.
- `aria-label` and `aria-labelledby` are mutually exclusive in the Menu API; use one naming source.
- The Popover's outer surface is a controlled container, not a second nested menu role.
- The root Bluent Button trigger uses `AccessibleTriggerState=true` through the existing managed-menu marker and exposes the Popover's surface ID.
## Interaction and focus contract

The root trigger delegates to the existing shared Popover keyboard controller. When the trigger is a managed Bluent Button:

| Key | Root-menu behavior |
| --- | --- |
| `Enter` / `Space` | Open the root menu. |
| `ArrowDown` | Open the root menu and focus the first navigable menu item (including aria-disabled items). |
| `ArrowUp` | Open the root menu and focus the last navigable menu item (including aria-disabled items). |
| `Escape` | Close the root menu and restore focus to its trigger. |
| `Tab` / `Shift+Tab` | Dismiss the root surface and retain native tab navigation; no focus trap is introduced. |
| Outside pointer interaction | Close the surface through the existing Popover owner. |
## Placement, themes, RTL and responsive behavior

- The floating surface continues to use the current Popover theme/portal scope propagation; Menu introduces no new global design tokens or parallel theme service.
- Viewport collision handling, clipping/overflow and responsive surface dimensions are owned by the shared Popover/portal and MenuList layers. Menu adds no second positioning implementation.
## Fluent 2 mapping and Bluent-specific composition

References: Fluent 2 Menu usage guidance, Fluent UI Web Components Storybook, and WAI-ARIA APG Menu and Menubar Pattern. These are reference models; Bluent API/composition and its separately owned child component contracts remain authoritative.
## Compatibility and migration

- No new public Menu parameter, component type or enum is added.
- The existing `Trigger`, `Items` and `Placement` parameters remain source-compatible.
- The existing `MenuList` remains the single `role="menu"` element inside the root floating surface.
- Caller `aria-label` / `aria-labelledby` attributes on `Menu` are assigned to that `MenuList`; unrelated attributes and inherited root `Id`/`Class`/`Style` remain on the host.
- The recommended Bluent Button trigger receives managed disclosure state (`aria-haspopup`, `aria-expanded`, `aria-controls`). Custom triggers must provide equivalent disclosure behavior themselves.
