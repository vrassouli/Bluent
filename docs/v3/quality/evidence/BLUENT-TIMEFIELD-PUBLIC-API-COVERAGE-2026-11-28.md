# TimeField public API and acceptance coverage — #439

**Snapshot:** 2026-11-28 · branch `v3/issue-439-timefield` · target `bluent-v3` · issue #439 remains **In progress**.

This matrix is the #439 component-level record. It is separate from the #421 Component Lab census: that ledger's TimeField specimen remains `representative_only`, because it covers only a small sample of the API.

## Public type and inherited contract

| Surface | Source-backed contract | Coverage / disposition |
| --- | --- | --- |
| Public component | `Bluent.UI.Components.TimeField<TValue>` in package `Bluent.UI`; inherits `BluentFieldComponentBase<TValue>` and `InputBase<TValue>`. | Release build and compiled HtmlRenderer tests. |
| Supported `TValue` | `TimeOnly`, `TimeOnly?`, `DateTime`, `DateTime?`, `TimeSpan`, `TimeSpan?`. Constructor unwraps Nullable and rejects other types with `InvalidOperationException`. | Every value family is covered by typed-pipeline or rendered-value tests. |
| `Value`, `ValueChanged`, `ValueExpression` | Inherited from InputBase; `@bind-Value` is the primary consumer binding. | Live WASM and InteractiveServer probes change model values using actual browser input/change events. |
| `EditContext`, `FieldIdentifier`, `DisplayName` | Inherited form/validation and field identity. DisplayName is derived from ValueExpression when available. | EditForm required validation is exercised in all four real-browser cells; nullable/empty and non-nullable/empty parsing is unit-tested. DisplayName fallback is inherited behavior. |
| `AdditionalAttributes` | Inherited unmatched native HTML attributes, forwarded to the masked input except `class`, handled at the shared field shell. | Renderer asserts id, aria-label, aria-describedby, title, data attributes, required and disabled forwarding. |
| `Class`, `Style` | Inherited shared field-shell customization. | HtmlRenderer checks class/style remain on the outer Field shell; showcase constrains field width with Style, without adding a TimeField API parameter. |
| `StartAddon`, `EndAddon` | Inherited RenderFragment slots rendered around the native input by MaskedField. | HtmlRenderer verifies both slots render as siblings in the correct order. Showcase and browser fixture include custom addon content. |
| `Size` | Inherited `FieldSize`; default Medium; shared Small, Medium and Large sizes. | Renderer checks Large; browser probes verify Small, default Medium and Large shell classes. |
| `BindValueEvent` | Inherited string selector, default `onchange`. TimeField forwards it using the `BluentDateFieldBindValueEvent` cascade consumed by MaskedField. | HtmlRenderer accepts onchange/oninput and rejects onclick. All four browser modes prove default change commit and explicit immediate oninput updates. |
| `Field`, `Id`, `Element` | Inherited public field/reference members, not TimeField-specific Parameters. `Id` is generated lazily or derived from the supplied id/binding expression; `Element` is a native ElementReference. | Explicitly classified as inherited/non-interactive public API; input id and name are exercised by renderer/browser checks. |
| Direct public parameter inventory | Exactly `Culture`, `ParsingErrorMessage`, `Seconds` on TimeField itself. No additional event, callback, ChildContent, Min/Max, picker, AM/PM or sub-second parameter is declared. | Reflection-based renderer test asserts this direct parameter list. Inherited parameters are documented separately. |

## TimeField-declared parameters

| Parameter | Type / default | Runnable or test evidence |
| --- | --- | --- |
| `Culture` | `CultureInfo`, default `CultureInfo.CurrentUICulture`. | Controls clock-time parsing/formatting and localized parse-error formatting. Custom `TimeSeparator` is rendered and parsed in unit, renderer and four-mode browser coverage. TimeSpan remains an invariant elapsed-time structure. |
| `ParsingErrorMessage` | `string`, default empty (localized resource fallback). | Empty non-nullable values and invalid inputs return validation feedback; custom format configured in pipeline test; EditForm validation exercised in browser fixture. |
| `Seconds` | `bool`, default false. | Controls optional seconds in input mask, exact parser shape and canonical output. Renderer and browser tests cover both minute and second precision. |

