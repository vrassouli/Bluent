# Bluent v3 PropertyEditor — Collapsible Collection Items (#654)

> Unreleased, task-scoped handoff for Issue #654. Use only on `v3/issue-654-collapsible-collection-items`, targeting `bluent-v3`. This is not a released v2.x API change.

## Sources of truth

- Issue: https://github.com/vrassouli/Bluent/issues/654.
- Parent component/API baseline: Issue #483 and `docs/v3/components/property-editor.md`.
- Design/API contract: `docs/v3/design/PROPERTYEDITOR-DESIGN-AND-API-CONTRACT.md`.
- Owned Penpot: Bluent v3 Design System, Page 93 (`051a1ecc-751a-80d6-8009-1726412a584a`), supplemental board `#654 · Collapsible collection item disclosure & identity` (`7a328fe9-730b-808a-8009-203bb212bd6a`). This AI-authored engineering board remains DRAFT; it is not human designer approval or pixel-diff certification.
- Runtime source: `src/Bluent.UI/Components/PropertyEditorComponent/Internal/EnumerableEditor.razor(.cs)` and `CollectionItemIdentity.cs`.
- Styles: `src/Bluent.UI/Styles/Components/_property-editor.scss`.
- Demo: `/components/property-editors`, `src/Bluent.UI.Demo.Pages/Pages/Components/PropertyEditors.razor`.
- Tests: `CollectionItemIdentityReconcilerTests.cs`, `PropertyEditorRenderSemanticsTests.cs`, and existing `PropertyEditorCollectionCommandTests.cs` under `tests/RegexSampleGeneratorTest/`.

## Behavior and ownership

- Render every built-in item through existing `Accordion Multiple` / `AccordionPanel`, and set `HeaderAction="AccordionHeaderAction.Toggle"` so a second activation collapses an expanded row (the default Expand-only mode does not). Do not implement a second disclosure or keyboard model.
- AccordionPanel owns native heading/button semantics, `aria-expanded`, `aria-controls`, Enter/Space activation and collapse focus restoration.
- Keep Up, Down and Delete as sibling controls in `HeaderAction`; keep the existing nested `PropertyEditor` inside `ChildContent`.
- Preserve the six direct PropertyEditor parameters, `PropertyUpdated`, read-only/root cascades, existing add/remove/reorder commands and shared root-owned `CommandManager` history. No new public parameter/method, JS interop, global token, collection selection or virtualization contract.
- Summaries are display-only: prefer readable scalar `Name`, `Title`, `DisplayName` or `Text`; catch getter exceptions and fall back to type/index.
- `@key` must be per-row and reconciled. Preserve keys for unambiguous unique references across reorder/add/remove and unique scalar values where possible. If duplicates or nulls make a changed sequence ambiguous, generate fresh keys instead of carrying expanded state to a potentially different occurrence. Preserve occurrence keys for an unchanged sequence.
- Each built-in row sets `AccordionPanel.DeferredLoading=true`: the row header/actions remain present, but the nested PropertyEditor subtree is created only while expanded and disposed when collapsed. The model and shared root CommandManager remain owned by the outer editor; nested component-local transient state is recreated on reopen. This is not collection-row virtualization. The existing `Approvers` demo is intentionally intercepted by `IPropertyEditorProvider` and remains the independent virtualized custom-editor example.

## Validation

~~~powershell
dotnet test tests/RegexSampleGeneratorTest/RegexSampleGeneratorTest.csproj -c Release --no-restore --filter "FullyQualifiedName~CollectionItemIdentityReconcilerTests|FullyQualifiedName~PropertyEditorRenderSemanticsTests"
dotnet test tests/RegexSampleGeneratorTest/RegexSampleGeneratorTest.csproj -c Release --no-restore --filter FullyQualifiedName~PropertyEditorCollectionCommandTests
dotnet build src/Bluent.UI/Bluent.UI.csproj -c Release --no-restore -warnaserror
dotnet build src/Bluent.UI.Demo.Pages/Bluent.UI.Demo.Pages.csproj -c Release --no-restore -warnaserror
npm run build:scss --prefix src/Bluent.UI
python scripts/quality/check_v3_docs_contract.py
python scripts/quality/check_v3_skill_contract.py
python scripts/quality/check_markdown_links.py
dotnet build Bluent.sln -c Release --no-restore -warnaserror
dotnet test Bluent.sln -c Release --no-build
~~~

Renderer tests establish static semantics only. Run run_v3_propertyeditor_collapsible_browser.ps1 for the Chrome/Edge WebAssembly matrix; the retained probe covers pointer/keyboard disclosure, independent state, sibling actions, collection mutations/reorder, responsive width and RTL. Chrome and Edge each passed 20/20; published InteractiveServer remains untested. Browser forced-colors emulation is not native Windows Contrast Themes; AX-tree inspection is not spoken screen-reader acceptance. Record any unperformed native checks honestly.