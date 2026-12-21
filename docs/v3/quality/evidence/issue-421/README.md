# Issue #421 — component Demo coverage evidence

## Scope and branch

- Repository: `vrassouli/Bluent`
- Issue: [#421](https://github.com/vrassouli/Bluent/issues/421)
- Base branch: `bluent-v3`
- Task branch: `v3/issue-421-component-lab-coverage-completion`
- Evidence source commit: `9d58675ffca734af7e8c8f4abde2eca814964472`
- Current state: implementation, source audit and local runtime evidence are complete; PR, exact-head hosted CI, design-tool parity and four owner dispositions remain open.
- Delegated review record: [AI-REVIEW.md](AI-REVIEW.md); it also records the schema-v2 checker fix exposed by the first hosted CI run.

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

The WebAssembly matrix uses ten non-overlapping batches of ten. The MDI lifecycle 30-cycle soak is not claimed as passed. Browser runs are local Chrome/macOS evidence, not the exact-head hosted Chrome/Edge matrix.

## Design provenance

Owned Penpot workspace: **Bluent v3 Design System**, file `b64f6665-c9ab-80b5-8008-c4ac99d9d000`, Page 42 `e775e67c-d9da-804b-8008-cc7c2dd7ecf7`. Editable AI-authored route-directory boards: Desktop `a48a01d2-f644-807b-8008-21b4083d2711`; Mobile `a48a01d2-f644-807b-8008-21b40ecb14b1`. The boards model the implemented search, filters, status legend and component cards. Visual export/parity review is pending because the Penpot plugin tab suspended after the boards were created; no pixel-diff, human designer signature or maintainer sign-off is claimed. See [COMPONENT-DEMO-INFORMATION-ARCHITECTURE.md](../../../design/COMPONENT-DEMO-INFORMATION-ARCHITECTURE.md).

## Remaining acceptance gates

1. Obtain owner disposition for the four architecture exceptions in `COMPONENT-DEMO-ROUTE-OVERRIDES.json` (Dialog #459, Toast #470, Containers #544, MdiTab #492); do not infer approval from the technical rationale.
2. Complete the required design-tool route IA/parity review or record the exact external design-tool limitation; source documentation and browser screenshots alone are not design-tool parity.
3. Create the `bluent-v3` PR and verify exact-head hosted CI, including the hosted Chrome/Edge browser matrix.
4. Only mark Done after PR acceptance and merge into `bluent-v3`.

No native Windows Contrast Themes, spoken screen-reader session, pixel-diff acceptance, deployment or release is claimed. Issue #421 remains In progress.
