# Bluent v3 RangeSlider — task handoff (#443)

> **Implemented on `v3/issue-443-range-slider`; target `bluent-v3`; unreleased.** The 2.x reference remains authoritative for consumers of released Bluent packages.

## Retrieval order

1. [Canonical component reference](../../../docs/v3/components/range-slider.md) — API, usage and evidence limits.
2. [Design/API contract](../../../docs/v3/design/RANGESLIDER-DESIGN-AND-API-CONTRACT.md) — invariants, endpoint behavior, Penpot provenance and migration boundary.
3. [Issue #443](https://github.com/vrassouli/Bluent/issues/443) and its task PR targeting `bluent-v3`.
4. Product-owned Penpot file `Bluent v3 Design System` (`b64f6665-c9ab-80b5-8008-c4ac99d9d000`), page 03 `07c521b9-e441-80bd-8008-c4ad87df93c3`, boards `deabb4f4-bae0-800e-8008-d5588803df4e` and `34bb0146-5016-80a7-8009-0620fd1d3e78`.
5. Source: `src/Bluent.UI/Components/RangeSliderComponent/`, `src/Bluent.UI/Styles/Components/_range-slider.scss`, `src/Bluent.UI/wwwroot/bluent.ui.range-slider.js`, `src/Bluent.UI/Components/RangeSliderComponent/Resources/`.
6. Demo: `/components/sliders`; production-published InteractiveServer fixture: `/compatibility/sliders-server`.
7. Tests/probes: `RangeSliderRenderSemanticsTests.cs`, `run_v3_rangeslider.ps1`, `probe_v3_rangeslider.mjs`; evidence under `docs/v3/quality/evidence/BLUENT-RANGESLIDER-*`.
8. Migration: M30 in `docs/v3/design/MIGRATION-IMPACT-LEDGER.md`; CLR contract snapshot: `docs/v3/inventory/public-component-contracts.json` and `scripts/quality/test_v3_compiled_contract.py`.

## Contract rules

- Component: `RangeSlider<TValue>` in `Bluent.UI.Components`; uses `ValueRange<TValue>`.
- Retain `Min`, `Max`, `Value`, nullable-inner `ValueChanged` and `ThumbSize` signatures. `ValueChanged` is `EventCallback<ValueRange<TValue>?>`.
- New parameters: `Step`, `Disabled`, `Label`, `MinThumbLabel`, `MaxThumbLabel`, `MinValueText`, `MaxValueText`, `ShowValue`, `Orientation`, `Size`.
- Invariant: `Min ≤ Value.Min ≤ Value.Max ≤ Max`; equal endpoints are permitted. Lower and upper thumb identities never swap. Crossing clamps the active endpoint at equality.
- Default bounds 0–100; omitted Value begins at Min/Max. Explicit Step must be positive and finite; null Step means continuous pointer and one numeric unit per arrow key.
- Lower dynamic ARIA range is Min..UpperValue; upper is LowerValue..Max. Keep sequential tab order lower then upper.
- Horizontal physical Left/Right reverses in RTL; vertical Up increases and Down decreases. Page keys use ten configured steps; Home/End use the active thumb's current limits.
- Pointer geometry uses ClientX/ClientY and `getBoundingClientRect()`; move/up/cancel and keyboard event listener cleanup are part of the component lifecycle.
- The component is not `InputBase<TValue>`; do not promise EditContext/form validation/native form-name behavior.
- Do not conflate it with single-thumb `Slider<TValue>` (#442), or add a minimum endpoint distance, thumb swapping or push behavior without a new reviewed contract.

## Verification observed

- 14/14 focused HtmlRenderer tests.
- 84/84 dedicated browser assertions across Chrome/Edge × WebAssembly/production-published InteractiveServer, 21 per cell.
- Current-source exact values, pointer track selection and drag clamping, lower/upper keyboard behavior, decimal Step, RTL and vertical semantics, disabled state, 24/32px target sizes, Chromium AX tree, browser-emulated Forced Colors, dark theme and 360px reflow are covered.
- `python scripts/quality/check_v3_component_lab.py` and inventory/compiled contract checks remain mandatory. Component Lab remains `representative_only` even though this component has its own complete task-scoped evidence.

Native Windows High Contrast, spoken Narrator, NVDA, VoiceOver, touch AT, Fluent pixel-parity certification and blanket WCAG claims remain unverified. Do not overstate browser emulation as native AT acceptance.

## Release isolation

Never merge this task into `Dev`, `main` or a 2.x/release branch. Do not publish stable NuGet packages or deploy v3 as part of #443. Merge target is `bluent-v3` only; existing 2.x consumer documentation/assets stay unchanged.
