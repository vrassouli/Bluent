# Text Field — Bluent 3.0.0 consumer reference

> Contract baseline: v3.0.0 (1886403f11e4c547d9b394b0d269e743c15f3dd5).
> API tables are generated from the compiled public-contract snapshot.

## TextField

- Package: Bluent.UI
- Namespace: Bluent.UI.Components
- CLR type: Bluent.UI.Components.TextField
- Family: TextField
- Demo route: /components/text-fields
- Consumer role: standalone-component
- Composition: No parent component is declared by the audited consumer contract.

### Direct parameters

| Name | CLR type | Kind | EditorRequired | Default |
|---|---|---|---:|---|
| ArabicToPersianConversion | Boolean | parameter | No | Not explicitly initialized in source |
| AsciiDigits | Boolean | parameter | No | Not explicitly initialized in source |
| DigitOnly | Boolean | parameter | No | Not explicitly initialized in source |
| GainFocus | Boolean | parameter | No | Not explicitly initialized in source |
| ResizeTextarea | Boolean | parameter | No | Not explicitly initialized in source |
| Rows | System.Nullable`1<Int32> | parameter | No | Not explicitly initialized in source |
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

## Usage examples

Basic binding with live updates:

```razor
<Label Text="Display name" for="display-name" />
<TextField @bind-Value="Model.DisplayName"
           id="display-name"
           placeholder="Enter a name" />
<TextField @bind-Value="Model.Search"
           BindValueEvent="oninput"
           aria-describedby="search-description" />
```

Native multiline and addon composition:

```razor
<TextField @bind-Value="Model.Notes" Rows="4" ResizeTextarea>
    <StartAddon>
        <Icon Value="@FluentIcons.Search" aria-hidden="true" />
    </StartAddon>
    <EndAddon>
        <Button Text="Search" OnClick="Search" />
    </EndAddon>
</TextField>
```

Persian digit and character transforms:

```razor
<TextField @bind-Value="Model.NationalNumber"
           DigitOnly
           AsciiDigits />

<TextField @bind-Value="Model.PersianName"
           ArabicToPersianConversion />
```

The transformation order is fixed and behavior-preserving:

1. `DigitOnly` → `ToDigits()`
2. `AsciiDigits` → `ToAsciiDigits()`
3. `ArabicToPersianConversion` → `ToPersianChars()`

When normalization changes text, native `selectionStart`/`selectionEnd` offsets are mapped through the normalized source prefix and restored after rendering. This preserves mid-string caret/selection position instead of unconditionally moving the caret to the end. The input remains a native HTML control; the implementation does not replace browser text editing with `contenteditable`.
## Validation and native states

When an active Blazor `EditContext` has validation messages for the TextField's `FieldIdentifier`, the component sets `aria-invalid="true"` on the actual native control. The consumer is responsible for rendering a readable validation message and connecting it using a stable `aria-describedby` ID. The component does not create a helper/error message slot or generate that message's ID.

The current state-layer stylesheet keeps these conditions distinct:

- **Focus:** 2px active underline; no generic full-rectangle focus ring.
- **Invalid + unfocused:** invalid border; readable validation description remains associated.
- **Invalid + focused:** focus underline remains the active cue while invalid semantics/message stay present.
- **Disabled:** native control is not focusable/editable; system disabled colors are used in forced colors.
- **ReadOnly:** native control remains focusable and selectable but cannot be edited.
- **Textarea:** native resize behavior follows `Rows`/`ResizeTextarea`.
- **Reduced motion / forced colors:** focus is visible without requiring animation and system palette mappings are handled by the stylesheet.

Decorative addons are not focusable. Interactive addon content (for example a Button) is a separate, independently named control and its keyboard stop remains in semantic DOM order. Logical layout properties are used by the shared field shell for RTL placement.
