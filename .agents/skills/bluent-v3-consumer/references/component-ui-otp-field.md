# Otp Field — Bluent 3.0.0 consumer reference

> Contract baseline: v3.0.0 (1886403f11e4c547d9b394b0d269e743c15f3dd5).
> API tables are generated from the compiled public-contract snapshot.

## OtpField

- Package: Bluent.UI
- Namespace: Bluent.UI.Components
- CLR type: Bluent.UI.Components.OtpField
- Family: OtpField
- Demo route: /components/otp-fields
- Consumer role: standalone-component
- Composition: No parent component is declared by the audited consumer contract.

### Direct parameters

| Name | CLR type | Kind | EditorRequired | Default |
|---|---|---|---:|---|
| AutoSubmit | Boolean | parameter | No | Not explicitly initialized in source |
| Length | Int32 | parameter | No | 4 |
| Password | Boolean | parameter | No | Not explicitly initialized in source |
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
### Declared public CLR methods

These are public CLR declarations, not automatically supported consumer operations. Call only methods documented as consumer-callable.

- DisposeAsync():System.Threading.Tasks.ValueTask | generic=0


### Enum members

#### Bluent.UI.Components.FieldSize

Small, Medium, Large

### Defaults and content slots

Defaults shown in the API tables are source declaration initializers. When no initializer is shown, the default is not inferred. RenderFragment parameters are Razor content slots; cascading parameters are supplied by the owning parent and are not consumer-settable.

# Curated consumer guidance

### Blazor InputBase binding

This component inherits Value, ValueChanged and ValueExpression from Microsoft.AspNetCore.Components.Forms.InputBase<TValue>. Use @bind-Value for standard two-way binding. EditContext is supplied by EditForm and is not set directly. See [Blazor InputBase binding](foundations-blazor-input-base.md).

## Purpose & Fluent 2 crosswalk

`OtpField` captures a fixed-length numeric verification code (OTP/PIN) across individual digit cells while binding a single normalized `string?` value. Because `@fluentui/web-components@3.1.3` has no one-to-one OTP component, `OtpField` is a **deliberate Bluent-specific extension** whose digit cells align with Fluent 2 TextField borders, focus bar, disabled, invalid, forced-colors, and reduced-motion primitives.
## Localization, accessibility, and RTL

- Uses `IStringLocalizer<OtpFieldResources>` with English (`"Verification code"`, `"Digit {0} of {1}"`) and Persian `fa-IR` (`"کد تأیید"`, `"رقم {0} از {1}"`) resources.
- Caller-provided `aria-label` or `aria-labelledby` takes precedence over the default localized group label.
- Invalid state from `EditContext`, `BluentFieldInvalid` cascade, or caller `aria-invalid` sets `.invalid` on the wrapper and `aria-invalid="true"` on the group and every cell input.
- Digits remain left-to-right (`direction: ltr`) inside RTL hosts so numeric codes are entered and read in canonical digit order.
## Digit normalization, keyboard, paste, and lifecycle

- **Digit systems:** Accepts ASCII `0–9`, Persian `۰–۹`, and Arabic-Indic `٠–٩`, normalizing to ASCII `0–9` while preserving leading zeros.
- **Keyboard:** Supports single-digit auto-advance, `Backspace` (clears current cell or clears and focuses previous cell), `Delete`, `ArrowLeft`, `ArrowRight`, `Home`, and `End`. Every single user action dispatches at most one binding update.
- **Paste:** Normalizes mixed clipboard text, distributes across cells from the focused cell, and dispatches one binding update.
- **JS ownership & disposal:** Blazor emits `data-otp-managed="blazor"` so `autoInit.ts` never hijacks interactive Blazor instances. `OptFieldInterop` calls JS `sync()` on parameter updates and JS `dispose()` before disposing references.
## Responsive & styling notes

- Cells use `flex: 0 1 var(--bui-otp-cell-size)` with `min-width: 1.75rem` (`1.625rem` under `400px`) and `padding-inline: 0` on inputs so 4-, 6-, and 8-digit layouts fit a `320px` viewport without horizontal overflow.
- Supports Light/Dark themes via approved shipped CSS variables only (no `--bui-v3-*` draft aliases), plus `@media (forced-colors: active)` and `@media (prefers-reduced-motion: reduce)`.
