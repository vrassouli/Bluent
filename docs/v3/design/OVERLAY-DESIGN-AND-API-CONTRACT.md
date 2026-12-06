# Overlay — design and API contract (#458)

**Status:** implementation and automated verification complete; implementation/evidence head hosted CI 49/49; Figma board updated to Roboto editor-preview fallback with delegated Fluent-aligned typography decision recorded; no separate human design sign-off gate; unreleased.

## Design source

Penpot was unavailable, so the repository-approved Figma fallback was used in the existing Bluent v3 working file (not the read-only Microsoft Fluent community kit):

- File: [Bluent v3 working file](https://www.figma.com/design/JfxkDgSbNr8W0ppUZPQPHc)
- Existing working page: `14:2` — `01 · CSS & token decision matrix (#417)`
- Design board: `210:155` — `Overlay #458 · source-aligned design review board`
- Component set: `209:170` — `Overlay / Scrim`
- Variants: `209:171` Light/Standard; `209:173` Dark/Standard; `209:175` Light/Reduced; `209:177` Dark/Reduced
- Token collections: Light `VariableCollectionId:209:166` / variable `VariableID:209:167`; Dark `VariableCollectionId:209:168` / variable `VariableID:209:169`. Both map to `var(--colorBackgroundOverlay)` and follow the existing one-mode-per-collection convention of this Starter file.
- Dialog composition previews: Light `210:189`; Dark `210:213`; API/ownership panel `210:162`.
- Additional review specimens: `260:19` contains editable 320/768/1440 viewport instances, an RTL host specimen, and a forced-colors owner-boundary schematic. These specimens are explanatory diagrams and do not replace the retained live-browser / native Windows evidence.
- Typography decision: Product runtime retains the Fluent `--fontFamilyBase` Segoe UI-first stack. Figma uses Roboto Regular/SemiBold on all Overlay text layers only as an editor-preview fallback because Segoe UI is unavailable in this file's font catalog. This does not change runtime typography; the delegated design decision treats product source as authoritative, with no separate human sign-off gate. Pixel-diff certification is not claimed.

The file already had its three-page Starter limit; the Overlay board is a dedicated frame on the existing page. No page or prior design content was removed. The board contains the four source-backed Light/Dark × Standard/Reduced component variants, Light/Dark owner-Dialog compositions, API/ownership contract, and editable narrow/tablet/wide, RTL and forced-colors specimens. Its five supplementary host specimens are schematic (not pixel-scaled captures); actual viewport/RTL runtime behavior is independently verified by the 21/21 Chrome/WASM probe. The board has received the delegated Fluent-aligned technical design decision. No separate human approval gate is required; pixel-diff certification is not claimed.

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
- Targeted native Windows 11 High Contrast Black / Edge / NVDA evidence is retained separately in the issue evidence record. The saved NVDA transcript only supports Dialog name/description announcement from the earlier MessageBox trigger. No native focus-return claim, cross-screen-reader certification, macOS acceptance or blanket WCAG certification is made.

## Implementation/evidence verification baseline (2026-12-06)

- Exact-head GitHub Actions for the implementation/evidence head `029d4fdc6524972a1c929f9c4e2c22036620078d`: **49/49 checks passed, 0 failures, 0 pending**. Includes Release build/tests/five-package validation, Chrome/Edge Server and WebAssembly, Firefox, WebKit, source/consumer compile, Component Lab, docs/Skills/token/evidence and package-boundary contracts. The latest documentation/handoff synchronization is a subsequent commit; its exact-head CI result is authoritative on PR #602.
- Local Chrome + Blazor WebAssembly Debug: **21/21**; focused Overlay renderer **3/3**; source contract **6/6**; Docs contract **0 findings**; Skills contract **7 reviewed / 0 errors**; Markdown links validated across **317 files**.
- Targeted native Windows 11 High Contrast Black / Edge / NVDA evidence is retained. The transcript predates the final Dialog launcher label and is limited to Dialog name/description announcement; current Escape/focus-return behavior is verified by the current browser probe. No cross-screen-reader or blanket WCAG certification is claimed.
- Remaining workflow: maintainer acceptance and merge of PR `#602 into `bluent-v3`; keep Issue #458 open and Project #5 in Review until the PR is accepted/merged. The delegated design decision is recorded. Drawer semantics/focus/Escape remain separately tracked in #460.
