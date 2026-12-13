# Bluent v3 DataList — Issue #475 task Skill

Use this Skill only for the isolated v3/issue-475-datalist task targeting bluent-v3. It describes unreleased v3 work; released consumers must use the existing 2.x DataList reference.

## Sources of truth

- Issue: https://github.com/vrassouli/Bluent/issues/475
- Canonical reference: docs/v3/components/data-list.md
- Design/API contract: docs/v3/design/DATALIST-DESIGN-AND-API-CONTRACT.md
- Migration: docs/v3/design/MIGRATION-IMPACT-LEDGER.md, M66
- Owned Figma fallback: file key JfxkDgSbNr8W0ppUZPQPHc, page 00 · Foundation research (#417), boards 483:204 / 483:297 / 483:339. Editable proposals only; not human-approved or pixel-diff certified.
- Source: src/Bluent.UI/Components/DataListComponent/
- Shared list owner: src/Bluent.UI/Components/ListComponent/
- Shared keyboard interop: src/Bluent.UI/Interops/ListKeyboardInterop.cs, src/Bluent.UI.Scripts/src/List/ListKeyboard.ts
- Styles/resources: src/Bluent.UI/Styles/Components/_list.scss, DataListComponent/Resources/
- Demo: /components/data-lists
- Tests: tests/RegexSampleGeneratorTest/DataListRenderSemanticsTests.cs

## Non-negotiable boundaries

1. Preserve DataList's existing direct public parameters and RefreshDataAsync(); no new public API is approved.
2. Preserve inherited ItemsList.SelectionMode and SelectedItemsChanged.
3. Keep DataList, DataGrid, ItemsList, DropdownList, NavList, MenuList and Tree as distinct component families.
4. Preserve DropdownList's legacy role=presentation rendering and keyboard behavior.
5. Keep work isolated on v3/issue-475-datalist; PR target is bluent-v3, never stable Dev/main or a 2.x release.
6. Never place interactive descendants inside a listbox option. Use SelectionMode.None for semantic list rows with independent buttons/links.
7. Do not change root ItemsList or ListItem behavior for other consumers without a task-scoped compatibility guard and regression coverage.

## Data source and key rules

- Items and ItemsProvider are mutually exclusive; both set is an InvalidOperationException.
- Provider requests preserve StartIndex, Count, and CancellationToken; rethrow cancellation rather than presenting it as a provider fault.
- Return the provider's requested page and total item count.
- ItemsSize must be finite and greater than zero; rows are fixed-size for Blazor Virtualize.
- ItemKey must be stable, unique, and non-null. It is used for rendering, selection identity and absolute-index navigation.
- Mutating the same collection/provider backing data requires RefreshDataAsync() so virtualization and absolute-index state reset.

## Semantics and keyboard

- SelectionMode.Single/Multiple: named listbox root and option items; Multiple exposes aria-multiselectable=true. Consumer must provide aria-label or aria-labelledby.
- SelectionMode.None: semantic list/listitem; the row itself is not a selection control and child native actions remain independently focusable.
- Single: ArrowUp/Down and Home/End move focus with selection following; Space selects current.
- Multiple: ArrowUp/Down and Home/End move focus only; Space toggles selection.
- Virtualized navigation must cross rendered-range boundaries using provider absolute indices, scroll the actual list viewport, and resolve the materialized target before focus/selection proceeds.
- Tab/Shift+Tab are not trapped. Do not override native Enter behavior.
- Selectable ItemTemplate content is presentational only; never put a button, anchor, checkbox or input inside an option.

## Selection compatibility

- External SelectedItem changes continue to replace SelectedData with that item or empty it, even in Multiple mode.
- DataList continues mutating the existing SelectedData list instance for compatibility.
- SelectedDataChanged receives a detached selected-record snapshot.
- Inherited SelectedItemsChanged remains active and receives a detached ListItem snapshot.
- Each user action must emit the relevant callback path once; test pointer and keyboard paths separately.
- ListItem must continue to unregister and unsubscribe from NavigationManager on disposal.

## Quality gates

Run focused tests, warning-as-error Release builds for Bluent.UI and Demo.Pages, TypeScript and Sass builds, then full Release solution build/tests and documentation/Skill/link checks. Real-browser checks must cover Chrome and Edge in WebAssembly and production-published InteractiveServer: collection and provider mode, paging/cancellation/refresh, selection callbacks, single/multiple keyboard behavior across virtualized windows, empty/error/placeholder, RTL, responsive overflow, Light/Dark, forced-colors emulation, reduced motion and disposal. Record native OS contrast and spoken AT only if separately performed; browser AX or forced-colors emulation is not native OS/screen-reader acceptance.
