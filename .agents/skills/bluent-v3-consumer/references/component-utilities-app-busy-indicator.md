# App Busy Indicator — Bluent 3.0.0 consumer reference

> Contract baseline: v3.0.0 (1886403f11e4c547d9b394b0d269e743c15f3dd5).
> API tables are generated from the compiled public-contract snapshot.

## AppBusyIndicator

- Package: Bluent.UI.Utilities
- Namespace: Bluent.UI.Utilities
- CLR type: Bluent.UI.Utilities.AppBusyIndicator
- Family: AppBusyIndicator
- Demo route: /components/app-busy-indicators
- Consumer role: standalone-component
- Composition: No parent component is declared by the audited consumer contract.

### Direct parameters

| Name | CLR type | Kind | EditorRequired | Default |
|---|---|---|---:|---|
| AriaLabel | String | parameter | No | Not explicitly initialized in source |
| Style | String | parameter | No | "position: absolute |
### Inherited Bluent and framework parameters

None recorded in the compiled contract.
### Cascading parameters (not consumer-settable)

None recorded in the compiled contract.
### Declared public CLR methods

These are public CLR declarations, not automatically supported consumer operations. Call only methods documented as consumer-callable.

- Dispose():Void | generic=0

### Defaults and content slots

Defaults shown in the API tables are source declaration initializers. When no initializer is shown, the default is not inferred. RenderFragment parameters are Razor content slots; cascading parameters are supplied by the owning parent and are not consumer-settable.

# Curated consumer guidance

## Purpose and composition

`AppBusyIndicator` is a non-modal, non-blocking application-shell signal for ongoing work whose completion is not measurable. It composes the existing indeterminate large `Bluent.UI.Components.ProgressBar`; it does not create another spinner, overlay, backdrop, focus manager or operation controller.

Place one instance in the shell or positioned region whose activity it represents. The default inline style places a thin strip at the host's block-start edge using logical insets. The ancestor must establish the desired containing block, normally with `position: relative`. The existing `Style` parameter remains the escape hatch for other placement.
## Registration and use

Register the main UI and Utilities packages in the application service collection:

```csharp
using Bluent.UI.Extensions;
using Bluent.UI.Utilities.Extensions;

builder.Services
    .AddBluentUI()
    .AddBluentUtilities();
```

Place the component once in a positioned shell and use the service around the actual work:

```razor
@using Bluent.UI.Utilities
@using Bluent.UI.Utilities.Abstractions
@inject IBusyIndicator BusyIndicator

<div class="app-shell" aria-busy="@_isSaving">
    <AppBusyIndicator AriaLabel="Saving changes" />
    @ChildContent
</div>

@code {
    private bool _isSaving;

    private async Task SaveAsync()
    {
        _isSaving = true;
        BusyIndicator.SetBusy();
        try
        {
            await SaveChangesAsync();
        }
        finally
        {
            BusyIndicator.SetIdeal();
            _isSaving = false;
        }
    }
}
```

Always pair `SetBusy()` with `SetIdeal()` in `finally`, including cancellation and exceptions. `SetIdeal` is the established public spelling and is intentionally retained for compatibility.
## Semantics and accessibility

- The nested indeterminate ProgressBar retains `role="progressbar"`, `aria-valuemin="0"` and `aria-valuemax="100"`; it omits `aria-valuenow` while indeterminate.
- `AriaLabel` supplies an accessible name. When omitted, the resource key `ApplicationBusy` resolves to the English fallback or the included `fa-IR` translation.
- The indicator itself does **not** set `aria-busy`, create a live region, or announce completion/error. The application owns the affected busy region, task-specific status text, success/error outcome and `aria-busy` lifetime.
- The progress strip is informational, not a control. It does not create a tab stop or focus styling, does not intercept pointer input, and does not disable unrelated content.
- It subscribes to the status event during initialization, synchronizes from `IsBusy`, dispatches UI updates through the Blazor renderer, and unsubscribes during disposal.
## Visual and responsive behavior

- Use the existing ProgressBar component and its Fluent-aligned track/foreground tokens; do not introduce AppBusyIndicator-specific global color or motion tokens.
- Default geometry is a narrow top-edge strip positioned by logical `inset-inline` and `inset-block-start` properties.
- Light/dark values come from the ProgressBar theme contract. RTL placement follows the host writing direction.
- The strip is non-blocking and does not dim content or cover the viewport. For a local busy region, put the component inside that region's positioned host.
- Reduced-motion and forced-colors behavior are inherited from the nested ProgressBar. Browser emulation is not a substitute for native OS contrast verification.
