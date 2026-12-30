# Tooltip v3 — Design and API Contract

Issue: [#456](https://github.com/vrassouli/Bluent/issues/456)
Epic: [#416](https://github.com/vrassouli/Bluent/issues/416)
Status: task-specific delegated design review; implementation evidence tracked by #456
Release boundary: `bluent-v3` only; unreleased

## Design provenance

Penpot access was unavailable for this session, so the repository-approved Figma fallback was used in the existing Bluent v3 working file:

- File: [Bluent v3 working design](https://www.figma.com/design/JfxkDgSbNr8W0ppUZPQPHc)
- Design board: [Tooltip anatomy, states and interaction — node 184:27](https://www.figma.com/design/JfxkDgSbNr8W0ppUZPQPHc?node-id=184-27)
- Light component set: node `184:14`
- Dark component set: node `185:22`
- Working page: node `26:2`

The board and component sets are editable. They were technically reviewed under the maintainer's explicit task-level delegation. This is not an independent human designer signature, pixel-diff acceptance, native Windows contrast session, or spoken screen-reader certification.

The file currently limits each variable collection to one mode. Light and Dark source-token previews are therefore stored as separate collections instead of presenting a false two-mode collection. Roboto is a temporary canvas preview because Segoe UI is unavailable in this file; this does not change the production font contract.

## Fluent 2 mapping

The component follows the Fluent 2 Tooltip pattern for short, transient, non-interactive help attached to a trigger. The Bluent-specific API and shared Popover infrastructure remain authoritative.

| Fluent intent | Bluent v3 decision |
|---|---|
| Neutral tooltip | `PopoverAppearance.Default` |
| Brand tooltip | `PopoverAppearance.Brand` |
| Inverted tooltip | `PopoverAppearance.Inverted` |
| Placement | Retain all 12 existing `Placement` enum values and shared Floating UI positioning |
| Content | Retain inherited `Tooltip` and `TooltipContent`; no standalone wrapper |
| Arrow | Retain `DisplayTooltipArrow`; decorative only |
| Trigger lifecycle | Pointer enter and keyboard focus show; pointer leave and blur hide |
| Dismissal | Escape hides without moving focus from the trigger |
| Accessible description | The visible tooltip surface is `role=tooltip`; its generated ID is temporarily added to trigger `aria-describedby` |

## Public API — preserve without expansion

`BluentUiComponentBase` continues to own the five inherited parameters:

| Parameter | Type | Default |
|---|---|---|
| `Tooltip` | `string?` | `null` |
| `TooltipContent` | `RenderFragment?` | `null` |
| `TooltipPlacement` | `Placement` | `Top` |
| `TooltipAppearance` | `PopoverAppearance` | `Default` |
| `DisplayTooltipArrow` | `bool` | `false` |

`TooltipContent` wins over `Tooltip`. Do not add a standalone `<Tooltip>` component, public size, delay, touch, click-to-pin, focus, visibility or interaction parameters. Do not change the enum values or the shared Popover API. Rich fragments must remain informational; consumers needing an interactive surface use Popover.

## Layout and tokens

The tooltip keeps the existing Bluent source roles for surface appearance, z-index, spacing, radius, typography and shadow. The component-local CSS adds:
- a 240px maximum width constrained by the viewport;
- ordinary wrapping for long content;
- pointer interaction on the surface so the pointer can cross from trigger to tooltip;
- a decorative arrow inheriting the surface background;
- reduced-motion transition suppression.

This width cap is styling only and is not exposed as a new public parameter. Appearance colors remain owned by the shared Popover classes and active theme, not a Tooltip-specific token namespace.

## Interaction and lifecycle contract

1. Pointer enter or keyboard focus on the trigger requests the Tooltip surface.
2. On pointer leave, Tooltip waits 120ms before hiding. Pointer enter on the surface cancels the pending hide; leaving the surface schedules the same dismissal.
3. Blur hides immediately. Escape dismisses the active Tooltip without restoring focus to a trigger that may no longer be the active focus target.
4. The visible surface's ID is appended to the trigger's existing `aria-describedby` token list. Closing, re-registering, destruction and disposal remove only the Tooltip-owned token and preserve other description IDs.
5. Text/content/placement/appearance/arrow changes replace the registration. Removing the content unregisters it. Component disposal destroys the trigger registration.
6. All Tooltip-specific behavior is marked by an internal serialized setting flag. Ordinary Popovers continue through their existing behavior paths.

## Responsive, RTL and quality coverage

- All 12 placement values are represented in the design board and live showcase.
- Start/End are logical alignments; Left/Right remain physical directions.
- The surface wraps within a viewport-constrained width and relies on Floating UI for flip/shift collision handling.
- Light and Dark appearance examples are represented. Forced-colors and reduced-motion behavior are implementation-level verification requirements, not proof of native OS acceptance.
- The demo includes text and content-fragment triggers, all three appearances, arrow on/off, live parameter changes, keyboard/pointer behavior and an RTL section.
- Static SSR is not a substitute for interactive positioning and visibility tests.

## Deliberate exclusions and evidence limits

No touch long-press, click-to-pin, interactive descendants, automatic tooltip naming, focus trap, public delay, public width or new standalone component is introduced. Use Popover for interactive content.

Chromium accessibility-tree output is not spoken NVDA, Narrator or VoiceOver evidence. Browser-emulated forced colors is not a native Windows Contrast Theme session. Screenshots are not pixel-diff certification. The task branch remains unreleased and does not change stable 2.x sources, docs, NuGet packages or deployments.
