# Issue #541 — AI-performed review record

## Review scope

- Existing public API and compatibility boundaries for `MdiTabToolbarItem`, `DocumentToolbarCommand` and `DocumentToolbarDivider`.
- Accessible naming in the primary icon-only ToolbarButton and its More-menu projection.
- Command order, divider projection, `CanExecute` disabled mapping and async command callback preservation.
- Ownership boundaries for Toolbar, ToolbarButton, ToolbarDivider, Overflow, Popover, MenuList and the MDI document lifecycle.
- Owned Penpot Page 102 and the three issue-specific design boards.

## Findings and remediation

| Severity | Finding | Resolution |
|---|---|---|
| Medium | Icon-only document commands did not pass a meaningful `MenuLabel`, so the shared ToolbarButton could not derive a primary `aria-label` or More-menu title from the command Tooltip. | Derive `MenuLabel` from non-whitespace Text, otherwise Tooltip; keep Tooltip passed separately. Add focused tests and icon-only MDI demo coverage. |
| Low | The existing MDI reference and inventory described the projection but did not independently document the accessible-name fallback. | Add the #541 component contract, API inventory, canonical MDI reference note, migration M110 and task Skill. |

## Tests performed

- `MdiTabToolbarItemRenderSemanticsTests` and `MdiTabRenderSemanticsTests`: 11/11 passed.
- Release build of `Bluent.UI.Utilities`, `Bluent.UI.Demo.Pages` and the full solution: 0 warnings / 0 errors.
- Full Release solution tests: 999/999 passed.
- Repository contracts: v3 docs contract 0 findings; Skill contract 0 errors; Markdown links checked in 621 files; public inventory 66/66; `git diff --check` passed.
- Production-published InteractiveServer Chrome/CDP runner (`runtime/chrome-production-interactive-server-report.json`): 16/16 passed, 0 failed. This includes the #541 icon-only “Increase Value” More-menu name assertion, opening/reopening documents without duplicates, manager replacement preserving document state, command activation after manager replacement, 320px tab overflow with no document horizontal scroll, More-tabs Escape dismissal/focus restoration, and zero uncaught JS/console/HTTP errors.

The issue-specific browser runner intentionally omits unrelated #492 close-focus and 30-cycle soak tests; those failed in the inherited broader MDI harness and are not claimed as #541 acceptance. The successful #541 runner preserves the shared tab-overflow/keyboard smoke checks but does not claim Edge, browser RTL, Light/Dark, native OS high contrast or spoken assistive-technology tests. Exact-head hosted CI remains pending after push.

## Design review

Penpot Page 102 was inspected through the connected Penpot plugin and its three editable board exports. The design establishes the component anatomy/API, command state matrix, shared theme/overflow behavior, accessible naming, RTL host direction and command-manager lifecycle. The review is AI-performed and does not claim a human design signature or pixel-diff certification.

## Exact commit

`aedeff75c14e0f9849a0cc28f68a90f4e0ca9911` — `fix(mdi): name icon-only document toolbar commands (#541)`. The production-published InteractiveServer browser acceptance report records this same source SHA and passed 16/16 assertions.
