# AppBusyIndicator — v3 component record

> **Merged into `bluent-v3` via [PR #652](https://github.com/vrassouli/Bluent/pull/652) on 2026-12-14; Issue #490 is Closed and Project #5 is Done. Unreleased v3 only.** This page records the integrated v3 implementation, not a released NuGet API. Existing 2.x consumers must continue to use the [2.x AppBusyIndicator reference](../../components/app-busy-indicator.md). See the [acceptance review](../quality/reviews/issue-490.md) and [retained evidence](../quality/evidence/issue-490/README.md).

## Identity and provenance

| Field | Record |
|---|---|
| Package / namespace | `Bluent.UI.Utilities` / `Bluent.UI.Utilities` |
| Component source | `src/Bluent.UI.Utilities/AppBusyIndicator.razor(.cs)` |
| Service contract | `src/Bluent.UI.Utilities/Abstractions/IBusyIndicator.cs` |
| Service implementation | `src/Bluent.UI.Utilities/Services/BusyIndicator.cs` |
| Local resources | `src/Bluent.UI.Utilities/Resources/AppBusyIndicatorResources*.resx` |
| Demo | `/components/app-busy-indicators` — `src/Bluent.UI.Demo.Pages/Pages/Components/AppBusyIndicators.razor` |
| Focused tests | `tests/RegexSampleGeneratorTest/AppBusyIndicatorTests.cs` |
| Design | Owned Penpot file **Bluent v3 Design System**, page `98 · AppBusyIndicator anatomy, behavior & accessibility · #490`, page id `cc9c0965-9d7a-8047-8009-181bab1bb890` |
| Design boards | Anatomy/shell `cc9c0965-9d7a-8047-8009-181bdad83006`; placement/theme/direction `cc9c0965-9d7a-8047-8009-181bdc1cf523`; accessibility/lifecycle `cc9c0965-9d7a-8047-8009-181bddc8cf27` |
| Design/API contract | [APPBUSYINDICATOR-DESIGN-AND-API-CONTRACT.md](../design/APPBUSYINDICATOR-DESIGN-AND-API-CONTRACT.md) |
| API / asset inventory | [APPBUSYINDICATOR-API-ASSET-INVENTORY.md](../design/APPBUSYINDICATOR-API-ASSET-INVENTORY.md) |
| Migration | [M127](../design/MIGRATION-IMPACT-LEDGER.md) |
| Issue / branch | [#490](https://github.com/vrassouli/Bluent/issues/490) / `v3/issue-490-appbusyindicator` |
| Integration target | `bluent-v3` only |

The Penpot boards are editable design artifacts and remain **DRAFT** until implementation parity and the applicable review are recorded. Their design direction composes the accepted Spinner (#448) and ProgressBar (#449) foundations; it does not claim independent human designer sign-off or pixel-diff certification.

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

## Public API

### AppBusyIndicator

| Parameter | CLR type | Default | Contract |
|---|---|---|---|
| `Style` | `string` | `position: absolute; inset-inline: 0; inset-block-start: 0;` | Inline style for the host strip. Existing parameter retained; consumers can override placement. |
| `AriaLabel` | `string?` | `null` | Additive accessible name forwarded to the nested ProgressBar. Empty/whitespace uses the localized default. |

`AppBusyIndicator` remains a plain `ComponentBase` component; the inherited Bluent base/Tooltip API is not introduced. It owns event subscription and disposal.

### IBusyIndicator

| Member | Contract |
|---|---|
| `StatusChanged` | Raised on aggregate idle↔busy transitions. The event args expose `IsBusy`. |
| `SetBusy()` | Adds one outstanding operation to the reference count. |
| `SetIdeal()` | Releases one outstanding operation. Unmatched releases at zero are ignored. |
| `IsBusy` | Additive default interface property exposing the current snapshot. Existing custom implementations need not implement it immediately; override it to support initial-state synchronization. |

The built-in scoped service is thread-safe. It emits only the `0 → 1` and `1 → 0` transitions; intermediate count changes do not cause redundant renders. Reentrant and concurrent transitions are queued and delivered in order. The service does not track cancellation tokens, operation identities or task completion.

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

## Known boundaries

- `IsBusy` defaults to `false` for legacy custom `IBusyIndicator` implementations that do not override the new snapshot property. Their `StatusChanged` notifications continue to update a mounted component, but initial state cannot be recovered from an implementation that does not expose it.
- The scope does not add a task collection, cancellation, timeout, delay, percent value, content lock, fullscreen overlay or live-announcement API.
- `AddBluentUtilities()` is required to resolve the built-in service; register it once per application service collection / render-mode host.

## Verification

Focused renderer/service coverage is in `AppBusyIndicatorTests.cs`. Retained results and exact commands are tracked in [Issue #490 evidence](../quality/evidence/issue-490/README.md). Local browser/runtime, production host and hosted exact-head checks must be recorded there before the issue advances to Review. Native Windows Contrast Themes, spoken assistive technology and independent human design sign-off must not be inferred from HtmlRenderer or browser emulation.

## Release boundary

This work is unreleased and isolated to the v3 task branch. Do not edit the existing 2.x reference, merge to `Dev`/`main`, publish NuGet packages or deploy a stable application from this task.


WebAssembly browser acceptance reuses the same showcase on `/compatibility/app-busy-indicators-wasm`, routed by `src/Bluent.UI.Demo.Interactive.Client/Pages/AppBusyIndicatorsWebAssemblyProbe.razor`. The dedicated 4-cell browser matrix and evidence paths are recorded in `docs/v3/quality/evidence/issue-490/README.md`.
