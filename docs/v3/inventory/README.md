# Bluent v3 public-component source census — #494

Status: preliminary source candidates, not a finalized public API or runtime inventory.

## Design provenance
Canonical owned Penpot file: Bluent v3 Design System (b64f6665-c9ab-80b5-8008-c4ac99d9d000).
Page 39 · Public component inventory · #494 (44b12572-0104-807e-8008-ca032a4746f0).
Editable pipeline board (44b12572-0104-807e-8008-ca035bbc8ca7): source discovery → internal/public classification → per-component issue routing → CI source gate.

## Deterministic discovery
Use:
- python scripts/quality/audit_v3_public_inventory.py --write (only for intentional snapshot changes)
- python scripts/quality/audit_v3_public_inventory.py --check (CI drift gate)
- python -m unittest discover -s scripts/quality -p test_v3_public_inventory.py -v

Source snapshot: public-component-sources.json. It scans .razor and concrete public C# component classes in Bluent.UI, Charts, Diagrams and Utilities. The current counts are 140 source candidates versus 66 retrieval families (58 main UI, 2 Charts, 2 Diagrams, 4 Utilities). The older summary 57+2+2+4=65 was inaccurate. Generic concrete C# components (for example Dataset<TKey,TValue>) are scanned separately from abstract base classes. Rows marked internal-path-review and infrastructure-review MUST be inspected; not all .razor or public C# classes are consumer markup.

Each item records package, source kind, provisional support classification, evidence and family ownership. The 140 candidates are now **106 concrete consumer/API candidates with exactly one unique issue route each**, and **34 review-classified** (13 infrastructure, 18 paths under Internal/Internals, 2 composite renderers, 1 abstract public base). Routes: 42 singleton-family primary, 22 composite-family primary and 42 independently issued children #507–#548.