The component has a public parameterless constructor and no TimeField-specific public method or event. `FormatValueAsString` and `TryParseValueFromString` are protected InputBase overrides; `GetMask` and `SetParsingError` are implementation helpers. `ValueChanged` is the inherited binding callback, not a separately declared TimeField event.

## Value, format and parser contract

### TimeOnly — clock time without date or time zone

- 24-hour output: `HH:mm`, or `HH:mm:ss` when `Seconds=true`.
- Hour/minute/second input segments accept one or two digits; output is zero-padded.
- `Culture.DateTimeFormat.TimeSeparator` is used in mask, formatting and exact parsing.
- Hours outside 0–23, minutes/seconds outside 0–59, AM/PM suffixes, and precision that does not match Seconds are rejected.
- Seconds are zero when Seconds is false; sub-second ticks are not represented.

### DateTime — clock time on the existing calendar date

- The visible input is the time portion only; it is not a date/time-zone editor.
- A successful edit preserves Year, Month, Day and DateTime.Kind, replaces hour/minute and optional second, and clears seconds/fractional ticks when Seconds is false.
- No UTC/local conversion is performed.
- A nullable DateTime that starts null uses today's local calendar date on first valid entry and assigns DateTimeKind.Unspecified. Consumers requiring a fixed date or Kind should initialize the model.

### TimeSpan — elapsed duration

- Invariant structure: `[-][d.]hh:mm` or `[-][d.]hh:mm:ss`.
- A day prefix is optional below 24 hours and emitted for magnitudes of at least one day. Clock hours are 00–23; minutes/seconds are 00–59.
- Example: 25 hours and 5 minutes are represented by `1.01:05`, not `25:05`.
- Negative durations retain their sign. Arithmetic overflow and malformed/out-of-range components are rejected.
- Formatting handles TimeSpan.MinValue without overflowing its absolute-magnitude calculation. Precision is seconds; fractional ticks are not represented.

### Empty and invalid input

| Binding shape | Empty input | Invalid non-empty input |
| --- | --- | --- |
| Non-nullable TimeOnly / DateTime / TimeSpan | Rejected with EditContext validation feedback. | Rejected; last valid model value is not replaced. |
| Nullable TimeOnly? / DateTime? / TimeSpan? | Accepted as null. | Rejected; last valid model value remains. |

A regular-expression mask validates input shape only. The typed parser performs semantic range checks. An incomplete or invalid string may remain in the native input's editing buffer while the typed model keeps its last valid value and the EditContext records a parsing error.

## Behavioral before/after (2.x → v3)

| Behavior | Earlier source/audit observation | v3 task branch | Migration implication |
| --- | --- | --- | --- |
| Clock text formatting | Earlier TimeField used unpadded `H:m` / `H:m:s` patterns; output could appear as `9:5` and did not explicitly follow the supplied Culture's time separator. | Canonical zero-padded 24-hour `HH:mm` / `HH:mm:ss`; supplied Culture's TimeSeparator is used. | Consumers comparing raw display strings or supplying culture-specific time text must review. No AM/PM behavior is introduced. |
| DateTime update | Earlier audit found the previous typed update reconstructed DateTime without preserving the original Kind. | Preserves calendar date and Kind. | Review consumers relying on old Kind normalization at serialization/time-zone boundaries; no automatic conversion is added. |
| TimeSpan range/sign | Prior contract did not make negative and >24-hour duration formatting/parsing fully explicit. | Explicit signed optional-day elapsed-time shape; 25h05 is `1.01:05`, negative sign retained, range and overflow guarded. | Values previously entered as clock-like `25:05` now require `1.01:05`; negative durations are represented consistently. |
| BindValueEvent | The public selector existed but audit showed it was not forwarded through TimeField to MaskedField. | Selector is cascaded to the nested MaskedField. | Consumers explicitly using oninput receive the expected immediate model update. Default remains onchange. |
| Public API surface | Existing generic value family and shared field parameters. | Same supported generic value family; exactly three direct parameters Culture, ParsingErrorMessage and Seconds. | No direct API rename intended. Invalid generic types are explicitly rejected. |

The v2 reference remains authoritative for released packages. These differences apply only when adopting the unreleased v3 task branch after its acceptance and merge.

## Visual, composition and interactive matrix

