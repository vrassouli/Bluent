# Bluent v3 DataGrid — Issue #474 task Skill

> **Status: #474 foundation merged into `bluent-v3` via PR #627 on 2026-12-12; #661 is the pointer-active-cell regression follow-up on `v3/issue-661-datagrid-active-cell`; unreleased.** The existing 2.x DataGrid reference remains authoritative for released consumers.

## Sources of truth

- Issue: https://github.com/vrassouli/Bluent/issues/474
- Parent: https://github.com/vrassouli/Bluent/issues/416
- Canonical v3 reference: `docs/v3/components/data-grid.md`
- Design/API contract: `docs/v3/design/DATAGRID-DESIGN-AND-API-CONTRACT.md`
- Source/API/asset inventory: `docs/v3/design/DATAGRID-API-ASSET-INVENTORY.md`
- Migration ledger: `docs/v3/design/MIGRATION-IMPACT-LEDGER.md`, M63
- Evidence: `docs/v3/quality/evidence/issue-474/README.md`
- Editable Figma fallback: file `JfxkDgSbNr8W0ppUZPQPHc`, Section `422:204`, boards `422:205`, `422:319`, `422:416`.
- Read-only Fluent 2 reference: file `UxJ11V0c8TI8aaSVpdKeQD`, page `8995:3`.
- Grid source: `src/Bluent.UI/Components/DataGridComponent/`
- Interop/JS: `src/Bluent.UI/Interops/DataGridInterop.cs`, `src/Bluent.UI.Scripts/src/DataGrid/DataGrid.ts`, `src/Bluent.UI.Scripts/src/ScrollSync/ScrollSync.ts`
- Styles/resources: `src/Bluent.UI/Styles/Components/_data-grid.scss`, `DataGridComponent/Resources/`
- Demo: `/components/data-grids`, `src/Bluent.UI.Demo.Pages/Pages/Components/DataGrids.razor`
- Tests: `tests/RegexSampleGeneratorTest/DataGridRenderSemanticsTests.cs`

## Public contract

Preserve the exact direct parameter surface:
- `ItemsProvider : ItemsProviderDelegate<TItem>?`
- `Columns : RenderFragment?`
- `RowSize : int` (default 32)
- Public method `RefreshAsync()`

`TItem` remains constrained to `class`. Accessible naming is consumer-supplied through inherited `AdditionalAttributes`, normally `aria-label` or `aria-labelledby`.

The compiled CLR surface also contains the public [JSInvokable] callback HandleGridKeyDownAsync(string, bool, int, bool). It must remain public for Blazor JavaScript dispatch, but is an implementation callback—not a consumer command. Do not document it as an application call.

DataGridRow<TItem> and DataGridCell<TItem> remain existing CLR/Razor exports classified internal-path-review; their additive parameters coordinate the owning grid rendering and do not promote them to separately supported consumer components. The reviewed additive contract and baseline comparison are recorded in docs/v3/inventory/ISSUE-474-DATAGRID-API-REVIEW.md.
## Ownership and exclusions

- #474 owns the grid root, row stream/virtualization coordination, shared scroll, render-mode lifecycle, grid semantics, keyboard, async states, family demo/docs/evidence.
- #508 owns the public `DataGridColumn<TItem>` declaration/layout contract, including fields/templates/widths/frozen/sort-related definitions. Integrate and test the composed family but do not modify that public API in #474.
- Do not invent grid-owned sorting, filtering, grouping, editing, row selection, column chooser/reorder, toolbar, direct Items, density, or new public templates/callbacks. Provider/application owns the data operations.

## Non-negotiable behavior

- Keep exactly one `Virtualize<TItem>` row stream. Do not instantiate independent frozen and main virtualizers that call the same ItemsProvider.
- Frozen and scrollable cells belong to the same row. Register/render frozen columns first; use logical `inset-inline-start` offsets. Header and content share horizontal scroll position.
- RowSize and CSS row height must match the virtualizer ItemSize. Do not claim variable-height rows.
- Root `role=grid` has `tabindex=0`, consumer accessible name, aria row/column counts, aria-busy and aria-activedescendant. Header/body rows and cells expose their row/column semantics and one-based coordinates.
- Active descendant IDs must match the visual column ordering, including when a frozen column was declared between scrollable definitions.
- Keyboard: Arrow keys; Home/End; Ctrl+Home/End; PageUp/PageDown. Horizontal arrow meaning follows RTL. Do not trap Tab. Preserve keys inside native interactive descendants.
- Loading sets aria-busy and uses non-announced virtualizer placeholders; empty is a localized status; provider failure is a localized alert and logged; cancellation is not an error alert.
- Provider replacement and RefreshAsync invalidate stale completions. Observe cancellation tokens. Never let a late provider request overwrite the latest result.
- Skip JS initialization when `RendererInfo.IsInteractive` is false. Dispose scroll/key listeners, JS references, module and DotNetObjectReference.
- CSS uses logical properties, existing theme roles, visible focus, forced-colors system values and reduced motion. Do not create global tokens in this issue.
- Do not claim spoken assistive-technology/native OS acceptance based on HtmlRenderer, AX tree, or browser emulation.

## Verification

Run from the repository root:

