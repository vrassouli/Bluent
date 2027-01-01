# Button — Bluent 3.0.0 consumer reference

> Contract baseline: v3.0.0 (1886403f11e4c547d9b394b0d269e743c15f3dd5).
> API tables are generated from the compiled public-contract snapshot.

## Button

- Package: Bluent.UI
- Namespace: Bluent.UI.Components
- CLR type: Bluent.UI.Components.Button
- Family: Button
- Demo route: /components/buttons
- Consumer role: standalone-component
- Composition: No parent component is declared by the audited consumer contract.

### Direct parameters

| Name | CLR type | Kind | EditorRequired | Default |
|---|---|---|---:|---|
| Appearance | Bluent.UI.Components.ButtonAppearance | parameter | No | ButtonAppearance.Default |
| Badge | Microsoft.AspNetCore.Components.RenderFragment | render-fragment | No | Not explicitly initialized in source |
| BadgeHorizontalPosition | Bluent.UI.Enums.HorizontalSides | parameter | No | HorizontalSides.Start |
| BadgeVerticalPosition | Bluent.UI.Enums.VerticalSides | parameter | No | VerticalSides.Top |
| Compact | Boolean | parameter | No | Not explicitly initialized in source |
| Dropdown | Microsoft.AspNetCore.Components.RenderFragment | render-fragment | No | Not explicitly initialized in source |
| DropdownPlacement | Bluent.UI.Components.Placement | parameter | No | Placement.Bottom |
| Href | String | parameter | No | Not explicitly initialized in source |
| Icon | System.Nullable`1<Bluent.UI.Icons.IconDefinition> | parameter | No | Not explicitly initialized in source |
| OnClick | Microsoft.AspNetCore.Components.EventCallback | event-callback | No | Not explicitly initialized in source |
| Orientation | Bluent.UI.Components.Orientation | parameter | No | Orientation.Horizontal |
| Rotated | Boolean | parameter | No | Not explicitly initialized in source |
| SecondaryText | String | parameter | No | Not explicitly initialized in source |
| Shape | Bluent.UI.Components.ButtonShape | parameter | No | ButtonShape.Rounded |
| ShowDropdownIndicator | Boolean | parameter | No | Not explicitly initialized in source |
| Size | Bluent.UI.Components.ButtonSize | parameter | No | ButtonSize.Medium |
| Text | String | parameter | No | Not explicitly initialized in source |
| TextClass | String | parameter | No | Not explicitly initialized in source |
| Toggled | System.Nullable`1<Boolean> | parameter | No | Not explicitly initialized in source |
| ToggledChanged | Microsoft.AspNetCore.Components.EventCallback`1<Boolean> | event-callback | No | Not explicitly initialized in source |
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
| Overflow | Bluent.UI.Components.Overflow | cascading-parameter | No | Not explicitly initialized in source |
| ParentPopover | Bluent.UI.Components.Popover | cascading-parameter | No | Not explicitly initialized in source |
### Declared public CLR methods

These are public CLR declarations, not automatically supported consumer operations. Call only methods documented as consumer-callable.

- GetClasses():System.Collections.Generic.IEnumerable`1<String> | generic=0
- RefreshPopoverSurface():Void | generic=0

### Referenced public types

Use only the exact enum members listed in the Enum members section and the enum catalog; do not infer missing members.

- Bluent.UI.Components.ButtonAppearance
- Bluent.UI.Components.ButtonShape
- Bluent.UI.Components.ButtonSize
- Bluent.UI.Components.Orientation
- Bluent.UI.Components.Overflow
- Bluent.UI.Components.Placement
- Bluent.UI.Components.Popover
- Bluent.UI.Enums.HorizontalSides
- Bluent.UI.Enums.VerticalSides


### Enum members

#### Bluent.UI.Components.ButtonAppearance

Default, Primary, Danger, Outline, Subtle, Transparent

#### Bluent.UI.Enums.HorizontalSides

Start, End

#### Bluent.UI.Enums.VerticalSides

Top, Bottom

#### Bluent.UI.Components.Placement

Top, Bottom, Left, Right, TopStart, TopEnd, RightStart, RightEnd, BottomStart, BottomEnd, LeftStart, LeftEnd

#### Bluent.UI.Components.Orientation

Horizontal, Vertical

#### Bluent.UI.Components.ButtonShape

Rounded, Circular, Square

#### Bluent.UI.Components.ButtonSize

Small, Medium, Large

#### Bluent.UI.Components.PopoverAppearance

Default, Brand, Inverted

### Defaults and content slots

Defaults shown in the API tables are source declaration initializers. When no initializer is shown, the default is not inferred. RenderFragment parameters are Razor content slots; cascading parameters are supplied by the owning parent and are not consumer-settable.

# Curated consumer guidance

## Purpose

Button is Bluent's action and navigation control. Use it for an in-place command with OnClick or for navigation with Href. Text is the visible label; Appearance, Size and Shape control its visual treatment.

## Usage examples

~~~razor
<Button Text="Save" Appearance="ButtonAppearance.Primary" OnClick="SaveAsync" />
<Button Text="View orders" Href="/orders" />
~~~

~~~csharp
private Task SaveAsync()
{
    // Execute the page-owned save operation.
    return Task.CompletedTask;
}
~~~

Use the Button component instead of recreating its focus, disabled, tooltip, badge and dropdown behavior with a native element. Choose an appearance that preserves hierarchy; reserve Primary for the principal action.
