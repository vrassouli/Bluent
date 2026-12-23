# DataGridColumn #508 — delegated AI review record

> Review outcome: **AI-performed engineering review passed for the locally verified scope.** Synchronized task merge: 5a3e3c46391319a8aadc275998789d6ce790f07c. The full Release solution build/test and fresh four-cell production-browser matrix have been rerun on this tree. This is not a human code review, independent designer sign-off, native assistive-technology acceptance, or merge approval.

## Scope and revision

- Issue: #508 — DataGridColumn<TItem>, independent public column API/layout.
- PR: #673, target bluent-v3.
- Task branch: v3/issue-508-datagrid-column.
- Reviewed base: ef2d92ea31eec46173d81ed0449a2bc65a46b12b (origin/bluent-v3).
- Reviewed task merge: 5a3e3c46391319a8aadc275998789d6ce790f07c.
- The original implementation commit remains in the task history: 9b140e4f2c0748f3502fe6577ab33f295f5bb07b. Synchronization merge 5a3e3c46 has parents 0adf171ff25b671999d0df24e3f1c842f2d2f820 and current base ef2d92ea31eec46173d81ed0449a2bc65a46b12b.
- The synchronization merge incorporates the current bluent-v3 baseline and resolves the PR base conflict without adding any new DataGridColumn runtime scope. #507 remains Migration M80; DataGridColumn is M83.
- No stable Dev, main, release branch, v2.x package or deployment was changed.

## Review checklist and results

| Area | Result | Evidence / notes |
|---|---|---|
| Public API and compatibility | PASS | Four additive DataGridColumn parameters Frozen, Sortable, SortDirection and OnSort; DataGridSortDirection enum. Existing Freezed remains functional for compatibility and is not marked obsolete. Fresh CLR snapshot: 140 component records, 8 shared bases, 860 component properties, 203 methods. |
| Expression and width handling | PASS | Field accessor is refreshed/cleared when the expression changes. Width rejects non-positive/non-finite values and formats CSS pixels invariantly. |
| Sorting ownership | PASS | Sort is opt-in and controlled. The header callback proposes the next direction; actual data ordering and refresh remain provider/consumer-owned. |
| Frozen and virtualization ownership | PASS | Frozen/Freezed compatibility state is integrated into the existing single virtualized DataGrid row stream; no second provider or virtualizer is introduced. Browser tests verify sticky cells and header/body synchronization. |
| Semantic/accessibility behavior | PASS in tested scope | Native sortable header button; controlled aria-sort; localized English/fa-IR action name; click, Enter and Space; focus preservation; existing RTL keyboard behavior. Screen-reader speech/native AT was not tested. |
| RTL, responsive, themes, forced colors | PASS in browser-tested scope | Real Chrome/Edge × WebAssembly/production InteractiveServer, including RTL and 320px viewport, Dark theme, and browser-emulated forced-colors. Native Windows Contrast Themes were not tested. |
| Demo and consumer ownership | PASS | Isolated sortable Birth date showcase uses provider-owned sorting and does not leak state into other grid examples. |
| Design artifact | AI REVIEW PASS with export limitation | Owned Penpot file/page 103 and all four editable boards inspected. Anatomy board was visually exported. The three larger boards did not raster-export in this session; their editable hierarchy/text was inspected. Corrected the misleading Freezed/obsolete wording and width-normalization copy, and clarified Frozen vs Freezed in the ownership map. No pixel-diff or human designer signature is claimed. |
| Documentation, inventory and Skill | PASS | Canonical DataGridColumn docs, API/source inventory, migration M83, task Skill, README and retained evidence updated. |
| Focused and full tests | PASS | DataGrid renderer filter 7/7; compiled contract regressions 29/29; #418 additive API ledger 8/8; full solution tests 805/805 (0 failed, 0 skipped) on the latest synchronized tree. |
| Build and static contracts | PASS | Full Release solution build with warnaserror: 0 warnings / 0 errors. Sass, docs contract (0 findings), Skill contract (7 files, 0 errors), Markdown links (490 files) and public inventory audit (140 candidates / 66 families) pass. |
| Production browser matrix | PASS 80/80 | Chrome + Edge × WebAssembly + production InteractiveServer; 20/20 assertions per combination, zero console errors and zero page exceptions. Four JSON reports and sixteen PNG screenshots under docs/v3/quality/evidence/issue-508/browser-final/. |
| Exact-head hosted CI | PASS | PR #673 final head `5c51fb5633c1a0d76ab8699deaec12d1e76293f7`: 59 success, 3 conditional unrelated skips, 0 failed. |

