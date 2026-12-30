# DataGridColumn — design and API contract (#508)

> **Implementation accepted and integrated:** PR #673 merged into `bluent-v3` on 2026-12-15 as `10c1f1d83c515220d8aab0e1ea3150e62955033f` (final PR head `5c51fb5633c1a0d76ab8699deaec12d1e76293f7`). Issue #508 is closed and Project #5 Status is `Done`. The Penpot boards remain editable engineering design artifacts, not independent human designer sign-off or a pixel-diff baseline.

## Design provenance

- Owned Penpot file: Bluent v3 Design System, file b64f6665-c9ab-80b5-8008-c4ac99d9d000.
- Page: 103 — DataGridColumn anatomy and API contract, ID 98b14eb3-7de9-80c9-8009-19c7f20b1afa.
- Board 01 — anatomy and rendered column specimen: 98b14eb3-7de9-80c9-8008-19c7f22af1bf.
- Board 02 — public API and defaults: 98b14eb3-7de9-80c9-8009-19c7f74c19a0.
- Board 03 — sorting, frozen LTR/RTL, responsive and accessibility states: 98b14eb3-7de9-80c9-8009-19c7fea12288.
- Board 04 — integration and ownership boundary with #474: 98b14eb3-7de9-80c9-8009-19c80825da07.
- Cross-reference: DataGrid root design contract #474.

The boards are editable engineering artifacts. They are not claimed as independent human design sign-off or pixel-diff acceptance.

## Visual and composition contract

- A column is declarative content nested under a matching DataGrid<TItem>, not a standalone table or grid surface.
- Header and body cells share one fixed width track.
- Frozen columns are normalized to logical inline-start order and use logical sticky positioning.
- Frozen and non-frozen cells remain part of a single row and one virtualized row stream owned by #474.
- Custom cell templates replace only the default data-value content. The grid retains ownership of gridcell semantics and focus navigation.
- Wrap changes text presentation only; the fixed RowSize virtualization contract remains unchanged.

## API decisions

- Preserve all existing column parameters, including the legacy Freezed spelling.
- Add Frozen as the preferred canonical property; effective frozen state is Frozen OR Freezed.
- Preserve the existing default width of 150px and Wrap=false.
- Reject width values that are not positive finite pixel measurements; serialize CSS numbers invariantly.
- Recompile the Field expression when its parameter value changes.
- Sorting is opt-in through Sortable, SortDirection and OnSort.
- DataGridSortDirection is the three-state controlled direction (None, Ascending, Descending).
- A sort click raises a direction request; the consumer owns provider/query changes and returns updated state.
- Keep the root DataGrid API unchanged. No DataGrid-level sorting parameter, sort collection, provider abstraction or filtering is added.

## Accessibility and interaction

- Sort affordance is a native button inside the columnheader; Enter and Space use native button activation.
- The button receives a localized accessible name that describes the next sort action and includes the visible column header.
- The columnheader reports aria-sort only when the controlled direction is ascending or descending.
- Non-sortable columns remain plain header content with no button.
- Grid-level arrow-key navigation and active-descendant ownership remain in #474. The root JS keyboard handler deliberately leaves native interactive descendants alone.
- RTL frozen placement uses inset-inline-start; sort alignment uses text-align:start and flex layout rather than physical left/right values.
- Focus uses the existing brand focus role. Forced-colors and reduced-motion behavior use the surrounding grid/system CSS; no new global tokens or animations are introduced.

## Ownership seam

| Responsibility | Owner |
| --- | --- |
| DataGridColumn<TItem> parameters, field accessor, formatting, width, frozen declaration, sort request and header rendering | #508 |
| Grid root, provider invocation, one Virtualize<TItem> row stream, row/cell semantics, active cell, arrow navigation, scroll sync and render-mode lifecycle | #474 |
| Data query, filtering, actual ordering, server authorization and refresh policy | Consumer / provider |

## Acceptance scope

Issue-specific tests cover Field replacement and clearing, invariant width serialization, invalid widths, sort-direction cycling, callback ownership and legacy Freezed availability. Renderer tests cover native sortable header markup, localized action name and aria-sort. Release builds and the composed DataGrid demo must remain warning-free. Production browser checks should exercise click/keyboard activation, controlled state refresh, RTL, frozen-column ordering, high contrast and reduced motion where supported.

No change is made to released 2.x docs, packages, source, NuGet assets or deployment branches.
