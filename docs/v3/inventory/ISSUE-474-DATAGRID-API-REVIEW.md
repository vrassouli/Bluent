# DataGrid #474 - compiled CLR API review

**Decision:** accept this exact, additive CLR contract delta for the unreleased Bluent v3 DataGrid family.
**Issue / owner:** #474.
**Candidate basis:** Release assemblies built from the #474 task branch after rebasing onto the current bluent-v3 base on 2026-12-12.
**Canonical snapshot:** public-component-contracts.json.

## Candidate comparison

The candidate was generated at a temporary path with V3CompiledInventory --write-contracts --contracts-path and compared structurally with the current origin/bluent-v3 snapshot before adoption.

- The same **140** fully qualified exported CLR component types remain. No type was added or removed.
- Exactly **three** component entries changed: DataGrid<TItem>, DataGridCell<TItem> and DataGridRow<TItem>.
- The other **137** component entries are byte-for-structure equivalent after JSON parsing.
- All **8** shared Bluent-owned base contracts and their **23** properties are unchanged.
- The complete Scope map is unchanged.
- Aggregate declared component properties move from **827 to 838** (+11); component methods move from **201 to 202** (+1). Constructors remain 139 and CLR events remain 13.

## Reviewed additions

### DataGrid<TItem> - public candidate

Existing component parameters remain unchanged: Columns, ItemsProvider, and RowSize. Existing public lifecycle/presentation members remain unchanged. The only method delta is:

- HandleGridKeyDownAsync(string, bool, int, bool): Task

This is the [JSInvokable] callback target used by the grid's JavaScript keyboard handler. It must remain a public instance method for Blazor JS interop dispatch. It is an implementation callback, not a consumer-facing command; applications should use keyboard interaction and RefreshAsync, not call this method directly.

### DataGridCell<TItem> - existing internal-path-review export

The existing Column and Item properties remain unchanged. The component adds the following Blazor parameters for root-grid coordination and accurate cell semantics:

- ColumnIndex: int
- FrozenOffset: double
- GridId: string ([EditorRequired])
- IsActive: bool
- IsHeader: bool
- RowIndex: int

The type remains classified internal-path-review. This change preserves the existing exported CLR type rather than hiding or deleting it. These parameters are rendering-coordination inputs for the owning DataGrid family, not a separately promoted consumer component API.

### DataGridRow<TItem> - existing internal-path-review export

The existing Columns and Item properties remain unchanged. It adds these Blazor parameters:

- ActiveColumnIndex: int
- ActiveRowIndex: int
- GridId: string ([EditorRequired])
- IsHeader: bool
- RowIndex: int

The type remains classified internal-path-review for the same reason as DataGridCell<TItem>.

## Compatibility and ownership

No pre-existing property, method, event, constructor, base type, or signature was removed or changed in these three entries. The DataGridColumn component declaration and its public contract remain untouched; #508 remains the owner of DataGridColumn<TItem>.

The helper parameters are additive and required by the single-row-stream rendering/ARIA model. They do not add sorting, filtering, grouping, editing, row selection, or toolbar APIs. No stable 2.x source/package is changed, and this review does not authorize publishing.

## Regression controls

test_v3_compiled_contract.py pins the exact three component records, parameter signatures, helper classifications and aggregate totals. The canonical checker must pass against the Release assemblies; no broad snapshot regeneration or contract-guard bypass is accepted.