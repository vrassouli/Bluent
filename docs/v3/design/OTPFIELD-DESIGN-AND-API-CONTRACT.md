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

The current-source Chrome/Edge × WebAssembly/production-published InteractiveServer matrix passes **21/21 assertions per cell (84/84 total)**. The expanded forced-colors probe separately checks `(forced-colors: active)`, the cell border's computed color against a `CanvasText` system-color probe, and that this differs from the normal theme border; reduced motion is independently checked for a zero-second transition. These are browser-emulated results only. Native Windows Contrast Themes and spoken screen-reader sessions remain separate, unverified acceptance gates. Per-mode JSON reports and screenshots are retained under `docs/v3/quality/evidence/BLUENT-OTPFIELD-*-2026-11-29/`.

## Open decisions and non-claims

- #418 retains ownership of the global v3 token schema.
- Independent maintainer review and acceptance of PR and Penpot Page 64 remain pending.
- Native OS Windows High Contrast themes and spoken screen-reader (Narrator/NVDA/VoiceOver) certification are separate gates not claimed by headless Chromium probes.
