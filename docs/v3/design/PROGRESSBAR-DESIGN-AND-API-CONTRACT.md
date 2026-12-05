# ProgressBar — v3 design and API contract

Issue: [#449](https://github.com/vrassouli/Bluent/issues/449)
Task branch: v3/issue-449-progressbar → bluent-v3
Status: AI design review accepted; implementation complete; PR #587 ready for review; unreleased.

## Owned Penpot design source

File: Bluent v3 Design System, b64f6665-c9ab-80b5-8008-c4ac99d9d000.
Page 71: 71 · ProgressBar anatomy, variants & accessibility · #449
Page id: f430d751-d0e0-8079-8009-091000fc3afc.

| Board | Node id | Scope |
|---|---|---|
| Anatomy and public API | f430d751-d0e0-8079-8008-09104ffc87f8 | Track, fill, message, determinate/indeterminate specimens, API inventory |
| Visual states and layout | f430d751-d0e0-8079-8009-091147ff7a4c | Colors, thicknesses, RTL, responsive layout |
| Accessibility, motion and responsive behavior | f430d751-d0e0-8079-8009-091148008fc2 | Range/name/value, host status ownership, reduced motion, forced colors |

All three editable boards are labelled AI REVIEWED · DESIGN ACCEPTED. Their PNG exports were visually inspected on 2026-12-03 for layout and visible clipping. This is delegated AI product/design acceptance, not a human sign-off; no automated pixel-diff, native OS contrast or spoken screen-reader acceptance is claimed.

## Product decision

ProgressBar communicates measurable completion and does not own the task lifecycle.

- Prefer determinate progress when the total is meaningful.
- Use indeterminate only when the total/duration is unknown; never fabricate a percentage.
- Keep progress continuous across related task phases where possible.
- Color and Value=100 do not imply success; communicate task outcome in text.
- Use Spinner for unmeasurable activity and ProgressBar for measurable progress.
- The host owns cancellation, completion, errors, aria-busy on the affected region and additional live announcements.

## Public API

Retain the six existing direct parameters, enum members and defaults. No new callbacks, bindings, ChildContent or task lifecycle API.

| Parameter | Type | Default | Decision |
|---|---|---|---|
| Value | float | 0 | Clamp 0–100; NaN becomes 0. |
| Message | string? | null | Optional visible description and accessible name; whitespace absent. |
| Icon | IconDefinition? | null | Decorative alongside the visible message. |
| Color | ProgressBarColor | Brand | Brand, Success, Warning, Error. |
| Size | ProgressBarSize | Small | Small 2 px, Large 4 px. |
| Indeterminate | bool | false | No numeric value/width exposed. |

Inherited Id, Class, Style, AdditionalAttributes and Tooltip behavior remain on BluentUiComponentBase.

## Accessibility decisions

- Root role=progressbar, aria-valuemin=0, aria-valuemax=100.
- A non-empty Message names the bar through aria-labelledby to the visible message element.
- Without Message, consumers supply aria-label or aria-labelledby.
- Determinate aria-valuenow equals the clamped CSS percentage.
- Indeterminate omits aria-valuenow completely and omits inline percentage width, even when Value is set.
- CSS and ARIA numbers use CultureInfo.InvariantCulture.
- Icon is rendered only with a non-empty visible Message and is always aria-hidden=true; no tabindex, keyboard, focus or pointer interaction is added.
- No aria-live on the changing bar. Host owns status announcements and aria-busy.

These choices follow [Fluent 2 ProgressBar usage](https://fluent2.microsoft.design/components/web/react/core/progressbar/usage/) and [MDN progressbar role](https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Roles/progressbar_role).

## Styling decisions

Use existing theme tokens. Determinate progress starts at inline-start; indeterminate motion reverses in RTL. Width follows the parent and messages wrap. Reduced motion disables the determinate transition and limits the indeterminate segment to one short cycle. Forced colors use Canvas, CanvasText and Highlight. No new token or Inverted variant is added. The visual comparison uses a consistent 68% fill for all four semantic colors; the dark-surface specimen illustrates theme-token behavior only.

## Source and verification map

| Area | Path |
|---|---|
| Component | src/Bluent.UI/Components/ProgressBarComponent/ |
| Styles | src/Bluent.UI/Styles/Components/_progress-bar.scss |
| Demo | src/Bluent.UI.Demo.Pages/Pages/Components/ProgressBars.razor |
| Tests | tests/RegexSampleGeneratorTest/ProgressBarTests.cs |
| Canonical record | docs/v3/components/progress-bar.md |

Local checkpoint: HtmlRenderer 17/17; full solution Release build 0 warnings/errors; full solution tests 425/425; Chrome/Edge × WebAssembly/production-published InteractiveServer 48/48 (12 per cell), with four JSON reports and twenty PNGs in docs/v3/quality/evidence/issue-449/; Sass build completed with existing deprecation notices. The exact implementation head bb7a0765f48232912b02afa294cec6504d45c98c passed hosted CI (13/13 workflows, 56/56 check runs); the design-review documentation follow-up requires a fresh exact-head run. Native OS contrast and spoken AT remain outside the claimed acceptance.

## Migration and acceptance

The six direct public parameters, enum values and defaults are unchanged. The DOM gains role/range/name semantics; private descendant selectors may need consumer review. No 2.x source, docs, package or deployment is changed.

The review gate is met: Chrome/Edge × WebAssembly/production InteractiveServer, accessible name/value via browser AX, live parameter changes, RTL, 320 px, reduced-motion and forced-colors evidence are recorded, and the three Penpot PNG exports were visually reviewed against the implementation. Browser emulation is not native OS contrast evidence. Spoken Narrator/NVDA/VoiceOver acceptance is not claimed. Project #5 Status is Review; keep #449 out of Done until PR #587 is accepted and merged to bluent-v3.
