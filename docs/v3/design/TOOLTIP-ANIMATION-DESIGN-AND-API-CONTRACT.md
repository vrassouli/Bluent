# Tooltip animation — design and implementation contract

Issue: [#656](https://github.com/vrassouli/Bluent/issues/656)
Epic: [#416](https://github.com/vrassouli/Bluent/issues/416)
Branch: \`v3/issue-656-tooltip-animation\` → \`bluent-v3\`
Release boundary: unreleased v3 only; no public API changes.

## Design provenance

The authoritative editable engineering proposal is in the owned **Bluent v3 Design System** Penpot file:

- File: \`b64f6665-c9ab-80b5-8008-c4ac99d9d000\`
- Page: \`138 · Tooltip placement-aware motion · #656 · DRAFT\`
- Board: \`#656 · Tooltip placement origin & entrance motion · ENGINEERING DRAFT\`
- Board node: \`7a328fe9-730b-808a-8009-2021bbcbc6f7\`

The board shows the five-step open sequence and all four physical sides. It is an AI-authored editable engineering proposal, not independent human design sign-off or pixel-diff acceptance.

## Motion contract

1. Obtain the current trigger and surface.
2. Run Floating UI \`computePosition\` with the existing requested placement, offset and collision middleware.
3. Discard the result if a newer request superseded it, the trigger/surface disconnected, or the Popover was disposed.
4. Commit the resolved \`left\` and \`top\` coordinates before the Tooltip becomes visible.
5. Apply the resolved physical placement class (including \`-start\` / \`-end\`) and matching transform origin.
6. Establish the initial transform, then reveal using opacity and transform only.

The surface must never interpolate \`left\` or \`top\` from its initial \`0,0\` origin. Existing 6/5 anchor offsets remain unchanged. The Tooltip-specific open path waits for positioning; ordinary Popovers retain their existing non-awaited opening lifecycle.

Directional entrance offsets remain attached to the trigger-facing edge:

| Resolved side | Initial transform | Transform origin |
| --- | --- | --- |
| Top | \`translateY(+10px)\` | bottom, aligned to resolved inline alignment |
| Right | \`translateX(-10px)\` | left, aligned to resolved block alignment |
| Bottom | \`translateY(-10px)\` | top, aligned to resolved inline alignment |
| Left | \`translateX(+10px)\` | right, aligned to resolved block alignment |

For logical start/end, the horizontal origin follows computed trigger direction (LTR/RTL). The final resolved physical side comes from Floating UI after flip/shift.

## Pointer-entry ordering

The browser dispatches \`pointerenter\` before the \`pointermove\` associated with the same physical movement. A guard that only trusts the most recent \`pointermove\` can therefore reject the first genuine hover. The global Popover host records pointer coordinates and accepts the preceding \`pointerenter\` target only when those coordinates differ from the last real pointer move. A layout/scroll-only enter at unchanged coordinates remains ignored. Pointer listeners are removed on disposal.

## CSS and accessibility

- Transition only \`opacity, transform\`; do not transition layout coordinates.
- Preserve reduced-motion and forced-colors styles.
- Keep the existing \`role="tooltip"\`, \`aria-describedby\` ownership and preservation of pre-existing description tokens.
- Keep the arrow decorative (\`aria-hidden="true"\`).
- Do not add a focus stop, interactive descendants, public parameter, or standalone Tooltip API.

## Compatibility

This issue changes only internal browser lifecycle/motion behavior. It adds no consumer-facing parameter or enum value. Shared Popover positioning still serves non-Tooltip overlays; the opening sequence for ordinary Popovers remains unchanged.
