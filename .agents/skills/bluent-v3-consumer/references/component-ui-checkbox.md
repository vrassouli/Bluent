# Checkbox — Bluent 3.0.0 consumer reference

> Contract baseline: v3.0.0 (1886403f11e4c547d9b394b0d269e743c15f3dd5).
> API tables are generated from the compiled public-contract snapshot.

## Checkbox

- Package: Bluent.UI
- Namespace: Bluent.UI.Components
- CLR type: Bluent.UI.Components.Checkbox`1
- Family: Checkbox
- Demo route: /components/checkboxes
- Consumer role: standalone-component
- Composition: No parent component is declared by the audited consumer contract.


### Generic parameters and constraints

- Parameters: TValue

### Direct parameters

| Name | CLR type | Kind | EditorRequired | Default |
|---|---|---|---:|---|
| Circular | Boolean | parameter | No | Not explicitly initialized in source |
| IndeterminateLabel | String | parameter | No | Not explicitly initialized in source |
| Label | String | parameter | No | Not explicitly initialized in source |
| LabelPosition | Bluent.UI.Components.LabelPosition | parameter | No | LabelPosition.After |
| Required | String | parameter | No | Not explicitly initialized in source |
| Size | Bluent.UI.Components.CheckboxSize | parameter | No | CheckboxSize.Medium |
| UncheckedLabel | String | parameter | No | Not explicitly initialized in source |
### Inherited Bluent and framework parameters

| Name | CLR type | Kind | EditorRequired | Default |
|---|---|---|---:|---|
| Class | String | parameter | No | Not explicitly initialized in source |
| Style | String | parameter | No | Not explicitly initialized in source |
| Value | TValue | parameter | No | Not explicitly initialized in source |
| ValueChanged | Microsoft.AspNetCore.Components.EventCallback<TValue> | event-callback | No | Not explicitly initialized in source |
| ValueExpression | System.Linq.Expressions.Expression<System.Func<TValue>> | parameter | No | Not explicitly initialized in source |
### Cascading parameters (not consumer-settable)

None recorded in the compiled contract.
### Declared public CLR methods

These are public CLR declarations, not automatically supported consumer operations. Call only methods documented as consumer-callable.

- Toggle():Void | generic=0

### Referenced public types

Use only the exact enum members listed in the Enum members section and the enum catalog; do not infer missing members.

- Bluent.UI.Components.CheckboxSize
- Bluent.UI.Components.LabelPosition


### Enum members

#### Bluent.UI.Components.LabelPosition

After, Before

#### Bluent.UI.Components.CheckboxSize

Medium, Large

### Defaults and content slots

Defaults shown in the API tables are source declaration initializers. When no initializer is shown, the default is not inferred. RenderFragment parameters are Razor content slots; cascading parameters are supplied by the owning parent and are not consumer-settable.

# Curated consumer guidance

### Blazor InputBase binding

This component inherits Value, ValueChanged and ValueExpression from Microsoft.AspNetCore.Components.Forms.InputBase<TValue>. Use @bind-Value for standard two-way binding. EditContext is supplied by EditForm and is not set directly. See [Blazor InputBase binding](foundations-blazor-input-base.md).

## State and interaction contract

### Fluent 2 core matrix

The 30 Fluent combinations are:

- Rest, Hover, Pressed, Focus-visible and Disabled;
- Unchecked, Checked and Mixed;
- Standard and Circular shape.

Bluent adds six Error combinations (Error × three values × two shapes). Error is a validation extension, not a sixth Fluent interaction state.

The native `input[type=checkbox]` is the only semantic and interactive element. The visual indicator and SVG paths are decorative and `aria-hidden`. The indicator is not a second button or checkbox.

### Nullable Mixed behavior

For `Checkbox<bool?>`, `null` sets the browser-native `HTMLInputElement.indeterminate` property after render. The component does not author `aria-checked` or a custom checkbox role. Native browser checkbox activation owns the transition:

`null (Mixed) → true (Checked) → false (Unchecked)`

There is no user gesture that cycles back to `null`; application code sets the bound value to `null` when the selection becomes mixed again. A browser accessibility tree and named screen reader must still be checked separately; a DOM property read alone is not spoken-output certification.

### Required marker and accessible name

`Required` remains decoration, not validation. When a visible label and marker are supplied, the native input uses `aria-labelledby` to reference a text-only span inside the associated `<label>`. The marker remains inside the clickable label and has `aria-hidden="true"`, so it does not enter the input's accessible name. A caller-provided non-empty `aria-label` or `aria-labelledby` takes precedence. Actual required validation uses native `required` or Blazor validation independently.

### Focus, pointer and disabled behavior

- A visible 2px focus-visible ring is required.
- Rest, Hover and Pressed are distinct CSS states for Unchecked, Checked and Mixed.
- Disabled is represented by the native `disabled` attribute; it is not focusable and does not toggle.
- The native input overlays the indicator as the hit target. The implementation targets at least 24×24 CSS pixels where practical.
- Forced-colors and reduced-motion media rules are present in the component stylesheet. Browser media emulation is not native Windows Contrast Themes certification.
## Styling and tokens

The source is `_checkbox.scss`; the normal `components.scss` pipeline generates `components.css` and the packaged minified stylesheet. Do not edit the generated outputs independently of the Sass source.
