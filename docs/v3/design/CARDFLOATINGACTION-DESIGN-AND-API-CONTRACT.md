# CardFloatingAction — design and API contract (#516)

> Editable engineering proposal · delegated AI review in progress · not human designer sign-off or pixel-diff certification.

## Provenance

- Owned file: **Bluent v3 Design System**, file `b64f6665-c9ab-80b5-8008-c4ac99d9d000`.
- Page 117: `a65f3fc3-f6d0-80b7-8009-1c7a97b52148`.
- [Open the Bluent v3 Penpot workspace](https://penpot.matemcp.com/?screen=workspace&team-id=b64f6665-c9ab-80b5-8008-c3c17dfc1705&file-id=b64f6665-c9ab-80b5-8008-c4ac99d9d000&page-id=a65f3fc3-f6d0-80b7-8009-1c7a97b52148).
- Editable boards:
  - **01 · Anatomy & API boundary** — `a65f3fc3-f6d0-80b7-8009-1c7a97d2cd8a`
  - **02 · Parent variants & placement** — `a65f3fc3-f6d0-80b7-8009-1c7a999f93ec`
  - **03 · Interaction, accessibility & responsive** — `a65f3fc3-f6d0-80b7-8009-1c7a9ceef8d3`
  - **04 · Size, orientation & precise offsets** — `a65f3fc3-f6d0-80b7-8009-1c7c042c7e10`

The four boards are editable engineering proposals made in the existing owned Penpot file. Their rendered exports were inspected for geometry and content. They are not an independent designer signature, maintainer visual sign-off or pixel-diff certification. Inter Tight is a preview font choice, not a typography approval.

## Source audit

The current implementation consists of:
- `CardFloatingAction.razor`: one `div` with `AdditionalAttributes`, inherited `Id`, generated class, `Style` and `ChildContent`.
- `CardFloatingAction.razor.cs`: exactly one direct `[Parameter]`, `ChildContent : RenderFragment?`, default null; `GetClasses()` contributes `card-floating-action`.
- `BluentUiComponentBase` / `BluentComponentBase`: inherited common attributes and Tooltip surface.
- `_card.scss`: parent-owned absolute placement and stacking.

No CardFloatingAction-specific defect in the historical #411 audit was found. The historical clickable/selectable non-link semantics finding belongs to parent Card/ActionCard semantics and was addressed in #452; do not transfer that parent defect into this child.

## Decision summary

| Concern | Decision | Owner |
|---|---|---|
| Direct API | Preserve exactly `ChildContent : RenderFragment?`, default null | CardFloatingAction |
| Root output | One plain `div.card-floating-action`; empty fragment remains empty | CardFloatingAction |
| Floating placement | 4px block-start / logical inline-end, z-index 1 | Card |
| Positioning context | Card root; never CardPreview or CardHeader | Card |
| Size | Existing Small/Medium/Large padding (8/12/16px) | Card |
| Appearance | Existing Filled/FilledAlternative/Outline/Subtle | Card |
| Orientation | Existing Vertical/Horizontal | Card |
| Child role/name/state | Caller-supplied native Button/Link and its own accessible name/state | Consumer |
| Root role/focus/keyboard | Static composite group or the single parent action/checkbox/link model | Card |
| Theme/focus/contrast/motion | Existing shared tokens and Card/Button policy; no private child tokens | Card / host |
| RTL | Logical corner mirrors; DOM and keyboard order remain unchanged | Parent CSS / consumer |

## Anatomy and composition

The Card is the positioned surface. CardFloatingAction is a direct child wrapper overlay. Its fragment is emitted in caller order. The child controls remain native interactive elements, and their accessible names are consumer-owned.

A static/composite Card is the correct context when the action fragment contains a button, link or menu trigger. Do not put such descendants inside the active whole-card button, selectable checkbox or anchor. The wrapper itself is not a control or an additional focus target.

## Layout and variants

- Existing Card CSS uses `position: relative` on the Card root.
- The floating slot is `position: absolute`, `z-index: 1`, `inset-block-start: 4px`, `inset-inline-end: 4px`.
- The physical corner resolves to top-right in LTR and top-left in RTL.
- The overlay stays anchored to the root across all parent sizes, appearances and orientations.
- The child has no Size, Appearance, Orientation, Offset, Position, Alignment or Direction parameter.
- The supplied fragment must remain compact enough for the Card's inline size at 320px; responsive wrapping remains host/consumer responsibility.

## State and accessibility matrix

| Scenario | Required behavior | Owner |
|---|---|---|
| Rest | Floating content remains visible; wrapper has no state | Consumer / Card |
| Hover / pressed | Native child control feedback | Button / Link |
| Keyboard focus | Focus-visible ring on child control; normal DOM order | Button / Link |
| Disabled | Native disabled semantics on child control only | Button / Link |
| Touch / coarse pointer | Do not depend on hover-only reveal | Consumer |
| Parent action / selection / link | No nested independent interactive descendants | Card contract |
| Light / Dark / brand | Consume host and parent surface tokens | Card / Button |
| Forced colors | Respect system colors and focus indication through existing parent/child styles | Card / Button |
| Reduced motion | No wrapper animation; existing parent/child motion policy applies | Card / Button |
| RTL / Persian | Logical offset mirrors; source and keyboard order stable | Card / consumer |

## Fluent 2 mapping

Fluent 2's React Card types model `floatingAction` as a div slot on the top-right of a Card and the usage guidance describes it as an additional cue in card compositions. Bluent preserves the existing RenderFragment child API and parent-owned interaction semantics rather than copying React-only focusMode options.

References: [Fluent 2 Card usage](https://fluent2.microsoft.design/components/web/react/core/card/usage/), [upstream Card type](https://github.com/microsoft/fluentui/blob/master/packages/react-components/react-card/library/src/components/Card/Card.types.ts), [upstream Card renderer](https://github.com/microsoft/fluentui/blob/master/packages/react-components/react-card/library/src/components/Card/renderCard.tsx).

## Verification mapping

- Renderer/API tests: one direct parameter, inherited attributes, empty/non-empty output, no child-owned ARIA/focus, fragment order, parent context and variant matrix.
- InteractiveAuto route: `/components/card-floating-actions`.
- Production InteractiveServer route: `/compatibility/card-floating-action-server`.
- Browser matrix: Chrome/Edge × WebAssembly/production InteractiveServer; parent geometry, LTR/RTL, child activation, native disabled state, keyboard focus order, narrow viewport, Light/Dark/brand and forced-colors/reduced-motion emulation.
- Browser emulation, native OS contrast themes and spoken screen-reader testing are separate evidence; do not conflate them.
