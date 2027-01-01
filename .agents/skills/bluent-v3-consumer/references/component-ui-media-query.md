# Media Query — Bluent 3.0.0 consumer reference

> Contract baseline: v3.0.0 (1886403f11e4c547d9b394b0d269e743c15f3dd5).
> API tables are generated from the compiled public-contract snapshot.

## MediaQuery

- Package: Bluent.UI
- Namespace: Bluent.UI.Components
- CLR type: Bluent.UI.Components.MediaQuery
- Family: MediaQuery
- Demo route: /components/media-queries
- Consumer role: standalone-component
- Composition: No parent component is declared by the audited consumer contract.

### Direct parameters

| Name | CLR type | Kind | EditorRequired | Default |
|---|---|---|---:|---|
| OnChange | Microsoft.AspNetCore.Components.EventCallback`1<Bluent.UI.Components.Breakpoints> | event-callback | No | Not explicitly initialized in source |
### Inherited Bluent and framework parameters

None recorded in the compiled contract.
### Cascading parameters (not consumer-settable)

None recorded in the compiled contract.
### Defaults and content slots

Defaults shown in the API tables are source declaration initializers. When no initializer is shown, the default is not inferred. RenderFragment parameters are Razor content slots; cascading parameters are supplied by the owning parent and are not consumer-settable.

# Curated consumer guidance

## Usage

```razor
<MediaQuery OnChange="HandleBreakpointChangedAsync" />

@code {
    private Breakpoints _breakpoint = Breakpoints.Xs;

    private Task HandleBreakpointChangedAsync(Breakpoints breakpoint)
    {
        _breakpoint = breakpoint;
        return Task.CompletedTask;
    }
}
```

The callback is raised once with the initial resolved breakpoint, then once for each subsequent transition to a different breakpoint. Repeated viewport changes within the same active breakpoint do not raise duplicate callbacks. Consumers should keep their own responsive content and state in the owning page/component.
## Runtime and lifecycle

- **Static SSR/prerender:** no callback is emitted while only statically rendering; browser interop starts after the component's first interactive render.
- **Interactive Server and WebAssembly:** the initial breakpoint is emitted after the browser observer is created, followed by distinct breakpoint transitions.
- **Disposal:** the observer removes all six `MediaQueryList` listeners, releases the JS object/module and the .NET callback reference, and ignores pending callbacks after teardown.
- **Reconnect/teardown:** disconnected Interactive Server calls are tolerated during cleanup; they do not justify assuming a callback was delivered while the circuit was disconnected.
## Ownership and accessibility

This component creates no DOM, focus target, keyboard interaction, ARIA role, or live region. Those are outside the responsibility of a non-visual observer. The consuming UI owns semantic structure, keyboard/focus behavior, accessible announcements and any async data states. `dir="rtl"` changes the consumer's presentation but does not reverse physical viewport width thresholds. Theme, density, forced-colors and reduced-motion preferences do not change this utility's breakpoint calculation.
