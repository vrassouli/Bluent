# SplitPanelContainer

`SplitPanelContainer` is Bluent's compositional workspace layout. It arranges up to eight optional, independently resizable regions around a flexible, non-resizable `Center`. The component owns layout geometry, workspace-level floating overlay layering, and splitter interaction; data loading, virtualization, empty content, errors and business state remain the responsibility of the region content.

## Package and namespace

```razor
@using Bluent.UI.Components
```

Package: `Bluent.UI`.

## Regions

The supported render-fragment regions are `Header`, `Footer`, `StartSide`, `EndSide`, `Top`, `Bottom`, `Start`, `End` and `Center`. Omitted regions are not rendered. `Center` receives the remaining space and never owns a splitter.

`Start` / `End` and their side variants are logical inline regions. `Top` / `Bottom`, `Header` / `Footer` are block-axis regions. Logical inline placement follows the computed writing direction.

## Workspace-level floating overlay

`SplitPanelContainer` separates its layout into two layers without introducing a global portal or new global z-index tokens:

- **Normal layout layer:** `Center`, `Header`, `Footer`, `StartSide`, `EndSide`, and any pinned `Start`, `End`, `Top`, or `Bottom` regions participate in normal CSS Grid track allocation.
- **Floating overlay layer:** When a `DockContainer` hosted in `Start`, `End`, `Top`, or `Bottom` enters `DockMode.Floating`, its containing `SplitPanel` switches to `.floating` (`position: absolute`) anchored to the workspace content grid area (`grid-row: 2 / span 3; grid-column: 2 / span 3`).

Because absolutely positioned grid items do not contribute to CSS Grid track sizing:

- Floating panels reserve zero width and height in normal Grid tracks, so `Center` retains its full workspace geometry when a panel switches from Pinned to Floating.
- Overlay bounds stay strictly inside the workspace content area—below `Header`, above `Footer`, and inside persistent `StartSide`/`EndSide` rails—rather than the browser viewport.
- All four logical positions (`Start`, `End`, `Top`, `Bottom`) use logical CSS positioning (`inset-inline-start`, `inset-inline-end`, `inset-block-start`, `inset-block-end`) and work consistently in both LTR and RTL and across viewport resizes.
- Pinned and Floating dimensions are stored independently. Resizing a floating panel updates only that floating panel's dimension (clamped to the region's configured `*MinSize`/`*MaxSize`) without affecting `Center` or neighboring Grid tracks, and switching between Pinned and Floating restores each mode's dimension.
- Multiple simultaneous floating panels use deterministic stacking built on `--zIndexFloatingContainer` plus a per-panel offset (`--bui-floating-z-offset`). Interacting with a floating panel (pointer down, focusin, pointer resize, or keyboard resize) promotes it above sibling floating panels, while exposed `Center` areas remain directly interactive.

## Resize modes

Each of the eight non-center regions has a `ResizeMode` parameter. Values are `Auto`, `Fixed` and `Resizable`; the default is `Auto`.

- `Auto` enables the region splitter unless the region's existing `SetAllowResize` behavior disables it.
- `Fixed` renders the region without a splitter or a keyboard tab stop.
- `Resizable` explicitly enables its splitter.

There is no resize mode for `Center`.

## Size constraints

Each non-center region supports a nullable `int` minimum and maximum size in CSS pixels:

| Region | Minimum | Maximum |
| --- | --- | --- |
| Header | `HeaderMinSize` | `HeaderMaxSize` |
| Top | `TopMinSize` | `TopMaxSize` |
| Bottom | `BottomMinSize` | `BottomMaxSize` |
| Footer | `FooterMinSize` | `FooterMaxSize` |
| StartSide | `StartSideMinSize` | `StartSideMaxSize` |
| Start | `StartMinSize` | `StartMaxSize` |
| End | `EndMinSize` | `EndMaxSize` |
| EndSide | `EndSideMinSize` | `EndSideMaxSize` |

A `null` bound is open: no explicit limit is applied on that side. An omitted minimum therefore behaves as zero for pointer and keyboard clamping; an omitted maximum has no component-imposed upper bound. Bounds are applied to the correct axis (`width` for inline regions; `height` for block regions) and are shared by drag, keyboard, floating resize, and `SetSize`.

Negative values are invalid. A minimum greater than the corresponding maximum is invalid. The component throws `InvalidOperationException` when it receives an invalid bound configuration. Bounds are validated when parameters are set.

```razor
<SplitPanelContainer StartMinSize="180"
                     StartMaxSize="320"
                     EndMinSize="220"
                     EndMaxSize="400"
                     HeaderMinSize="48"
                     HeaderMaxSize="88">
    <Start>Navigation</Start>
    <Center>Main content</Center>
    <End>Inspector</End>
</SplitPanelContainer>
```

The `Style` parameter (inherited from the Bluent base component) or an enclosing layout must provide a useful available size. SplitPanel does not infer a viewport-height workspace for the consumer.

## Pointer interaction

