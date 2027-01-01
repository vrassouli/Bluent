# Masked Field — Bluent 3.0.0 consumer reference

> Contract baseline: v3.0.0 (1886403f11e4c547d9b394b0d269e743c15f3dd5).
> API tables are generated from the compiled public-contract snapshot.

## MaskedField

- Package: Bluent.UI
- Namespace: Bluent.UI.Components
- CLR type: Bluent.UI.Components.MaskedField
- Family: MaskedField
- Demo route: /components/masked-fields
- Consumer role: standalone-component
- Composition: No parent component is declared by the audited consumer contract.

### Direct parameters

| Name | CLR type | Kind | EditorRequired | Default |
|---|---|---|---:|---|
| ArabicToPersianConversion | Boolean | parameter | No | Not explicitly initialized in source |
| AsciiDigits | Boolean | parameter | No | Not explicitly initialized in source |
| Mask | String | parameter | Yes | default! |
### Inherited Bluent and framework parameters

| Name | CLR type | Kind | EditorRequired | Default |
|---|---|---|---:|---|
| BindValueEvent | String | parameter | No | "onchange" |
| EndAddon | Microsoft.AspNetCore.Components.RenderFragment | render-fragment | No | Not explicitly initialized in source |
| Size | Bluent.UI.Components.FieldSize | parameter | No | FieldSize.Medium |
| StartAddon | Microsoft.AspNetCore.Components.RenderFragment | render-fragment | No | Not explicitly initialized in source |
| Class | String | parameter | No | Not explicitly initialized in source |
| Style | String | parameter | No | Not explicitly initialized in source |
| Value | String | parameter | No | Not explicitly initialized in source |
| ValueChanged | Microsoft.AspNetCore.Components.EventCallback<String> | event-callback | No | Not explicitly initialized in source |
| ValueExpression | System.Linq.Expressions.Expression<System.Func<String>> | parameter | No | Not explicitly initialized in source |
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

## Value and event semantics

Value and ValueChanged carry the formatted string, not the unformatted digit sequence. For example, a phone mask binds 0912-345-6789.

The v3 component now honors the inherited BindValueEvent selector:

- Default: onchange. The input retains the user's transient text while editing; the mask is validated/formatted and committed when the change event fires (normally on blur).
- Live editing: set BindValueEvent="oninput" to format and bind on every input event.
- Only oninput and onchange are accepted. Other event names fail clearly.

Valid partial prefixes remain editable and may show the next expected literal. Invalid characters or edits that cannot be reconciled are rolled back to the last accepted formatted value without changing the bound model. External Value and Mask changes are re-evaluated against the new mask.
## Editing, caret and selection

- The component renders a native input[type=text]; browser text selection, clipboard and keyboard input stay native.
- Format literals are fixed anchors. Typing a literal already present at the expected position consumes the typed copy once instead of duplicating it.
- Insertions, replacing selected ranges, paste and formatting map the source selection offsets into formatted UTF-16 offsets and restore the caret after render.
- Backspace/Delete over a format literal target the neighboring editable character; moving literals are reconciled back to their canonical mask positions.
- A failed edit restores the last accepted formatted value and a bounded selection position.
- The shared TextField selection module records native beforeinput/input selection metadata and removes its listeners on disposal. Its legacy four-argument setTextSelection(element, start, end, direction) signature remains supported; MaskedField uses the additional value-synchronizing overload to handle Blazor DOM diff cases.
## Validation, accessibility and directionality

- The native textbox retains textbox semantics and the consumer owns an explicitly associated visible label.
- EditContext errors and the BluentFieldInvalid cascade contribute to one authoritative native aria-invalid="true" value and the shared invalid wrapper state.
- Helper and validation text remain consumer-owned. Connect them to the input with aria-describedby; MaskedField does not invent a helper/error message parameter.
- Direction of the surrounding page/label and direction of the identifier are separate decisions. For RTL pages that contain numeric/LTR identifiers, consumers may set dir="ltr" on the native field.
- AsciiDigits and ArabicToPersianConversion are explicit transforms; culture alone does not silently select a conversion mode.
- Disabled, readonly and autocomplete remain native HTML attributes.

The browser matrix verifies DOM and Chromium's accessibility tree naming/description. It does **not** certify spoken Narrator/NVDA/VoiceOver output, native Windows High Contrast/OS forced-colors presentation, physical keyboard-layout behavior, or composition-based OS IME lifecycle. No blanket WCAG conformance claim is made.
