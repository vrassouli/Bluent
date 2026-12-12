# DataGrid — design and API contract (#474)

> **Working status:** implementation and engineering parity review complete; PR #627 is Ready for Review and remains unreleased. This is the v3 task contract, not a released package promise. The DataGridColumn declaration surface is owned by #508.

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

## Verification status and remaining limits

- Chrome 158 and Edge 159 x WebAssembly and Release-published Production InteractiveServer: **13/13 assertions per cell, 52/52 total**. The probes cover active-descendant keyboard navigation, RTL horizontal movement, page movement, frozen scrolling, header/body scroll synchronization, disposal, named grids, and 320px layout. All four runs reported zero console errors and zero uncaught page exceptions; JSON and PNG evidence is retained under docs/v3/quality/evidence/issue-474/browser-local/.
- Light/Dark theme and Chromium forced-colors emulation were checked in the four-cell matrix. The forced-colors run is browser emulation, not native OS evidence.
- Native Windows 11 High Contrast Black was enabled through SPI_SETHIGHCONTRAST on VHD-PC4 and visually inspected in Edge with the Production InteractiveServer route. Grid borders, header/cell separation, and the active-cell focus indicator remained identifiable. The original state (flags=126, disabled, High Contrast Black scheme) was restored and read back exactly. High Contrast White was not separately tested.
- Windows Narrator was launched while the Edge page was open. Native UI Automation exposed the grid/cell data items with readable names; keyboard focus moved among cells and Tab could leave the final grid. Spoken output was not independently recorded or heard, so this is not a spoken screen-reader acceptance claim.
- The three editable Figma boards were reviewed for API scope, anatomy, async states, frozen-column composition, RTL and keyboard semantics. They remain engineering design artifacts; no independent designer signature or pixel-diff certification is claimed.
- Hosted CI on pre-rebase commit 87f2ac1daf05679f45dfcf79b04bbfbf5c177a7d completed successfully: **13/13 workflows and 67/67 checks**. The Toast-rebased interim commit 78552ad062121a15f935000370c238a0624845c7 had 11/13 workflows and 61/67 checks successful at the last poll (two running, no failures); the minified-CSS/evidence fix awaits exact-head CI. PR #627 is Ready for Review, open, and not merged.

The evidence distinguishes browser/DOM inspection, native UI Automation, native OS contrast, and spoken assistive technology. None is substituted for another. Remaining limits are independent designer/pixel-diff sign-off and an independently captured spoken Narrator transcript. PR review and acceptance/merge into bluent-v3 are still required before the issue can be marked Done.
