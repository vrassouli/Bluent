# TimeField

> **Issue #439 · AI-reviewed · PR #570 ready for review · unreleased.** This is the v3 task-branch contract, not the reference for an installed Bluent 2.x package. Keep using the existing [2.x TimeField documentation](../../components/time-field.md) for released packages.

## Purpose and design decision

TimeField<TValue> is a typed, masked **native text field** for entering a clock time, a time on an existing calendar date, or an elapsed duration. It does not open a calendar/time-picker popup and does not add an AM/PM control. The browser remains responsible for ordinary textbox caret, selection, editing and keyboard behavior.

The design direction is recorded in the owned **Bluent v3 Design System** Penpot file:

- Page 62, “TimeField · Fluent design decision · #439”: e9bc1d7c-fd28-80dc-8009-038ef99e5d8a
- Anatomy / sizes / states: e9bc1d7c-fd28-80dc-8009-038ef9c7fa2b
- Value semantics / input contract: e9bc1d7c-fd28-80dc-8009-038efe116d5e
- Accessibility / locale / responsive / themes: e9bc1d7c-fd28-80dc-8009-038f037b1110

All three editable boards in the owned Penpot **Bluent v3 Design System** file were reviewed under the user's explicit delegation and are now marked **AI REVIEWED**. The saved design version is `TimeField #439 · AI design review · 2026-11-28`. The qualitative design-to-implementation crosswalk and review limits are recorded in [the delegated design/parity review](../quality/evidence/BLUENT-TIMEFIELD-DESIGN-REVIEW-AND-PARITY-2026-11-28.md). This is delegated AI review, not a separate third-party/human review or a pixel-diff certification.

The component intentionally stays close to the existing Bluent masked Field primitive and shared Fluent-aligned Field shell. No custom popup, clock glyph, global CSS token, JavaScript dependency or new size enum is introduced. Fluent 2's TimePicker is not treated as an implemented upstream contract; the task uses the standard Field/text-entry pattern rather than inventing picker behavior.

## Package and namespace

Package: **Bluent.UI**

Namespace: **Bluent.UI.Components**

    @using Bluent.UI.Components

The v3 API is unreleased. Do not install or reference a v3 NuGet package from this task branch.

## Generic value types

The underlying TValue must be one of the following. Nullable forms are supported.

| Binding type | Meaning | Empty input |
| --- | --- | --- |
| TimeOnly | Clock time without date or time zone | Invalid |
| TimeOnly? | Optional clock time | null |
| DateTime | Clock time on an existing calendar date | Invalid |
| DateTime? | Optional date/time | null; first entered time uses today's date with DateTimeKind.Unspecified |
| TimeSpan | Elapsed duration | Invalid |
| TimeSpan? | Optional elapsed duration | null |

Other generic types throw InvalidOperationException.

Choose the type based on domain meaning, not presentation:

- Use TimeOnly for opening hours, appointment time or another wall-clock value.
- Use DateTime when the bound date is meaningful and must be retained while editing its clock portion.
- Use TimeSpan for elapsed duration, including values longer than 24 hours and negative offsets.

A DateTime edit replaces hour, minute and (when enabled) second while preserving year, month, day and DateTime.Kind. It does not perform time-zone conversion. When a nullable DateTime? starts as null, the first valid clock entry uses the current local calendar date but an unspecified Kind; initialize the model explicitly when another date/Kind is required.

## Parameters and inherited contract

### Direct parameters

| Parameter | Type | Default | Description |
| --- | --- | --- | --- |
| Seconds | bool | false | Adds seconds to the mask, parse and display contract. |
| Culture | CultureInfo | CultureInfo.CurrentUICulture | Controls clock-time parsing, formatting separator and localized parse-error formatting. |
| ParsingErrorMessage | string | Empty | Custom parse-error format. Empty uses the localized resource; {0} is replaced by the field display name. |

### Inherited parameters

From BluentFieldComponentBase<TValue>: StartAddon, EndAddon, Size, BindValueEvent, Class, Style.

From InputBase<TValue> through BluentInputComponentBase<TValue>: Value, ValueChanged, ValueExpression, EditContext integration, parsing validation, display name and unmatched HTML attributes.

There is no TimeField-specific ChildContent, Min, Max, picker visibility, 12-hour mode or AM/PM parameter.

The direct public parameter inventory is deliberately small: Culture, ParsingErrorMessage and Seconds. The test assembly asserts this surface so inherited properties do not become accidental direct API.

## Display, mask and parsing contract

### Clock time: TimeOnly and DateTime

Clock time uses a 24-hour, zero-padded representation:

- Seconds=false: HH:mm
- Seconds=true: HH:mm:ss

The separator comes from Culture.DateTimeFormat.TimeSeparator. Input is parsed using that Culture and exact 24-hour shapes. Values outside valid clock ranges (for example 24:00, minute 60 or second 60) are rejected. 12-hour AM/PM text is not part of this contract. The visible digit mask accepts one- or two-digit numeric segments; formatted output is zero-padded.

### Elapsed duration: TimeSpan

