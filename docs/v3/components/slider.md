# Slider — v3 implementation record (#442)

> **Merged into bluent-v3 via PR #577 on 2026-11-30; unreleased.** This page describes the v3 Slider implementation. The existing [2.x Slider reference](../../components/slider.md) remains authoritative for released packages. This is not a stable v3 NuGet API or an assertion of independent design, native OS accessibility, or Fluent pixel-parity approval.

## Source of truth

- Issue: [#442 — Slider](https://github.com/vrassouli/Bluent/issues/442)
- Merge: PR #577; merge commit 0df020e526c8d16373f0bb6c72da03cc6c7febfd on bluent-v3
- Implementation: src/Bluent.UI/Components/SliderComponent/Slider.razor and Slider.razor.cs
- Styles: src/Bluent.UI/Styles/Components/_slider.scss; generated package stylesheet: src/Bluent.UI/wwwroot/bluent.ui.components.min.css
- Browser interop: src/Bluent.UI.Scripts/src/DomHelper/DomHelper.ts; Slider keyboard listener: src/Bluent.UI/wwwroot/bluent.ui.slider.js
- WASM showcase: /components/sliders
- Published InteractiveServer fixture: /compatibility/sliders-server
- Focused renderer tests: tests/RegexSampleGeneratorTest/SliderRenderSemanticsTests.cs
- Browser runner/probe: scripts/quality/run_v3_slider.ps1, scripts/quality/probe_v3_slider.mjs
- Design file: **Bluent v3 Design System**, Penpot file b64f6665-c9ab-80b5-8008-c4ac99d9d000; page 65 · Slider · Fluent design decision & contract (8067d431-800c-8049-8009-0528027ab60a); Slider board (8067d431-800c-8049-8009-052802a74cad).
- Design/API decisions: [Slider design and API contract](../design/SLIDER-DESIGN-AND-API-CONTRACT.md)
- Migration impact: [M29](../design/MIGRATION-IMPACT-LEDGER.md)
- Task handoff: [Bluent v3 Slider Skill](../../../.agents/skills/bluent-v3-slider/SKILL.md)

## Purpose and Fluent 2 crosswalk

Slider is a single-value control for selecting an approximate numeric value within a bounded interval. Fluent 2 guidance describes continuous and stepped sliders, pointer/touch/keyboard interaction, horizontal and vertical layouts, a meaningful label, and readable min/max/current-value context. Bluent implements the same basic anatomy with a native Blazor component and a generic numeric binding contract.

The pinned @fluentui/web-components@3.1.3 reference exposes fluent-slider and fluent-slider-label; the corresponding package snapshot does not expose a separate fluent-range-slider. The upstream React Slider is a related but distinct API. Bluent's generic TValue, @bind-Value contract, SliderSize/Orientation enums and ValueText parameter are deliberate Blazor API choices, not a claim of DOM/API identity with the React or Web Components implementations.

The separate Bluent RangeSlider is not implemented or accepted by #442. Its two-thumb contract remains in #443. Tick marks, labelled marks, tooltip slots, hidden form inputs and multi-thumb behavior are also outside this single-value component's API.

## Public API

Namespace: Bluent.UI.Components. The component is Slider<TValue> and uses the numeric type support shared with NumericFieldValuePipeline.

| Parameter | Type | Default | Contract |
| --- | --- | --- | --- |
| Min | TValue? | 0 | Inclusive minimum. Must be finite and less than Max. |
| Max | TValue? | 100 | Inclusive maximum. Must be finite and greater than Min. |
| Value | TValue? | Min when omitted | Controlled/current value. Its visible and ARIA representation is clamped to the configured interval. |
| ValueChanged | EventCallback<TValue?> | default callback | Receives the updated typed value; supports @bind-Value. |
| Step | TValue? | null | When supplied, must be positive and finite; pointer input snaps from Min and keyboard uses the same increment. When omitted, pointer input is continuous and keyboard changes by one numeric unit. |
| Orientation | Orientation | Horizontal | Horizontal or Vertical. |
| Size | SliderSize | Medium | Medium or Small. |
| ThumbSize | int? | derived from Size | Explicit thumb width/height in CSS pixels; must be greater than zero. Defaults are 20px for Medium and 16px for Small. |
| Disabled | bool | false | Prevents pointer and keyboard changes and removes the thumb from sequential keyboard navigation. |
| Label | string? | null | Renders a visible label and associates it with the thumb. |
| ValueText | string? | null | Supplies aria-valuetext when the numeric value needs a human-readable representation or unit. |
| ShowValue | bool | false | Renders a visual current-value output adjacent to the control. It is hidden from the accessibility tree to avoid repeating the thumb's value. |

The component also inherits the common Bluent component members such as Id, Class, Style, and unmatched HTML attributes. When Label is absent, provide aria-label or aria-labelledby on the component. aria-describedby is forwarded to the slider thumb.

Slider is not an InputBase<TValue> field and does not claim EditContext, validation-message, form-name or native form-submission integration. It publishes its typed ValueChanged callback and ARIA range semantics only.

### Defaults and boundary behavior

- If Min and Max are omitted, the range is 0 through 100.
- If Value is omitted, the rendered value begins at Min; the first keyboard increment starts from that same minimum rather than the CLR default for TValue.
- A value outside the configured interval is clamped for display, progress and ARIA. The component does not silently rewrite a parent-owned value merely because parameters were rendered.
- Min, Max, Value and a supplied Step must be finite. Min must be strictly less than Max; Step must be greater than zero.
- Stepped pointer values are rounded to the nearest step measured from Min and clamped back to the inclusive interval.
- ThumbSize is a pixel measurement. Size supplies the default thumb size only when ThumbSize is not explicitly supplied.


## Complete public surface and dependencies

### Numeric TValue support

TValue may be any numeric CLR type accepted by NumericFieldValuePipeline, including nullable forms: sbyte, byte, short, ushort, int, uint, long, ulong, float, double and decimal. It is not a string-valued control. ValueChanged is the only consumer-facing component callback/event.

### Complete component-owned API

| Public member | Kind | Contract |
| --- | --- | --- |
| Min | Parameter | Inclusive lower bound; default 0. |
| Max | Parameter | Inclusive upper bound; default 100. |
| Value | Parameter | Current typed value; when omitted, the control begins at Min. |
| ValueChanged | Parameter/callback | EventCallback<TValue?>; supports @bind-Value. |
| Step | Parameter | Nullable typed increment; null keeps pointer input continuous and keyboard increment at one numeric unit. |
| Orientation | Parameter/enum | Shared Orientation.Horizontal or Orientation.Vertical. |
| Size | Parameter/enum | SliderSize.Medium or SliderSize.Small. |
| ThumbSize | Parameter | Optional explicit thumb size in CSS pixels. |
| Disabled | Parameter | Disabled visual/interaction state. |
| Label | Parameter | Optional rendered label and accessible-name association. |
| ValueText | Parameter | Optional readable ARIA value text. |
| ShowValue | Parameter | Optional visual output; not announced a second time. |
| Id, Class, Style, unmatched attributes | Inherited | Supplied by BluentUiComponentBase. |
| OnPointerMove, OnPointerUp | Interop callbacks | Internal pointer lifecycle interfaces, not consumer-facing component events. |

There is no ChildContent, marks collection, label slot, tooltip slot, EditContext, validation, native form name or hidden input contract. The rendered anatomy is root → optional label → interaction control → rail → selected segment and focusable thumb, plus optional value output. It is a single-thumb control and does not render caller content inside the rail.

### Services and browser assets

The component injects the existing IDomHelper and IJSRuntime services. IDomHelper supplies GetBoundingClientRectAsync, pointer move registration/unregistration and pointer up registration/unregistration. The component adds no DI registration or new service type. The new static asset wwwroot/bluent.ui.slider.js registers a scoped keydown listener to suppress native scrolling for slider-owned keys; it does not compute or mutate values. The shared DOM helper supplies ClientX/ClientY-aligned rectangle and computed direction data.

### State and variant inventory

| Category | Supported cases |
| --- | --- |
| Orientation | Horizontal default; Vertical |
| Size | Medium default; Small; explicit ThumbSize override |
| Value mode | Unbound at Min; controlled @bind-Value; callback-only ValueChanged |
| Numeric mode | Continuous pointer; stepped integer; stepped decimal; nullable numeric TValue |
| Interaction | Rest; keyboard focus; pointer active/dragging; disabled |
| Direction | LTR; RTL horizontal visual/progress/pointer/keyboard direction |
| Theme | Existing Bluent theme variables; Light/Dark theme consumption |
| Accessibility | Named; labelled-by; described-by; current/min/max; value text; vertical/horizontal semantics |
| System preferences | Browser-emulated Forced Colors; reduced motion |
| Layout | Responsive; 360px viewport checked |
## Interaction and accessibility

The focusable thumb exposes role="slider", aria-valuemin, aria-valuemax, aria-valuenow, optional aria-valuetext, aria-orientation, aria-disabled and the accessible-name relationship.

| Input | Horizontal | Vertical |
| --- | --- | --- |
| ArrowRight / ArrowLeft | Increase / decrease in LTR; reversed in RTL so the thumb follows physical movement | No value change |
| ArrowUp / ArrowDown | Increase / decrease | Increase / decrease |
| Home / End | Set Min / Max | Set Min / Max |

PageUp/PageDown and modifier-based accelerated stepping are intentionally not part of this contract. The thumb is the focus target. Disabled sliders use tabindex="-1" and ignore pointer/keyboard changes.

Pointer input uses viewport-relative ClientX/ClientY with the matching getBoundingClientRect() coordinates. The half-thumb inset is accounted for before normalizing the position; the resulting fraction is clamped to [0, 1]. Degenerate/zero usable track geometry is ignored. Horizontal RTL reverses the fraction and keyboard direction. Vertical sliders put the maximum at the top; ArrowUp increases and ArrowDown decreases.

The control listens to pointer move/up/cancel through the shared DOM helper. The small Slider JS module only prevents native page scrolling for the handled slider keys; Blazor owns value changes. Both the listener and its JS module reference are disposed with the component.

## Visual states and styling

The implementation includes horizontal and vertical layouts, Medium and Small thumbs, visible value output, disabled state and keyboard-visible focus. Styles use the existing theme variables and component-local roles; this component continues using its existing theme variables and does not consume the merged #418 opt-in aliases; no global theme tokens are redefined.

Forced-colors styling uses system CanvasText, Highlight and Canvas colors with a solid rail fallback so the track, selected segment and thumb remain distinguishable when gradients are removed. Reduced-motion preferences disable transition/animation duration for the Slider subtree.

## Verified examples

Controlled binding (Razor):

    <Slider @bind-Value="_volume"
            Min="0"
            Max="100"
            Step="5"
            Label="Volume"
            ShowValue="true"
            ValueText="@($"{_volume} percent")" />

Unbound value that begins at a non-zero minimum:

    <Slider TValue="int"
            Min="10"
            Max="40"
            Label="Starts at Min"
            ValueChanged="OnStartingValueChanged"
            ShowValue="true" />

Vertical, compact slider:

    <Slider @bind-Value="_zoom"
            Min="25"
            Max="200"
            Step="5"
            Orientation="Orientation.Vertical"
            Size="SliderSize.Small"
            Label="Zoom"
            ShowValue="true" />

The runnable showcase contains these examples plus decimal stepping, custom 28px ThumbSize, Disabled and caller-supplied accessible name/description scenarios.

## Validation evidence

Focused HtmlRenderer coverage is **9/9**, including exact `ulong.MaxValue` rendering, full-range `double` interpolation and `decimal` Step snapping across the complete signed decimal interval. The dedicated source-owning browser matrix on the current task source is **104/104**: Chrome/WebAssembly 26/26, Chrome/InteractiveServer 26/26, Edge/WebAssembly 26/26 and Edge/InteractiveServer 26/26. The matrix exercises the bound and unbound non-zero-Min cases, ARIA and accessibility-tree slider roles, pointer and keyboard updates, decimal Step snapping, RTL pointer/keyboard direction, vertical behavior, disabled focus behavior, browser-emulated Forced Colors, Dark theme, mobile viewport fit, static JS asset availability, and absence of unexpected browser console/runtime/application HTTP errors. Each cell retains a JSON report and three PNG captures (Forced Colors, Dark, and mobile Dark) under docs/v3/quality/evidence/BLUENT-SLIDER-*.

The browser matrix also verifies a callback-only unbound slider across an event-only parent re-render (10 → 11 → 12); a newly supplied Value parameter still takes control. Parameter-presence tracking is read from each ParameterView, avoiding stale CLR defaults when optional generic values are omitted.

The Bluent.UI, Demo.Pages and production-published Demo.SSR Release builds have been run with warnings as errors. Full Release solution build passed (0 warnings/errors), full solution tests passed (326/326), and all 13 exact-head hosted CI workflows passed on 7530eda2.

## Explicit evidence limits and remaining acceptance

- Native Windows 11 High Contrast Black and High Contrast White were exercised on the published InteractiveServer page; see [the native/Fluent acceptance checkpoint](../quality/evidence/BLUENT-SLIDER-NATIVE-AND-FLUENT-REVIEW-2026-11-30.md). Browser Forced Colors emulation remains a separate test scope.
- Native Narrator Speech Recap verified the core Slider name, current value, keyboard changes, vertical behavior and disabled state. The earlier Audio balance helper observation is unresolved: the Windows probe checked UIA HelpText (30013), not FullDescription (30159), the property mapped from `aria-describedby`; its automatic Speech Recap omission alone does not establish that the description is unavailable. A fresh Windows check must capture FullDescription and test the on-demand Narrator description interaction. NVDA and VoiceOver were not tested; do not claim full screen-reader certification. See the [standards/UIA mapping crosswalk](../quality/evidence/BLUENT-SLIDER-ARIA-DESCRIPTION-STANDARDS-CROSSWALK-2026-12-21.md).
- A pinned Fluent 3.1.3 card/track pixel comparison is now retained in the evidence directory. It quantifies visual differences and does **not** certify pixel parity or WCAG conformance.
- The Penpot board was reconciled against the shipped DOM/API and marked AI REVIEWED · TASK ACCEPTED after the maintainer delegated project review to the owner and ChatGPT. The task-scoped delegated review is complete; it is not third-party certification.
- The #421 Component Lab entry remains representative_only; this standalone #442 matrix must not be interpreted as acceptance of all Lab scenarios or all v3 families.
- #418 D1–D5 is complete; per-component migration of its opt-in aliases is separate. Broader Component Lab/quality work under #421/#425 remains distinct.
- RangeSlider and its two-thumb keyboard/pointer/collision/RTL contract are issue #443, not #442.

No stable package, NuGet release, Dev/main merge or 2.x asset change is made by this task.
