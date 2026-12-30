# MediaQuery (v3)

> **Unreleased v3 work.** This reference describes the isolated Bluent v3 task branch for Issue [#484](https://github.com/vrassouli/Bluent/issues/484). For released 2.x consumers, continue using the existing [MediaQuery reference](../../components/media-query.md).

`MediaQuery` is a non-visual browser breakpoint observer. It reports the active Bluent viewport breakpoint after interactive browser rendering and notifies the consumer when the active breakpoint changes. It does not render markup or own responsive content, data, loading, empty, error, or virtualization behavior.

## Package and namespace

```razor
@using Bluent.UI.Components
```

Package: `Bluent.UI`
Namespace: `Bluent.UI.Components`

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

## Public API

| Member | Type | Contract |
| --- | --- | --- |
| `OnChange` | `EventCallback<Breakpoints>` | Initial interactive breakpoint and subsequent distinct breakpoint transitions. |
| `DomHelper` | `IDomHelper` | Existing public injected service property retained for compatibility; consumers normally do not set it. |

`MediaQuery` inherits `ComponentBase` and has no `ChildContent`, class/style surface, arbitrary query parameter, or visual state. No new public consumer parameter is introduced by this work.

## Breakpoints and boundaries

The existing `Breakpoints` values are preserved. Resolution uses the largest matching inclusive `min-width` threshold; `Xs` is the fallback below `576px`.

| Value | Minimum width | Effective range |
| --- | ---: | --- |
| `Xs` | 0px | 0–575px |
| `Sm` | 576px | 576–767px |
| `Md` | 768px | 768–991px |
| `Lg` | 992px | 992–1199px |
| `Xl` | 1200px | 1200–1399px |
| `Xxl` | 1400px | 1400px and wider |

A viewport exactly at a threshold belongs to that threshold's breakpoint. `MediaQuery` measures the browser viewport using `window.matchMedia`; it does not observe an element/container, device orientation, arbitrary author-supplied media expressions, or CSS layout container queries.

## Runtime and lifecycle

- **Static SSR/prerender:** no callback is emitted while only statically rendering; browser interop starts after the component's first interactive render.
- **Interactive Server and WebAssembly:** the initial breakpoint is emitted after the browser observer is created, followed by distinct breakpoint transitions.
- **Disposal:** the observer removes all six `MediaQueryList` listeners, releases the JS object/module and the .NET callback reference, and ignores pending callbacks after teardown.
- **Reconnect/teardown:** disconnected Interactive Server calls are tolerated during cleanup; they do not justify assuming a callback was delivered while the circuit was disconnected.

## Ownership and accessibility

This component creates no DOM, focus target, keyboard interaction, ARIA role, or live region. Those are outside the responsibility of a non-visual observer. The consuming UI owns semantic structure, keyboard/focus behavior, accessible announcements and any async data states. `dir="rtl"` changes the consumer's presentation but does not reverse physical viewport width thresholds. Theme, density, forced-colors and reduced-motion preferences do not change this utility's breakpoint calculation.

## Design, source and verification

- [Design/API contract](../design/MEDIAQUERY-DESIGN-AND-API-CONTRACT.md)
- [API and asset inventory](../design/MEDIAQUERY-API-ASSET-INVENTORY.md)
- [Issue #484 evidence log](../quality/evidence/issue-484/README.md) and [AI technical/design/accessibility review](../quality/evidence/issue-484/AI-REVIEW.md)
- Source: `src/Bluent.UI/Components/MediaQueryComponent/MediaQuery.cs`
- Interop: `src/Bluent.UI/Interops/MediaQueryInterop.cs`
- Browser observer: `src/Bluent.UI.Scripts/src/MediaQuery/MediaQuery.ts`
- Showcase: `/components/media-queries`

The editable design contract, AI-reviewed and accepted under delegated review, is in the owned Bluent v3 Penpot file, page `1af586cb-2d33-8029-8009-173384a712ae`, board `1af586cb-2d33-8029-8009-173384d852bc`. The page and board are marked AI REVIEWED · DESIGN ACCEPTED (DELEGATED). This is not an independent human designer signature or pixel-diff certification.

Current automated evidence is recorded in the issue evidence log. A successful renderer test or JavaScript contract probe is not a substitute for the real Chrome/Edge × Interactive Server/WebAssembly runtime checks. Browser-emulated forced-colors is not native OS contrast certification, and DOM/AX inspection is not spoken screen-reader testing.

## Integration status (2026-12-23)

PR #647 merged into the unreleased `bluent-v3` branch on 2026-12-13. This source integration is not a NuGet release. The older pre-merge status in the introductory note is superseded by this reconciliation.
