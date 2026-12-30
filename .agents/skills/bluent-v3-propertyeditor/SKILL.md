# Bluent v3 PropertyEditor — task Skill (#483)

> Unreleased component handoff for `v3/issue-483-propertyeditor` only. Released 2.x consumers must use the existing PropertyEditor reference and installed package. Never merge this task into `Dev`, `main`, stable or a 2.x release.

## Sources of truth

- Issue: https://github.com/vrassouli/Bluent/issues/483
- Canonical v3 reference: `docs/v3/components/property-editor.md`
- Design/API contract: `docs/v3/design/PROPERTYEDITOR-DESIGN-AND-API-CONTRACT.md`
- API/asset inventory: `docs/v3/design/PROPERTYEDITOR-API-ASSET-INVENTORY.md`
- Migration: M70 in `docs/v3/design/MIGRATION-IMPACT-LEDGER.md`
- Evidence: `docs/v3/quality/evidence/issue-483/README.md`
- Penpot: Bluent v3 Design System, file `b64f6665-c9ab-80b5-8008-c4ac99d9d000`, page `051a1ecc-751a-80d6-8009-1726412a584a`, boards `051a1ecc-751a-80d6-8009-1726413f9dbb`, `051a1ecc-751a-80d6-8009-1726cb721c08`, `051a1ecc-751a-80d6-8009-1726cf62896d`.
- Source: `src/Bluent.UI/Components/PropertyEditorComponent/`; style: `src/Bluent.UI/Styles/Components/_property-editor.scss`.
- Showcase: `/components/property-editors`, `src/Bluent.UI.Demo.Pages/Pages/Components/PropertyEditors.razor`.
- Tests: `PropertyEditorRenderSemanticsTests.cs` and `PropertyEditorCollectionCommandTests.cs` in `tests/RegexSampleGeneratorTest/`.

## Public contract

- Preserve the six direct parameters `Object`, `EditorRootObject`, `Categorize`, `LabelWidth`, `PropertyUpdated` and `CommandManager`.
- Keep the existing SetPropertyValue / CreateSetPropertyValueCommand overloads, collection command helpers and `Do(ICommand)` methods. Keep command types in `Bluent.UI.Components.PropertyEditorComponent`.
- Inherited members are from `Bluent.Core.BluentComponentBase` (`Id`, `Class`, `Style`, `AdditionalAttributes`, `SetStateHasChanged`). No Tooltip parameters are inherited by PropertyEditor.
- `PropertyEditorContext` and `PropertyEditorCategory` are internal. Do not document them as public extensibility contracts.
- Keep `IPropertyEditorProvider` and `IPropertyEditorTypeRegistry` as the explicit public customization points.
- Do not add a direct Size/Density, Loading/Error, remote async data provider, Save/Submit, built-in collection virtualization or new keyboard model without a separately approved product decision. Custom application editors may implement these capabilities through the existing provider seam.

## Behavior contract

- Reflection includes public instance properties with public getters; ignores indexers and `[Browsable(false)]`; uses DisplayName/Category/Description metadata; General sorts first.
- Explicit `EditorRootObject` overrides the inherited root; otherwise nested/custom editors receive the root `Object`.
- Reuse existing Bluent TextField, NumericField, Checkbox and SelectField controls. Complex properties recurse; collection rows are nested editors.
- Only construct concrete value types or reference types with a public parameterless constructor when metadata/registry allows it. Keep registry allow-list ownership in the consuming app.
- Generic `ICollection<T>` / `IList<T>` and non-generic IList mutations must stay undoable; reorder only ordered mutable indexed collections. Preserve exact index and item identity for references; preserve null entries. Fail fast when external mutation invalidates a command rather than silently changing a different equal item.
- Root editor owns the CommandManager event subscription and removes it during DisposeAsync. Nested editors share history without subscribing independently.
- PropertyUpdated follows editor-originated UI mutations; Undo/Redo re-render from CommandManager events and do not synthesize PropertyUpdated. Text conversion and read-only IFormattable output follow CurrentCulture.
- Host owns data load/save, authorization, validation and remote error states. The built-in PropertyEditor collection renderer materializes every item and has no virtualization contract. For large/remote data, use `IPropertyEditorProvider` to supply an application-owned custom editor; the demo sample uses `Virtualize` summary rows with an independently editable selected-item detail.

## Render-mode risk notes

- Static SSR provides initial HTML only; interaction and callbacks require an interactive render mode.
- Interactive Server keeps the model/history in the circuit; authorization, reconnect, persistence and circuit teardown remain host-owned.
- WebAssembly keeps the model/history in the client; large/deep eager object graphs consume browser CPU/memory.
- Prerender/hydration may create separate component instances; the root subscription is tied to each interactive instance and disposed with it. No PropertyEditor-specific JS initialization is required.

## Verification

~~~powershell
dotnet test tests/RegexSampleGeneratorTest/RegexSampleGeneratorTest.csproj -c Release --no-restore --filter FullyQualifiedName~PropertyEditorCollectionCommandTests
dotnet test tests/RegexSampleGeneratorTest/RegexSampleGeneratorTest.csproj -c Release --no-restore --filter FullyQualifiedName~PropertyEditorRenderSemanticsTests
dotnet build src/Bluent.UI/Bluent.UI.csproj -c Release --no-restore -warnaserror
dotnet build src/Bluent.UI.Demo.Pages/Bluent.UI.Demo.Pages.csproj -c Release --no-restore -warnaserror
npm run build:scss --prefix src/Bluent.UI
python scripts/quality/check_v3_docs_contract.py
python scripts/quality/check_v3_skill_contract.py
python scripts/quality/check_markdown_links.py
dotnet build Bluent.sln -c Release --no-restore -warnaserror
dotnet test Bluent.sln -c Release --no-build
~~~

HTML renderer evidence does not prove browser geometry or keyboard interaction. Keep browser/renderer/native accessibility results separate and identify the exact tested head. Never describe browser forced-colors emulation as native Windows High Contrast or AX inspection as spoken screen-reader acceptance.

## Merge and migration reconciliation (2026-12-23)

PR #648 merged into `bluent-v3` on 2026-12-13 (merge commit `ea787390f185f4b63492eddc85a02c9735e92ef1`). Final PR head `bddfe1fb7ce4c0d134c4f27e1f046743e6cb22ee` passed 64 hosted checks with zero failures/pending and one unrelated DataPager skip. The task-branch wording above is a pre-merge checkpoint; this is integration to the unreleased v3 branch, not NuGet publication. The correct Migration Impact Ledger mapping is **M72**; the earlier `M70` reference in this Skill is stale (M70 is DockPanel).
