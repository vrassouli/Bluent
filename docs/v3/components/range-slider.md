# RangeSlider v3 — two-thumb numeric range

> **Issue #443 · PRs #579 and #580 merged into `bluent-v3`; unreleased.** The accepted dual-thumb extension preserves the lower/upper endpoint contract. The 2.x reference remains authoritative for released packages. Do not describe this as a stable NuGet API.

## Purpose and API

`RangeSlider<TValue>` is Bluent's approved two-thumb numeric interval extension. Both thumbs are independently focusable and draggable; their semantic identities never swap. This is a Bluent-specific extension, not a claim of one-to-one Fluent Web Components parity. Bind the existing `ValueRange<TValue>` model:

```razor
@using Bluent.UI.Components

<RangeSlider TValue="int"
             @bind-Value="_priceRange"
             Min="0"
             Max="1000"
             Step="10"
             Label="Price range"
             MinThumbLabel="Minimum price"
             MaxThumbLabel="Maximum price"
             ShowValue="true" />

@code {
    private ValueRange<int> _priceRange = new(200, 800);
}
```

The existing public `Min`, `Max`, `Value`, `ValueChanged` and `ThumbSize` names and types are retained. New parameters are `Step`, `Orientation`, `Size`, `Disabled`, `Label`, `MinThumbLabel`, `MaxThumbLabel`, `MinValueText`, `MaxValueText` and `ShowValue`. `Orientation` reuses `Orientation.Horizontal` / `Vertical`; `Size` reuses `SliderSize.Medium` / `Small`.

`TValue` must be one of the numeric types supported by `NumericFieldValuePipeline`. Overall bounds default to 0 and 100 and must be finite with `Min < Max`. `Value` must satisfy `Min ≤ Value.Min ≤ Value.Max ≤ Max`; equal endpoints are valid. An omitted/unbound value starts at `[Min, Max]`, including non-zero minima. A supplied `Step` must be positive and finite; a null step enables continuous pointer input and one numeric unit per arrow key. Pointer input snaps from `Min`, and keyboard increments from the active endpoint's current value.

## Final endpoint and keyboard behavior

The lower endpoint is always the lower thumb; the upper endpoint is always the upper thumb. The lower thumb is constrained to `[Min, current upper]`; the upper thumb is constrained to `[current lower, Max]`. Moving either thumb toward or beyond the other endpoint clamps it at that endpoint. Equal values are allowed; the two thumbs can occupy the same position without exchanging identity. This clamp-at-equality rule is the final accepted product behavior for #443, recorded on 2026-11-30. The Tab sequence is always lower then upper, not visual-left then visual-right.

- Horizontal LTR: Left decreases, Right increases.
- Horizontal RTL: physical Left increases, Right decreases; semantic lower/upper identity and Tab order do not change.
- Vertical: Up increases and Down decreases; maximum is at the top.
- PageUp/PageDown move ten configured steps. Home/End move the active thumb to its current permitted minimum/maximum (the other endpoint is not crossed).
- Disabled prevents pointer/keyboard changes and removes both thumbs from sequential focus.

The rail selects the nearest thumb on pointer-down. A drag stays attached to that selected thumb until pointer-up/cancel; geometry uses `PointerEventArgs.ClientX/ClientY` with the viewport-relative `getBoundingClientRect()` rectangle. Pointer registrations and the keyboard module are disposed with the component.

## Accessibility and visual states

The outer control is a labelled `group`; each endpoint exposes its own `role="slider"`, accessible name, `aria-valuemin`, `aria-valuemax`, `aria-valuenow`, optional `aria-valuetext`, `aria-orientation`, and disabled state. The lower thumb's maximum is the current upper value; the upper thumb's minimum is the current lower value. Provide `Label` or caller-owned `aria-label` / `aria-labelledby`, and optionally distinct `MinThumbLabel` / `MaxThumbLabel`. Caller-provided `aria-describedby` is forwarded to both thumbs. Default lower/upper names are localized in English and `fa-IR`; explicit caller labels take precedence.

Visible output follows `CurrentCulture`; machine-readable ARIA numbers remain invariant-culture numeric strings. Medium has a minimum 32×32 CSS-pixel pointer target; Small has a minimum 24×24 target; a larger `ThumbSize` expands the target. Horizontal and vertical layouts, RTL, light/dark semantic tokens, reduced-motion behavior and browser-emulated Forced Colors are implemented. Forced Colors uses system colors rather than relying on a gradient-only track.

This component intentionally does **not** derive from `InputBase<TValue>` and makes no `EditContext`, Blazor form validation, form-name or native form serialization claim. It is not a one-thumb `Slider<TValue>`; the separate `RangeSlider` two-thumb behavior is tracked only by #443.

## Design source and approval

Product-owned Penpot file **Bluent v3 Design System** (`b64f6665-c9ab-80b5-8008-c4ac99d9d000`), page **03 · Quality & migration** (`07c521b9-e441-80bd-8008-c4ad87df93c3`):

- RangeSlider anatomy/state/product-decision board: `deabb4f4-bae0-800e-8008-d5588803df4e`.
- Variants, themes and API board: `34bb0146-5016-80a7-8009-0620fd1d3e78`.

Both editable boards are marked **OWNER-DELEGATED APPROVED** and were visually inspected on 2026-11-30. The final product decision accepts stable lower/upper identities, non-crossing values, equality and active-thumb clamp at equality, dependent ARIA bounds, stable Lower→Upper Tab order, RTL/vertical keyboard semantics, ClientX/ClientY pointer mapping and the recorded target/theme/reflow contract. This is a delegated product/design approval for this component, not independent third-party approval or certification.

## Verification and limits

- Focused HtmlRenderer contract tests: 14/14.
- Full Release suite: 340/340 passed; Release build with warnings as errors: 0 warnings / 0 errors.
- Dedicated real-browser matrix: Chrome/Edge × WebAssembly/production-published InteractiveServer, 21 assertions per cell, 84/84 total. It covers both endpoint interactions, click/drag clamping and identity, keyboard and Step behavior, decimal input, RTL, vertical, disabled, hit-target geometry, Chromium accessibility tree, browser-emulated Forced Colors, dark theme, 360px reflow and console/network errors.
- All 13 associated exact-head GitHub Actions workflows passed; the Real Compatibility Browsers workflow completed 32/32 jobs.
- JSON reports and PNG screenshots are retained as `docs/v3/quality/evidence/BLUENT-RANGESLIDER-*`; the review summary distinguishes actual browser evidence from native assistive technology.

Native Windows High Contrast/Contrast Themes, spoken Narrator, NVDA, VoiceOver, physical touch assistive technology, independent Fluent pixel-parity certification and blanket WCAG conformance are **not** claimed. These remain release-verification gates. Component Lab remains `representative_only`; the dedicated #443 evidence does not complete all Lab scenarios or all 66 component families.

## Migration / release

See [M30 in the migration impact ledger](../design/MIGRATION-IMPACT-LEDGER.md) and [the design/API contract](../design/RANGESLIDER-DESIGN-AND-API-CONTRACT.md). The 2.x consumer contract/assets are unchanged. The implementation is merged into `bluent-v3` by [PR #579](https://github.com/vrassouli/Bluent/pull/579); it is still unreleased v3 integration work. No stable NuGet publication, deployment, `Dev`/`main` merge or v2.x change is part of #443.
