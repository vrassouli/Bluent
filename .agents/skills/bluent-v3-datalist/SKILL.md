# Bluent v3 DataList — Issue #475 task Skill

> **Implementation, exact-head hosted CI, production-published InteractiveServer browser acceptance and delegated AI technical/design review complete · unreleased. Native Windows High Contrast Black is verified on headed Edge; Windows Narrator Speech Recap partially confirms Single/Multiple names, option labels/positions, selected/multiselectable state and the live selection summary. NVDA/VoiceOver and exhaustive spoken keyboard-navigation acceptance remain unverified.** The task is integrated into `bluent-v3`; the existing 2.x reference remains authoritative for released consumers.

## Sources of truth

- Issue: https://github.com/vrassouli/Bluent/issues/475
- PR: https://github.com/vrassouli/Bluent/pull/633 (merged).
- Canonical reference: `docs/v3/components/data-list.md`
- Design/API contract: `docs/v3/design/DATALIST-DESIGN-AND-API-CONTRACT.md`
- Migration: `docs/v3/design/MIGRATION-IMPACT-LEDGER.md`, M66
- **Authoritative Penpot design:** [Bluent v3 Design System, page 88 — DataList · AI REVIEWED · DESIGN ACCEPTED](https://design.penpot.app/#/view/b64f6665-c9ab-80b5-8008-c4ac99d9d000?page-id=b1a7d3e0-32bb-800d-8008-16b55622b804); file ID `b64f6665-c9ab-80b5-8008-c4ac99d9d000`.
  - Anatomy/API: `b1a7d3e0-32bb-800d-8008-16b5565bb798`
  - States/themes/responsive: `b1a7d3e0-32bb-800d-8008-16b55cc8139a`
  - Accessibility/keyboard/lifecycle: `b1a7d3e0-32bb-800d-8008-16b5652e3271`
- Source: `src/Bluent.UI/Components/DataListComponent/`
- Shared list owner: `src/Bluent.UI/Components/ListComponent/`
- Shared keyboard interop: `src/Bluent.UI/Interops/ListKeyboardInterop.cs`, `src/Bluent.UI.Scripts/src/List/ListKeyboard.ts`
- Styles/resources: `src/Bluent.UI/Styles/Components/_list.scss`, `DataListComponent/Resources/`
- Demo: `/components/data-lists`
- Production InteractiveServer route: `/compatibility/data-lists-server`
- Production probe: `scripts/quality/run_v3_datalist_server.ps1` and `scripts/quality/probe_v3_datalist_server.mjs`
- Native High Contrast Black probe: `scripts/quality/run_v3_datalist_native_highcontrast.ps1` (restores original Windows state).
- Tests: `tests/RegexSampleGeneratorTest/DataListRenderSemanticsTests.cs`
- Evidence: `docs/v3/quality/evidence/issue-475/README.md`

## Non-negotiable boundaries

1. Preserve DataList's existing direct public parameters and `RefreshDataAsync()`; no new public API is approved.
2. Preserve inherited `ItemsList.SelectionMode` and `SelectedItemsChanged`.
3. Keep DataList, DataGrid, ItemsList, DropdownList, NavList, MenuList and Tree as distinct component families.
4. Preserve DropdownList's legacy `role=presentation` rendering and keyboard behavior.
5. Keep all further v3 work on `bluent-v3` or a task branch based on it; do not change stable Dev/main or a 2.x release.
6. Never place interactive descendants inside a listbox option. Use `SelectionMode.None` for semantic list rows with independent buttons/links.
7. Do not change root ItemsList or ListItem behavior for other consumers without a task-scoped compatibility guard and regression coverage.

## Data source and key rules

- `Items` and `ItemsProvider` are mutually exclusive; both set is an `InvalidOperationException`.
- Provider requests preserve `StartIndex`, `Count`, and `CancellationToken`; rethrow cancellation rather than presenting it as a provider fault.
- Return the provider's requested page and total item count.
- `ItemsSize` must be finite and greater than zero; rows are fixed-size for Blazor Virtualize.
- `ItemKey` must be stable, unique, and non-null. It is used for rendering, selection identity and absolute-index navigation.
- Mutating the same collection/provider backing data requires `RefreshDataAsync()` so virtualization and absolute-index state reset.

## Semantics and keyboard

- `SelectionMode.Single/Multiple`: named listbox root and option items; Multiple exposes `aria-multiselectable=true`. Consumer must provide `aria-label` or `aria-labelledby`.
- `SelectionMode.None`: semantic list/listitem; the row itself is not a selection control and child native actions remain independently focusable.
- Single: ArrowUp/Down and Home/End move focus with selection following; Space selects current.
- Multiple: ArrowUp/Down and Home/End move focus only; Space toggles selection.
- Virtualized navigation must cross rendered-range boundaries using provider absolute indices, scroll the actual list viewport, and resolve the materialized target before focus/selection proceeds.
- Tab/Shift+Tab are not trapped. Do not override native Enter behavior.
- Selectable `ItemTemplate` content is presentational only; never put a button, anchor, checkbox or input inside an option.

## Selection compatibility

- External `SelectedItem` changes continue to replace `SelectedData` with that item or empty it, even in Multiple mode.
- DataList continues mutating the existing `SelectedData` list instance for compatibility.
- `SelectedDataChanged` receives a detached selected-record snapshot.
- Inherited `SelectedItemsChanged` remains active and receives a detached ListItem snapshot.
- Each user action must emit the relevant callback path once; test pointer and keyboard paths separately.
- ListItem must continue to unregister and unsubscribe from NavigationManager on disposal.

## Quality gates and accepted evidence

- Exact task head `cbab0ea0442cf870fa09a52a7a0d60743bb7317b` passed all **12/12** hosted GitHub Actions workflows.
- `dotnet build Bluent.sln --configuration Release --no-restore -warnaserror`: 0 warnings, 0 errors.
- `dotnet test Bluent.sln --configuration Release --no-build --no-restore`: 632/632 passed, 0 skipped.
- Compiled CLR export baseline passed with no unintended public API delta.
- Debug-host Chrome 158 / Edge 159 smoke and a separate **production-published InteractiveServer/SignalR matrix: Chrome 18/18 + Edge 18/18 (36/36 total)**. The production matrix verifies the real SignalR WebSocket (101), collection Single and provider Multiple, 1,000-record Virtualize, selection callbacks, End=999/Home=0/ArrowDown=1, EmptyContent, provider error/retry with selection retained, 390px no-overflow, RTL, Dark theme and forced-colors browser emulation. JSON and PNG evidence is under docs/v3/quality/evidence/issue-475/browser-production/.
- Native Windows High Contrast Black + headed Edge + Production InteractiveServer: **19/19 checks passed**, including native forced-colors:active and prefers-contrast:more on initial page load. The runner restored original Windows High Contrast state exactly (restoredExactly=true). See docs/v3/quality/evidence/issue-475/native-windows-high-contrast/. Narrator Speech Recap excerpt: narrator-speech-recap.txt; NVDA/VoiceOver and exhaustive spoken keyboard-navigation acceptance remain unverified. No independent human designer signature or PNG pixel-diff certification is claimed.

## Completion

- PR #633 was squash-merged into `bluent-v3` as `526a64c97cbc96f7210fd7125e99dc956b4e1afc`.
- The three DataList Penpot boards at page 88 were visually reviewed and accepted through delegated AI design/engineering review.
- DataList is complete for the unreleased `bluent-v3` integration line only. No stable Dev/main merge, 2.x package publication, release or deployment was performed.