Five previously omitted consumer-facing CLR components now have standalone issue routes: [Containers #544](https://github.com/vrassouli/Bluent/issues/544), [DockBar #545](https://github.com/vrassouli/Bluent/issues/545), [DockContainer #546](https://github.com/vrassouli/Bluent/issues/546), [DrawerContent #547](https://github.com/vrassouli/Bluent/issues/547), and [MasterContainer #548](https://github.com/vrassouli/Bluent/issues/548). The first four have direct markup in real repository demos; MasterContainer is strictly source-only and needs an API-use review. Among all 42 child issues, 40 have markup evidence, one HierarchyItemBrowser #539 has documented-type evidence and one MasterContainer #548 is source-only. ToolbarButtonItem #528 now has an independently discoverable v3 showcase and is routed as markup evidence.

**Compiled CLR finding:** real Release binaries and an independent PE metadata inspection proved **all 140 classes are exported as public types**, including the 34 review-classified exceptions. Thus Internal folder names and library-only usage do NOT mean the CLR API is private or safe to remove without migration approval. The new compiled job preserves exported type presence/visibility, but does NOT certify component semantics, parameter signatures or runtime/visual/AT quality.

The source gate checks that excluded candidates are not directly used in canonical demo/docs markup, while all public candidates have unique GitHub issue ownership, and dedicated issue evidence paths still resolve. ALL 34 review-classified exported CLR types now have an explicit exception rationale, a responsible family/architecture issue, and checked documentation/Skill-review paths. The reasons are classification hypotheses based on source paths and no direct canonical consumer markup, NOT permission to hide/delete the exported CLR APIs. Missing reason, owner or documentation fails CI.

Every one of 106 public-candidate rows also tracks source-documentation path and demo/Skill/design routes. Values pending-per-component-demo, pending-per-component-skill and penpot-component-design-pending mean FUTURE acceptance work under the corresponding component implementation issue, NOT completed evidence.

OWNERSHIP FIX: TooltipContainer and TooltipSurface are in Bluent.UI/Components/TooltipComponent and belong to the shared Tooltip family #456, NOT Charts #486. Distinct Bluent.UI.Charts.Components.Tooltip is still in Charts. BluentDynamicComponent, with no consumer markup example and public IComponent implementation, is assigned to architecture #420 for API/hosting compatibility review.
 Exceptions TabListTabItem (created by Tab) and HierarchyTreeItem (recursive browser renderer) remain public CLR types pending policy review. Tooltip family #456 remains an inherited cross-component service capability rather than invented standalone wrapper.


## Compiled component API contract snapshot

The independent .NET 10 metadata tool at scripts/quality/v3_compiled_inventory reads the Release binaries for all four component NuGet libraries **and Bluent.Core**. The canonical [public-component-contracts.json](public-component-contracts.json) snapshots **140 fully qualified public CLR types**, namespaces, base types, abstract flags, **873 declared public properties** (type, getter/setter, Blazor Parameter/CascadingParameter/EditorRequired/SupplyParameterFromQuery attributes), **204 declared public methods** (generic arity, parameter and return types), **139 declared public constructors**, **13 declared CLR events** (including DrawingCanvas pointer/keyboard and DiagramElement events) and currently no declared public fields. EventCallback-typed parameters are covered as ordinary properties. The current cumulative snapshot includes the ten additive localized `HierarchyItemBrowser` parameters from #539.

**Inherited Bluent-owned API is now guarded too:** the analyzer traverses component ancestry and records the actual declarations for **8 public shared component base classes**, including Bluent.Core.BluentComponentBase (public Class/Id/Style/AdditionalAttributes), BluentUiComponentBase (Tooltip and tooltip appearance/placement), generic BluentInputComponentBase and BluentFieldComponentBase, OverflowItemComponentBase and Chart.js bases. These declare **23 public properties** in the snapshot. A change to the shared Tooltip parameter or inherited Core Class parameter therefore fails the CI contract even when the concrete Button or Field source remains untouched. The snapshot stores *declarations and ancestor links*; it does not flatten inherited parameters into each of the 140 components, nor substitute generic type parameters. Framework/external base class changes are outside its scope.

After building the four Bluent component libraries, run:

    dotnet run --project scripts/quality/v3_compiled_inventory/V3CompiledInventory.csproj -c Release -- . --check-contracts
    python scripts/quality/test_v3_compiled_contract.py -v

ONLY when an intentional API/migration change is approved:

    dotnet run --project scripts/quality/v3_compiled_inventory/V3CompiledInventory.csproj -c Release -- . --write-contracts

The comparison is structural: JSON formatting and key order do not create false regressions. Eleven tests prove that temporary changes to Button.Appearance, inherited BluentUiComponentBase.Tooltip and Bluent.Core.BluentComponentBase.Class, removal of a Chart constructor, mutation of DrawingCanvas.KeyDown CLR event, and omission of Button **all fail**, while identical/reordered contracts pass. This is a **Bluent-owned declared-member + shared-base declaration** gate, not a complete ABI check: unresolved framework-inherited members, generic substitution, attribute arguments/default values, runtime behavior, visual and assistive-technology acceptance remain separate gates.

Abstract exception: source and compiled metadata show Overflow is a public abstract Razor component base. Its [documentation](../../components/overflow.md) forbids standalone direct consumer markup. Its CLR base must remain compatible, but the class belongs among the 34 review-classified public CLR types, not the 106 constructible consumer candidates. Family #472 still owns derived Overflow behavior. Tooltip family #456 remains service-based rather than an independently instantiable component. The full 66-family ledger is unchanged.

### Reviewed #435 Switch API migration — 2026-11-18

The compiled contract snapshot was intentionally updated in PR #565 after a source/metadata comparison of the candidate JSON against the previous canonical snapshot. The delta is restricted to exactly one key: `Bluent.UI::Bluent.UI.Components.Switch`. Its declared base changes from `Checkbox<bool>` to `BluentInputComponentBase<bool>` and it declares the three Switch-owned Blazor parameters `Label`, `LabelPosition` (`SwitchLabelPosition`) and decorative `Required`. No other component entry, exported CLR type count, shared owned base declaration, Scope field, constructor, method or event changed. Declared component properties move from **779 to 783**.

This is a deliberate v3-only API migration for Issue #435: the v3 branch is not released, and the 2.x Switch remains unchanged. The migration and consumer changes are tracked in [M23](../design/MIGRATION-IMPACT-LEDGER.md) and [the Switch v3 record](../components/switch.md). The snapshot was not regenerated as a blanket repair: a temporary candidate was generated first, JSON-compared, and rejected unless the sole differing type and exact property/base signature matched the reviewed #435 contract. Regression tests now pin that signature and reject reverting to Checkbox inheritance.

## Remaining gates for #494
- CLR exports, public property/method signatures, 8 shared Bluent-owned base declarations, constructors and CLR events have a deterministic signature snapshot. Still audit framework inheritance, generic type substitution, attribute arguments/defaults, all 34 review candidates, and behavioral/runtime migration before acceptance.
- Create one independently traceable implementation issue per confirmed public component, or a justified explicit exception. Capture source path, Fluent/extension status, dependency, existing defects, Penpot reference, docs/demo/Skill/migration and DoD.
- Upgrade this snapshot gate to strict issue/doc/demo/Skill ownership checks after the route audit, and validate native runtime separately.
- Keep PR on a task branch targeting bluent-v3. Never merge into stable Dev / 2.x or publish NuGet.

## #418 additive API overlay (isolated task branch)

After #494 merged into bluent-v3, #418's opt-in Dialog/Popover accessibility/theme work added **12 public properties and 2 Dialog component methods**, plus one `DialogConfigurator` builder overload tracked in the dedicated #418 API ledger. New CLR gate detected the delta and required review BEFORE snapshot acceptance; zero preexisting API members or shared bases changed. Current cumulative #418 + #435 snapshot: 140 component-family types, 8 shared bases, 795 declared component properties, 23 shared-base properties, 196 declared component methods, 139 constructors and 13 events. This combines the isolated #435 Switch delta (779 → 783 properties) with the #418 Dialog/Popover overlay (+12 component properties / +2 Dialog component methods); the additional `DialogConfigurator.SetAccessibleDialog(string)` overload is tracked in the separate additive builder API ledger. Original #494 baseline had 779 component properties and 194 methods. See [explicit reviewed #418 additions](../tokens/ISSUE418-ADDITIVE-API-CONTRACT-REVIEW.md). These new declarations remain v3 branch experiments, not approved public shipping API.


### Reviewed #442 Slider API migration — 2026-11-30

A temporary Release metadata candidate was generated to a separate path and structurally compared to the previous canonical contract before adoption. Exactly one component entry changed: `Bluent.UI::Bluent.UI.Components.Slider`1`. The reviewed delta is **+7 declared component properties** (`Step`, `Disabled`, `Label`, `ValueText`, `ShowValue`, `Orientation`, `Size`) and one new declared `DisposeAsync(): ValueTask` override of the already inherited public `BluentUiComponentBase.DisposeAsync` lifecycle member. No existing property changed or disappeared; the component base, fields, constructors, events, all other component entries, all 8 shared-base declarations and `Scope` are unchanged. The override disposes Slider-owned pointer registrations and JS references; it does not create a new consumer invocation requirement. The new public enum `Bluent.UI.Components.SliderSize` exposes `Medium` and `Small`; `Orientation` reuses the existing shared enum. The reviewed current snapshot now contains **802 declared component properties** and **197 declared component methods** (140 component types, 8 shared bases, 23 shared-base properties, 139 constructors and 13 events). Regression coverage pins the exact Slider API shape, and the compiled CI checker rejects any unreviewed drift. The additive API is v3-only and unreleased; no stable 2.x API/assets changed. See [Slider API decision](../design/SLIDER-DESIGN-AND-API-CONTRACT.md), [M29 migration](../design/MIGRATION-IMPACT-LEDGER.md) and [the Slider component record](../components/slider.md).


### Reviewed #447 Tag additive API parameter — 2026-12-01

A temporary Release metadata candidate was generated to a separate file and structurally compared with the prior canonical snapshot before adoption. The exact delta is restricted to one component: Bluent.UI::Bluent.UI.Components.Tag. It adds only DismissButtonAriaLabel with CLR signature String | get=True set=True | ParameterAttribute (a Blazor Parameter). All five pre-existing Tag parameters, the base type, Tag methods, fields, constructor and events remain unchanged; all other 139 component contracts and all eight shared Bluent-owned base contracts are identical. The total declared component-property count moves from 813 to 814; declared methods remain 198.

This additive v3-only parameter improves contextual naming of the dismiss action. The component API and consumer examples are recorded in the Tag v3 reference, its design/API contract, and migration ledger M34. Regression test test_tag_447_additive_dismiss_accessible_name_parameter_is_recorded pins the exact signature and complete Tag property inventory. The reviewed snapshot is not a blanket regeneration and does not change released 2.x packages. Draft PR #584 targets bluent-v3.

2026-12-03 #450 reviewed Skeleton additive API migration: a Release metadata candidate was generated to a temporary path and structurally compared before updating the canonical CLR contract. Exactly one component entry changed, Bluent.UI::Bluent.UI.Components.Skeleton: it adds Animation with signature Bluent.UI.Components.SkeletonAnimation | get=True set=True | ParameterAttribute. Existing Shape, the base type, methods, fields, constructor and events are unchanged. The other 139 component entries, all eight shared-base contracts and the Scope map match exactly. The cumulative snapshot now records 815 declared component properties (140 component types, 8 shared bases / 23 base properties, 198 component methods, 139 constructors and 13 events). test_v3_compiled_contract.py pins the exact Skeleton property set and these cumulative totals; the companion Issue #418 additive-ledger regression is also updated and passes 8/8. This is the maintainer-approved v3-only addition for Issue #450; it does not authorize v2.x/stable changes or publication.
### Reviewed #460 additive Drawer API extension — 2026-12-07

A temporary Release metadata candidate was generated to a separate path and structurally compared with the previous canonical contract before updating the snapshot. Exactly two component entries changed:

- Bluent.UI::Bluent.UI.Components.Drawer: **+6 declared [Parameter] properties** — AccessibleDescription, AccessibleName, CloseButtonLabel, EnableModalKeyboard, InitialFocusTargetId, and IsModal; plus DismissOnEscape():Void and an explicit DisposeAsync():ValueTask lifecycle override.
- Bluent.UI::Bluent.UI.Components.DrawerContent: **+2 declared [Parameter] properties** — DismissButtonLabel and FooterContent.

There are no removed component types/properties/methods, no changed existing signatures or base types, and no constructor/event changes. DrawerConfiguration retains its existing Position, Size, and Modal contract; the service overloads and all eight shared Bluent-owned base contracts remain unchanged. Scope is unchanged.

The compiled snapshot now records **825 declared component properties** and **200 declared component methods** across 140 component types, with 8 shared bases / 23 shared-base properties, 139 constructors and 13 CLR events. test_v3_compiled_contract.py pins the exact Drawer and DrawerContent property/method/constructor/event shapes and cumulative totals. The candidate was compared before adoption; the canonical snapshot was updated only for the two reviewed component entries, not regenerated as a blanket repair. The canonical compiled-contract checker passes against the Release assemblies, and the compiled CLR regression suite passes 18/18.

This is a scoped, additive, v3-only implementation decision under Issue #460. It does not change stable 2.x API/assets, authorize publication, or resume unrelated component-family work. See the Drawer design/API contract, M48 migration, and Drawer component record.

### Reviewed #463 DropdownList lifecycle cleanup override — 2026-12-07

A temporary Release metadata candidate was generated separately and structurally compared before adoption. Exactly one component entry changed: `Bluent.UI::Bluent.UI.Components.DropdownList`2`, which now declares `DisposeAsync(): ValueTask` as an explicit override. No properties/parameters, fields, constructor, events, base type, or other component entries changed; all eight shared Bluent-owned base contracts and the `Scope` map are identical. The method was already publicly inherited from `BluentUiComponentBase`; this override does **not** add a new consumer-callable API or migration requirement. It detaches the wrapper-owned list/trigger keyboard listeners, releases the JS module, and calls the inherited base disposal method. The canonical snapshot now records **825 declared component properties** and **201 declared component methods** across 140 component types, with 8 shared bases / 23 shared-base properties, 139 constructors and 13 CLR events. `test_v3_compiled_contract.py` pins the exact DropdownList property set and lifecycle override; the candidate was reviewed before the one-entry snapshot update, not regenerated as a blanket repair. This is a v3-only implementation lifecycle change; it does not change stable 2.x API/assets or authorize release/publication.


### Reviewed #471 MessageBar localized dismiss-name parameter — 2026-12-11

A Release metadata candidate was generated separately and structurally compared with the canonical CLR contract before adoption. Exactly one component entry changed: Bluent.UI::Bluent.UI.Components.MessageBar. It adds one additive Blazor [Parameter], DismissButtonLabel, with signature String | get=True set=True | ParameterAttribute. No existing MessageBar property, method, field, constructor, event or base type changed. The other 139 component entries, all eight shared Bluent-owned base contracts and the Scope map are unchanged; no component type was added or removed. Declared component properties move from **826 to 827**; component methods remain **201**.

The optional value overrides the built-in localized dismiss accessible name. English (Dismiss message) and Persian (بستن پیام) resources are supplied by Bluent; consumers may provide their own localized label when needed. test_messagebar_471_additive_dismiss_accessible_name_parameter_is_recorded pins the exact CLR signature and cumulative snapshot count. This is a reviewed v3-only additive API delta for Issue #471; stable 2.x sources and packages are unchanged.

### Reviewed #469 Accordion heading-level API addition — 2026-12-11

A separate Release metadata candidate was generated at a temporary path and structurally compared with the pre-#469 canonical contract before adoption. Exactly one component entry changed: `Bluent.UI::Bluent.UI.Components.AccordionPanel`. It adds the single Blazor parameter `HeadingLevel` with compiled signature `Int32 | get=True set=True | ParameterAttribute`. The rationale is semantic heading ownership: the correct ARIA heading level is determined by the consumer's page outline and cannot be inferred from the component's visual nesting. The parameter defaults to level 3 and is clamped to 1–6.

The candidate comparison proved:
- 140 exported component CLR types remain; no type was added or removed.
- Declared component properties move from **826 to 827**; the only addition is AccordionPanel.HeadingLevel.
- Declared component methods remain **201**.
- All existing AccordionPanel property signatures, its base type, methods, fields, constructor and events remain unchanged.
- The other 139 component entries are identical.
- All eight Bluent-owned shared-base contracts, their 23 declared properties, and the complete Scope map are structurally identical.

The canonical snapshot was updated only after this comparison. Regression test `test_accordion_469_additive_heading_level_parameter_is_recorded` pins the exact AccordionPanel property set, compiled signature, base type, six methods and cumulative totals. The compiled-contract suite now passes **20/20**. This is a task-scoped, additive, unreleased v3 API decision under #469; it does not grant blanket permission for new parameters in other component families, resume the wider Component Lab queue or authorize #507.

Review: [Accordion #469 API migration review](../design/ACCORDION-API-MIGRATION-REVIEW.md).
### Reviewed #474 DataGrid grid and helper contract - 2026-12-12

A Release metadata candidate was generated at a temporary path and compared with the current bluent-v3 canonical snapshot before adoption. Exactly three existing component entries changed: DataGrid<TItem>, DataGridCell<TItem> and DataGridRow<TItem>. No CLR type was added or removed; the other 137 component entries, all eight shared Bluent-owned base contracts / 23 properties, and the complete Scope map are unchanged.

- DataGrid<TItem> retains its existing Columns, ItemsProvider, and RowSize parameters and gains the JS interop callback HandleGridKeyDownAsync(string, bool, int, bool): Task. This method remains public for [JSInvokable] dispatch, but is not intended as a consumer-callable command.
- Existing DataGridCell<TItem> parameters Column and Item are unchanged. Six additive parameters provide ColumnIndex, FrozenOffset, GridId (required), IsActive, IsHeader, and RowIndex.
- Existing DataGridRow<TItem> parameters Columns and Item are unchanged. Five additive parameters provide ActiveColumnIndex, ActiveRowIndex, GridId (required), IsHeader, and RowIndex.
- The two helper types remain internal-path-review exports. They are preserved CLR/Razor implementation types; the new parameters coordinate the owning DataGrid's row/cell rendering and do not promote them to independently supported consumer components.
- Aggregate declared component properties move from **827 to 838** (+11); component methods move from **201 to 202** (+1). Constructors remain 139 and events remain 13. DataGridColumn<TItem> is unchanged and remains owned by #508.

The canonical snapshot now records **838 declared component properties** and **202 declared component methods** across 140 component types, with 8 shared bases / 23 shared-base properties, 139 constructors and 13 CLR events. test_v3_compiled_contract.py pins the exact DataGrid, DataGridCell and DataGridRow entries, classifications, signatures and totals. The candidate comparison was reviewed before the scoped snapshot update; no inventory guard was disabled or bypassed.

Review: ISSUE-474-DATAGRID-API-REVIEW.md. This is an additive, unreleased v3-only migration decision. It does not change stable 2.x source/assets or authorize release/publication.


### Reviewed #482 DockContainer additive mode-binding parameter — 2026-12-13

A Release metadata candidate was generated to a separate temporary path and structurally compared with the previous canonical snapshot before adoption. Exactly one component entry changed: `Bluent.UI::Bluent.UI.Components.DockContainer`. It adds only the optional Blazor parameter `DockModeChanged` with CLR signature `EventCallback<DockMode>` (`ParameterAttribute`), enabling the documented `@bind-DockMode` pattern. All four prior DockContainer properties, base type, methods, fields, constructor and events are unchanged. The other 139 component entries, all eight shared Bluent-owned base contracts, and the complete `Scope` map are identical. Declared component properties move from **846 to 847**; component methods remain **202**; constructors remain **139** and CLR events remain **13**.

The canonical snapshot was updated from the reviewed temporary candidate, not blindly regenerated. `test_dockpanel_482_additive_mode_binding_parameter_is_recorded` pins the exact DockContainer property and method inventory plus aggregate totals. This is a task-scoped additive API decision documented in M70 and the DockPanel API inventory; it does not alter stable 2.x sources/packages or authorize release/publication.

### Reviewed #483 PropertyEditor lifecycle and renderer additions - 2026-12-13

A Release metadata candidate was generated to a temporary path and structurally compared with the prior canonical CLR snapshot before adoption. Exactly six existing component entries changed: `PropertyEditor` adds its declared `DisposeAsync(): ValueTask` lifecycle method; `ComplexTypeEditor.IsReadOnly`, `EnumerableEditor.IsReadOnly`, `PropertyEditorItem.Editor` / `ParentReadOnly`, `RegisteredPropertyTypeEditor.InputId` / `IsReadOnly`, and `TextPropertyEditor.InputId` are additive properties on existing CLR-public `internal-path-review` renderer types. The six direct `PropertyEditor` parameters remain byte-for-byte unchanged. The previously public instance method `PropertyEditorItem.IsSimpleType(Type)` was preserved with the exact signature and remains covered by a regression test; no existing CLR type, property, method, base type, constructor or event is removed or changed. The eight shared bases / 23 properties and `Scope` map are identical. PropertyEditor contributes seven declared properties and one lifecycle method. Combined with the DockContainer parameter from #482, the canonical aggregate now records **854 declared component properties** and **203 declared methods**; 140 component types, 139 constructors and 13 events remain unchanged.

These helper types were already exported publicly by the CLR metadata, despite their `.Internal` namespace, so their added renderer parameters are recorded in the compiled contract rather than hidden or removed as a breaking change. They remain `internal-path-review` and do not become supported standalone consumer components or add root PropertyEditor configuration parameters. The candidate was reviewed before the single-family snapshot update; `test_v3_compiled_contract.py` pins the exact helper/root delta and cumulative counts. This is an additive, unreleased v3-only lifecycle/renderer migration for #483; no stable 2.x source/assets/package changes are included. See the [PropertyEditor API inventory](../design/PROPERTYEDITOR-API-ASSET-INVENTORY.md), [M72](../design/MIGRATION-IMPACT-LEDGER.md) and [component record](../components/property-editor.md).


### Reviewed #490 AppBusyIndicator accessible-name parameter — 2026-12-14

A Release metadata candidate was generated separately and structurally compared with the prior canonical snapshot before adoption. Exactly one component entry changed: `Bluent.UI.Utilities::Bluent.UI.Utilities.AppBusyIndicator`. It adds the optional Blazor parameter `AriaLabel` with compiled signature `String | get=True set=True | ParameterAttribute`; the existing `Style` property, `Dispose()` method, base type, fields, constructor and events are unchanged. The other 139 component entries, all eight shared Bluent-owned base contracts / 23 properties and the complete Scope map are unchanged. No type was added or removed. Aggregate declared component properties move from **854 to 855**; methods remain **203**; constructors remain **139** and CLR events remain **13**.

`test_app_busy_indicator_490_additive_accessible_name_parameter_is_recorded` pins the exact component parameter set; the cumulative aggregate at that historical #490 snapshot was 855. On 2026-12-15, #507 added the separate optional `AccordionPanel.Disabled` parameter, taking the current canonical aggregate to 856. The #490 and #418 component-specific additions remain unchanged; all migrations are unreleased v3-only and stable 2.x sources/packages are unchanged.

### Reviewed #508 DataGridColumn additive API migration — 2026-12-15

A Release metadata candidate was generated to a temporary path and structurally compared with the previous canonical contract before adoption. Exactly one component entry changed: Bluent.UI::Bluent.UI.Components.DataGridColumn<TItem>. It adds four Blazor parameters: Frozen (Boolean), Sortable (Boolean), SortDirection (DataGridSortDirection) and OnSort (EventCallback<DataGridSortDirection>). Existing Freezed remains a public parameter with its previous type and ParameterAttribute signature. The base type, all other column parameters, Dispose method, fields, constructor and events are unchanged. All other 139 component records, all eight shared Bluent-owned base contracts and the Scope map are identical.

The cumulative compiled contract now records 860 declared component properties and 203 methods across 140 exported component types, 8 shared bases, 139 constructors and 13 CLR events. The new regression test test_datagridcolumn_508_additive_frozen_and_controlled_sort_api_is_recorded pins the exact 14-property column shape and cumulative totals; the compiled checker still rejects unreviewed drift. The candidate was compared before adoption and only the DataGridColumn record was copied into the canonical snapshot. This is an additive, unreleased v3 API change; stable 2.x binaries and docs remain unchanged.

### Reviewed #522 ToolbarButton additive Size parameter — 2026-12-16

A Release-metadata candidate was generated to a separate file with the repository-owned `V3CompiledInventory --write-contracts --contracts-path` command and structurally compared with the canonical snapshot before adoption. Exactly one existing component entry changed: `Bluent.UI::Bluent.UI.Components.ToolbarButton`. The only delta is one additive Blazor parameter:

| Component | Property | Compiled signature |
|---|---|---|
| `ToolbarButton` | `Size` | `Bluent.UI.Components.ButtonSize | get=True set=True | ParameterAttribute` |

The comparison found no added/removed component type and no other component entry, property, method, field, constructor, event, base type, abstract flag, shared-base declaration or Scope change. The exact ToolbarButton direct-property set remains the 12 prior parameters plus `Size`; the dedicated regression test pins all 13 names, the exact CLR type/ParameterAttribute signature, the existing base, constructor and empty method/field/event inventories. The separate renderer/API tests pin the default runtime value `ButtonSize.Medium` and Small/Medium/Large rendering.

| Metric | Previous canonical | Reviewed candidate | Delta |
|---|---:|---:|---:|
| Exported component CLR types | 140 | 140 | 0 |
| Declared public component properties | 860 | 861 | +1 |
| Declared public component methods | 204 | 204 | 0 |
| Shared Bluent-owned public bases | 8 | 8 | 0 |
| Shared-base declared properties | 23 | 23 | 0 |
| Public constructors | 139 | 139 | 0 |
| CLR events | 13 | 13 | 0 |

The new parameter is intentional and additive in unreleased v3. Its default remains `Medium`, so callers omitting it preserve the existing rendering. No existing member is removed or retyped, and no Toolbar-root parameter, enum, event, method or constructor changes. The design/API decision and compatibility boundary are recorded in [ToolbarButton #522 design/API contract](../design/TOOLBAR-BUTTON-DESIGN-AND-API-CONTRACT.md) and [migration M92](../design/MIGRATION-IMPACT-LEDGER.md). The canonical snapshot was updated only after the exact candidate diff was reviewed; no unrelated drift was accepted. Regression coverage is in `scripts/quality/test_v3_compiled_contract.py` and `scripts/quality/test_v3_issue418_additive_api_ledger.py`.

This is an AI-performed metadata/compatibility review for Issue #522, not a human API council approval. It applies only to the unreleased `bluent-v3` line and does not change stable 2.x binaries or packages.

### Issue #524 - ListItem additive presentation API

The reviewed CLR snapshot adds exactly two declared public component properties to `Bluent.UI::Bluent.UI.Components.ListItem`: `Appearance` (`ListItemAppearance`) and `Size` (`ListItemSize`). The existing component type, base type, shared-base declarations, methods, constructors and events are unchanged. Aggregate totals are 140 component types, 863 declared component properties, 204 declared methods, 8 shared owned bases, 23 shared-base properties, 139 constructors and 13 CLR events. The dedicated regression test pins both signatures and rejects a typed `Disabled` parameter.
