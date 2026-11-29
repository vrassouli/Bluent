# OtpField (Bluent v3 — task-branch record, #441)

> **Completed and merged into `bluent-v3` — unreleased.** [Issue #441](https://github.com/vrassouli/Bluent/issues/441) is closed and GitHub Project #5 Status is **Done**. [PR #572](https://github.com/vrassouli/Bluent/pull/572) squash-merged at `573d424fdda909f652525128f38ab88555430ae7`. Existing 2.x consumers should continue to rely on the shipped package until v3 is formally released.

## Purpose & Fluent 2 crosswalk

`OtpField` captures a fixed-length numeric verification code (OTP/PIN) across individual digit cells while binding a single normalized `string?` value. Because `@fluentui/web-components@3.1.3` has no one-to-one OTP component, `OtpField` is a **deliberate Bluent-specific extension** whose digit cells align with Fluent 2 TextField borders, focus bar, disabled, invalid, forced-colors, and reduced-motion primitives.

See [OTPFIELD-DESIGN-AND-API-CONTRACT.md](../design/OTPFIELD-DESIGN-AND-API-CONTRACT.md) and Penpot **Bluent v3 Design System** (`b64f6665-c9ab-80b5-8008-c4ac99d9d000`), Page **64 · OtpField · Fluent design decision & contract · #441** (`3df8c534-8deb-803d-8009-04b6e8619709`).

## Package and namespace

```razor
@using Bluent.UI.Components
```

Package: `Bluent.UI`. Requires standard Bluent services (`builder.Services.AddBluentUI()`) and packaged static assets.

## Verified examples

```razor
<OtpField @bind-Value="_code" Length="6" BindValueEvent="oninput" aria-label="Verification code" />

<EditForm Model="_model" OnValidSubmit="VerifyCode">
    <DataAnnotationsValidator />
    <OtpField @bind-Value="_model.Code" Length="4" AutoSubmit="true" Password="true" />
    <ValidationMessage For="@(() => _model.Code)" />
</EditForm>
```

## Public and inherited API

| Parameter | Type | Default | Source | Notes |
| --- | --- | --- | --- | --- |
| `Length` | `int` | `4` | Direct | Normalized via `EffectiveLength = Math.Max(1, Length)` across rendered cells, `data-otp-length`, ARIA labels, C# projection, JS state, and `AutoSubmit`. Supports runtime changes. |
| `Password` | `bool` | `false` | Direct | Renders cell inputs as `type="password"` instead of `type="text"`. |
| `AutoSubmit` | `bool` | `false` | Direct | Submits the enclosing form once via `requestSubmit()` (fallback `submit()`) when user input transitions the code to full `EffectiveLength`. Never triggers during initialization on pre-populated values. |
| `Value` / `ValueChanged` / `ValueExpression` | `string?` | `null` | Inherited (`InputBase<string?>`) | Bound value is always a normalized ASCII digit string; leading zeros are preserved. |
| `Size` | `FieldSize` | `FieldSize.Medium` | Inherited (`BluentFieldComponentBase`) | Applies `small` (36px cells) or `large` (52px cells); default Medium uses 44px cells. |
| `BindValueEvent` | `string` | `"onchange"` | Inherited (`BluentFieldComponentBase`) | Supports `"onchange"` and `"oninput"`; unsupported values throw `InvalidOperationException`. |
| `Class` / `Style` | `string?` | `null` | Inherited | `Class` is emitted once on the outer `.bui-otp-field` wrapper. |
| `StartAddon` / `EndAddon` | `RenderFragment?` | `null` | Inherited (`BluentFieldComponentBase`) | **Not rendered visually by `OtpField`.** Classified as unsupported inherited slots. |
| Unmatched attributes | `Dictionary<string, object>?` | `null` | Inherited | `disabled` forwards to every `.otp-cell-input` and the hidden input; `aria-label`, `aria-labelledby`, `aria-describedby`, and `aria-invalid` route to the semantic group/inputs. |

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

## Demo & verification evidence

- **Runnable showcase:** `/components/otp-fields` (`src/Bluent.UI.Demo.Pages/Pages/Components/OtpFields.razor`) and updated section in `/components/fields` (`Fields.razor`). The showcase includes a live consumer `Class` + `Style` forwarding specimen; inherited slot parameters `StartAddon`/`EndAddon` are explicitly classified as unsupported visual output.
- **Browser probes:** `/compatibility/otpfield-probe` (WebAssembly) and `/compatibility/otpfield-server` (InteractiveServer), automated via `scripts/quality/run_v3_otpfield.ps1` and `scripts/quality/probe_v3_otpfield.mjs`.
- **Unit & render semantics tests:** `tests/RegexSampleGeneratorTest/OtpFieldRenderSemanticsTests.cs` — **317/317** solution tests passed (`RegexSampleGeneratorTest`, Release).
- **Real browser matrix (2026-11-29):**
  - Chrome / WebAssembly: **21/21** (`failures=0`, `errors=0`, `networkFailures=0`)
  - Chrome / InteractiveServer (published Release): **21/21** (`failures=0`, `errors=0`, `networkFailures=0`)
  - Edge / WebAssembly: **21/21** (`failures=0`, `errors=0`, `networkFailures=0`)
  - Edge / InteractiveServer (published Release): **21/21** (`failures=0`, `errors=0`, `networkFailures=0`)
  - All four modes pass **21/21 each (84/84 total)** with zero failures, console/runtime errors, or network failures. The expanded checks separately assert reduced-motion zero transition, active forced-colors media query, and the cell border resolving to the system `CanvasText` color (different from its normal theme color). These Forced Colors checks are browser-emulated; native Windows verification is recorded separately below.
- **Native Windows High Contrast visual session (Windows 11, 2026-11-29):** Enabled the OS High Contrast setting through the Windows system-parameters API and confirmed `SystemInformation.HighContrast = true`. The live OtpField browser probe rendered with the system high-contrast palette; digit-cell boundaries remained visible and the focused first cell retained a clear system-colored focus cue. The original system state was restored afterward (`HighContrast = false`, `Flags = 126`, original High Contrast Black scheme retained).
- **Native Windows UI Automation smoke check:** With Narrator launched, inspected the complete 119-node UI Automation tree for the live probe. The OTP group and each digit textbox exposed accessible names (for example, `Basic verification code` and `Digit 1 of 4` through `Digit 4 of 4`); disabled OTP cell inputs were reported as disabled. This verifies the exposed UIA structure and state, **not spoken Narrator output**.
- Retained JSON reports and desktop showcase PNGs under `docs/v3/quality/evidence/BLUENT-OTPFIELD-*-2026-11-29/`.
- **Still unverified:** Actual spoken screen-reader output (Narrator speech was not captured or listened to; NVDA and VoiceOver were not tested) and native OS clipboard/autofill integration. Browser paste coverage uses a synthetic `ClipboardEvent`; it does not claim native clipboard acceptance.
- **Final exact-head hosted CI:** 13/13 workflows succeeded with zero failures, including Real Compatibility Browsers 30/30, Real Browser Lab 4/4, Component Lab 4/4, Interaction Source 5/5, Button Runtime 1/1 and Baseline Quality Gate 2/2. Final reviewed source head: `bb0785f88599f9c9aab8fbcdbfe96b962bb82568`.
