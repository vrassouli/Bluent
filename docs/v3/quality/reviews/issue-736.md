# Issue #736 — PropertyEditor Collapsible Complex Property Groups

## Review summary

The change keeps the enhancement inside the existing internal `ComplexTypeEditor` and uses the existing Accordion primitives. It adds no public PropertyEditor parameter, token, keyboard model, JS interop or command-history subsystem.

## Design review

- Penpot Page 93 board `7a328fe9-730b-808a-8009-20765951a976` covers null, collapsed, expanded and nested states.
- The property display name remains primary; runtime CLR type is secondary metadata.
- Clear is separate from the disclosure button and remains present while collapsed.
- Null values retain the established Create/status UI; creation opens immediately.
- Nested complex groups own independent disclosure state. Existing collections continue through the Collection behavior from #654.
- AI review only. The board is an engineering DRAFT, not human sign-off or pixel-diff approval.

## Code review

- `AccordionHeaderAction.Toggle` makes each group truly collapsible; the existing AccordionPanel owns keyboard, aria-expanded/aria-controls and focus behavior.
- `DeferredLoading=true` prevents construction of nested PropertyEditor component trees while closed, and disposes them on collapse.
- The root `CommandManager` is passed to the nested PropertyEditor. Create, Clear and ordinary nested property updates still use `Editor.SetPropertyValue` and the existing update callback.
- `PropertyEditorReadOnly` remains cascaded into the nested editor. Read-only disclosures are navigable, but Clear/Create are absent and child controls remain read-only.
- `ConstructionType` unwraps nullable types before constructor/default activation checks.
- The QA InteractiveServer page reuses the exact `PropertyEditors` showcase instead of introducing a separate rendering fixture.

## Build and regression tests

- Focused PropertyEditor/Accordion/collection identity/command suites: **46/46 passed**.
- Full `Bluent.sln` Release build with warnings as errors: **0 warnings / 0 errors**.
- Full Release suite: **1,097 passed, 0 failed, 0 skipped**.
- Sass build passed (existing Dart Sass deprecation notices only).
- v3 docs contract: 0 findings; Skill contract: 8 reviewed files, 0 errors; Markdown links: 676 files; `git diff --check`: passed.

## Browser evidence

All three report files show 24/24 checks passing:

- Chrome WebAssembly: `browser/chrome-webassembly-report.json`
- Edge WebAssembly: `browser/edge-webassembly-report.json`
- Chrome Production InteractiveServer: `browser/chrome-server-report.json`

The checks include collapsed-subtree omission, mount/dispose/remount, sibling action structure, independent nested groups, native keyboard activation, Create/Clear, root command helper, Undo/Redo, read-only, RTL, component-level 390px/320px layout, forced-colors boundary and no JavaScript/console/HTTP errors.

## Known limits

- WASM demo: document and component are both overflow-free at 390px and 320px.
- SSR test wrapper: other compatibility-layout content makes the whole document wider than the emulated 390px/320px viewport. The Complex Property component root and disclosure/action header themselves remain within their widths; these component-level assertions pass.
- Native Windows Contrast Themes, spoken screen-reader use, independent pixel-diff and human design sign-off are not claimed.
- Collapsing recreates transient state owned by nested editor components when reopened; object model and root command history survive. There is no virtualization of top-level reflected properties or collection rows.

## Verdict

Implementation and browser contract are ready for maintainer review. Keep PR target on `bluent-v3`; do not merge to `Dev`, `main` or stable 2.x.