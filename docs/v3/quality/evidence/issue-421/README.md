# Issue #421 — component Demo coverage evidence

## Scope and branch

- Repository: `vrassouli/Bluent`
- Issue: [#421](https://github.com/vrassouli/Bluent/issues/421)
- Base branch: `bluent-v3`
- Task branch: `v3/issue-421-component-lab-coverage-completion`
- Direct/inherited API summary fix: `dad1ed19a1785119fc6392e683288e257112b65c`.
- Responsive directory follow-up: `544a9844237aa48cc86b6ec249f203e3934656cc`.
- Owner-composition coverage implementation: `c01e8b6ee86478171acdbd9c84f40a1f30713bf5`.
- Current focused Chrome report is pinned to source/probe commit `c01e8b6ee86478171acdbd9c84f40a1f30713bf5`.
- Current checkpoint (2026-12-22): all 106 public candidates have an explicit verified disposition (102 direct routes, 4 owner-composed consumer surfaces); no public partial, pending exception, missing route or missing tag remains. The focused audit suite passes **22/22**; Demo.Pages Release and Demo host Debug builds pass with 0 warnings/errors; full Release solution build has 0 warnings/errors and **1,105/1,105 tests pass**; local docs, Skills, Component Lab and Markdown-link contracts pass. Exact-head hosted CI on `7be509a1af5cdda642f328d850c42d7f1f6fd9a0` completed with **69 successful checks, 7 conditional skips, 0 failures and 0 pending**. The official WebKit D2-D5 lane passed on `macos-15-intel` ([run](https://github.com/vrassouli/Bluent/actions/runs/51030247308)); all four Real Browser Lab cells passed after the failed Edge/Server cell succeeded on attempt 2 ([run](https://github.com/vrassouli/Bluent/actions/runs/51030247478)). The four consumer-composition decisions were explicitly approved by the maintainer on 2026-12-22. Automated pixel-diff parity, native Windows Contrast Themes and spoken screen-reader testing are not claimed.
- Delegated review record: [AI-REVIEW.md](AI-REVIEW.md).

## Source and route evidence

See [COMPONENT-DEMO-COVERAGE.md](../../COMPONENT-DEMO-COVERAGE.md), the generated [COMPONENT-DEMO-ROUTE-LEDGER.json](../../COMPONENT-DEMO-ROUTE-LEDGER.json), and [COMPONENT-DEMO-ROUTE-OVERRIDES.json](../../COMPONENT-DEMO-ROUTE-OVERRIDES.json).

- Public census: 106 candidates; 102 dedicated direct-API routes; 4 owner-approved public consumer compositions; 0 partial; 0 pending public exception; 0 missing; 0 route-tag missing.
- Related implementation/architecture tasks are already accepted and merged into `bluent-v3`: Dialog #459 via [PR #604](https://github.com/vrassouli/Bluent/pull/604), Toast #470 via [PR #623](https://github.com/vrassouli/Bluent/pull/623), Containers #544 via [PR #712](https://github.com/vrassouli/Bluent/pull/712), and MdiTab/MdiTabList #492 via [PR #659](https://github.com/vrassouli/Bluent/pull/659). The maintainer separately approved the #421 consumer-composition interpretation on 2026-12-22; the four decisions and exact service/host/parent entry points are now stored in the ledger overrides and generated route inventory.
- Demo project: 134 routes; no duplicate Razor routes; 66 Component navigation links and no broken links.
- Component Lab remains 18 representative pilots / 66 family queue / 0 fully accepted families.
- Related field follow-up [#668](https://github.com/vrassouli/Bluent/issues/668) is integrated by [PR #723](https://github.com/vrassouli/Bluent/pull/723): `/components/fields` is a navigation-only index for nine dedicated field routes. The nine component routes remain counted only under their existing public candidates; #668 does not add a tenth component candidate.

## Runtime reports

All reports are stored in `runtime/`:

| Host / scope | Result | Evidence |
| --- | ---: | --- |
| WebAssembly, 100 eligible routes, direct + refresh | 100/100 routes; 220/220 assertions | `wasm-chrome-route-refresh-000-010.json` through `wasm-chrome-route-refresh-090-100.json` |
| Production InteractiveServer MDI routes | 42/42 assertions across 3 routes | `mdi-server/` |
| Production InteractiveServer MediaQuery fixture | 32/32 assertions | `mediaquery-issue421-chrome-server.json` |
| GitHub Pages `/Bluent/` and `404.html` simulation | 6/6 assertions | `github-pages-404-fallback.json` |
| Component Directory + AccordionPanel, Chrome 159 WebAssembly | **8/8 assertions**; directory hydrated, direct/inherited and owner-composition status/surfaces verified, 320px reflow/no-overflow, AccordionPanel direct navigation and refresh passed; 0 runtime signals | `wasm-chrome-route-refresh-000-001.json` |
| WebKit / Published InteractiveServer, Playwright 1.65.1 on macOS 27.2.1 arm64 | **35/35 assertions**, 0 uncaught page errors; nested/independent Dialog and Popover, focus/Escape, RTL and route disposal | `runtime/webkit-local-macos/report.json`, `webkit-portal-trace.zip` |

The 100-route WebAssembly matrix uses ten non-overlapping batches of ten. The separate focused report is pinned to `c01e8b6e` and Chrome 159.0.8154.113. It verifies the `3 direct / 8 inherited · 0 callbacks` Accordion summary, Dialog `IDialogService` consumer surface, MdiTab `MdiTabList / MDI workspace` consumer surface, directory reflow at 320px (document width 320px, card width 300px, no horizontal overflow), and AccordionPanel direct navigation and refresh: **8/8 assertions, 0 runtime signals**. It does not change the 100-route sweep totals. The independent WebKit report uses the same published InteractiveServer D2-D5 probe and pinned Playwright 1.65.1 on macOS 27.2.1 arm64; it passed **35/35 assertions with 0 uncaught page errors** and retained a trace plus JSON report under `runtime/webkit-local-macos/`. The MDI lifecycle 30-cycle soak is not claimed as passed. Local browser runs supplement, but do not replace, the hosted Chrome/Edge matrix or the hosted macOS WebKit lane.

## Design provenance and retained exports

Owned Penpot workspace: **Bluent v3 Design System**, file `b64f6665-c9ab-80b5-8008-c4ac99d9d000`, Page 42 `e775e67c-d9da-804b-8008-cc7c2dd7ecf7`.

Editable AI-authored route-directory boards:
- Desktop board `a48a01d2-f644-807b-8008-21b4083d2711`
- Mobile board `a48a01d2-f644-807b-8008-21b40ecb14b1`

The boards were reactivated in Dev01 Edge, updated, exported and visually reviewed against `ComponentDirectory.razor`. Desktop models the actual source layout: search plus Family and Demo status filters only; the unsupported extra Package filter was removed. It shows the result note, six-state legend (direct API, partial, parent page, missing route, owner composition and exception review), three-column card grid, issue/API summary and route links. The Dialog and MdiTab cards identify `IDialogService` and `MdiTabList` as their consumer surfaces. Mobile stacks the controls and wraps the same six status states into two rows before the single-column card list. Both final boards contain zero descendants outside their board bounds.

Final PNG exports:
- [Desktop](design/component-directory-desktop.png) — 1442 × 1032; SHA-256 `3eaa1e3cb2f629c0376ef08d5a58dc607e596eaec5ff50f61b67b3048bca9016`
- [Mobile](design/component-directory-mobile.png) — 392 × 1392; SHA-256 `5f6dfe49bbab73dc8e18686c053068487d27a6fd04af751c25b3376eafe1c160`

This is a delegated AI source-informed review of information architecture and responsive layout. It is not automated screenshot pixel-diff certification or independent human designer/maintainer sign-off. See [COMPONENT-DEMO-INFORMATION-ARCHITECTURE.md](../../../design/COMPONENT-DEMO-INFORMATION-ARCHITECTURE.md).

## Remaining acceptance gates

1. The four public consumer-composition decisions are resolved and recorded: Dialog #459, Toast #470, Containers #544 and MdiTab #492. They remain separately classified from direct-API route coverage.
2. Automated screenshot pixel-diff parity, native Windows Contrast Themes and spoken screen-reader testing remain unclaimed. The delegated AI source-informed design/IA review and editable Penpot exports are complete; no human designer signature is claimed.
3. Exact-head hosted CI for commit `7be509a1af5cdda642f328d850c42d7f1f6fd9a0` completed with **69 pass, 7 conditional skips, 0 failures, 0 pending**. The WebKit lane passed on the supported `macos-15-intel` pool ([workflow](https://github.com/vrassouli/Bluent/actions/runs/51030247308)); Real Browser Lab passed all four Chrome/Edge × Server/WASM cells, with the Edge/Server cell green on rerun attempt 2 after its first attempt exposed a transient focus timing failure ([workflow](https://github.com/vrassouli/Bluent/actions/runs/51030247478)). Seven skipped jobs are conditional component lanes unrelated to this issue; no required check is pending or failing. This satisfies the exact-head CI gate for the current PR head.
4. Advance to Review only after exact-head checks and the repository Review gate pass. Only mark Done after PR acceptance and merge into `bluent-v3`.

No native Windows Contrast Themes, spoken screen-reader session, deployment or release is claimed. Issue #421 remains In progress until exact-head hosted CI for the updated PR commit passes; only then should it move to Review. Done still requires PR acceptance and merge into `bluent-v3`.
