# Issue #544 Ã¢â‚¬â€ delegated AI review record

## Scope

Audit and preserve the public Bluent v3 Containers composition host: consumer API, DI scope, one-host ownership, render modes, five child rendering hosts, docs, demo, migration, tests and evidence.

## Review checklist

- [x] Public component identity, namespace, base type and parameterless API inspected.
- [x] Five composed child hosts classified.
- [x] Public service interfaces and concrete host subscription boundary inspected.
- [x] Default DI lifetime and host/service scope dependency inspected.
- [x] MainLayout, MDI and compatibility/probe host placement inspected.
- [x] Editable owned Penpot design proposal created and inspected.
- [x] Internal scoped registry, duplicate-host fail-fast and idempotent lease implemented.
- [x] Focused renderer tests pass 5/5.
- [x] Full Release solution build: 0 warnings / 0 errors.
- [x] Full Release solution tests: 984/984.
- [x] Docs contract, Skill contract, 614 Markdown links and diff check pass.
- [x] Dedicated InteractiveServer and WebAssembly probe sources compile in their real hosting projects.
- [x] Production Containers probe wired to the existing base-branch Chrome/Edge Ãƒâ€” Server/WASM compatibility matrix, with an exact PR-head/manual-dispatch ref guard and retained artifacts; execution remains pending.
- [x] Local production-published InteractiveServer behavior in Chrome and Edge (28/28 assertions total, including native Enter/Space activation); hosted exact-head CI remains a separate gate.
- [x] Local production-published InteractiveWebAssembly event/Toast behavior in Chrome and Edge (28/28 assertions total, including native Enter/Space activation); hosted exact-head CI remains a separate gate.
- [x] Native Button focusability and trusted Enter/Space activation; 320px no-overflow verified across Chrome/Edge × Server/WASM (56/56 assertions).
- [ ] RTL, Light/Dark, reduced-motion and forced-colors visual/accessibility review; full Tab-order/focus-ring, native OS contrast and spoken assistive-technology checks remain unclaimed.
- [ ] Native OS contrast and spoken assistive-technology checks (not claimed unless actually run).
- [ ] Exact-head hosted PR CI, including the dedicated Containers browser assertions.

- [x] VHD-PC4 local Production-published Chrome/Edge Ã— InteractiveServer/WebAssembly matrix: 4/4 cells, 56/56 assertions, zero runtime exceptions; scoped browser/host cleanup returned `remaining=0` in all four runs; all four JSON reports and eight desktop/320px PNGs are retained in the issue Evidence directory at source commit `2d57297d4842fd7899dab5d63f434e1432f58f3b`.

## Findings and decisions

- One host per interactive DI scope is an enforced internal invariant backed by a scoped idempotent lease. A duplicate host fails fast; disposal releases the lease.
- The wrapper remains semantically neutral and parameterless; each child host owns its own semantics and resource lifecycle.
- Scoped remains the documented supported overlay lifetime. Non-scoped lifetimes are not validated as a shared-host arrangement.
- Public service interfaces are consumer request APIs, not proven custom renderer replacement points.
- Static SSR alone is not an interactive service-driven overlay host.
- The production browser session returned HTTP 200 and standard Blazor Server markers, but its /_blazor handshake was not observed. The same browser driver could not dispatch events on the existing official InteractiveServer control route either. This is recorded as an environment/browser-session limitation, not a passing runtime result and not a Containers-specific defect.
- The initial standalone workflow was removed after confirming it could not be dispatched while existing only on the task branch. The dedicated Containers probe now runs conditionally inside the already established base-branch compatibility workflow; this wiring still requires exact-head execution and must not be counted as a pass.

## Review identity and limits

This is delegated AI-performed source/design review, not a human designer sign-off, accessibility certification, pixel-diff approval, native contrast result or spoken assistive-technology result. Exact commit, PR CI and the open runtime acceptance gates must be updated before promotion to Review.