TimeSpan uses an invariant structural format, independent of the clock-time Culture:

- Seconds=false: [-][d.]hh:mm
- Seconds=true: [-][d.]hh:mm:ss

The day prefix is optional for values under one day and required by the formatter for a magnitude of at least one day. The hour segment is 00–23 when a day prefix is used. For example, 25 hours and 5 minutes are represented as 1.01:05, not 25:05; a duration string with an out-of-range clock-hour segment is rejected. Negative durations retain their sign. The formatter handles TimeSpan.MinValue without overflowing its absolute-value calculation.

TimeField currently exposes second precision only; sub-second ticks are not represented in the input format.

### Binding events

BindValueEvent is inherited and defaults to onchange. TimeField forwards it through the same cascading-value contract used by DateField so the nested MaskedField can bind on onchange or oninput. Unsupported event names are rejected by MaskedField. The default does not silently change to oninput.

Because the control is a mask, an incomplete or semantically invalid string can remain in the editing buffer while the typed model keeps its last valid value and the EditContext reports parsing feedback. A value that matches the mask's shape is not necessarily a semantically valid time.

When EditContext reports a validation error, the internal MaskedField receives the field's invalid state and sets exactly one authoritative aria-invalid=true on its native input. A caller-supplied aria-invalid=false (including case-variant attribute spelling) cannot suppress or duplicate the validation state. The outer shared Field wrapper uses invalid without the contradictory valid class. The browser fixture deliberately exercises this override case.

## Usage

Use an explicit TValue in generic component examples so the bound value type is unambiguous in the markup:

    <TimeField TValue="TimeOnly?"
               @bind-Value="Model.StartTime" />

    <TimeField TValue="TimeOnly"
               @bind-Value="Model.Departure"
               Seconds />

    <TimeField TValue="DateTime"
               @bind-Value="Model.ScheduledAt"
               Seconds />

    <TimeField TValue="TimeSpan"
               @bind-Value="Model.Elapsed"
               Seconds />

    <TimeField TValue="TimeOnly?"
               @bind-Value="Model.StartTime"
               BindValueEvent="oninput" />

Compose the native field with the shared addon slots:

    <TimeField TValue="TimeOnly?"
               @bind-Value="Model.StartTime">
        <StartAddon><span aria-hidden="true">UTC</span></StartAddon>
        <EndAddon><span aria-hidden="true">24h</span></EndAddon>
    </TimeField>

Associate a visible label and readable help/error text with the native input. For an EditForm, include both the help element ID and the ValidationMessage element ID in aria-describedby so assistive technology announces the actual validation message when the field becomes invalid:

    <TimeField TValue="TimeOnly?"
               @bind-Value="Model.StartTime"
               id="start-time"
               aria-describedby="start-time-help start-time-error" />
    <p id="start-time-help">Enter a 24-hour clock time.</p>
    <ValidationMessage For="@(() => Model.StartTime)" id="start-time-error" />

The consumer owns this relationship; TimeField exposes the authoritative invalid state but does not generate or own the consumer's help/error content.

## Styling, themes, direction and accessibility

- TimeField composes the existing MaskedField and shared bui-field shell.
- It inherits the shared FieldSize contract: Small, Medium and Large. No TimeField-specific dimensions or global token aliases are introduced.
- StartAddon and EndAddon remain sibling content around the native input.
- The text segment is explicitly LTR (dir="ltr") so numeric time characters and separators remain in stable order. The surrounding host and labels can remain RTL.
- The interactive control remains a native input type="text"; there is no custom spinbutton, combobox, dialog, listbox or focus trap.
- Standard browser textbox editing and keyboard behavior apply. Consumer code provides the accessible name and associates visible help and validation messages.
- disabled, required, readonly, aria-label, aria-describedby, title and other unmatched HTML attributes are forwarded to the input.
- Dark theme, host RTL and viewport reflow rely on existing shared Field styles and the host's layout; the component does not add a separate theme implementation.
- No manual TimeField JavaScript or static asset is required.

Scoped native evidence is retained under docs/v3/quality/evidence/BLUENT-TIMEFIELD-NATIVE-WINDOWS-HIGH-CONTRAST-2026-11-28: Windows 11 Pro build 28000 / Edge 158 with the real High Contrast Black OS setting produced native forced-colors behavior and 16.29:1 text/field-edge contrast; the original Windows flags and scheme were restored exactly. Windows Narrator Speech Recap was captured for TimeOnly, seconds, DateTime, TimeSpan, Persian RTL and the required-error state, including the utterance "Choose a start time., Invalid". This is scoped runtime evidence, not full physical-keyboard/manual screen-reader certification, cross-screen-reader certification or a WCAG conformance claim.

## Showcase and verification routes

- Public interactive showcase: /components/time-fields
- Isolated WebAssembly browser fixture: /compatibility/timefield-probe
- Isolated InteractiveServer browser fixture: /compatibility/timefield-server

