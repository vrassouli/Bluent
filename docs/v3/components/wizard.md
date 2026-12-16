# Wizard — guided multi-step workflows

> **Bluent v3 task branch only · unreleased.** The [2.x Wizard reference](../../components/wizard.md) and released packages remain authoritative for released consumers.

`Wizard` composes an ordered set of `WizardStep` children. It owns step registration, progress presentation, built-in navigation requests and focus movement. The application owns data, validation policy, persistence, routing and business completion.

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

## Wizard parameters

| Parameter | Type | Default | Behavior |
| --- | --- | --- | --- |
| `ChildContent` | `RenderFragment?` | null | Nested WizardStep children. |
| `Orientation` | `Orientation` | Horizontal | Direction of the progress sequence: horizontal above the panel, vertical rail beside it. |
| `DisplayStepTitles` | `bool` | true | Hides title visually when false but retains the accessible name. |
| `StepTitleClass` | `string?` | null | Extra progress-title class. |
| `DisplayNavigationButtons` | `bool` | true | Shows Previous, optional Cancel and Next/Done. |
| `NavigateOnStepClick` | `bool` | false | Uses native buttons to permit direct navigation; does not validate. |
| `LabelNext` / `LabelPrevious` / `LabelCancel` / `LabelDone` | `string` | English labels | Consumer-localizable navigation text. |
| `SubmitWhenDone` | `bool` | false | Makes final action a submit button; does not persist or invoke OnDone. |
| `CanCancel` | `bool` | false | Shows Cancel. |
| `AllowNext` / `AllowPrevious` | `bool` | true | Gate built-in Next/Done and Previous buttons; not validators. |
| `CurrentStep` | `int` | 0 | Zero-based current index. |
| `CurrentStepChanged` | `EventCallback<int>` | default | Awaited step-change request. |
| `OnNext`, `OnPrevious`, `OnDone`, `OnCancel` | `EventCallback` | default | Awaitable consumer lifecycle callbacks. |

## Independent WizardStep reference

The child panel also has a dedicated [WizardStep reference](wizard-step.md), [design/API contract](../design/WIZARDSTEP-DESIGN-AND-API-CONTRACT.md), and [API/asset inventory](../design/WIZARDSTEP-API-ASSET-INVENTORY.md) under Issue #521. That record covers the child’s stable panel shell, inherited attributes, deferred fragment lifecycle and parent/child ownership boundary without duplicating the parent Wizard navigation contract.

## WizardStep parameters

| Parameter | Type | Default | Behavior |
| --- | --- | --- | --- |
| `Title` | `string?` | null | Progress title; empty titles use localized Step N fallback. |
| `ChildContent` | `RenderFragment?` | null | Step content. |
| `DeferredLoading` | `bool` | false | Unmounts inactive child subtree; child-local state is recreated on reactivation. |
| `Index` | `int?` | null | Optional requested registration index; null/out-of-range appends. |
| `IndexChanged` | `EventCallback<int?>` | default | Actual registration index and later index updates. |

A WizardStep must be nested in Wizard. It registers asynchronously and unregisters on disposal. Insertions/removals reindex subsequent steps. Removing the active step chooses a nearest valid surviving step and restores focus to its panel when one remains.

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

## Evidence boundary

Renderer tests pass 16/16 and cover API compatibility, list/current-step markup, panel ID references, inactive hiding, native title buttons, DeferredLoading, dynamic step insertion/removal, callback ordering/failure, nonzero initial steps and fa-IR resources. Production Chrome InteractiveServer and InteractiveWebAssembly each pass 32/32 local browser assertions with full AX trees and desktop/mobile screenshots. Coverage includes focus, keyboard, RTL, Light/Dark, 390/320px reflow with one-line, non-clipped compact progress titles, reduced-motion and browser-emulated forced-colors. Edge, native OS Contrast Themes and spoken AT remain unverified; HtmlRenderer/Chromium emulation do not certify those environments.
