# AppBusyIndicator — public API and asset inventory (#490)

## Source files

| Asset | Path | Public / internal role |
|---|---|---|
| Razor component | `src/Bluent.UI.Utilities/AppBusyIndicator.razor` | Public `AppBusyIndicator` |
| Component code-behind | `src/Bluent.UI.Utilities/AppBusyIndicator.razor.cs` | Public `Style`, `AriaLabel`; internal event/render lifecycle |
| Isolated style | `src/Bluent.UI.Utilities/AppBusyIndicator.razor.css` | Internal pointer-through behavior |
| Service contract | `src/Bluent.UI.Utilities/Abstractions/IBusyIndicator.cs` | Public `StatusChanged`, `SetBusy`, `SetIdeal`, additive `IsBusy` snapshot |
| Service implementation | `src/Bluent.UI.Utilities/Services/BusyIndicator.cs` | Internal reference counter and serialized notifications |
| Event args | `src/Bluent.UI.Utilities/Services/Events/BusyIndicatorStatusChangedEventArgs.cs` | Public event payload, existing `IsBusy` value |
| Service registration | `src/Bluent.UI.Utilities/Extensions/ServiceCollectionExtensions.cs` | Public `AddBluentUtilities` extension and configurable lifetime |
| Default resources | `src/Bluent.UI.Utilities/Resources/AppBusyIndicatorResources.resx` | English accessible name |
| Persian resources | `src/Bluent.UI.Utilities/Resources/AppBusyIndicatorResources.fa-IR.resx` | Persian accessible name |
| Demo | `src/Bluent.UI.Demo.Pages/Pages/Components/AppBusyIndicators.razor` | Shared showcase `/components/app-busy-indicators` |
| SSR probe | `src/Bluent.UI.Demo.SSR/Components/Pages/AppBusyIndicatorsServerProbe.razor` | InteractiveServer `/compatibility/app-busy-indicators-server` |
| WebAssembly probe | `src/Bluent.UI.Demo.Interactive.Client/Pages/AppBusyIndicatorsWebAssemblyProbe.razor` | InteractiveWebAssembly `/compatibility/app-busy-indicators-wasm` |
| Tests | `tests/RegexSampleGeneratorTest/AppBusyIndicatorTests.cs` | Renderer, accessibility, concurrency and event tests |

## Public component parameters

| Type | Member | CLR type | Default | Source evidence |
|---|---|---|---|---|
| AppBusyIndicator | `Style` | `string` | `position: absolute; inset-inline: 0; inset-block-start: 0;` | `[Parameter]` in code-behind |
| AppBusyIndicator | `AriaLabel` | `string?` | `null` | Additive `[Parameter]` in code-behind |

## Public service API

| Type | Member | CLR signature | Status |
|---|---|---|---|
| IBusyIndicator | `StatusChanged` | `event EventHandler<BusyIndicatorStatusChangedEventArgs>?` | Preserved |
| IBusyIndicator | `SetBusy` | `void SetBusy()` | Preserved |
| IBusyIndicator | `SetIdeal` | `void SetIdeal()` | Preserved spelling |
| IBusyIndicator | `IsBusy` | `bool IsBusy { get; }` with default interface implementation | Additive; default false for legacy custom providers |
| BusyIndicatorStatusChangedEventArgs | `IsBusy` | `bool IsBusy { get; }` | Preserved |

## Runtime dependencies and assets

- Uses the existing `Bluent.UI.Components.ProgressBar` from the main `Bluent.UI` package.
- Uses `IStringLocalizer<AppBusyIndicatorResources>` and the standard ASP.NET localization services already added by `AddBluentUI()`.
- Requires `AddBluentUtilities()` to register the service.
- No JavaScript, npm package, canvas, image, font or new global Sass/token asset is introduced.
- The component's isolated CSS is built through the existing Utilities Razor project pipeline.

## Inventory limitations

The public-contract JSON and compiled inventory remain generated source snapshots and must be refreshed/checked at the final compiled assembly head. The existing public surface in the released 2.x branch is not changed by this v3 task.
