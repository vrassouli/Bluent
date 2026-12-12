# Toast v3 — public API, event and asset inventory (#470)

> Task branch `v3/issue-470-toast`; unreleased. Source audit is based on the current task branch, not the released 2.x package. Figma designs remain draft proposals.

## Public API

| Public type | Member | CLR type / signature | Source |
| --- | --- | --- | --- |
| `IToastService` | `ShowAsync` | `Task<dynamic?> ShowAsync(RenderFragment content, ToastConfiguration? config = null)` | `src/Bluent.UI/Services/Abstractions/IToastService.cs` |
| `IToastService` | `ShowAsync` | `Task<dynamic?> ShowAsync(string title, Action<ToastConfigurator>? config = null)` | same |
| `IToastService` | `ShowAsync<TContent>` | `Task<dynamic?> ShowAsync<TContent>(ToastConfiguration? config = null, IEnumerable<KeyValuePair<string, object?>>? parameters = null) where TContent : ComponentBase` | same |
| `Toast` | `ChildContent` | `RenderFragment?` | `src/Bluent.UI/Components/ToastComponent/Toast.razor.cs` |
| `Toast` | `Duration` | `int?`, default `2500` | same |
| `Toast` | `Placement` | `ToastPlacement`, default `BottomEnd` | same |
| `Toast` | `OnClose` | `EventCallback<dynamic?>` | same |
| `Toast` | `Close` | `void Close(dynamic? result = null)` | same |
| `ToastConfiguration` | constructor | `ToastConfiguration(int? duration = 2500, ToastPlacement placement = BottomEnd)` | `src/Bluent.UI/Components/ToastComponent/ToastConfiguration.cs` |
| `ToastConfiguration` | properties | `int? Duration`, `ToastPlacement Placement` | same; no public `Intend` property |
| `ToastConfigurator` | fluent methods | `SetDuration(int?)`, `SetPlace(ToastPlacement)`, `SetMessage(string?)`, `SetDismissTitle(string?)`, `SetIntend(ToastIntend)` | `src/Bluent.UI/Components/ToastComponent/ToastConfigurator.cs` |
| `ToastIntend` | enum | `None`, `Success`, `Info`, `Warning`, `Error` | `src/Bluent.UI/Components/ToastComponent/ToastIntend.cs` |
| `ToastPlacement` | enum | `TopStart`, `TopCenter`, `TopEnd`, `BottomStart`, `BottomCenter`, `BottomEnd` | `src/Bluent.UI/Components/ToastComponent/ToastPlacement.cs` |

`Toast` inherits common parameters from `BluentUiComponentBase` / `BluentComponentBase`: `Id`, `Class`, `Style`, `AdditionalAttributes`, and Tooltip parameters. There is no public `Toast.Intend` parameter, `ToastConfiguration.Intend` property, `ToastConfigurator.SetPlacement`, `ToastIntent`, `OnDismiss`, `ActionContent`, `Progress`, `Size`, `Shape`, `Appearance` or toast-specific `@bind` member in the audited source. The root's `role` / `aria-live` values use the existing inherited `AdditionalAttributes` parameter; the standard configurator's intent remains internal through the service/container pipeline.

## Internal service/container lifecycle types

| Type | Visibility / responsibility | Source |
| --- | --- | --- |
| `ToastService` | Internal `IToastService` implementation and `ShowToast` event owner | `src/Bluent.UI/Services/ToastService.cs` |
| `ShowToastEventArgs` | Event args carrying the internal Toast context | `src/Bluent.UI/Services/EventArguments/ShowToastEventArgs.cs` |
| `ToastContainer` | Public Blazor host component subscribed by the shared `Containers` component; group/limit/cleanup owner | `src/Bluent.UI/Components/ToastComponent/ToastContainer.razor(.cs)` |
| `ToastContext` | Internal content/config/result task/reference holder | `src/Bluent.UI/Components/ToastComponent/ToastContext.cs` |
| `ToastContainer` → `Toast` | Internal announcement mapping: `ToastConfiguration.Intend` becomes root `role` / `aria-live` values passed through existing `Toast.AdditionalAttributes` | `src/Bluent.UI/Components/ToastComponent/ToastContainer.razor(.cs)` |
| `ToastDefaultContent` | Internal standard title/message/icon/dismiss composition | `src/Bluent.UI/Components/ToastComponent/ToastDefaultContent.razor` |

`ToastContainer` is hosted by `Containers`; consumer setup is `<Containers />`, not a separately registered Toast JavaScript runtime. There is no Toast-specific JS module or JS interop dependency.

