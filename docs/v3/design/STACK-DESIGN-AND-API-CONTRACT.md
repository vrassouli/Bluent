# Stack — Fluent 2 design and API contract (#455)

> **Unreleased v3 design/API decision.** On 2026-12-05, the user delegated task-level design/technical approval. The three owned Penpot boards were reviewed against the implementation and bounded browser evidence and accepted for #455. The decision is delegated AI acceptance, not an independent human signature or pixel-diff certification.

## Product intent

Stack is the generic one-dimensional layout primitive in Bluent. It arranges arbitrary child content on a horizontal or vertical flex axis. It should remain visually quiet: no background, border, elevation, padding, selected state, loading state, disabled state or component-owned typography.

The upstream alignment is Fluent 2's use of semantic spacing, theme roles, logical layout and native browser semantics. Stack is a Bluent composition utility, not a one-to-one Fluent Web Component wrapper.

## Source-owned design

- File: `Bluent v3 Design System` (`b64f6665-c9ab-80b5-8008-c4ac99d9d000`)
- Page: `75 · Stack anatomy, layout contract & responsive behavior · #455 · AI APPROVED` (`f0396373-e533-80a1-8009-0cd3592b9655`)
- Anatomy/API board: `f0396373-e533-80a1-8009-0cd3685ee271`
- Spacing/themes/RTL board: `f0396373-e533-80a1-8009-0cd36a55499b`
- API/acceptance board: `f0396373-e533-80a1-8009-0cd48a155ef4`

## Delegated design acceptance — 2026-12-05

Following the user's instruction to perform all work necessary for #455, the three editable Penpot boards were reviewed against the source-derived API, CSS output, interactive showcase and published browser probes. The anatomy/API board, spacing/themes/RTL board and API/acceptance board are labeled **DESIGN APPROVED · AI REVIEW**; the page title is **#455 · AI APPROVED**. The accepted decision covers the generic flex root, physical-axis alignment, additive nullable CSS/token gaps, explicit Reverse vs host RTL, optional wrapping/overflow, host-owned themes/forced-colors, no Stack-owned size/density or interactive state, native child semantics, and conditional Tooltip focusability. No unresolved implementation/design mismatch was found within this scope. This is delegated task-level AI acceptance, not independent human/third-party approval, native OS accessibility certification or automated screenshot pixel-diff.

## Design decisions

1. **Anatomy:** one generic root `div` establishing a flex formatting context; children remain in authored DOM order.
2. **Direction:** horizontal/vertical map to row/column; `Reverse` explicitly chooses the reverse flex direction.
3. **Physical alignment:** preserve `HorizontalAlignment` and `VerticalAlignment`. Their main/cross-axis CSS mapping changes with Orientation, not with locale.
4. **Spacing:** expose independent `HorizontalGap` / `VerticalGap` as nullable CSS values. Theme variables such as `var(--spacingHorizontalM)` are preferred; custom CSS lengths remain possible. Null means no component gap declaration, preserving legacy utility-class behavior.
5. **Wrapping:** opt-in only. The host's available inline size determines line breaks. `Overflow` is a separate explicit container policy.
6. **RTL:** inherit `dir` from the host. Do not reverse the DOM or conflate `Reverse` with RTL.
7. **Themes:** no component-owned surface or color; light/dark/brand/forced-colors are inherited through the host and child components.
8. **Density and size:** no Stack-specific Size or Density parameter. Spacing tokens control gap; host CSS controls dimensions and child sizing.
9. **Semantics:** no generated role, accessible name, roving focus or arrow-key handling. No tab stop by default; add `tabindex="0"` only when inherited Tooltip/TooltipContent is configured, unless the consumer explicitly overrides tabindex. Children retain native semantics and keyboard order.
10. **Tooltip:** preserve the inherited Bluent tooltip contract; no new tooltip API is added.

## API contract

Preserve existing parameters and defaults: `ChildContent`, `Orientation`, `HorizontalAlignment`, `VerticalAlignment`, `Fill`, `Wrap`, `Reverse` and `Overflow`. Add `HorizontalGap` and `VerticalGap` (`string?`, default `null`). Preserve inherited `Id`, `Class`, `Style`, `AdditionalAttributes`, `Tooltip`, `TooltipContent`, `TooltipPlacement`, `TooltipAppearance` and `DisplayTooltipArrow`.

No new event, binding contract, enum member, size/density API, visual appearance or composite keyboard pattern is proposed.

## State and acceptance matrix

| Area | Supported variants / evidence expected | Explicit exclusion |
|---|---|---|
| Orientation | Horizontal / Vertical | Grid or two-dimensional placement |
| Alignment | Start / Center / End / Stretch on both physical axes | New alignment enum values |
| Layout flags | Fill, Wrap, Reverse | Implicit wrap or locale-driven reverse |
| Overflow | Default / Auto / Hidden | Scroll buttons or automatic measurement |
| Spacing | Independent horizontal/vertical gaps using theme vars or CSS lengths | Default gap that overrides legacy classes |
| Themes | Light, dark, brand and browser-emulated forced-colors smoke | Stack-owned color/surface tokens |
| Direction | LTR and RTL host direction | DOM reversal or RTL-specific duplicate API |
| Responsive | Narrow/wide, nested Stack, long content and explicit overflow | A Stack-owned breakpoint system |
| Keyboard | Sequential child focus and native child activation | Default root tab stop, roving focus, arrow-key navigation; a configured inherited Tooltip is the only automatic root tab stop |
| Density/size | Host and child-owned sizing | Stack Size/Density parameter |
| Error/loading/selected/disabled | Not applicable to generic layout | Invented interactive state model |

## Acceptance evidence required

The delegated review decision and final verification are recorded in [Stack #455 review evidence](../quality/evidence/issue-455/STACK-REVIEW-2026-12-05.md).


- Source/API: compiled CLR snapshot and source contract tests include all direct and inherited parameters.
- Renderer: orientation/alignment mapping, flags, overflow, gap merge/absence, class/style/attribute forwarding and no generated role; verify tabindex is absent by default and added only for configured Tooltip.
- Build: Bluent.UI and Demo.Pages Release builds with warnings treated as errors; Sass and CSS bundle generated.
- Browser: Chrome production-published InteractiveServer full showcase and InteractiveWebAssembly Stack probe both hydrate and accept live Orientation/Reverse/Wrap/Overflow changes. At 320px, the full showcase has zero visible elements outside the viewport. Chrome diagnostics are clean after the final reload. Edge is not available in the dedicated MacBook3 browser session and is not claimed as tested.
- Accessibility: HtmlRenderer verifies generic root semantics, no default tab stop, and conditional Tooltip `tabindex=0` with consumer override. Native OS contrast, browser forced-colors, and spoken screen-reader sessions remain separate, unrun gates.
- Design parity: inspect all three owned boards against the real implementation. AI/delegated review is not an independent human signature or pixel-diff certification.

## Compatibility

`StackAlignment.Stretch` is effective on the cross axis via Flexbox default `align-items: stretch`; on the main axis it has no distribution effect because Flexbox has no main-axis stretch mode, so the default start distribution remains. This is retained legacy behavior.

The two gap parameters are additive. Null gap values preserve consumer CSS classes. `bui-stack` and an explicit normal `flex-row` class are added; `min-width:0` allows nested Stack containers to shrink in flex parents. Exact class-string selectors and layouts depending on min-content minimum sizing should be rechecked. Stable 2.x source/packages/assets are not modified.
