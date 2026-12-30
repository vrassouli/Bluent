# OtpField

`OtpField` captures a short numeric verification code across one visual cell per digit while binding a single normalized string value.

## When to use

Use `OtpField` for one-time passwords, verification codes, PIN-like short numeric tokens, or similar fixed-length codes. Use `TextField` when the value is ordinary text or when per-digit UI is unnecessary.

## Fluent 2 crosswalk

`@fluentui/web-components@3.1.3` does not include a dedicated one-to-one OTP component. `OtpField` is a deliberate Bluent-specific extension whose individual digit cells align with Fluent 2 TextField visual and interaction primitives (neutral and accessible strokes, 2px brand focus bottom bar, disabled and invalid borders, forced-colors, and reduced-motion rules).

## Package and namespace

```bash
dotnet add package Bluent.UI
```

```razor
@using Bluent.UI.Components
```

Follow [Getting Started](../getting-started/index.md) for standard Bluent services (`AddBluentUI()`) and static assets. `OtpField` manages its JavaScript interop automatically through the packaged ES module after first render.

## Minimal example

```razor
<OtpField @bind-Value="_code" Length="6" BindValueEvent="oninput" />
```

## Parameters

| Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `Length` | `int` | `4` | No | Number of visible digit cells. Normalized via `EffectiveLength = Math.Max(1, Length)` consistently across cells, `data-otp-length`, ARIA labels, C# digit projection, JS state, and `AutoSubmit`. Runtime changes are synchronized automatically. |
| `Password` | `bool` | `false` | No | Renders each visible cell with `type="password"` instead of `type="text"`. |
| `AutoSubmit` | `bool` | `false` | No | Automatically submits the enclosing `<form>` or `<EditForm>` once via `requestSubmit()` (fallback `submit()`) when a user edit transitions the code to full `EffectiveLength`. Never fires on initial render for pre-populated values. |
| `Size` | `FieldSize` | `FieldSize.Medium` | No | Inherited field size (`Small` 36px, `Medium` 44px, `Large` 52px cells). |
| `BindValueEvent` | `string` | `"onchange"` | No | Inherited binding event (`"onchange"` or `"oninput"`). Unsupported values throw `InvalidOperationException`. |
| `Value` / `ValueChanged` / `ValueExpression` | inherited `InputBase<string?>` | `null` | No | Standard Blazor string binding and `EditContext` validation contract. Leading zeros are preserved. |
| `Class` / `Style` | inherited `string?` | `null` | No | Application CSS class (emitted once on the outer wrapper) and inline style. |
| `StartAddon` / `EndAddon` | inherited `RenderFragment?` | `null` | No | Inherited from `BluentFieldComponentBase<string?>`, but intentionally **not rendered visually** by `OtpField`. |
| Unmatched attributes | inherited | `null` | No | `disabled` is forwarded to every interactive cell input and hidden input; `aria-label`, `aria-labelledby`, `aria-describedby`, and `aria-invalid` route to the group/inputs; other attributes apply to the outer wrapper. |

## Events, binding, and digit normalization

```razor
<EditForm Model="_model" OnValidSubmit="HandleSubmit">
    <DataAnnotationsValidator />
    <OtpField @bind-Value="_model.Code"
              Length="6"
              BindValueEvent="oninput"
              AutoSubmit="true" />
    <ValidationMessage For="@(() => _model.Code)" />
</EditForm>
```

- **String value:** `Value` is always a `string?`, never a numeric type, so leading zeros (e.g., `"0042"`) are preserved verbatim.
- **Unicode digit normalization:** ASCII (`0–9`), Persian (`۰–۹`), and Arabic-Indic (`٠–٩`) digits are accepted during typing and paste and normalized to ASCII `0–9` in the bound value.
- **No synthetic initialization events:** Initializing or re-synchronizing the component does not dispatch synthetic `input`/`change` events, preserving clean `EditContext.IsModified()` state.
- **Single update per action:** Typing a digit, pressing `Backspace`/`Delete`, or pasting a multi-digit string dispatches one binding update.

## Child content and composition

`OtpField` does not render child content, `StartAddon`, or `EndAddon`.

## Services and containers

