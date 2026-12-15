# DataGridColumn #508 — quality evidence and acceptance record

> Current status: implementation in progress; branch v3/issue-508-datagrid-column; unreleased. Project #5 Status remains In progress.

## Design provenance

Editable engineering design in the owned Penpot file Bluent v3 Design System (b64f6665-c9ab-80b5-8008-c4ac99d9d000), page 103 · DataGridColumn anatomy & API contract · #508 (98b14eb3-7de9-80c9-8009-19c7f20b1afa). Boards:
- anatomy/rendered specimen: 98b14eb3-7de9-80c9-8008-19c7f22af1bf
- public API/defaults: 98b14eb3-7de9-80c9-8009-19c7f74c19a0
- interaction/RTL/responsive: 98b14eb3-7de9-80c9-8009-19c7fea12288
- #474 integration boundary: 98b14eb3-7de9-80c9-8009-19c80825da07

These are editable engineering artifacts, not independent human designer sign-off or a measured pixel-diff baseline.

## Implementation scope

- Preserves original column parameters and defaults, including the functional legacy Freezed parameter.
- Adds canonical Frozen, DataGridSortDirection and controlled sorting parameters Sortable, SortDirection and OnSort.
- Corrects stale Field accessor cache when Field changes or is cleared.
- Validates positive finite widths and emits invariant CSS pixel values.
- Renders a native keyboard-operable sort button in the header, localized English/fa-IR action names and controlled aria-sort.
- Keeps actual ordering consumer/provider-owned.
- Integrates frozen placement with the existing single virtualized row stream; no second provider/virtualizer.
- Adds isolated provider-owned sorting to the DataGrid showcase.
- Adds canonical docs, design/API and source inventory, migration M80, task Skill and a compiled CLR regression.

## Verification at this checkpoint

### Build and tests

- Focused DataGrid renderer/column contract tests: **19/19 passed** with -warnaserror.
- Bluent.UI Release build: **0 warnings / 0 errors**.
- Bluent.UI.Demo.Pages Release build: **0 warnings / 0 errors**.
- Full Bluent.sln Release build: **0 warnings / 0 errors**.
- Full solution tests: **791/791 passed**.
- Compiled CLR metadata check: **140 source candidates**, **106 consumer candidates**, **34 review-classified exports**, **0 missing / ambiguous / hidden**; 140 component records, eight shared bases, 859 declared component properties and 203 methods.
- Compiled API regression tests: **27/27 passed**, including the #508 additive column contract guard.
- Issue #418 additive API ledger tests: **8/8 passed**.
- Docs contract: **0 findings**.
- Skill contract: **0 errors**.
- Markdown links: **475 files checked**.
- Source inventory audit: **140 candidates / 66 retrieval families**, passed.
- SCSS build completed; git diff --check passed at the last source checkpoint.

### Production browser runtime matrix

The existing production-published DataGrid runner was extended with #508 assertions for native sortable-header rendering, localized accessible name, neutral and active aria-sort, provider-owned ordering, click, Enter, Space and focus preservation. Each browser/runtime combination completed **20/20 assertions**, with **0 page exceptions** and **0 console errors**.

| Browser | WebAssembly | InteractiveServer (production-published) |
| --- | ---: | ---: |
| Chrome | 20/20 | 20/20 |
| Edge | 20/20 | 20/20 |

The browser checks also cover the existing DataGrid family behavior: one virtualized stream, frozen cells, RTL keyboard semantics, narrow viewport, dark theme and browser-emulated forced-colors. Screenshots and JSON assertion records are retained under browser-local/.

Forced-colors here is browser emulation, not native Windows Contrast Themes. No spoken screen-reader result or native assistive-technology acceptance is claimed. No human designer sign-off or measured pixel-diff certification is claimed.

## Evidence not yet claimed

Before moving to Review, still run:
- full Release solution build and full solution tests on this task branch;
- final docs/Skills/Markdown contract suite and issue evidence update;
- production-hosted Chrome/Edge × WebAssembly/InteractiveServer runtime checks for sort click/keyboard, controlled refresh, frozen LTR/RTL layout, responsive behavior, themes, reduced motion and browser forced-colors;
- exact-head hosted GitHub Actions for the eventual PR.

No native Windows Contrast Themes or spoken screen-reader acceptance is claimed. HtmlRenderer and browser-emulated forced-colors are not substitutes for native OS/assistive-technology evidence. No human designer sign-off or pixel-diff certification is claimed.
