# DataGridColumn #508 — quality evidence and acceptance record

> **Completed and merged:** PR #673 merged into `bluent-v3` on 2026-12-15 (final head `5c51fb5633c1a0d76ab8699deaec12d1e76293f7`, merge `10c1f1d83c515220d8aab0e1ea3150e62955033f`). Issue #508 is closed and Project #5 Status is `Done`. The pre-merge task checkpoints below are retained as historical evidence. This is unreleased v3 integration only.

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
- The exact PR #673 head passed hosted GitHub Actions, was merged into `bluent-v3`, and the issue/project were moved to their completed state.

No stable Dev, main, release branch, v2.x package or deployed asset was changed. This issue does not authorize publishing or final integration into a stable branch.
## Post-merge disposition and current #424 verification (2026-12-23)

### Accepted merge and hosted CI

- PR [#673](https://github.com/vrassouli/Bluent/pull/673), final head `5c51fb5633c1a0d76ab8699deaec12d1e76293f7`, merged into `bluent-v3` as `10c1f1d83c515220d8aab0e1ea3150e62955033f` on 2026-12-15.
- Exact-head hosted checks: **59 SUCCESS, 3 SKIPPED, 0 failed**. The skipped entries are conditional/unrelated AppBusyIndicator, DataPager and HierarchyTreeBrowser jobs.
- Issue #508 was closed on 2026-12-15; actual Project #5 Status is `Done`.

### Browser evidence retained from the final task merge

The final production browser matrix on the synchronized task tree passed **80/80**: Chrome WASM 20/20, Chrome production InteractiveServer 20/20, Edge WASM 20/20, Edge production InteractiveServer 20/20. The four JSON reports show zero console errors and zero page exceptions; sixteen PNGs record initial, narrow, dark and browser-forced-colors states for each cell. All twenty artifacts are copied into the current Issue #424 folder `docs/v3/quality/evidence/issue-424/runtime/m83-datagrid-column/`; the original #508 evidence remains unchanged.

### Current Issue #424 source revalidation

- Current documentation task head at capture: `6824f351e33def7f1290bdc6e3df0781ae7a5cf7`.
- Focused `DataGridColumnContractTests` + `DataGridRenderSemanticsTests`: **25/25**.
- `Bluent.UI` and Demo.Pages Release builds: **0 warnings / 0 errors**; SCSS build passed.
- Full Release solution build/test rerun on current Issue #424 task head `6824f351e33def7f1290bdc6e3df0781ae7a5cf7`: **0 warnings / 0 errors; 1108/1108 tests**, 0 failed / 0 skipped.
- `DataGridColumn.cs`, `DataGridSortDirection.cs` and `_data-grid.scss` have no post-merge source change. A later `Internal/DataGridCell.razor`/renderer test delta belongs to #661 active-cell/pointer handling; the later DataGrids showcase coverage delta belongs to #421. Those are not attributed to M83.
- Public API scope remains four additive column parameters (`Frozen`, `Sortable`, `SortDirection`, `OnSort`) plus `DataGridSortDirection`; `Freezed` remains functional compatibility. Actual data ordering remains provider-owned; no new DataGrid root provider/sort API is introduced.

### Design and accessibility limits

Penpot page 103 and its four boards remain editable AI-authored engineering artifacts. The anatomy board was exported; three larger boards did not raster-export, so their editable hierarchy/text was reviewed instead. This is delegated AI design review, not an independent human designer sign-off or a pixel-diff certification. Forced-colors in the browser matrix was emulated; native Windows Contrast Themes and spoken Narrator/NVDA/VoiceOver were not tested.

Earlier open/unmerged/Review wording in the dated checkpoints above describes the pre-merge state only; the PR merge and Done status above are authoritative.