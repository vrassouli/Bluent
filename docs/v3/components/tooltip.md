# Tooltip — Bluent v3

Issue: [#456](https://github.com/vrassouli/Bluent/issues/456)
Package: `Bluent.UI`
Namespace: `Bluent.UI.Components`
Status: unreleased v3 development

## Purpose

Tooltip provides short, non-interactive contextual help for an existing Bluent component. It is an inherited capability, not a consumer-facing `<Tooltip>` component. Attach the tooltip parameters to the Bluent component that owns the trigger.

Use `Popover` when the surface contains links, buttons, inputs, or any other interactive content.

## Setup and usage

Register Bluent services and render the shared containers once in the interactive application shell:

```csharp
builder.Services.AddBluentUI();
```

```razor
<Containers />
```

A text tooltip:

```razor
<Button Text="Save"
        Tooltip="Save changes"
        TooltipPlacement="Placement.Bottom" />
```

A content-fragment tooltip:

```razor
<Button Text="More information" DisplayTooltipArrow>
    <TooltipContent>
        <span>Review the <strong>details</strong> before saving.</span>
    </TooltipContent>
</Button>
```

`TooltipContent` takes precedence over `Tooltip` when both are supplied. Keep the content informational and non-interactive.

## Inherited public API

All five parameters are declared by `BluentUiComponentBase` and inherited by its component descendants.

| Parameter | Type | Default | Description |
|---|---|---|---|
| `Tooltip` | `string?` | `null` | Plain-text help content. |
| `TooltipContent` | `RenderFragment?` | `null` | Rich, non-interactive content fragment. Takes precedence over `Tooltip`. |
| `TooltipPlacement` | `Placement` | `Top` | Requested surface placement. |
| `TooltipAppearance` | `PopoverAppearance` | `Default` | Existing Popover surface appearance. |
| `DisplayTooltipArrow` | `bool` | `false` | Shows a decorative arrow. |

### Placement

All existing values remain available: `Top`, `Bottom`, `Left`, `Right`, `TopStart`, `TopEnd`, `RightStart`, `RightEnd`, `BottomStart`, `BottomEnd`, `LeftStart`, and `LeftEnd`.

Placement is a request to the shared Floating UI positioning layer. It may flip or shift the rendered surface to keep it within the visible viewport. Start and End are logical alignments; Left and Right remain physical directions.

### Appearance

Tooltip uses the existing `PopoverAppearance` values: `Default`, `Brand`, and `Inverted`. The surface continues to use the shared Bluent Popover appearance classes and the active theme's source tokens; Tooltip does not introduce a separate theme API.

## Interaction

- Pointer enter on the trigger shows the tooltip.
- Keyboard focus on the trigger shows the tooltip.
- Leaving the trigger schedules dismissal after a short hand-off interval. Entering the surface cancels that dismissal so the pointer can travel from trigger to tooltip.
- Leaving both trigger and surface dismisses it.
- Blur dismisses a focus-opened tooltip.
- Escape dismisses the active tooltip without moving focus away from the trigger.
- The surface is not a tab stop and does not implement a focus trap or interactive-content keyboard model.

The tooltip registration tracks the inherited parameters. Changing text, content, placement, appearance or arrow while the trigger remains mounted replaces the prior registration. Removing the tooltip content destroys the registration. Component disposal removes the associated service and browser listeners.

There is no standalone public Tooltip delay, touch long-press, click-to-pin, or interactive-content API.

## Accessibility

A visible surface renders `role="tooltip"`. While it is visible, the trigger's `aria-describedby` contains the generated surface ID. When the surface closes or is destroyed, the generated ID reference is removed while pre-existing description IDs are retained. The arrow is decorative and uses `aria-hidden="true"`.

The trigger remains responsible for its accessible name and native keyboard semantics. A tooltip is supplemental help and must not be the only source of an essential instruction. Do not put focusable descendants in `TooltipContent`; use Popover for interactive surfaces.

Chromium accessibility-tree checks and browser keyboard checks are separate from spoken NVDA, Narrator and VoiceOver sessions. Do not infer screen-reader speech certification from the presence of the ARIA role or ID reference.

## Layout, theme and motion

The tooltip surface has a component-local maximum width of 240px, constrained by the viewport, and wraps long content. This is a CSS behavior, not a new public parameter. The existing z-index, spacing, radius, typography and shadow roles are retained. The arrow inherits the surface background.

The surface uses the active Bluent Light/Dark appearance styles. Reduced-motion preferences disable its transition. The browser positioning layer owns viewport collision handling; the surface is rendered through the shared container rather than clipped into the trigger's local layout.

### Placement-aware entrance motion — Issue #656

Tooltip opening waits for the current Floating UI positioning result before revealing the surface. The final coordinates are committed first; then the resolved physical placement (after flip/shift) selects the directional entrance offset and matching transform-origin. Only opacity and transform are animated. Left and top are never interpolated from the surface's initial viewport origin.

The existing 6/5 anchor offsets and all 12 requested placements remain unchanged. Start/end transform alignment follows the trigger's computed LTR/RTL direction. A superseded or detached positioning request cannot overwrite a newer placement. Ordinary Popovers retain their existing non-awaited opening lifecycle.

The shared Popover host also accounts for browser event ordering: pointerenter precedes the corresponding pointermove. The first real mouse/pen entry is accepted when its coordinates differ from the last recorded pointer position; a layout/scroll-only enter at unchanged coordinates remains ignored.

See the [Issue #656 motion contract](../design/TOOLTIP-ANIMATION-DESIGN-AND-API-CONTRACT.md) and [Issue #656 browser evidence](../quality/evidence/issue-656/README.md).

## Hosting and limitations

Tooltips depend on the interactive service/container and browser positioning lifecycle. Static SSR markup alone does not demonstrate visible positioning or show/hide behavior. The existing 2.x reference remains authoritative for released Bluent packages; this page describes only the unreleased v3 task branch.

## Design and evidence

- [Tooltip design/API contract — #456](../design/TOOLTIP-DESIGN-AND-API-CONTRACT.md)
- [Tooltip animation design/API contract — #656](../design/TOOLTIP-ANIMATION-DESIGN-AND-API-CONTRACT.md)
- [Issue #656 evidence matrix](../quality/evidence/issue-656/README.md)
- [Figma working board — Tooltip #456](https://www.figma.com/design/JfxkDgSbNr8W0ppUZPQPHc?node-id=184-27)
- Light component set: node `184:14`
- Dark component set: node `185:22`

The Figma file is the repository-authorized fallback because Penpot access was unavailable. The board records the existing public contract and the Fluent 2 mapping. Its task-level review is not an independent human designer signature, pixel-diff certification, native Windows contrast session, or spoken assistive-technology acceptance.

The `/components/tooltips` showcase covers the five inherited parameters, all 12 placement values, all three appearances, text and fragment content, arrow on/off, live configuration changes, keyboard/pointer behavior and RTL examples. Build, automated tests, browser runtime, native OS and spoken assistive-technology results are tracked separately in Issue #456 and its pull request.
