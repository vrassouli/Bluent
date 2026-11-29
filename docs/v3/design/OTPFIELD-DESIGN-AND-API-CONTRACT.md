# OtpField — Fluent 2 design and API contract (#441)

> **Task design record, not a stable public API.** Page 64 of the owned Bluent v3 Penpot file is an editable, AI-reviewed proposal. It is not represented as formal maintainer sign-off or approval of #418's global token vocabulary.

## Design source and review scope

- File: **Bluent v3 Design System**, Penpot file ID `b64f6665-c9ab-80b5-8008-c4ac99d9d000`.
- Page: **64 · OtpField · Fluent design decision & contract · #441** (`3df8c534-8deb-803d-8009-04b6e8619709`).
- Board nodes:
  - Anatomy, states & sizes: `3df8c534-8deb-803d-8009-04b6e898f5ca`
  - Interaction, keyboard, paste & lifecycle: `3df8c534-8deb-803d-8009-04b6f85861c4`
  - Themes, contrast, RTL, responsive & tokens: `3df8c534-8deb-803d-8009-04b6fbcc0b49`
- All three boards are editable native shapes labelled **AI REVIEWED · V3 PROPOSAL**.

## Fluent 2 crosswalk

`@fluentui/web-components@3.1.3` does not ship a dedicated one-to-one OTP/PIN multi-cell web component. `OtpField` is therefore classified as a **deliberate Bluent-specific extension** whose individual digit cells reuse Fluent 2 TextField visual and interaction primitives (neutral stroke, accessible bottom stroke, 2px brand focus bottom bar, disabled and error borders, forced-colors and reduced-motion rules).

| Fluent 2 principle | Bluent v3 decision | Deliberate boundary |
| --- | --- | --- |
| Multi-cell numeric code input | Deliberate Bluent extension composed of `EffectiveLength` native `<input>` cells + hidden bound `<input>` | No claim of a 1:1 Fluent Web Components OTP counterpart. |
| Visual cell primitives | Align each `.otp-cell` with Fluent 2 TextField borders, bottom focus bar, disabled and invalid states | Component-local approved shipped CSS variables only; no `--bui-v3-*` draft aliases. |
| Accessible group & per-digit naming | Localized `role="group"` label and `"Digit {0} of {1}"` via `IStringLocalizer<OtpFieldResources>` (`en` + `fa-IR`) | Caller-supplied `aria-label` or `aria-labelledby` always takes precedence on the group. |
| Digit order in RTL | Keep `.bui-otp-field` `direction: ltr` so numeric codes read left-to-right inside RTL Persian forms | Labels, help text, and surrounding layout follow host direction. |
| Inherited field slots | Preserve `BluentFieldComponentBase<string?>` inheritance (`Size`, `BindValueEvent`, `Class`, `Style`, `EditContext`) | `StartAddon` and `EndAddon` are inherited but intentionally not rendered visually by `OtpField`. |

## Public API & value contract

- Direct parameters preserved unchanged: `Length` (`int`, default `4`), `Password` (`bool`, default `false`), `AutoSubmit` (`bool`, default `false`).
- No speculative parameters (`MaxLength`, `Appearance`, etc.) are added.
- Single effective-length contract: `EffectiveLength = Math.Max(1, Length)` governs rendered cells, `data-otp-length`, ARIA digit labels, C# `Digits` projection, JS state, and `AutoSubmit` completion.
- Bound `Value` is always `string?` (never numeric), preserving leading zeros (e.g. `"0042"`).
- ASCII (`0–9`), Persian (`۰–۹`), and Arabic-Indic (`٠–٩`) digits are normalized consistently to ASCII `0–9` in both C# (`StringExtensions.ToAsciiDigits().ToDigits()`) and TypeScript (`OtpField.normalizeDigits()`).

## Lifecycle, interaction & token boundaries

