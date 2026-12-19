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
- [x] Full Release solution tests at implementation checkpoint: 984/984.
- [x] Docs contract, Skill contract, 614 Markdown links and `git diff --check` pass.
- [x] Dedicated InteractiveServer and WebAssembly probe sources compile in their real hosting projects.
- [x] Production-published local Chrome/Edge × InteractiveServer/WebAssembly: 4/4 cells, 56/56 assertions, zero runtime exceptions.
- [x] Actual pointer callback, visible Toast title/message, stable polite live-region content, native Button focusability, trusted Enter/Space activation and 320px no-overflow verified in each of the four local cells.
- [x] Test-owned Chrome/Edge process cleanup verified in all four cells (`terminated=3 remaining=0`); final process scan found zero remaining test-profile browser processes.
- [x] Hosted Chrome/Edge × Server/WASM matrix passed on earlier code heads (runs 50489582047 and 50490703258); exact latest head remains a separate gate.
- [ ] Exact-final-head hosted PR CI, including all four dedicated Containers browser cells.
- [ ] RTL visual, Light/Dark visual parity, reduced-motion and forced-colors runtime/visual review.
- [ ] Full Tab-order/focus-ring review, native OS contrast theme and spoken assistive-technology checks. Do not claim these without performing them.

## Findings and decisions

- One host per interactive DI scope is enforced by an internal scoped registry and idempotent lease. Duplicate mounts fail fast; disposal releases the lease.
- The wrapper remains a semantically neutral, parameterless composition root. It adds no role, accessible name, focus target, keyboard model or standalone live region.
- The five composed hosts own their surface semantics and resources. The public service interfaces are consumer request APIs; custom renderer replacement through arbitrary interface implementations is not a verified extension point.
- Scoped remains the supported shared overlay-host lifetime. Other registration lifetimes exist in the broad AddBluentUI overload but are not verified as a supported shared-host arrangement.
- Static SSR alone is not an interactive service-driven overlay host. An interactive renderer and matching DI scope are required.
- The Production-published Chrome/Edge × Server/WASM runtime probe now verifies the actual callback and Toast path. The earlier connected-browser session that did not negotiate `/_blazor` was an environment/driver limitation and is superseded by the later real Production-published browser runs; it is not a current failure attributed to Containers.
- The probe's cleanup targets only test-owned processes whose command lines include its unique `bluent-v3-containers-544-*` temporary profile. It fails closed if any owned Chrome/Edge process remains.

## Evidence provenance

- Local runtime source commit: `2d57297d4842fd7899dab5d63f434e1432f58f3b`.
- Local reports and screenshots: `docs/v3/quality/evidence/issue-544/runtime/local/` (four JSON, eight PNG; JSON contains SHA-256 hashes and cleanup result).
- Hosted runs: [50489582047](https://github.com/vrassouli/Bluent/actions/runs/50489582047) and [50490703258](https://github.com/vrassouli/Bluent/actions/runs/50490703258), each completed 30/30 jobs successfully and included all four dedicated Containers cells.
- Exact final-head run is dispatched after this evidence/review documentation commit; its result is recorded in PR #712 and the PR conversation update.
- Design artifact: Penpot file **Bluent v3 Design System**, page 127 — Containers Host & DI Contract (three editable boards). This is AI-performed design/source review, not human designer sign-off or pixel-diff certification.

## Review identity and residual limits

This is delegated AI-performed source/design/runtime review, not a human designer sign-off, accessibility certification, pixel-diff approval, native contrast result or spoken assistive-technology result. Keep Project #5 **In progress** until exact-final-head hosted CI and remaining applicable visual/accessibility acceptance criteria are complete. No merge/release/stable or v2.x changes are authorized by this task.
