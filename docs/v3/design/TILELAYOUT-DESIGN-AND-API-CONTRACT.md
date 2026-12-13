# TileLayout — design and API contract (#481)

## Design provenance

- Owned working file: **Bluent v3 Design System**
- File ID: `b64f6665-c9ab-80b5-8008-c4ac99d9d000`
- Penpot page 91: `051a1ecc-751a-80d6-8009-170ae376d857`
- Page link: https://design.penpot.app/#/view/b64f6665-c9ab-80b5-8008-c4ac99d9d000?page-id=051a1ecc-751a-80d6-8009-170ae376d857
- Board 1 — anatomy and public contract: `051a1ecc-751a-80d6-8009-170ae3c72dc9`
- Board 2 — responsive, RTL and token usage: `051a1ecc-751a-80d6-8009-170ae5f03f71`
- Board 3 — content states and accessibility: `051a1ecc-751a-80d6-8009-170ae993531b`

These are editable boards in the repository-owned file, not the read-only Microsoft Fluent community kit. The boards are reviewed by the delegated AI reviewer; this record does not claim independent human designer approval or automated pixel-diff certification.

## Product decision

TileLayout is a *layout-only* composition primitive. It retains its three direct parameters (`ChildContent`, `CellMinWidth`, `CellGap`) and the inherited `BluentUiComponentBase` surface. The task does not add a data collection abstraction or interactive grid widget.

The component owns only the wrapper and CSS grid placement. The consumer owns data, child composition, asynchronous loading, empty/error state, selection, and actions. Native child controls keep their own semantics and keyboard interaction. The visual use of a tile grid is not sufficient reason to assign ARIA grid/list roles or implement roving focus.

## Fluent 2 relationship

This is a Bluent layout composition primitive rather than an attempt to duplicate a specific Fluent Web Component. The Fluent 2 reference supplies the visual language: neutral surfaces, token-driven spacing, consistent typography, responsive reflow, visible focus on actual controls and support for host theme/system colors. CSS Grid and the Blazor `RenderFragment` composition are explicit Bluent implementation choices.

## Anatomy and styling

The wrapper is one generic `div.bui-tile-layout`. The shared stylesheet provides:

- `display: grid` with `repeat(auto-fill, ...)` track creation;
- `--tile-cell-width` default `300px`;
- `--tile-cell-gap` default `1rem`;
- border-box sizing and logical inline-size constraints;
- a track minimum of `min(100%, var(--tile-cell-width))` so a narrower parent can still contain the track.

The caller may override class/style and may supply `dir`, accessible naming or test attributes. The grid does not change the DOM order of children or invent a row/column model.

## Responsive, RTL and density decisions

- Responsive behavior is based on available parent inline size and CSS Grid `auto-fill`; no fixed breakpoint or column-count API is published.
- At a constrained 320px parent, a configured 360px minimum does not make the grid's track exceed the parent's available inline width.
- Logical properties are used for root inline sizing. RTL changes child text/flow direction through the host `dir`; the component does not mirror controls or reverse source order.
- There is no component `Density` parameter. Theme/consumer tokens and caller CSS determine gaps and child spacing; `CellGap` is an explicit CSS-length override.
- Light/dark surfaces are host-token driven. The component does not paint hard-coded card surfaces or impose colors on descendants.
- Forced-colors behavior is principally the responsibility of child controls; the layout wrapper adds no color-dependent affordance or focus surface.

## Accessibility, lifecycle and render-mode risk matrix

| Concern | Contract | Risk/verification |
| --- | --- | --- |
| Semantics | Generic layout `div`; no generated grid/list roles or accessible name | Child content must supply appropriate semantics and names. |
| Keyboard/focus | No root tab stop or key interception; native DOM order is preserved | Verify child buttons/links remain reachable in order in a browser. |
| RTL | Host `dir` and logical CSS; no physical-axis API | Exercise both `dir=ltr` and `dir=rtl` in the demo. |
| Empty/loading/error | Consumer supplies these as children | Example states use their own `role=status` / `role=alert`, not TileLayout semantics. |
| Reduced motion | Component introduces no motion | No component-specific animation to suppress. |
| Forced colors | Wrapper has no color-coded status/interaction | Child control focus/system colors remain the child component's responsibility. |
| Render modes | No JS interop, callbacks or first-render browser dependency | Static SSR and interactive modes use the same layout markup; browser layout still requires runtime verification. |
| Performance | One wrapper and CSS grid tracks; no child virtualization | Many children still mean many Blazor-rendered child elements. `auto-fill` is not virtualization. |
| Lifecycle/disposal | No subscriptions, JS objects or async work | No component-owned disposal path is required. |

## API compatibility decision

No public CLR parameter or inherited API is added, removed or renamed. The CSS custom properties and defaults remain unchanged. The one visual behavior correction is the narrow-parent minimum-track clamp. No global design tokens, new dependencies, JavaScript modules or package changes are part of this issue.

## Implementation mapping

- Razor wrapper: `src/Bluent.UI/Components/TileLayoutComponent/TileLayout.razor`
- CLR parameters and CSS custom-property forwarding: `src/Bluent.UI/Components/TileLayoutComponent/TileLayout.razor.cs`
- Grid implementation: `src/Bluent.UI/Styles/Components/_tile-layout.scss`
- Focused renderer/API/CSS tests: `tests/RegexSampleGeneratorTest/TileLayoutRenderSemanticsTests.cs`
- Consumer showcase: `src/Bluent.UI.Demo.Pages/Pages/Components/TileLayouts.razor`
