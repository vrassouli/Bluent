# DataGridColumn #508 — delegated AI review record

> Review outcome: **AI-performed engineering review passed for the locally verified scope.** Exact reviewed task head: cb65178a1649e4a44d66c2d0af06019d256c0e84. This is not a human code review, independent designer sign-off, native assistive-technology acceptance, or merge approval.

## Scope and revision

- Issue: #508 — DataGridColumn<TItem>, independent public column API/layout.
- PR: #673, target bluent-v3.
- Task branch: v3/issue-508-datagrid-column.
- Reviewed base: 4fc30dee68be412a0d79e9fa99f9554c497ba079 (origin/bluent-v3).
- Reviewed task head: cb65178a1649e4a44d66c2d0af06019d256c0e84.
- Original implementation commit retained as first parent: 9b140e4f2c0748f3502fe6577ab33f295f5bb07b.
- The merge commit incorporates the latest bluent-v3 baseline, including AccordionPanel #507, and resolves the old PR base conflict. #507 remains Migration M80; DataGridColumn is M82.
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
| Documentation, inventory and Skill | PASS | Canonical DataGridColumn docs, API/source inventory, migration M82, task Skill, README and retained evidence updated. |
| Focused and full tests | PASS | DataGrid renderer filter 7/7; compiled contract regressions 29/29; #418 additive API ledger 8/8; full solution tests 795/795 (0 failed, 0 skipped). |
| Build and static contracts | PASS | Full Release solution build with warnaserror: 0 warnings / 0 errors. Sass, docs contract (0 findings), Skill contract (7 files, 0 errors), Markdown links (480 files) and public inventory audit (140 candidates / 66 families) pass. |
| Production browser matrix | PASS 80/80 | Chrome + Edge × WebAssembly + production InteractiveServer; 20/20 assertions per combination, zero console errors and zero page exceptions. Four JSON reports and sixteen PNG screenshots under docs/v3/quality/evidence/issue-508/browser-rebased/. |
| Exact-head hosted CI | PENDING | Must be inspected after pushing this exact head. Only after every required job is green should Project #5 move to Review. |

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
- Hosted exact-head GitHub Actions remain the last automated gate before Project #5 Status can be moved to Review.

## Decision

The implementation and local delegated engineering acceptance are complete for the stated scope. Keep the issue unreleased and the PR unmerged. Do not move Project #5 to Done: that status is reserved for accepted PR merge into bluent-v3. Once exact-head hosted CI is green, move the actual Project #5 Status to **Review** and retain PR #673 as the review/acceptance boundary.
