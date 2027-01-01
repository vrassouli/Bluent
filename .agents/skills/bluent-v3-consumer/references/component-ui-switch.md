# Switch — Bluent 3.0.0 consumer reference

> Contract baseline: v3.0.0 (1886403f11e4c547d9b394b0d269e743c15f3dd5).
> API tables are generated from the compiled public-contract snapshot.

## Switch

- Package: Bluent.UI
- Namespace: Bluent.UI.Components
- CLR type: Bluent.UI.Components.Switch
- Family: Switch
- Demo route: /components/switches
- Consumer role: standalone-component
- Composition: No parent component is declared by the audited consumer contract.

### Direct parameters

| Name | CLR type | Kind | EditorRequired | Default |
|---|---|---|---:|---|
| Label | String | parameter | No | Not explicitly initialized in source |
| LabelPosition | Bluent.UI.Components.SwitchLabelPosition | parameter | No | SwitchLabelPosition.After |
| Required | String | parameter | No | Not explicitly initialized in source |
### Inherited Bluent and framework parameters

| Name | CLR type | Kind | EditorRequired | Default |
|---|---|---|---:|---|
| Class | String | parameter | No | Not explicitly initialized in source |
| Style | String | parameter | No | Not explicitly initialized in source |
| Value | Boolean | parameter | No | Not explicitly initialized in source |
| ValueChanged | Microsoft.AspNetCore.Components.EventCallback<Boolean> | event-callback | No | Not explicitly initialized in source |
| ValueExpression | System.Linq.Expressions.Expression<System.Func<Boolean>> | parameter | No | Not explicitly initialized in source |
### Cascading parameters (not consumer-settable)

None recorded in the compiled contract.

### Enum members

#### Bluent.UI.Components.SwitchLabelPosition

After, Before, Above

### Defaults and content slots

Defaults shown in the API tables are source declaration initializers. When no initializer is shown, the default is not inferred. RenderFragment parameters are Razor content slots; cascading parameters are supplied by the owning parent and are not consumer-settable.

# Curated consumer guidance

### Blazor InputBase binding

This component inherits Value, ValueChanged and ValueExpression from Microsoft.AspNetCore.Components.Forms.InputBase<TValue>. Use @bind-Value for standard two-way binding. EditContext is supplied by EditForm and is not set directly. See [Blazor InputBase binding](foundations-blazor-input-base.md).

## Semantics and interaction contract

### Native input and state

The only interactive element is `<input type="checkbox" role="switch">`. The input's native `checked` property is the authoritative On/Off state exposed through the switch role. Do not author `aria-checked` alongside the native checkbox; do not let a caller-supplied conflicting `role`, `aria-checked`, `type`, `checked`, `value`, `name`, `onchange` or `id` create duplicate or competing semantics. Unrelated consumer `aria-*`, `data-*`, `disabled`, and `required` attributes remain supported.

The native input is the only focusable/interactive target. The track, thumb and visible label are presentation/association; the track is not a second button. Native checkbox keyboard activation is retained, especially Space. No custom Enter handler is added: Enter is optional in the APG pattern, not a required behavior for this native input implementation.

### Stable accessible name and label positions

Use a concise setting-oriented noun phrase, for example `Notifications`, `Automatic updates`, or `Right-to-left layout`. The label must remain unchanged when the bound value toggles. `After`, `Before`, and `Above` move only the visible label; they do not change the accessible name, checked state, or key behavior. When no visible label is supplied, a meaningful caller `aria-label` or `aria-labelledby` is mandatory.

### Required and validation

`Required` renders a decorative marker inside the associated visible label and the marker has `aria-hidden="true"`. Actual required validation is independent: use the native unmatched `required` attribute or the consuming `EditContext` validators/DataAnnotations. Field validation messages cause the component to add `aria-invalid="true"`; the component does not infer a business rule from the decorative marker.

### Disabled

`disabled` remains a native Boolean attribute. Disabled switches are not focusable, do not toggle, and do not receive active Hover/Pressed interaction styling. Both On and Off have explicit disabled visual treatments.
## Styling, tokens and foundation boundary

The component uses only existing shipped Bluent CSS roles:

- On: `--colorCompoundBrandBackground`, `--colorCompoundBrandBackgroundHover`, `--colorCompoundBrandBackgroundPressed`.
- Off: `--colorNeutralBackground1`, `--colorNeutralBackground3`, `--colorNeutralBackground3Pressed` and the accessible neutral stroke Rest/Hover/Pressed roles.
- Disabled: `--colorNeutralBackgroundDisabled`, `--colorNeutralStrokeDisabled`, `--colorNeutralForegroundDisabled`.
- Focus: `--colorStrokeFocus2`.
- Shared dimensions/typography/motion: `--strokeWidthThin`, `--borderRadiusCircular`, existing spacing, Base300 typography, `--durationNormal`, and `--curveEasyEase`.

RTL uses logical inline direction/spacing and the thumb moves on the logical inline axis. A keyboard-visible focus treatment uses a 2px outline with 2px offset. The component stylesheet also contains forced-colors system palette overrides and a reduced-motion rule that removes thumb transition.
