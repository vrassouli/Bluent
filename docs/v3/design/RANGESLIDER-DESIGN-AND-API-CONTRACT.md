# RangeSlider — design and API contract (#443)

**Status:** approved task-specific product contract; implementation merged into `bluent-v3` (unreleased). **Implementation branch:** `v3/issue-443-range-slider` → `bluent-v3`. **Merge commit:** `b2dfb87bd083df6477ba10d7f1a528dd0cf7d1b4`.

**Product decision:** accepted by owner-delegated maintainer review on 2026-11-30. This is delegated product/design approval for Bluent v3, not an independent human designer signature, third-party review, Fluent certification or blanket WCAG conformance claim.

## Product intent

A native Blazor two-thumb numeric range component that retains the existing `ValueRange<TValue>` binding model while exposing both endpoints as independently operable slider controls. This is a deliberate Bluent-specific two-endpoint extension, not a claim that Microsoft Fluent 2 ships the same dual-thumb control.

## Final product invariants

1. `Min` and `Max` are finite and `Min < Max`.
2. `Value.Min` and `Value.Max` are finite and `Min ≤ Value.Min ≤ Value.Max ≤ Max`.
3. Equal endpoints are valid. Endpoint identity is stable: the lower thumb always edits `Value.Min`, and the upper thumb always edits `Value.Max`.
4. The lower thumb may not exceed the current upper value; the upper thumb may not fall below the current lower value. When a thumb is moved across the other endpoint, the active thumb clamps at equality. The thumbs never cross, swap identity or push the other thumb.
5. Sequential focus order is lower endpoint, then upper endpoint, independent of their physical positions in RTL.
6. A null `Step` is continuous pointer input with one numeric unit per arrow key; explicit Step is positive/finite and snaps from the overall `Min`.
7. Unbound initial value is `[Min, Max]`, including non-zero Min.

The stable non-crossing model follows the recorded owner decision on #443. The concrete **clamp-at-equality** behavior is now the final accepted product policy for this Bluent component, recorded on 2026-11-30. It is not represented as an independently certified Fluent or WCAG library rule.

## Public API

Retained source contract:

- `TValue? Min`, `TValue? Max`.
- `ValueRange<TValue>? Value`, `EventCallback<ValueRange<TValue>?> ValueChanged`.
- `int? ThumbSize`.

Added parameters:

- `TValue? Step`.
- `Orientation Orientation` (default `Horizontal`).
- `SliderSize Size` (`Medium` default, `Small` option).
- `bool Disabled`.
- `string? Label`, `MinThumbLabel`, `MaxThumbLabel`.
- `string? MinValueText`, `MaxValueText`.
- `bool ShowValue`.

The CLR snapshot records 140 public component types, 812 direct component parameters/properties, 198 methods and eight shared-base contracts. The pre-task baseline was 140 / 802 / 197 / 8: the reviewed delta is confined to RangeSlider's additive parameter set and explicit `DisposeAsync` override. Existing public parameter names/types, base type and every other component/shared-base contract remain unchanged.

## Interaction and accessibility

Each endpoint is an actual `role=slider` descendant of a labelled `role=group`. Lower dynamic bounds are `[Min, Value.Max]`; upper bounds are `[Value.Min, Max]`. Both expose current value, orientation, disabled state, accessible name and optional value text. Caller `aria-label`, `aria-labelledby` and `aria-describedby` are retained; endpoint names can be distinct and default labels are localized (`en`, `fa-IR`).

Horizontal Left/Right reverse physical direction in RTL. Vertical Up increases and Down decreases. PageUp/PageDown apply ten steps; Home/End select the active thumb's current bound. Track click selects the nearest endpoint; subsequent drag keeps that endpoint identity. Client pointer coordinates are paired with the viewport-relative rail rectangle. Move/up/cancel subscriptions and keyboard listeners have explicit disposal.

## Visual contract

- Medium: minimum 32×32 CSS-pixel interaction target.
- Small: minimum 24×24 CSS-pixel interaction target.
- Custom ThumbSize expands the interaction target when larger.
- Horizontal/vertical geometry; RTL mirrors horizontal direction only.
- Fluent semantic variables for foreground/track/fill/thumb; light/dark, reduced-motion and browser Forced Colors fallback.
- Responsive reflow must not introduce horizontal page overflow at 360 CSS px.

## Non-goals and boundaries

- No `InputBase<TValue>`, `EditContext`, validation, `name` or HTML form serialization contract.
- No automatic minimum gap, swap-on-crossing, push-other-thumb or logarithmic scale.
- No change to the one-thumb Slider API (#442).
- No global token or Bluent v2.x asset changes; no stable v3 release or deployment.
- Component Lab remains representative-only; the standalone #443 test matrix is not complete Lab acceptance.

## Design provenance and approval

Penpot file `b64f6665-c9ab-80b5-8008-c4ac99d9d000`, page 03 / Quality & migration `07c521b9-e441-80bd-8008-c4ad87df93c3`:

- Anatomy/state/product-decision board `deabb4f4-bae0-800e-8008-d5588803df4e`.
- Variant/API board `34bb0146-5016-80a7-8009-0620fd1d3e78`.

Both editable boards are marked **OWNER-DELEGATED APPROVED** and were exported and visually inspected on 2026-11-30. The anatomy board records the final product decision. The delegated review is scoped to this component and this implementation; it is not independent third-party approval or certification.

## Evidence

The focused Renderer suite covers two-role semantics, ARIA ranges and names, disabled, equality, orientation, culture, fa-IR, invalid ranges/steps, `ulong.MaxValue`, full decimal extremes, floating non-finite inputs and custom thumb size. The real-browser probe runs Chrome/Edge × WASM/production-published InteractiveServer, with 21 assertions per cell. Reports and screenshots: `docs/v3/quality/evidence/BLUENT-RANGESLIDER-*`.

Browser-emulated Forced Colors and Chromium accessibility-tree evidence are not native Windows Contrast Themes or spoken screen-reader acceptance. Native Windows High Contrast, Narrator speech, NVDA, VoiceOver and touch AT remain release-verification gates. Pixel parity, blanket WCAG conformance and third-party Fluent certification are not claimed.