Interactive render modes register the existing shared DOM pointer-move and pointer-up handlers once per container. A resize gesture records the initial pixel size and pointer position; subsequent movement is clamped to the configured interval. The active `pointerId` owns the drag until pointer-up or pointer-cancel. RTL direction is read from the measured region and applies to logical Start/End deltas.

The measured size is the basis when no explicit programmatic size has been set. A missing `MaxSize` does not freeze a region at its initial size. When a region is floating, pointer resizing updates only its floating dimension and promotes the floating panel in the stacking order.

## Keyboard and accessibility

An enabled, measured splitter is a focusable `role="separator"`. It exposes `aria-orientation`, a localized accessible name, `aria-controls`, and the current pixel value and configured bounds when available. Horizontal splitters describe the block-axis divider; vertical splitters describe the inline-axis divider.

- Horizontal divider: Up / Down resize; Bottom and Footer reverse the block-axis delta.
- Vertical divider: Left / Right resize; logical Start / End reverse with RTL.
- Shift + Arrow uses a 10 px step; Arrow uses a 1 px step.
- Home moves to the effective minimum (zero when not specified).
- End moves to the configured maximum when one exists. Without a maximum, End has no effect.
- Tab and Shift+Tab use normal document order. No focus trap or roving focus is introduced.

The separator's focus-visible ring remains visible in forced-colors mode. Its JS key listener is attached to the separator element and removed when the component is disposed; only splitter navigation keys suppress their browser default action. Tab and activation keys are not suppressed.

The eight accessible resize names and pixel value text ship in English and `fa-IR` resources.

## Programmatic sizing

`SplitPanelContainer.SetSize(SplitArea area, int size)` requests a pixel size and clamps it to the same effective minimum/maximum as a pointer drag. `Center` and unknown areas are rejected. `ResetSize` remains an internal region helper; it is not a new consumer method.

`SplitArea` is currently declared under the existing `Bluent.UI.Components.SplitPanelComponent.Internal` namespace even though the container's `SetSize` method is public. This API placement is preserved for compatibility in this task and recorded for future API-surface review; consumers should prefer declarative size bounds unless they already depend on this method.

## Content, performance and render modes

SplitPanel does not own a data provider, virtualizer, loading state, empty-state contract or error state. Region content is rendered by Blazor as supplied. Large lists and expensive data views should use the relevant Bluent collection/virtualization component inside a region rather than adding a second data lifecycle to the layout container.
For example, a consumer can place Blazor's `Virtualize` in a scrollable region while SplitPanel continues to own only the region geometry:

```razor
@using Microsoft.AspNetCore.Components.Web.Virtualization

<SplitPanelContainer Style="height: 24rem;" StartMinSize="176" StartMaxSize="280">
    <Start>
        <ActivityFilters />
    </Start>
    <Center>
        <div class="h-100 overflow-auto" style="min-height: 0;">
            <Virtualize Items="_records" Context="record" ItemSize="40" OverscanCount="4">
                <ActivityRow Record="record" />
            </Virtualize>
        </div>
    </Center>
</SplitPanelContainer>
```

The `/components/split-panels` demo includes a 10,000-record activity list in its Center region. Its production-published InteractiveServer probe verifies that only the visible window is rendered and that scrolling replaces it with the final records. This is content composition, not a SplitPanel virtualization API.

Static SSR emits the initial layout and region constraints. Pointer and keyboard interaction require an interactive render mode with JS interop. The component registers and releases its DOM handlers in its lifecycle and tolerates a disconnected InteractiveServer circuit during teardown.

## Migration notes

The additive `*MinSize` parameters restore the missing minimum-bound feature identified in #411. Existing `*MaxSize`, `ResizeMode`, region fragments and CSS classes are retained. The previous implicit maximum of the initial measured size is removed: when `*MaxSize` is `null`, the region is not capped by its initial size. See [M68 in the migration impact ledger](../design/MIGRATION-IMPACT-LEDGER.md).

Issue #769 moves floating `DockContainer` regions into a `SplitPanelContainer`-owned workspace overlay layer without changing any public `SplitPanelContainer`, `DockContainer`, or `IDockService` API.

## Design provenance

Editable design: **Bluent v3 Design System**, Penpot file `b64f6665-c9ab-80b5-8008-c4ac99d9d000`:

- Page 90 `051a1ecc-751a-80d6-8009-16d4003d00c8`:
  - Anatomy / API: board `051a1ecc-751a-80d6-8009-16d4006c138c`.
  - Bounds / responsive / RTL: board `051a1ecc-751a-80d6-8009-16d42f4a281b`.
  - Keyboard / accessibility / lifecycle: board `051a1ecc-751a-80d6-8009-16d42f4f5f7c`.
- Page 137 `7a328fe9-730b-808a-8009-1ff9e5f8e0ab`:
  - Workspace-level floating overlay (#769): board `be0cce50-6da6-80bd-8009-27c937394b6f` (`#769 · Workspace-level floating overlay · AI engineering proposal`).

The boards are AI-reviewed engineering proposals and were visually inspected against this implementation. This record is not an independent human design signature or pixel-diff certification.
