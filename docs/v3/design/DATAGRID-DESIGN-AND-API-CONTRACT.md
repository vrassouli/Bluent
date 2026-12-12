# DataGrid — design and API contract (#474)

> **Working status:** implementation in progress; unreleased. This is the v3 task contract, not a released package promise. The DataGridColumn declaration surface is owned by #508.

## Design provenance

- Editable Bluent v3 working file: [Bluent v3 Design System](https://www.figma.com/design/JfxkDgSbNr8W0ppUZPQPHc).
- Design tool route: Figma fallback. The correct Bluent v3 Penpot file was not authenticated in this session and the Penpot plugin had no connected instance.
- Existing foundation page: `00 · Foundation research (#417)`, page ID `0:1`.
- Dedicated Section: `ISSUE #474 · DataGrid design`, node `422:204`.
- Board 01 — anatomy and source-aligned baseline: `422:205`.
- Board 02 — states/density/themes/responsive: `422:319`.
- Board 03 — RTL/keyboard/accessibility: `422:416`.
- Read-only Microsoft Fluent 2 DataGrid reference: [Fluent community file](https://www.figma.com/design/UxJ11V0c8TI8aaSVpdKeQD), page `8995:3`.

The Figma Starter workspace was already at its three-page limit. A new page was therefore not created; the dedicated section was placed in unused space on the existing foundation page. No other issue board or the upstream Fluent kit was edited.

## Source and design alignment

- Existing public grid parameters are `ItemsProvider`, `Columns`, and `RowSize`; existing public method `RefreshAsync()` is retained.
- Theme colors are mapped to existing `theme-default-light.css` / `theme-default-dark.css` roles, including neutral surfaces/foregrounds, border, brand and danger text. No component or global token family is created.
- Existing `RowSize=32` and the SCSS 32px row minimum are the source baseline.
- Existing product typography is the Segoe UI theme stack. Segoe UI is unavailable in this Figma workspace; editable Latin board text uses the workspace's Inter convention and Persian samples use Noto Sans Arabic. Implementation must retain the product's Segoe UI stack.

## Anatomy and row composition

The grid has one root and one row stream. The header remains separately rendered but shares horizontal scroll offset with the data viewport. Each data row contains all columns. Frozen columns are placed first in logical row order and use sticky inline-start positioning; non-frozen columns remain in the horizontal scroll surface.

A single `Virtualize<TItem>` owns provider requests and rendered row geometry. There is no separate frozen/main virtualizer.

## State model

The grid-owned asynchronous states are:
- Loading: busy root, virtualizer placeholder rows, stable row geometry.
- Empty: localized status message after a zero-count provider result.
- Error: localized alert after a provider exception; host can recover through existing `RefreshAsync()` or provider replacement.
- Ready: rows with one logical provider response per requested virtualized range.

These states are component implementation behavior, not new public template parameters.

## Semantic and keyboard contract

- One named `role=grid` root and one sequential Tab stop.
- Header/data rows use `role=row`; header/data cells use `columnheader` / `gridcell`.
- Row and column indices are one-based; header is row one.
- Active cell is identified by root `aria-activedescendant`; rendered cells remain `tabindex=-1`. There is one root Tab stop, not per-cell roving tabindex.
- Arrow keys move the active cell; Home/End move to row bounds; Ctrl+Home/End move to grid bounds; PageUp/PageDown move a viewport-sized row interval.
- RTL reverses horizontal arrow meaning. Native interactive descendants retain their own keyboard behavior.
- The consumer must give the root an accessible name via `aria-label` or `aria-labelledby`.
- No sort, selection, editing or menu interaction is implied by the role model.

## #474 / #508 ownership seam

#474 is accountable for the grid root, single row virtualization, shared scroll, lifecycle, semantics, keyboard, async states, family demo/docs and evidence.

#508 is accountable for the public `DataGridColumn<TItem>` declaration/layout API (including field/template/width/frozen/sort-related member definitions). #474 tests integration against that component but must not redefine or absorb its public contract.

## Responsive, RTL and contrast

The viewport remains a row/column grid; columns are not transformed into cards. A narrow viewport scrolls the non-frozen region horizontally while the frozen logical-start cells remain aligned to the same row. Logical properties handle RTL. Light/Dark consume existing theme roles; forced-colors must preserve clear cell borders and active focus with system colors.

## Unresolved parity checks

- Real Chrome and Edge: keyboard transitions, active descendant, page scroll, frozen scrolling, header sync and disposal.
- WebAssembly and production-published InteractiveServer render modes.
- RTL, 320px layout, light/dark/culture and browser forced-colors emulation.
- Native Windows Contrast Themes and spoken assistive technology if the acceptance environment is available.
- Exact-head hosted CI and visual snapshots.

Browser emulation, AX tree inspection and HtmlRenderer do not by themselves establish native OS contrast or spoken screen-reader acceptance.
