# Issue #424 — migration validation evidence

> **Status: partial evidence; not an acceptance record.** This evidence is scoped to the pinned source baselines and the OrderDesk consumer. It is not a full public API compatibility certificate, browser sign-off, human design approval or v3 release approval. Issue #424 remains In progress.

## Baselines and design provenance

- 2.x source: `origin/dev` — `dde46873cbc5cd388b91e73bfa7ef199267e0136`.
- v3 source / task-branch starting point: `origin/bluent-v3` — `1b111fd666d3b0e6ed73decfa91a54a8b63ec9b6` (contains PR #743 / Issue #421).
- Task branch: `v3/issue-424-migration-path`, isolated from `origin/bluent-v3`.
- 2.x build snapshot: detached worktree `/private/tmp/Bluent-2x-issue424`; the existing `Dev`/`origin/dev` branch was not changed. The 2.x worktree's missing local .NET tool manifest and legacy bundling target required temporary, worktree-only build accommodations; neither is committed into the v2 branch.
- Design: Penpot file **Bluent v3 Design System** (`b64f6665-c9ab-80b5-8008-c4ac99d9d000`), page **03 · Quality & migration** (`07c521b9-e441-80bd-8008-c4ad87df93c3`), board **#424 · Consumer migration path & evidence gates · DRAFT** (`59611a4e-fe50-805d-8009-22c898bce67a`). This is an editable engineering migration-flow proposal, not independent designer sign-off or pixel-diff acceptance.

## Consumer sample and package setup

The sample is based on the existing customer/order management app `Bluent.OrderDesk`, not a blank catalog page. `Before/` uses the 2.x source snapshot; `After/` uses the v3 source snapshot. Both retain the app's pages, models, repository, host document and consumer CSS; `MigrationCompatibility.razor` demonstrates the consumer-facing breaking/compatible API changes.

- Five local NuGet packages were packed from each pinned source snapshot: `Bluent.UI.Core`, `Bluent.UI`, `Bluent.UI.Charts`, `Bluent.UI.Diagrams`, `Bluent.UI.Utilities`.
- Test-only package versions: `2.0.0-issue424` in `/private/tmp/issue424-packages/v2`, `3.0.0-issue424` in `/private/tmp/issue424-packages/v3`. The feeds are outside the repository and no package was published.
- The consumer projects use PackageReference, not Bluent ProjectReference. All five Bluent PackageIds, assembly names, root namespaces and inspected target frameworks (`net10.0`) remain unchanged in the two snapshots. Sample ASP.NET Core package references change `10.0.7` → `10.0.16`.

### Build results observed

| Consumer | Result | Notes |
| --- | --- | --- |
| Original 2.x `Bluent.OrderDesk` baseline | Build succeeded, 0 errors | 7 NuGet advisory warnings were observed in the old dependency graph |
| `samples/Bluent.Migration/Before` (WASM, package references) | Restore + Release Build succeeded, 0 errors | 2 NuGet security advisory warnings from the pinned 2.x dependency set |
| `samples/Bluent.Migration/After` (WASM, package references) | Restore + Release Build succeeded, 0 errors, 0 warnings | Pinned current v3 snapshot |
| `Before.Server` (InteractiveServer PackageReference host) | Restore + Release Build succeeded, 0 errors, 0 warnings | Uses `AddBluentUI`, `MapStaticAssets`, InteractiveServer |
| `After.Server` (InteractiveServer PackageReference host) | Restore + Release Build succeeded, 0 errors, 0 warnings | Same host setup against v3 packages |

## Compiled public API comparison

Reflection snapshots were produced from the two compiled consumers, then normalized by `scripts/quality/analyze_v3_migration_api.py` to compare exported CLR types, public members, base types and effective inherited Razor `[Parameter]` properties across five Bluent assemblies.

| Measure | 2.x | v3 | Interpretation |
| --- | ---: | ---: | --- |
| Assemblies inspected | 5 | 5 | `Bluent.UI`, `Bluent.Core`, `Bluent.UI.Charts`, `Bluent.UI.Diagrams`, `Bluent.UI.Utilities` |
| Exported types | 388 | 399 | 11 added; 0 removed |
| Declared public member removals | 0 | — | No declared member removal detected by this comparison |
| Added reflected public member rows | 375 | — | 116 properties, 257 methods, one field and one constructor; overlaps with the parameter inventory below |
| Effective component parameters removed | 4 | — | All four are inherited Switch parameters |
| Effective component parameters added | 91 | — | Across the five assemblies; the per-component inventory is in `public-api-diff.json` |
| Effective component parameter type changes | 1 | — | `Switch.LabelPosition`: `LabelPosition` → `SwitchLabelPosition` |
| Assembly identity versions changed | 5 | — | Each package assembly reports `2.0.0.0` → `3.0.0.0`; recorded separately from source-level type signatures |
| Obsolete aliases retained | 1 | — | `Avatar.InitialsSeperator` remains and is marked obsolete |

The 375 reflected member rows are **not 375 independent migration findings**: property records overlap the separately reported effective Razor-parameter inventory. The comparison normalizes assembly binding metadata inside generic type names, so a referenced `IconDefinition` changing its assembly version from 2.0.0.0 to 3.0.0.0 is not falsely described as a different generic parameter type. The five assembly identity changes are retained separately for package/runtime binding validation. Do not infer binary drop-in compatibility from source-level type normalization alone.

### Confirmed API classifications

- **Breaking — Switch:** base type changes from `Checkbox<bool>` to `BluentInputComponentBase<bool>`. The old inherited `UncheckedLabel`, `IndeterminateLabel`, `Circular` and `Size` parameters are not in the v3 Switch parameter set; `LabelPosition` changes enum type to `SwitchLabelPosition`. The v3 switch uses a stable visible/accessibility name; old on/off label content needs an explicit manual design, not an automatic rename.
- **Deprecated, compatible — Avatar:** `InitialsSeperator` remains `[Obsolete]`; `InitialsSeparator` is added and takes precedence. Use the corrected spelling.
- **Additive, compatible — DataGridColumn:** `Frozen` is added; `Freezed` remains as a compatibility alias. The C# property is not the same issue as DataGrid's internal CSS/DOM wrapper changes.
- **Additive inventory:** 11 exported types were added and 91 effective component parameters were added across the five inspected assemblies. The added-type list and complete property/method signatures are in `public-api-diff.json`; they are not breaking solely because they are new.
- **Assembly identity delta:** the five package assemblies all move from assembly version `2.0.0.0` to `3.0.0.0` in the compared snapshots (all report a null public-key token). This is separate from semantic public component type changes; the sample package-reference builds and SSR host smoke passed, but WebAssembly runtime/browser binding remains unverified.
- **Unknown / not proven by this CLR check:** semantic runtime equivalence, all event timing, CSS cascade, static JS interop side effects, browser support, SSR hydration and assistive-technology behavior. These require the separate tests described below.

## CSS, theme and static assets

Evidence: `static-assets-diff.json`, generated from each consumer's compiled static-web-assets manifests and endpoint manifests.

| Measure | 2.x | v3 |
| --- | ---: | ---: |
| Bluent package asset entries | 33 | 42 |
| Bluent static asset endpoints | 105 | 132 |
| Component CSS | 117,963 bytes | 215,756 bytes |
| Global JS | 57,525 bytes | 121,140 bytes |
| Charts JS | 298,673 bytes | 337,466 bytes |
| Theme CSS files | 10 | 10 |

All ten matching named brand theme CSS files have identical SHA-256 values across these two snapshots; the OrderDesk stylesheet order is also unchanged. This verifies asset content/load order for this fixture only. It does not certify all nested theme providers, custom cascade overrides or rendered responsive/RTL layouts.

The compiled components CSS lexical scan reports 293 → 403 class-like names and 49 → 63 variable declarations; 14 old class-like tokens and 12 old variables are absent under that lexical extraction. The scanner is not an API/DOM oracle. Confirmed source changes are documented separately in `docs/v3/architecture/css-migration-impact-ledger.md` and the migration guide. No v2 CSS or package asset was removed or rewritten.

## Runtime smoke evidence

Both `Before.Server` and `After.Server` were built and launched locally on Kestrel. Requests to `/migration-compatibility` returned HTTP 200 and server-rendered the corresponding migration page. Each host served the following package assets with HTTP 200 and the expected MIME type:

| Endpoint | 2.x | v3 |
| --- | --- | --- |
| `_content/Bluent.UI/bluent.ui.theme.default.min.css` | `text/css`, 166,423 bytes | `text/css`, 166,423 bytes |
| `_content/Bluent.UI/bluent.ui.components.min.css` | `text/css`, 117,963 bytes | `text/css`, 215,756 bytes |
| `_content/Bluent.UI/bluent.ui.global.js` | JavaScript, 57,525 bytes | JavaScript, 121,140 bytes |

This is an actual server/HTTP smoke, not an interactive runtime or browser matrix. The two initial test Kestrel processes were stopped afterward. A subsequent real Chrome pass exercised both published local InteractiveServer hosts and the WebAssembly fixture:

- Chrome loaded the 2.x and v3 WebAssembly consumer fixture pages. The 2.x Switch exposed checkbox semantics; the v3 Switch exposed switch semantics with the accessible name `Live updates`. Avatar content rendered in both versions.
- At a 390px viewport, the v3 fixture remained within the viewport. Switching the fixture to RTL mirrored its header/navigation/content arrangement; the RTL DOM snapshot showed the corresponding logical layout.
- Chrome loaded the production-published local InteractiveServer 2.x and v3 hosts. The 2.x Switch was a checkbox; the v3 Switch was a named switch. Pointer activation changed the v3 Switch's checked state and a second activation restored it.
- The first browser diagnostic included a 404 for the fixture's missing favicon. Both WASM and Server fixtures now include a local favicon; after clearing diagnostics and reloading the v3 fixture, no network/console/runtime diagnostic entries remained. Bluent theme CSS, component CSS, global JS and Blazor runtime endpoints returned HTTP 200 with expected MIME types on both versions.

This was a Chrome-only smoke, not the required complete Chrome/Edge × WASM/InteractiveServer matrix. Microsoft Edge is not installed on the MacBook host (`/Applications/Microsoft Edge.app` is absent), so Edge was not run. Native Windows Contrast Themes, reduced-motion OS settings and spoken assistive-technology output remain unverified.

## Automated migration assistance

- `scripts/quality/migrate_v3_razor.py` changes only proven, syntax-local cases: Avatar's corrected separator spelling and literal `SwitchLabelPosition.Before/After` enum references.
- Old Switch `UncheckedLabel`, `IndeterminateLabel`, `Circular`, `Size` and unknown enum expressions are preserved and emit manual-review diagnostics. The tool defaults to dry-run.
- `python3 -m unittest scripts/quality/test_v3_migration_codemod.py -v` passed **7/7 tests**.

## Current validation matrix and remaining gates

| Gate | State | Evidence / limitation |
| --- | --- | --- |
| Pinned 2.x/v3 package identity and framework comparison | Partial complete | Evaluated project metadata; all five identities inspected |
| Public CLR/type/component-parameter diff | Partial complete | Five-assembly reflection snapshots; methods' generic constraints and every nullable/runtime behavior are not a complete API compatibility proof |
| WASM consumer restore/build | Complete | Before/After Release builds; both fixtures loaded in Chrome |
| InteractiveServer SSR/static asset smoke | Complete for local published smoke | Both published hosts rendered in Chrome; package assets and Blazor runtime endpoints returned HTTP 200/MIME/payload |
| JS interop/runtime lifecycle behavior | Partial | Named Switch pointer state was toggled in v3 InteractiveServer; no exhaustive event/callback/overlay/disposal browser suite |
| Chrome + Edge, WASM + production-published InteractiveServer | Partial | Chrome smoke for both modes; Edge not installed on MacBook, full four-cell matrix remains open |
| CSS computed style / screenshot regression | Open | Static manifest/hash/source evidence only; no screenshot pixel-diff or computed-style parity report |
| RTL / responsive layout | Partial | v3 fixture inspected at 390px and RTL toggled in Chrome; no complete cross-version/browser matrix |
| Forced-colors / reduced-motion | Open | No #424 browser assertion; native OS/AT not claimed |
| Full M01–M119 per-record source reconciliation | Open | ID collisions repaired and selected historical state reconciled; remaining records need individual source/history evidence review |
| Migration guide / CSS ledger / sample documentation | Partial complete | Draft guide and compiled CSS section written; still needs complete review against remaining API/runtime records |
| Penpot / design review | Partial complete | Editable engineering board exists and is DRAFT; no human sign-off or rendered parity review claimed |
| Exact-head CI / PR / merge | Open | No PR has been created; no hosted CI is claimed |

## Commands used / reproduction

The consolidated entry point `scripts/quality/run_v3_migration_validation.sh` was executed successfully on this task workspace. It rebuilds all four PackageReference consumers, regenerates API and static-asset reports, and runs the codemod tests. It does not execute browser/runtime/native accessibility or hosted CI checks. The lower-level commands are:

```bash
python3 -m unittest scripts/quality/test_v3_migration_codemod.py -v
python3 scripts/quality/analyze_v3_migration_api.py \
  --before docs/v3/quality/evidence/issue-424/public-api-2x.json \
  --after docs/v3/quality/evidence/issue-424/public-api-3x.json \
  --output docs/v3/quality/evidence/issue-424/public-api-diff.json
python3 scripts/quality/audit_v3_migration_assets.py \
  --before samples/Bluent.Migration/Before \
  --after samples/Bluent.Migration/After \
  --output docs/v3/quality/evidence/issue-424/static-assets-diff.json
```

No package was published, no tag/release/deployment was created, and no 2.x branch was modified. #424 must remain **In progress** until the browser/runtime/CSS/RTL gates, full ledger reconciliation, exact-head CI and PR merge are genuinely complete.
