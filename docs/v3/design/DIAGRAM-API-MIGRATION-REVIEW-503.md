# Diagram #503 — compiled CLR API migration review

> **AI-performed metadata and compatibility review · 2026-12-16 · unreleased v3 · PR #677.** The compiled inventory guard initially failed because DrawingCanvas has one deliberate additive public method. The baseline was compared with a temporary candidate generated from Release assemblies before changing the canonical snapshot.

## Baseline and candidate

- Baseline source: docs/v3/inventory/public-component-contracts.json from the task branch bluent-v3 parent.
- Candidate: generated from the task branch Release DLLs with V3CompiledInventory --write-contracts --contracts-path to a temporary file; the canonical snapshot was not modified during comparison.
- The source-candidate audit resolved 140 candidates: 106 public-candidate exports and 34 review-classified exports; zero missing, ambiguous or hidden symbols.
- The generated candidate differs from the baseline in exactly one component entry and one method signature. No type key was added or removed.

| Metric | Baseline | Candidate | Difference |
|---|---:|---:|---:|
| Tracked component types | 140 | 140 | 0 |
| Declared public component properties | 856 | 856 | 0 |
| Declared public methods | 203 | 204 | +1 |
| Public constructors | 139 | 139 | 0 |
| CLR events | 13 | 13 | 0 |
| Shared Bluent-owned public bases | 8 | 8 | 0 |
| Shared-base properties | 23 | 23 | 0 |

## Exact API delta

Only this compiled component key changed:

Bluent.UI.Diagrams::Bluent.UI.Diagrams.Components.DrawingCanvas

The only method addition is:

FitToViewportAsync(System.Double): System.Threading.Tasks.Task<System.Boolean>

No prior method, property, constructor, event, component type, base type, abstract flag or shared-base contract was removed or changed. Existing DrawingCanvas parameters and pointer-coordinate methods are unchanged.

## Additional lifecycle interface decision

DrawingCanvas also now implements IAsyncDisposable in addition to its pre-existing explicit IDisposable implementation. This is deliberate and required to release the SVG ResizeObserver, JS module and .NET callback reference safely during Blazor component teardown, including an InteractiveServer circuit-disconnect race.

The current compiled inventory JSON schema records declared public properties, methods, fields, constructors, events and the base type; it does not serialize implemented-interface lists. Therefore the IAsyncDisposable interface addition is not represented by the one-method JSON diff above. It is separately pinned by DrawingCanvasFitToViewportTests.FitToViewportApiIsPublicAndDoesNotChangeTheComponentParameterContract, reflected through IAsyncDisposable.IsAssignableFrom(typeof(DrawingCanvas)), and documented in the FitToViewport design/API contract and migration ledger. This limitation is explicit, not an omitted or inferred CI assertion.

## Compatibility decision

- **Accepted additive v3 API:** consumers may opt in to FitToViewportAsync; existing methods and parameters retain their signatures and behavior.
- **Optional padding:** CLR signature has one double argument; reflection tests pin its default value to 32d. Invalid negative/non-finite values throw ArgumentOutOfRangeException.
- **Lifecycle:** IAsyncDisposable is added so component-owned interop resources can be deterministically released. Existing IDisposable teardown remains and shares the same idempotent core cleanup.
- No framework/package dependency, component parameter, Runner-specific rendering API or 2.x API is introduced.
- The API is unreleased v3 work and remains isolated to bluent-v3.

## Snapshot update and verification

Following the exact comparison above, the canonical snapshot was regenerated using the repository-owned Release metadata generator, not edited manually:

    dotnet run --project scripts/quality/v3_compiled_inventory/V3CompiledInventory.csproj -c Release -- . --write-contracts

The canonical snapshot diff contains exactly one added FitToViewportAsync method entry under DrawingCanvas. Fifteen existing aggregate method-count assertions were updated from 203 to 204, and a dedicated test now pins the exact new signature. The --check-contracts guard and the complete compiled-contract regression suite are rerun after regeneration.

This is an AI-performed compatibility decision for issue #503; it is not a human API council approval, binary package-publishing test or independent human review.


## Post-rebase confirmation against the current v3 base

The target branch advanced after the original #503 snapshot comparison: PR #508 (DataGridColumn) was merged into bluent-v3 at commit 10c1f1d8. The PR branch was merged with that base and both additive API sets were retained. The current task branch also fixes the existing Issue 418 additive-ledger regression test's aggregate method count (203 to 204); that suite now passes 8/8.

| Current comparison | Types | Properties | Methods | Constructors | Events |
|---|---:|---:|---:|---:|---:|
| bluent-v3 after #508, before #503 | 140 | 860 | 203 | 139 | 13 |
| Combined #508 + #503 Release assemblies | 140 | 860 | 204 | 139 | 13 |
| Delta attributable to #503 relative to the updated base | 0 | 0 | +1 | 0 | 0 |

The four #508 DataGridColumn additions (Frozen, Sortable, SortDirection and OnSort) remain in the updated base snapshot. The #503 addition remains the only public component API delta contributed by this PR: FitToViewportAsync(Double): Task<Boolean> on DrawingCanvas. No type, property, constructor, event or shared-base changes are lost.

Post-rebase validation on the combined source:
- Full Bluent.sln Release build: 0 warnings, 0 errors.
- Full solution tests: 811/811 passed.
- FitToViewport focused tests: 6/6 passed.
- DataGrid / DataGridColumn focused tests: 19/19 passed.
- Compiled CLR contract guard: PASS, 140 types / 860 properties / 204 methods.
- Compiled contract regression suite: 30/30 passed.


## Final merge record — 2026-12-16

PR #677 merged into `bluent-v3` at 05:15:12 UTC (final head `08098436694eb3bf77608759117c48e95b0f8062`, merge commit `fb100dd6810bcbd98de43d40929ccce9d7d51cc7`). Issue #503 Closed; Project #5 Done. Exact-head hosted workflows 9/9; Compatibility Browsers 27/30 with 3 unrelated conditional skips and no failures; Release tests 817/817; build 0 warnings/errors. The generic Edge/WASM compatibility job passed 101/101, while the dedicated Fit feature probe passed 12/12 in Edge/WASM only. Current focused tests 6/6. IAsyncDisposable remains separately reflection-tested because the compiled JSON inventory does not serialize implemented interfaces. This is integrated unreleased v3 work.
