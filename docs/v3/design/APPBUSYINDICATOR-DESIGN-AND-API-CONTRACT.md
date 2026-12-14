# AppBusyIndicator — v3 design and API contract

Issue: [#490](https://github.com/vrassouli/Bluent/issues/490)  
Task branch: `v3/issue-490-appbusyindicator` → `bluent-v3`  
Status: implementation in progress; editable Penpot design is DRAFT.  
Release status: unreleased v3 work only.

## Design source

Owned Penpot file **Bluent v3 Design System**, file `b64f6665-c9ab-80b5-8008-c4ac99d9d000`.

Page `98 · AppBusyIndicator anatomy, behavior & accessibility · #490`, id `cc9c0965-9d7a-8047-8009-181bab1bb890`.

| Board | Penpot node | Scope |
|---|---|---|
| App shell anatomy | `cc9c0965-9d7a-8047-8009-181bdad83006` | Top-edge signal, positioned host, no backdrop/content block |
| Placement and theme states | `cc9c0965-9d7a-8047-8009-181bdc1cf523` | Light/dark, RTL logical placement, local content region |
| Accessibility and lifecycle | `cc9c0965-9d7a-8047-8009-181bddc8cf27` | Progressbar naming, state ownership, concurrency and event lifecycle |

The three boards are editable and were created in the actual Bluent v3 Penpot file. They are DRAFT engineering artifacts; no independent human designer sign-off or pixel-diff certification is claimed. The visual baseline reuses the already integrated #448 Spinner and #449 ProgressBar designs. AppBusyIndicator has no independent visual token or animation family.

## Product decision

AppBusyIndicator remains a composition-level Utilities capability, not a new Fluent-specific primitive. It represents the aggregate busy state of one service scope as a thin, indeterminate top-edge strip. The shell/content host owns the actual work and the semantics of the affected region.

- Non-modal and non-blocking: no backdrop, page dimming, pointer lock or focus movement.
- One visual progress signal is mounted at the chosen shell/region boundary.
- The underlying indeterminate ProgressBar owns the progressbar role and visuals.
- The host owns `aria-busy`, live status text and completion/error announcements.
- The shared busy service owns a reference count and publishes aggregate edges only.
- No delay, timeout, percent-completion, cancellation or task identity API is introduced.

## Public API decision

Preserve `AppBusyIndicator.Style`, `IBusyIndicator.StatusChanged`, `SetBusy()`, `SetIdeal()` and the event args. Add only:

1. `AppBusyIndicator.AriaLabel : string?`, a parameter forwarded as `aria-label` to the nested ProgressBar. When absent, it uses localized resources (English default and `fa-IR`).
2. `IBusyIndicator.IsBusy : bool` as a default interface property. The default value (`false`) keeps existing custom implementations source-compatible; new/custom implementations can override it to support initial-state synchronization.

The default `Style` becomes logical: `position: absolute; inset-inline: 0; inset-block-start: 0;`. Existing custom Style values continue to win. There are no JS interop dependencies or new public event callbacks.

## Service state contract

- `SetBusy()` increments the aggregate pending-operation count.
- `SetIdeal()` decrements one pending operation; at zero it is a safe no-op rather than allowing counter underflow.
- Publish only on `0 → 1` and `1 → 0` transitions.
- Concurrent and reentrant transitions are serialized for event delivery, preserving order.
- Do not execute user event handlers while holding the counter lock.
- One failing event subscriber must not suppress delivery to other subscribers or strand queued transitions; the first subscriber exception is rethrown after the pending queue drains.

## Component lifecycle

Subscribe to `StatusChanged` before reading `IsBusy`, preventing a lost transition between registration and snapshot. Event notifications can originate from background threads, so marshal rendering through `InvokeAsync`. Component disposal unsubscribes and ignores late queued callbacks. No component-owned timer, JS module or browser listener is needed.

## Accessibility contract

- The inner ProgressBar remains an indeterminate `role=progressbar`; do not provide a fabricated `aria-valuenow`.
- The nested progressbar is named by explicit `AriaLabel` or localized `ApplicationBusy` fallback.
- No live region or `aria-busy` is added to the visual indicator. The host sets `aria-busy=true` on the region being updated and clears it when its own operation finishes.
- The component has no keyboard commands, focus target or focus trap. Pointer input passes through.

## Fluent 2 mapping

Reuse Bluent's existing v3 ProgressBar implementation and Fluent 2 token/semantic roles. Do not duplicate Fluent Spinner visuals or introduce private colors. Keep the indicator geometry thin and integrated with the shell boundary rather than turning it into a modal blocking overlay. ProgressBar remains the single source of truth for reduced-motion and forced-colors presentation.

## Implementation parity checklist

- [x] Record editable AppBusyIndicator design boards in the owned Bluent v3 Penpot file.
- [x] Preserve legacy `Style`, `SetBusy`, `SetIdeal`, event and event-args members.
- [x] Add an optional snapshot property with a default interface implementation.
- [x] Make the built-in reference counter safe for unmatched and concurrent releases.
- [x] Synchronize state when a component mounts while work is already active.
- [x] Marshal status-driven renders through the Blazor dispatcher and unsubscribe on disposal.
- [x] Name the indeterminate ProgressBar with explicit or localized text.
- [ ] Verify implementation against all three Penpot boards and capture the browser state matrix.
- [ ] Complete production InteractiveServer/WebAssembly browser and hosted exact-head checks.
- [ ] Complete API inventory, component coverage entry and final issue evidence.

## Evidence boundary

The design is editable but DRAFT. Local HtmlRenderer and service tests verify source contracts, not actual browser animation, native OS contrast or spoken screen-reader output. Any browser-emulated forced-colors/reduced-motion result must be labelled as browser emulation. This delegated engineering review is not an independent human designer signature.
