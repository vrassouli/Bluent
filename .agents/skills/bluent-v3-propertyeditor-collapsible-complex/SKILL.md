---
name: bluent-v3-propertyeditor-collapsible-complex
version: 1.0.0
purpose: Maintain and verify the Bluent v3 PropertyEditor collapsible Complex Property implementation.
---

# PropertyEditor collapsible Complex Property Skill

## Scope and authoritative references

- Issue: https://github.com/vrassouli/Bluent/issues/736
- Design/API contract: `docs/v3/design/PROPERTYEDITOR-COLLAPSIBLE-COMPLEX-PROPERTIES-DESIGN-AND-API-CONTRACT.md`
- Editable design: Bluent v3 Design System → Page 93 → board `7a328fe9-730b-808a-8009-20765951a976`.
- Component source: `src/Bluent.UI/Components/PropertyEditorComponent/Internal/ComplexTypeEditor.razor(.cs)`.
- Canonical component reference: `docs/v3/components/property-editor.md`.

## Invariants

1. Do not change the public `PropertyEditor` parameter surface or its command-helper API.
2. A null complex value stays in the existing label/Create/empty-status path. There is no disclosure or nested editor for a null value.
3. A non-null complex value starts collapsed. Use the existing `Accordion` + `AccordionPanel` with `HeaderAction="AccordionHeaderAction.Toggle"` and `DeferredLoading="true"`.
4. Keep each complex property's disclosure independent, including properties nested in another complex object. Do not share an expanded-state collection across object instances.
5. Keep the property display name as header text. Optional runtime type metadata must be secondary and may not replace the label.
6. Clear and Create are sibling header/row actions, never descendants of the disclosure button. They remain available while a group is collapsed.
7. On Create, use `Editor.SetPropertyValue`, invoke the current `ValueUpdated`, and expand the new object. On Clear, use the same command path, invoke `ValueUpdated`, and reset the disclosure state.
8. Nested `PropertyEditor` keeps `Categorize=false`, `PropertyUpdated=ValueUpdated`, `CommandManager=Editor.CommandManager`, and named `PropertyEditorReadOnly` cascade.
9. ReadOnly prevents Create/Clear and remains cascaded into the nested editor; it does not disable the disclosure itself.
10. AccordionPanel owns native keyboard, ARIA and focus restoration behavior. Do not add JS or duplicate handlers.
11. `DeferredLoading` removes the nested editor component subtree on collapse. The object model and root command history survive; nested component-local transient state is recreated when reopened.
12. CSS uses existing theme roles and logical properties, and works in RTL, narrow widths and forced-colors.

## Verification

- Run focused `PropertyEditorRenderSemanticsTests` plus relevant Accordion and collection regression suites.
- Assert null/create and read-only action rules, independently collapsed disclosures, sibling header action structure, and zero nested editor/inputs under collapsed values.
- Use a real browser probe on `/components/property-editors` to expand/collapse, inspect actual subtree mount/dispose/remount, create/clear, nested edit, Undo/Redo, keyboard, ARIA, focus, RTL and 390px/320px behavior.
- Run full `Bluent.sln` Release build with warnings as errors, full Release tests, Sass, `check_v3_docs_contract.py`, `check_v3_skill_contract.py`, `check_markdown_links.py` and `git diff --check`.
- Preserve evidence and limitations in `docs/v3/quality/evidence/issue-736/README.md` and `docs/v3/quality/reviews/issue-736.md`.
- PR base is `bluent-v3` only. Never merge v3 work into `Dev`, `main` or stable 2.x branches.


## Final browser evidence (2026-12-20)

- Chrome WebAssembly: 24/24; Edge WebAssembly: 24/24; Chrome Production InteractiveServer: 24/24. Reports and screenshots live in `docs/v3/quality/evidence/issue-736/browser/`.
- Focused regression suites: 46/46; full Release suite: 1,097 passed, 0 failed, 0 skipped; solution build with warnings as errors: 0 warnings / 0 errors.
- The probe covers root-owned nested SetPropertyValue + Undo/Redo, Create/Clear, independent nested expansion, read-only, keyboard/focus, RTL, forced-colors and responsive component widths.
- On the Server wrapper, the entire compatibility page has unrelated global horizontal overflow at narrow widths; assert the PropertyEditor root and its disclosure/action row dimensions instead. Native Windows Contrast Themes and spoken screen-reader checks remain unverified.
