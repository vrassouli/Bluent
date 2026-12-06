# Overlay — design and API contract (#458)

**Status:** source-aligned design study; implementation in progress; unreleased.

## Design source

Penpot was unavailable, so the repository-approved Figma fallback was used in the existing Bluent v3 working file (not the read-only Microsoft Fluent community kit):

- File: [Bluent v3 working file](https://www.figma.com/design/JfxkDgSbNr8W0ppUZPQPHc)
- Existing working page: `14:2` — `01 · CSS & token decision matrix (#417)`
- Design board: `210:155` — `Overlay #458 · source-aligned design review board`
- Component set: `209:170` — `Overlay / Scrim`
- Variants: `209:171` Light/Standard; `209:173` Dark/Standard; `209:175` Light/Reduced; `209:177` Dark/Reduced
- Token collections: Light `VariableCollectionId:209:166` / variable `VariableID:209:167`; Dark `VariableCollectionId:209:168` / variable `VariableID:209:169`. Both map to `var(--colorBackgroundOverlay)` and follow the existing one-mode-per-collection convention of this Starter file.
- Dialog composition previews: Light `210:189`; Dark `210:213`; API/ownership panel `210:162`.

The file already had its three-page Starter limit; the new Overlay board is a dedicated frame on the existing page. No page or prior design content was removed. The board remains a design study; its editable components and visually inspected screenshot do not constitute independent human designer approval or pixel-diff certification.

## Product intent and boundary

Overlay is the low-level full-viewport scrim behind an owning surface. It is not Dialog, Drawer, Popover, Portal or a generic modal manager. Fluent 2 alignment applies to the visual role of a dimming surface, while Bluent preserves its established minimal Blazor API.

The component does not own visibility state, a surface position, modality, focus, keyboard handling, accessible name, role, or stack management. Those responsibilities remain outside the scrim. The Dialog has an opt-in owner configuration; Drawer parity is not yet implemented and remains tracked in #460. This intentionally avoids inventing public surface members to make the scrim behave like a Dialog.

## Source-verified API

Direct component parameters, declared by `Overlay`, are exactly:

| Name | Type | Default | Notes |
|---|---|---|---|
| `ChildContent` | `RenderFragment?` | `null` | Rendered inside the root element |
| `OnClick` | `EventCallback` | default | Bound to root `div` click event |

Inherited parameters:

| Member | Declaring base | Notes |
|---|---|---|
| `AdditionalAttributes` | `BluentComponentBase` | Unmatched attributes splat onto root |
| `Class`, `Style` | `BluentComponentBase` | Caller CSS class and inline style |
| `Id` | `BluentComponentBase` | Computed ID; reuses an unmatched `id` attribute when present |
| `Tooltip`, `TooltipContent`, `TooltipPlacement`, `TooltipAppearance`, `DisplayTooltipArrow` | `BluentUiComponentBase` | Shared Tooltip registration/disposal behavior |

No direct parameter, enum, callback, service, JavaScript hook or global token is added.

## Click propagation decision

The actual Razor source places `@onclick=OnClick` on the root `div` and renders `ChildContent` inside that same element. Consequently, normal bubbling applies: a descendant click that reaches the root also invokes `OnClick`. Overlay does not inspect the pointer target or distinguish the exposed scrim region from arbitrary child content.

For a custom surface nested inside Overlay, the consumer places `@onclick:stopPropagation="true"` on the interactive child surface if clicks within that surface must not trigger dismissal. The dedicated `/components/overlays` demo demonstrates this pattern.

DialogContainer and DrawerContainer render the Overlay and their content as sibling layers. This existing composition preserves outside/backdrop click behavior without changing Overlay's handler. The current Dialog opt-in configuration can provide dialog name/description, Escape handling and focus return. The current Drawer does not expose an equivalent semantic/focus/keyboard contract; those component-level gaps are tracked in [Issue #460](https://github.com/vrassouli/Bluent/issues/460). This distinction must remain explicit in docs and tests.

## Visual and motion decisions

| Axis | Design | Source contract |
|---|---|---|
| Viewport | Full-screen scrim | `position: fixed; inset: 0px` |
| Stacking | Behind the owning surface | `var(--zIndexOverlay)`; owner controls its surface index |
| Light | 40% black | Existing `--colorBackgroundOverlay` Light brand palette |
| Dark | 50% black | Existing `--colorBackgroundOverlay` Dark brand palette |
| Standard motion | Fade in | `fade-in`, `--durationGentle`, `--curveEasyEase` |
| Reduced motion | No timed animation | Both duration and delay are zero under `prefers-reduced-motion: reduce` |
| RTL/LTR | No geometry change | Scrim is direction-independent; child surface/host owns content direction |
| Responsive | Covers viewport | No component-specific breakpoints or width/height parameters |

The implementation changes only the hard-coded background color to the existing theme token. It preserves the current fixed positioning, stacking, animation and reduced-motion behavior.

## Accessibility ownership

The primitive renders a generic `div`, not a dialog. It does not create an accessible name, role, modal flag, focus trap, Escape listener or keyboard interaction. A standalone product surface must supply semantics through its actual owner. Dialog/Drawer acceptance remains at that consumer boundary, not attributed to Overlay itself.

## Non-goals

- No `IsOpen`, `Modal`, `DismissOnEscape`, `BackdropOnly`, `DismissOnClick`, `Role`, `AriaLabel`, `FocusTrap`, or new positioning parameters.
- No new global token or theme palette value.
- No change to Dialog/Drawer modal lifecycle, Portal behavior or global z-index architecture.
- No claim of native Windows/macOS contrast or spoken assistive technology based on source/build/browser emulation alone.
