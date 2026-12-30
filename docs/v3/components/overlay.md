# Overlay — Bluent v3 component record

> **Unreleased v3 work for Issue [#458](https://github.com/vrassouli/Bluent/issues/458).** This implementation is isolated on `v3/issue-458-overlay` and targets `bluent-v3`. It is not a released NuGet API. For existing 2.x consumers, the [2.x Overlay reference](../../components/overlay.md) remains authoritative.

## Identity and provenance

| Field | Record |
|---|---|
| Package / namespace | `Bluent.UI` / `Bluent.UI.Components` |
| Source | `src/Bluent.UI/Components/OverlayComponent/` |
| Style | `src/Bluent.UI/Styles/Components/_overlay.scss` |
| Demo | `/components/overlays` — `src/Bluent.UI.Demo.Pages/Pages/Components/Overlays.razor` |
| Renderer tests | `tests/RegexSampleGeneratorTest/OverlayRenderSemanticsTests.cs` |
| Source contract | `scripts/quality/test_v3_overlay_contract.py` |
| Issue / branch | [#458](https://github.com/vrassouli/Bluent/issues/458) / `v3/issue-458-overlay` |
| Integration target | `bluent-v3` only |
| Design artifact | [Figma working file](https://www.figma.com/design/JfxkDgSbNr8W0ppUZPQPHc?node-id=210-155), existing page `14:2`, board `210:155`, component set `209:170` |
| Design maturity | Delegated Fluent-aligned design decision recorded; Figma-only Roboto preview fallback; no separate human sign-off gate; pixel-diff certification not claimed |

See the [design/API contract](../design/OVERLAY-DESIGN-AND-API-CONTRACT.md) and [API/asset inventory](../design/OVERLAY-API-ASSET-INVENTORY.md) for source evidence and the exact Figma variants.

## Source-backed public API

Overlay is a minimal, full-viewport scrim. Its only direct public component parameters are:

| Parameter | CLR type | Default | Contract |
|---|---|---|---|
| `ChildContent` | `RenderFragment?` | `null` | Optional content rendered inside the root `div` |
| `OnClick` | `EventCallback` | default | Receives click events handled by the root element, including bubbled clicks from descendants |

The inherited surface remains available:

| Inherited member | Owner | Contract |
|---|---|---|
| `Id` | `BluentComponentBase` | Computed root ID; an unmatched `id` value is reused when supplied |
| `Class`, `Style` | `BluentComponentBase` | Caller class is appended to `bui-overlay`; inline style is applied to the root |
| `AdditionalAttributes` | `BluentComponentBase` | Captures unmatched attributes and passes them to the root |
| `Tooltip`, `TooltipContent`, `TooltipPlacement`, `TooltipAppearance`, `DisplayTooltipArrow` | `BluentUiComponentBase` | Shared optional Tooltip registration and disposal lifecycle |

No new public parameter, enum, service, JavaScript API, global token or accessibility role is added by #458.

## DOM, click and accessibility contract

The component renders one generic `div.bui-overlay` root. `OnClick` is attached directly to that root. It does not perform pointer-coordinate hit-testing and it does not distinguish a backdrop click from a descendant click that bubbles through `ChildContent`.

When interactive content is placed inside Overlay and should not dismiss its owner, the consumer must stop propagation at the content surface:

```razor
<Overlay OnClick="CloseOverlay">
    <section @onclick:stopPropagation="true">
        <p>Clicking this content does not reach the Overlay root.</p>
        <Button Text="Close" OnClick="CloseOverlay" />
    </section>
</Overlay>
```

Without `@onclick:stopPropagation="true"`, clicks from descendants bubble and invoke the root `OnClick` callback. This is consumer-owned behavior; the primitive's event wiring and public API remain unchanged.

The existing `DialogContainer` and `DrawerContainer` render Overlay as a sibling layer beside their surface content. This keeps surface clicks outside the Overlay event subtree. The Dialog path has an opt-in named/keyboard-enabled configuration and is exercised by this issue with an accessible name/description, Escape handling and explicit focus return. Drawer #460 now has an explicit, opt-in accessible name/description, named-modal keyboard/Escape/focus behavior and caller-supplied return-focus target. Visual Modal alone still does not imply keyboard modality; unnamed/non-modal use stays outside the keyboard model. Responsive in-flow Drawers still do not add an Overlay or focus trap. Do not infer those behaviors from the Overlay sibling composition alone.

Overlay itself does not add `role="dialog"`, `aria-modal`, an accessible name, a `tabindex`, a focus trap, Escape handling, or a keyboard interaction model. A scrim is not a modal surface and must not be used as the sole indication of modality.

## Layout, theme and motion

| Concern | Contract |
|---|---|
| Coverage | `position: fixed` with `inset: 0px`; covers the viewport, not a local parent |
| Stacking | `z-index: var(--zIndexOverlay)`; owning Dialog/Drawer controls the surface layer above it |
| Background | `var(--colorBackgroundOverlay)`; existing Light token is 40% black and Dark token is 50% black across the brand palettes |
| Standard motion | Existing `fade-in`, `--durationGentle` and `--curveEasyEase` are preserved |
| Reduced motion | `prefers-reduced-motion: reduce` sets animation duration and delay to zero |
| Direction | Scrim geometry is direction-invariant; LTR/RTL content direction remains owned by the child/host |
| Responsive | Fixed viewport coverage does not add width-dependent geometry; validate host reflow at narrow viewports |

The Light token preserves the current 2.x scrim opacity. Dark theme now consumes the existing Dark palette value instead of retaining the Light hard-coded opacity. No new theme token is introduced.

## Usage

### Dismissible standalone scrim

```razor
@using Bluent.UI.Components

<Overlay OnClick="CloseOverlay" />
```

The consumer owns the visible lifecycle. If `ChildContent` contains a panel, the panel must stop propagation when clicks inside should not invoke `OnClick`.

### Dialog/Drawer backdrop

Use `IDialogService` / `IDrawerService` and render the shared `<Containers />` component in the application layout. Do not mount a second Overlay manually. Both containers compose a sibling Overlay layer. Dialog and Drawer each have opt-in named-modal accessibility/keyboard configuration; the responsive in-flow Drawer path remains outside that model.

## Migration impact

The direct and inherited public parameters remain unchanged. The Light scrim remains 40% black. Dark theme changes from the previous hard-coded 40% black to the existing Dark `--colorBackgroundOverlay` token (50% black), aligning it with the theme system. Consumers that set `ChildContent` and rely on root `OnClick` must account for normal DOM bubbling; this is not a new behavior, but it is now documented and demonstrated explicitly. See migration entry M45.

## Verification

The current source-level and focused renderer checks are recorded in [Issue #458 evidence](../quality/evidence/issue-458/README.md). Sass compilation and Release builds are separate from live browser, visual design, native OS contrast and assistive-technology acceptance. Do not claim any of those evidence categories until their exact runs are retained.

The component remains unreleased. The existing 2.x reference remains authoritative for released consumers. No `Dev`, `main`, stable package, NuGet publication or deployment is changed.
