# Issue #474 — DataGrid evidence log

## Task identity and boundaries

- Issue: https://github.com/vrassouli/Bluent/issues/474
- Parent: https://github.com/vrassouli/Bluent/issues/416
- Task branch: `v3/issue-474-datagrid`
- PR base: `bluent-v3`
- Current workflow status: In progress.
- No changes are made to Dev/main/stable/2.x. No package is published and no deployment is performed.
- #508 owns the public `DataGridColumn<TItem>` contract; #474 owns the grid root/composition.

## Design artifact

- Penpot was unavailable in the active session: the correct Bluent v3 file required login and the Penpot plugin had no connected instance.
- Approved Figma fallback: https://www.figma.com/design/JfxkDgSbNr8W0ppUZPQPHc
- Existing page `00 · Foundation research (#417)`, page node `0:1`. The Starter plan was at its three-page limit, so a dedicated Section was used rather than deleting/replacing another page.
- Section `ISSUE #474 · DataGrid design`: `422:204`.
- Board 01 anatomy/API: `422:205`.
- Board 02 states/density/themes/responsive: `422:319`.
- Board 03 RTL/keyboard/accessibility: `422:416`.
- Read-only Microsoft Fluent 2 reference: https://www.figma.com/design/UxJ11V0c8TI8aaSVpdKeQD, page `8995:3`.
- Figma Latin text uses the workspace's Inter convention and Persian samples use Noto Sans Arabic. Product CSS uses Segoe UI, which is not available in this Figma session; this is recorded as a typography substitution, not parity.
- Boards are editable engineering proposals. No independent designer signature or pixel-diff certification is claimed.

## Implemented source scope

- One virtualized row stream for frozen and non-frozen columns.
- Frozen cells ordered first and sticky at logical inline-start.
- Header horizontal scroll synchronization and explicit scroll/key listener disposal.
- Grid/row/columnheader/gridcell semantics, active descendant and root keyboard model.
- Static/prerender JS guard using `RendererInfo.IsInteractive`.
- Loading busy state, virtualizer placeholders, localized Empty/Error states, provider cancellation/latest-wins guard and public `RefreshAsync()`.
- Existing direct DataGrid parameter surface preserved; #508-owned column API not redesigned.
- Existing `/components/data-grids` showcase expanded with named grids and provider examples.

## Local validation checkpoint (2026-12-12)

| Check | Result |
| --- | --- |
| `npm ci --prefix src/Bluent.UI.Scripts` | Completed from lockfile. |
| `npm ci --prefix src/Bluent.UI` | Completed from lockfile. |
| TypeScript ESM/global build | Passed. |
| SCSS build | Passed; upstream Sass/Bootstrap deprecation warnings only. |
| `dotnet build src/Bluent.UI/Bluent.UI.csproj --configuration Release --no-restore -warnaserror` | Passed, 0 warnings / 0 errors. |
| `dotnet build src/Bluent.UI.Demo.Pages/Bluent.UI.Demo.Pages.csproj --configuration Release --no-restore -warnaserror` | Passed, 0 warnings / 0 errors. |
| Focused `DataGridRenderSemanticsTests` | 6/6 passed. |

The focused renderer tests cover root accessible naming/AdditionalAttributes, row/header/cell semantics, single-stream composition, Empty/Error provider outcomes, the preserved public parameter contract and no JS initialization during static rendering.

## Browser runtime matrix (2026-12-12)

The same production DataGrids showcase was exercised in all four browser/runtime combinations. WebAssembly ran through its `/Bluent/` base-path host; InteractiveServer ran from a Release-published SSR host in `Production`, with the route rendered using `@rendermode InteractiveServer`.

| Browser | Runtime | Result | Probe evidence |
| --- | --- | --- | --- |
| Chrome 158.0.8127.108 | WebAssembly | 13/13 passed | `browser-local/chrome-webassembly-data-grid.json` |
| Edge 159.0.4402.55 | WebAssembly | 13/13 passed | `browser-local/edge-webassembly-data-grid.json` |
| Chrome 158.0.8127.108 | Production InteractiveServer | 13/13 passed | `browser-local/chrome-interactiveserver-data-grid.json` |
| Edge 159.0.4402.55 | Production InteractiveServer | 13/13 passed | `browser-local/edge-interactiveserver-data-grid.json` |

Every run reported zero browser console errors and zero uncaught page exceptions. Each JSON file is accompanied by four PNG captures: initial layout, 320px viewport, dark theme and browser-emulated forced colors. The probes cover three named grid instances, a single body virtualization row group per grid, header/cell semantics, accessible names, provider completion, frozen sticky cells, keyboard root focus and active descendant, RTL horizontal navigation, header/body scroll sync, narrow viewport overflow, dark theme and forced-colors emulation.

Forced-colors was activated through Chromium CDP emulation; this is **not** native Windows Contrast Themes acceptance. No claim is made for NVDA, JAWS, VoiceOver or spoken screen-reader output.

## Final local acceptance checkpoint

- TypeScript ESM/global build and SCSS build passed.
- Release solution build passed with -warnaserror.
- Focused DataGridRenderSemanticsTests: **6/6 passed**.
- Full Release solution suite: **574/574 passed, 0 failed, 0 skipped**.
- v3 docs contract: **0 findings**; Skills contract: **7 files reviewed, 0 errors**.
- Markdown local links: **382 files passed**; docs contract tests: **22/22**; Skill contract tests: **6/6**.
- git diff --check passed. src/Bluent.UI.Scripts/dist/bluent.ui.js and src/Bluent.UI/wwwroot/bluent.ui.js have matching SHA-256.
- The four-cell browser matrix above passed **52/52 assertions** with zero browser console errors and zero uncaught page exceptions.

## Remaining integration gates

- Final post-rebase source/diff review and exact-head verification.
- Push the rebased v3/issue-474-datagrid head and verify hosted CI on Draft PR #627 targeting bluent-v3.
- PR review and acceptance/merge are still required before moving GitHub Project #5 out of In progress.
- Native Windows Contrast Themes and spoken assistive-technology testing are not represented by browser-emulated forced-colors or DOM assertions.

Do not infer design sign-off or pixel-diff certification from the editable Figma boards. Do not mark the issue Review/Done until exact-head CI and PR integration gates are satisfied.