# Bluent v3 TimeField — implementation handoff

> Development-only component handoff for issue [#439](https://github.com/vrassouli/Bluent/issues/439). This is not a released consumer API. The 2.x component reference remains authoritative for released packages.

## Source of truth

- Canonical component contract: [TimeField v3 reference](../../../docs/v3/components/time-field.md).
- Design/API contract: [TimeField design contract](../../../docs/v3/design/TIMEFIELD-DESIGN-AND-API-CONTRACT.md).
- Public API and acceptance evidence: [TimeField API coverage](../../../docs/v3/quality/evidence/BLUENT-TIMEFIELD-PUBLIC-API-COVERAGE-2026-11-28.md).
- Delegated design and implementation parity review: [TimeField design/parity review](../../../docs/v3/quality/evidence/BLUENT-TIMEFIELD-DESIGN-REVIEW-AND-PARITY-2026-11-28.md).
- Component source: `src/Bluent.UI/Components/TimeFieldComponent/`.
- Shared masked text field: `src/Bluent.UI/Components/MaskedFieldComponent/`.
- Parser tests: `tests/RegexSampleGeneratorTest/TimeFieldValueParserTests.cs` and `TimeFieldValuePipelineTests.cs`.
- Render semantics tests: `tests/RegexSampleGeneratorTest/TimeFieldRenderSemanticsTests.cs`.
- Demo: `src/Bluent.UI.Demo.Pages/Pages/Components/TimeFields.razor`, route `/components/time-fields`.
- Isolated browser probe: `src/Bluent.UI.Demo.Pages/Pages/Components/TimeFieldBrowserProbe.razor`, route `/compatibility/timefield-probe`.
- Production InteractiveServer probe: `src/Bluent.UI.Demo.SSR/Components/Pages/TimeFieldInteractiveServerProbe.razor`, route `/compatibility/timefield-server`.

## API and value semantics

- Public type: `TimeField<TValue>`, namespace `Bluent.UI.Components`.
- Supported value types: `TimeOnly`, `TimeOnly?`, `DateTime`, `DateTime?`, `TimeSpan`, `TimeSpan?`. Unsupported generic types fail fast.
- Direct component-specific parameters: `Culture`, `ParsingErrorMessage`, `Seconds`.
- Reuse shared field parameters and InputBase contracts; do not introduce a second binding or validation API.
- Clock values render as zero-padded `HH:mm` or `HH:mm:ss`, using the configured culture's `DateTimeFormat.TimeSeparator`.
- Editing a `DateTime` changes the time portion only and preserves the calendar date and `DateTime.Kind`. A nullable value's first entry uses today's date with `Unspecified` kind.
- `TimeSpan` is elapsed duration, not a time of day. It uses invariant `[-][d.]hh:mm[:ss]`; values at/above 24 hours include a day prefix, and negative durations retain their sign. MinValue formatting must avoid overflow.
- Default `BindValueEvent` is `onchange`; `oninput` is explicitly supported.
- The interactive control remains a native masked textbox. No popup, spinbutton semantics, or TimeField-specific JavaScript is needed.

## Validation and accessibility invariants

- `TimeField` derives field errors from its own `EditContext` and `FieldIdentifier`.
- It cascades `BluentFieldInvalid` to the inner `MaskedField`; MaskedField applies authoritative `aria-invalid="true"` to the native input.
- When EditContext reports an error, a caller-supplied `aria-invalid` value (including false or case-variant attribute spelling) must not override it or produce duplicate aria-invalid attributes.
- The shared field wrapper must expose `invalid` and must not simultaneously carry the contradictory `valid` class.
- Keep caller aria-describedby and the existing label association intact. For EditForm consumers, include both the help-element ID and the ValidationMessage ID in aria-describedby; otherwise Narrator may announce Invalid without speaking the actual error. Browser acceptance inspects actual Chromium Accessibility Tree role/name/invalid/description, not only the DOM attribute string.
- Chromium Forced Colors emulation is useful automated evidence, but it is not native Windows Contrast Themes verification or spoken screen-reader testing. The scoped native follow-up for #439 is recorded under docs/v3/quality/evidence/BLUENT-TIMEFIELD-NATIVE-WINDOWS-HIGH-CONTRAST-2026-11-28: real Windows High Contrast Black was verified and restored exactly, and Narrator Speech Recap captured the named field/value and required error. Do not generalize this one OS/browser/scheme run into comprehensive AT or WCAG certification.

## Reproducible verification

Run from the repository root:

```powershell
dotnet test tests/RegexSampleGeneratorTest/RegexSampleGeneratorTest.csproj --configuration Release --no-restore --filter FullyQualifiedName~TimeField
dotnet test Bluent.sln --configuration Release --no-restore
dotnet build src/Bluent.UI/Bluent.UI.csproj --configuration Release --no-restore -warnaserror
dotnet build src/Bluent.UI.Demo.Pages/Bluent.UI.Demo.Pages.csproj --configuration Release --no-restore -warnaserror
node --check scripts/quality/probe_v3_timefield.mjs
pwsh -NoLogo -NoProfile -ExecutionPolicy Bypass -File scripts/quality/run_v3_timefield.ps1 -Mode WebAssembly -Browser Chrome
pwsh -NoLogo -NoProfile -ExecutionPolicy Bypass -File scripts/quality/run_v3_timefield.ps1 -Mode WebAssembly -Browser Edge
pwsh -NoLogo -NoProfile -ExecutionPolicy Bypass -File scripts/quality/run_v3_timefield.ps1 -Mode InteractiveServer -Browser Chrome
pwsh -NoLogo -NoProfile -ExecutionPolicy Bypass -File scripts/quality/run_v3_timefield.ps1 -Mode InteractiveServer -Browser Edge
pwsh -NoLogo -NoProfile -ExecutionPolicy Bypass -File scripts/quality/run_v3_timefield_native_windows.ps1 -Browser Edge  # Windows-only; restores original OS flags and scheme
```

The runner uses isolated profiles/ports. The shared Component Lab (#421) TimeField specimen uses canonical zero-padded HH:mm / HH:mm:ss values. Because inherited BindValueEvent defaults to onchange, its browser probe must commit CDP Input.insertText with a native Tab/blur before asserting the typed model; do not force oninput to make a probe pass. InteractiveServer QA publishes production output into a per-run temp directory and injects the freshly built Bluent.UI assembly. Do not stop pre-existing demo hosts or overwrite their output. Evidence is written under `docs/v3/quality/evidence/BLUENT-TIMEFIELD-*`.

## Current evidence and boundaries

- Focused TimeField .NET tests: 56/56.
- Full Release solution suite: 275/275, no failures or skips.
- Current-source Chrome/Edge × WebAssembly/InteractiveServer: 20/20 per cell (80/80 total), including the explicit hostile aria-invalid="false" override case, exactly one resulting true aria-invalid attribute, Accessibility Tree invalid/name/combined help-and-error description semantics, exclusive invalid styling and 21:1 browser-emulated Forced Colors contrast.
- `Bluent.UI` and `Bluent.UI.Demo.Pages` Release builds: zero warnings/errors.
- Native Windows High Contrast Black on Windows 11 Pro build 28000 / Edge 158 was verified with the actual Win32 API before page load: native forced-colors active, 20/20 browser assertions, 16.29:1 text/field-edge contrast, exact restoration of flags 126 and the original High Contrast Black scheme. Windows Narrator Speech Recap was captured for five field types/locales and the required-error utterance "Choose a start time., Invalid". See the native evidence directory; this remains scoped evidence, not full keyboard/AT or WCAG certification. Penpot page 62 boards received delegated AI design/API review and now read AI REVIEWED; the qualitative crosswalk is documented in BLUENT-TIMEFIELD-DESIGN-REVIEW-AND-PARITY-2026-11-28.md. No pixel-diff, independent third-party or cross-screen-reader certification is asserted. Exact-head CI passed 12/12 on source commit 94ef1ad0; rerun CI on the final docs-only commit.
- Issue #439 is in **Review** with [PR #570](https://github.com/vrassouli/Bluent/pull/570) ready for review against `bluent-v3`. Do not mark Done until the PR is accepted and merged into `bluent-v3`. The component remains unreleased; do not merge to stable Dev/main, release 2.x, or publish a NuGet package.
