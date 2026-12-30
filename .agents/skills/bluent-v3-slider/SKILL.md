# Bluent v3 Slider — task handoff

> **Issue #442 · merged into bluent-v3 via PR #577 on 2026-11-30 · unreleased.** Do not present this as a stable consumer API. The existing [2.x consumer Skill](../bluent/SKILL.md) and [2.x Slider reference](../../../docs/components/slider.md) remain authoritative for released Bluent packages.

## Source of truth

1. [Canonical v3 Slider record](../../../docs/v3/components/slider.md) — public contract, samples, browser evidence and limitations.
2. [Design/API contract](../../../docs/v3/design/SLIDER-DESIGN-AND-API-CONTRACT.md) — task-specific decisions and Penpot page/board provenance.
3. [Issue #442](https://github.com/vrassouli/Bluent/issues/442); intended PR base is bluent-v3.
4. Product-owned Penpot file **Bluent v3 Design System** (b64f6665-c9ab-80b5-8008-c4ac99d9d000), page 65 · Slider · Fluent design decision & contract (8067d431-800c-8049-8009-0528027ab60a), Slider board 8067d431-800c-8049-8009-052802a74cad. This task-specific delegated review is not independent third-party approval.
5. Source: src/Bluent.UI/Components/SliderComponent/, _slider.scss, DomHelper.ts and wwwroot/bluent.ui.slider.js.
6. Demo: /components/sliders; production-published InteractiveServer fixture: /compatibility/sliders-server.
7. Tests/probes: SliderRenderSemanticsTests.cs, run_v3_slider.ps1, probe_v3_slider.mjs; evidence under docs/v3/quality/evidence/BLUENT-SLIDER-*.
8. Migration: M29 in docs/v3/design/MIGRATION-IMPACT-LEDGER.md; the reviewed CLR API delta is pinned in docs/v3/inventory/public-component-contracts.json and test_v3_compiled_contract.py.

## API and usage rules

- Component: Slider<TValue> in Bluent.UI.Components.
- Numeric generic TValue; reuse the supported numeric type rules in NumericFieldValuePipeline.
- Keep the existing Min, Max, Value, ValueChanged and ThumbSize names. New/current direct options include Step, Disabled, Label, ValueText, ShowValue, Orientation and Size.
- Min/Max default to 0/100. Min must be finite and < Max. A supplied Step must be positive and finite.
- Null Step means continuous pointer input and one numeric unit per arrow key. Supplied Step snaps pointer input and keyboard increments from Min.
- An omitted Value starts at Min, even when Min is non-zero. Do not treat an unbound value type's CLR default as the control's starting value.
- Orientation is the shared Horizontal/Vertical enum. `SliderSize` is a new public v3 enum (`Medium`, `Small`); `ThumbSize` explicitly overrides the default pixel size.
- Label renders a visible label; otherwise pass aria-label or aria-labelledby. ValueText is aria-valuetext; ShowValue is a separate visual output.
- The thumb is role=slider. Horizontal physical left/right movement reverses in RTL; vertical ArrowUp increases and ArrowDown decreases; Home/End set Min/Max. Disabled ignores updates and is removed from Tab order.
- The component is not InputBase<TValue>; do not promise EditContext, validation or native form-name behavior.
- RangeSlider is a distinct two-thumb product component tracked by #443. Do not mix its API or acceptance into #442.

## Verification

Focused HtmlRenderer tests: **9/9**, including exact `ulong.MaxValue` rendering, full-range `double` interpolation and overflow-safe `decimal` Step snapping. Current-source dedicated browser matrix: **104/104** (Chrome/Edge × WebAssembly/production-published InteractiveServer, 26 per cell), including pointer-target dimensions and Chromium accessibility-tree description. This matrix includes pointer, keyboard, RTL, non-zero unbound Min retained across a parent re-render, decimal Step, custom ThumbSize, 32px Medium / 24px Small hit-target minimums, culture-formatted visible output, ARIA tree roles and Audio balance description, Disabled, vertical orientation, Forced Colors emulation, Dark theme and mobile layout. Native Windows High Contrast Black/White and a core Narrator Speech Recap pass were exercised on 2026-11-30. The older run recorded an empty UIA HelpText and omitted the helper from automatic Speech Recap, but did not capture UIA FullDescription (30159), which is the property mapped from `aria-describedby`; the result is unresolved / insufficiently measured, not a confirmed UIA mapping failure. See `docs/v3/quality/evidence/BLUENT-SLIDER-ARIA-DESCRIPTION-STANDARDS-CROSSWALK-2026-12-21.md`. NVDA/VoiceOver remain untested. A pinned Fluent 3.1.3 pixel diff is recorded but is not parity certification. Task-scoped Penpot design/API review was accepted under the maintainer's explicit delegation to the project owner and ChatGPT. PR #577 merged into bluent-v3; Issue #442 and Project #5 are Done. This is delegated AI review, not external third-party certification. See `docs/v3/quality/evidence/BLUENT-SLIDER-NATIVE-AND-FLUENT-REVIEW-2026-11-30.md`.

## Release and migration boundaries

- No stable v3 package has been released. Never recommend a v3 NuGet install.
- Keep this task on the v3 integration line only. Never merge to Dev, main or v2.x; do not publish packages.
- See M29 for 2.x impact; existing 2.x consumer documentation remains authoritative.
