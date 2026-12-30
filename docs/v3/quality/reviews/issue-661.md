# AI review — Issue #661: DataGrid pointer active-cell behavior

**Review state:** AI-performed review complete; exact PR head and hosted CI will be added after publication. No human designer or maintainer sign-off is claimed.

**Authoritative interaction design:** [Penpot · #661 DataGrid pointer active-cell contract](https://penpot.matemcp.com/?screen=workspace&team-id=b64f6665-c9ab-80b5-8008-c3c17dfc1705&file-id=b64f6665-c9ab-80b5-8008-c4ac99d9d000&page-id=07c521b9-e441-80bd-8008-c4ad87df93c3&board-id=7a328fe9-730b-808a-8009-201afd59441f) — Bluent v3 Design System, page `03 · Quality & migration`, board `7a328fe9-730b-808a-8008-201afd59441f`. Foundation keyboard/ARIA contract: [Figma DataGrid accessibility board](https://www.figma.com/design/JfxkDgSbNr8W0ppUZPQPHc?node-id=422-416).

## Accepted design contract

- Preserve the existing single root Tab stop and `aria-activedescendant` approach documented in the Bluent v3 DataGrid design board (`422:416`).
- Pointer activation updates the current active-cell coordinates only. No selection model, per-cell tabindex, public API, or #508 `DataGridColumn<TItem>` change is introduced.
- Do not expose a hard-coded active first cell before grid focus/activation. Focus initializes the first data cell; if data arrives after focus, initialize then.
- Plain cell pointer activation focuses the root grid. Native interactive descendants retain focus while the containing cell becomes active.

## Source review checklist

- [x] Active state is owned centrally by `DataGrid<TItem>` and shared by pointer and keyboard paths.
- [x] `aria-activedescendant` and `is-active` derive from the same row/column coordinates.
- [x] Frozen columns use visual normalized index order, not original declaration order.
- [x] No changes to the public `DataGridColumn<TItem>` contract or `#508` files.
- [x] Root click listener has a corresponding disposal path.
- [x] Focusable native descendants are not forced to yield focus to the grid root.
- [x] Verify real browser pointer/focus behavior, active-descendant coherence, sorting/refresh retention, frozen and scrollable cells, RTL hit testing, nested controls, virtualization row 498, and a clean Console/exception stream in Production InteractiveServer.
- [x] Complete full Release solution build/test with zero build warnings/errors and 1,086/1,086 tests passing.
- [x] Review exact source/diff, generated ESM/global assets, API compatibility, and attach retained design/browser/test evidence.
- [ ] Exact-head hosted CI after PR publication.

## Verification results

- Focused `DataGridRenderSemanticsTests`: 13/13 pass.
- Compiled component/API contract suite: 34/34 pass; no new component parameters or canonical CLR baseline changes. Pointer activation is routed through an internal cascading reference from `DataGridCell<TItem>` to its owning grid.
- Public component inventory tests: 20/20 pass; 140 source candidates and 66 retrieval families.
- Full Release solution build: 0 warnings and 0 errors.
- Full Release solution test suite: 1,086/1,086 pass.
- Webpack ESM/global bundles and Sass build: pass; generated `dist` and `wwwroot` assets/maps match.
- `Bluent.UI`, `Bluent.UI.Demo.Pages`, and `Bluent.UI.Demo.SSR` Release builds with `-warnaserror`: zero warnings/errors.
- v3 docs and Skills contracts: zero findings; 664 Markdown files checked for local links.
- Production InteractiveServer Chrome 159: 9/9 pointer/focus assertions passed; a separate run verified row 498 / 1,001 after virtualized scrolling.

## Evidence boundaries and remaining limitations

- The dedicated #661 interaction board is now in the connected Penpot working file. It is an AI-authored engineering design artifact; no independent designer sign-off or pixel-diff certification is claimed. The existing Figma DataGrid keyboard/ARIA board remains the foundation reference.
- HtmlRenderer leaves `Virtualize<TItem>` data rows as placeholders in the grid fixture. Tests verify active-descendant/state transitions at the grid and the single `is-active` CSS class on an independently rendered row; the separate Production InteractiveServer Chrome run supplies the actual pointer/virtualization proof.
- No native OS high-contrast or spoken screen-reader test is claimed for this follow-up unless a separate retained run is completed.