## Findings and remediation

1. **Stale shipped minified CSS after base update — blocking, fixed.** The source stylesheet contained the frozen-cell sticky rule, but the existing generated bluent.ui.components.min.css from the base branch did not. The first post-rebase browser pass caught frozen cells without computed sticky positioning. The output was regenerated with the repository's BundlerMinifier build target: delete only the stale generated minified file, build Bluent.UI independently, then build/publish the consuming host so Static Web Assets sees the generated asset. The result is 208,002 bytes and contains the frozen selector plus position:sticky. Added a compiled-contract regression test pinning the shipped rule, then reran the full four-cell browser matrix: 80/80 passed.
2. **Design copy overstated compatibility semantics — fixed.** Updated the Penpot API/ownership labels to describe Freezed as a supported compatibility parameter and Frozen as the canonical name.
3. **Width behavior copy was inaccurate — fixed.** Updated Penpot to state invalid/non-finite/non-positive widths are rejected, not normalized.
4. No unresolved blocking implementation, API, build, test or browser finding remains in the locally tested scope.

## Residual evidence limits

- Native Windows Contrast Themes are untested; forced-colors coverage is browser emulation.
- No spoken screen-reader or native assistive-technology acceptance is claimed.
- No independent human designer sign-off or quantitative pixel-diff is claimed.
- Three larger Penpot boards were not raster-exported; their editable source structure/text was reviewed.
- PR #673 subsequently merged into `bluent-v3`; Issue #508 is closed and Project #5 Status is `Done`. Exact-head hosted CI: 59 success, 3 unrelated conditional skips, 0 failed.

## Decision

The implementation and delegated AI engineering acceptance are complete for the stated scope and were integrated by PR #673 into `bluent-v3` on 2026-12-15 (merge `10c1f1d83c515220d8aab0e1ea3150e62955033f`). Issue #508 is closed and actual Project #5 Status is **Done**. This does not claim a stable 2.x release or human designer sign-off.
## Post-merge disposition and current Issue #424 revalidation (2026-12-23)

- PR #673 final head `5c51fb5633c1a0d76ab8699deaec12d1e76293f7`; merged into `bluent-v3` as `10c1f1d83c515220d8aab0e1ea3150e62955033f` on 2026-12-15. Issue #508 closed and Project #5 Status is Done.
- Exact-head hosted CI: **59 successful, 3 conditional skips, 0 failed**. Skips are unrelated AppBusyIndicator, DataPager and HierarchyTreeBrowser cells.
- Retained production browser evidence: Chrome/Edge × WASM/InteractiveServer **80/80**, 20 per cell, zero console errors/page exceptions. The final JSON/PNG set is retained in `docs/v3/quality/evidence/issue-424/runtime/m83-datagrid-column/` as a copy of the unchanged original #508 artifacts.
- Current #424 focused tests `DataGridColumnContractTests` + `DataGridRenderSemanticsTests`: **25/25**; `Bluent.UI` and Demo.Pages Release builds: 0 warnings / 0 errors; SCSS build passed.
- DataGridColumn public API and its Sass contract have no post-merge source delta. Later `DataGridCell`/renderer pointer-active-cell changes are #661; later DataGrids demo coverage is #421, not #508.

Remaining limitations: browser forced-colors is emulated; native Windows Contrast Themes and spoken Narrator/NVDA/VoiceOver are not tested. Three larger Penpot boards did not raster-export and were inspected via editable hierarchy/text; no independent human designer signature or pixel-diff certification is claimed. No stable 2.x/NuGet release/deployment is part of this issue.