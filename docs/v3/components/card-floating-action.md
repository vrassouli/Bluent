# CardFloatingAction — v3 implementation record (#516)

> Unreleased v3 task work on `v3/issue-516-cardfloatingaction`, targeting `bluent-v3`. This is not a released package contract. Existing 2.x Card documentation remains authoritative for released consumers.

## Identity

| Field | Value |
|---|---|
| Package / namespace | Bluent.UI / Bluent.UI.Components |
| Parent family | Card (#452) |
| Source | `src/Bluent.UI/Components/CardComponent/CardFloatingAction.razor` and `.razor.cs` |
| Parent positioning styles | `src/Bluent.UI/Styles/Components/_card.scss` |
| Focused tests | `tests/RegexSampleGeneratorTest/CardFloatingActionRenderTests.cs` |
| InteractiveAuto showcase | `/components/card-floating-actions` |
| Production InteractiveServer probe | `/compatibility/card-floating-action-server` |
| Owned design | Bluent v3 Design System · page 117; see [design/API contract](../design/CARDFLOATINGACTION-DESIGN-AND-API-CONTRACT.md) |

## Public API

CardFloatingAction declares exactly one direct parameter:

| Parameter | Type | Default | Responsibility |
|---|---|---|---|
| ChildContent | RenderFragment? | null | Caller-owned floating content, commonly one or more action controls |

The component inherits the common Bluent UI surface: `Id`, `Class`, `Style`, `AdditionalAttributes`, `Tooltip`, `TooltipContent`, `TooltipPlacement`, `TooltipAppearance` and `DisplayTooltipArrow`. These members are inherited; they are not new CardFloatingAction parameters.

The root remains one plain `div.card-floating-action` around ChildContent. A missing or empty fragment remains an empty wrapper. The component does not generate placeholder content, button/link semantics, a tab stop, callbacks, keyboard handlers, focus management, selection state, or independent ARIA widget state.

## Composition and ownership

CardFloatingAction must be a direct child of Card. It is a positioned content slot, not a standalone surface.

- Card owns the positioning context, overlay offset, z-index, surface, border, radius, shadow, size, appearance, orientation, theme and root interaction semantics.
- CardFloatingAction owns only its wrapper and the caller-provided fragment.
- The current parent rule is `position: absolute; z-index: 1; inset-block-start: 4px; inset-inline-end: 4px`. Logical properties mirror the physical corner in RTL without changing DOM order.
- Parent Card size remains Small/Medium/Large (8/12/16px padding); appearance remains Filled/FilledAlternative/Outline/Subtle; orientation remains Vertical/Horizontal.
- The overlay is anchored to the Card root, not CardPreview or CardHeader. The horizontal preview retains its separate 64 × 64px parent slot.

Use a static/composite Card when the fragment contains an independently operable Button or Link. Never nest interactive descendants inside an active whole-card `OnClick` action, selectable Card, or linked Card. If a child is icon-only, the caller must give the actual Button or Link a meaningful accessible name.

## Accessibility and interaction

CardFloatingAction itself is presentational. It adds no role, tabindex, keyboard behavior, click handler, aria-pressed, aria-disabled, or live region.

- The parent Card exposes its appropriate static/composite group, whole-card action, checkbox, link or disabled-link semantics.
- The descendant native control owns its name, focus ring, disabled state, pointer/keyboard/touch activation and any pressed state.
- Do not rely on hover to reveal the only action; a persistent child control remains discoverable to keyboard and touch users.
- Preserve caller fragment/DOM order. RTL changes logical placement only; it does not reverse sequential focus order.
- Inherited Tooltip members remain available, but the wrapper does not create its own keyboard focus stop. Prefer a focusable descendant Button's Tooltip or the parent Card tooltip when keyboard discoverability is required.

## Themes and responsive behavior

The slot introduces no private color, typography, border, shadow, focus or motion tokens. Its child content consumes the surrounding Card and host tokens for Light, Dark and brand contexts. Parent Card owns disabled, hover, pressed, focus-visible, forced-colors and reduced-motion behavior.

At narrow widths, the host controls the Card width and wrapping. The wrapper remains anchored to the Card root; the consumer must keep the supplied action group compact enough for the card's available inline space. Verify geometry at 320px and in both writing directions.

## Fluent 2 mapping

Fluent 2 exposes a floatingAction slot on Card as a top-right overlay and commonly combines it with selectable-card cues. Bluent retains the consumer-owned RenderFragment model and logical top/end placement while preserving its existing parent-owned Card interaction contract. React-specific focusMode or selection behavior is not copied into this child.

References: [Fluent 2 Card usage](https://fluent2.microsoft.design/components/web/react/core/card/usage/), [Fluent UI React Card types](https://github.com/microsoft/fluentui/blob/master/packages/react-components/react-card/library/src/components/Card/Card.types.ts), [Fluent UI React Card rendering](https://github.com/microsoft/fluentui/blob/master/packages/react-components/react-card/library/src/components/Card/renderCard.tsx).

## Migration and compatibility

M94 is additive documentation, design discovery, renderer tests and showcase coverage. CardFloatingAction keeps its existing one-parameter CLR API; no enum, JavaScript module, localization resource, design token, package dependency or package ID is added.

All changes remain on the isolated v3 task branch and integrate into `bluent-v3` only. Existing 2.x source, documentation, assets, stable branches, NuGet packages, tags and deployments remain untouched.

## Acceptance status

See [Issue #516 evidence](../quality/evidence/issue-516/README.md) and the [delegated AI review record](../quality/reviews/issue-516.md). The item must not move to Review until the exact-head local/browser/hosted evidence and source-to-design parity are recorded.
