# AccordionPanel #507 — compiled public API migration review

> **AI-performed CLR metadata review · accepted and integrated by PR #672 into `bluent-v3` on 2026-12-15.** Final PR head `09d830fed09386af006cf29be405d04c1a2d4549`; merge commit `4fc30dee68be412a0d79e9fa99f9554c497ba079`; Issue #507 closed / Project #5 Done. The only additive API remains `AccordionPanel.Disabled : bool` with default `false`. This is unreleased v3 integration, not a stable 2.x package or NuGet release.

## Baseline and candidate

- Canonical reference: `docs/v3/inventory/public-component-contracts.json` on `bluent-v3` base `384a6c9936c4cab7d8a212ad7682d033e054b014`.
- Candidate comparison was first generated under the local temporary directory using `--write-contracts --contracts-path <TEMP>\bluent-507-public-contracts-candidate.json`; no tracked file was changed during the initial comparison.
- Metadata source: Release DLLs for all four component packages and `Bluent.Core`, produced from the task working tree.
- After reviewing the candidate, the canonical branch snapshot was updated with `dotnet run --project scripts/quality/v3_compiled_inventory/V3CompiledInventory.csproj --configuration Release -- . --write-contracts --contracts-path docs/v3/inventory/public-component-contracts.json`.
- The resulting committed snapshot diff against the `bluent-v3` base is exactly one JSON property entry under `Bluent.UI::Bluent.UI.Components.AccordionPanel`; no counts, other components or shared-base declarations changed.
- Generator resolution: 140 source candidates; 106 public-candidate CLR exports; 34 review-classified CLR exports; zero missing, ambiguous or hidden types.

## Exact comparison

| Metric | Baseline | Candidate | Result |
|---|---:|---:|---|
| Tracked CLR component types | 140 | 140 | unchanged |
| Declared public component properties | 855 | 856 | +1 |
| Shared Bluent-owned public base types | 8 | 8 | unchanged |
| Declared shared-base properties | 23 | 23 | unchanged |
| Public constructors | 139 | 139 | unchanged |
| CLR events | 13 | 13 | unchanged |
| Declared public methods | 203 | 203 | unchanged |
| Component types added / removed | 0 / 0 | 0 / 0 | unchanged |

The JSON structural comparison found exactly one changed component key:

`Bluent.UI::Bluent.UI.Components.AccordionPanel`

The only property delta is:

| Property | CLR signature | Role |
|---|---|---|
| `Disabled` | `System.Boolean`, public get/set | `ParameterAttribute` |

No existing property was removed or changed. The branch-local canonical snapshot now contains this exact approved addition and otherwise remains semantically unchanged from the `bluent-v3` base. No constructor, public method, CLR event, base type, abstract flag, other component contract or shared-base contract changed. `Accordion` remains exactly as it was on the baseline. The new test also pins `Disabled` to CLR `bool`, `[Parameter]`, and the runtime default `false`.

## Compatibility decision

- **Additive only:** existing consumers continue to get the original behavior because `Disabled` defaults to `false`.
- **Scoped semantics:** only the disclosure button is disabled. The parent `Accordion` contract, `HeaderAction`, event callback signatures and programmatic `Expand/Collapse/Toggle` methods remain unchanged.
- No inherited base parameter was added or modified.
- No framework dependency, JavaScript API, icon/font/image asset or package reference was introduced.
- The canonical compiled API snapshot is deliberately updated to record the reviewed additive property. Its one-line diff is generated from Release metadata and enforced by the existing `--check-contracts` CI guard; it was not rewritten to hide unrelated drift. The dedicated issue-specific test also pins the approved shape.

## Scope and limitations

This is an exact comparison of the tracked Release CLR metadata contract (public types, declared public properties, methods, fields, constructors, events and Bluent-owned shared public bases). As already specified by the canonical inventory, it does not flatten inherited generic substitutions or framework external ancestors. It is not a binary package-publishing test, consumer NuGet restore test, spoken assistive-technology test, or native OS accessibility certification. Those checks remain distinct.
## Integration status (2026-12-23)

The Release metadata result reviewed here was integrated by PR #672 into `bluent-v3` on 2026-12-15. The exact additive surface remains one public `[Parameter]` property `AccordionPanel.Disabled : System.Boolean`, default `false`; no other component member, base declaration, constructor, method, event or dependency was added. The canonical public-component snapshot still pins the single-property difference. The native High Contrast follow-up is behavioral/accessibility evidence, not a change to this CLR API decision.