# DataGridColumn #508 — quality evidence and acceptance record

> Implementation and delegated AI engineering review are complete on branch v3/issue-508-datagrid-column. The task branch is synchronized with the current bluent-v3 base in merge commit 5a3e3c46391319a8aadc275998789d6ce790f07c (base parent ef2d92ea31eec46173d81ed0449a2bc65a46b12b; prior task head 0adf171ff25b671999d0df24e3f1c842f2d2f820). PR #673 targets bluent-v3 and remains open/unmerged pending exact-head hosted CI. Project #5 is already Review; move to Done and close the issue only after CI passes and the PR is merged. See the AI review record at docs/v3/quality/reviews/issue-508.md.

## Design provenance

Editable engineering design in the owned Penpot file **Bluent v3 Design System** (b64f6665-c9ab-80b5-8008-c4ac99d9d000), page 103 · DataGridColumn anatomy & API contract · #508 (98b14eb3-7de9-80c9-8009-19c7f20b1afa). Four boards:

- Anatomy/rendered specimen: 98b14eb3-7de9-80c9-8008-19c7f22af1bf
- Public API/defaults: 98b14eb3-7de9-80c9-8009-19c7f74c19a0
- Interaction/RTL/responsive: 98b14eb3-7de9-80c9-8009-19c7fea12288
- #474 integration boundary: 98b14eb3-7de9-80c9-8009-19c80825da07

The four editable board structures and content were inspected. The first anatomy board was exported and visually inspected; Penpot's PNG export returned blank images for the three larger boards, so those boards were inspected through their editable hierarchy/text rather than claiming a pixel-level visual export. During that review, two API descriptions were corrected: Freezed is a functional compatibility parameter (not an obsolete alias), and widths are validated/rejected rather than silently normalized. The integration board was corrected to distinguish canonical Frozen from the retained compatibility parameter Freezed.

These are AI-authored engineering design artifacts and an AI-performed design review, not independent human designer sign-off or a measured pixel-diff baseline.

## Implementation scope

- Preserves original column parameters/defaults, including functional Freezed compatibility.
- Adds canonical Frozen, DataGridSortDirection, and controlled sorting parameters Sortable, SortDirection, OnSort.
- Refreshes/clears the compiled Field accessor when its expression changes.
- Validates widths as positive finite values and serializes CSS pixels invariantly.
- Renders native keyboard-operable sortable header buttons, localized English/fa-IR accessible action names, and controlled aria-sort.
- Leaves actual ordering to the consumer/provider; the callback reports the requested next direction.
- Keeps frozen and scrollable cells in the existing single virtualized row stream.
- Adds an isolated provider-owned sortable Birth date specimen to the DataGrid showcase.
- Adds canonical docs, component/API inventory, migration M83, task Skill, compiled CLR regression, shipped CSS regression, and browser evidence.

## Verification on the rebased task tree

### Build and automated tests

- Sass build passed.
- Standalone Bluent.UI Release build after explicit minified-asset regeneration: **0 warnings / 0 errors**.
- Full Bluent.sln Release build with warnaserror: **0 warnings / 0 errors**.
- Full solution tests on the latest synchronized merge tree: **805/805 passed**, 0 failed, 0 skipped.
- Focused DataGrid renderer tests: **7/7 passed**.
- Compiled CLR inventory: **140 component records**, 8 shared bases, **860 declared component properties**, 203 methods; 140 source candidates, 106 consumer candidates, 34 review-classified exports; 0 missing/ambiguous/hidden.
- Compiled contract regression suite: **29/29 passed**, including the #507 and #508 additive API guards and the shipped frozen-cell CSS regression.
- Issue #418 additive API ledger tests: **8/8 passed**.
- Docs contract: **0 findings**.
- Skill contract: **7 reviewed files, 0 errors**.
- Markdown links: **490 files checked**.
- Public inventory audit: **140 source candidates / 66 retrieval families**, passed.
- git diff --check passed at the final source checkpoint.

### Production browser runtime matrix

The same #508 probe was run against the rebased tree in Chrome and Edge, on both WebAssembly and a production-published InteractiveServer host. The latest matrix was rerun on merge tree 5a3e3c46 after incorporating Basic Shapes #489. Each combination passed **20/20 assertions**:

| Browser | WebAssembly | Production InteractiveServer |
| --- | ---: | ---: |
| Chrome | 20/20 | 20/20 |
| Edge | 20/20 | 20/20 |

**80/80 total assertions**; all four JSON reports have status=passed, 0 console errors and 0 page exceptions. The matrix covers named grids, one virtualized row group, semantic headers/cells, sticky frozen cells and synchronized header/body scroll, provider state, sortable native button, click/Enter/Space, controlled aria-sort, provider-returned ordering, keyboard focus, RTL navigation, 320px viewport, dark theme and browser-emulated forced colors. Sixteen screenshots (initial, narrow, dark and forced-colors for each combination) and four JSON reports are retained under browser-rebased/. A fresh rerun on the current synchronized tree also passed 20/20 in each of Chrome/Edge × WebAssembly/production InteractiveServer (**80/80 total**, zero console errors and page exceptions). The latest captures and reports are under browser-final/.

### Shipped CSS regression found and resolved during rebase

The first post-rebase browser pass correctly exposed that the checked-in minified asset was stale: the source stylesheet contained .is-frozen { position: sticky }, but the old minified bundle consumed by the browser did not. The asset was regenerated through the repository's BuildBundlerMinifier2022 pipeline by deleting only wwwroot/bluent.ui.components.min.css, then building Bluent.UI independently before building/publishing the host. The regenerated asset is 208,002 bytes and contains the frozen selector and position:sticky. A regression test now asserts that the shipped minified frozen-cell rule remains present. The browser matrix was rerun only after regeneration and passed 80/80.

## Residual evidence limits

- Forced-colors was browser-emulated; native Windows Contrast Themes were not tested.
- No spoken screen-reader or native assistive-technology acceptance is claimed.
- No independent human designer sign-off or quantitative pixel-diff is claimed.
- The three larger Penpot boards could not be raster-exported in this session; their editable structure/text was inspected, and the specific API-copy inconsistencies found were corrected.
- Exact-head hosted GitHub Actions for the pushed, synchronized PR head must be green before merging. Project #5 currently remains Review; Done and issue closure follow successful merge.

No stable Dev, main, release branch, v2.x package or deployed asset was changed. This issue does not authorize publishing or final integration into a stable branch.