| Capability / state | Scenario | Evidence |
| --- | --- | --- |
| TimeOnly | Nullable/non-nullable clock-time values, 24-hour display | Parser/pipeline/renderer tests and all four browser cells |
| Seconds | Minute and second precision; zero-padded seconds | Parser/renderer tests; seconds round-trip in all four browser cells |
| DateTime | Date preservation, Unspecified/UTC/Local Kind, seconds disabled | Typed-pipeline tests; browser retains existing date and UTC Kind |
| TimeSpan | Positive, negative, day-prefixed >24-hour durations, min/max bounds | Parser tests include TimeSpan.MinValue; browser verifies >24h and negative values |
| Culture | Custom TimeSeparator and Culture-aware clock parsing/formatting | Parser, renderer and all four browser cells |
| Binding timing | onchange vs oninput | HtmlRenderer and real-browser input/change event sequences |
| Field composition | StartAddon, EndAddon, shared size, Class, Style | HtmlRenderer and public showcase |
| Disabled / attributes | Native disabled, required, title, ARIA, data attributes | HtmlRenderer and browser checks |
| Validation | Nullable empty, non-nullable empty, invalid semantic input, EditForm required state | Pipeline/renderer tests and all four browser cells |
| RTL | RTL host around an LTR time segment | Renderer and all four browser cells |
| Responsive | 320px viewport, no horizontal overflow | All four browser cells |
| Themes / forced colors | Uses shared Field and host theme styles | Current light-theme public showcase screenshot; dark/forced-colors review pending. No TimeField-specific theme implementation exists. |
| Keyboard / caret | Native text input retains browser editing model | Native input type and absence of custom popup/spinbutton are verified; exhaustive IME, paste, selection/caret, mobile and assistive-technology interaction is not claimed. |

## Showcase and fixture map

- Public interactive showcase: `src/Bluent.UI.Demo.Pages/Pages/Components/TimeFields.razor`, route `/components/time-fields`. It includes clock time, optional seconds, DateTime, TimeSpan, onchange/oninput, Culture, Small/Medium/Large, addons, disabled, EditForm validation and Persian RTL.
- Isolated WebAssembly browser fixture: `TimeFieldBrowserProbe.razor`, route `/compatibility/timefield-probe`.
- Production-published InteractiveServer fixture wrapper: `TimeFieldInteractiveServerProbe.razor`, route `/compatibility/timefield-server`.
- Repeatable local runner: `scripts/quality/run_v3_timefield.ps1`.
- CDP probe: `scripts/quality/probe_v3_timefield.mjs`.

## Rendered tree, services and JavaScript

```text
TimeField<TValue>
└─ CascadingValue<string> (BluentDateFieldBindValueEvent)
   └─ MaskedField<string?>
      └─ shared .bui-field shell
         ├─ StartAddon (optional)
         ├─ native input[type=text] (LTR, autocomplete=off)
         └─ EndAddon (optional)
```

| Dependency | Used by | Ownership / lifecycle |
| --- | --- | --- |
| `IStringLocalizer<TimeFieldComponent.Resources.TimeField>` | TimeField parse-error fallback | Injected localization resource; no TimeField-specific service registration is introduced. |
| `IJSRuntime` / MaskedField internals | Shared field/mask handling only | TimeField imports no JS module, creates no JS object and owns no JS disposal contract. |
| `BluentFieldComponentBase<TValue>` | Shared Size, addon, event, class/style and field classes | Existing shared base and token/style contract; no new component style system. |
| `InputBase<TValue>` | Typed value, EditContext and validation lifecycle | Framework inherited behavior. |

TimeField has no custom picker, dialog, popover, clock face, spinbutton, focus trap or TimeField-owned JavaScript asset.

## Non-interactive and implementation-only classification

- `DisplayName`, `ValueExpression`, `EditContext`, `AdditionalAttributes`, `Field`, `Id` and `Element` are inherited framework/shared-base contracts rather than independent TimeField-specific visual controls.
- `TimeFieldValueParser`, mask generation, culture formatting and the named binding cascade are implementation details, not public parameters.
- StartAddon/EndAddon render fragments are library-owned slots; semantics and accessible names of consumer-provided addon content remain consumer responsibility.
- The browser owns normal text caret, selection, editing and keyboard behavior. Browser observations do not constitute OS-native assistive-technology acceptance.

## Fluent reference crosswalk and design provenance

