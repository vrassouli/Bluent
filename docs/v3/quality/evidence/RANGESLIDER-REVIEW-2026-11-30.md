# RangeSlider #443 — implementation and verification record

**Date:** 2026-11-30
**Task branch:** v3/issue-443-range-slider
**Target:** bluent-v3 (unreleased)
**Issue:** https://github.com/vrassouli/Bluent/issues/443

## Design source and decision scope

The implementation is tied to the product-owned Penpot file Bluent v3 Design System, page 03 · Quality & migration.

- File: b64f6665-c9ab-80b5-8008-c4ac99d9d000
- Page: 07c521b9-e441-80bd-8008-c4ad87df93c3
- Anatomy/state board: deabb4f4-bae0-800e-8008-d5588803df4e
- Variants/API board: 34bb0146-5016-80a7-8009-0620fd1d3e78

The boards record the dual-thumb extension, stable lower/upper identities, dependent ARIA bounds, keyboard and pointer rules, RTL/vertical direction, target sizes, themes and reflow. The owner-approved default is stable, non-crossing endpoints. Clamping at equality is the concrete behavior selected for this implementation; it is documented as a task decision, not an independently certified Fluent/WCAG rule. This is a Bluent-specific two-thumb extension, not one-to-one Microsoft Fluent Web Components parity.

## Public contract

- Preserve ValueRange<TValue> and the existing Min, Max, Value, ValueChanged and ThumbSize CLR signatures.
- Add ten component parameters: Step, Orientation, Size, Disabled, Label, MinThumbLabel, MaxThumbLabel, MinValueText, MaxValueText and ShowValue.
- Stable lower and upper thumb identities; each thumb exposes an independent slider role, name, value and dynamically dependent bounds. Equality is valid; the active thumb clamps at the other endpoint and does not swap identity.
- Keyboard behavior, document-level pointer tracking via existing DomHelper, cancellation and disposal, RTL-aware horizontal direction, vertical direction, localized fallback labels (en and fa-IR) and culture-aware visible values.
- Medium / Small hit targets are at least 32×32 / 24×24 CSS pixels. A larger custom ThumbSize enlarges the target; the fifth gallery specimen verifies a 36px target on both thumbs.
- No InputBase<TValue>, EditContext, form validation, HTML name or native form serialization contract is claimed.

The CLR snapshot remains at 140 component types and eight shared-base contracts. Component property count rises from 802 to 812 and method count from 197 to 198. The delta is confined to RangeSlider; the other component contracts and shared bases are unchanged.

## Automated verification

Environment: .NET SDK 11.0.100, Node.js v24.19.0, Python 3.14.7; Chrome 158.0.8127.88, Edge 158.0.4370.45.

- Full solution Release build, dotnet build Bluent.sln --configuration Release --no-restore --warnaserror: 0 warnings, 0 errors.
- Full solution Release test suite, dotnet test Bluent.sln --configuration Release --no-build: 340/340 passed, 0 failed, 0 skipped.
- Focused RangeSliderRenderSemanticsTests: 14/14 passed (included in the full solution run).
- v3 documentation contract: 0 findings.
- v3 Skill contract: 6 reviewed files, 0 errors.
- Component Lab contract: 66/66 source-mapped, 18 pilot specimens; the Lab remains representative_only and zero families are declared completely accepted by that ledger.
- Public inventory: 140 CLR component types, 812 declared component properties and eight shared owned public bases; compiled contract metadata is current.
- Compiled contract regression suite: 12/12 passed.
- Local Markdown link checker: 273 Markdown files checked.
- git diff --check: clean.

## Dedicated real-browser matrix

The task-owned probe was run against the five-specimen Blazor showcase, once in WebAssembly and once in a production-published InteractiveServer host, in both Chrome and Edge. Each cell passed 21/21 assertions; total 84/84, with zero browser runtime/console/network signals.

| Browser | Render mode | Assertions | Result |
| --- | --- | ---: | --- |
| Chrome 158.0.8127.88 | WebAssembly | 21/21 | PASS |
| Edge 158.0.4370.45 | WebAssembly | 21/21 | PASS |
| Chrome 158.0.8127.88 | Production-published InteractiveServer | 21/21 | PASS |
| Edge 158.0.4370.45 | Production-published InteractiveServer | 21/21 | PASS |

Assertions include five real RangeSlider examples and ten independent slider nodes; dependent ARIA names/bounds; Disabled tab order; Medium and Small hit-target geometry; custom 36px ThumbSize; keyboard stepping, PageUp/End/Home; track click and drag clamp without endpoint identity swap; decimal Step; RTL and vertical behavior; Chromium accessibility tree; browser-emulated Forced Colors; dark-theme resolved styling; 360px reflow; packaged JS module loading; and absence of browser runtime/console/network errors.

Machine-readable JSON reports and screenshots retained for these four final runs:

- BLUENT-RANGESLIDER-Chrome-WebAssembly-2026-11-30T09-30-01-840Z.*
- BLUENT-RANGESLIDER-Edge-WebAssembly-2026-11-30T09-30-24-617Z.*
- BLUENT-RANGESLIDER-Chrome-InteractiveServer-2026-11-30T09-31-20-630Z.*
- BLUENT-RANGESLIDER-Edge-InteractiveServer-2026-11-30T09-31-47-595Z.*

Older exploratory and red/false-positive runs were removed; the retained four are the final 21/21 runs.

## Explicitly unverified

Browser-emulated Forced Colors is not native Windows High Contrast/Contrast Themes. Native OS contrast, spoken Narrator, NVDA, VoiceOver, touch assistive technology, independent pixel-parity certification, blanket WCAG conformance and third-party Fluent certification are not claimed. The wider #421 Component Lab ledger remains representative-only; this dedicated matrix does not complete all 66 families.

## Release boundary

This is unreleased bluent-v3 work. No stable 2.x source/package, Dev, main, NuGet publication or deployment is modified by #443.
