# Wizard — public API and asset inventory (#479)

## Source map

| Responsibility | File |
| --- | --- |
| Root markup and progress list | `src/Bluent.UI/Components/WizardComponent/Wizard.razor` |
| Root state/navigation/lifecycle | `src/Bluent.UI/Components/WizardComponent/Wizard.razor.cs` |
| Stable step panel | `src/Bluent.UI/Components/WizardComponent/WizardStep.razor` |
| Step registration/disposal | `src/Bluent.UI/Components/WizardComponent/WizardStep.razor.cs` |
| Styles | `src/Bluent.UI/Styles/Components/_wizard.scss` |
| Resources | `src/Bluent.UI/Components/WizardComponent/Resources/` |
| Demo | `src/Bluent.UI.Demo.Pages/Pages/Components/Wizards.razor` |
| InteractiveServer browser fixture | `src/Bluent.UI.Demo.SSR/Components/Pages/WizardsServerProbe.razor` |
| InteractiveWebAssembly browser fixture | `src/Bluent.UI.Demo.Interactive.Client/Pages/WizardsWebAssemblyProbe.razor` |
| Browser probe and evidence | `scripts/quality/probe_v3_wizard.mjs`, `docs/v3/quality/evidence/issue-479/` |
| Tests | `tests/RegexSampleGeneratorTest/WizardRenderSemanticsTests.cs` |

## Direct public parameters

### Wizard

| Name | Type | Default |
| --- | --- | --- |
| ChildContent | `RenderFragment?` | null |
| Orientation | `Orientation` | Horizontal |
| DisplayStepTitles | `bool` | true |
| StepTitleClass | `string?` | null |
| DisplayNavigationButtons | `bool` | true |
| NavigateOnStepClick | `bool` | false |
| LabelNext / LabelPrevious / LabelCancel / LabelDone | `string` | English labels |
| SubmitWhenDone | `bool` | false |
| CanCancel | `bool` | false |
| AllowNext / AllowPrevious | `bool` | true |
| CurrentStep | `int` | 0 |
| CurrentStepChanged | `EventCallback<int>` | default |
| OnNext / OnDone / OnPrevious / OnCancel | `EventCallback` | default |

### WizardStep

| Name | Type | Default |
| --- | --- | --- |
| Title | `string?` | null |
| ChildContent | `RenderFragment?` | null |
| DeferredLoading | `bool` | false |
| Index | `int?` | null |
| IndexChanged | `EventCallback<int?>` | default |

The direct parameter lists are guarded by reflection assertions in the focused renderer suite. No consumer-facing API, enum, method, service or event is added.

## Inherited public surface

Both `Wizard` and `WizardStep` inherit these members from `BluentUiComponentBase` / `BluentComponentBase`:

| Member | Declaring base | Type / default | Notes |
| --- | --- | --- | --- |
| `AdditionalAttributes` | `BluentComponentBase` | `Dictionary<string, object>?` | Capture-unmatched-values parameter; an `id` supplied here becomes the component `Id`. |
| `Class` | `BluentComponentBase` | `string?` | Additional CSS class. |
| `Style` | `BluentComponentBase` | `string?` | Inline style string. |
| `Tooltip` | `BluentUiComponentBase` | `string?` | Optional text tooltip. |
| `TooltipContent` | `BluentUiComponentBase` | `RenderFragment?` | Optional rich tooltip content; takes precedence over text. |
| `TooltipPlacement` | `BluentUiComponentBase` | `Placement`, `Top` | Tooltip placement. |
| `TooltipAppearance` | `BluentUiComponentBase` | `PopoverAppearance`, `Default` | Tooltip surface appearance. |
| `DisplayTooltipArrow` | `BluentUiComponentBase` | `bool`, `false` | Shows the tooltip arrow. |

`Id` is a public computed getter, not a `[Parameter]`; it uses an unmatched `id` attribute when present or creates an identifier. `GetClasses()` is public and overridden by `Wizard` / `WizardStep`; `SetStateHasChanged()` is inherited. `DisposeAsync()` remains the inherited virtual `IAsyncDisposable` lifecycle member; Wizard explicitly re-maps the interface cleanup (non-public) to clear pending focus and mark itself disposed before base cleanup, without adding a new public declared method. WizardStep overrides the inherited method to unregister itself before base cleanup. Protected helpers and the private injected tooltip service are not part of the consumer public API.

## Runtime, render-mode and performance risk matrix

| Environment / concern | Supported behavior and risk | Evidence / boundary |
| --- | --- | --- |
| Static SSR / prerender | Initial progress and active step HTML render. Event callbacks and programmatic focus are not interactive until hydration. Step registration runs during prerender and runs again in the interactive component instance. | Server route HTML plus live InteractiveServer probe. Consumer callbacks cannot dispatch from static HTML. |
| InteractiveServer | Navigation and callbacks run through the circuit. Focus uses `ElementReference.FocusAsync`; a disconnected circuit may prevent focus restoration, and `JSDisconnectedException` is handled. | Production-published Chrome InteractiveServer, SignalR 101 and 32 Chromium assertions; full AX tree and desktop/mobile captures retained. |
| InteractiveWebAssembly | Same component event/cascade contract; focus interop is local to browser runtime. | Production-published Chrome InteractiveWebAssembly, 32 Chromium assertions; full AX tree and desktop/mobile captures retained. The client fixture intentionally renders the actual Wizard components without adding a project reference to Demo.Pages. |
| Dynamic steps | Registration, insertion, removal and index changes are sequential; inserting before current preserves the same active step object. Removing current selects a valid neighbor and updates the controlled index. | Renderer regression test covers before-current insertion, sibling IndexChanged, current-step removal/replacement and empty teardown. Live browser probes cover navigation and focus; dynamic DOM insertion/removal is not separately driven in the browser. |
| Many step children | One progress item and one stable panel shell are retained per step. There is no virtualization/provider API. | Wizard is a finite workflow composition; for large step content prefer `DeferredLoading`. |
| `DeferredLoading` | Keeps the panel shell but mounts only active child subtree. Revisited child components are recreated; child-local state is not durable. | Renderer and live browser test verify mounting and parent-owned value restoration. |
| Errors / loading / empty | Validation, async data loading, retry, empty/error presentation and persistence belong to the consumer's child content and callbacks. Empty Wizard disables built-in navigation. | Renderer tests cover empty state; application-specific states are consumer-owned. |

## Assets and dependencies

Two embedded ResX resources (English/fa-IR), one marker class and one SCSS source imported by the existing components stylesheet. No JavaScript module, global registration, new runtime package, icon/font asset or global design token is introduced.
