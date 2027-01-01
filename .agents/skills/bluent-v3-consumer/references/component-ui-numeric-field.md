# Numeric Field — Bluent 3.0.0 consumer reference

> Contract baseline: v3.0.0 (1886403f11e4c547d9b394b0d269e743c15f3dd5).
> API tables are generated from the compiled public-contract snapshot.

## NumericField

- Package: Bluent.UI
- Namespace: Bluent.UI.Components
- CLR type: Bluent.UI.Components.NumericField`1
- Family: NumericField
- Demo route: /components/numeric-fields
- Consumer role: standalone-component
- Composition: No parent component is declared by the audited consumer contract.


### Generic parameters and constraints

- Parameters: TValue

### Direct parameters

| Name | CLR type | Kind | EditorRequired | Default |
|---|---|---|---:|---|
| Format | String | parameter | No | Not explicitly initialized in source |
| GainFocus | Boolean | parameter | No | Not explicitly initialized in source |
| Max | !0 | parameter | No | Not explicitly initialized in source |
| MaximumErrorMessage | String | parameter | No | Not explicitly initialized in source |
| Min | !0 | parameter | No | Not explicitly initialized in source |
| MinimumErrorMessage | String | parameter | No | Not explicitly initialized in source |
| OnBlur | Microsoft.AspNetCore.Components.EventCallback | event-callback | No | Not explicitly initialized in source |
| OnFocus | Microsoft.AspNetCore.Components.EventCallback | event-callback | No | Not explicitly initialized in source |
| OverflowErrorMessage | String | parameter | No | Not explicitly initialized in source |
| ParsingErrorMessage | String | parameter | No | Not explicitly initialized in source |
| Step | !0 | parameter | No | Not explicitly initialized in source |
### Inherited Bluent and framework parameters

| Name | CLR type | Kind | EditorRequired | Default |
|---|---|---|---:|---|
| BindValueEvent | String | parameter | No | "onchange" |
| EndAddon | Microsoft.AspNetCore.Components.RenderFragment | render-fragment | No | Not explicitly initialized in source |
| Size | Bluent.UI.Components.FieldSize | parameter | No | FieldSize.Medium |
| StartAddon | Microsoft.AspNetCore.Components.RenderFragment | render-fragment | No | Not explicitly initialized in source |
| Class | String | parameter | No | Not explicitly initialized in source |
| Style | String | parameter | No | Not explicitly initialized in source |
| Value | TValue | parameter | No | Not explicitly initialized in source |
| ValueChanged | Microsoft.AspNetCore.Components.EventCallback<TValue> | event-callback | No | Not explicitly initialized in source |
| ValueExpression | System.Linq.Expressions.Expression<System.Func<TValue>> | parameter | No | Not explicitly initialized in source |
### Cascading parameters (not consumer-settable)

None recorded in the compiled contract.
### Declared public CLR methods

These are public CLR declarations, not automatically supported consumer operations. Call only methods documented as consumer-callable.

- SetParametersAsync(Microsoft.AspNetCore.Components.ParameterView):System.Threading.Tasks.Task | generic=0


### Enum members

#### Bluent.UI.Components.FieldSize

Small, Medium, Large

### Defaults and content slots

Defaults shown in the API tables are source declaration initializers. When no initializer is shown, the default is not inferred. RenderFragment parameters are Razor content slots; cascading parameters are supplied by the owning parent and are not consumer-settable.

# Curated consumer guidance

### Blazor InputBase binding

This component inherits Value, ValueChanged and ValueExpression from Microsoft.AspNetCore.Components.Forms.InputBase<TValue>. Use @bind-Value for standard two-way binding. EditContext is supplied by EditForm and is not set directly. See [Blazor InputBase binding](foundations-blazor-input-base.md).

## Step and keyboard contract

| Input | Behavior |
| --- | --- |
| `ArrowUp` | Increase by `Step`. |
| `ArrowDown` | Decrease by `Step`. |
| `Home` | Move to explicitly configured `Min`; no action without explicit Min. |
| `End` | Move to explicitly configured `Max`; no action without explicit Max. |
| Normal text-editing keys | Retain browser behavior; the NumericField listener only intercepts the four documented commands. |
| Pointer step-up / step-down | Native named buttons, omitted from the Tab sequence, prevent pointer focus theft and leave editing focus on the input. |

An empty input starts from zero unless an explicit bound defines the corresponding start edge. Step candidates are clamped to effective numeric bounds; an out-of-range value can be stepped toward its allowed range but not further away. Incomplete/invalid text is not replaced by a step action. Decimal stepping uses decimal arithmetic to avoid accumulated binary-fraction drift.
## DOM, accessibility and direction

- The numeric input remains `dir="ltr"` and physically left aligned even inside an RTL form. The surrounding Field, label, messages and logical addons follow the host direction.
- `inputmode="text"` is deliberate: restrictive numeric virtual keyboards may omit the minus key needed for signed values.
- The input uses `role="spinbutton"` with `aria-valuenow`, `aria-valuemin`, `aria-valuemax`, and `aria-invalid` kept in sync with the parsed current value, explicitly configured Min/Max bounds and EditContext state. The component's internal CLR storage limits are never exposed as user-facing ARIA bounds. `aria-valuenow` is omitted for empty, invalid or out-of-range text rather than announcing a stale model value.
- Pointer controls have localized accessible names in English, Persian (`fa-IR`) and Arabic (`ar-EG`); they are not sequential keyboard stops. The associated Label remains the accessible name for the input.
## Verified example

```razor
@using Bluent.UI.Components
@using Microsoft.AspNetCore.Components.Forms

<EditForm Model="Model">
    <Label Text="Amount" for="amount" />
    <NumericField TValue="decimal"
                  @bind-Value="Model.Amount"
                  id="amount"
                  Min="0m" Max="100m" Step="0.25m"
                  Format="N2" BindValueEvent="oninput" />
    <ValidationMessage For="() => Model.Amount" />
</EditForm>
```

The `NumericFields` showcase compiles in Release. This sample is a task-branch source/build example only, not an install instruction for released packages.
