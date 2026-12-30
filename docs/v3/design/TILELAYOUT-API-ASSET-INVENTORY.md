# TileLayout — public API and asset inventory (#481)

## Public CLR/component surface

| Kind | Name | CLR/source | Public? | Notes |
| --- | --- | --- | --- | --- |
| Razor component | `TileLayout` | `Bluent.UI.Components.TileLayout` | Yes | `Bluent.UI` package. |
| Parameter | `ChildContent` | `RenderFragment?` | Yes | `[Parameter]`, default null. |
| Parameter | `CellMinWidth` | `string` | Yes | `[Parameter]`, default `300px`. |
| Parameter | `CellGap` | `string` | Yes | `[Parameter]`, default `1rem`. |
| Inherited property | `Id` | `BluentUiComponentBase` | Yes | Root ID contract. |
| Inherited property | `Class` | `BluentUiComponentBase` | Yes | Composed with `bui-tile-layout`. |
| Inherited property | `Style` | `BluentUiComponentBase` | Yes | Composed with generated CSS custom properties. |
| Inherited attributes | `AdditionalAttributes` | `BluentUiComponentBase` | Yes | Unmatched attributes, including `dir`, `aria-*`, `data-*`. |

No public methods, events, callback parameters, enums, data-provider types or TileLayout-specific interop callbacks are declared. No new API is introduced by Issue #481.

## Runtime and DOM ownership

| Asset | Location | Role |
| --- | --- | --- |
| Razor wrapper | `src/Bluent.UI/Components/TileLayoutComponent/TileLayout.razor` | Single generic `div` and `ChildContent`. |
| Parameter forwarding | `src/Bluent.UI/Components/TileLayoutComponent/TileLayout.razor.cs` | CSS custom properties `--tile-cell-width` and `--tile-cell-gap`. |
| Sass source | `src/Bluent.UI/Styles/Components/_tile-layout.scss` | Responsive CSS Grid sizing. |
| Sass import | `src/Bluent.UI/Styles/Components/components.scss` | Existing TileLayout stylesheet bundle entry. |
| Generated CSS | `src/Bluent.UI/Styles/Components/components.css` | Source-generated stylesheet. |
| Shipped CSS | `src/Bluent.UI/wwwroot/bluent.ui.components.min.css` | Bundled/minified runtime asset. |
| Demo page | `src/Bluent.UI.Demo.Pages/Pages/Components/TileLayouts.razor` | Showcase route `/components/tile-layouts`. |
| SSR probe | `src/Bluent.UI.Demo.SSR/Components/Pages/TileLayoutsServerProbe.razor` | Reuses the exact shared showcase at `/compatibility/tile-layouts-server` under `InteractiveServer`. |
| WebAssembly probe | `src/Bluent.UI.Demo.Interactive.Client/Pages/TileLayoutsWebAssemblyProbe.razor` | Component-specific `InteractiveWebAssembly` route `/compatibility/tile-layouts-wasm`, with live CSS values, RTL, child actions and narrow parent. |
| WebAssembly probe styles | `src/Bluent.UI.Demo.Interactive.Client/Pages/TileLayoutsWebAssemblyProbe.razor.css` | Scoped QA fixture styles using existing theme/brand tokens. |
| Demo scoped CSS | `src/Bluent.UI.Demo.Pages/Pages/Components/TileLayouts.razor.css` | Showcase-only styling, not a package asset. |
| Renderer/API tests | `tests/RegexSampleGeneratorTest/TileLayoutRenderSemanticsTests.cs` | Source contract and HtmlRenderer assertions. |

## CSS contract

- Component-owned custom properties: `--tile-cell-width` and `--tile-cell-gap`.
- Defaults: `300px` and `1rem` respectively.
- Track generation: `repeat(auto-fill, minmax(min(100%, var(--tile-cell-width)), 1fr))`.
- Shrink constraints: `min-inline-size: 0`, `max-inline-size: 100%`, `box-sizing: border-box`.
- No component-owned JS, image/font, localization resource, event listener, service registration or disposal asset was added.

The imported generated CSS and minified asset are outputs of the existing Sass/Bluent bundler build; do not edit those outputs independently of `_tile-layout.scss`.
