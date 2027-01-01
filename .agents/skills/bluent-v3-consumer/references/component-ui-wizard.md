# Wizard — Bluent 3.0.0 consumer reference

> Contract baseline: v3.0.0 (1886403f11e4c547d9b394b0d269e743c15f3dd5).
> API tables are generated from the compiled public-contract snapshot.

## Wizard

- Package: Bluent.UI
- Namespace: Bluent.UI.Components
- CLR type: Bluent.UI.Components.Wizard
- Family: Wizard
- Demo route: /components/wizards
- Consumer role: standalone-component
- Composition: No parent component is declared by the audited consumer contract.

### Direct parameters

| Name | CLR type | Kind | EditorRequired | Default |
|---|---|---|---:|---|
| AllowNext | Boolean | parameter | No | true |
| AllowPrevious | Boolean | parameter | No | true |
| CanCancel | Boolean | parameter | No | Not explicitly initialized in source |
| ChildContent | Microsoft.AspNetCore.Components.RenderFragment | render-fragment | No | Not explicitly initialized in source |
| CurrentStep | Int32 | parameter | No | Not explicitly initialized in source |
| CurrentStepChanged | Microsoft.AspNetCore.Components.EventCallback`1<Int32> | event-callback | No | Not explicitly initialized in source |
| DisplayNavigationButtons | Boolean | parameter | No | true |
| DisplayStepTitles | Boolean | parameter | No | true |
| LabelCancel | String | parameter | No | "Cancel" |
| LabelDone | String | parameter | No | "Done" |
| LabelNext | String | parameter | No | "Next" |
| LabelPrevious | String | parameter | No | "Previous" |
| NavigateOnStepClick | Boolean | parameter | No | Not explicitly initialized in source |
| OnCancel | Microsoft.AspNetCore.Components.EventCallback | event-callback | No | Not explicitly initialized in source |
| OnDone | Microsoft.AspNetCore.Components.EventCallback | event-callback | No | Not explicitly initialized in source |
| OnNext | Microsoft.AspNetCore.Components.EventCallback | event-callback | No | Not explicitly initialized in source |
| OnPrevious | Microsoft.AspNetCore.Components.EventCallback | event-callback | No | Not explicitly initialized in source |
| Orientation | Bluent.UI.Components.Orientation | parameter | No | Orientation.Horizontal |
| StepTitleClass | String | parameter | No | Not explicitly initialized in source |
| SubmitWhenDone | Boolean | parameter | No | Not explicitly initialized in source |
### Inherited Bluent and framework parameters

| Name | CLR type | Kind | EditorRequired | Default |
|---|---|---|---:|---|
| DisplayTooltipArrow | Boolean | parameter | No | Not explicitly initialized in source |
| Tooltip | String | parameter | No | Not explicitly initialized in source |
| TooltipAppearance | Bluent.UI.Components.PopoverAppearance | parameter | No | PopoverAppearance.Default |
| TooltipContent | Microsoft.AspNetCore.Components.RenderFragment | render-fragment | No | Not explicitly initialized in source |
| TooltipPlacement | Bluent.UI.Components.Placement | parameter | No | Placement.Top |
| AdditionalAttributes | System.Collections.Generic.Dictionary`2<String,Object> | parameter | No | Not explicitly initialized in source |
| Class | String | parameter | No | Not explicitly initialized in source |
| Style | String | parameter | No | Not explicitly initialized in source |
### Cascading parameters (not consumer-settable)

None recorded in the compiled contract.
### Declared public CLR methods

These are public CLR declarations, not automatically supported consumer operations. Call only methods documented as consumer-callable.

- GetClasses():System.Collections.Generic.IEnumerable`1<String> | generic=0

### Referenced public types

Use only the exact enum members listed in the Enum members section and the enum catalog; do not infer missing members.

- Bluent.UI.Components.Orientation


### Enum members

#### Bluent.UI.Components.Orientation

Horizontal, Vertical

#### Bluent.UI.Components.PopoverAppearance

Default, Brand, Inverted

#### Bluent.UI.Components.Placement

Top, Bottom, Left, Right, TopStart, TopEnd, RightStart, RightEnd, BottomStart, BottomEnd, LeftStart, LeftEnd

### Defaults and content slots

Defaults shown in the API tables are source declaration initializers. When no initializer is shown, the default is not inferred. RenderFragment parameters are Razor content slots; cascading parameters are supplied by the owning parent and are not consumer-settable.

# Curated consumer guidance

## Package and usage

Package `Bluent.UI`, namespace `Bluent.UI.Components`. Interactive showcase: `/components/wizards`.

```razor
@using Bluent.UI.Components
<Wizard @bind-CurrentStep="_currentStep" OnNext="ValidateCurrentStepAsync" OnDone="SaveAsync">
    <WizardStep Title="Details"><!-- Application-owned fields --></WizardStep>
    <WizardStep Title="Review" DeferredLoading="true"><!-- Review content --></WizardStep>
</Wizard>
```

`CurrentStep` is a zero-based index. Supplying `CurrentStepChanged` makes it parent-owned; the callback is awaited and the parent must update the bound value. Without the callback, Wizard maintains a local index while accepting intentional external parameter changes.
## Navigation and lifecycle

- Next awaits `OnNext` before requesting the next step; Previous awaits `OnPrevious`. A callback failure prevents transition.
- On the final step, `OnDone` is awaited only when `SubmitWhenDone=false`. With submit enabled, the final control submits its containing form and the application owns processing.
- Cancel only calls `OnCancel`. Cancel policy and cleanup remain consumer-owned.
- `AllowNext` and `AllowPrevious` only gate the built-in controls. They do not guard direct title navigation or act as async validators.
- Step panels remain stable named `role=group` sections; inactive panels are hidden. After a successful navigation request, the active panel receives focus.
- No completed-step collection, per-step validator, async provider, persistence, URL synchronization, virtualization or custom arrow-key API exists.
## Semantics and accessibility

When `DisplayStepTitles=false`, labels use a component-scoped `.bui-wizard-visually-hidden` utility, so accessible names do not depend on a host Bootstrap stylesheet.

The progress sequence is an ordered list, not a tablist or menu. Exactly one item exposes `aria-current="step"`. Step titles use native buttons only when `NavigateOnStepClick` is enabled; otherwise they are static. Each step panel is a stable section with `role="group"`, an `aria-labelledby` reference to its progress item, `tabindex="-1"` and `hidden` when inactive. Native Tab, Shift+Tab, Enter and Space behavior is retained; Wizard does not capture arrow keys or claim tablist keyboard semantics.

The component inherits document direction and uses logical CSS properties. The vertical rail sits at inline-start in RTL. Long titles wrap only at natural word boundaries; the compact mobile progress row stretches across its available inline size. The vertical layout reflows above the panel at 640px. CSS uses existing theme tokens, visible focus styles, reduced-motion handling and forced-colors system values. Browser emulation does not certify native OS contrast or spoken screen-reader output.

Progress labels and generated Step N titles have English and fa-IR resources. Navigation labels remain public strings for application localization.
## Migration note

The v3 `Orientation` meaning is clarified as the progress-sequence direction: Horizontal is a top row and Vertical is a side rail. The v2 visual arrangement differs, although the parameter name, enum type and default remain unchanged. Review the rendered layout when migrating an existing Orientation setting.
