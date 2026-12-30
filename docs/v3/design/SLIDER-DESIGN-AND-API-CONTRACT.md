# Slider — design and API contract (#442)

> **Delegated task decision record, 2026-11-29.** This contract is scoped to Slider #442 on v3/issue-442-slider. It records the agent-executed design and engineering review under the user's instruction to continue the task. It is not independent human/third-party sign-off, global #418 token approval, native OS/AT certification or release authorization.

## Design provenance

- Product-owned Penpot file: **Bluent v3 Design System**, b64f6665-c9ab-80b5-8008-c4ac99d9d000
- Page: 65 · Slider · Fluent design decision & contract · #442, 8067d431-800c-8049-8009-0528027ab60a
- Slider board: 8067d431-800c-8049-8009-052802a74cad
- Board title: #442 · Slider · source-backed API, states, sizes & orientations · AI REVIEWED
- Related upstream reference: Fluent 2 Slider usage guidance; pinned @fluentui/web-components@3.1.3 fluent-slider and fluent-slider-label; related Fluent UI React Slider API.
- The pinned Web Components version contains no separate RangeSlider. Bluent RangeSlider remains separately scoped to #443.

## Anatomy and state matrix

| Element/state | Contract |
| --- | --- |
| Root | Bluent component root; receives Id, Class, Style and unmatched caller attributes. |
| Label | Optional visible label, associated with the focusable slider thumb. If omitted, caller supplies aria-label or aria-labelledby. |
| Pointer target | The .control owns pointer geometry; 32px minimum height for Medium and 24px minimum width for vertical Small. A larger custom ThumbSize expands the target. |
| Selected segment | Tracks normalized current progress and respects horizontal RTL or vertical orientation. |
| Thumb | The 20px Medium / 16px Small (or explicit ThumbSize) focusable .thumb[role=slider]; receives range/current-value ARIA. |
| Current value | Optional visible output (ShowValue) and optional spoken text (ValueText). |
| Size | Medium (20px thumb) or Small (16px thumb); explicit ThumbSize overrides the preset. |
| Orientation | Horizontal (default) or Vertical; vertical Max is at the top. |
| Disabled | No value changes; thumb is not in sequential Tab order. |
| Focus | Visible keyboard focus outline on the thumb. |
| Forced Colors | CanvasText rail, Highlight selected segment, Canvas thumb and solid contrast boundary. |
| Reduced motion | No transition/animation duration within the Slider subtree. |
| RTL | Horizontal Min is at inline-start; left/right keys follow physical thumb movement. |

## Public API decision

Keep the existing source-backed typed contract Min, Max, Value, ValueChanged and ThumbSize. The #442 implementation exposes these additional direct parameters:

- Step: nullable, default null; positive finite when supplied. Null means continuous pointer input and one-unit keyboard input. When supplied, pointer and keyboard snap/increment from Min.
- Disabled: boolean, default false.
- Label: optional visible associated label.
- ValueText: optional aria-valuetext.
- ShowValue: visual value output, default false.
- Orientation: shared Orientation enum, default Horizontal.
- Size: SliderSize enum, default Medium.

The rendered control is a custom .bui-slider > .control > .rail/.fill + .thumb[role=slider] structure, not a native input type=range or hidden form field. The .control is the actual pointer target. The common Bluent component base continues to supply inherited Id, Class, Style, unmatched attributes and base lifecycle/disposal. The component is not InputBase<TValue> and does not claim ValueExpression, EditContext validation, BindValueEvent or native form-name integration.

## Behavior decisions

### Numeric bounds and step

- Default interval is 0–100.
- Min and Max must be finite and Min < Max.
- A supplied Step must be finite and > 0.
- Bound/display/ARIA values are clamped to the interval. A parent-owned out-of-range value is not rewritten at render time.
- Step snapping is measured from Min, then clamped to the inclusive interval.
- With no bound Value, the initial display and first keyboard movement both start at Min (including non-zero Min).
- The generic control reuses the numeric type semantics established by NumericFieldValuePipeline.

