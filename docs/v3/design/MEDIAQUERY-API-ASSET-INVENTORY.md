# MediaQuery — API and asset inventory (#484)

## Source ownership

| Asset | Path | Purpose | Public? |
|---|---|---|---|
| Component | `src/Bluent.UI/Components/MediaQueryComponent/MediaQuery.cs` | Existing `OnChange` and `DomHelper` contract, renderer guard and callback dispatch | Yes, existing API retained |
| Breakpoint enum | `src/Bluent.UI/Components/Breakpoints.cs` | Six existing viewport thresholds | Yes, existing API retained |
| Interop owner | `src/Bluent.UI/Interops/MediaQueryInterop.cs` | Private JS module/object and .NET reference lifetime | No, internal |
| JS observer | `src/Bluent.UI.Scripts/src/MediaQuery/MediaQuery.ts` | `matchMedia` registration, event handling and disposal | No, module infrastructure |
| ESM/global outputs | `src/Bluent.UI.Scripts/dist/bluent.ui.js`, `bluent.ui.global.js` and source maps; copied by the Release/Debug `PreBuild` target in `Bluent.UI.csproj` to `wwwroot/` | Official generated script assets; both Debug and Release consume current outputs | Package assets, no new consumer API |
| Showcase | `src/Bluent.UI.Demo.Pages/Pages/Components/MediaQueries.razor` | Live callback and consumer-owned layout example | Demo only |
| Renderer tests | `tests/RegexSampleGeneratorTest/MediaQueryRenderSemanticsTests.cs` | DOM/API/callback regression checks | Test only |
| JS probe | `scripts/quality/probe_v3_mediaquery_js.mjs` | MatchMedia threshold/duplicate/disposal probe | Test only |

## Public API inventory contract

- `Bluent.UI.Components.MediaQuery` stays concrete and derives directly from `ComponentBase`.
- Preserve `DomHelper : IDomHelper` and `OnChange : EventCallback<Breakpoints>` with their existing getters/setters and attributes.
- No new public parameters, methods, constructors, events, fields, enum values, styles or dependencies are required.
- Explicit `IAsyncDisposable.DisposeAsync` keeps the lifecycle implementation off the declared public-method surface.
- The `MediaQueryObserver` export exists only in the Bluent UI JavaScript module and is not a Blazor consumer-facing API.

## Non-applicable surfaces

There is no markup or styles owned by MediaQuery, so no theme/density/style asset, keyboard handler, focus target, ARIA node, localization resource or reduced-motion rule is added. The demo's native controls/content remain the responsibility of the consuming page.
