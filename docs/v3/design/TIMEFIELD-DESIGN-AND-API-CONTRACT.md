# TimeField #439 — design and API contract

> **AI-reviewed · 2026-11-28 · accepted for PR review.** The source-owned editable design is Penpot page 62 in the **Bluent v3 Design System** file. All three boards carry the **AI REVIEWED** state following the user's explicit delegation; see [the design/parity review record](../quality/evidence/BLUENT-TIMEFIELD-DESIGN-REVIEW-AND-PARITY-2026-11-28.md).

## Design source

File: b64f6665-c9ab-80b5-8008-c4ac99d9d000

Page: e9bc1d7c-fd28-80dc-8009-038ef99e5d8a

| Board | Penpot node | Scope |
| --- | --- | --- |
| Anatomy, sizes and states | e9bc1d7c-fd28-80dc-8008-038ef9c7fa2b | Shared Field anatomy, addons, Small/Medium/Large, focus, invalid, disabled, dark and forced-colors proposal |
| Value semantics and input contract | e9bc1d7c-fd28-80dc-8008-038efe116d5e | TimeOnly, DateTime, TimeSpan, seconds, culture, parsing, binding events and boundary cases |
| Accessibility, locale and responsive | e9bc1d7c-fd28-80dc-8009-038f037b1110 | Native textbox semantics, keyboard editing, RTL host, 320px reflow, light/dark/forced-colors |

The frames were exported and visually inspected. This checks board readability/composition only. It does not constitute maintainer approval, implementation parity approval, native OS contrast verification or screen-reader acceptance.

## Product direction

TimeField is a **typed masked textbox**, composed from the existing Field and MaskedField foundations.

Do not add a time-picker popup, custom clock face, dropdown, spinbutton behavior, AM/PM selector, new icon-only trigger or a JavaScript editing layer. The browser owns normal textbox caret/selection and keyboard editing. The upstream Fluent 2 TimePicker roadmap was not treated as an implemented API/behavior contract for this task.

The visible time string is always LTR. The surrounding Field, label, help and validation content follow host direction. Existing shared Field sizes, addon positions and theme roles are reused; no global token aliases from pending #418 are consumed.

## Source-backed API census

| Surface | Contract |
| --- | --- |
| Generic value | TimeOnly, TimeOnly?, DateTime, DateTime?, TimeSpan, TimeSpan? |
| Direct parameters | Culture, ParsingErrorMessage, Seconds |
| Inherited Field parameters | StartAddon, EndAddon, Size, BindValueEvent, Class, Style |
| Inherited InputBase contract | Value, ValueChanged, ValueExpression, EditContext validation, display name and unmatched HTML attributes |
| Nested markup | No component-specific child content; shared StartAddon / EndAddon render fragments only |
| Services | IStringLocalizer<TimeFieldComponent.Resources.TimeField> |
| Browser/static dependencies | Native textbox and MaskedField; no TimeField-specific JavaScript module or static asset |
| Input semantics | input[type=text], dir=ltr, autocomplete=off, ASCII-digit normalization |
| Binding timing | Inherited BindValueEvent, default onchange, supported oninput / onchange forwarded to MaskedField |

The direct parameter list is guarded by reflection in TimeFieldRenderSemanticsTests.PublicParameterSurfaceRemainsLimitedToTimeFieldSpecificOptions.

## Typed value rules

- TimeOnly is a wall-clock value without date/time-zone semantics. Output is HH:mm or HH:mm:ss; the clock separator follows Culture.DateTimeFormat.TimeSeparator.
- DateTime retains its existing Year/Month/Day and Kind when editing the time. A nullable DateTime that starts null uses today's calendar date and Unspecified Kind on first valid input.
- TimeSpan is an elapsed duration and is structurally separate from clock time. Its display is [-][d.]hh:mm[:ss]; 25h 05m is 1.01:05. Negative values and TimeSpan.MinValue are supported by the formatter.
- Clock parsing is culture-aware and rejects invalid hour/minute/second ranges. Duration parsing is invariant and rejects hours above 23, minutes/seconds above 59 and arithmetic overflow.
- Seconds=false excludes seconds from visible input and parsing precision. Sub-second ticks are not exposed by the field.

## Fluent crosswalk and deliberate differences

| Concern | TimeField v3 decision | Deliberate boundary |
| --- | --- | --- |
| Field anatomy | Reuse Bluent shared Field shell and addons | No new TimeField wrapper, glyph, token family or picker button |
| Text entry | Native masked text input | No custom popup, AM/PM or clock-spinbutton interaction |
| Data semantics | Distinguish TimeOnly, DateTime and TimeSpan | No conflation of clock time with duration |
| Precision | Optional seconds | No sub-second precision parameter |
| Localization | Culture-aware clock separator/parse/error; invariant TimeSpan structure | A duration day delimiter is not localized as a clock separator |
| Direction | Host RTL around an LTR time segment | Does not mirror numeric time ordering |
| Accessibility | Native textbox; consumer supplies associated label/help/error | Not a spinbutton, dialog or listbox; no custom keyboard model |
| Size and theme | Existing shared Field size/theme contract | No component-specific density or draft #418 alias |

This contract is intentionally narrower than assuming DOM, popup, keyboard or pixel parity with Fluent React or Fluent Web Components. The owned Penpot boards define the intended shared-Field presentation; delegated AI review found qualitative anatomy/behavior alignment with the current implementation. See the [design/parity review record](../quality/evidence/BLUENT-TIMEFIELD-DESIGN-REVIEW-AND-PARITY-2026-11-28.md); it does not claim pixel-diff certification.

## Implementation parity checklist

- [x] Typed TimeOnly / DateTime / TimeSpan parser and formatter
- [x] Optional seconds and 24-hour clock display
- [x] Culture-aware clock separator and invariant duration format
- [x] DateTime calendar date and Kind preservation
- [x] Nullable/empty binding semantics and invalid parse message
- [x] Forward inherited BindValueEvent to MaskedField
- [x] Existing shared Field sizes and addon slots
- [x] Native input and unmatched attribute render contract
- [x] Public showcase and isolated fixtures compiled and were exercised in real browsers
- [x] Chrome/Edge × WebAssembly/production-published InteractiveServer matrix (20/20 each cell; 80/80), including Chromium AX-tree name/invalid/help semantics, exclusive invalid styling and 21:1 browser Forced Colors contrast
- [x] Qualitative design-to-implementation review against all three Page 62 boards (delegated AI review; no pixel-diff certification)
- [x] Scoped native Windows High Contrast Black and Narrator Speech Recap verified; broader keyboard / NVDA / VoiceOver / additional schemes remain out of scope
- [x] Delegated AI design/API review completed and recorded; this is not represented as a separate human/third-party approval

Source/tests and the 80/80 real-browser matrix are local implementation evidence. EditContext validation reaches the MaskedField native textbox as `aria-invalid=true`; the wrapper exposes one unambiguous invalid state, while Chromium's AX Tree exposes the accessible name, invalid token and linked help/error description. Native Windows High Contrast Black and the scoped Narrator Speech Recap are documented in the native evidence directory. Hosted exact-head CI passed **12/12** workflows on source commit `94ef1ad00d76653b2897ba580dc40a3657840a3f`; the final documentation-only commit requires its own CI check. This task does not claim a visual pixel-diff baseline, cross-screen-reader certification, full physical-keyboard coverage or blanket WCAG conformance. PR #570 is ready for review; Issue #439 remains unreleased and may move to Done only after merge into `bluent-v3`.