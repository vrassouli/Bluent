# Issue #424 — AI-performed migration review

**Review type:** AI-performed technical, documentation and focused browser review  
**Reviewed head:** `ec036f998f43c0673a0036739f6ebfb503bd77aa`  
**Branch:** `v3/issue-424-migration-path`  
**Pull request:** [#745](https://github.com/vrassouli/Bluent/pull/745), draft, targeting `bluent-v3`  
**Issue status:** In Progress; this record is not a human approval or acceptance/merge decision.

## Sources and scope reviewed

- Pinned 2.x source baseline: `dde46873cbc5cd388b91e73bfa7ef199267e0136` (`origin/dev`).
- Pinned v3 source baseline: `1b111fd666d3b0e6ed73decfa91a54a8b63ec9b6` (`origin/bluent-v3`).
- Migration guide: `docs/v3/migration/2x-to-3x.md`.
- Migration impact ledger: `docs/v3/design/MIGRATION-IMPACT-LEDGER.md`.
- CSS impact ledger: `docs/v3/architecture/css-migration-impact-ledger.md`.
- Sample: `samples/Bluent.Migration/` (Before/After WASM and InteractiveServer).
- API/static asset evidence: `docs/v3/quality/evidence/issue-424/`.
- Validation scripts: `scripts/quality/run_v3_migration_validation.sh`, `prepare_v3_migration_package_feeds.sh`, API analyzer, asset auditor and regression tests.
- Design proposal: Penpot file **Bluent v3 Design System**, page `03 · Quality & migration`, board `#424 · Consumer migration path & evidence gates` (`59611a4e-fe50-805d-8009-22c898bce67a`), still labelled DRAFT.

## Verification performed

| Area | Result | Evidence / boundary |
| --- | --- | --- |
| Pinned test package feeds | Pass | Five packages built locally from each pinned snapshot; no remote package publication. |
| Consumer compilation | Pass | Before/After WASM and Before/After InteractiveServer Release builds; 0 warnings, 0 errors on the final local run. |
| Public API comparison | Pass for inspected assemblies | Five assemblies; 388 → 399 exported types, 0 removed types, 0 declared public member removals, 11 added types, 91 added effective component parameters, 4 inherited Switch parameters removed, one Switch parameter type change, five assembly version changes. Reflection-row counts overlap the Razor parameter inventory and are not additive. |
| Static asset audit | Pass for sample manifests | 33 → 42 package assets, 105 → 132 endpoints; 10 matching theme CSS hashes unchanged and stylesheet order preserved. JSON identities are package-relative and contain no machine-local roots. |
| Python migration tests | Pass | 15/15, including API normalization, codemod, portable asset identities and ledger ID checks. |
| Migration ledger identifiers | Pass | 128 definitions, 128 unique IDs, no numeric gaps M01–M128. Nine later duplicate definitions were renumbered to M120–M128 without deleting historical content. |
| Quality-gate source contract | Pass | 56/56 regression tests. |
| Docs / Skills / links | Pass | Docs contract 0 findings; Skills contract 8 files/0 errors; 691 Markdown files' local links checked. |
| Edge WASM smoke | Focused pass | Before checkbox and After switch semantics; v3 pointer activation; Dark mode and RTL controls; 390px no-overflow scan; no diagnostics after restoring fixture `app.css`. |
| Edge published InteractiveServer | Partial pass | Before/After routes and expected checkbox/switch roles verified after `app.css` fix and republish. Post-fix server-side toggle was not verified because the browser interaction tool failed on that pass. |
| Hosted CI at this head | In progress / not yet confirmed | Documentation Contract passed; Baseline Quality Gate Evidence policy passed; Release build/tests job in progress; Compatibility Browser workflow started with 6 jobs completed, 2 successful, 4 skipped, 14 in progress and 10 queued at the time of this review. No failing job had been reported at that checkpoint. |

## Findings and remediation

1. **Fixture stylesheet omission** — the original OrderDesk `app.css` was ignored by a broad repository ignore rule. This caused an asset 404 and exposed the generic `blazor-error-ui` message even though the Blazor runtime remained interactive. The stylesheet was restored byte-for-byte from each pinned baseline and a narrow ignore exception was added. Edge WASM diagnostics were empty on reload after the fix.
2. **Non-reproducible package setup** — earlier local builds depended on a warm NuGet cache. A feed-preparation helper now builds the five packages from pinned detached worktrees; the runner clears only the Issue #424 private package/version cache entries and restores using per-feed NuGet.Config files.
3. **Windows validation differences** — the runner now chooses `py -3` where the Windows Python launcher exists and uses `unittest discover`, avoiding path-as-module issues. The package feed restore also uses a temporary NuGet.Config to avoid Git Bash URL parsing.
4. **Portable asset evidence** — the auditor previously wrote absolute machine paths from manifests into `identity`/`project`. Those values now use logical `package://` identities and Before/After project names; regression tests guard this behavior.
5. **Migration ledger collisions** — duplicate definitions M13–M17, M21, M69, M74 and M83 were preserved but later definitions renumbered to M120–M128. Consumer references for AppBusyIndicator and FitToViewport were corrected; the original historical records remain.
6. **Legacy WASM host advisories** — the Before fixture's ASP.NET Core WebAssembly, DevServer and WebUtilities host dependencies were updated to patched 10.0.16. This changes only sample host/toolchain dependencies; all Bluent 2.x package references remain pinned to the original 2.x package snapshot.

## Open acceptance gates

- The full source-by-source reconciliation of M01–M119 is not complete. Unique IDs are an identifier-integrity result, not proof that each historical entry has been checked against source/history and current GitHub state.
- CSS/Theme reconciliation still needs full source-backed consumer impact analysis, cascade and portal/overlay checks, and computed-style/screenshot parity. Lexical selector counts alone are not compatibility proof.
- The complete Chrome/Edge × WASM/production-published InteractiveServer matrix and exact-head hosted CI are not yet confirmed.
- A post-fix Edge InteractiveServer control-toggle pass remains outstanding.
- Broader JS/runtime lifecycle/disposal coverage, native Windows Contrast Themes, native reduced-motion settings and spoken screen-reader acceptance have not been performed.
- The owned Penpot migration board remains DRAFT; no independent human designer sign-off or pixel-diff acceptance is claimed.
- Codemod transformations must continue to be assessed for semantic ambiguity; uncertain runtime/behavior changes require explicit manual-review diagnostics rather than speculative rewrites.

## Review decision

**Not accepted / not ready to close.** The current changes provide a reproducible migration baseline, sample compile evidence, API/asset comparison, focused Edge smoke, and unique ledger identifiers. The open gates above remain material to Issue #424's acceptance criteria. Keep PR #745 Draft and Issue #424 In Progress until those gates are closed and exact-head CI is confirmed.
