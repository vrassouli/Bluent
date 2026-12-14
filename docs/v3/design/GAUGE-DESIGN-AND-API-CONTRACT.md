# Gauge — design and API contract (#487)

> **Status: engineering design proposal / DRAFT.** This is an editable source-owned design artifact and a documented contract proposal. It is not a maintainer sign-off, human designer signature, pixel-diff result, or final implementation-parity acceptance.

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

- The SVG is contained by a host-width responsive frame. Preserve intrinsic aspect ratio and do not overflow the host at 320px.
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
- Browser accessibility-tree observations are not spoken Narrator/NVDA/VoiceOver verification.

## Lifecycle and configuration contract

The third-party `svg-gauge` dependency exposes value changes but no live options setter. A change to range, geometry, display, CSS classes, ViewBox, or threshold colors therefore rebuilds only the adapter-owned SVG subtree. The Blazor host identity, host attributes and accessible name remain stable. Value-only changes reuse the existing SVG object and animate only when allowed.

Normalize finite values to Min/Max before applying them to both SVG and FormatValue; the host aria-valuenow, aria-valuetext and visible SVG text must agree without mutating the caller model. Validate StartAngle > EndAngle, as required by the existing SVG dependency, and ignore unsupported CSS stroke colors, falling back to defaults if none remain.

The JS adapter must own and deterministically release its MutationObserver, media-query subscriptions and pending asynchronous label work. A stale formatter response must never update a newer value or a disposed component. JS/.NET/module references are released during component disposal.

## Source and design review status

Three editable boards were created on the correct Page 95 in the owned Bluent v3 Penpot file. They cover anatomy and the existing API, parameter synchronization, Light/Dark/Forced Colors, threshold colors, responsive sizing, host meter semantics, the read-only interaction boundary, asynchronous formatting and deterministic disposal. PNG exports of all three boards were inspected and text-overflow/clipping issues in the API, threshold note, semantics specimen and lifecycle copy were corrected. The boards remain DRAFT: this is not an independent human designer signature, pixel-diff certification or maintainer sign-off; full live browser-to-board pixel parity and a human designer/maintainer decision remain outstanding.
