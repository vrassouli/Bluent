# DataList — design and API contract (#475)

**Status:** delegated AI engineering and design review accepted on 2026-12-13; merged and unreleased on `bluent-v3`. No human designer signature or pixel-diff certification is claimed.

## Provenance

Authoritative editable workspace: **Bluent v3 Design System**, Penpot file ID `b64f6665-c9ab-80b5-8008-c4ac99d9d000`.

- [Page 88 — DataList anatomy, states and accessibility · AI REVIEWED · DESIGN ACCEPTED](https://design.penpot.app/#/view/b64f6665-c9ab-80b5-8008-c4ac99d9d000?page-id=b1a7d3e0-32bb-800d-8008-16b55622b804)
- Board `b1a7d3e0-32bb-800d-8008-16b5565bb798` — DataList anatomy, selection semantics and public API.
- Board `b1a7d3e0-32bb-800d-8008-16b55cc8139a` — loading/empty/error/populated states, Light/Dark/Forced Colors intent, responsive and RTL.
- Board `b1a7d3e0-32bb-800d-8008-16b5652e3271` — listbox/list semantics, keyboard behavior, virtualization and lifecycle ownership.

These are native editable Penpot boards in the owned Bluent v3 design file. The older Figma node references previously listed for #475 (`483:204`, `483:297`, `483:339`) actually identify DataPager #476 content and are not DataList design sources; they have been removed from the canonical DataList references.

## Fluent 2 and Bluent mapping

| Concern | Contract |
|---|---|
| Selection-only collection | A named Listbox with Option rows, selection state exposed independently from active focus, and roving focus |
| Static/action collection | A semantic List with ListItem rows; embedded buttons/links remain independent native controls |
| Multiple selection | Listbox exposes `aria-multiselectable=true`; Space toggles the active option |
| Single selection | Selection follows focus for Arrow/Home/End navigation; Space selects the active option |
| Large data | Blazor Virtualize owns the visible window; DataList maps stable data keys to absolute provider indices for keyboard navigation beyond the currently materialized range |
| Empty/error/loading | Localized status/alert content, fixed geometry placeholders, aria-busy on the active list surface |
| Styling | Existing Bluent List tokens and component styles; logical CSS, forced-colors system values, reduced-motion handling; no new public design token |

## API decisions

1. Preserve the existing DataList-owned parameters and `RefreshDataAsync()`; no new public API is added.
2. Preserve inherited ItemsList `SelectionMode` and `SelectedItemsChanged`.
3. Treat `Items` and `ItemsProvider` as mutually exclusive. Passing both is a deterministic configuration error rather than relying on unspecified Virtualize precedence.
4. Keep `ItemsSize` fixed and finite/positive. Variable-height rows are not implied or supported by the fixed-size virtualizer contract.
5. Preserve the mutable `SelectedData` input/list-instance contract, but pass detached snapshots to `SelectedDataChanged` and inherited `SelectedItemsChanged`.
6. Preserve the legacy external `SelectedItem` synchronization behavior that collapses `SelectedData` to at most the external item, including in Multiple mode.
7. Use `ItemKey` as stable, unique render identity, selection identity, and provider absolute-index identity.
8. `SelectionMode.None` allows non-interactive rows and independently interactive descendants; selectable listbox templates must remain presentational and contain no interactive descendants.
9. DropdownList remains on its established legacy `role=presentation` composition path. DataList does not change its public API or semantic ownership.
10. Keep lifecycle cleanup on the inherited `IAsyncDisposable` contract using an explicit interface implementation; do not add a declared public `DataList.DisposeAsync` override.

## Implementation parity and delegated review

The three Penpot boards were authored as the explicit DataList design contract and compared with the merged source and retained runtime evidence:

- Board 1 matches the source distinction between `SelectionMode.Single/Multiple` listbox/option semantics and `SelectionMode.None` list/listitem semantics. It also records mutually exclusive collection/provider inputs and the preserved public API surface.
- Board 2 records localized loading/empty/error/retry behavior, selected/populated states, theme surfaces, forced-colors intent, responsive layout and RTL direction.
- Board 3 records Single/Multiple/None semantics, absolute-index Arrow/Home/End navigation, Tab/Enter ownership, provider cancellation, List/ItemsList/ListItem/consumer responsibilities and the inherited disposal boundary.
- Production-published InteractiveServer/SignalR checks pass 18/18 on Chrome 158 and 18/18 on Edge 159 (36/36). Native Windows High Contrast Black under headed Edge passes 19/19, including native forced-colors:active and prefers-contrast:more on initial page load; original OS settings are restored exactly. Evidence JSON/PNG is retained under docs/v3/quality/evidence/issue-475/.

The design boards and implementation are accepted under the repository's delegated **AI-performed** review process. This does not imply an independent human design signature or raster pixel-diff certification. Windows Narrator Speech Recap partially verifies list names, option labels/positions, selected/multiselectable state and the live selection summary; NVDA/VoiceOver and exhaustive spoken keyboard-navigation acceptance remain unverified.

## Delivery record

- Task head reviewed: `cbab0ea0442cf870fa09a52a7a0d60743bb7317b`.
- PR [#633](https://github.com/vrassouli/Bluent/pull/633) squash-merged into `bluent-v3`.
- Merge commit: `526a64c97cbc96f7210fd7125e99dc956b4e1afc`.
- Exact-head hosted GitHub Actions: **12/12 workflows successful**.
- Local Release build: **0 warnings / 0 errors**; full .NET suite: **632/632 passed, 0 skipped**.
- Compiled CLR export baseline: no missing/ambiguous/hidden members; no unintended public API addition.
- Runtime and build evidence: [issue #475 evidence log](../quality/evidence/issue-475/README.md).

DataList v3 remains unreleased until the wider v3 release approval. Existing 2.x source, packages and deployments are unchanged.