The showcase exercises TimeOnly, DateTime, TimeSpan, seconds, Culture, event timing, sizes, addons, disabled state, EditForm validation and Persian RTL. The compatibility routes exist to test the same product component in separate render modes; they are not a second API or a production route recommendation.

## Migration notes from 2.x

The public generic types and parameter names are retained, but formatting and parsing details are intentionally more explicit in v3:

- Clock output is canonical and zero-padded (HH:mm / HH:mm:ss) instead of unpadded H:m output.
- Clock-time formatting now follows the supplied Culture's time separator as well as Culture-aware parsing.
- TimeSpan formatting consistently preserves negative signs and uses a day prefix for durations of at least one day.
- DateTime editing preserves the original DateTime.Kind instead of reconstructing the value with an unspecified Kind.
- The inherited BindValueEvent selector now reaches the internal masked input; both onchange and oninput are supported.
- Invalid clock and duration ranges are rejected instead of being inferred from a permissive conversion alone.

Review consumers that compare the exact displayed string, submit values in a non-canonical shape, depend on the previous DateTime Kind normalization, or relied on the prior ineffective event selector. There is no new direct public parameter and no migration of stable 2.x source/package is performed by this issue.

## Source and verification record

- Markup: src/Bluent.UI/Components/TimeFieldComponent/TimeField.razor
- Typed logic: src/Bluent.UI/Components/TimeFieldComponent/TimeField.razor.cs
- Parser/format contract: src/Bluent.UI/Components/TimeFieldComponent/Internal/TimeFieldValueParser.cs
- Showcase: src/Bluent.UI.Demo.Pages/Pages/Components/TimeFields.razor (/components/time-fields)
- QA fixtures: TimeFieldBrowserProbe.razor (/compatibility/timefield-probe) and TimeFieldInteractiveServerProbe.razor (/compatibility/timefield-server)
- Repeatable browser runner/probe: scripts/quality/run_v3_timefield.ps1 and scripts/quality/probe_v3_timefield.mjs; native Windows High Contrast runner: scripts/quality/run_v3_timefield_native_windows.ps1
- Parser/pipeline/renderer tests: TimeFieldValueParserTests.cs, TimeFieldValuePipelineTests.cs and TimeFieldRenderSemanticsTests.cs
- Component-level public API matrix: docs/v3/quality/evidence/BLUENT-TIMEFIELD-PUBLIC-API-COVERAGE-2026-11-28.md
- Issue: https://github.com/vrassouli/Bluent/issues/439
- Isolated branch: v3/issue-439-timefield, targeting bluent-v3

### Verified on 2026-11-28

- Focused TimeField parser, typed-pipeline and HtmlRenderer suites: **56/56**.
- Full Release .NET solution test suite: **275/275**, zero failures and zero skipped.
- Release builds: Bluent.UI **0 warnings / 0 errors** and Bluent.UI.Demo.Pages **0 warnings / 0 errors**.
- Real Chrome/Edge × WebAssembly/production-published InteractiveServer browser matrix: **20/20 each cell, 80/80 total**. In addition to typed formats, native input/disabled/addons/sizes, Culture, onchange/oninput timing, seconds, DateTime date and Kind preservation, TimeSpan >24h and negative values, invalid-value retention, EditForm required validation and 320px overflow, each cell inspects the actual Chromium Accessibility Tree for the textbox name/role, invalid state and combined help + validation-error description, checks that the wrapper has invalid without the contradictory valid class, and measures browser-emulated Forced Colors contrast (21:1 for text and field edge). All four runs recorded zero browser JS exceptions and zero application network failures.
- Four JSON reports and four full public-showcase screenshots are retained under docs/v3/quality/evidence/BLUENT-TIMEFIELD-*. Images are implementation evidence, not an approved visual baseline.
- Docs, Skills, Component Lab and Markdown regression gates pass; detailed counts and limitations are recorded in .bluent/HANDOFF.md.

### Review status and remaining boundaries

The implementation, source review, API/demo documentation, migration mapping and acceptance evidence are complete for PR review. The three owned Penpot page-62 boards are **AI REVIEWED** under the user's explicit delegation; their node IDs, review crosswalk and design decision are recorded in [the delegated design/parity review](../quality/evidence/BLUENT-TIMEFIELD-DESIGN-REVIEW-AND-PARITY-2026-11-28.md). This is a qualitative composition/contract review, not a pixel-diff claim or independent third-party approval.

Exact-head hosted GitHub Actions passed **12/12 workflows** on source commit `94ef1ad00d76653b2897ba580dc40a3657840a3f`. The final documentation-only commit must receive its own exact-head CI check before it is treated as green.

Native Windows High Contrast Black and the scoped Narrator Speech Recap are verified and recorded. NVDA/VoiceOver, additional native contrast schemes, full physical-keyboard certification and blanket WCAG conformance remain outside this task's evidence scope.

PR [#570](https://github.com/vrassouli/Bluent/pull/570) is ready for review against `bluent-v3`; Issue #439 and Project #5 move to **Review**, not Done. Done requires acceptance and merge into `bluent-v3`. The component remains unreleased, and the existing 2.x reference remains authoritative for released packages.