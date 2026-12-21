# Issue #421 — component Demo coverage evidence

## Scope and branch

- Repository: `vrassouli/Bluent`
- Issue: [#421](https://github.com/vrassouli/Bluent/issues/421)
- Base branch: `bluent-v3`
- Task branch: `v3/issue-421-component-lab-coverage-completion`
- Evidence source commit: latest linked PR #743 head; this directory is committed with the updated evidence record.
- Current checkpoint (2026-12-22): source audit, local runtime evidence and the delegated AI design/IA review are complete. On PR head `b0c650ec9784a3b02e891722f7735d01ab5e2158`, 68 hosted checks succeeded and 7 unrelated/conditional matrix jobs were skipped. The only outstanding hosted job is the WebKit macOS InteractiveServer Portal Lab rerun after the prior run was cancelled at its 15-minute limit. Tooltip and Dialog Chrome/InteractiveServer jobs pass on this head; four owner exception dispositions and independent pixel-level/human design sign-off remain open.
- Delegated review record: [AI-REVIEW.md](AI-REVIEW.md).

## Source and route evidence

See [COMPONENT-DEMO-COVERAGE.md](../../COMPONENT-DEMO-COVERAGE.md), the generated [COMPONENT-DEMO-ROUTE-LEDGER.json](../../COMPONENT-DEMO-ROUTE-LEDGER.json), and [COMPONENT-DEMO-ROUTE-OVERRIDES.json](../../COMPONENT-DEMO-ROUTE-OVERRIDES.json).

- Public census: 106 candidates; 102 dedicated direct-API routes; 4 architecture exception candidates awaiting owner disposition; 0 partial; 0 missing; 0 route-tag missing.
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

The WebAssembly matrix uses ten non-overlapping batches of ten. The MDI lifecycle 30-cycle soak is not claimed as passed. Browser runs are local Chrome/macOS evidence, not a substitute for the hosted Chrome/Edge matrix.

## Design provenance and retained exports

Owned Penpot workspace: **Bluent v3 Design System**, file `b64f6665-c9ab-80b5-8008-c4ac99d9d000`, Page 42 `e775e67c-d9da-804b-8008-cc7c2dd7ecf7`.

Editable AI-authored route-directory boards:
- Desktop board `a48a01d2-f644-807b-8008-21b4083d2711`
- Mobile board `a48a01d2-f644-807b-8008-21b40ecb14b1`

The boards were reactivated in Dev01 Edge, exported and visually reviewed against `ComponentDirectory.razor`. Desktop models the actual source layout: search plus Family and Demo status filters only; the unsupported extra Package filter was removed. It shows the result note, five-state legend, three-column card grid, issue/API summary and route links. Mobile stacks the same controls, wraps all four ledger-relevant status chips into two rows and uses a single-column card layout. Both final boards contain zero descendants outside their board bounds.

Final PNG exports:
- [Desktop](design/component-directory-desktop.png) — 1442 × 1032; SHA-256 `712a82b48ed540b966c4576101223de52cd9836de05bfef688a21d169ae2afde`
- [Mobile](design/component-directory-mobile.png) — 392 × 1392; SHA-256 `eca9b4dc7f254afb94b0e7f496413d9e291c0b0dd654005e0e8a1838f87751ba`

This is a delegated AI source-informed review of information architecture and responsive layout. It is not automated screenshot pixel-diff certification or independent human designer/maintainer sign-off. See [COMPONENT-DEMO-INFORMATION-ARCHITECTURE.md](../../../design/COMPONENT-DEMO-INFORMATION-ARCHITECTURE.md).

## Remaining acceptance gates

1. Obtain owner disposition for the four architecture exceptions in `COMPONENT-DEMO-ROUTE-OVERRIDES.json` (Dialog #459, Toast #470, Containers #544, MdiTab #492); do not infer approval from technical rationale.
2. Pixel-level implementation parity and independent human design approval remain unclaimed. The AI source-informed information-architecture review and Penpot exports are complete; no automated image diff or independent human signature was performed.
3. Confirm the queued WebKit macOS InteractiveServer Portal Lab rerun succeeds, then obtain a fully green applicable exact-head check set. The previously reported Chrome/InteractiveServer Tooltip and Dialog timeouts are resolved on head `b0c650ec`; both cells now pass.
4. Only mark Done after PR acceptance and merge into `bluent-v3`.

No native Windows Contrast Themes, spoken screen-reader session, deployment or release is claimed. Issue #421 remains In progress.
