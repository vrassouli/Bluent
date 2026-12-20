# Issue #654 — PropertyEditor collapsible collection items

## Scope and design

- Issue: https://github.com/vrassouli/Bluent/issues/654
- Branch: `v3/issue-654-collapsible-collection-items`
- Intended PR base: `bluent-v3`
- Parent: #483 (closed; not reopened).
- Design: owned Penpot file **Bluent v3 Design System**, Page 93 (`051a1ecc-751a-80d6-8009-1726412a584a`), supplemental board **#654 · Collapsible collection item disclosure & identity** (`7a328fe9-730b-808a-8009-203bb212bd6a`). The board is an AI-authored engineering proposal in DRAFT, not independent human designer approval or pixel-diff certification.

## Implementation

- Each built-in collection row is an independent existing `AccordionPanel` in `Accordion Multiple` with `HeaderAction=AccordionHeaderAction.Toggle`, so users can both expand and collapse it.
- Native AccordionPanel disclosure semantics expose `aria-expanded` and `aria-controls`, preserve native Enter/Space activation and use existing collapse focus restoration.
- Up/Down/Delete remain separate named buttons in `HeaderAction`; the existing nested PropertyEditor remains in `ChildContent`.
- Row summaries use useful scalar fields when present and safely fall back to a type/index summary.
- Row keys are reconciled across collection snapshots. Unique references follow their row through structural changes; unique scalar values are retained while unambiguous. Ambiguous duplicates/null entries receive fresh keys after sequence changes instead of moving expanded state to an uncertain row.
- Existing collection commands, nested editing, shared CommandManager, public PropertyEditor API and large/remote custom-provider virtualization boundary are unchanged. `AccordionPanel.DeferredLoading=true` keeps only each row shell/actions mounted while collapsed; opening creates the nested PropertyEditor subtree and collapsing disposes it. Model values and the root command history survive; nested component-local transient state is recreated on reopen. Collection rows themselves are still eagerly materialized.
- Demo has a six-item built-in Review checkpoints collection. The separate 80-item Approvers custom-provider/Virtualize example is preserved.

## Verification

### Completed automated and browser verification

- Focused PropertyEditor renderer + row-identity tests: 15/15 passed.
- Existing collection command/history tests: 19/19 passed.
- Bluent.UI Release build: 0 warnings / 0 errors.
- Bluent.UI.Demo.Pages Release build: 0 warnings / 0 errors.
- Full Bluent.sln Release build: 0 warnings / 0 errors; full solution test suite: 1,096 passed, 0 failed, 0 skipped. The combined focused PropertyEditor, collection identity/command and Accordion render suites passed 51/51.
- Sass build completed successfully (only existing dependency deprecation notices).
- v3 docs contract: 0 findings; v3 Skill contract: pass; Markdown link validation: 672 files; git diff --check: pass.
- Real Chrome and Edge Debug WebAssembly demo browser probes on /components/property-editors: 25/25 assertions passed in each browser (2026-12-20). The additional checks prove zero nested editors/inputs under collapsed rows, creation on expand, subtree disposal on collapse, recreation on reopen, and repeated Space activation to collapse. Verified six initially collapsed rows with distinct aria-controls panel IDs; independent expansion; native Space activation; separate actions; Move Down on a collapsed item; expanded reference item retaining state after reorder; Delete on an initially collapsed item; unrelated expanded state remaining attached after Delete; current ARIA/panel links after mutation; RTL direction; 390px and 320px mobile page widths with no horizontal overflow; zero uncaught JS exceptions and HTTP failures.
- Runtime reports: browser/propertyeditor-collapsible-chrome.json and browser/propertyeditor-collapsible-edge.json.
- Screenshots: browser/propertyeditor-collapsible-initial.png, browser/propertyeditor-collapsible-mobile-390.png and browser/propertyeditor-collapsible-mobile-320.png.

These are renderer, build and Chromium runtime results. No published Production InteractiveServer run, native Windows Contrast Themes, or spoken screen-reader test is claimed.

## Residual limitations

- Design board status is DRAFT; it is not a human designer sign-off.
- Native Windows Contrast Themes and spoken screen-reader behavior must be recorded only if directly tested.
- Built-in collections remain eager and are not virtualized.