# Issue #544 — delegated AI review record

## Scope

Audit and preserve the public Bluent v3 Containers composition host: consumer API, DI scope, one-host ownership, render modes, five child rendering hosts, docs, demo, migration, tests and retained acceptance evidence.

## Review checklist

- [x] Public component identity, namespace, base type and parameterless API inspected.
- [x] Five composed child hosts classified; each child surface retains its own semantics and lifecycle.
- [x] Public service interfaces and concrete host subscription boundary inspected.
- [x] Default DI lifetime and host/service scope dependency inspected.
- [x] MainLayout, MDI and compatibility/probe host placement inspected.
- [x] Editable owned Penpot design proposal created and inspected.
- [x] Internal scoped registry, duplicate-host fail-fast and idempotent lease implemented.
- [x] Focused renderer tests: 5/5.
- [x] Full Release solution build at implementation checkpoint: 0 warnings / 0 errors.
- [x] Full Release solution tests at implementation checkpoint: 984/984; after base sync with Chart XScale (#535): 1,012/1,012; after the API/Portal Lab fixes: **1,013/1,013**.
- [x] Docs contract, Skill contract, 627 Markdown links and `git diff --check` pass.
- [x] Dedicated InteractiveServer and WebAssembly probe sources compile in their real hosting projects.
- [x] Production-published local Chrome/Edge × InteractiveServer/WebAssembly: 4/4 cells, 68/68 assertions, zero runtime exceptions.
- [x] Actual pointer callback, visible Toast title/message, stable polite live-region content, native Button focusability, trusted Enter/Space activation, RTL logical placement/animation, reduced-motion duration, browser-emulated forced-colors system surface, and 320px no-overflow verified in each of the four local cells.
- [x] Test-owned Chrome/Edge process cleanup verified in all four cells (`terminated=3` or `terminated=4`, always `remaining=0`); final process scan found zero remaining test-profile browser processes.
- [x] Hosted Chrome/Edge × Server/WASM matrix passed on earlier code heads (runs 50489582047 and 50490703258); exact latest head remains a separate gate.
- [x] Post-XScale-base-sync validation: Charts npm production build; Containers tests 5/5; XScale tests 13/13; full Release build 0 warnings/0 errors; full Release tests 1,012/1,012; docs/Skill/Markdown link contracts pass.
- [x] Exact-final-head hosted PR CI: 63 success / 6 skipped / 0 failures; all four dedicated Chrome/Edge × Server/WASM Containers reports are present in run 50502542631.
- [x] RTL logical placement/slide direction, reduced-motion animation duration and browser-emulated forced-colors system colors verified in all four browser/render-mode cells; corresponding PNG evidence retained.
- [ ] Light/Dark pixel parity; native Windows Contrast Themes; spoken assistive-technology output; exhaustive Tab-order/focus-ring behavior; physical touch hardware.

## Final API and render-mode regression fixes

- The compiled CLR inventory guard found that a public `Dispose()` on the Razor component would unintentionally add a consumer-visible method. The implementation now uses an explicit `IDisposable.Dispose()`; the frozen public API snapshot remains unchanged. A focused regression assertion checks that `IDisposable` is implemented without a new public declared `Dispose` method.
- The Firefox/WebKit Portal Lab smoke workflows exposed a duplicate host because the InteractiveServer page inherited the shared `MainLayout` host while also mounting a route-local host. The route now selects its own hostless `V3InteractivePortalLabLayout` and keeps exactly one route-local `Containers` inside the InteractiveServer page. A source regression test pins this boundary.
- A Release/Production-published SSR smoke test returned HTTP 200 for `/v3/interactive-portal-lab` and verified the expected page/Blazor markers.

## Findings and decisions

- One host per interactive DI scope is enforced by an internal scoped registry and idempotent lease. Duplicate mounts fail fast; disposal releases the lease.
- The wrapper remains a semantically neutral, parameterless composition root. It adds no role, accessible name, focus target, keyboard model or standalone live region.
- The five composed hosts own their surface semantics and resources. The public service interfaces are consumer request APIs; custom renderer replacement through arbitrary interface implementations is not a verified extension point.
- Scoped remains the supported shared overlay-host lifetime. Other registration lifetimes exist in the broad AddBluentUI overload but are not verified as a supported shared-host arrangement.
- Static SSR alone is not an interactive service-driven overlay host. An interactive renderer and matching DI scope are required.
- The Production-published Chrome/Edge × Server/WASM runtime probe now verifies the actual callback and Toast path. The earlier connected-browser session that did not negotiate `/_blazor` was an environment/driver limitation and is superseded by the later real Production-published browser runs; it is not a current failure attributed to Containers.
- The probe's cleanup targets only test-owned processes whose command lines include its unique `bluent-v3-containers-544-*` temporary profile. It fails closed if any owned Chrome/Edge process remains.

## Evidence provenance

- Local runtime source commit: `a8e9234522767a6ed976b388d3868399746e5788` (after syncing latest `bluent-v3` XScale #535 base); final API/Portal Lab fixes are validated locally and will be hosted-verified on the new PR head.
- Local reports and screenshots: `docs/v3/quality/evidence/issue-544/runtime/local/` (four JSON, twenty PNG; JSON contains SHA-256 hashes, 17 checks and cleanup result).
- Hosted runs: [50489582047](https://github.com/vrassouli/Bluent/actions/runs/50489582047) and [50490703258](https://github.com/vrassouli/Bluent/actions/runs/50490703258), each completed 30/30 jobs successfully and included all four dedicated Containers cells.
- Superseded run [50498079272](https://github.com/vrassouli/Bluent/actions/runs/50498079272) was dispatched against `f3592a21` and cancelled during the newer base sync; no job failed. Superseded by final PR #712 run 50502542631 on head afd1e0cefbe725edbe09931bcb1501ff7dc1e174; all four dedicated Containers browser jobs passed and emitted their JSON/screenshot artifacts.
- Design artifact: Penpot file **Bluent v3 Design System**, page 127 — Containers Host & DI Contract (three editable boards). This is AI-performed design/source review, not human designer sign-off or pixel-diff certification.

## Review identity and residual limits

This is delegated AI-performed source/design/runtime review, not human designer sign-off, accessibility certification, pixel-diff approval, native contrast or spoken assistive-technology evidence. Issue #544 is now **Closed** and Project #5 Status is **Done** after PR #712 merged into bluent-v3. Remaining unverified items are native Windows Contrast Themes, spoken AT, Light/Dark pixel parity, exhaustive Tab/focus-ring behavior and physical touch. No stable/2.x merge, package release or deployment was part of this task.
