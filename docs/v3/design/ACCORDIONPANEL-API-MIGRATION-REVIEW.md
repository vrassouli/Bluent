# AccordionPanel #507 — compiled public API migration review

> **AI-performed CLR metadata review · 2026-12-15 · unreleased · branch `v3/issue-507-accordion-panel`.** This compares a fresh Release assembly metadata candidate with the accepted `bluent-v3` public component contract snapshot. The canonical snapshot is deliberately unchanged; the generated candidate lived under the local temporary directory.

## Baseline and candidate

- Canonical reference: `docs/v3/inventory/public-component-contracts.json` on `bluent-v3` base `384a6c9936c4cab7d8a212ad7682d033e054b014`.
- Candidate command: `dotnet run --project scripts/quality/v3_compiled_inventory/V3CompiledInventory.csproj --configuration Release --no-build -- <repo-root> --write-contracts --contracts-path <TEMP>\bluent-507-public-contracts-candidate.json`.
- Metadata source: Release DLLs for all four component packages and `Bluent.Core`, produced from the task working tree.
- Candidate location used: `C:\Users\MateMCP\AppData\Local\Temp\bluent-507-public-contracts-candidate.json` (ephemeral local build evidence; not committed).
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

No existing property was removed or changed. No constructor, public method, CLR event, base type, abstract flag, other component contract or shared-base contract changed. `Accordion` remains exactly as it was on the baseline. The new test also pins `Disabled` to CLR `bool`, `[Parameter]`, and the runtime default `false`.

## Compatibility decision

- **Additive only:** existing consumers continue to get the original behavior because `Disabled` defaults to `false`.
- **Scoped semantics:** only the disclosure button is disabled. The parent `Accordion` contract, `HeaderAction`, event callback signatures and programmatic `Expand/Collapse/Toggle` methods remain unchanged.
- No inherited base parameter was added or modified.
- No framework dependency, JavaScript API, icon/font/image asset or package reference was introduced.
- No release snapshot was rewritten to hide drift. The one property is explicitly documented by #507, and a dedicated issue-specific test asserts the approved shape.

## Scope and limitations

This is an exact comparison of the tracked Release CLR metadata contract (public types, declared public properties, methods, fields, constructors, events and Bluent-owned shared public bases). As already specified by the canonical inventory, it does not flatten inherited generic substitutions or framework external ancestors. It is not a binary package-publishing test, consumer NuGet restore test, spoken assistive-technology test, or native OS accessibility certification. Those checks remain distinct.
