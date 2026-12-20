# Issue #661 — DataGrid pointer active-cell regression evidence

**Scope:** focused follow-up to the #474 DataGrid implementation. No public `DataGrid<TItem>` or `DataGridColumn<TItem>` API changes. #508 ownership is unchanged.

## Design and interaction decision

- Foundation reference: [DataGrid RTL / keyboard / accessibility board in Figma](https://www.figma.com/design/JfxkDgSbNr8W0ppUZPQPHc?node-id=422-416), Section `422:204` of the previous Bluent v3 working file.
- Issue #661 interaction design: [DataGrid pointer active-cell contract in the connected Bluent v3 Design System Penpot file](https://penpot.matemcp.com/?screen=workspace&team-id=b64f6665-c9ab-80b5-8008-c3c17dfc1705&file-id=b64f6665-c9ab-80b5-8008-c4ac99d9d000&page-id=07c521b9-e441-80bd-8008-c4ad87df93c3&board-id=7a328fe9-730b-808a-8009-201afd59441f), page `03 · Quality & migration`, board `7a328fe9-730b-808a-8008-201afd59441f`.
- The design preserves one named `role="grid"` root, one sequential Tab stop, and `aria-activedescendant`; cells remain `tabindex="-1"`. Pointer activation updates the same active-cell state; it adds no competing focus/selection model. The board explicitly covers nested interactive controls, frozen visual order and RTL.
- The Penpot board is an AI-authored engineering design artifact and was reviewed for implementation parity. No independent designer sign-off or pixel-diff certification is claimed.

## Implementation mapping

| Concern | Implementation |
| --- | --- |
| Initial state | `DataGrid.razor.cs`: no active cell solely from default `(0,0)` coordinates; initialize on root focus, or after provider completion if the root was already focused. |
| Pointer coordinates | `DataGridCell` obtains its owning DataGrid through an internal cascading reference and invokes the grid-owned active-cell state with normalized visual row/column indexes. No helper `[Parameter]` API was added; the compiled baseline remains unchanged. |
| Focus ownership | `DataGrid.ts`: plain cell click focuses the root grid. Clicks on native interactive descendants do not steal their focus. |
| Active semantics | `GetActiveDescendant()` reads the same state that drives `is-active`; one active CSS cell at a time. |
| Frozen columns | Regression test exercises a frozen column declared after a scrollable column and verifies the normalized visual index. #508 public column API remains untouched. |
| Cleanup | The root click listener is removed by `DataGrid.dispose()` together with the existing key listener and scroll sync. |

## Automated verification

| Check | Result |
| --- | --- |
| `DataGridRenderSemanticsTests` | 13/13 passed (Release, no restore). |
| Compiled component/API contract | 34/34 passed; canonical CLR baseline unchanged. |
| CLR inventory | 140 source candidates; 106 public-candidate exports, 34 review exports, 0 missing/ambiguous/hidden. |
| Public component inventory | 20/20 tests passed; 140 candidates and 66 retrieval families. |
| Bluent UI TypeScript webpack build | ESM and global bundles compiled successfully. |
| Bluent UI Sass build | Passed. |
| `Bluent.UI` Release build with `-warnaserror` | 0 warnings, 0 errors. |
| `Bluent.UI.Demo.Pages` Release build with `-warnaserror` | 0 warnings, 0 errors. |
| v3 docs contract | 0 findings. |
| v3 Skills contract | 8 reviewed files, 0 errors. |
| Markdown local links | 666 files checked. |
| Full Release solution build | 0 warnings, 0 errors. |
| Full Release solution test suite | 1,086/1,086 passed. |
| `Bluent.UI.Demo.SSR` Release build with `-warnaserror` | 0 warnings, 0 errors. |

## Production browser verification

Chrome 159.0.8154.112 against a Release-published Production `InteractiveServer` host passed 9/9 real pointer/focus assertions: initial inactive state, pointer activation and movement, sorting/refresh retention, frozen and scrollable columns, RTL hit testing, nested interactive control focus retention, and clean Console/exception streams. A separate virtualized-row run scrolled the one row stream to the range containing row 498 of 1,001 and verified pointer activation updates `aria-activedescendant` and exactly one `.is-active` cell. JSON result and PNG captures are retained under `browser-local/`. Edge is not installed on this host. No native OS high-contrast or spoken assistive-technology result is claimed.
