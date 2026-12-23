# M83 DataGridColumn — current Issue #424 evidence

This folder contains byte-for-byte copies of the final Issue #508 production browser evidence. The original `docs/v3/quality/evidence/issue-508/browser-final/` snapshots remain unchanged.

- PR #673 final head: `5c51fb5633c1a0d76ab8699deaec12d1e76293f7`; merged into `bluent-v3` as `10c1f1d83c515220d8aab0e1ea3150e62955033f` on 2026-12-15.
- Issue #508 closed; Project #5 Status `Done`. Exact-head hosted CI: 59 success, 3 conditional skips, 0 failed.
- Browser matrix: **80/80** — Chrome/Edge × WebAssembly/production InteractiveServer, 20 per cell. Four JSON reports, sixteen PNG screenshots.
- Current Issue #424 focused tests: **25/25**. `Bluent.UI` and `Bluent.UI.Demo.Pages` Release builds: **0 warnings / 0 errors**. SCSS build passed.
- Full Release solution build/test rerun on current task head `6824f351e33def7f1290bdc6e3df0781ae7a5cf7`: **0 warnings / 0 errors; 1108/1108 tests**, 0 failed / 0 skipped.
- `DataGridColumn.cs`, `DataGridSortDirection.cs` and `_data-grid.scss` are unchanged since merge. Subsequent `DataGridCell` pointer-active-cell work belongs to #661; DataGrids showcase coverage belongs to #421.
- Native Windows Contrast Themes and spoken AT were not tested. Browser forced-colors was emulated. Three larger Penpot Page 103 boards did not raster-export; editable hierarchy/text was reviewed. No human designer sign-off or pixel-diff certification is claimed.

See `m83-validation-manifest.json` for each browser cell and the verification boundary.