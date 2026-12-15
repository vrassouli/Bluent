# Gauge — design and API contract (#487)

> **Status: AI REVIEWED · DESIGN ACCEPTED (DELEGATED), 2026-12-15.** The three editable Page 95 boards were re-exported and reviewed against the implementation, then renamed and relabelled to show delegated design acceptance. A named Penpot version was saved: Gauge #487 — AI reviewed design accepted (delegated), 2026-12-15 (revision 1314). This is AI-performed delegated acceptance, not a human designer signature, pixel-diff certification, or release approval.

## Ownership and provenance

- Issue: https://github.com/vrassouli/Bluent/issues/487
- Parent: https://github.com/vrassouli/Bluent/issues/416
- Canonical v3 reference: [Gauge](../components/gauge.md)
- API and asset inventory: [Gauge API/asset inventory](GAUGE-API-ASSET-INVENTORY.md)
- Migration: [M76](MIGRATION-IMPACT-LEDGER.md)
- Evidence: [Issue #487 evidence](../quality/evidence/issue-487/README.md)
- Source package: `src/Bluent.UI.Charts`
- TypeScript: `src/Bluent.UI.Charts.Scripts/src/SvgGauge.ts`
- Demo: `/components/charts`, `DynamicGaugeBuilder.razor`
- Owned Penpot file: **Bluent v3 Design System**, file `b64f6665-c9ab-80b5-8008-c4ac99d9d000`
- Page 95: `1af586cb-2d33-8029-8009-177962d58f87`
- Anatomy / existing API proposal board: `cc9c0965-9d7a-8047-8009-18b31d71ade7`
- Themes / responsive / threshold proposal board: `cc9c0965-9d7a-8047-8009-18b3212c08dd`
- Accessibility / lifecycle proposal board: `cc9c0965-9d7a-8047-8009-18b325cb6e49`

## Product and composition decision

Gauge remains a standalone Bluent SVG extension. It is not Chart.js, it is not nested inside Chart, and it does not gain a dataset/data-table API. The existing public parameter surface is preserved exactly. The component is a read-only measurement display: no slider role, keyboard editing model, drag handle, or selection behavior is added.

## API contract

Retain the existing direct public parameters:

`Value`, `Min`, `Max`, `StartAngle`, `EndAngle`, `Radius`, `HideValue`, `DisableAnimation`, `FormatValue`, `Colors`, `GaugeClass`, `DialClass`, `ValueDialClass`, `ValueClass`, and `ViewBox`.

No `ValueChanged` or two-way binding is added. `Value` is display input. Inherited `Id`, `Class`, `Style`, and `AdditionalAttributes` remain the host-element integration surface.

## Visual contract

- The default dial spans 270° from 135° to 45°. A 72% value occupies 194.4° of that arc, not 72% of a full circle. The SVG track/value strokes use 9 viewBox units; the value arc uses a round cap. The geometry scales with the SVG viewBox and host while preserving the designed stroke ratio.
- The neutral track and value text use `--colorNeutralStroke2`, `--colorNeutralForeground1`, and `--fontFamilyBase`.
- Default threshold colors use the existing Fluent palette variables for Green, Marigold, DarkOrange and Red. Consumer `Colors` remain authoritative when supplied.
- Do not invent a Gauge-specific global token namespace.
- Light and Dark use the current theme variables. Forced Colors uses CanvasText for the neutral track/text and Highlight for the value arc; preserve the caller threshold map and restore its current threshold after leaving Forced Colors. `prefers-reduced-motion: reduce` always bypasses the animated value update.
- RTL does not reverse range arithmetic or value labels. Direction is inherited from the consumer host.
- `DisableAnimation` remains the only consumer switch for value animation. Respect reduced-motion behavior without introducing new motion parameters.
- Classes and ViewBox remain low-level SVG customization hooks; they are not promoted into new public variant APIs.

## Accessibility contract

- The stable Blazor host is `role="meter"` and owns `aria-valuemin`, `aria-valuemax`, `aria-valuenow`, and the formatted `aria-valuetext`.
- The consumer must name the meter with `aria-label` or `aria-labelledby`.
- The SVG is decorative (`aria-hidden="true"`, `focusable="false"`). It does not create an additional tab stop.
- Gauge is read-only. Do not assign `role="slider"`, do not add keyboard mutation semantics, and do not put interactive controls inside the SVG.
- Consumers provide equivalent text or tabular context for important measurements. Color is never the sole communication channel.
- Native Windows 11 High Contrast was verified with headed Edge against the production-published InteractiveServer fixture (8/8 assertions); NVDA 2026.3.2 Browse Mode and Speech Viewer were verified against the same route (6/6 assertions). Narrator and VoiceOver were not tested.

## Lifecycle and configuration contract

The third-party `svg-gauge` dependency exposes value changes but no live options setter. A change to range, geometry, display, CSS classes, ViewBox, or threshold colors therefore rebuilds only the adapter-owned SVG subtree. The Blazor host identity, host attributes and accessible name remain stable. Value-only changes reuse the existing SVG object and animate only when allowed.

Normalize finite values to Min/Max before applying them to both SVG and FormatValue; the host aria-valuenow, aria-valuetext and visible SVG text must agree without mutating the caller model. Validate StartAngle > EndAngle, as required by the existing SVG dependency, and ignore unsupported CSS stroke colors, falling back to defaults if none remain.

The JS adapter must own and deterministically release its MutationObserver, media-query subscriptions and pending asynchronous label work. A stale formatter response must never update a newer value or a disposed component. JS/.NET/module references are released during component disposal.

## Source and design review status

The three editable boards on the correct Page 95 were re-exported and visually reviewed against the implementation. Each specimen uses the 270° SVG geometry, 72% arc extent, 9-unit stroke and round value cap; Light, Dark, Forced Colors and three responsive specimens use editable SVG paths. The Forced Colors note maps CanvasText to track/text and Highlight to the value arc. The Dispose card copy no longer clips. All three boards and their kicker labels now read AI REVIEWED · DESIGN ACCEPTED (DELEGATED). The Penpot file has a named snapshot at revision 1314 (Gauge #487 — AI reviewed design accepted (delegated), 2026-12-15). No human designer signature, pixel-diff certification, or cross-browser screenshot-diff is claimed.
