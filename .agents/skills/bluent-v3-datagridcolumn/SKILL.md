# Bluent v3 DataGridColumn — Issue #508

> **Completed and integrated:** PR [#673](https://github.com/vrassouli/Bluent/pull/673) merged into `bluent-v3` on 2026-12-15 (final PR head `5c51fb5633c1a0d76ab8699deaec12d1e76293f7`, merge commit `10c1f1d83c515220d8aab0e1ea3150e62955033f`). Issue [#508](https://github.com/vrassouli/Bluent/issues/508) is closed and Project #5 Status is `Done`. This is v3 integration only, not a stable 2.x/NuGet release.

## Sources of truth

- Issue: https://github.com/vrassouli/Bluent/issues/508
- Grid owner/parent: https://github.com/vrassouli/Bluent/issues/474
- Canonical v3 reference: docs/v3/components/data-grid-column.md
- Grid root reference: docs/v3/components/data-grid.md
- Design/API contract: docs/v3/design/DATAGRIDCOLUMN-DESIGN-AND-API-CONTRACT.md
- Source/API inventory: docs/v3/design/DATAGRIDCOLUMN-API-ASSET-INVENTORY.md
- Migration: docs/v3/design/MIGRATION-IMPACT-LEDGER.md, M83
- CLR contract: docs/v3/inventory/public-component-contracts.json
- Evidence: docs/v3/quality/evidence/issue-508/README.md
- Owned Penpot file: Bluent v3 Design System, b64f6665-c9ab-80b5-8008-c4ac99d9d000. Page 103, ID 98b14eb3-7de9-80c9-8009-19c7f20b1afa.
- Penpot boards: 98b14eb3-7de9-80c9-8008-19c7f22af1bf (anatomy); 98b14eb3-7de9-80c9-8009-19c7f74c19a0 (API/defaults); 98b14eb3-7de9-80c9-8009-19c7fea12288 (interaction/RTL/responsive); 98b14eb3-7de9-80c9-8009-19c80825da07 (integration boundary).
- Column source: src/Bluent.UI/Components/DataGridComponent/DataGridColumn.cs and DataGridSortDirection.cs.
- Integration: DataGrid.razor.cs, Internal/DataGridCell.razor(.cs), Internal/DataGridRow.razor.cs; styles src/Bluent.UI/Styles/Components/_data-grid.scss; localized resources in DataGridComponent/Resources.
- Demo: src/Bluent.UI.Demo.Pages/Pages/Components/DataGrids.razor.
- Tests: DataGridColumnContractTests.cs and DataGridRenderSemanticsTests.cs under tests/RegexSampleGeneratorTest.

Penpot is the editable engineering design artifact. It is not human designer sign-off or pixel-diff certification.

## API and compatibility

Keep the existing parameters: Header, Field, CellClasses, HeaderClasses, ChildContent, Format, Width (150), Wrap (false) and Freezed (false). DataGridColumn<TItem> remains constrained to class, registers with a matching DataGrid<TItem> and unregisters on dispose.

- Frozen is the preferred new spelling. Effective frozen state is Frozen OR Freezed. Keep Freezed as a working public Parameter; do not obsolete it or generate warning-as-error migration noise.
- Compile Field for default rendering. Recompile only when the expression changes; setting Field to null clears the cache.
- Width must be positive and finite. Serialize CSS numbers invariantly.
- ChildContent replaces default field-value content; preserve grid-owned cell semantics and focus navigation.
- Wrap changes content presentation only; it does not create variable-height virtualized rows.

## Controlled sorting contract

Sorting is opt-in through Sortable, SortDirection and OnSort using DataGridSortDirection (None, Ascending, Descending).

- Sortable=true requires OnSort.
- A non-None SortDirection requires Sortable=true; undefined enum values are rejected.
- Cycle: None → Ascending → Descending → None.
- OnSort raises a direction request; the column must not sort its own collection or mutate provider state.
- Consumer owns query/provider ordering and returns the new controlled SortDirection; refresh the grid after changing query state.
- Use a native button inside the existing columnheader. Enter and Space use native activation. Localized accessible name describes the next action and includes the visible header.
- The columnheader emits aria-sort only for active ascending/descending state. Neutral state does not claim an active ordering.

## Ownership boundary

- #508: column parameters, field cache, formatting, width, frozen declaration, sort request and header button.
- #474: grid root, one virtualized row stream, provider lifecycle, shared scroll, grid semantics, active-descendant keyboard navigation and render-mode initialization/disposal.
- Consumer/provider: actual ordering, filtering, paging and authorization.

Do not add a second virtualizer, grid-level sorting/query API, column chooser/reorder, multi-column sort state, variable row heights, new global tokens or interactive custom cell controls that bypass the grid keyboard model.

## Verification commands

    dotnet test tests/RegexSampleGeneratorTest/RegexSampleGeneratorTest.csproj --configuration Release --no-restore --filter FullyQualifiedName~DataGrid -warnaserror
    dotnet build src/Bluent.UI/Bluent.UI.csproj --configuration Release --no-restore -warnaserror
    dotnet build src/Bluent.UI.Demo.Pages/Bluent.UI.Demo.Pages.csproj --configuration Release --no-restore -warnaserror
    dotnet run --project scripts/quality/v3_compiled_inventory/V3CompiledInventory.csproj -c Release --no-restore -- . --check-contracts
    python scripts/quality/test_v3_compiled_contract.py -v
    python scripts/quality/test_v3_issue418_additive_api_ledger.py -v
    python scripts/quality/check_v3_docs_contract.py
    python scripts/quality/check_v3_skill_contract.py
    python scripts/quality/check_markdown_links.py
    python scripts/quality/audit_v3_public_inventory.py --check
    git diff --check

HtmlRenderer tests are not real browser tests. Native Windows Contrast Themes and spoken screen-reader acceptance must be claimed only when directly exercised. A full Release solution build/test and production-hosted Chrome/Edge × WebAssembly/InteractiveServer runtime check remain separate gates.
## Completion record — 2026-12-23 audit

- PR #673 final head `5c51fb5633c1a0d76ab8699deaec12d1e76293f7`; merged into `bluent-v3` as `10c1f1d83c515220d8aab0e1ea3150e62955033f` on 2026-12-15.
- Exact-head hosted CI: **59 successful, 3 conditional skips, 0 failed**. Conditional skips are unrelated AppBusyIndicator, DataPager and HierarchyTreeBrowser cells.
- Issue #508 closed on 2026-12-15; the actual Project #5 Status is `Done`.
- Current Issue #424 revalidation: `DataGridColumnContractTests` + `DataGridRenderSemanticsTests` **25/25**; `Bluent.UI` and Demo.Pages Release builds **0 warnings / 0 errors**; SCSS build passed.
- The DataGridColumn source/API inventory is unchanged after merge. Later DataGridCell/pointer-active-cell changes are owned by #661; the later showcase coverage change belongs to #421, not #508.
- The retained production browser matrix is **80/80** across Chrome/Edge × WebAssembly/production InteractiveServer (20 per cell), with zero console errors and zero page exceptions. Native Windows Contrast Themes and spoken Narrator/NVDA/VoiceOver remain untested.
- The Penpot page 103 boards remain AI-authored engineering design artifacts. No independent human designer sign-off or pixel-diff certification is claimed.