## Icon inventory

| Intent | Source icon |
| --- | --- |
| `None` | No intent icon |
| `Success` | `FluentIcons.CheckmarkCircle` (Filled) |
| `Info` | `FluentIcons.Info` (Filled) |
| `Warning` | `FluentIcons.Warning` (Filled) |
| `Error` | `FluentIcons.DismissCircle` (Filled) |

Icons are supplied by `ToastDefaultContent.razor`; icon styling uses the existing `color-success-1`, `color-info-1`, `color-warning-1`, and `color-danger-1` utility classes. No image, raster, SVG or Toast-specific font asset is introduced.

## Stylesheet and token inventory

| Asset / token | Use | Source |
| --- | --- | --- |
| `_toast.scss` | Toast stack geometry, surface, animation direction, RTL, reduced motion and forced colors | `src/Bluent.UI/Styles/Components/_toast.scss` |
| `components.css` | Sass-generated component source bundle | `src/Bluent.UI/Styles/Components/components.css` |
| `bluent.ui.components.min.css` | Bundled static web asset consumed by Bluent applications | `src/Bluent.UI/wwwroot/bluent.ui.components.min.css` |
| `--zIndexToast` | Stack z-order | Toast stylesheet |
| `--colorNeutralBackground1`, `--colorNeutralForeground1`, `--colorTransparentStroke` | Neutral theme surface and border | Toast stylesheet |
| `--borderRadiusMedium`, `--shadow8` | Surface shape and elevation | Toast stylesheet |
| `--fontSizeBase300`, `--lineHeightBase300`, `--spacingHorizontalSNudge` | Typography and internal spacing | Toast stylesheet |
| `--durationGentle`, `--curveEasyEase` | Entry/exit motion | Toast stylesheet |
| `Canvas`, `CanvasText` | User-agent forced-colors palette | Toast stylesheet |

Build inputs: `src/Bluent.UI/Styles/Components/components.scss` imports `_toast.scss`; `npm run build:scss --prefix src/Bluent.UI` regenerates `components.css`. The Bluent UI project build runs the configured BundlerMinifier step and regenerates the packaged static component CSS.

## Service / lifecycle behavior mapped to test coverage

| Behavior | Owning source | Focused regression |
| --- | --- | --- |
| Intent-specific root `role`, `aria-live`, `aria-atomic` | `Toast.razor` | `RootAnnouncementSemanticsFollowToastIntent` |
| Standard service/configurator intent reaches the rendered Toast root | `ToastConfigurator` → `ToastConfiguration` → `ToastContainer` → `Toast` | `StringServiceConfiguratorIntentReachesTheRootAnnouncementSemantics` |
| `RenderFragment` service overload renders consumer markup | `IToastService.ShowAsync(RenderFragment, ToastConfiguration?)` → container | `RenderFragmentServiceOverloadRendersCallerSuppliedContent` |
| Generic component service overload renders consumer component and parameters | `IToastService.ShowAsync<TContent>(ToastConfiguration?, parameters?)` → container | `GenericComponentServiceOverloadRendersCallerSuppliedComponent` |
| Consumer root attrs, `Class`, `Style`, custom child content | `Toast.razor` | `ToastPreservesRootAttributesClassStyleAndCustomContent` |
| Direct component and configuration public surface | Toast + configuration CLR types | `PublicParameterSurfaceIsExplicitAndKeepsExistingMembers` (including the unchanged public two-argument configuration constructor) |
| One close notification despite multiple animation events | `Toast.razor.cs` | `MultipleAnimationEndEventsCompleteToastOnlyOnce` |
| Pointer/keyboard focus pause and timer disposal | `Toast.razor(.cs)` | `PointerAndKeyboardFocusPauseAndResumeTheAutoDismissTimer` |
| Four items per placement and oldest-result completion | `ToastContainer.razor(.cs)` | `EachPlacementShowsAtMostFourToastsAndEvictionCompletesOldestRequest` |
| No active container completes the service task | `ToastService.cs` | `MissingToastContainerCompletesShowAsyncInsteadOfLeavingAnUnobservedTaskPending` |

## External package dependencies relevant to Toast

- `Microsoft.AspNetCore.Components.Web` supplies Blazor component/render-fragment/event callback contracts used by the package.
- `Humanizer.Core` is used by `ToastContainer.razor` for placement-to-stack CSS class names.
- The package's existing Fluent icon catalog provides the four intent icons. No additional NuGet or NPM dependency is added by #470.