The editable design source is the owned **Bluent v3 Design System** Penpot file `b64f6665-c9ab-80b5-8008-c4ac99d9d000`, page 62 `e9bc1d7c-fd28-80dc-8009-038ef99e5d8a`:

| Board | Penpot node | Scope |
| --- | --- | --- |
| Anatomy, sizes and states | `e9bc1d7c-fd28-80dc-8009-038ef9c7fa2b` | Shared field shell, addons, sizes and states |
| Value semantics / input contract | `e9bc1d7c-fd28-80dc-8009-038efe116d5e` | Value types, seconds, Culture, parser and binding behavior |
| Accessibility, locale and responsive | `e9bc1d7c-fd28-80dc-8009-038f037b1110` | Native textbox, LTR time text in RTL host, themes and viewport behavior |

All three editable boards were exported and visually inspected, then received a delegated AI design/API review and were marked **AI REVIEWED** in the owned Penpot file. See [the design/parity review record](BLUENT-TIMEFIELD-DESIGN-REVIEW-AND-PARITY-2026-11-28.md) for node IDs, design-to-source mapping and explicit boundaries. Native High Contrast Black and Narrator Speech Recap are separately verified as scoped evidence; no independent third-party approval, pixel-diff certification, cross-screen-reader acceptance or blanket WCAG conformance is claimed.

The deliberate product direction is a shared Field + MaskedField native textbox. Do not equate it with a custom Fluent React/Web Components TimePicker, popup, AM/PM selector or spinbutton. Upstream Fluent stories are references, not a Bluent public contract. Shared Bluent field anatomy, states, typography and theme roles are reused; no global token aliases from pending #418 are consumed.

## Current-source verification checkpoint — 2026-11-28

- Focused TimeField parser, typed-pipeline and HtmlRenderer suites: **56/56**.
- Full Release .NET solution test suite: **275/275**, zero failures, zero skipped.
- Release builds: `Bluent.UI` **0 warnings / 0 errors**; `Bluent.UI.Demo.Pages` **0 warnings / 0 errors**. A concurrent full-solution build was once blocked by already-running InteractiveServer hosts locking the shared Demo.Pages DLL; the relevant projects built separately and all tests passed.
- Real Chrome/Edge × WebAssembly/production-published InteractiveServer browser matrix: **20/20 each cell, 80/80 total**. Each cell verified initial typed formats, native textbox/disabled/shared size/addon/RTL/culture behavior, onchange/oninput timing, seconds, DateTime date and Kind preservation, TimeSpan >24h and negative round-trip, custom separator parsing, invalid-value retention, EditForm required validation, 320px overflow, Chromium Accessibility Tree name/invalid/combined help-and-error description semantics, exclusive invalid wrapper styling, browser-emulated Forced Colors text/border contrast at 21:1, and absence of browser JS/network errors.
- Four JSON reports and four full public-showcase screenshots are retained under docs/v3/quality/evidence/BLUENT-TIMEFIELD-*. The native High Contrast / Narrator directory also retains a fifth 20/20 browser report, screenshot, Windows environment/restore manifest, five spoken-field samples and the required-validation utterance. Screenshots are implementation evidence, not an approved visual baseline.
- Docs, Skills, Component Lab and Markdown regression gates pass; see task handoff for exact counts.
- Native Windows High Contrast Black was enabled through SystemParametersInfoW before the dedicated Edge session, with native forced-colors active at page load. The 20/20 run measured 16.29:1 text and field-edge contrast; Windows flags 126 and the original High Contrast Black scheme were restored exactly. Windows Narrator Speech Recap was captured for five field samples (clock, seconds, DateTime, TimeSpan and Persian RTL); after linking the validation element into aria-describedby, the required field was announced as "Choose a start time., Invalid". This is scoped Narrator evidence, not full physical-keyboard navigation, NVDA/VoiceOver, additional native contrast schemes or general accessibility certification. Penpot page-62 boards were visually reviewed and received the user's delegated AI design/API review; all three now read AI REVIEWED. The qualitative design-to-source crosswalk is recorded in BLUENT-TIMEFIELD-DESIGN-REVIEW-AND-PARITY-2026-11-28.md; no pixel-diff or independent third-party approval is claimed. Exact-head hosted CI passed 12/12 on source commit 94ef1ad0; the final documentation-only commit needs a fresh exact-head CI run. Issue #439 is in Review and remains unreleased.