~~~powershell
npm ci --prefix src/Bluent.UI.Scripts --no-audit --no-fund
npm ci --prefix src/Bluent.UI --no-audit --no-fund
npm --prefix src/Bluent.UI.Scripts run build
npm --prefix src/Bluent.UI run build:scss
dotnet test tests/RegexSampleGeneratorTest/RegexSampleGeneratorTest.csproj --configuration Release --no-restore --filter FullyQualifiedName~DataGridRenderSemanticsTests
dotnet build src/Bluent.UI/Bluent.UI.csproj --configuration Release --no-restore -warnaserror
dotnet build src/Bluent.UI.Demo.Pages/Bluent.UI.Demo.Pages.csproj --configuration Release --no-restore -warnaserror
dotnet build Bluent.sln --configuration Release --no-restore -warnaserror
dotnet test Bluent.sln --configuration Release --no-build --no-restore
python scripts/quality/test_v3_compiled_contract.py -v
dotnet run --project scripts/quality/v3_compiled_inventory/V3CompiledInventory.csproj -c Release --no-build -- . --check-contracts
python scripts/quality/audit_v3_public_inventory.py --check
python -m unittest discover -s scripts/quality -p test_v3_public_inventory.py -v
python scripts/quality/check_v3_docs_contract.py
python scripts/quality/check_v3_skill_contract.py
python scripts/quality/check_markdown_links.py
~~~

Completed local browser matrix (2026-12-12): Chrome 158.0.8127.108 and Edge 159.0.4402.55 × WebAssembly and Release-published Production InteractiveServer. All four cells passed **13/13 assertions (52/52 total)**, with zero console errors and zero uncaught page exceptions. JSON and four PNG captures per cell are retained under `docs/v3/quality/evidence/issue-474/browser-local/`.

The probe exercises three named grids, one body virtualization row group per grid, accessible names/roles, provider completion, sticky frozen cells, active-descendant/root keyboard focus, Arrow navigation and RTL horizontal movement, header/body scroll synchronization, 320px viewport overflow, dark theme and browser-emulated forced-colors. The InteractiveServer cell uses a Release-published SSR host in Production with `@rendermode InteractiveServer`; WebAssembly preserves its `/Bluent/` base path.

Browser validation found and fixed a stale Release `wwwroot/bluent.ui.js` bundle (old dual-virtualizer code) and a literal `GridId` passed from `DataGridRow` instead of the bound value. The bundle was rebuilt/copied and `GridId="@GridId"` corrected.

Native Windows 11 High Contrast Black was also visually checked in Edge against the Release-published Production InteractiveServer page; borders, header/cell boundaries and active focus remained identifiable. The original OS state (flags=126, disabled, High Contrast Black scheme) was restored exactly. Narrator was launched and native UI Automation roles/names and focus transitions were inspected; spoken output was not independently captured or heard and is not claimed. Figma boards received engineering parity review, not independent designer sign-off or pixel-diff certification. Local Release build: 0 warnings/errors; focused DataGrid tests 6/6; full solution tests 590/590. The regenerated minified static-web-asset bundle restores the frozen-cell position: sticky rule; Chrome/Edge x WebAssembly/Production InteractiveServer passed 52/52 (13 per cell), with zero console errors or uncaught exceptions. Hosted CI on pre-rebase head 87f2ac1daf05679f45dfcf79b04bbfbf5c177a7d had 13/13 workflows and 67/67 checks passed; exact-head CI for the asset-fix commit remains required. PR #627 is Ready for Review, open, and not merged. Keep Project #5 In progress until accepted/merged.

## Release boundary

Never merge into `Dev`, `main`, stable/release branches; never publish stable NuGet or deploy. Project #5 must follow Backlog → Ready → In progress → Review → Done. Review requires an open reviewable PR and exact-head evidence; Done requires acceptance and merge into `bluent-v3`.

## Pointer active-cell follow-up — Issue #661

- Preserve the existing single root Tab stop and `aria-activedescendant` architecture. Do not add cell selection, per-cell tab stops, or a public DataGrid API.
- The active cell is not initialized by default coordinates alone. Grid focus initializes `(0, 0)` when data is available; if focus arrives before the provider result, initialize after the result is loaded.
- Pointer clicks on a data cell update the same grid-owned active row/column coordinates used by keyboard navigation. The root `aria-activedescendant` and the one `is-active` CSS class must agree.
- Route the internal cell callback through a cascading owner-grid reference; do not add component `[Parameter]` inputs to internal `DataGridRow<TItem>` / `DataGridCell<TItem>` helpers. The compiled CLR contract baseline is unchanged.
- Plain cell clicks focus the root grid; pointer clicks on a nested native interactive descendant keep focus on that descendant while updating the containing active cell.
- Keep the rendered column index in visual order (frozen columns first), including when a frozen column was declared after a scrollable column. Do not modify the #508 `DataGridColumn<TItem>` public contract.
- Sources: `DataGrid.razor(.cs)`, `Internal/DataGridRow.razor(.cs)`, `Internal/DataGridCell.razor(.cs)`, `src/Bluent.UI.Scripts/src/DataGrid/DataGrid.ts`.
- Regression coverage: `DataGridRenderSemanticsTests` covers initial inactive state, pointer coordinate changes for scrollable/frozen columns, one active CSS cell in the normalized row, grid focus initialization, and keyboard navigation from the implicit first cell. `HtmlRenderer` does not materialize `Virtualize` data rows in the grid fixture; the CSS class is therefore tested on the row component directly, while grid coordinate updates are asserted through the root active descendant.
- Issue-specific Penpot board: https://penpot.matemcp.com/?screen=workspace&team-id=b64f6665-c9ab-80b5-8008-c3c17dfc1705&file-id=b64f6665-c9ab-80b5-8008-c4ac99d9d000&page-id=07c521b9-e441-80bd-8008-c4ad87df93c3&board-id=7a328fe9-730b-808a-8009-201afd59441f. This is an AI-authored engineering design, not an independent designer sign-off.
- Retained evidence: `docs/v3/quality/evidence/issue-661/README.md` and `docs/v3/quality/reviews/issue-661.md`.
