# Select Field — Bluent 3.0.0 consumer reference

> Contract baseline: v3.0.0 (1886403f11e4c547d9b394b0d269e743c15f3dd5).
> API tables are generated from the compiled public-contract snapshot.

## SelectField

- Package: Bluent.UI
- Namespace: Bluent.UI.Components
- CLR type: Bluent.UI.Components.SelectField`1
- Family: SelectField
- Demo route: /components/select-fields
- Consumer role: standalone-component
- Composition: No parent component is declared by the audited consumer contract.


### Generic parameters and constraints

- Parameters: TValue

### Direct parameters

| Name | CLR type | Kind | EditorRequired | Default |
|---|---|---|---:|---|
| ChildContent | Microsoft.AspNetCore.Components.RenderFragment | render-fragment | No | Not explicitly initialized in source |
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

### Enum members

#### Bluent.UI.Components.FieldSize

Small, Medium, Large

### Defaults and content slots

Defaults shown in the API tables are source declaration initializers. When no initializer is shown, the default is not inferred. RenderFragment parameters are Razor content slots; cascading parameters are supplied by the owning parent and are not consumer-settable.

# Curated consumer guidance

### Blazor InputBase binding

This component inherits Value, ValueChanged and ValueExpression from Microsoft.AspNetCore.Components.Forms.InputBase<TValue>. Use @bind-Value for standard two-way binding. EditContext is supplied by EditForm and is not set directly. See [Blazor InputBase binding](foundations-blazor-input-base.md).

## Native selection and typed values

The shape of `TValue` selects the native control model:

| `TValue` | Rendered behavior | Verified conversion |
| --- | --- | --- |
| `string`, `int` and other scalar `InputBase` values | Native single-select | `CurrentValueAsString` and selectable-value parsing |
| `string[]` | Native `<select multiple>` listbox | Framework array binder |
| `int[]` | Native `<select multiple>` listbox | Framework array binder under current culture |
| `bool[]` | Native `<select multiple>` listbox | Element-wise boolean parsing; option values are lowercase `true` / `false` |
| `bool?[]` | Native <select multiple> listbox | Empty option maps to `null`; lowercase true/false map to nullable booleans |
| `decimal[]` | Native <select multiple> listbox | Framework array binder using `CultureInfo.CurrentCulture` |

An array `TValue` renders the native `multiple` attribute. Its change handler receives the selected option strings and converts them to the typed array before assigning `CurrentValue`. Boolean arrays use an explicit typed path because the framework's general array conversion path does not correctly convert the native string-array payload to `bool[]`. Scalar `bool` and `bool?` values retain lowercase native option formatting.
## Events, forms and accessibility

- Scalar and array binding both honor the inherited `BindValueEvent`. The default `onchange` and explicit `oninput` paths are both exercised in the browser matrix.
- The native select owns keyboard navigation, focus, disabled behavior, option selection and form submission. The component does not replace these interactions with JavaScript.
- The single-select control is exposed by Chromium's accessibility tree as a named native `combobox`; the multiple-select control is exposed as a native `listbox`.
- The consumer supplies an associated `Label`/HTML label or an accessible name with `aria-label` / `aria-labelledby`. Help and readable validation text remain consumer-rendered and are associated through `aria-describedby`.
- `EditContext` validation applies `aria-invalid` to the native select when the field has validation messages. The component does not synthesize validation prose.
- Native `disabled`, `required`, `id`, `name` and other supported HTML attributes stay on the select. The `name` attribute follows the inherited `NameAttributeValue` contract.

A native multi-select is a listbox, not a custom dropdown with checkbox rows or removable chips. Modifier-key behavior (such as Ctrl/Command and Shift selection) follows the browser/OS conventions and may differ across platforms.
## Visual, theme and layout boundary

SelectField uses the shared `bui-field` shell and the existing field styles in `src/Bluent.UI/Styles/Components/_field.scss`; there is no SelectField-only stylesheet or JavaScript module. The browser/OS popup is not a Bluent-owned visual surface and cannot be made pixel-identical across platforms by styling the closed control.
