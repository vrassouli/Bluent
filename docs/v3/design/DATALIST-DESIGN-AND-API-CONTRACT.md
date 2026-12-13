# DataList — design and API contract (#475)

**Status:** delegated AI engineering proposal; editable Figma boards exist and implementation is under review. Penpot was unavailable in the task session. No human designer signature, maintainer visual approval, or pixel-diff acceptance is claimed.

## Provenance

Owned Bluent v3 working Figma file: [Bluent v3 Design System](https://www.figma.com/design/JfxkDgSbNr8W0ppUZPQPHc), page 00 · Foundation research (#417).

- [Anatomy and API](https://www.figma.com/design/JfxkDgSbNr8W0ppUZPQPHc?node-id=483-204)
- [States, responsive layout, and empty/error/loading treatments](https://www.figma.com/design/JfxkDgSbNr8W0ppUZPQPHc?node-id=483-297)
- [Keyboard, ARIA, and row ownership](https://www.figma.com/design/JfxkDgSbNr8W0ppUZPQPHc?node-id=483-339)

The boards are editable frames and source-aligned engineering proposals. The Penpot workspace was opened on Dev01 but its login rejected the available credentials; no Penpot document was changed. Figma is the repository-authorized fallback.

## Fluent 2 and Bluent mapping

| Concern | Contract |
|---|---|
| Selection-only collection | A named Listbox with Option rows, selection state exposed independently from active focus, and roving focus |
| Static/action collection | A semantic List with ListItem rows; embedded buttons/links remain independent native controls |
| Multiple selection | Listbox exposes aria-multiselectable=true; Space toggles the active option |
| Single selection | Selection follows focus for Arrow/Home/End navigation; Space selects the active option |
| Large data | Blazor Virtualize owns the visible window; DataList maps stable data keys to absolute provider indices for keyboard navigation beyond the currently materialized range |
| Empty/error/loading | Localized status/alert content, fixed geometry placeholders, aria-busy on the active list surface |
| Styling | Existing Bluent List tokens and component styles; logical CSS, forced-colors system values, reduced-motion handling; no new public design token |

## API decisions

1. Preserve the existing DataList-owned parameters and RefreshDataAsync(); no new public API is added.
2. Preserve inherited ItemsList.SelectionMode and SelectedItemsChanged.
3. Treat Items and ItemsProvider as mutually exclusive. Passing both is a deterministic configuration error rather than relying on unspecified Virtualize precedence.
4. Keep ItemsSize fixed and finite/positive. Variable-height rows are not implied or supported by the fixed-size virtualizer contract.
5. Preserve the mutable SelectedData input/list-instance contract, but pass detached snapshots to SelectedDataChanged and inherited SelectedItemsChanged.
6. Preserve the legacy external SelectedItem synchronization behavior that collapses SelectedData to at most the external item.
7. Use ItemKey as stable, unique render identity, selection identity, and provider absolute-index identity.
8. SelectionMode.None allows non-interactive rows and independently interactive descendants; selectable listbox templates must remain presentational and contain no interactive descendants.
9. DropdownList remains on its established legacy role=presentation composition path. DataList does not change its public API or semantic ownership.
10. Keep lifecycle cleanup on the inherited `IAsyncDisposable` contract using an explicit interface implementation; do not add a declared public `DataList.DisposeAsync` override.

## Implementation parity review

The source implementation adopts the semantic split and fixed-size virtualization architecture represented by the boards. The current review must still compare live browser output against the actual design frames for Light/Dark, responsive widths, RTL, placeholders, error/empty content, selection, focus and forced colors. The Figma boards remain design proposals pending that parity inspection.

## Review record

Review is AI-performed under the repository's delegated delivery workflow. Retain the exact task-branch commit, test/build outcomes, browser reports and any residual limitations in the Issue #475 evidence log and PR. Do not infer native Windows Contrast Themes, spoken screen-reader support, or human designer approval from HtmlRenderer, static design frames, screenshots or browser-emulated forced colors.