- **Single JS owner:** Blazor-rendered instances emit `data-otp-managed="blazor"`; `autoInit.ts` skips them so `OptFieldInterop` is the sole owner.
- **No synthetic init events:** `OtpField.init()` and `sync()` never dispatch synthetic `input`/`change` events, keeping `EditContext.IsModified()` clean and preventing pre-populated complete codes from auto-submitting on initial render.
- **Deterministic disposal & sync:** `OptFieldInterop.DisposeAsync()` explicitly invokes JS `dispose()` (removing all cell listeners and clearing `__otpInited`/`__otpOwner`); `SyncAsync()` updates listeners and state when `Length`, `AutoSubmit`, `BindValueEvent`, or `disabled` changes at runtime.
- **Keyboard & paste:** Single bound update per user action across typing, `Backspace`, `Delete`, and `paste`; supports `ArrowLeft`, `ArrowRight`, `Home`, and `End`.
- **#418 token boundary:** Uses only existing shipped CSS variables (`--colorNeutral*`, `--colorCompoundBrandStroke`, `--colorPaletteRedBorder2`, `--borderRadiusMedium`, `--fontFamilyBase`, `--duration*`, `--curve*`) plus component-local `--bui-otp-*` sizing variables. Zero `--bui-v3-*` draft aliases are consumed or introduced.

## Updated browser evidence (2026-11-29)

The current-source Chrome/Edge × WebAssembly/production-published InteractiveServer matrix passes **21/21 assertions per cell (84/84 total)**. The expanded forced-colors probe separately checks `(forced-colors: active)`, the cell border's computed color against a `CanvasText` system-color probe, and that this differs from the normal theme border; reduced motion is independently checked for a zero-second transition. These are browser-emulated Forced Colors results; native Windows High Contrast visual verification is recorded in the native QA section below. Spoken screen-reader output remains unverified. Per-mode JSON reports and screenshots are retained under `docs/v3/quality/evidence/BLUENT-OTPFIELD-*-2026-11-29/`.

## Native Windows Contrast and accessibility smoke checks (2026-11-29)

- **OS-level High Contrast:** On Windows 11, enabled High Contrast through `SystemParametersInfoW` and observed `SystemInformation.HighContrast = true`. The live OtpField probe rendered with the native system palette; cell boundaries remained distinguishable and the focused first digit cell had a visible system focus cue. The previous OS setting was restored and re-read as `HighContrast = false`, `Flags = 126`, with the original High Contrast Black scheme unchanged.
- **Native UI Automation:** With Narrator launched, inspected the full 119-node Windows UIA tree for the live probe. The OTP group and per-digit textboxes exposed names such as `Basic verification code` and `Digit 1 of 4`; disabled cells were exposed with `enabled = false`. This is a structure/name/state smoke check only.
- **Not certified:** Spoken Narrator output was not captured or listened to; NVDA and VoiceOver were not tested. Native OS clipboard/autofill was not exercised; the existing user clipboard was not overwritten for a test. Browser paste evidence remains a synthetic `ClipboardEvent` path.

## Independent Penpot visual review (2026-11-29)

All three editable boards on Page 64 were exported and visually inspected. Two title/subtitle collisions were found on the Interaction and Themes boards. All three board titles were normalized to 34 px, and the Themes title frame was widened to 1080 px. The three boards were exported again; all titles now render on one line, subtitle baselines align, and a geometry audit found no text outside the board bounds. The boards remain labelled **AI REVIEWED · V3 PROPOSAL**; this records the review state and does not itself constitute formal human approval or approval of #418 global tokens.
## Open decisions and non-claims

- #418 retains ownership of the global v3 token schema.
- Independent visual QA of PR implementation and all three Penpot Page 64 boards is complete; the editable boards remain AI-reviewed proposals, so formal design approval is still open.
- Native Windows High Contrast visual mode and the Windows UIA names/states were smoke-tested as described above; spoken screen-reader output (Narrator/NVDA/VoiceOver) and native clipboard/autofill remain unverified.
