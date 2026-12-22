# Bluent component base API and cascading context

This reference describes reusable API inherited by Bluent V3 consumer components. A component's own direct parameters and events remain authoritative in its canonical component page and compiled API inventory. The Component Demo ledger records direct, inherited and cascading members separately.

## `BluentComponentBase`

Source: `src/Bluent.Core/BluentComponentBase.cs`.

| Parameter | Type | Consumer purpose |
|---|---|---|
| `AdditionalAttributes` | `Dictionary<string, object>?` | Captures unmatched native/component attributes such as `id`, `aria-*`, `data-*`, `title`, `disabled`, `readonly`, and other HTML attributes accepted by the component's root element. |
| `Class` | `string?` | Adds consumer CSS classes to the component's root element. |
| `Style` | `string?` | Adds consumer inline styles to the component's root element. |

`Id` is a computed property, not a `[Parameter]`. It reads a supplied `id` from `AdditionalAttributes` and generates a stable identifier when none is provided. `SetStateHasChanged()` is a public method, not an event or parameter.

## `BluentUiComponentBase`

Source: `src/Bluent.UI/Components/BluentUiComponentBase.cs`; it derives from `BluentComponentBase`.

| Parameter | Type | Consumer purpose |
|---|---|---|
| `Tooltip` | `string?` | Registers plain-text tooltip content. |
| `TooltipContent` | `RenderFragment?` | Registers custom rich tooltip content. |
| `TooltipPlacement` | `Placement` | Chooses the tooltip placement; default is `Top`. |
| `TooltipAppearance` | `PopoverAppearance` | Chooses the shared Popover appearance; default is `Default`. |
| `DisplayTooltipArrow` | `bool` | Controls the tooltip arrow; default is `false`. |

The tooltip surface is registered with `ITooltipService` after render and disposed with the component. It uses shared Popover behavior; consumer pages must not implement a second tooltip or focus engine.

## `OverflowItemComponentBase`

Source: `src/Bluent.UI/Components/OverflowItemComponentBase.cs`; it derives from `BluentUiComponentBase`.

| Cascading value | Type | Purpose |
|---|---|---|
| `RenderContext` | `OverflowRenderContext?` | Tells the item whether it is rendering in its primary location or the overflow menu. |
| `Overflow` | `Overflow` | Supplies the owning overflow coordinator. |

These are `[CascadingParameter]` values, not consumer-settable parameters. They must not be shown in a consumer snippet as if users should assign them manually.

## Chart `Scale` base

Source: `src/Bluent.UI.Charts/Components/Scale.cs`.

| Parameter | Type | Purpose |
|---|---|---|
| `Display` | `bool` | Controls visibility of the associated axis; default is `true`. |
| `Text` | `string?` | Supplies the axis title. |

`Chart` is a required `[CascadingParameter]` owner. `XScale` and `YScale` inherit `Display` and `Text`; they do not declare extra direct consumer parameters. Both register a keyed scale with Chart and unregister on disposal.

## Reading the Component Demo ledger

- **Direct API** means parameters declared by the component itself, including its declared `EventCallback` parameters.
- **Inherited API** means parameters supplied by the component's base class. These are covered by this shared reference and remain separately visible in the JSON ledger.
- **Cascading context** is supplied by the owning parent/service and is not a consumer-settable parameter.
- A route marked `dedicated-route-direct-api-verified` demonstrates the component's direct parameters and declared callbacks in its dedicated route. This is not a claim of full product acceptance, native assistive-technology certification, or cross-browser/runtime acceptance.
- A route marked `dedicated-route-api-partial` has one or more direct parameters/events that still need a live sample. Its inherited members are listed separately.
