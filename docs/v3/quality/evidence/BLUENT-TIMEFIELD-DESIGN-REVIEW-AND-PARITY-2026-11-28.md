# TimeField #439 — delegated AI design and implementation parity review

Date: 2026-11-28
Task: [Issue #439](https://github.com/vrassouli/Bluent/issues/439) · [PR #570](https://github.com/vrassouli/Bluent/pull/570)
Review type: maintainer-delegated AI technical/design review
Decision: **Accepted for PR review** · not merged or released

## Authoritative design source

The review was performed against the owned Penpot file **Bluent v3 Design System**:

- File: `b64f6665-c9ab-80b5-8008-c4ac99d9d000`
- Page: `62 · TimeField · Fluent design decision · #439`
- Page id: `e9bc1d7c-fd28-80dc-8009-038ef99e5d8a`
- Saved Penpot version: **TimeField #439 · AI design review · 2026-11-28**

The three editable boards were exported and reviewed. Their names and visible badges now read **AI REVIEWED**:

| Board | Penpot node | Reviewed scope |
| --- | --- | --- |
| Anatomy, sizes and states | `e9bc1d7c-fd28-80dc-8009-038ef9c7fa2b` | Shared Field shell, label/input/addon anatomy, Small/Medium/Large, default/focus/invalid/disabled and theme states |
| Value semantics and input contract | `e9bc1d7c-fd28-80dc-8009-038efe116d5e` | TimeOnly, DateTime, TimeSpan, seconds, Culture, canonical formatting, parsing and onchange/oninput binding |
| Accessibility, locale and responsive | `e9bc1d7c-fd28-80dc-8009-038f037b1110` | Native textbox semantics, label/help/error relationships, LTR time content within RTL layout, keyboard editing, themes and narrow viewports |

## Design-to-implementation crosswalk

### 1. Anatomy and visual states

The implementation uses the same shared Bluent Field shell and MaskedField primitive shown by the anatomy board. The public showcase at `/components/time-fields` demonstrates clock time, seconds, DateTime, elapsed duration, inherited sizes, addon slots, disabled state and EditForm validation. The captured Chrome/Edge × WebAssembly/InteractiveServer showcase images show the same field composition and the 24 HOUR / SECONDS / TIMESPAN addon cues from the design.

Source mapping:
- `src/Bluent.UI/Components/TimeFieldComponent/TimeField.razor`
- `src/Bluent.UI/Components/TimeFieldComponent/TimeField.razor.cs`
- `src/Bluent.UI.Demo.Pages/Pages/Components/TimeFields.razor`

### 2. Value semantics and input behavior

The value-contract board maps directly to the typed parser and component implementation:

- `TimeOnly` is a 24-hour clock value with optional seconds.
- `DateTime` edits the time portion while preserving the calendar date and `Kind`.
- `TimeSpan` is an elapsed duration, not a time of day; its invariant format preserves negative values and uses a day prefix for magnitudes of at least 24 hours.
- Clock formatting and parsing use the configured culture's time separator.
- Inherited `BindValueEvent` defaults to `onchange`; `oninput` remains explicitly available.
- Invalid input is retained and reported through the existing EditContext/MaskedField validation path.

The public API remains deliberately narrow: component-specific parameters are `Culture`, `ParsingErrorMessage` and `Seconds`; the remaining field/binding contracts are inherited. No popup, custom clock picker, AM/PM mode, spinbutton role or TimeField-owned JavaScript was added.

Source mapping:
- `src/Bluent.UI/Components/TimeFieldComponent/Internal/TimeFieldValueParser.cs`
- `tests/RegexSampleGeneratorTest/TimeFieldValueParserTests.cs`
- `tests/RegexSampleGeneratorTest/TimeFieldValuePipelineTests.cs`
- `tests/RegexSampleGeneratorTest/TimeFieldRenderSemanticsTests.cs`

### 3. Accessibility, localization and responsive behavior

The third board's native-textbox decision is consistent with the actual rendered control. The caller provides the label and explanatory/error content; the current showcase and browser fixture include both help and ValidationMessage IDs in `aria-describedby`. The current-source probes inspect the Chromium Accessibility Tree rather than relying only on serialized markup.

The Persian RTL showcase keeps the time value LTR inside the RTL host. The 320px browser assertions cover narrow-layout overflow. The native Windows evidence separately records High Contrast Black and a Narrator Speech Recap for clock time, seconds, DateTime, TimeSpan, Persian RTL and the required-field error.

Source mapping:
- `src/Bluent.UI.Demo.Pages/Pages/Components/TimeFieldBrowserProbe.razor`
- `src/Bluent.UI.Demo.SSR/Components/Pages/TimeFieldInteractiveServerProbe.razor`
- `docs/v3/quality/evidence/BLUENT-TIMEFIELD-NATIVE-WINDOWS-HIGH-CONTRAST-2026-11-28/README.md`

## Visual review result

The three Penpot boards and all four standard browser/render-mode showcase captures were inspected. The implementation and design agree on the important composition and behavior contract: shared Field anatomy, native textbox, typed value distinctions, optional seconds, addons, shared sizes, RTL treatment, disabled/validation examples and responsive expectations. The native High Contrast capture was also inspected alongside its environment/restore manifest.

No concrete design-to-source mismatch requiring another implementation change was found. This is a **qualitative composition and contract review**, not a pixel-diff certification: the Penpot boards are design-specification canvases and the browser screenshots are application-route captures with different viewport/crop characteristics. The review does not claim exact pixel identity with Fluent React/Web Components or a custom Fluent TimePicker; the deliberate Bluent choice is a typed native text field built on shared primitives.

## Acceptance evidence considered

- Focused TimeField .NET tests: **56/56**.
- Full Release solution test suite: **275/275**, zero failures and zero skipped.
- Bluent.UI and Demo.Pages Release builds: **0 warnings / 0 errors**.
- Chrome and Edge × WebAssembly and production-published InteractiveServer: **80/80** assertions across four cells.
- Shared Component Lab specimen: **580/580** across Chrome and Edge.
- Native Windows 11 Pro build 28000 / Edge 158 High Contrast Black: **20/20**; measured text and field edge **16.29:1**; original Windows flags and scheme restored exactly.
- Windows Narrator Speech Recap captured five value types/locales and the required validation message. This is scoped speech evidence, not full manual screen-reader navigation or multi-reader certification.
- Documentation, Skills, Component Lab and Markdown regression contracts passed.
- Exact-head GitHub Actions for source commit `94ef1ad00d76653b2897ba580dc40a3657840a3f`: **12/12 workflows succeeded**.

## Review decision and boundaries

The user explicitly delegated the technical/design review role for this component. Accordingly this is recorded as **AI REVIEWED** in the owned Penpot boards and accepted for PR review. It is not represented as a separate third-party/human review or GitHub APPROVE event.

The issue is now eligible for **Review** with PR #570 ready for review. It is not Done until the PR is accepted and merged into `bluent-v3`. NVDA/VoiceOver, additional native contrast schemes, full physical-keyboard certification and blanket WCAG conformance are not claimed. No stable `Dev`/`main` or 2.x code, package, release or deployment is changed.
