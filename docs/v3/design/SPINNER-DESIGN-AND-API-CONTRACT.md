# Spinner — v3 design and API contract

Issue: [#448](https://github.com/vrassouli/Bluent/issues/448)
Task branch: v3/issue-448-spinner → bluent-v3
Status: design accepted for this issue; implementation in progress. This is not a released API.

## Design source

Owned Penpot file **Bluent v3 Design System**, file b64f6665-c9ab-80b5-8008-c4ac99d9d000.

Page 70 — Spinner anatomy, behavior and accessibility · #448 ACCEPTED
Page id: f430d751-d0e0-8079-8009-08f1562f887e

| Board | Penpot node | Scope |
|---|---|---|
| Anatomy and public API | f430d751-d0e0-8079-8009-08f156601ddf | Ring, track, visible label, inverted surface, public API |
| Size, appearance and layout | f430d751-d0e0-8079-8009-08f1589a805d | Eight size values, appearance and four label positions |
| Accessibility, motion and responsive behavior | f430d751-d0e0-8079-8009-08f15cc1c001 | Status semantics, decorative ring, reduced motion, forced colors, RTL and responsive behavior |

These are editable task-specific design artifacts. The design decision is recorded under delegated engineering/product review for #448. It is not an independent human sign-off, a pixel-diff certification or native OS/assistive-technology acceptance.

## Product decision

Spinner is a presentational indeterminate activity indicator for an operation with unknown completion time. It does not own the operation, control its lifecycle or expose progress.

- Use Spinner when completion percentage is not measurable.
- Use ProgressBar when the application has meaningful progress data.
- Keep the indicator close to the region being updated; do not imply that unrelated parts of the page are blocked.
- A concise action-oriented label is preferred for a long-running task.
- Do not add an automatic delay, timer, overlay, cancellation, completion event or progress value.

## Public API

The implementation preserves all current direct parameters and defaults. There are no new direct parameters or breaking changes.

| Parameter | Type | Default | Contract |
|---|---|---|---|
| Appearance | SpinnerAppearance | Primary | Primary, Inverted |
| LabelPosition | SpinnerLabelPosition | Below | Before, After, Above, Below |
| Size | SpinnerSize | Medium | ExtraTiny, Tiny, ExtraSmall, Small, Medium, Large, ExtraLarge, Huge |
| Label | string? | null | Optional visible status description; whitespace-only values are treated as absent |

The eight size diameters retained by the component stylesheet are 16, 20, 24, 28, 32, 36, 40 and 44 px respectively. The size determines the ring diameter; label typography follows the established type scale.

The root also inherits Id, Class, Style, unmatched AdditionalAttributes and the shared Tooltip surface/lifecycle from BluentUiComponentBase. Spinner does not add Tooltip-specific behavior or a new base-class contract.

### Fluent 2 relationship

The design follows Fluent 2's indeterminate-ring guidance and its distinction between indeterminate activity and determinate progress. The public API remains Bluent's existing strongly typed Appearance, LabelPosition, Size and Label model; no React-only delay/timeout or progress properties are imported.

Reference: [Fluent 2 — Spinner](https://fluent2.microsoft.design/components/web/react/core/spinner/usage) and [Fluent UI React Spinner API](https://react.fluentui.dev/?path=/docs/components-spinner--docs).

## DOM and accessibility contract

### Label supplied

- The component root uses role="status".
- aria-labelledby references the visible label element by the component's stable generated id.
- The visible label is rendered as a text span, not a form-associated label.
- The ring and its animated arc are aria-hidden="true".
- role="status" supplies the polite live status behavior; do not add a redundant aria-live attribute.

### No label supplied

- The ring remains visual-only and is hidden from assistive technology.
- The component does not create an empty status, a live region or an aria-busy claim.
- When an operation needs to be announced, the host supplies a named status message, for example with a host-owned role="status" and visually-hidden text.
- The host owns aria-busy="true" on the affected content region while that region is being updated. Spinner does not mark the whole page busy.

### Interaction

Spinner is not an action or input. It has no keyboard interaction, tab stop or focus styling. It must not intercept pointer or keyboard input.

## Appearance, motion and layout

- Primary uses the normal brand/neutral ring tokens.
- Inverted uses foreground and track tokens appropriate for a branded dark surface. The host is responsible for providing a compatible background.
- All four existing label positions are retained, with Below as the default.
- CSS uses logical sizing and flex layout so placement follows the container's writing direction.
- Label text uses dir="auto" for mixed-direction content.
- prefers-reduced-motion: reduce replaces the rotating ring with a static partial-ring cue. The indicator remains visible and does not become an empty or frozen full circle.
- forced-colors: active uses system Canvas, CanvasText and Highlight colors rather than relying on gradients or masks.
- The root has intrinsic dimensions and can wrap within a narrow host; it does not establish a fixed page-wide overlay.

No new global token family or theme API is introduced.

## Explicitly out of scope

Delay, Value, Progress, Busy, Overlay, Fullscreen, Disabled, ChildContent, cancellation, completion callbacks, task ownership and automatic state transitions are not part of this component contract.

## Implementation parity checklist

- [x] Preserve the source-backed parameter and enum surface.
- [x] Keep the labelled status relationship and decorative ring.
- [x] Keep the unlabeled case decorative and host-owned announcement pattern documented.
- [x] Compile the source SCSS and regenerate published component CSS.
- [x] Verify reduced-motion and forced-colors media rules in a real browser.
- [x] Verify all size, appearance and label-position combinations at desktop and narrow widths.
- [x] Verify LTR and RTL, including inline label placement.
- [x] Run Chrome and Edge in WebAssembly and production-published InteractiveServer.
- [x] Keep native OS contrast and spoken screen-reader claims separate from browser-emulation and HtmlRenderer evidence.

## Evidence boundary

Focused HtmlRenderer tests pass 6/6; the full Release solution build is clean (0 warnings / 0 errors) and full solution tests pass 409/409. SCSS compilation and CSS bundling are complete. Chrome/Edge × WebAssembly/production-published InteractiveServer passed 48/48 local browser assertions, with four JSON reports and twenty PNG captures in docs/v3/quality/evidence/issue-448/ (summarized in its README). These include the Chromium accessibility tree, reduced-motion and browser-emulated forced-colors. Browser emulation is not native Windows Contrast Themes acceptance; spoken Narrator/NVDA/VoiceOver output, independent human design sign-off and pixel-diff certification are not claimed. Exact-head hosted CI remains pending the PR.
