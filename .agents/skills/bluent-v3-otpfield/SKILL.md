# Bluent v3 OtpField — #441 task-branch handoff

> **Completed · PR #572 merged into `bluent-v3` · unreleased.** Issue [#441](https://github.com/vrassouli/Bluent/issues/441) is closed; GitHub Project #5 Status is **Done**. Merge commit: `573d424fdda909f652525128f38ab88555430ae7`. Released 2.x consumers continue to follow the existing 2.x package contract.

## Retrieval order

1. [Canonical v3 OtpField record](../../../docs/v3/components/otp-field.md) — API, digit normalization, keyboard/paste, AutoSubmit, localization, lifecycle, and evidence limits.
2. [Design/API contract](../../../docs/v3/design/OTPFIELD-DESIGN-AND-API-CONTRACT.md) — Fluent 2 crosswalk, Penpot provenance, and #418 component-local token boundary.
3. [Issue #441](https://github.com/vrassouli/Bluent/issues/441), closed as completed; actual GitHub Project #5 Status: **Done**.
4. Owned Penpot file **Bluent v3 Design System** (`b64f6665-c9ab-80b5-8008-c4ac99d9d000`), Page **64 · OtpField · Fluent design decision & contract · #441** (`3df8c534-8deb-803d-8009-04b6e8619709`); boards `3df8c534-8deb-803d-8009-04b6e898f5ca`, `3df8c534-8deb-803d-8009-04b6f85861c4`, `3df8c534-8deb-803d-8009-04b6fbcc0b49` (**AI REVIEWED · V3 PROPOSAL**).
5. Source: `src/Bluent.UI/Components/OtpFieldComponent/`, `src/Bluent.UI/Interops/OptFieldInterop.cs`, `src/Bluent.UI.Scripts/src/OtpField/OtpField.ts`, `src/Bluent.UI.Scripts/src/autoInit.ts`, `src/Bluent.UI/Styles/Components/_otp-field.scss`.
6. Showcase/probes: `/components/otp-fields`, `/components/fields`, `/compatibility/otpfield-probe`, `/compatibility/otpfield-server`.
7. Browser scripts & evidence: `scripts/quality/run_v3_otpfield.ps1`, `scripts/quality/probe_v3_otpfield.mjs`, `docs/v3/quality/evidence/BLUENT-OTPFIELD-*-2026-11-29/`.

## API and behavior rules

- Package / namespace: `Bluent.UI` / `Bluent.UI.Components`.
- Deliberate Bluent-specific extension (no 1:1 counterpart in `@fluentui/web-components@3.1.3`); cells align with Fluent 2 TextField primitives.
- Direct parameters preserved unchanged: `Length` (`int = 4`), `Password` (`bool = false`), `AutoSubmit` (`bool = false`). Do not add `MaxLength` or `Appearance`.
- `EffectiveLength = Math.Max(1, Length)` is the single length contract across cells, `data-otp-length`, ARIA labels, C# `Digits`, JS state, and `AutoSubmit`.
- Inherited `StartAddon` and `EndAddon` are not rendered visually by `OtpField`.
- Bound `Value` is always `string?` (preserves leading zeros); ASCII `0–9`, Persian `۰–۹`, and Arabic-Indic `٠–٩` normalize to ASCII `0–9`.
- `data-otp-managed="blazor"` prevents `autoInit.ts` from hijacking Blazor instances. `OptFieldInterop` explicitly calls JS `sync()` on parameter updates and `dispose()` on teardown.
- `init()` and `sync()` must never dispatch synthetic input/change events; pre-populated complete values never auto-submit on initialization.
- Localized ARIA via `IStringLocalizer<OtpFieldResources>` (`en` + `fa-IR`); caller `aria-label`/`aria-labelledby` takes precedence.
- Component-local approved shipped CSS variables only; zero `--bui-v3-*` draft aliases.

## Verification

```powershell
dotnet test tests/RegexSampleGeneratorTest/RegexSampleGeneratorTest.csproj --configuration Release --no-restore
dotnet build src/Bluent.UI/Bluent.UI.csproj --configuration Release --no-restore -warnaserror
dotnet build src/Bluent.UI.Demo.Pages/Bluent.UI.Demo.Pages.csproj --configuration Release --no-restore -warnaserror
dotnet build src/Bluent.UI.Demo.SSR/Bluent.UI.Demo.SSR.csproj --configuration Release --no-restore -warnaserror
pwsh -NoProfile -ExecutionPolicy Bypass -File scripts/quality/run_v3_otpfield.ps1 -Mode WebAssembly -Browser Chrome
pwsh -NoProfile -ExecutionPolicy Bypass -File scripts/quality/run_v3_otpfield.ps1 -Mode InteractiveServer -Browser Chrome
pwsh -NoProfile -ExecutionPolicy Bypass -File scripts/quality/run_v3_otpfield.ps1 -Mode WebAssembly -Browser Edge
pwsh -NoProfile -ExecutionPolicy Bypass -File scripts/quality/run_v3_otpfield.ps1 -Mode InteractiveServer -Browser Edge
python scripts/quality/check_v3_docs_contract.py
python scripts/quality/check_markdown_links.py
```

The OtpField-specific four-cell Chrome/Edge × WebAssembly/InteractiveServer matrix passed **21/21 per cell (84/84 total)** on the review-fix source. The merged final head `bb0785f88599f9c9aab8fbcdbfe96b962bb82568` has **13/13 exact-head GitHub workflows green**, including Compatibility Browsers 30/30, Real Browser Lab 4/4, Component Lab 4/4, Interaction Source 5/5, Button Runtime 1/1 and Baseline 2/2. The Forced Colors browser-emulation gate verifies the media query and system `CanvasText` border mapping separately from reduced-motion behavior.
- Native Windows 11 High Contrast visual mode was activated and observed through the Windows API; live OtpField cell boundaries and the focused-cell system cue remained visible. Original OS settings were restored (`HighContrast=false`, `Flags=126`).
- With Narrator launched, the complete 119-node Windows UIA tree exposed the OTP group/per-digit names and disabled states correctly. Actual spoken Narrator output was not captured/listened to; NVDA/VoiceOver and native OS clipboard/autofill remain unverified.
- Penpot Page 64: all three boards were exported and visually inspected; 174 text nodes, zero out-of-board text bounds, 34px one-line titles and aligned subtitle baselines. Boards remain labelled **AI REVIEWED · V3 PROPOSAL**; delegated acceptance is not represented as independent human/third-party sign-off.

## Migration and branch isolation

- See [migration impact M28](../../../docs/v3/design/MIGRATION-IMPACT-LEDGER.md).
- PR #572 is merged into `bluent-v3`; Issue #441 is closed and Project #5 is **Done**. Never merge this work to `Dev`/`main`, publish NuGet, or deploy from this task. Spoken Narrator/NVDA/VoiceOver and native OS clipboard/autofill remain unverified.
