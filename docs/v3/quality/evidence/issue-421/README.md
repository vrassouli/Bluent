# Issue #421 — component Demo coverage evidence

## Scope and branch

- Repository: `vrassouli/Bluent`
- Issue: [#421](https://github.com/vrassouli/Bluent/issues/421)
- Base branch: `bluent-v3`
- Task branch: `v3/issue-421-component-lab-coverage-completion`
- Component Directory source commit: `544a9844237aa48cc86b6ec249f203e3934656cc` (PR #743 head for the dedicated responsive DOM probe below). The retained report records the exact branch, commit and Chrome version.
- Current checkpoint (2026-12-22): source audit, local builds, 19 focused audit tests, the Component Directory DOM probe and the delegated AI design/IA review are complete. The current implementation/probe head is `544a9844237aa48cc86b6ec249f203e3934656cc`. At the exact-head CI snapshot for this commit, 2/12 workflows had passed (Documentation Contract and Skill Routing Contract), 3/12 were running (Firefox Portal Lab, WebKit Portal Lab and Button Runtime), and 7/12 were queued. No result is inferred from earlier commits. On the preceding `dad1ed19` head, Baseline Quality, Documentation and Skill Routing contracts, and WebKit Portal Lab passed; several browser/runtime workflows were still running when the mobile-probe follow-up was pushed. Four owner exception dispositions and independent pixel-level/human design sign-off remain open.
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
| Component Directory + AccordionPanel, Chrome 159 WebAssembly | 6/6 assertions; directory hydrated, direct/inherited count displayed, 320px reflow/no-overflow verified, AccordionPanel direct navigation and refresh passed; 0 runtime signals | `wasm-chrome-route-refresh-000-001.json` |

The 100-route WebAssembly matrix uses ten non-overlapping batches of ten. The separate one-route report on `544a9844` verifies the `3 direct / 8 inherited · 0 callbacks` Accordion summary in the hydrated Component Directory, checks the same card at a 320px viewport (document width 320px, card width 300px, no horizontal overflow), then runs AccordionPanel direct navigation and refresh; it does not change the 100-route sweep totals. The MDI lifecycle 30-cycle soak is not claimed as passed. Browser runs are local Chrome/macOS evidence, not a substitute for the hosted Chrome/Edge matrix.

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
3. Complete the applicable hosted CI set on the current implementation/probe head `544a9844`; at the recorded snapshot, 2/12 had passed (Documentation and Skill Routing), 3/12 were running (Firefox, WebKit and Button Runtime), and 7/12 were queued. Earlier successful checks on `dad1ed19` and `b0c650ec` are historical evidence only and do not satisfy exact-head acceptance for `544a9844`.
4. Only mark Done after PR acceptance and merge into `bluent-v3`.

No native Windows Contrast Themes, spoken screen-reader session, deployment or release is claimed. Issue #421 remains In progress.
