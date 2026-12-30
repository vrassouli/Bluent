# WizardStep — API and asset inventory (#521)

## Source map

| Responsibility | File |
| --- | --- |
| Root panel markup | `src/Bluent.UI/Components/WizardComponent/WizardStep.razor` |
| Registration, title refresh, index callback, focus and disposal | `src/Bluent.UI/Components/WizardComponent/WizardStep.razor.cs` |
| Parent-owned step registry/progress/navigation | `src/Bluent.UI/Components/WizardComponent/Wizard.razor(.cs)` |
| Parent/step styles | `src/Bluent.UI/Styles/Components/_wizard.scss` |
| Parent demo (includes step composition) | `src/Bluent.UI.Demo.Pages/Pages/Components/Wizards.razor` |
| InteractiveServer fixture | `src/Bluent.UI.Demo.SSR/Components/Pages/WizardsServerProbe.razor` |
| InteractiveWebAssembly fixture | `src/Bluent.UI.Demo.Interactive.Client/Pages/WizardsWebAssemblyProbe.razor` |
| Focused renderer and public API regressions | `tests/RegexSampleGeneratorTest/WizardRenderSemanticsTests.cs` |
| Browser probe | `scripts/quality/probe_v3_wizard.mjs` |

## Direct parameters (source readback)

| Parameter | Type | Default | Lifecycle / behavior |
| --- | --- | --- | --- |
| Title | `string?` | null | When changed, requests parent progress-label refresh. |
| ChildContent | `RenderFragment?` | null | Consumer-owned content. |
| DeferredLoading | `bool` | false | Mounts fragment only when current while preserving panel shell. |
| Index | `int?` | null | Registration insertion position; invalid/null appends. |
| IndexChanged | `EventCallback<int?>` | default | Awaited on initial assigned index and sibling reindex. |

## Inherited parameters/members

`AdditionalAttributes:Dictionary<string,object>?` (capture unmatched values), `Class:string?`, `Style:string?`, `Tooltip:string?`, `TooltipContent:RenderFragment?`, `TooltipPlacement:Placement=Top`, `TooltipAppearance:PopoverAppearance=Default`, `DisplayTooltipArrow:bool=false`, computed `Id` (unmatched `id` or generated), `GetClasses()` and `SetStateHasChanged()`. `DisposeAsync()` remains inherited in the public surface; WizardStep overrides the virtual lifecycle method to call parent unregister and base tooltip cleanup. No new public declaration is needed.

## Assets and dependencies

- Existing `_wizard.scss` is the only component style asset used; WizardStep adds no independent style file or global CSS token.
- Existing English and Persian Wizard resources are parent-owned; WizardStep itself introduces no local strings or resources.
- No JS module, global listener, icon, font, npm or runtime package dependency is introduced.
- The parent Wizard provides the `Wizard` cascading parameter; using the component outside that parent is invalid and throws on initialization.

## Known behavior boundaries

- Parent Wizard owns order, visible step titles, current index, action buttons, direct title navigation and focus movement.
- Child fragment owns validation, loading/error/retry/success content and application state.
- No built-in Size/Density/Appearance/Disabled/Selected/Completed/Valid/Error/Loading/Validation parameter or independent keyboard contract exists.
- `DeferredLoading` causes inactive child component instances to be disposed/recreated; panel registration does not disappear.
