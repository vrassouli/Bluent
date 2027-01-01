# Wizard Step — Bluent 3.0.0 consumer reference

> Contract baseline: v3.0.0 (1886403f11e4c547d9b394b0d269e743c15f3dd5).
> API tables are generated from the compiled public-contract snapshot.

## WizardStep

- Package: Bluent.UI
- Namespace: Bluent.UI.Components
- CLR type: Bluent.UI.Components.WizardStep
- Family: Wizard
- Demo route: /components/wizard-steps
- Consumer role: nested-child
- Parent component: Wizard
- Composition: WizardStep is a Wizard step.

### Direct parameters

| Name | CLR type | Kind | EditorRequired | Default |
|---|---|---|---:|---|
| ChildContent | Microsoft.AspNetCore.Components.RenderFragment | render-fragment | No | Not explicitly initialized in source |
| DeferredLoading | Boolean | parameter | No | Not explicitly initialized in source |
| Index | System.Nullable`1<Int32> | parameter | No | Not explicitly initialized in source |
| IndexChanged | Microsoft.AspNetCore.Components.EventCallback`1<System.Nullable`1<Int32>> | event-callback | No | Not explicitly initialized in source |
| Title | String | parameter | No | Not explicitly initialized in source |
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

| Name | CLR type | Kind | EditorRequired | Default |
|---|---|---|---:|---|
| Wizard | Bluent.UI.Components.Wizard | cascading-parameter | No | Not explicitly initialized in source |
### Declared public CLR methods

These are public CLR declarations, not automatically supported consumer operations. Call only methods documented as consumer-callable.

- DisposeAsync():System.Threading.Tasks.ValueTask | generic=0
- GetClasses():System.Collections.Generic.IEnumerable`1<String> | generic=0

### Referenced public types

Use only the exact enum members listed in the Enum members section and the enum catalog; do not infer missing members.

- Bluent.UI.Components.Wizard


### Enum members

#### Bluent.UI.Components.PopoverAppearance

Default, Brand, Inverted

#### Bluent.UI.Components.Placement

Top, Bottom, Left, Right, TopStart, TopEnd, RightStart, RightEnd, BottomStart, BottomEnd, LeftStart, LeftEnd

### Defaults and content slots

Defaults shown in the API tables are source declaration initializers. When no initializer is shown, the default is not inferred. RenderFragment parameters are Razor content slots; cascading parameters are supplied by the owning parent and are not consumer-settable.

# Curated consumer guidance

## Package, namespace and composition

Package: `Bluent.UI` · namespace: `Bluent.UI.Components`.

A `WizardStep` must be nested inside `Wizard`. The component throws `InvalidOperationException` during initialization if the required parent cascade is absent.

```razor
@using Bluent.UI.Components

<Wizard>
    <WizardStep Title="Account">
        <AccountFields Model="@account" />
    </WizardStep>
    <WizardStep Title="Review" DeferredLoading="true">
        <AccountReview Model="@account" />
    </WizardStep>
</Wizard>
```

This snippet uses only the existing public component API. A runnable, interactive source-owned composition is available at `/components/wizards` and the focused WizardStep section in that showcase.
## Lifecycle and content states

| State | Panel shell | Child content | Owner |
| --- | --- | --- | --- |
| Current | Visible; `current` styling class | Rendered | WizardStep renders its fragment; consumer owns its state. |
| Inactive, eager | Hidden; stable named shell | Remains rendered | WizardStep. |
| Inactive, deferred | Hidden; stable named shell | Not rendered | `DeferredLoading` controls mounting. |
| Re-activated, deferred | Visible; same registered step | Fragment rendered again; child components may be new instances | Consumer must keep durable state outside transient child instances. |
| Insert/remove/reorder | Shell follows registered component identity | Normal fragment lifecycle | Parent Wizard updates sibling indexes and invokes `IndexChanged`. |
| Disposal | Removed from parent registration; parent reindexes remaining steps | Fragment disposed by Blazor | WizardStep unregisters, then invokes base async disposal. |

`Title` updates trigger a parent refresh so its progress label remains synchronized. `IndexChanged` callbacks are awaited; a callback exception is not silently swallowed. Disposing a step unregisters it from the parent. When the current step is removed, the parent chooses a valid surviving step and may restore focus to its panel.
## State and styling boundaries

WizardStep itself has no `Size`, `Density`, `Appearance`, `Disabled`, `Selected`, `Completed`, `Valid`, `Loading`, `Error`, validation callback or progress API. Do not invent these as step states or add them as local parameters. The visible content state (including validation errors, loading/retry, success and explanatory status) belongs in consumer `ChildContent`. Progress state, current stage, title navigation and action-row visuals belong to the parent Wizard.

The panel inherits direction and the parent Wizard content track. The WizardStep root itself adds no background, border, padding, size or appearance variant; the parent's `.panels` track supplies the shared layout spacing, and the consumer's `ChildContent` supplies its own visual controls. Do not create standalone Size/Density/Appearance variants for this child: the source exposes no such API. Its inherited `Class`/`Style` and unmatched native attributes remain the caller customization points. Content should use existing Bluent components/tokens and logical CSS properties, reflow naturally in RTL/LTR, preserve readable Persian text, and avoid fixed widths that cause horizontal overflow. Theme surface, light/dark/brand values, forced-colors system colors, focus visibility and reduced-motion behavior are supplied by the existing Wizard composition and shared styles; WizardStep adds no private design token, JS asset or global event listener.