### Pointer geometry and lifecycle

- Use PointerEventArgs.ClientX/ClientY, not ScreenX/ScreenY, because getBoundingClientRect() is viewport-relative.
- Subtract the matching rectangle's Left (horizontal) or Bottom (vertical), account for half the thumb size, normalize by usable track length, guard degenerate geometry and clamp to [0,1].
- In horizontal RTL, reverse the normalized fraction.
- Read computed direction from the actual control element, including again when processing a keyboard event so a runtime dir change does not leave stale direction state.
- Shared DOM pointer handlers handle move, up and cancel; the component unregisters both handlers on completion/disposal.
- The Slider-specific JS module only suppresses native scrolling for the keys owned by the slider. It removes its listener and disposes both JS references on component teardown.

### Keyboard contract

| Key | Horizontal LTR | Horizontal RTL | Vertical |
| --- | --- | --- | --- |
| ArrowRight | Increase | Decrease | — |
| ArrowLeft | Decrease | Increase | — |
| ArrowUp | Increase | Increase | Increase |
| ArrowDown | Decrease | Decrease | Decrease |
| Home | Min | Min | Min |
| End | Max | Max | Max |

PageUp/PageDown, Shift acceleration and marks are deliberately omitted from #442.

## Fluent 2 crosswalk and deliberate differences

Fluent 2 Slider guidance describes continuous and discrete values, track/thumb interaction, keyboard/pointer/touch use, horizontal/vertical arrangements, a descriptive label and perceivable current-value context. Fluent React documents Medium/Small sizing and controlled value/onChange usage. Fluent Web Components exposes the fluent-slider and fluent-slider-label elements. Bluent follows the single-value interaction anatomy and uses system colors in Forced Colors, but remains a Blazor component with a generic numeric Value/ValueChanged binding contract.

This is not DOM or API identity with Fluent React/Web Components. The following remain intentionally out of scope: two-thumb range selection, marks/mark labels, tooltip slot, acceleration keys, hidden form input, and a React/Web Component custom-element wrapper. No one-to-one Fluent RangeSlider is claimed; the Bluent two-thumb component remains #443.

## Decision boundaries

- Do not consume draft #418 token aliases from this component.
- Do not infer native Windows Contrast Themes or screen-reader acceptance from Chromium media emulation/AX tree results.
- Do not infer pixel-perfect Fluent parity from the captured PNGs; no approved pixel-diff baseline exists.
- Treat this Penpot update as delegated task-specific design/API reconciliation. Its board label AI REVIEWED · TASK ACCEPTED records the maintainer-delegated review for #442; it is not independent third-party certification or global #418 foundation approval.
- Keep this task isolated to bluent-v3; no Dev, main, stable 2.x or NuGet publication.

## Browser evidence

Current source matrix: Chrome/Edge × WebAssembly/production-published InteractiveServer, **26 checks per cell / 104 total**. This includes 32px Medium and 24px Small pointer-target assertions and Chromium AX description resolution for Audio balance. Reports and screenshots: docs/v3/quality/evidence/BLUENT-SLIDER-*. Exact commands:

    pwsh -NoProfile -ExecutionPolicy Bypass -File scripts/quality/run_v3_slider.ps1 -Mode WebAssembly -Browser Chrome
    pwsh -NoProfile -ExecutionPolicy Bypass -File scripts/quality/run_v3_slider.ps1 -Mode Server -Browser Chrome
    pwsh -NoProfile -ExecutionPolicy Bypass -File scripts/quality/run_v3_slider.ps1 -Mode WebAssembly -Browser Edge
    pwsh -NoProfile -ExecutionPolicy Bypass -File scripts/quality/run_v3_slider.ps1 -Mode Server -Browser Edge

The production-published Server runs exercise the separate /compatibility/sliders-server InteractiveServer route. They do not merely test the WebAssembly app with a different URL.
