# Label — Bluent 3.0.0 consumer reference

> Contract baseline: v3.0.0 (1886403f11e4c547d9b394b0d269e743c15f3dd5).
> API tables are generated from the compiled public-contract snapshot.

## Label

- Package: Bluent.UI
- Namespace: Bluent.UI.Components
- CLR type: Bluent.UI.Components.Label
- Family: Label
- Demo route: /components/labels
- Consumer role: standalone-component
- Composition: No parent component is declared by the audited consumer contract.

### Direct parameters

| Name | CLR type | Kind | EditorRequired | Default |
|---|---|---|---:|---|
| ForExpression | System.Linq.Expressions.Expression`1<System.Func`1<Object>> | parameter | No | Not explicitly initialized in source |
| Info | Microsoft.AspNetCore.Components.RenderFragment | render-fragment | No | Not explicitly initialized in source |
| InfoButtonAriaLabel | String | parameter | No | Not explicitly initialized in source |
| Required | Bluent.UI.Components.LabelRequiredState | parameter | No | LabelRequiredState.Auto |
| RequiredSymbol | String | parameter | No | "*" |
| Size | Bluent.UI.Components.LabelSize | parameter | No | LabelSize.Medium |
| Text | String | parameter | No | Not explicitly initialized in source |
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

- Bluent.UI.Components.LabelRequiredState
- Bluent.UI.Components.LabelSize


### Enum members

#### Bluent.UI.Components.LabelRequiredState

Auto, Required, NotRequired

#### Bluent.UI.Components.LabelSize

Small, Medium, Large

#### Bluent.UI.Components.PopoverAppearance

Default, Brand, Inverted

#### Bluent.UI.Components.Placement

Top, Bottom, Left, Right, TopStart, TopEnd, RightStart, RightEnd, BottomStart, BottomEnd, LeftStart, LeftEnd

### Defaults and content slots

Defaults shown in the API tables are source declaration initializers. When no initializer is shown, the default is not inferred. RenderFragment parameters are Razor content slots; cascading parameters are supplied by the owning parent and are not consumer-settable.

# Curated consumer guidance

## Basic usage

```razor
<Label Text="Email address" for="contact-email" Required="LabelRequiredState.Required" />
<InputText id="contact-email" @bind-Value="Model.Email" />
```

When using a model expression, `ForExpression` supplies the member name and display name:

```razor
<Label ForExpression="() => Model.Email" />
```

The explicit `Text` takes precedence over the display name derived from `ForExpression`. A consumer-supplied unmatched `for` attribute remains available when a custom input ID is required. The component keeps the native `<label>` element as the association target.
## Required and disabled semantics

`Required` controls only the visible marker. `Auto` uses `ForExpression?.IsRequired() ?? false`; it does not set the associated input's `required` attribute, validation rules, or EditContext state. The marker is `aria-hidden="true"`, so assistive technology does not hear a second, decorative asterisk as label text. The associated input owns actual required validation and its accessible required state.

The inherited `disabled` unmatched attribute only adds the Label's visual `disabled` class. It does not disable the associated input, change its form semantics, or prevent activation of unrelated content. Apply `disabled` to the actual input/control when the field is disabled.
## Info action and keyboard behavior

When `Info` is absent, the original native `<label>` structure remains in place. When `Info` is present, Label renders a layout wrapper containing two siblings: the native `<label>` and an icon-only transparent `Button` hosted by the shared `Popover`. The action is deliberately **not nested inside the label**, avoiding an interactive descendant inside a labelable element while preserving the label's `for` association.

The Info Button's accessible name is:

1. `InfoButtonAriaLabel`, when non-empty; otherwise
2. the localized visible label/display name followed by “more information”; or
3. the localized “More information” string when the Label has no visible name.

The surface uses the shared Popover lifecycle. Label opts into the existing Popover `AccessibleTriggerState="true"` contract; the shared Popover owns and updates the trigger `aria-expanded` and `aria-controls` values rather than Label authoring competing ARIA attributes. On activation, `aria-expanded` and `aria-controls` are managed for the trigger, focus moves to the `role="note"` content surface, and focusable descendants (for example links) remain available through normal Tab navigation. Escape closes the surface and restores focus to the Info Button. Moving focus outside the open Info surface closes it without pulling focus away from its new destination. There is no focus trap. Pointer dismissal and shared Popover cleanup remain owned by Popover; Label does not install a second independent document keyboard listener.

The Info content is a `RenderFragment`; its links and other interactive descendants must provide their own meaningful accessible names and valid destinations.
## Token and styling contract

The maintainer-approved Label semantic roles are:

| Label role | Logical role | CSS alias | Current source fallback |
| --- | --- | --- | --- |
| Default text | `bluent.semantic.text.primary` | `--bui-v3-text-primary` | `--colorNeutralForeground1` |
| Disabled visual text | `bluent.semantic.text.disabled` | `--bui-v3-text-disabled` | `--colorNeutralForegroundDisabled` |
| Required marker | `bluent.semantic.text.dangerAccessible` | `--bui-v3-text-danger-accessible` | `--colorPaletteRedForeground1` |

The Info wrapper uses logical inline spacing, and the Info surface has a bounded inline size with overflow wrapping. Light/Dark and RTL behavior continue to derive from the resolved theme tokens, direction, and CSS logical properties.