The component injects `IJSRuntime` and `IStringLocalizer<OtpFieldResources>`. It creates and owns a single `OptFieldInterop` instance after first render, synchronizes parameter updates via `SyncAsync()`, and calls JS `dispose()` during `DisposeAsync()`. No `<Containers />` dependency is required.

## Styling, theming, and responsive behavior

- Uses standard Bluent theme/component CSS and approved shipped CSS variables (light and dark themes).
- Individual cells shrink fluidly (`flex: 0 1 var(--bui-otp-cell-size)`, `min-width: 1.75rem`, `1.625rem` below `400px`) with zero horizontal input padding so 4-, 6-, and 8-digit layouts fit narrow `320px` viewports without horizontal overflow.
- Includes explicit `.disabled`, `.invalid`, `@media (forced-colors: active)`, and `@media (prefers-reduced-motion: reduce)` styles.

## Localization and RTL

- Built-in accessible labels are localized via `IStringLocalizer<OtpFieldResources>`:
  - English default: `"Verification code"` and `"Digit {0} of {1}"`.
  - Persian (`fa-IR`): `"کد تأیید"` and `"رقم {0} از {1}"`.
- Consumer-provided `aria-label` or `aria-labelledby` overrides the default group label.
- Cell order remains left-to-right (`direction: ltr`) inside RTL pages so numeric codes enter and read left-to-right.

## Accessibility and keyboard interaction

- Group renders `role="group"` with localized or caller-supplied accessible name and optional `aria-describedby`.
- Each cell renders `inputmode="numeric"`, `autocomplete="one-time-code"`, `maxlength="1"`, localized positional `aria-label`, and forwarded `disabled` / `aria-invalid`.
- Keyboard navigation: automatic forward advance on digit entry, `Backspace` (clears current cell or moves to and clears previous cell), `Delete`, `ArrowLeft`, `ArrowRight`, `Home` (first cell), and `End` (last cell).

## Hosting and render modes

| Render mode | Status | Notes |
| --- | --- | --- |
| Standalone WebAssembly | Runtime verified | 19/19 checks passed in Chrome and Edge (`probe_v3_otpfield.mjs`). |
| Interactive Server | Runtime verified | 19/19 checks passed in Chrome and Edge against published Release SSR host. |
| Interactive WebAssembly / Auto | Expected compatible | Uses standard Blazor JS interop after first render; not separately probed here. |
| Static SSR | Unsupported for interaction | Initial markup renders, but multi-cell interaction requires interactive rendering and JS interop. |

## Known limitations and migration notes

- Inherited `StartAddon` and `EndAddon` parameters are not rendered visually by `OtpField`.
- Native Windows High Contrast themes and spoken screen-reader (Narrator/NVDA/VoiceOver) sessions remain separate acceptance gates beyond automated Chromium probes.
- For 2.x → v3 behavioral changes (no synthetic init event, pre-populated `AutoSubmit` guard, `EffectiveLength` normalization, Persian/Arabic-Indic digit normalization, and localized ARIA), see [MIGRATION-IMPACT-LEDGER.md (M28)](../v3/design/MIGRATION-IMPACT-LEDGER.md).

## Related components

- `TextField`: `text-field.md`
- `MaskedField`: `masked-field.md`

## Source and verification

- Component markup & logic: `src/Bluent.UI/Components/OtpFieldComponent/OtpField.razor`, `OtpField.razor.cs`, `Resources/OtpFieldResources*.resx`
- Interop & script: `src/Bluent.UI/Interops/OptFieldInterop.cs`, `src/Bluent.UI.Scripts/src/OtpField/OtpField.ts`, `src/Bluent.UI.Scripts/src/autoInit.ts`
- Styles: `src/Bluent.UI/Styles/Components/_otp-field.scss`
- Demos: `src/Bluent.UI.Demo.Pages/Pages/Components/OtpFields.razor` (`/components/otp-fields`), `Fields.razor` (`/components/fields`)
- Tests & browser evidence: `tests/RegexSampleGeneratorTest/OtpFieldRenderSemanticsTests.cs` (317/317 passed), `docs/v3/quality/evidence/BLUENT-OTPFIELD-*-2026-11-29/` (76/76 across Chrome/Edge × WebAssembly/InteractiveServer)
- Verification date: 2026-11-29
