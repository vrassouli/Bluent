# Toolbar Button — Bluent 3.0.0 consumer reference

> Contract baseline: v3.0.0 (1886403f11e4c547d9b394b0d269e743c15f3dd5).
> API tables are generated from the compiled public-contract snapshot.

## ToolbarButton

- Package: Bluent.UI
- Namespace: Bluent.UI.Components
- CLR type: Bluent.UI.Components.ToolbarButton
- Family: Toolbar
- Demo route: /components/toolbar-button
- Consumer role: nested-child
- Parent component: Toolbar
- Composition: ToolbarButton is a Toolbar action.

### Direct parameters

| Name | CLR type | Kind | EditorRequired | Default |
|---|---|---|---:|---|
| Appearance | Bluent.UI.Components.ToolbarButtonAppearance | parameter | No | ToolbarButtonAppearance.Default |
| Dropdown | Microsoft.AspNetCore.Components.RenderFragment | render-fragment | No | Not explicitly initialized in source |
| DropdownPlacement | Bluent.UI.Components.Placement | parameter | No | Placement.Bottom |
| Href | String | parameter | No | Not explicitly initialized in source |
| Icon | System.Nullable`1<Bluent.UI.Icons.IconDefinition> | parameter | No | Not explicitly initialized in source |
| MenuLabel | String | parameter | No | Not explicitly initialized in source |
| OnClick | Microsoft.AspNetCore.Components.EventCallback | event-callback | No | Not explicitly initialized in source |
| ShowDropdownIndicator | Boolean | parameter | No | Not explicitly initialized in source |
| Size | Bluent.UI.Components.ButtonSize | parameter | No | ButtonSize.Medium |
| Text | String | parameter | No | default! |
| TextClass | String | parameter | No | default! |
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
| Overflow | Bluent.UI.Components.Overflow | cascading-parameter | No | default! |
| RenderContext | Bluent.UI.Components.OverflowComponent.OverflowRenderContext | cascading-parameter | No | Not explicitly initialized in source |

### Enum members

#### Bluent.UI.Components.ToolbarButtonAppearance

Default, Primary, Subtle

#### Bluent.UI.Components.Placement

Top, Bottom, Left, Right, TopStart, TopEnd, RightStart, RightEnd, BottomStart, BottomEnd, LeftStart, LeftEnd

#### Bluent.UI.Components.ButtonSize

Small, Medium, Large

#### Bluent.UI.Components.PopoverAppearance

Default, Brand, Inverted

### Defaults and content slots

Defaults shown in the API tables are source declaration initializers. When no initializer is shown, the default is not inferred. RenderFragment parameters are Razor content slots; cascading parameters are supplied by the owning parent and are not consumer-settable.

# Curated consumer guidance

## Purpose and composition

`ToolbarButton` represents one command, native link, toggle or dropdown trigger within a `Toolbar`. It uses the shared `Button` for its primary representation and shared `MenuItem` when responsive Overflow moves the command into the menu. It owns neither the toolbar's keyboard model nor popup/overflow lifecycle.
## Size and appearance

`Size` is additive and per command. It forwards the existing `ButtonSize` enum to the primary shared `Button`; it does not add a root Toolbar size/density setting. The default is `Medium`, matching the existing Button default and preserving prior rendering when omitted.

The primary control dimensions are aligned with the shared Button size scale and its default theme metrics. ToolbarButton applies the size-specific values in the existing `src/Bluent.UI/Styles/Components/_toolbar-button.scss` stylesheet:

| ButtonSize | Height | Text | Icon |
|---|---:|---:|---:|
| `Small` | 24 px | 12 px | 16 px |
| `Medium` | 32 px | 14 px | 20 px |
| `Large` | 40 px | 16 px | 22 px |

The implementation adds only `small` and `large` modifiers to the existing ToolbarButton stylesheet; it introduces no separate CSS family, new token or stylesheet. Existing `ToolbarButtonAppearance` values map to the same-named `ButtonAppearance` values.
## Primary and Overflow behavior

The primary representation delegates native button/link activation, disabled behavior, Tooltip, focus-visible styling, size and toggle semantics to `Button`. An icon-only action still requires an accessible name; `MenuLabel` is used only if neither `aria-label` nor `aria-labelledby` is provided by the caller.
## Usage

```razor
<Toolbar aria-label="Document actions">
    <ToolbarButton Text="Open" Icon="@FluentIcons.FolderOpen"
                   Appearance="ToolbarButtonAppearance.Primary"
                   Size="ButtonSize.Small" OnClick="@OpenDocument" />
    <ToolbarButton Text="Save" Icon="@FluentIcons.Save"
                   Size="ButtonSize.Large" OnClick="@SaveDocument" />
    <ToolbarButton MenuLabel="Undo" Icon="@FluentIcons.ArrowUndo"
                   Appearance="ToolbarButtonAppearance.Subtle" Tooltip="Undo" />
</Toolbar>
```
## Accessibility and responsive behavior

Toolbar owns the keyboard sequence: one Tab entry stop; horizontal Left/Right in visual order (reversed in RTL); vertical Up/Down; Home/End; native Enter/Space; and normal Tab/Shift+Tab exit. ToolbarButton does not intercept keys. When focus is in Overflow or a dropdown, MenuList/Popover retain their focus and keyboard ownership. Overflow alone relocates commands as available width changes.

Light/Dark, focus-visible, forced-colors and reduced-motion behavior are inherited from shared Button/theme styles. RTL and Persian labels follow the existing Toolbar/Button direction contracts.
