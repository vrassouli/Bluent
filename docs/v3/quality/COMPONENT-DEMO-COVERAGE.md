# Issue #421 — component Demo route and API coverage

**State: implementation and local runtime evidence complete; design-tool parity and four owner dispositions remain open.** This report describes the dedicated Demo route and compiled public API inventory work for Issue [#421](https://github.com/vrassouli/Bluent/issues/421). It is separate from the representative Component Lab pilot and the 66-family roadmap queue.

## Current inventory result

The source census and compiled contract contain 140 records: 106 public component candidates and 34 non-public review records.

| Public candidate disposition | Count |
| --- | ---: |
| Dedicated route with direct API and callback coverage | 102 |
| Dedicated route/API partial | 0 |
| Explicit architecture exception candidate (approval pending) | 4 |
| Missing route or component tag | 0 |

The Demo project contains 134 routes. The audit found no duplicate Razor routes and no broken Component navigation links across the 66 links it checked. The route/API ledger records source path, compiled contract key, direct and inherited parameters, cascading context, event callbacks, route, Razor page, and disposition. The Component Directory card summary keeps direct and inherited parameter counts separate so the direct-API demonstration status cannot be mistaken for a claim that every inherited base member is demonstrated on each route.

The field showcase follow-up [#668](https://github.com/vrassouli/Bluent/issues/668) is integrated through [PR #723](https://github.com/vrassouli/Bluent/pull/723): `/components/fields` is now a navigation index linking to nine independently addressable field demos. Those nine component routes remain represented by their respective `familyRoutes` entries above; the index is not counted as an additional public component candidate. #668 is closed and Project #5 is Done.

Machine-readable source of truth: [COMPONENT-DEMO-ROUTE-LEDGER.json](COMPONENT-DEMO-ROUTE-LEDGER.json). Regenerate and verify it with:

```bash
python3 scripts/quality/audit_v3_component_demos.py --write
python3 scripts/quality/audit_v3_component_demos.py --check
python3 -m unittest discover -s scripts/quality -p 'test_v3_component_demos.py' -v
```

The auditor distinguishes direct `[Parameter]` members from inherited base parameters and `[CascadingParameter]` context. It recognizes `@bind-*` value/change/expression triplets, boolean attributes, named `RenderFragment` slots, and callback members. It follows local showcase wrappers and package Razor sources so an internal child is counted only when it appears in the actual parent composition. Explicitly `[Obsolete]` compatibility aliases are recorded but are not treated as parameters that a new sample should promote.

## Four exception candidates

These four public-census names do not currently have independently configurable standalone consumer surfaces. Their reasons and source evidence are in [COMPONENT-DEMO-ROUTE-OVERRIDES.json](COMPONENT-DEMO-ROUTE-OVERRIDES.json). Each has `approval: null` and `reviewStatus: owner-disposition-required`; none is silently accepted or excluded.

| Issue | Candidate | Reason for separate disposition |
| ---: | --- | --- |
| #459 | Dialog | Service-owned surface configured through `IDialogService`; use the Dialog service showcase. |
| #470 | Toast | Service-owned surface configured through `IToastService`; use the Toast service showcase. |
| #544 | Containers | Singleton overlay host already owned by the active app layout; a second standalone host would duplicate infrastructure. |
| #492 | MdiTab | Internal document-tab renderer requiring cascading `MdiTabList` ownership; its public host creates the child rows from MDI documents. The `/components/mdi-tabs` route shows the real composition. |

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

The source-owned design workspace is **Bluent v3 Design System**, Penpot file `b64f6665-c9ab-80b5-8008-c4ac99d9d000`, Page 42 `e775e67c-d9da-804b-8008-cc7c2dd7ecf7`. Two editable AI-authored route-directory boards were added: Desktop `a48a01d2-f644-807b-8008-21b4083d2711` and Mobile `a48a01d2-f644-807b-8008-21b40ecb14b1`. Both boards were exported and visually inspected; their retained PNGs are [Desktop](evidence/issue-421/design/component-directory-desktop.png) and [Mobile](evidence/issue-421/design/component-directory-mobile.png). The review reconciled the board content with `ComponentDirectory.razor`: the desktop layout has search, Family and Demo status filters, result context, five status chips and a three-column card grid; mobile stacks the same controls and uses a single-column card layout. The boards document information architecture and responsive composition, not a component-by-component visual specification. This is a delegated AI visual/source review; automated screenshot pixel-diff parity, independent human designer signature and maintainer sign-off are not claimed.

No native Windows Contrast Themes or spoken screen-reader session is claimed, and no deployment or release was performed. At the 2026-12-22 checkpoint, exact-head CI on `b0c650ec9784a3b02e891722f7735d01ab5e2158` has 68 successful checks and 7 conditional skips; one WebKit Portal Lab job was cancelled at its 15-minute limit; its failed-job-only rerun is queued. The PR remains Draft while that rerun and the four public-candidate exception dispositions are pending. The issue remains **In progress** until the owner dispositions are recorded, the remaining exact-head CI check succeeds, and the PR passes the required review/merge gate into `bluent-v3`.
