# Issue #421 — delegated AI implementation and acceptance review

- Repository: `vrassouli/Bluent`
- Branch: `v3/issue-421-component-lab-coverage-completion`
- Base: `bluent-v3`
- Reviewed source commit: `c01e8b6ee86478171acdbd9c84f40a1f30713bf5`
- Focused browser evidence: `runtime/wasm-chrome-route-refresh-000-001.json`, pinned to the same commit and Chrome 159.0.8154.113.
- Reviewer: ChatGPT agent (delegated AI implementation, design and acceptance review; no human designer signature is claimed).

## Criteria reviewed

| Area | Result | Evidence / decision |
| --- | --- | --- |
| Public source/API census | Pass | 140 source records: 106 public candidates and 34 non-public review records. All 106 public records have a verified disposition: 102 direct-API routes and 4 supported consumer compositions. 0 public partial, pending exception, missing route or missing component tag. |
| Owner-composition decision | Pass | The maintainer explicitly approved on 2026-12-22 that public demonstrations for Dialog, Toast, Containers and MdiTab must show the supported public consumer composition instead of direct construction of internal implementation details. The specific entry points are `IDialogService`, `IToastService`, one shared Containers host per interactive DI scope, and `MdiTabList` / MDI workspace. Approval and source evidence are recorded per component in `COMPONENT-DEMO-ROUTE-OVERRIDES.json`. |
| Future exception integrity | Pass | Auditor only emits `owner-composed-context-verified` when the override contains a complete owner approval and consumer entry point. A negative regression test proves an unapproved/incomplete composition remains pending and fails closed. The 34 non-public review records remain separate and unapproved. |
| Route and navigation integrity | Pass | 134 Demo routes, no duplicate Razor routes, 66 Component navigation links and 0 broken links. |
| Directory implementation | Pass | Directory now uses six distinct states, a visible status filter and legend, and labels its second card field `API coverage / consumer surface`. Direct entries show separate direct/inherited/EventCallback counts. The four approved compositions show their consumer surface rather than a misleading internal parameter count. No public Bluent API was changed. |
| Focused audit tests | Pass | 22/22 tests, including approval integrity, generated consumer entries, direct/inherited summary, negative audit injection, responsive probe structure and live-browser contract assertions. |
| Build quality | Pass | `Bluent.UI.Demo.Pages` Release build and `Bluent.UI.Demo` Debug build both passed with `-warnaserror`, 0 warnings and 0 errors. |
| Repository quality contracts | Pass | `check_v3_component_lab.py`, `check_v3_docs_contract.py`, `check_v3_skill_contract.py` (8 reviewed files) and `check_markdown_links.py` (688 Markdown files) passed. Audit `--check`, Node syntax check and `git diff --check` passed. |
| Focused live Chrome / WebAssembly | Pass | Exact source commit `c01e8b6e`, Chrome 159.0.8154.113: 8/8 assertions, 1/1 AccordionPanel routes direct + refresh, 0 runtime signals. Verified SPA entry, hydrated directory, direct/inherited count, Dialog via `IDialogService`, MdiTab via `MdiTabList / MDI workspace`, 320px viewport reflow with document width 320px, card width 300px and no horizontal overflow, and route refresh. |
| Focused local WebKit / Published InteractiveServer | Pass — local supplement | Playwright 1.65.1 on macOS 27.2.1 arm64: 35/35 assertions, 0 uncaught page errors. Verified independent service Dialog snapshots, detached/nested Popovers, RTL, modal-owned portal interactivity, Escape stacking, focus restoration, outside click and route disposal. JSON report and trace are retained under `runtime/webkit-local-macos/`. This is Playwright WebKit, not native Safari.app or VoiceOver certification. |
| Existing route runtime sweep | Pass | Previous independent sweep: 100/100 eligible WebAssembly routes passed direct navigation and full refresh; 220/220 assertions, ten batches, Chrome 159, 0 unexpected browser/network signals. This is separate from the focused 8/8 run. |
| InteractiveServer MDI / MediaQuery | Pass with stated limit | Three production-published MDI routes passed 42/42 checks; MediaQuery fixture passed 32/32. The separate 30-cycle MDI lifecycle soak timed out on both new and legacy routes and is not included in the passing totals. |
| GitHub Pages fallback | Pass locally | Release-published static output with `/Bluent/` base path and `404.html` fallback passed 6/6 local Chrome checks; no actual deployment was performed. |
| Penpot / responsive design review | Pass — delegated AI review | Correct owned Penpot file `b64f6665-c9ab-80b5-8008-c4ac99d9d000`, Page 42 `e775e67c-d9da-804b-8008-cc7c2dd7ecf7`; editable Desktop and Mobile directory boards were updated, exported and visually inspected. The six status states, direct-vs-consumer card data, and responsive arrangement match the source implementation. Exports and SHA-256 values are retained in the README. This is an information-architecture/responsive review, not automated screenshot pixel-diff certification. |
| Hosted CI | Runner-pool remediation; fresh exact-head run required | On PR head `0e965d25`, 68 checks passed and 7 conditionally skipped. The only failure was the WebKit job being cancelled after 15 minutes without a runner: Actions API reports `runner_id=0`, empty `runner_name`, and `steps=[]`. The same symptom is documented by the GitHub runner-images maintainers as intermittent macOS ARM64 host-acquisition capacity ([#15291](https://github.com/actions/runner-images/issues/15291)). The workflow now uses the supported `macos-15-intel` label, remains a real macOS/WebKit run, and emits `uname -m`/`sw_vers` for traceability. The new head must pass its hosted run before Review. |

## Findings and remediation

1. **P1 — none found.** No public Bluent API or package implementation was changed. Changes are confined to the Demo directory, generated Demo data, source audit, test/probe code, route ledger and acceptance evidence.
2. **Resolved — directory API-count ambiguity.** Direct and inherited parameter counts are now kept distinct; a direct route does not accidentally suggest inherited base API is counted as directly demonstrated.
3. **Resolved — four public consumer dispositions.** The owner decision is recorded and enforced in the generator/auditor. Dialog, Toast, Containers and MdiTab are no longer reported as pending exceptions or assigned fabricated direct-API coverage.
4. **Resolved — user-facing status and design stale-state.** The Demo directory and both owned Penpot boards show owner composition separately from exception review. Dialog and MdiTab identify the supported consumer entry point.
5. **P2 historical CI checker issue resolved.** The pre-existing Component Lab checker was updated earlier to validate the current nested schema-v2 parity audit rather than retired flattened schema-v1 fields; its local check and prior hosted workflow passed.
6. **P3 — MDI 30-cycle lifecycle soak unverified.** Both the new and legacy control routes timed out in the separate soak. Normal MDI direct navigation, refresh and circuit checks passed. The soak is explicitly excluded from passing totals.
7. **P3 — native accessibility/OS evidence not claimed.** No native Windows Contrast Themes session or spoken screen-reader test was performed. Source review confirms labelled search/filter controls, semantic headings/articles, native route links and a polite live result count. No browser forced-colors test is represented as a native OS test.
8. **P3 — visual pixel parity not claimed.** The Penpot board review covers information architecture and responsive composition; no screenshot pixel-diff suite or independent human designer signature was performed.
9. **P3 — hosted macOS ARM64 runner acquisition (remediated in workflow).** The PR WebKit check was cancelled twice before any step with `runner_id=0`, empty runner name and `steps=[]`. This matches the documented intermittent GitHub-hosted ARM64 macOS acquisition issue. The lane now targets supported `macos-15-intel` rather than removing or skipping WebKit; exact-head hosted verification is pending.

## Decision

**The public component route/API inventory is technically reviewed and owner-disposition-complete.** The source audit, 22 focused tests, Demo builds, repository quality contracts, 8/8 live Chrome checks and updated Penpot boards pass. The 34 non-public review-only source records and the separate 18-pilot/66-family Component Lab acceptance state remain distinct and are not represented as fully accepted component families.

Keep PR #743 Draft and Issue #421 In progress until the updated `macos-15-intel` WebKit lane and all exact-head GitHub Actions checks complete successfully with no failures or pending required jobs. Once they pass, the issue can move to Review and the PR can be marked ready for review. Do not mark Done until PR acceptance and merge into `bluent-v3`. No deployment, release or merge to `Dev`, `main` or a v2.x line is authorized by this review.
