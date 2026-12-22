# Issue #421 — component Demo route and API coverage

**State: public route/API dispositions and delegated design review recorded; refreshed exact-head CI is required before the Review transition.** This report describes the dedicated Demo route and compiled public API inventory work for Issue [#421](https://github.com/vrassouli/Bluent/issues/421). It is separate from the representative Component Lab pilot and the 66-family roadmap queue.

## Current inventory result

The source census and compiled contract contain 140 records: 106 public component candidates and 34 non-public review records.

| Public candidate disposition | Count |
| --- | ---: |
| Dedicated route with direct API and callback coverage | 102 |
| Owner-approved public consumer composition | 4 |
| Dedicated route/API partial | 0 |
| Pending public exception, missing route or component tag | 0 |

The Demo project contains 134 routes. The audit found no duplicate Razor routes and no broken Component navigation links across the 66 links it checked. The route/API ledger records source path, compiled contract key, direct and inherited parameters, cascading context, event callbacks, route, Razor page, and disposition. The Component Directory card summary keeps direct and inherited parameter counts separate so the direct-API demonstration status cannot be mistaken for a claim that every inherited base member is demonstrated on each route.

The field showcase follow-up [#668](https://github.com/vrassouli/Bluent/issues/668) is integrated through [PR #723](https://github.com/vrassouli/Bluent/pull/723): `/components/fields` is now a navigation index linking to nine independently addressable field demos. Those nine component routes remain represented by their respective `familyRoutes` entries above; the index is not counted as an additional public component candidate. #668 is closed and Project #5 is Done.

Machine-readable source of truth: [COMPONENT-DEMO-ROUTE-LEDGER.json](COMPONENT-DEMO-ROUTE-LEDGER.json). Regenerate and verify it with:

```bash
python3 scripts/quality/audit_v3_component_demos.py --write
python3 scripts/quality/audit_v3_component_demos.py --check
python3 -m unittest discover -s scripts/quality -p 'test_v3_component_demos.py' -v
```

The auditor distinguishes direct `[Parameter]` members from inherited base parameters and `[CascadingParameter]` context. It recognizes `@bind-*` value/change/expression triplets, boolean attributes, named `RenderFragment` slots, and callback members. It follows local showcase wrappers and package Razor sources so an internal child is counted only when it appears in the actual parent composition. Explicitly `[Obsolete]` compatibility aliases are recorded but are not treated as parameters that a new sample should promote.

## Four owner-approved public consumer compositions

The four cases below are included in the 106-public-candidate census, but their public demonstration surface is the supported consumer composition—not direct construction of a service-owned or parent-owned implementation detail. The maintainer explicitly approved this interpretation on 2026-12-22. The decision, evidence, and consumer entry point are recorded per component in [COMPONENT-DEMO-ROUTE-OVERRIDES.json](COMPONENT-DEMO-ROUTE-OVERRIDES.json). The generated ledger classifies these as `owner-composed-context-verified`; they are not counted among the 102 direct-API routes, and they are not pending exceptions.

| Issue | Component | Supported consumer entry point | Demo evidence |
| ---: | --- | --- | --- |
| #459 | Dialog | `IDialogService` | `/components/dialogs` exercises the service API, fragments and modal settings. |
| #470 | Toast | `IToastService` | `/components/toasts` exercises options, intents, placements, custom fragments and results through the shared host. |
| #544 | Containers | One shared Containers host per interactive DI scope | The route demonstrates host registration/layout composition and a real toast request through the mounted host; a second host would duplicate the scope-owned infrastructure. |
| #492 | MdiTab | `MdiTabList` / MDI workspace | `/components/mdi-tabs` renders the internal tab through its actual cascading owner and workspace. |

A future candidate without an approved consumer composition remains `exception-review-required`; the auditor does not infer owner approval from technical rationale. The 34 non-public review records remain outside the 106 public component-candidate acceptance count.

`Avatar.InitialsSeperator` is a source-backed `[Obsolete]` misspelling retained as a compatibility alias. The ledger records it as deprecated and excludes it from the required new-example checklist; new usage should use `InitialsSeparator`.

## Runtime evidence

All reports are retained under [evidence/issue-421/runtime](evidence/issue-421/runtime). The local browser evidence deliberately distinguishes WebAssembly from InteractiveServer:
The delegated acceptance review and residual findings are recorded in [AI-REVIEW.md](evidence/issue-421/AI-REVIEW.md).


- **WebAssembly:** 100 eligible component routes, tested in ten non-overlapping batches of ten. Every route passed both direct navigation and full refresh: **100/100 routes, 220/220 assertions**, Chrome 159, zero unexpected browser/network signals. Batch reports: `wasm-chrome-route-refresh-000-010.json` through `wasm-chrome-route-refresh-090-100.json`.
- **MDI InteractiveServer:** `/components/mdi-tabs`, `/components/mdi-tab-lists`, and `/components/mdi-tab-toolbar-items` each passed 14/14 production-published Chrome checks, **42/42 total**, including direct navigation, refresh and SignalR circuit establishment. See `mdi-server/`.
- **MediaQuery InteractiveServer:** the production-published browser fixture passed **32/32** checks covering initial breakpoint, six distinct listeners, breakpoint boundaries/transitions, duplicate suppression, RTL, browser preference emulation, narrow viewport overflow, disposal and SignalR circuit establishment. See `mediaquery-issue421-chrome-server.json`.
- **GitHub Pages fallback:** the actual Release-published WebAssembly output was served from `/Bluent/` with the workflow's `404.html` behavior. The base path, byte-identical `index.html`/`404.html`, deep-link boot, refresh, expected document 404 and zero non-document asset errors passed **6/6** checks. This is a local static-host simulation, not a deployment. See `github-pages-404-fallback.json`.

The 30-cycle MDI lifecycle soak is not part of the passing assertion totals and is not claimed as passed. These route-level runtime reports are local Chrome on macOS; the separate exact-head hosted Chrome/Edge compatibility matrix is recorded in [Issue #421 AI review](evidence/issue-421/AI-REVIEW.md) and must not be conflated with the local route counts.

## Keep three different inventories separate

- **106 public candidates** are the #494 consumer component census used by this issue-specific route/API ledger.
- **18 representative Lab pilots** remain the shared Component Lab sample count.
- **66 families** remain the independent Component Lab/family roadmap queue.

The `COMPONENT-LAB-COVERAGE.json` acceptance state remains `pilot_incomplete`; its family classification remains `representative_only` and accepted family count remains zero. This route/API work does not promote any family to full Fluent v3 acceptance.

## Design provenance and acceptance boundary

The source-owned design workspace is **Bluent v3 Design System**, Penpot file `b64f6665-c9ab-80b5-8008-c4ac99d9d000`, Page 42 `e775e67c-d9da-804b-8008-cc7c2dd7ecf7`. Two editable AI-authored route-directory boards are maintained on that page: Desktop `a48a01d2-f644-807b-8008-21b4083d2711` and Mobile `a48a01d2-f644-807b-8008-21b40ecb14b1`. Both boards were updated, exported and visually inspected; retained PNGs are [Desktop](evidence/issue-421/design/component-directory-desktop.png) and [Mobile](evidence/issue-421/design/component-directory-mobile.png). The boards now show six distinct states: direct API, partial API, parent page only, missing route, owner composition and exception review. Cards for Dialog and MdiTab identify `IDialogService` and `MdiTabList` as their consumer surfaces. Desktop includes search, Family and Demo status filters, result context and a three-column card grid; mobile stacks the filters, wraps all six states into two rows and uses a single-column card layout. This is a delegated AI visual/source review of information architecture and responsive composition, not a component-by-component visual specification or automated screenshot pixel-diff certification.

The four public consumer-composition decisions were explicitly approved and recorded on 2026-12-22; see `COMPONENT-DEMO-ROUTE-OVERRIDES.json`. Predecessor PR head `5e5b041d` completed hosted CI with 69 successful checks, 7 conditional skips, 0 failures and 0 pending. Source commit `c01e8b6ee86478171acdbd9c84f40a1f30713bf5` adds the approved composition classification, UI and regression tests. On PR head `0e965d25`, the other 68 checks passed and 7 conditional checks skipped; the sole failure was a WebKit/macOS ARM64 runner acquisition cancellation before any step, not a browser assertion. The workflow now uses the supported `macos-15-intel` hosted label while preserving the WebKit test. Its new exact-head run must complete successfully before moving Issue #421 to Review. The PR remains Draft and the issue remains In progress pending that gate. No deployment, release, native Windows Contrast Themes test or spoken screen-reader session is claimed.
