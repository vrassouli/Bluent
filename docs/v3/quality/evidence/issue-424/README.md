# Issue #424 — migration validation evidence

AI-performed review record: [issue-424.md](../../reviews/issue-424.md). The review is not an acceptance decision; see the open gates below.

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
- The consumer projects use PackageReference, not Bluent ProjectReference. All five Bluent PackageIds, assembly names, root namespaces and inspected target frameworks (`net10.0`) remain unchanged in the two snapshots. The Before and After host toolchain packages (`Microsoft.AspNetCore.Components.WebAssembly`, `Microsoft.AspNetCore.Components.WebAssembly.DevServer` and `Microsoft.AspNetCore.WebUtilities`) are pinned to patched `10.0.16`; the five Bluent package versions remain the original 2.x/v3 snapshots.

### Build results observed

| Consumer | Result | Notes |
| --- | --- | --- |
| Original 2.x `Bluent.OrderDesk` baseline | Build succeeded, 0 errors | 7 NuGet advisory warnings were observed in the old dependency graph |
| `samples/Bluent.Migration/Before` (WASM, package references) | Restore + Release Build succeeded, 0 warnings, 0 errors | Pinned Bluent 2.x packages; hosting/toolchain and WebUtilities dependencies patched to 10.0.16 |
| `samples/Bluent.Migration/After` (WASM, package references) | Restore + Release Build succeeded, 0 errors, 0 warnings | Pinned current v3 snapshot |
| `Before.Server` (InteractiveServer PackageReference host) | Restore + Release Build succeeded, 0 errors, 0 warnings | Uses `AddBluentUI`, `MapStaticAssets`, InteractiveServer; post-fix production Edge interaction evidence added 2026-12-22 |
| `After.Server` (InteractiveServer PackageReference host) | Restore + Release Build succeeded, 0 errors, 0 warnings | Same host setup against v3 packages; post-fix production Edge interaction evidence added 2026-12-22 |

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
| Type generic constraints changed | 0 | — | No change found across the five compiled assemblies |
| Method generic constraints changed | 0 | — | No change found across the five compiled assemblies |
| Enum types with changed member sets | 1 | — | `Bluent.UI.Components.BadgeColor`; one additive member |
| Enum values added / removed / constant changes | 1 / 0 / 0 | — | `BadgeColor.Severe = 8` added; `Sever = 4` retained unchanged |
| Obsolete aliases retained | 1 | — | `Avatar.InitialsSeperator` remains and is marked obsolete |

The 375 reflected member rows are **not 375 independent migration findings**: property records overlap the separately reported effective Razor-parameter inventory. The comparison normalizes assembly binding metadata inside generic type names, interfaces and **base-type identities**, so a referenced `IconDefinition` or a generic base class changing its assembly version from 2.0.0.0 to 3.0.0.0 is not falsely described as a different semantic CLR type. The five assembly identity changes are retained separately for package/runtime binding validation. Do not infer binary drop-in compatibility from source-level type normalization alone.

**2026-12-23 analyzer correction:** the first `BaseType` implementation compared raw reflection strings and emitted **seven false-positive breaking candidates** caused only by referenced Bluent assembly versions: `LexPath`, `PopoverContainer`, `TooltipContainer` and four Diagram drawing tools. `normalize_type_identity()` is now applied to the base type before comparison. The regenerated report records `baseTypeChanges = 1`, which is the real `Switch` inheritance change, and `breakingCandidates = 6` (Switch base class, four inherited parameter removals, and `LabelPosition` type change). A new regression test proves that an assembly-version-only generic-base change is ignored while a genuine base-class replacement remains a breaking candidate. The API analyzer suite now passes **21/21**. This changes classification accuracy only; it does not remove the independently recorded five assembly identity/version changes.

### Confirmed API classifications

- **Breaking — Switch (the only real BaseType delta):** base type changes from `Checkbox<bool>` to `BluentInputComponentBase<bool>`. The old inherited `UncheckedLabel`, `IndeterminateLabel`, `Circular` and `Size` parameters are not in the v3 Switch parameter set; `LabelPosition` changes enum type to `SwitchLabelPosition`. The v3 switch uses a stable visible/accessibility name; old on/off label content needs an explicit manual design, not an automatic rename. Across the regenerated report, these account for all six `Breaking candidate` records.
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


In addition to the static HTTP checks above, the migration fixtures were exercised in Microsoft Edge on Dev01. The first run exposed a fixture packaging issue: each `index.html` referenced the original OrderDesk `app.css`, but repository-wide ignore rules excluded that stylesheet from the migration fixtures. Restoring the original pinned-snapshot stylesheet and adding a narrowly scoped `.gitignore` exception removes the resulting 404 and restores the intended app styling. The generic `blazor-error-ui` message had appeared only because its hiding CSS was absent; the Blazor runtime was still interactive (the Dark mode control changed state).

### Dev01 · Edge browser smoke

- **WebAssembly / 2.x Before:** `/migration-compatibility` rendered the 2.x Switch as a named checkbox (`Live updates`). Browser diagnostics were cleared and remained empty after reload once the fixture stylesheet was restored.
- **WebAssembly / v3 After:** `/migration-compatibility` rendered the v3 Switch as a named switch (`Live updates`). Pointer activation was exercised and the state changed. At a 390px viewport, the fixture remained within the viewport; the overflow scan found no visible element extending beyond the viewport.
- **Interactive shell controls:** Dark mode and RTL controls were activated in the OrderDesk WASM shell. The dark-mode control changed state, and RTL moved the primary navigation to the opposite side as expected.
- **Production-published InteractiveServer (post-fix Edge + Chrome focused pass, 2026-12-22):** Both Before and After hosts were republished after restoring the fixture `app.css`; both `/migration-compatibility` routes returned HTTP 200. In Edge and Chrome, 2.x exposed a named `checkbox` (`Live updates`) and v3 exposed a named `switch` (`Live updates`). The 2.x checkbox was set from checked to unchecked in each browser. The v3 switch was pointer-activated in each browser; before/after viewport screenshots visibly showed on -> off. Browser diagnostics after the v3 interactions contained no console errors or page exceptions. This verifies one focused interaction per Server fixture in each browser; it is not the full Chrome/Edge x WASM/Server consumer matrix or screenshot pixel-parity acceptance. The Chrome screenshots were inspected during the session but are not stored as image artifacts in the repository.

The local package assets for Bluent UI component CSS, theme CSS, global JS and the Blazor runtime returned HTTP 200 in the Server smoke. The only identified missing asset was the fixture-owned `app.css`, not a missing package asset. The WASM reload after the stylesheet fix had no network/console/runtime diagnostic entries.

At this earlier checkpoint this was a focused Edge smoke, not a full cross-browser acceptance matrix. The later 2026-12-22 Chrome/Edge × WASM/InteractiveServer follow-ups below extend the interaction evidence to all four pairings. Neither checkpoint establishes screenshot pixel parity, computed-style parity, native Windows Contrast Themes, native reduced-motion settings or spoken screen-reader output. No human accessibility or designer sign-off is claimed.
## Automated migration assistance

- `scripts/quality/migrate_v3_razor.py` changes only proven, syntax-local cases: Avatar's corrected separator spelling and literal `SwitchLabelPosition.Before/After` enum references.
- Old Switch `UncheckedLabel`, `IndeterminateLabel`, `Circular`, `Size` and unknown enum expressions are preserved and emit manual-review diagnostics. The tool defaults to dry-run.
- `python3 -m unittest discover -s scripts/quality -p "test_v3_migration_*.py" -v` passed **7/7 tests**.

## 2026-12-22 follow-up — exact-head CI and post-fix Server interaction

- Exact PR head at this checkpoint: `0b0c6d1e25bea907a320fa72619c0ed5b4bb498e` (`v3/issue-424-migration-path`).
- Hosted workflows for that exact head all completed successfully: **Baseline Quality Gate**, **Documentation Contract**, and **Real Compatibility Browsers**. The browser workflow completed with **18 successful jobs, 4 skipped jobs, 0 failed jobs**. The skipped jobs are conditional matrix entries; the hosted component matrix is not a substitute for running this OrderDesk consumer in every browser/render-mode combination.
- On Dev01, both production-published InteractiveServer fixtures were rebuilt from this worktree and launched at `http://127.0.0.1:5191/migration-compatibility` (Before) and `http://127.0.0.1:5192/migration-compatibility` (After); each returned HTTP 200.
- In Edge, the Before fixture exposed the named `Live updates` checkbox; setting it unchecked succeeded. The After fixture exposed the named `Live updates` switch; pointer activation changed the screenshot from on to off. Browser diagnostics after the v3 interaction reported no console errors or page exceptions.
- Focused Before/After interactions now pass in all four browser/render-mode pairings (Edge/Chrome x WASM/production-published InteractiveServer). Chrome WASM additionally passed Space-key activation on v3 and a 390x844 Dark+RTL viewport check for both versions with no visible element outside the viewport. This does **not** close exhaustive callback/lifecycle/overlay/keyboard coverage, CSS computed-style or pixel-diff review, native OS/assistive-technology testing, full ledger source reconciliation, or the DRAFT Penpot parity gate.

## 2026-12-22 follow-up - GitHub lifecycle reconciliation

- Added a dated lifecycle-only crosswalk to `docs/v3/design/MIGRATION-IMPACT-LEDGER.md`: **116 unique record-to-issue/merged-PR rows** covering M21-M82, M84-M105 and M108-M119. PR state/merge metadata was checked against GitHub; dates in the table are merge dates (UTC).
- Corrected 36 stale per-record lifecycle annotations where the previously recorded “in progress/review/PR pending” state no longer matched the merged PR history. Multi-PR implementation/documentation follow-ups are kept distinct.
- MenuList records #607 as superseded and closed without merge, with #611 as the actual merged replacement. Chart Legend #700 is explicitly test/verification-only; it is not claimed as a new runtime implementation. M83, M106 and M107 are now included after direct merged PRs #673, #707 and #709 were verified as merged into bluent-v3.
- Added regression coverage so the migration ID parser ignores the lifecycle crosswalk as reference data, then validates the 113 crosswalk rows for uniqueness and the intentional omissions. The migration test suite now passes 16/16.
- This confirms integration history only. It does **not** complete the per-record source/API/compatibility/evidence reconciliation of M01-M119, the CSS/theme source-to-output audit, the full Chrome consumer matrix, native accessibility testing, Penpot parity or human designer sign-off. The AI review decision remains **Not accepted / not ready to close**.

## Current validation matrix and remaining gates

| Gate | State | Evidence / limitation |
| --- | --- | --- |
| Pinned 2.x/v3 package identity and framework comparison | Partial complete | All five package identities and target frameworks inspected against pinned dde46873 / 1b111fd6; Charts/Diagrams identities and net10.0 retained. Diagrams dependency delta (ASP.NET Core 10.0.7 → 10.0.16 plus Localization 10.0.16) is recorded separately. Full transitive dependency/consumer runtime proof remains open. |
| Public CLR/type/component-parameter diff | Partial complete | Five-assembly reflection snapshots: 388 → 399 exported types, 0 removed types, 0 declared public member removals, 91 effective component parameters added, 4 inherited Switch parameters removed, one parameter type change, 5 assembly identity changes. Generic-constraint checks pass; exhaustive nullable/runtime and per-component source-history review remains open. |
| WASM consumer restore/build and focused Edge smoke | Complete for pinned sample | Before/After WASM Release builds passed with 0 warnings/errors from pinned local feeds. Edge and Chrome checked the 2.x checkbox and v3 switch role/state and pointer activation; Chrome additionally checked Space activation, Dark+RTL at 390px and no visible viewport overflow. This remains focused consumer coverage, not a full workflow parity certification. |
| InteractiveServer SSR/static asset smoke | Complete for focused smoke | Both production-published Before/After Server hosts and /migration-compatibility routes returned HTTP 200; package CSS/JS and Blazor runtime endpoints returned expected MIME and non-empty payloads. Chrome and Edge toggled the named 2.x checkbox and v3 switch with no recorded browser diagnostics after the v3 action. Callback/lifecycle/overlay coverage remains incomplete. |
| JS interop/runtime lifecycle behavior | Partial | Focused OrderDesk switch activation in both render modes; current Calendar tests 11/11 and Popover tests 11/11; Popover JS 34/34 and foundation compatibility 8/8. These verify component-specific behavior, not exhaustive migration-consumer callback, navigation, overlay, error and disposal behavior across every affected package. |
| Cross-browser WASM + production-published InteractiveServer | Focused smoke complete | Edge and Chrome exercised Before/After control semantics and pointer state in both WASM and production-published Server. Chrome WASM also exercised Space and 390×844 Dark+RTL. This is not a complete consumer workflow, visual parity, or all-component cross-browser matrix. |
| CSS computed style / screenshot regression | Partial | CSSM-05 compiled-asset Edge fixture passed 7/7 representative cascade assertions (unlayered consumer override, token override, layered normal/important behavior and nested dark scope). Theme hashes and static-asset manifests are reconciled. The frozen DataGrid header regression ([#746](https://github.com/vrassouli/Bluent/issues/746)) is fixed and merged into `bluent-v3` via [PR #747](https://github.com/vrassouli/Bluent/pull/747) (`206a11cb`). Full rendered Blazor consumer computed-style coverage and screenshot pixel-diff across changed components remain open. |
| RTL / responsive layout | Partial (frozen-header blocker resolved) | Focused 390px Dark+RTL inspection, 320px/390px zero-overflow OrderDesk checks, and per-component responsive evidence exist. The paired OrderDesk DataGrid frozen-header misalignment ([#746](https://github.com/vrassouli/Bluent/issues/746)) is now fixed and merged into `bluent-v3` via [PR #747](https://github.com/vrassouli/Bluent/pull/747) (`206a11cb`), verified with `deltaX = 0` across Chrome + Edge WASM/InteractiveServer and OrderDesk `/orders` in both LTR and RTL ([issue-746 evidence](../issue-746/README.md)). Responsive coverage remains per-component rather than blanket across every component. |
| Forced-colors / reduced-motion / native AT | Verified on OrderDesk After (Windows 11 + NVDA 2026.3.2) | Native Windows High Contrast Black & White (`forced-colors: active`), native OS `SPI_SETCLIENTAREAANIMATION = false` (`prefers-reduced-motion: reduce`), and real NVDA 2026.3.2 + Windows UIA spoken verification passed on published OrderDesk After (`/`, `/orders`, `/migration-compatibility`, 0 console/page errors, 0 overflow; retained in `runtime/m129-native-windows-os/`). Physical touch hardware and VoiceOver/Narrator sessions are not available in this environment and remain explicitly unclaimed. |
| Full M01–M119 per-record source reconciliation | Partial | Ledger has 129 unique, gap-free definitions M01–M129. Positive lifecycle crosswalk has 116 unique direct issue/merged-PR mappings; M09/M11/M12 are intentionally cross-cutting. Source-level reviews are now recorded for M09/M11/M12, M19/M20/M23/M31/M84, M83/M106/M107 and recent component records M120–M124; the remaining historical records still require record-by-record source/history/API/compatibility reconciliation. Lifecycle metadata is not a substitute for that audit. |
| Migration guide / CSS ledger / sample documentation | Partial complete | Paired OrderDesk Before/After WASM and InteractiveServer samples, package/asset setup, API diff, CSS impact, codemod (two deterministic rewrites plus manual-review diagnostics), rollback and known limitations are documented. Legacy custom-property aliases without proven mappings remain Unknown; full per-component visual/runtime parity and remaining source/history review are still open. |
| Penpot / design review | AI Reviewed (owner-delegated, Fluent 2 aligned) | Owned `Bluent v3 Design System` Page `03 · Quality & migration` board `59611a4e-fe50-805d-8009-22c898bce67a` inspected structurally (33 text elements) and visually via PNG export against Fluent 2 hierarchy/contrast/layout standards, updated with `AI REVIEWED · FLUENT 2 ALIGNED` badge and verified baseline footer, and renamed from `DRAFT` to `#424 · Consumer migration path & evidence gates · AI REVIEWED`. No independent human designer sign-off is claimed. |
| Exact-head CI / PR / merge | Synced with `bluent-v3` (`206a11cb`); PR remains Draft | Prior head `eb95e5edf039bcc8dc96a23fceccf619864250f2` passed 42/42 active CI checks on PR #745. Blocker [PR #747](https://github.com/vrassouli/Bluent/pull/747) (`#746`) passed 56/56 active CI checks and merged into `bluent-v3` as `206a11cb`, which is now merged into `v3/issue-424-migration-path`. PR #745 remains Draft pending remaining open gates (native OS/AT checks, Penpot #424 design sign-off, and remaining historical M01–M119 source reconciliation). |

## Commands used / reproduction

The consolidated entry point `scripts/quality/run_v3_migration_validation.sh` completed successfully on Dev01 from freshly packed, pinned local feeds. It packs both source snapshots when feeds are missing, clears only the five private Issue #424 package/version entries from the NuGet global cache, restores with temporary per-feed NuGet.Config files, builds all four PackageReference consumers, regenerates both API snapshots and the API/static-asset reports, and runs 15 Python regression tests (API normalization, codemod, portable asset identities and migration-ledger identity). The Before WASM fixture uses patched ASP.NET Core host dependencies (`10.0.16`) while leaving its Bluent 2.x package versions unchanged; all four consumer builds complete with zero warnings and zero errors. The runner does not execute browser/runtime/native accessibility or hosted CI checks. The lower-level commands are:

```bash
python3 -m unittest discover -s scripts/quality -p "test_v3_migration_*.py" -v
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


## 2026-12-22 follow-up - Chrome InteractiveServer consumer smoke

- On Dev01, the production-published Before/After Server outputs were launched at `http://127.0.0.1:5191/migration-compatibility` and `http://127.0.0.1:5192/migration-compatibility`; both returned HTTP 200.
- Chrome Before (2.x): the named `Live updates` checkbox was found and changed from checked to unchecked through the semantic browser control.
- Chrome After (v3): the named `Live updates` switch was found and pointer-activated. The viewport screenshot before activation showed the switch on; the screenshot after activation showed it off. A subsequent browser diagnostics read returned no console errors or page exceptions.
- The focused Chrome Server pointer smoke now complements the equivalent Edge Server pass. Temporary Server hosts were stopped and the Chrome browser session was closed; no listener remains on ports 5191/5192.
- Remaining browser gap: Chrome WebAssembly consumer execution and complete callback/lifecycle/overlay/keyboard and viewport assertions. The hosted repository component matrix is separate evidence and is not substituted for this OrderDesk consumer test.

## 2026-12-22 follow-up - WASM consumer browser smoke

- Release WASM publishes were produced from `v3/issue-424-migration-path` into temporary directories outside the repository: `C:\Projects\_issue424-clean\before-wasm-final` and `after-wasm-final`. A temporary static host served each `wwwroot` with Blazor framework MIME types and route fallback; `/migration-compatibility` returned HTTP 200 for both outputs. No host files or packages were added to the repository.
- **Edge + WASM:** Before (2.x) exposed the named `Live updates` checkbox initially checked; it was set to unchecked and the semantic snapshot reflected `checked=false`. After (v3) exposed the named `Live updates` switch; pointer activation changed it to off. Browser diagnostics after the v3 interaction were empty.
- **Chrome + WASM:** Before (2.x) exposed the same named checkbox and was set to unchecked. After (v3) exposed the switch and pointer activation changed it from on to off. With the switch focused, pressing Space changed it from off to on; before/after screenshots showed both states. Browser diagnostics returned no console errors or page exceptions.
- **Chrome responsive/theme/RTL:** Both Before and After were viewed at 390x844 with Dark mode and RTL toggled. The root content width was 375px (remaining space is the vertical scrollbar); the snapshot found no visible element extending outside the 390px viewport. Screenshots were inspected in-session. This is a focused horizontal-overflow/layout smoke, not touch testing, pixel-diff, or parity approval.
- These checks complete a **focused four-pair smoke** across Edge/Chrome and WASM/InteractiveServer for the OrderDesk Before/After consumer. They do not prove complete callbacks/events, navigation/history, validation/error paths, overlay dismissal/focus restoration, full keyboard coverage, lifecycle/disposal, all responsive breakpoints, native forced-colors/reduced-motion/assistive technology, or screenshot parity. Browser screenshots from this session are not persisted in the repository.


## 2026-12-22 — latest reproducible Dev01 validation (`fddc4037ad5bbad4d7b782084d452189b056d4c8`)

The task branch was fast-forwarded from MacBook and the consolidated runner was executed on the dedicated Windows Dev01 worktree with its pinned local NuGet feeds (`C:/Projects/_issue424-clean/v2` and `/v3`). Results:

- Before WASM, After WASM, Before InteractiveServer and After InteractiveServer each restored and Release-built with **0 warnings and 0 errors**.
- The five-assembly compiled API audit completed with zero reflection failures: 388 → 399 exported types, 0 removed types, 0 declared public member removals, 11 added types, 91 added effective component parameters, 4 removed inherited Switch parameters and one component-parameter type change.
- Static asset audit reproduced 33 → 42 package asset entries and 105 → 132 endpoints; stylesheet order remained unchanged. The ten named brand theme bundles retain matching hashes for the pinned sample.
- Migration regression tests passed **16/16**; the focused identity/crosswalk ledger suite passed **3/3**. The ledger now contains **129 unique, contiguous IDs (M01–M129)**, with Issue #424 recorded as M129.
- Docs contract: **0 findings**. Skills contract: **8 files, 0 errors**. Dev01 local Markdown links: **675 files**; the MacBook check covered **692 files**. `git diff --check` passed and the Dev01 task worktree remained clean after regeneration.

This validation is reproducible build/API/asset evidence; it does not add browser, native accessibility, pixel-parity, CSS computed-style, full lifecycle or per-record source reconciliation evidence. Exact-head GitHub Actions for `fddc4037` were Documentation Contract **success**, Skill Routing Contract **success**, Baseline Quality Gate **in progress**, and Real Compatibility Browsers **queued** at the observation time. Issue #424 remains In Progress and PR #745 remains Draft.


## 2026-12-22 — lifecycle crosswalk expansion

The migration ledger's positive GitHub lifecycle crosswalk now contains **116 unique record-to-issue/merged-PR rows**: M01-M08, M10, M13-M82, M84-M105 and M108-M119. The new direct mappings for the first 20 records are: M01-M05 and M13-M18 → #428 / PR #554 (2026-10-30); M06 → #432 / PR #562 (2026-11-14); M07 → #434 / PR #564 (2026-11-18); M08 → #435 / PR #565 (2026-11-18); M10 → #417/#418 / PRs #498/#575 (2026-10-11 / 2026-11-29); M19 → #429 / PR #558 (2026-11-04); M20 → #430 / PR #560 (2026-11-08). These PRs were confirmed closed/merged with `bluent-v3` as their base.

M09, M11 and M12 remain cross-cutting planning risks without one direct merged-PR mapping; M83, M106 and M107 are included after direct merged PRs #673, #707 and #709 were verified. This update is lifecycle metadata only and does not replace source/history/API/compatibility review of each M01-M119 entry. Issue #424 remains In Progress and PR #745 remains Draft.


## Portable compiled-API evidence update

The reflection snapshot generator now records each consumer output as a repository-relative path (`samples/Bluent.Migration/Before/...` or `After/...`) instead of embedding the machine-specific Windows checkout root. The API comparison tool enforces the same rule and fails when the reported consumer output is outside the checked-in migration sample. This makes all three retained API JSON files portable between MacBook and Dev01. The refreshed snapshots and exact JSON diff are generated by the consolidated runner on Dev01.


## Expanded API inventory coverage (2026-12-22)

The compiled reflection exporter now captures, for all five compared assemblies:

- exported CLR types, base type, interfaces and public declared members/signatures;
- public type generic-parameter variance/special-constraint flags and concrete generic constraints;
- generic method-parameter flags and constraints;
- exact enum member names and underlying constant values;
- direct and inherited effective Razor `[Parameter]` properties, excluding cascading parameters;
- assembly identities/references and the distinct assembly-version delta.

The comparison normalizes assembly binding version text embedded inside generic signatures, but it does not normalize away semantic type changes. Changed type/method generic constraints, removed enum names and changed enum constants are reported as breaking candidates; an enum-only additive member is reported as an additive candidate. New regression tests cover generic type constraints, generic method constraints, enum additions/removals/constant changes and portable output paths. The current analyzer test suite passes **9/9**; the complete Migration suite passes **21/21**. Parameter default/binding semantics, all Razor tag parsing and runtime/event timing still require separate source/consumer verification; this reflection inventory is not a binary-compatibility certificate.


## 2026-12-22 — enum/API analyzer classification result

The refreshed compiled snapshots identify exactly one enum member-set delta across the five assemblies: `Bluent.UI.Components.BadgeColor` adds `Severe = 8`. Existing `Brand = 0`, `Danger = 1`, `Important = 2`, `Informative = 3`, `Sever = 4`, `Subtle = 5`, `Success = 6` and `Warning = 7` are retained with the same numeric values. The difference is classified **Additive candidate**, not breaking. No generic type constraints or generic method constraints changed; no enum member was removed and no existing enum constant changed.


## Final compiled API regeneration — 2026-12-22 (`fabb1bba`)

The Dev01 runner regenerated both five-assembly reflection snapshots and the comparison using the updated exporter/analyzer. Verified results:

- Consumer output identities are portable repository-relative paths: `samples/Bluent.Migration/Before/bin/Release/net10.0` and `samples/Bluent.Migration/After/bin/Release/net10.0`. No Windows checkout root, user home or temporary worktree path remains in any of the three JSON evidence files.
- **Generic constraints:** 0 type-level changes and 0 generic-method constraint changes across the compared five assemblies.
- **Enum comparison:** one enum type changed: `Bluent.UI.Components.BadgeColor`; 1 member added, 0 removed, 0 numeric constants changed. The single addition is `Severe = 8`; `Sever = 4` and every other old name/value pair remain unchanged. The analyzer classifies this as **Additive candidate**.
- The comparison still reports 388 → 399 exported types (11 added, 0 removed), 0 declared public member removals, 375 added reflected member rows (overlap with the component-parameter inventory), 4 inherited Switch parameters removed, 91 effective parameters added, one component parameter type change, five assembly identity version changes, and one retained obsolete alias.
- Dev01 Release builds of all four Before/After WASM and InteractiveServer consumers passed with **0 warnings and 0 errors each**. Migration tests passed **23/23**, focused Ledger tests **3/3**, Docs contract **0 findings**, Skills contract **8 files / 0 errors**, Markdown links **675 files**, and `git diff --check` passed.

This closes the earlier absolute-path portability defect and improves API-delta classification. It does not turn the reflection report into a binary compatibility certificate; parameter defaults/binding semantics, runtime behavior, CSS parity, native accessibility and complete per-record source reconciliation remain separate gates.


## Published InteractiveServer browser follow-up — Dev01 / Chrome / 2026-12-22

The Before/After migration consumers were **published** from task-branch commit `0dada7c1ad1a50dd10e37c79fa4e57e2f60546a3` into separate temporary output folders outside the repository and then launched from each published working directory. This is intentionally distinct from launching `bin/Release` output: a non-published launch does not load the ASP.NET Core static-web-assets manifest and is not acceptance evidence.

| Check | 2.x Before | v3 After |
| --- | --- | --- |
| `/migration-compatibility` | HTTP 200 | HTTP 200 |
| `/app.css` | HTTP 200; 11,781 bytes | HTTP 200; 11,781 bytes |
| `_content/Bluent.UI/bluent.ui.theme.default.min.css` | HTTP 200; 166,423 bytes | HTTP 200; 166,423 bytes |
| `_content/Bluent.UI/bluent.ui.components.min.css` | HTTP 200; 117,963 bytes | HTTP 200; 215,756 bytes |
| Switch semantics | named `checkbox`, “Live updates” | named `switch`, “Live updates” |
| Switch geometry in the inspected fixture | 56×36px | 56×24px |
| Avatar root semantics | generic container | `img` role |
| Visible element bounds at 320px and 390px | no element exceeded viewport | no element exceeded viewport |

At a 1440px viewport, both pages computed the expected Fluent/Segoe UI body font stack and the same 1440px section width with 20px inline padding. On each version, Chrome pointer activation toggled the named Live updates control from on to off; the captured in-session screenshots showed the changed state. Browser diagnostics after these interactions were empty.

This validates correct Published static-asset delivery, a focused real-browser semantic interaction and a narrow responsive overflow scan for this consumer fixture. The 56×36 checkbox-to-56×24 switch geometry and the Avatar role change are visible v3 differences, not claimed pixel parity. Screenshots were inspected during the session but are not retained as image files in the repository. This is **not** a screenshot pixel-diff, a complete per-component computed-style/cascade audit, exhaustive keyboard/focus/callback/navigation/lifecycle/overlay coverage, additional responsive breakpoints, native Windows Contrast Themes, reduced-motion OS preference, or spoken screen-reader acceptance. The local Edge browser UI could not be opened in this follow-up; Edge coverage must be taken from hosted jobs and the earlier retained Edge evidence, not from this manual Chrome session.


## Component-tag and parameter-contract inventory expansion — 2026-12-22

The compiled reflection exporter now includes a separate `ComponentTags` inventory for every inspected package assembly. It lists each exported, concrete CLR class assignable to `IComponent` with its fully qualified type, namespace, CLR name, candidate tag name and generic status. This is a CLR component-tag **candidate inventory**: it does not resolve consumer `@using` imports, Razor aliases, `_Imports.razor`, namespace collisions or actual markup usage. The analyzer compares additions/removals between the pinned snapshots and reports per-assembly inventories plus totals.

Each direct or inherited effective Razor `[Parameter]` record now includes its declaring type, custom attribute names, `DefaultValueAttribute` constructor metadata, `[EditorRequired]`, required-member metadata, public-setter availability, `init`-only setter state and an `EventCallback` type marker. The fully-qualified property type still contains the generic callback argument, so the exact `EventCallback<T>` signature remains visible. Public interface additions/removals are also compared separately from base-class changes.

**Important boundary:** `DefaultValueAttribute` is metadata, not proof of a C# property initializer or runtime default. Reflection does not evaluate parameter initializers, Razor `@bind` expansion, two-way binding conventions, event timing, JS interop, callback ordering, or lifecycle/disposal behavior. Those require source inspection and real consumer/runtime checks. The analyzer labels parameter-metadata deltas as review candidates rather than asserting compatibility.

Latest regression checkpoint: **26/26 Migration tests**, including **14/14 API analyzer tests**, plus the focused Ledger suite **3/3**. The exporter compiles with `-warnaserror`; Docs contract, Skills contract, Markdown links and the v3 public inventory checks pass. The refreshed component-tag and parameter metadata counts will be recorded from the next Dev01 snapshot run before their values are treated as evidence.


## 2026-12-23 — final normalized public API / component contract comparison (`d5c6a061`)

The latest exporter uses `NullabilityInfoContext` and inspects the actual CLR type tree. It compares only reference-type nodes (including nested reference arguments inside value-type wrappers such as `EventCallback<T>`), classifies read/write directions, and ignores nullable-context declaration scope when the effective type shape is unchanged. Value-type-only properties no longer produce nullable-reference findings. Interface identities are normalized for Bluent assembly binding versions; public interface additions/removals are counted separately.

**Latest compiled comparison (five assemblies, pinned 2.x `dde46873` vs v3 `1b111fd6`):**

| Measure | Result |
| --- | ---: |
| Exported CLR types | 388 → 399 (11 added / 0 removed) |
| Declared public members removed | 0 |
| Effective component parameters added / removed | 91 / 4 |
| Component parameter type changes | 1 (`Switch.LabelPosition`) |
| Candidate component tags | 139 in 2.x / 139 in v3; 0 added / 0 removed |
| Public interface edges added / removed | 11 / 0, across 9 types |
| Reference-nullability changes | 5 widened / 0 narrowed / 0 annotation-only additions/removals / 0 mixed |
| Other parameter metadata records | 4 (Avatar obsolete alias; 3 Switch declaring-type moves) |
| Type / method generic-constraint changes | 0 / 0 |
| Enum difference | 1 additive member: `BadgeColor.Severe = 8`; 0 removed / 0 constant changes |
| Assembly identity versions | 5 changed from 2.0.0.0 to 3.0.0.0 |

The five nullability deltas are precisely `NumericField<TValue>.ParsingErrorMessage`, `MinimumErrorMessage`, `MaximumErrorMessage`, `OverflowErrorMessage`, and `MdiTab.Parameters`' second generic argument (`object` → `object?`). The NumericField v2 properties had hard-coded English initializers; in v3 they are nullable with a localized resource fallback when null. MdiTab retains the same dictionary CLR shape and now documents that dictionary values may be null. These are source-level nullable annotation widenings, not a runtime CLR type replacement.

The 11 additive interface edges are: `Checkbox<TValue>` → `IAsyncDisposable`; `Containers` → `IDisposable`; `MaskedField`, `MediaQuery`, `NumericField<TValue>`, `PropertyEditor`, `TextField` → `IAsyncDisposable`; `DrawingCanvas` and its derived `Diagram` → `IDisposable` + `IAsyncDisposable`. No public interface was removed. Source review confirms cleanup paths: JS module/listener disposal, the Containers host lease, PropertyEditor command-manager unsubscription, and DrawingCanvas viewport interop disposal. Existing focused tests directly assert lifecycle behavior for Checkbox, Containers, MediaQuery, DrawingCanvas and Diagram; the other implementations were inspected in source but are not claimed as individually covered by dedicated disposal tests.

**Reproducibility on Dev01:** the consolidated runner restored and Release-built all four Before/After WASM and InteractiveServer consumers with **0 warnings and 0 errors each**; five assemblies reflected with zero failures; asset audit reproduced **33 → 42 assets**, **105 → 132 endpoints**, stylesheet order unchanged. The Python Migration suite passed **32/32** (including **20/20 API analyzer tests**); the focused Ledger suite passed **3/3**. The three refreshed API JSON files use repository-relative paths only; no workstation or temporary root appears in them.

This materially completes the compiled type/tag/parameter/interface/nullability inventory for the pinned sample. It does **not** close source initializer and `@bind`/runtime behavior for every M01–M119 row, the full Razor import/alias resolution inventory, exhaustive lifecycle/callback/navigation/overlay browser tests, CSS computed-style/pixel parity, native forced-colors/reduced-motion/spoken AT, or the DRAFT Penpot #424 design parity gate.


## Penpot source/render verification — 2026-12-23

The canonical editable design was inspected in Penpot itself: file `Bluent v3 Design System` (`b64f6665-c9ab-80b5-8009-c4ac99d9d000`), page `03 · Quality & migration` (`07c521b9-e441-80bd-8008-c4ad87df93c3`), board `#424 · Consumer migration path & evidence gates · DRAFT` (`59611a4e-fe50-805d-8009-22c898bce67a`). The board contains five migration phases, classification rules, four audit domains (Public C#/Razor; CSS/Theme; Runtime/Interop; Packaging/Assets), Consumer Validation, Rollback & Safety and the scope boundary.

A genuine Penpot rendering defect was found: the `Eyebrow` and `Title` shape getters returned the intended text, but SVG/PNG exports still contained stale text (`18-family Fluent parity audit`). The two text shapes were re-authored in the Penpot document by writing a temporary suffix, awaiting layout, then restoring the intended wording and awaiting layout again. Final exported board SVG verification now reports **0** stale-title occurrences, **1** `A verifiable 2.x → 3.x consumer migration` title and **1** current Issue #424 eyebrow. The final exported PNG was visually inspected and shows the corrected title/eyebrow while retaining all phase cards and audit/validation/rollback panels.

The board remains explicitly **DRAFT**. This agent-performed source/render correction does not constitute independent human designer approval, implementation pixel-diff acceptance or native accessibility sign-off. The PNG was inspected in-session but is not stored as a repository image artifact.

## 2026-12-23 — Button migration source audit slice

The delegated source review now covers the Button migration rows **M01–M05 and M13–M18** against the pinned 2.x source (`dde46873cbc5cd388b91e73bfa7ef199267e0136`) and the v3 integration source (`1b111fd666d3b0e6ed73decfa91a54a8b63ec9b6`). The existing 20 direct Button parameter names and the three baseline enums (6 appearances, 3 sizes, 3 shapes) are preserved. The deliberate migrations are documented: native disabled-button semantics for disabled `Href`; conditional `aria-pressed`; managed menu relationships; decorative Button-owned icons; `dir="auto"` text; and `:focus-visible` styling. The detailed row-by-row source findings and test evidence are in [the AI review record](../../reviews/issue-424.md#2026-12-23--button-migration-source-audit-slice-m01m05-m13m18).

MacBook revalidation: Button API baseline **0 errors**, `ButtonToggleSemanticsTests` **11/11**, and Fluent compatibility contract **4/4**. Historical Button browser results are cross-referenced, with an explicit correction that the old 208/208 MenuList matrix predates #462's change to keep disabled items in the focus sequence while blocking activation; current evidence for that behavior is in `issue-462` and `issue-517`. This is a completed source-review slice only. Button pixel parity, zoom/touch target breadth, full CSS cascade acceptance and the wider M06–M129 migration audit remain open; Issue #424 remains In progress.

## 2026-12-23 — TextField / Checkbox / Switch source audit slice

Source review now covers **M06–M08** in addition to the earlier Button slice. TextField retains its six direct parameters and InputBase binding; its existing transform sequence is preserved while caret/selection mapping, native validation state and async JS teardown are verified. Checkbox retains its seven direct parameters, `bool`/`bool?` support and `Toggle()`; native Mixed synchronization and accessible required-marker behavior are additive. Switch was a meaningful exception: v2 inherited Checkbox<bool>, while v3 is standalone. The compiled API diff confirms four inherited Switch parameter removals and a `LabelPosition` type change; source inspection additionally confirms inherited `Toggle()` is lost. The ledger M08 entry is corrected with explicit migration guidance (stable label, `SwitchLabelPosition`, bool binding, no Checkbox-only shape/size/state parameters).

Audit-run verification: TextField guard + negative tests **51/51**; Switch guard + negative tests **20/20**; combined focused .NET TextField/Checkbox/Switch semantics/value-pipeline tests **51/51**. Retained browser evidence: TextField **100/100** across four browser/render-mode cells, Checkbox **88/88** (22 per cell), Switch **108/108** (27 per cell). TextField also retains Windows High Contrast and native Persian keyboard evidence; none of these establish spoken screen-reader output or composition-based IME acceptance. Switch forced-colors is browser-emulated, not native OS contrast evidence. Details and exact scope boundaries are in the [AI review record](../../reviews/issue-424.md#2026-12-23--textfield-checkbox-and-switch-migration-source-audit-m06m08).


## 2026-12-23 — Typography/theme audit slice (M09–M10)

- **M09 interim source contract:** same 17 typography variables in all 20 brand/mode themes; Segoe UI-first system stack retained; no new body-text fonts. `check_v3_typography_source_contract.py`, `audit_v3_system_font_continuity.py`, and `test_v3_system_font_continuity.py` pass (7/7). The actual Persian fallback sample differs by render mode (Tahoma in WASM, Segoe UI in published InteractiveServer), so optical glyph, OS IME composition and cross-platform metrics remain open.
- **M10 theme assets:** all ten theme bundles are byte/hash-identical between the paired v2/v3 consumers (166,423 bytes each); stylesheet order unchanged. Shared components CSS is 117,963 bytes → 215,756 bytes and is not byte-identical. The #418 opt-in token bridge validates 46 logical color roles × 20 themes; foundation validates 1,920 source values; 40 Dark foreground candidates meet the bounded 4.6:1 check on opaque `#292929`.
- **Detached surfaces:** Dialog and Drawer receive immutable `PortalThemeScope` on their wrappers; Popover uses live nearest-owner theme scope. New Dialog renderer test plus existing PortalThemeScope/Dialog/Drawer suite passes **63/63**.
- **Reduced motion:** supersedes the older October 0.25s report. Chrome/Edge × WASM/production-published InteractiveServer all show real Overlay normal 0.25s, reduce 0s, restored 0.25s; Popover CSS bundle gate **34/34**.
- The full source audit, file pins, remaining gaps and non-claims are in the [Issue #424 review record](../../reviews/issue-424.md#2026-12-23--typography-and-theme-migration-audit-m09m10). Theme/cascade pixel parity across all components and human Penpot approval remain open.


## 2026-12-23 — Responsive / advanced-component migration evidence (M11–M12)

- **M11 responsive examples:** ActionCard **64/64** Chrome/Edge × WASM/production Server with 320px LTR/RTL and native Windows Contrast **8/8**; MediaQuery **63/63** production Chrome Server/WASM across 17 widths and six thresholds; Chart **43/43** local Edge/WASM with 320px, RTL and a responsive canvas, plus separate 200%/400% CSS text/site-zoom probes; DrawingCanvas Fit **12/12** Edge/WASM at 1440/390/320px, RTL and resize; DataGrid **80/80** Chrome/Edge × WASM/production Server including 320px and RTL navigation. Per-component limits are described in the review record.
- **M12 advanced components:** retain `Bluent.UI.Charts` and `Bluent.UI.Diagrams` as domain-specific packages, not candidates for deletion due to lack of a direct Fluent equivalent. Chart composition retains its semantic HTML data alternative and independent SVG Gauge; Diagram retains its model/canvas/geometry/tool ownership. Chart composition #486 **43/43**, Chart Title #533 **11/11 Server + 42/42 WASM**, DrawingCanvas Fit #503 **12/12**. These historical child records do not substitute for each component API/lifecycle migration row.
- Exact scope boundaries: the Chart full Server compatibility fixture has a separately documented unrelated TextField binding assertion failure, so this record does not claim a green Chart Server matrix. DrawingCanvas browser checks are Edge/WASM only. Images are not pixel-diffed against a controlled baseline; no spoken AT/human designer sign-off is inferred.
- Detailed mapping and residuals: [Issue #424 review record](../../reviews/issue-424.md#2026-12-23--responsive-and-advanced-component-migration-audit-m11m12).


## 2026-12-23 — DataGrid / Tree API audit slice (M63–M64, M83, M89)

- **DataGrid root M63:** three direct parameters and `RefreshAsync()` retained. Compiled diff adds only the JS-dispatched `HandleGridKeyDownAsync` callback at root; do not document it as a consumer command. Internal Row/Cell CLR exports and their additive render-coordination parameters are not supported public child components. #474 renderer **13/13**, retained post-bundle rebuild browser matrix **52/52**.
- **DataGridColumn M83:** four additive component params `Frozen`, `Sortable`, `SortDirection`, `OnSort`; legacy `Freezed` kept; additive enum None/Ascending/Descending. PR #673 merged to `bluent-v3`. Sorting remains opt-in and provider-owned.
- **Tree M64:** zero compiled CLR API deltas for Tree/TreeItem/TreeCheckboxMode; source signatures and checkbox enum values retained. Main migration is ARIA tree hierarchy, single roving Tab stop, RTL keyboard/type-ahead, non-conflated focus/checked state, native link behavior, DnD and focus/disposal lifecycle. Renderer **8/8**, retained four-cell browser matrix **98/98**.
- **TreeItem M89:** zero compiled API deltas; all 16 direct parameters/cascades and read-only Items contract retained. Renderer **8/8**, child-route browser matrix **70/70** Chrome/Edge × WASM/production Server. New route is additive discoverability, not an independent navigation model.
- Native spoken AT remains unverified for Tree/TreeItem; DataGrid's Windows High Contrast was a manual visual check but has no spoken transcript or pixel-diff. See the [Issue #424 review record](../../reviews/issue-424.md#2026-12-23--datagrid--tree-public-api-and-runtime-migration-audit-m63m64-m83-m89).


## 2026-12-23 — API analyzer BaseType normalization correction

The BaseType comparator now normalizes assembly-version metadata within generic base identities before comparing them. Seven spurious 2.0.0.0→3.0.0.0 breaking candidates (LexPath, PopoverContainer, TooltipContainer and four Diagram tools) disappeared. The regenerated summary exposes `baseTypeChanges = 1` (real Switch inheritance change) and `breakingCandidates = 6` (all six are Switch migration records); the separate five assembly identity/version changes are retained. The new regression verifies both false-positive suppression and detection of a genuine base-class replacement. Analyzer tests **21/21**. Details: [review record](../../reviews/issue-424.md#2026-12-23--api-analyzer-base-type-identity-normalization-correction).


## 2026-12-23 — Form component API audit (M21–M22, M24–M30)

- **No compiled public API delta:** Link, RadioGroup/Radio, SelectField, TimeField and OtpField. OtpField already implemented `IAsyncDisposable` on the 2.x baseline; its v3 JS lifecycle repair is not a new API member.
- **Nullable/lifecycle:** NumericField widens four error-message component parameter metadata contracts to nullable and adds `IAsyncDisposable`; MaskedField adds `IAsyncDisposable`. MaskedField's actual consumer migration is binding timing: legacy effective `oninput` → v3 inherited `onchange` by default; set `BindValueEvent="oninput"` to retain per-keystroke updates.
- **Additive controls:** Slider has seven new direct parameters plus `SliderSize` (Medium/Small); RangeSlider has ten new direct parameters. Existing Min/Max/Value/ValueChanged/ThumbSize or ValueRange payload members remain. Their reflected `DisposeAsync` overrides release owned JS/listener resources; the disposal capability is inherited from the common base and is not a new app-level call pattern.
- Current-source focused test selection: **182/182** Release on MacBook and Dev01. Migration API analyzer suite **21/21** on Dev01. Separate component evidence stays scoped to its exact historical source/host: NumericField 160/160 browser, TimeField 84/84, OtpField 84/84, Slider 92/92, RangeSlider 84/84, plus component-specific native OS/AT reports where recorded. These historical results are not misrepresented as fresh runs on this Issue #424 head.
- Detailed source classifications and residual gates: [Issue #424 review record](../../reviews/issue-424.md#2026-12-23--form-controls-and-value-interaction-api-audit-m21m22-m24m30).


## 2026-12-23 — Badge / Avatar / Tag / Spinner / Skeleton API audit (M32–M36)

- **Badge:** no new component parameter; `BadgeColor.Severe = 8` is additive; existing `Sever = 4` remains unchanged. Browser 60/60.
- **Avatar:** adds correctly spelled `InitialsSeparator`; deprecated `InitialsSeperator` remains a parameter and is fallback when new spelling is null. Browser 80/80.
- **Tag:** adds exactly `DismissButtonAriaLabel : string?`; other direct signatures/callbacks remain. Browser 112/112.
- **Spinner:** no compiled API delta; labelled status vs unlabelled decorative semantics and CSS motion/forced-colors handling only. Browser 48/48.
- **Skeleton:** adds `Animation : SkeletonAnimation` (`Wave`, `Pulse`, `None`, default Wave); shape and CSS-owned sizing remain. Browser 64/64.
- Current-source renderer tests: **51/51** on MacBook and Dev01. Browser reports are retained task-level historical evidence, not fresh runs on this aggregate SHA. Native OS contrast/spoken AT and pixel-diff limitations remain explicit.
- Detailed source classifications and evidence boundaries: [Issue #424 review record](../../reviews/issue-424.md#2026-12-23--badge-avatar-tag-spinner-and-skeleton-api-audit-m32m36).


## 2026-12-23 — ButtonGroup / Card / ProgressBar API audit (M37–M39)

- **M37 ButtonGroup:** no compiled API delta (one `ChildContent` parameter unchanged); root `role=group` is additive, child-native focus remains sequential. Current renderer **3/3**, retained four-cell browser matrix **96/96**.
- **M38 Card:** eight direct params, base/member/enum and effective nullable contracts unchanged. Raw `NullableContextAttribute` encoding differs but `ChildContent` and `Href` remain nullable in both. Behavior changes include root semantic mode, Enter/Space action, disabled non-activation and whitespace-only Href becoming absent (`IsNullOrWhiteSpace`). Current renderer **18/18**, retained browser **96/96**.
- **M39 ProgressBar:** same six direct parameters/enums; Icon referenced assembly version normalizes to the same identity. Additive ARIA/range semantics, edge-case numeric clamp, RTL, reduced-motion and browser-emulated forced-colors only. Current renderer **17/17**, retained browser **48/48**.
- Browser runs are retained issue evidence, not fresh aggregate #424 runs. No native OS contrast, spoken AT or pixel-diff claim for this slice. PRs #589/#591/#587 and Issues #451/#452/#449 are closed/merged into the unreleased `bluent-v3` line (2026-12-05); canonical docs and Card task Skill now say so.
- Detailed source classifications and evidence boundaries: [Issue #424 review record](../../reviews/issue-424.md#2026-12-23--buttongroup-card-and-progressbar-apisemantics-audit-m37m39).


## 2026-12-23 — Spacer / Stack audit slice (M40–M41)

- **Spacer:** zero compiled API delta; one empty div.flex-fill, no role/ARIA/focus/child content/JS contract. Added the first dedicated current-source Renderer tests: **2/2** for root and inherited attribute forwarding. Spacer source guards **4/4**. Retained issue browser evidence remains Chrome WASM desktop/mobile Light/LTR and Dark/RTL plus production InteractiveServer hydration; not a fresh aggregate four-browser run.
- **Stack:** exactly two additive nullable direct parameters, HorizontalGap and VerticalGap; previous eight parameters and all inherited Tooltip/common members remain. Reflection getter/setter/property repetitions are not separate parameters. Current renderer **11/11**, Stack source contract **6/6**. HorizontalGap => column-gap; VerticalGap => row-gap; null leaves existing consumer gap utilities alone.
- PR #592/#454 and PR #595/#455 plus docs PR #596 are merged/closed in the unreleased v3 integration line (2026-12-05). Stable NuGet release remains separate. Native OS/AT, Edge and controlled pixel-diff are not claimed.
- Detailed API classification and residuals: [Issue #424 review record](../../reviews/issue-424.md#2026-12-23--spacer-and-stack-apilayout-audit-m40m41).


## 2026-12-23 — ActionCard native action/disclosure audit (M42)

- Current-source Release ActionCard renderer selection on Dev01: **8/8**. The M42 API surface retains its existing parameter names/types; the material migration is native action/link/disclosure DOM, Href precedence, `DeferredLoading` retain-after-first-open lifecycle, native disabled semantics and independent HeaderAction.
- The original #453 task evidence is explicitly historical: **64/64** Chrome/Edge × WebAssembly/production InteractiveServer assertions; **8/8** native Windows Contrast checks; 20 PNG integrity-checked captures; 13 hosted workflows passed on PR head `c7310e0728870470a4a342a7d4760c7eebf02f1c`. PR #594 merged to `bluent-v3` as `1e52484e67b6b9f9ba03d0f5850c81d20dd86726`; Issue #453 closed 2026-12-05.
- No spoken Narrator/NVDA/VoiceOver result, independent human design signature, pixel-diff or blanket WCAG certification is claimed. See the [Issue #424 review record](../../reviews/issue-424.md#2026-12-23--actioncard-native-actiondisclosure-migration-audit-m42).


## 2026-12-23 — Tooltip lifecycle and pointer continuity audit (M43)

- Current-source Dev01 regression selection: Tooltip surface/serialization **10/10**; Tooltip + ordinary Popover regression group **17/17**. The base component re-registers on parameter changes, removes on content removal and disposes its registered tooltip; the shared JS lifecycle preserves caller `aria-describedby` tokens and clears per-trigger listeners/timers.
- Historical #456 evidence: Chrome/Edge × WebAssembly/production InteractiveServer **76/76**; Tooltip-specific HtmlRenderer/serialization **4/4**; Release build 0 warnings/errors; full tests **466/466**; hosted CI **13 workflows / 56 check runs** on PR head `053e71612d3cc112fd30a2350edc2385e5dcdce7`. PR #598 merged as `bb154bb662b3d21fa8136f9e78faa5b8149795cc`, Issue #456 closed 2026-12-05.
- Native Windows Contrast Themes, spoken AT, independent human design sign-off, pixel-diff and blanket WCAG certification are not claimed. The Figma artifact is the documented fallback because Penpot was unavailable. See the [Issue #424 review record](../../reviews/issue-424.md#2026-12-23--tooltip-lifecycle-and-pointer-continuity-migration-audit-m43).


## 2026-12-23 — Popover detached-surface migration audit (M44)

- Current-source Dev01 Popover contract/regression selection: **7/7**. It covers the corrected missing-service diagnostic (`IPopoverService`), generic role/name contract, opt-in trigger disclosure state and parent parameter changes refreshing the detached surface. Popover owner methods and container JS/service disposal were inspected in the current source.
- Historical #457 exact task evidence: Release build **0 warnings / 0 errors**, full Release tests **467/467**, focused Popover tests **9/9**, browser matrix **394/394** (Chrome/Edge WASM 114 each; Chrome/Edge production InteractiveServer 83 each), verifier **394/394**, 18 PNGs, no runtime errors; exact-head hosted CI **56/56** on `fe618a0116189b5652363e7822183de8bbb61678`. Real detached-surface Light/Dark/Light propagation, native Windows High Contrast Black/White and spoken NVDA checks were completed. PR #599 merged as `784738166eae915f7dc1a34c0e3f76a914355694`; Issue #457 closed 2026-12-06.
- AT boundary: NVDA was run; Narrator and VoiceOver were not. No pixel-diff or blanket WCAG certification is claimed, and the historical browser matrix is not a fresh #424 run. See the [Issue #424 review record](../../reviews/issue-424.md#2026-12-23--popover-detached-surface-and-ownership-migration-audit-m44).


## 2026-12-23 — Overlay theme and click propagation audit (M45)

- Current-source Dev01 `OverlayRenderSemanticsTests` **3/3** and Overlay source contract **6/6**. Direct parameters remain `ChildContent` and `OnClick`; root-level click handling uses normal DOM bubbling and nested surfaces own `@onclick:stopPropagation`. The component itself owns no role, modal, focus, Escape or JS interop contract.
- `--colorBackgroundOverlay` remains the only backdrop color token: Light black-alpha 40, Dark black-alpha 50. Light visual value is unchanged; Dark moves to 50% black. Fixed viewport/z-index/fade and reduced-motion rules are retained.
- Historical #458 validation: Release builds with warnings-as-errors and Sass build passed; Chrome/WASM **21/21**; exact PR-head hosted CI **10/10 workflows**. Targeted High Contrast screenshot and NVDA MessageBox-launcher transcript have limited scope; no focus-return claim from NVDA, cross-reader or pixel-diff certification. PR #602 merged as `e207d22d73e1bf8f76d9635eb1d242ee8e0db2ac`; Issue #458 closed 2026-12-06. Drawer keyboard/modal follow-up was separately completed in #460 / PR #608.
- See the [Issue #424 review record](../../reviews/issue-424.md#2026-12-23--overlay-scrim-token-and-click-bubbling-migration-audit-m45).


## 2026-12-23 — Menu root trigger/surface audit (M46)

- Current-source Dev01 `MenuRenderSemanticsTests` **5/5**. Menu root remains exactly three parameters (Trigger, Items, Placement=Bottom); the host uses display:contents and forwards root identity/attributes; accessible names route to the sole MenuList `role=menu`; Bluent Button triggers receive the shared Popover disclosure state.
- Historical #461 task evidence: Release build **0 warnings / 0 errors**, full tests **475/475**, Popover bundle **26/26**, interaction primitives **36/36**, root browser probe 40/40 on each documented Chrome/WASM, Chrome/Server and Windows Edge/Server session, hosted matrix **4/4**, exact hosted CI **59/59**. Shared Popover and Button-managed menu regressions also passed. PR #601 merged as `c8d636857894ab68b8f8a72a5a3e4250fdac31d7`; Issue #461 closed 2026-12-07.
- Native HCT and spoken AT were not verified; UI Automation attempt was inconclusive. The Figma fallback is delegated acceptance, not independent human signature/pixel-diff. MenuList #462 and MenuItem #517 are separate ownership scopes. See the [Issue #424 review record](../../reviews/issue-424.md#2026-12-23--menu-root-trigger-and-detached-surface-migration-audit-m46).


## 2026-12-23 — Dialog opt-in accessibility and lifecycle audit (M47)

- Current-source Dev01 `DialogContainerTests` **18/18**. Legacy unnamed/no-keyboard defaults remain; named-modal keyboard and initial-focus options validate explicit requirements; lifecycle covers stack composition, nested animation isolation, one-time close completion, host disposal, theme scope and return-focus opt-in.
- Historical #459 task evidence: Release tests **476/476**, warning-as-error builds **0 warnings / 0 errors**, public inventory **66/66**, four browser cells × 31 assertions (124 total), exact CI **13/13 workflows / 36/36 compatibility jobs**. Windows 11 High Contrast Black reached 16.29:1 with a named modal; six keyboard events were DevTools-injected; Narrator Speech Recap was partial, NVDA/VoiceOver unverified. PR #604 merged as `832278366c06a4220aa40ce784ace1bd71d48d2a`; Issue #459 closed 2026-12-07.
- No physical keyboard test, full spoken-reader acceptance, independent human design signature, pixel-diff or blanket WCAG certification is claimed. See the [Issue #424 review record](../../reviews/issue-424.md#2026-12-23--dialog-opt-in-semantics-and-lifecycle-migration-audit-m47).


## 2026-12-23 — Drawer modal, focus and layout audit (M48)

- Current-source Dev01 Drawer/DrawerContent renderer and container tests: **15/15**. Drawer modal keyboard mode requires named modal without responsive Breakpoint; initial and return focus are explicit; DrawerContainer completes every outstanding service result on host disposal and prevents stale focus restoration when a new Drawer opens.
- Historical #460 exact task evidence: focused renderer **11/11**, full Release tests **487/487**, Release build 0 warnings/errors, API contract 18/18, Demo host Debug 0 warnings/errors, exact hosted CI **11/11 workflows / 30/30 compatibility jobs**. Chrome WASM smoke included nested Drawer, Popover Escape priority, Dark/RTL and modal Tab/Shift+Tab wrap / Escape focus return. PR #608 merged as `450ab42cae662a43c46230be8d8afa68acafaea1`; Issue #460 closed 2026-12-07.
- Page 77 and three boards AI REVIEWED · DESIGN ACCEPTED by delegated review; no independent human sign-off/pixel-diff. Native High Contrast, spoken AT and Edge manual keyboard run not claimed. See the [Issue #424 review record](../../reviews/issue-424.md#2026-12-23--drawer-modal-opt-in-focus-restoration-and-layout-migration-audit-m48).


## 2026-12-23 — DropdownSelect value synchronization and listbox composition audit (M49)

- Current-source Dev01 `DropdownSelectRenderSemanticsTests`: **10/10**. Beyond trigger/Tag/clear semantics, caller naming, Persian clear labels and exact direct API, the current selection checks parent-controlled multi-value hydration/provider replacement, stale unresolved scalar values, multi-select scalar-sync isolation and cancellation of superseded virtualized item requests.
- Retained #463 task evidence: original renderer **7/7**, Release build 0 warnings/errors, full Release **494/494**, Popover JS **28/28**, foundation **5/5**, four-browser/render-mode matrix **208/208**, shared Menu regression **160/160**, native Windows High Contrast Black/White **38/38 each**, NVDA **39/39 in two consecutive runs** with 13 utterances and 5/5 required announcements. Exact-head CI: implementation/evidence head **14/14 workflows / 36/36 compatibility jobs**; final docs-sync head **14/14 workflows**.
- PR #610 merged as `4ab6b03347a36cff769e13fb2e6305a8dce02e4b`; Issue #463 closed as completed and Project #5 Done on 2026-12-08. v3 package remains unreleased. Narrator/VoiceOver, hardware keyboard, exhaustive viewport permutations, independent human design signature and pixel-diff remain unclaimed. See the [Issue #424 review record](../../reviews/issue-424.md#2026-12-23--dropdownselect-value-synchronization-and-listbox-composition-audit-m49).


## 2026-12-23 — MenuList command-list migration audit (M50)

- Current-source Dev01 Menu + MenuList renderer selection **9/9** (Menu 5/5; MenuList 4/4). MenuList remains ChildContent-only and renders one named semantic `role=menu`; caller role is overridden, labelledby takes precedence, and caller attributes/child order/disabled state are preserved.
- Final #462 evidence: full Release **498/498**, build 0 warnings/errors, focused tests 5/5 + 4/4, Popover JS 32/32, foundation 8/8; Chrome/Edge × Server/WASM MenuList **304/304**, real consumers **96/96**, nested submenu viewport **60/60** with zero horizontal overflow at 320/390/1200 LTR/RTL, shared Popover + DropdownSelect matrix **208/208**, native Windows High Contrast White **40/40**, Chromium Forced Colors **40/40**, exact hosted CI **14/14 workflows**.
- Initial Edge/WASM run failed a disclosure assertion, then same-head rerun passed the full four-cell matrix. The old 390px submenu overflow is resolved in final 60/60 viewport data. Native spoken AT, HCT Black, independent human design signature and pixel-diff remain unclaimed.
- PR #607 was superseded; replacement PR #611 merged as `d68c3335449bc3fa793ee9c1ed28f0497bf6fe0f`; Issue #462 closed as completed on 2026-12-09. Its body retains stale #607/Draft and unchecked-list text; see the [M50 review note](../../reviews/issue-424.md#2026-12-23--menulist-direct-child-navigation-and-command-list-migration-audit-m50).


## 2026-12-23 — MenuItem disabled activation and submenu audit (M51)

- Current-source Dev01 Menu family renderer selection **20/20** (Menu 5/5, MenuList 4/4, MenuItem 7/7, MenuItemGroup 4/4). MenuItem keeps seven direct parameters; enabled Href is native anchor with one callback after surface close; disabled leaf/submenu cannot activate; Checked is visual-only and Data passthrough remains.
- Retained #517 evidence: full Release **505/505**, warning-as-error builds 0 warnings/errors, Popover bundle 32/32, foundation 8/8, Chrome/Edge × Debug WASM/production InteractiveServer **108/108**, exact-head hosted CI **13/13 workflows** on `c21089ad44355f5ff191f5f4824a6ae86fb058dc`.
- PR #612 merged as `ce77f1eab84f202693ad9dc4a7dec5cf4077dd49`; Issue #517 metadata closed/completed. The issue body retains stale Backlog/DRAFT/pending wording. No Project #5 card status is asserted. Native Windows contrast/spoken AT, independent third-party designer sign-off and pixel-diff remain unclaimed. See the [Issue #424 review record](../../reviews/issue-424.md#2026-12-23--menuitem-disabled-activation-native-link-and-submenu-migration-audit-m51).

## 2026-12-23 — DropdownList source/API and lifecycle audit (M52)

- No public parameter/event/enum migration: the existing DropdownList consumer API is retained.
- Current-source Dev01 Release renderer tests: **10/10 passed**.
- Controlled scalar Value synchronization now avoids stale or mismatched provider results; virtualized active-item lookup is latest-wins and cancellation-aware across navigation, filtering and disposal.
- Existing multi-value hydration remains owned by #463; #464 adds regression coverage without duplicating the implementation.
- Retained #464 Chrome/Edge × WebAssembly/production InteractiveServer evidence: **62/62**; implementation-head hosted CI: **63/63**.
- Native OS contrast/spoken AT, independent human design sign-off and pixel-diff are not claimed. Detailed classifications and boundaries: [Issue #424 AI review record](../../reviews/issue-424.md#2026-12-23--dropdownlist-provider-synchronization-and-active-item-lifecycle-audit-m52).

## 2026-12-23 — Breadcrumb root + child migration audit (M53–M54)

- Breadcrumb root and BreadcrumbItem child preserve their intended separate ownership and existing public APIs; no custom route/keyboard/overflow API is introduced.
- Current-source Dev01 combined Release renderer tests: **14/14 passed**.
- Retained integrated #467/#511 Chrome/Edge × WASM/production InteractiveServer matrix: **68/68**; separate native Windows High Contrast run: **17/17**.
- Native spoken AT, pixel-diff and blanket WCAG certification are not claimed. Detailed API, semantics and ownership findings: [Issue #424 AI review record](../../reviews/issue-424.md#2026-12-23--breadcrumb-root-and-breadcrumbitem-migration-audit-m53m54).

## 2026-12-23 — TabList / NavList / List / Accordion / MessageBar / Toast audit (M55–M60)

- Six task PRs were verified merged into the unreleased `bluent-v3` branch: #615, #619, #618, #621, #622 and #623. This is migration/API traceability for #424; retained component-task browser and native accessibility results are not described as a fresh #424 aggregate run.
- Current-source Dev01 Release Renderer selection for all six families: **66/66 passed**, 0 failed, 0 skipped.
- API deltas in this slice: TabList, NavList, List (#468) and Toast preserve their component-specific public API; Accordion adds only `AccordionPanel.HeadingLevel`; MessageBar adds only nullable `DismissButtonLabel` (with English/Persian fallback). Later `ListItem.Size`/`Appearance` (#524) and `AccordionPanel.Disabled` (#507) are separate follow-ups, not M57/M58 changes.
- Retained task-specific evidence includes TabList 35/35 Chrome/WASM and 35/35 each native High Contrast Black/White plus NVDA speech transcript; NavList 19/19 Chrome/WASM and 13/13 macOS keyboard events; List 4/4 Chrome/Edge × WASM/production Server browser cells, native High Contrast White/AT 7/7 and 200% zoom 7/7; Accordion 88/88 browser, native contrast 16/16 and NVDA 8/8; MessageBar Chrome/Edge Server 11/11 each and native High Contrast Black 9/9; Toast exact-head CI 43/43 jobs and NVDA 15/15. Limitations remain per task; see the detailed AI review record.
- Design provenance is recorded against the owned Bluent v3 Penpot Page 44 for TabList and approved Figma fallback boards for NavList, List, Accordion, MessageBar and Toast. These are delegated AI engineering design reviews, not independent human designer signatures or pixel-diff certification.
- Migration conclusion: no public API removal identified in this slice; main deltas are behavior/semantics and the two explicit additive parameters. Native AT/browser evidence is historical and bounded by the specific task reports; no blanket WCAG claim is made.
- Detailed classifications, exact merge commits/SHAs, behavior ownership, limitations and evidence provenance: [Issue #424 AI review record](../../reviews/issue-424.md#2026-12-23--tablist-navlist-list-accordion-messagebar-and-toast-migration-audit-m55m60).

## 2026-12-23 — Overflow / Toolbar audit (M61–M62)

- PR #625 (Overflow) and PR #628 (Toolbar) are confirmed merged into the unreleased `bluent-v3` branch; their exact task heads passed 10/10 and 14/14 GitHub workflows respectively (60/60 and 68/68 check runs).
- Current-source Dev01 Release Renderer selection: **34/34 passed**; Overflow lifecycle source contract: **5/5 passed**. TypeScript ESM/global build, Sass build and shipped JS/CSS parity checks passed. Sass emitted existing Bootstrap/Sass deprecation warnings. Script workspace dependency audit returned 10 advisories (including 1 critical); no dependency upgrades were applied.
- No direct public API delta for Overflow or Toolbar in these ledger rows. Overflow remains an abstract base with `ChildContent` and `Orientation`; Toolbar retains the existing host/item contract. Later `ToolbarButton.Size` (#522/M91) and `ToolbarDivider` work (#529/M102) are distinct subsequent changes, not M62 additions.
- Overflow task-specific browser evidence: Chrome/Edge × Debug WASM/production InteractiveServer, 24/24 per cell (96/96), horizontal LTR only. Toolbar task-specific browser evidence: Chrome/Edge × WASM/production InteractiveServer, 98/98 plus MenuList consumer 116/116. These are retained task-head results, not a fresh #424 browser run.
- Design provenance: Overflow Figma boards 413:204 / 413:236 / 413:268; Toolbar boards 449:260 / 449:301 / 449:378, in the owned Bluent v3 Design System fallback. These are delegated AI design reviews, not independent human signatures or pixel-diff certification.
- Limitations: no direct vertical/RTL Overflow geometry matrix; no native OS Contrast Themes/spoken AT or pixel-diff certification claimed for these task rows. See detailed AI review for the individual boundaries.
- Detailed source classifications, lifecycle/keyboard ownership, exact merge commits/task SHAs, CSS finding/remediation and current local validation: [Issue #424 review record](../../reviews/issue-424.md#2026-12-23--overflow-and-toolbar-migration-audit-m61m62).

## 2026-12-23 — DataPager / DataList migration audit (M65–M66)

- M65 DataPager PR #631 and M66 DataList PRs #633 / #636 are confirmed merged into the unreleased `bluent-v3` integration branch. Exact final task heads and CI: DataPager `1bbfdbfa711deb2a7c9907197238a77ce5d9f198` 13/13 workflows; DataList implementation `cbab0ea0442cf870fa09a52a7a0d60743bb7317b` 12/12; DataList acceptance evidence `9f2de5669a0e803b3ddf063c2ef1c97360b84207` 9/9.
- Current-source Dev01 Release Renderer tests for DataPager + DataList: **29/29 passed**, 0 failed, 0 skipped.
- DataPager preserves all 18 direct parameters. DataList introduces no new direct public parameter or new refresh/disposal API; it preserves `RefreshDataAsync()`, inherited `ItemsList.SelectionMode` / `SelectedItemsChanged`, provider cancellation/range semantics and the mutable `SelectedData` compatibility contract.
- DataPager's retained Windows browser matrix is Chrome/Edge × WASM/production Server, 23/23 each (92/92) and generic browser compatibility 4/4. DataList retains production Chrome/Edge Server 18/18 each (36/36), native Windows High Contrast Black 19/19 and a limited Windows Narrator Speech Recap excerpt. All these task results are historical, SHA-bounded and are not represented as a fresh #424 browser run.
- Design: DataPager Penpot Page 87 (boards `f7ee29a8-1f36-8010-8009-1629cfeca6f2`, `...1629e623b8db`, `...1629e90a594d`); DataList Penpot Page 88 (boards `b1a7d3e0-32bb-800d-8008-16b5565bb798`, `...16b55cc8139a`, `...16b5652e3271`). These are delegated AI design reviews, not independent human designer signatures or pixel-diff certification.
- DataPager source/API/evidence metadata was reconciled: corrected its migration pointer from M64 to M65 and replaced stale pre-merge Review/unmerged wording with the confirmed PR #631 merge record. V3 integration does not imply NuGet release; 2.x references remain authoritative for released consumers.
- Limits: DataPager did not have native Windows Contrast Themes or spoken AT testing; DataList Narrator evidence is partial, NVDA/VoiceOver and exhaustive spoken navigation remain unverified. No blanket WCAG or human designer signoff is claimed.
- Detailed ownership, API, behavior, exact merge SHAs, retained browser/OS evidence and limits: [Issue #424 review record](../../reviews/issue-424.md#2026-12-23--datapager-and-datalist-migration-audit-m65m66).

## 2026-12-23 — Wizard / SplitPanel migration audit (M67–M68)

- Wizard PRs #638 / #639 and SplitPanel PRs #640 / #642 are confirmed merged into unreleased `bluent-v3`. Exact task heads/workflows: Wizard implementation `5e2fd39a8b6cd277f98d4d73a8edbb86ed05af61` (64/65 checks successful, one intentional DataPager skip, 0 failures; 13/13 workflow runs), Wizard closeout 3/3 workflows, SplitPanel implementation `301161b2b9cd9b0cbcc5a9e7d8c9598d4687d131` 13/13, SplitPanel demo evidence `ceebed28d439aaca65776eab39a2f65c3020a6ea` 8/8.
- Current-source Dev01 Release Renderer tests combined: **41/41 passed**. SplitPanel asset contract **2/2** and large-data/demo composition contract **5/5** passed.
- M67 preserves 20 direct Wizard parameters and 5 direct WizardStep parameters. The key migration change is visual: v3 `Orientation=Vertical` is a logical inline-start rail, reflowing to compact horizontal progress at 640px and below. Progress is an ordered list, not a tablist; parent owns bound current step; `DeferredLoading` recreates inactive child content, so durable state belongs above the step. The WizardStep dedicated review #521/M91 is tracked separately.
- M68 retains nine region slots, eight resize-mode parameters, eight prior max bounds and public `SetSize`; adds exactly eight nullable integer CSS-pixel `*MinSize` parameters. Center stays flexible. Min/max validation and shared clamping apply to pointer, keyboard and programmatic resize. `SplitArea`'s existing public type in an `Internal` namespace is documented as an API hazard, not changed here.
- Historical Wizard production Chrome evidence: InteractiveServer 32/32 and WebAssembly 32/32. Historical SplitPanel production InteractiveServer: Chrome 23/23 and Edge 23/23; 10,000 consumer-owned virtualized rows retained 20 DOM rows initially and the final 20 after scrolling. Task-specific results are not represented as a fresh #424 browser matrix.
- Design: Wizard Penpot Page 89, boards `051a1ecc-751a-80d6-8009-16cbed5883ca`, `...16cbef73fedf`, `...16cbf25a53ac`; SplitPanel Page 90, boards `051a1ecc-751a-80d6-8009-16d4006c138c`, `...16d42f4a281b`, `...16d42f4f5f7c`. AI-performed review; no independent human designer signoff or pixel-diff certification.
- Limits: Wizard has no native Windows Contrast Themes or spoken Narrator/NVDA/VoiceOver evidence; local browser probe used Chrome while broader browser gates are hosted. SplitPanel has no native OS contrast, UIA or spoken AT evidence. Browser-emulated forced-colors is not native OS acceptance.
- Detailed API, ownership, interaction, merge SHAs, source checks and evidence limits: [Issue #424 review record](../../reviews/issue-424.md#2026-12-23--wizard-and-splitpanel-migration-audit-m67m68).

## 2026-12-23 — TileLayout / DockPanel audit (M69–M70)

- TileLayout PR #643 and acceptance-evidence closeout #645 are merged into unreleased `bluent-v3`; exact task heads passed 12/12 and 3/3 hosted workflow runs. DockPanel PR #646 is merged; exact final PR head `0e2f20644f9c1d0979237122fcbb491af48a45ab` passed 14/14 hosted workflows.
- Current-source Dev01 Release Renderer tests for TileLayout, DockPanel and DockContainer API: **17/17 passed**.
- TileLayout is API-preserving with exactly three direct parameters (`ChildContent`, `CellMinWidth=300px`, `CellGap=1rem`); it is a generic layout-only grid, not a semantic grid/list, data provider or virtualizer. Narrow-parent shrink/320px overflow, RTL/source order and child-owned Tab semantics are the key behavior changes/guarantees.
- DockPanel adds only `DockContainer.DockModeChanged : EventCallback<DockMode>`; DockMode remains Pinned/Floating. Existing `DockAreaUpdateEventArgs(string)` binary signature is preserved with a two-argument overload for mode changes. The compiled public inventory shows only that one added property. Service registration/active ownership, async disposal, same-name mode synchronization, named group/region semantics and static SSR boundaries are recorded in the detailed review.
- Retained TileLayout browser evidence is Chrome/Edge × Server/WASM, four successful cells, 320px overflow checks and child semantics; DockPanel production Server Chrome/Edge 33/33 each and shared MenuList four-cell 116/116. These are task-specific results, not a new #424 browser matrix.
- Design: TileLayout Penpot Page 91; DockPanel Penpot Page 92. Both use the owned Bluent v3 Design System file and editable AI-reviewed boards. DockPanel boards remain DRAFT; no human designer sign-off or pixel-diff certification.
- Limits: neither task has native Windows Contrast Themes or spoken Narrator/NVDA/VoiceOver evidence. TileLayout's local headless Server hydration was inconclusive, but hosted production Server/WASM passed. DockPanel final exact PR head was rechecked and its Skill/evidence metadata was reconciled from pre-merge to merged.
- Detailed API/ownership, merge commits, design provenance, verification and evidence limits: [Issue #424 review record](../../reviews/issue-424.md#2026-12-23--tilelayout-and-dockpanel-migration-audit-m69m70).

## 2026-12-23 — MediaQuery / PropertyEditor migration audit (M71–M72)

- PR #647 (MediaQuery) and PR #648 (PropertyEditor) are confirmed merged into unreleased `bluent-v3`. Exact final PR heads: MediaQuery `9267f713b7581222dd6697d4965dedfb4702fe6c` (67 successful check-runs, zero failures, one unrelated DataPager skip; 13/13 workflow runs); PropertyEditor `bddfe1fb7ce4c0d134c4f27e1f046743e6cb22ee` (64 successful checks, zero failures/pending, one unrelated DataPager skip; 13/13 workflow runs).
- Current-source Dev01 tests: MediaQuery + PropertyEditor Renderer/collection Release suite **34/34**, compiled CLR contract **34/34**, Issue #418 additive API ledger **9/9**. Public inventory audit passed: 140 component types, 66 families.
- MediaQuery keeps one direct `OnChange` EventCallback and the existing public injected DomHelper compatibility property; six inclusive viewport breakpoints/listeners, one notification per distinct breakpoint, no markup, and complete interop disposal. Task evidence: Chrome production Server 32/32, WASM 31/31; hosted final PR gates also include Chrome/Edge Server/WASM and Firefox/WebKit portal checks.
- PropertyEditor preserves its six direct root parameters and public command/custom-provider contracts. CLR additions are recorded precisely: one root `DisposeAsync` lifecycle method and seven implementation renderer properties, with no removed/changed existing signatures. Inventory: 140 public types / 854 properties / 203 methods / eight shared-base contracts. Collection edit/undo/redo, reflection, root-owned command subscription, culture and provider/virtualization ownership are recorded in the detailed review.
- PropertyEditor task browser evidence is Chrome 158 WebAssembly Debug 34/34 only; do not infer published Server/SignalR or Edge coverage from it. Full Release task suite was 713/713. Native Windows Contrast Themes and spoken AT remain unverified for both families.
- Design provenance: MediaQuery Penpot page `1af586cb-2d33-8029-8009-173384a712ae`, board `1af586cb-2d33-8029-8009-173384d852bc`; PropertyEditor page `051a1ecc-751a-80d6-8009-1726412a584a`, boards `051a1ecc-751a-80d6-8009-1726413f9dbb`, `...1726cb721c08`, `...1726cf62896d`. AI-reviewed/delegated; no independent human design signature or pixel-diff certification.
- Detailed API and lifecycle boundaries, exact merge SHAs, task-specific browser limitations and current-source validation: [Issue #424 review record](../../reviews/issue-424.md#2026-12-23--mediaquery-and-propertyeditor-migration-audit-m71m72).

## 2026-12-23 — Chart composition audit (M73)

- Issue #486 / PR #651 is confirmed merged into `bluent-v3` on 2026-12-14. Merge commit `85e5e738f621c4ab854ef463054d15f0195084b5`; exact final PR head `384e8f48ec592115e9e1f39ec0ee85fd8d70c3cd` passed **11/11 hosted workflow runs**. This is unreleased v3 source integration, not NuGet publication.
- M73 is the Chart host/composition row only. `Chart` retains one direct parameter, `ChildContent : RenderFragment?`; no data, series-key, provider, density, theme or editor API is added. Dataset (M81), Gauge (M76), Legend (M101), Colors (M98), Title/Subtitle (M104/M103), Tooltip (M108), XScale/YScale (M110/M113) remain separately owned ledger rows.
- Current-source focused Release Renderer tests: **12/12**. Charts package Release build: **0 warnings / 0 errors**; Demo.Pages Release: **0 warnings / 0 errors**; SSR and standalone WASM Demo Debug builds: **0 warnings / 0 errors**; Chart Vite ESM/UMD build succeeded; `npm audit`: **0 vulnerabilities**.
- Fresh local Edge headless CDP / Debug WebAssembly browser run: **43/43**, zero console/runtime/failed-network results. The six screenshots and runtime JSON are saved under `runtime/m73-chart-composition/`. It checks canvas name/keyboard, PropertyEditor nested edits and Add/Undo/Redo, companion table/trend, theme/RTL, live chart updates, Gauge, sorting, 320px layout and browser-emulated Forced Colors/Reduced Motion.
- The Chart probe was made forward-compatible with current PropertyEditor by expanding deferred collection rows before locating nested point fields; Gauge's semantic assertion now checks accessible name, `aria-valuenow` and rendered percentage separately. The original Issue #486 runtime evidence files were restored; fresh artifacts are isolated under Issue #424.
- Design provenance: owned Penpot Page 95, original board IDs `1af586cb-2d33-8009-177988efe833`, `1af586cb-2d33-8009-17798b3cdef4`, `1af586cb-2d33-8009-177990032e5b`, Dynamic Builder board `cc9c0965-9d7a-8047-8009-18685736dba2`. Original boards remain DRAFT; Builder board is delegated AI-reviewed/accepted. No independent human design signature or pixel-diff certification.
- Limits: fresh browser is Edge/local Debug WASM, not production Server. No native Windows Contrast Themes or spoken Narrator/NVDA/VoiceOver. Forced Colors/Reduced Motion are emulated. Canvas points need a table/text alternative; the demo supplies a sortable four-column table and live trend summary.
- Detailed source/API scope, runtime ownership, dependency/build changes, exact merge and CI, design provenance, artifacts and residual limitations: [Issue #424 review record](../../reviews/issue-424.md#2026-12-23--chart-composition-migration-audit-m73).

## 2026-12-23 — AudioCapture audit (M74)

- Issue #485 / PR #649 is confirmed merged into unreleased `bluent-v3` on 2026-12-14 as `a6bd1d4bea28485ea4d08e8a1bc4eeddac0e4cd3`. Final PR head `8c295c2eed4c7f5b29ded37a037d4ff73e14af29` passed **14/14 hosted workflow runs**.
- M74 is the correct AudioCapture row. Historical Issue #485 evidence text that mentions M73 reflects an earlier ledger collision and is superseded by the M74 reconciliation; M73 is Chart composition, M75 is HierarchyTreeBrowser.
- Eight direct AudioCapture parameters and the existing `CaptureEnded : EventCallback<byte[]>` callback remain. The public JSInvokable compatibility method keeps its original `void OnAudioCaptured(byte[])` signature; internal async callback dispatch remains behind the internal event-handler proxy.
- Current-source Dev01 checks: Renderer **5/5**; fake MediaRecorder lifecycle **9/9**. The fresh current #424 Chrome 159 / Production-published InteractiveServer browser run passed **21/21**, zero browser errors, SignalR WebSocket 101. It used a fake media device, not a physical microphone. It verified keyboard start/stop, actual MIME (`audio/webm;codecs=opus`), 14,584-byte Blob, native player, track stop, URL disposal, RTL and 320px overflow.
- Fresh runtime artifacts are in `runtime/m74-audiocapture/` (JSON plus desktop and 320px captures). The probe was fixed for Windows root resolution using `fileURLToPath(import.meta.url)`; the old Issue #485 runtime snapshot was restored and remains unchanged.
- Design: owned Penpot Page 96, boards `1af586cb-2d33-8029-8009-177e4966a232`, `1af586cb-2d33-8029-8009-177e4c25dc88`, `1af586cb-2d33-8029-8009-177e4f0fdfa1`. AI-authored delegated review; no human designer sign-off or pixel-diff certification.
- Limits: no physical microphone/device UI, native Windows Contrast Themes or spoken Narrator/NVDA/VoiceOver. Fresh browser matrix is Chrome/Production InteractiveServer only; Edge/WASM on current #424 were not run. No blanket WCAG claim.
- Full API/lifecycle analysis, exact merge, task CI, current tests/browser run, artifact inventory and evidence boundaries: [Issue #424 review record](../../reviews/issue-424.md#2026-12-23--audiocapture-migration-audit-m74).

## 2026-12-23 — HierarchyTreeBrowser audit (M75)

- Issue #491 / PR #653 is confirmed merged into the unreleased `bluent-v3` branch on 2026-12-14; merge commit `631803aaa669af50a8a12dba6029aff38fc36cbd`. Exact PR head `51efdfb310b4840a35b3e9efe1e89af9e0fb86eb` passed **10/10 hosted workflows**.
- M75 is the HierarchyTreeBrowser wrapper only. `HierarchyItemBrowser` remains the separate Issue #539/M105 scope.
- The wrapper preserves nine direct parameters and five declared public methods. The existing recursive `HierarchyTreeItem` export and its signatures remain for CLR compatibility, not as an independently authored consumer API. Provider path, sibling-name identity and application ownership are documented.
- The wrapper forwards `AdditionalAttributes` to the real shared Tree root. Tree—not the wrapper—owns tree/treeitem/group semantics, accessible-name enforcement, positional ARIA, roving focus, keyboard and direction-aware navigation. `ItemOptions` is presentational only and must not add independent interactive controls inside treeitems.
- Current source retains latest-request-wins versioning across async child provider reads, collapse/disposal invalidation, snapshot-based recursive refresh and dispatcher-marshaled `RefreshAsync()`. No paging/cancellation/virtualization/search/CRUD/error slots or new JS/CSS/token dependency is added.
- Current-source Release Renderer tests: **5/5**. Utilities, Demo.Pages and Demo.SSR Release builds: **0 warnings / 0 errors** each.
- Fresh Windows/Dev01 browser matrix: Chrome WASM 27/27, Edge WASM 27/27, Chrome production Server 24/24, Edge production Server 24/24 — **102/102 assertions**, zero failed browser requests/exceptions/console errors. SignalR Server cells both completed WebSocket 101. All 20 JSON/PNG artifacts are under `runtime/m75-hierarchy/`.
- The Windows CDP harness was corrected to wait for `DevToolsActivePort` when the browser launcher exits after handing off to Chromium; runner cleanup remains scoped to its unique profile prefix. No product implementation code changed in this portability fix.
- Design: owned Penpot Page 99, boards `cc9c0965-9d7a-8047-8009-18674436d54f`, `cc9c0965-9d7a-8047-8009-18674684d9e6`, `cc9c0965-9d7a-8047-8009-186748995d11`. AI-authored drafts; no independent human designer sign-off or pixel-diff certification.
- Limits: browser-emulated forced-colors/reduced-motion only; no native Windows Contrast Themes, spoken Narrator/NVDA/VoiceOver, physical keyboard or WCAG certification. Sibling names must be unique; no stable key or provider paging/cancellation/virtualization API.
- Detailed public API, behavior ownership, merge SHA, source/runtime review, four-cell browser matrix, Windows runner fix and evidence boundaries: [Issue #424 review record](../../reviews/issue-424.md#2026-12-23--hierarchytreebrowser-migration-audit-m75).

## 2026-12-23 — Gauge migration audit (M76)

The M76 / Gauge audit was performed on the current Issue #424 task worktree at source head `256c3a9524e3022e2c3447974e966d9ce10aa0b9`. Gauge is the standalone SVG meter in `Bluent.UI.Charts`, not the Chart.js Chart host. Its 15 direct parameters and existing `FormatValue` callback remain unchanged; there is no `ValueChanged` or two-way `@bind-Value` API. Configuration changes rebuild the SVG-owned subtree without replacing the named host; value updates preserve the instance. The host owns meter semantics/range/current-value ARIA; consumer naming is required, and the SVG remains decorative.

Current-source verification and retained artifacts:

| Check | Result | Evidence |
| --- | ---: | --- |
| `GaugeRenderSemanticsTests` (Release) | **11/11** | Focused renderer/API/edge-case assertions |
| dotnet build Bluent.sln --configuration Release --no-restore -warnaserror | Passed, **0 warnings / 0 errors** | Full solution Release build after restoring missing local sample assets |
| dotnet test Bluent.sln --configuration Release --no-build --no-restore | **1108/1108**, 0 failed / 0 skipped | Full solution Release test suite |
| `Bluent.UI.Charts`, `Bluent.UI.Demo.Pages`, `Bluent.UI.Demo.SSR` Release builds | **0 warnings / 0 errors** each | Package/demo/SSR compilation |
| Standalone Demo Debug build | **0 warnings / 0 errors** | Local root-based WASM host |
| Charts Vite/TypeScript build; `npm audit` | Passed; **0 vulnerabilities** | JS bundle/dependency audit |
| Edge 159 / local Debug WebAssembly | **24/24**, zero browser/runtime/network errors | `runtime/m76-gauge/edge-gauge-runtime.json`; `edge-initial.png`, `edge-narrow-320.png`, `edge-forced-colors-reduced-motion.png` |
| Windows 11 native High Contrast Black / Edge 159 / production InteractiveServer | **8/8**, zero browser/runtime/network errors | `edge-gauge-interactive-server.json`, `edge-server-initial.png`, `edge-server-updated.png`, `windows-native-high-contrast-state.json` |
| NVDA 2026.3.2 Browse Mode / Speech Viewer / Edge / production InteractiveServer | **6/6** | `nvda-report.json`, `nvda-edge-nvda-gauge-speech.txt`, `nvda-edge-nvda-gauge-uia.json`, `nvda-edge-nvda-gauge.png`, `nvda-evidence-summary.json` |

The fresh native contrast run enabled actual Windows **High Contrast Black** (not browser media emulation), verified `CanvasText` for the neutral track/text and `Highlight` for the value arc, and updated the Gauge from 42 to 52. The system’s prior state (`flags=126`, disabled, `High Contrast White`) was restored and read back exactly. NVDA announced the accessible name and current value before and after the update. UIA reports localized control type `meter` and a non-keyboard-focusable host; NVDA’s Speech Viewer speaks the role as “progress bar”, so both observed representations are preserved rather than conflated. Narrator and VoiceOver were not tested.

Design provenance is the owned Bluent v3 Design System Penpot Page 95 and its three anatomy, visual-state, and accessibility/lifecycle boards. They were re-exported and visually inspected; the named revision 1314 (2026-12-15) records **AI REVIEWED · DESIGN ACCEPTED (DELEGATED)**. This is delegated AI design review, not an independent human designer signature or pixel-diff certification. The stale M76 ledger claim that these boards remained DRAFT was corrected to match the canonical design contract, Issue #487 review/evidence and task Skill.

The original Issue #487 runtime/native evidence was restored after copying; fresh M76 files live only in this Issue #424 folder. The native Windows contrast setting was restored exactly and the isolated NVDA run is no longer active. This component-specific audit has no blocking M76 finding, but it is not a four-cell Chrome/Edge × WASM/InteractiveServer matrix, does not claim physical keyboard hardware or Narrator/VoiceOver coverage, and does not close the full Issue #424 migration, CSS/cascade, consumer matrix or full-suite gates. Issue #424 remains In Progress and PR #745 remains Draft.

Detailed source/API, lifecycle, design and evidence review: [Issue #424 AI review record — M76](../../reviews/issue-424.md#2026-12-23--gauge-migration-audit-m76).
## 2026-12-23 — Diagram / DrawingCanvas audit (M77)

M77 / Issue #488 was audited against the current #424 source worktree (`0be5dacf15651967ca74b39eb754c48e68645747`) and the exact PR #650 merge diff. The key compatibility point is that **`Bluent.UI.Diagrams` was already an existing 2.x package and namespace**; M77 does not introduce a new package or package split. The same `PackageId`, namespace and `Bluent.Core` project reference are retained. The direct component parameter names/types for `DrawingCanvas`, `Diagram`, `Circle`, `Line` and `Rect` are unchanged. `DrawingCanvas` explicitly implements `IDisposable` for framework lifecycle cleanup, without exposing a new callable public `Dispose()` method. The one new direct package dependency in PR #650 is `Microsoft.Extensions.Localization`; the existing `AddBluentUI()` registration already calls `AddLocalization()`. `FitToViewportAsync` is a later M128/Issue #503 API, not part of M77.

The reviewed v3 behavior fixes independent `AllowDrag`/`AllowPan`, centralizes internal tool registration/unregistration, makes pointer-up the commit boundary and cancellation/unregistration a rollback boundary, synchronizes later Circle/Line/Rect parameters into the existing models, prevents preview geometry from polluting command history, and adds localized SVG surface/element semantics with sequential keyboard discovery and bounded selection/nudge/delete. It does **not** promise a full graph editor, directional graph navigation, connector-specific keyboard editing or a full non-visual graph model. The demo toolbar remains consumer-owned.

Verification and historical evidence:

| Check | Result | Evidence |
| --- | ---: | --- |
| Current #424 `DiagramRenderSemanticsTests` (Release) | **16/16** | Focused source/renderer/lifecycle assertions on current task tree |
| Current #424 full Release solution build | **0 warnings / 0 errors** | Full solution build recorded with M76 on this same worktree baseline |
| Current #424 full Release solution tests | **1108/1108**, 0 failed / 0 skipped | Full Release suite recorded on this same worktree baseline |
| Original #488 focused Diagram tests | **14/14** | Historical task acceptance run |
| Original #488 full test project | **757/757** | Historical task acceptance run |
| Original #488 Chrome/Edge × WASM/production InteractiveServer | **404/404**, 0 recorded errors | Four JSON reports, PNGs and SHA-256 manifest in `../evidence/issue-488/compatibility-rebased/` |
| PR #650 exact final hosted compatibility | **36 pass / 3 conditional skips / 0 failures / 0 pending** | Run 49482336013 on `3c0d0778b2d95bd522876a767594e9c099ddba0d` |
| PR #650 exact final hosted workflow suite | All applicable workflows passed | Baseline, Docs, Skills, Package Boundary, Component Census, Menu Runtime, Component Lab, Firefox and WebKit all successful |

PR #650 merged into `bluent-v3` on **2026-12-15**; final task head `3c0d0778b2d95bd522876a767594e9c099ddba0d`, squash merge `8bed05164cdda3863612dcdb787b6a12ad2fa508`; Issue #488 is closed. This is v3-only integration. The 2.x docs and released package were not changed.

Design evidence is the owned Penpot Page 97 and its implementation-review addendum. The four original boards remain `ENGINEERING PROPOSAL`, and the addendum is `AI REVIEW · NOT DESIGN APPROVAL`; the exported boards/annotation refresh were visually inspected. No human designer signature or pixel-diff certification is claimed. No physical touch device or spoken Narrator/NVDA/VoiceOver session was verified; browser emulation is not a substitute. The bounded keyboard model and all explicit non-claims remain in the original task review.

Detailed API, exact diff, resource/assembly dependency, lifecycle behavior, browser evidence, merge provenance and limitations: [Issue #424 AI review record — M77](../../reviews/issue-424.md#2026-12-23--diagram--drawingcanvas-migration-audit-m77). Historical design/evidence/review details: [Issue #488 evidence](../issue-488/README.md) and [Issue #488 review](../../reviews/issue-488.md).

## 2026-12-23 — ToolbarButtons / CommandManager audit (M78)

M78 / Issue #493 was compared against the released `origin/main` 2.x source and the exact merged PR #669 diff. The three helpers and their package/namespace already exist in 2.x. Their direct API remains unchanged: Save has required `CommandManager`, optional `Text`/`Tooltip` and `OnSave`; Undo/Redo have editor-required nullable `CommandManager` plus optional `Text`/`Tooltip`. Icons and host-owned callback semantics remain unchanged; no new package, public helper, parameter, event, service, CSS/JS asset or token is introduced.

The behavioral changes are bounded: Undo/Redo now observe `SavePointChanged` as well as `CommandExecuted` so Reset clears stale enabled state; helpers detach from replaced `CommandManager` instances before subscribing to new ones; event updates marshal through `InvokeAsync` and ignore stale/disposed callbacks; and Tooltip is forwarded as the existing `ToolbarButton.MenuLabel` fallback when visible Text and caller `aria-label`/`aria-labelledby` are absent. The parent Toolbar remains the sole owner of focus, keyboard, RTL and navigation. Save still invokes only `OnSave`; the host owns persistence and `SetSavePoint()`.

Verification and evidence:

| Check | Result | Evidence |
| --- | ---: | --- |
| Current #424 `ToolbarButtonsRenderSemanticsTests` (Release) | **4/4** | Reset, manager identity replacement, icon-only naming and public API assertions |
| Current #424 `Bluent.UI.Utilities` Release build | **0 warnings / 0 errors** | Build with warnings-as-errors |
| Current #424 full Release solution build/tests | **0 warnings / 0 errors; 1108/1108 tests** | Full suite recorded earlier on this same task baseline |
| Historical Issue #493 Release suite | **758/758** | Original delegated AI acceptance record |
| Historical local browser acceptance | One Chrome Debug WASM session | Document state, manager switch, Persian RTL, shared Toolbar keyboard activation, Dark and 390×844 geometry |
| Final PR #669 exact hosted CI | All executed checks passed | Release/five-package validation, Docs, Skills, package boundary, census, Component Lab, Chrome/Edge runtime, Firefox and WebKit |

The local browser evidence remains only one Chrome Debug WASM session. It also records three static-resource HTTP 404 responses that remain unclassified because their URLs were not exposed, although the page remained interactive and no JavaScript page exception was reported. No Edge or production-published Server/WASM matrix, native Windows Contrast Themes, spoken AT, human designer signature, pixel-diff or blanket WCAG proof is claimed. The three owned Penpot Page 101 boards are AI-authored engineering artifacts, not independent human sign-off.

PR #669 merged into `bluent-v3` on **2026-12-15** (final head `e606415f1b874b22085a6a92a88dd15cea249737`; merge commit `2a07b369136394b62e3f45c578ed3bc3f1bd2acf`) and Issue #493 was closed. This is v3-only integration; 2.x sources/docs/assets remain unchanged. Earlier open-PR and pending-CI statements in the Issue #493 evidence file are historical checkpoints superseded by its post-merge reconciliation.

Detailed source/API comparison, lifecycle reasoning, review findings, CI provenance and evidence limits: [Issue #424 AI review record — M78](../../reviews/issue-424.md#2026-12-23--toolbarbuttons--commandmanager-migration-audit-m78).
## 2026-12-23 — MdiTab / MdiTabList audit (M79)

M79 / Issue #492 was reconciled against the actual PR #659 merge (`beecb54a058ea8f70c05b38eede3ab5d71b2fdac`, final PR head `cd987783800704055cd99f8270e99349d3d74362`, merged 2026-12-15; Issue #492 closed). At that merge, `MdiTabList` exposed `TabChanged`, `Class` and `EmptyContent`; `MdiTab` exposed `ComponentType`, `TabId`, `Parameters`, `CommandManager` and `Class`, plus its existing public `Document`. No new public consumer parameter/method/event/service/enum/package is introduced by #492; `IMdiServiceEvents` remains internal.

M79 keeps documents correlated by stable `TabId`, clones the consumer parameter dictionary before injecting CommandManager, rebinds manager subscriptions without replacing the document, preserves active selection on inactive close, chooses a neighbor after active close, and cleans subscriptions/disposal safely. The shared TabList owns tab semantics, roving focus and keyboard traversal; Overflow/Popover/MenuList own More/menu/focus behavior. `Tab.Actions` is rendered as a sibling of the native tab button. The host application owns persistence and authorization.

Verification:

| Check | Result | Evidence |
| --- | ---: | --- |
| Current #424 `TabListRenderSemanticsTests` + `MdiTabRenderSemanticsTests` (Release) | **14/14** | Focused shared TabList and MDI tests |
| Utilities, Demo.Pages, Demo.SSR Release builds | **0 warnings / 0 errors** | Builds with warnings-as-errors |
| TypeScript and SCSS build pipelines | Passed | Source bundle and shared styles |
| Chrome production InteractiveServer | **15/15**, zero runtime errors | `runtime/m79-mditab/m79-chrome-server-report.json` and PNGs; probe SHA `7f81e0d10611861dde1d29f0370ad9c2a58128b6` |
| Edge production InteractiveServer | **15/15**, zero runtime errors | `runtime/m79-mditab/m79-edge-server-report.json` and PNGs; same probe SHA |
| Windows 11 native High Contrast Black / headed Edge / production InteractiveServer | **18/18**, zero runtime errors | `runtime/m79-mditab/m79-native-hc-edge-report.json` and PNGs; probe SHA `2926a3e8bdcd5140ef1aaad9f255dcde510cb646`; no DevTools forced-colors emulation |
| Lifecycle soak | 30 open/close cycles per run | Three warm-ups; stable three-tab state after soak; native HC DOM remained 669 nodes |
| PR #659 exact-head hosted checks | All executed checks passed | Release/five-package, Baseline, Docs, Skills, Token, Census, Package Boundary, Component Lab, Chrome/Edge, Firefox, WebKit; three conditional unrelated skips |

Native HC restored the original OS state exactly (`flags=126`, disabled, High Contrast White). No spoken Narrator/NVDA/VoiceOver output is claimed. The lifecycle soak is not a comprehensive memory-leak benchmark. Page 100 Penpot boards are delegated AI engineering artifacts, not independent human designer sign-off or pixel-diff certification.

**M109 boundary:** accessible reorder APIs `Reorderable`, `TabOrder`, `TabOrderChanged` were added later under Issue #540 / PR #708 (merge `8b3af0ea26de5645192aa306ccf4e75bbee0a131`, 2026-12-19), and are not part of M79/#492.

Detailed source/API, lifecycle, merge and evidence review: [Issue #424 AI review record — M79](../../reviews/issue-424.md#2026-12-23--mditab--mditablist-migration-audit-m79).
## 2026-12-23 — AccordionPanel audit (M80)

M80 / Issue #507 adds only `AccordionPanel.Disabled : bool` (default `false`) to the public CLR contract. It disables the native disclosure button, does not change `Expanded`, keeps a separate `HeaderAction` operable, and preserves programmatic methods. Focus returns to the disclosure trigger only when a collapsing panel removes a subtree that owned focus; collapse via the sibling action does not steal focus. The parent Accordion #469 contract remains separate and unchanged.

Verification: focused Renderer tests **17/17**; UI, Demo.Pages and production SSR Release builds each **0 warnings / 0 errors**; original task branch full suite **782/782**; Chrome/Edge × WASM/production InteractiveServer **112/112** with zero browser errors; fresh native Windows 11 High Contrast Black / headed Edge / production InteractiveServer **30/30**, zero failed requests/JS exceptions, live SignalR 101, `GrayText` on the disabled button and visible solid 2px focus ring. Windows High Contrast restored exactly to disabled High Contrast White (`flags=126`).

The current-source native report/screenshots plus the original four-cell matrix are retained under `runtime/m80-accordion/`. PR #672 merged into `bluent-v3` on 2026-12-15 (final head `09d830fed09386af006cf29be405d04c1a2d4549`, merge `4fc30dee68be412a0d79e9fa99f9554c497ba079`); Issue #507 is closed and Project #5 is Done. The design review is AI-performed; no independent human designer sign-off, exhaustive pixel-diff, or spoken Narrator/NVDA/VoiceOver result is claimed.

Detailed source, public API, lifecycle, design, merge and evidence analysis: [Issue #424 AI review record — M80](../../reviews/issue-424.md#2026-12-23--accordionpanel-migration-audit-m80).
## 2026-12-23 — Chart Dataset audit (M81)

M81 / Issue #509 is already integrated by PR #674 (`2d301902ce10d0020589700a09dfc692c8f0c009`) with the completion Skill follow-up PR #675 (`c315fa9f83ae0bfdc7a01317d1c1336e0fda5592`). Both exact-head CIs passed without failures; Issue #509 is closed and Project #5 Status Done.

Current #424 checks: full Release build 0 warnings/errors; full suite 1108/1108; focused Dataset+Chart composition 14/14; Charts and Demo.Pages Release builds 0 warnings/errors; Chart TS/Vite build passed; npm audit 0 vulnerabilities; current-head Edge Debug WASM demo probe 7/7 with zero runtime JS exceptions. It covered canvas accessibility, semantic table, missing keys, updates and responsive 320px layout.

Evidence and structured manifest: `runtime/m81-chart-dataset/`. The `Dataset.cs` source has no post-merge diff; parent `Chart.cs` additions later belong to #535/#530. No separate production InteractiveServer Dataset matrix, native OS contrast or spoken AT run is claimed; no human designer signature or pixel-diff certification is claimed.

Detailed API, source-boundary, merge and test analysis: [Issue #424 AI review record — M81](../../reviews/issue-424.md#2026-12-23--chart-dataset-migration-audit-m81).
## 2026-12-23 — Basic Shapes audit (M82)

M82 / Issue #489 was merged by PR #671 on 2026-12-15 (merge `ef2d92ea31eec46173d81ed0449a2bc65a46b12b`; final PR head `d2804b2b84b10106819b3c6bb42f7126ac72a3bd`). Issue closed, Project #5 Status `Done`; exact-head CI 47 success / 3 unrelated skip / 0 failed.

Current #424 revalidation: focused DiagramRenderer tests **16/16**; Diagrams and Demo.Pages Release builds **0 warnings / 0 errors**; full Release solution build **0 warnings / 0 errors**; full tests **1108/1108**. Circle/Line/Rect wrapper sources are unchanged after merge; later showcase edits are #537/#538.

M82 manifest/README: `runtime/m82-basic-shapes/`. Historical Edge Debug WASM evidence remains under Issue #489 README; this session did not produce a fresh browser run. No native Windows contrast, spoken AT, human design sign-off or pixel-diff is claimed; Page 102 remains an engineering draft.

Detailed source and ownership review: [Issue #424 AI review record — M82](../../reviews/issue-424.md#2026-12-23--basic-shapes-migration-audit-m82).
## 2026-12-23 — DataGridColumn audit (M83)

Issue #508 was merged by PR #673 as `10c1f1d83c515220d8aab0e1ea3150e62955033f`; issue closed / Project #5 Done. Exact CI 59 success / 3 unrelated conditional skips / 0 fail. Historical browser matrix 80/80 across Chrome/Edge × WASM/production InteractiveServer is copied into `runtime/m83-datagrid-column/`.

Current focused tests 25/25; UI and Demo.Pages Release builds zero warnings/errors; SCSS passed. Source/API unchanged since merge. Later DataGridCell active-cell work is #661; DataGrids demo coverage is #421. Native OS contrast and spoken AT are not claimed; three larger Page 103 boards did not raster-export; no human designer sign-off/pixel-diff is claimed.

Detailed record: [Issue #424 AI review — M83](../../reviews/issue-424.md#2026-12-23--datagridcolumn-migration-audit-m83).
## 2026-12-23 — NavItem audit (M85)

Issue #518 was merged by PR #678 as `13698bff397a8d49186b78fe78b4a64e76975915`; issue closed / Project #5 Done. Exact CI 64 success / 3 skip / 0 fail. Current #424 focused tests 13/13; UI and Demo.Pages Release builds 0 warnings/errors; SCSS passed; full Release 1108/1108. Source paths unchanged after merge. Historical Chrome browser evidence remains in the issue README; no new/Edge run or separate screenshots are claimed. Native OS contrast, spoken AT, human designer sign-off and pixel-diff are not claimed.

Detailed review: [Issue #424 AI review — M85](../../reviews/issue-424.md#2026-12-23--navitem-migration-audit-m85).
## 2026-12-23 — DrawingCanvas audit (M86)

Issue #510 merged via PR #679 as `a977683bdd739f70815edd193cd18b286afac841`; issue closed / Project #5 Done. Exact CI 51 success / 3 skip / 0 fail. Edge Debug WASM probe 9/9, zero runtime exceptions; JSON/PNG copied to `runtime/m86-drawing-canvas/`. Current focused tests 23/23; Diagrams and Demo.Pages Release builds 0 warnings/errors; full Release solution build 0 warnings/errors and tests 1108/1108 (0 failed / 0 skipped) on task head `a3f2208c458622a95fcbc4bad583e7fc81a8fae2`. Light/Dark and visible focus-ring visual parity remain open; native OS contrast/spoken AT/human sign-off/pixel-diff not claimed.

Detailed review: [Issue #424 AI review — M86](../../reviews/issue-424.md#2026-12-23--drawingcanvas-migration-audit-m86).
## 2026-12-23 — CardContent audit (M87)

Issue #513 / PR #680 merged into `bluent-v3` as `aedf7fc17c8d9fde6289fa533c9b3eb745392d83` (final head `c4a3f1664e44defe0daecfcf5ec7453bd3722379`); Issue #513 is closed and Project #5 Status is `Done`. Exact-head hosted CI: 52 success / 3 conditional skip / 0 failure. Current focused tests 11/11 and Sass passed; historical full Release build 0 warnings/errors and 834/834 tests are retained as the M87 pre-merge record. CardContent wrapper/source, tests and showcase have no post-merge diff. The later shared `_card.scss` changes in PR #690 affect only CardPreview / CardFloatingAction selectors, not CardContent. Browser acceptance remains 96/96 CardContent-specific and 404/404 post-rebase general compatibility across Chrome/Edge × Server/WASM. Native OS contrast, physical touch, spoken AT, human design sign-off and pixel-diff remain unclaimed.

Detailed review: [Issue #424 AI review — M87](../../reviews/issue-424.md#2026-12-23--cardcontent-migration-audit-m87).
## 2026-12-23 — Radio audit (M88)

Issue #519 / PR #682 merged into `bluent-v3` as `c0cea55ec9f866730eb2b44b039683c9ab955873` (final PR head `9706a8fbeac0abac909cd17e9d7f165bbb4c27b3`); Issue #519 is closed and Project #5 Status is `Done`. Exact-head hosted CI: **61 success / 3 conditional skip / 0 failure**; all four dedicated Radio option Chrome/Edge × WebAssembly/InteractiveServer jobs passed. Current focused tests are Radio 3/3 and parent RadioGroup 9/9; source checkers pass, mutation tests 19/19, Sass passed. Historical full Release solution build 0 warnings/errors and 837/837 tests are retained from the M88 task tree. No post-merge source diff in Radio, its SCSS, tests or showcase. Local Chrome browser evidence remains 32/32 per renderer; hosted CI adds Edge. Native OS contrast, physical pointer, spoken AT, human sign-off and pixel-diff remain unclaimed.

Detailed M88 reconciliation is recorded in `docs/v3/quality/evidence/issue-519/README.md`; this closes only M88’s contribution to Issue #424. PR #745 remains Draft.
## 2026-12-23 — TreeItem audit (M89)

Issue #520 / PR #681 merged into `bluent-v3` as `41a42985da7702c1d1c7e4209d866bef907d4f75` (final head `6f5ed42246a5dc29ae4dedc6d181bcd3ab865a92`); Issue #520 is closed and Project #5 Status is `Done`. Exact-head hosted CI: **52 success / 4 conditional skip / 0 failure**. Current focused `TreeRenderSemanticsTests` 8/8; historical full Release solution build 0 warnings/errors and 824/824 tests; Demo.Pages/SSR Release builds clean. Dedicated child-route browser matrix 70/70 across Chrome/Edge × WebAssembly/production InteractiveServer (SignalR WebSocket 101 on both Server cells). Post-merge `TreeItemShowcase.razor` change belongs to PR #743 / Issue #421; TreeItem implementation/styles/tests/route and compiled API surface have no M89-attributable post-merge delta. The compiled CLR diff remains zero TreeItem API deltas; inventory lists 16 direct public parameters/cascades plus read-only `Items`. Native OS contrast, spoken AT, physical touch, exhaustive DnD, human sign-off and pixel-diff remain unclaimed.

Detailed review and retained runtime artifacts: `docs/v3/quality/evidence/issue-520/README.md` and `AI-REVIEW.md`. This closes only M89’s contribution to Issue #424; PR #745 remains Draft.
## 2026-12-23 — CardFooter audit (M90)

Issue #514 / PR #683 merged into `bluent-v3` as `6ed8b2cb0a091d88eced1147200fb85b858b5532` (final head `c990f52c96f3465b0485f73eafee47df6ca36aea`); Issue #514 is closed and Project #5 Status is `Done`. Exact-head hosted CI: **52 success / 4 conditional skip / 0 failure**. Current focused tests 7/7 and Sass pass; historical full Release build 0 warnings/errors and 845/845 solution tests. CardFooter browser matrix 76/76 across Chrome/Edge × WASM/production InteractiveServer; generic Edge/Server 101/101 and native browser site zoom 200%/400% each 10/10. Component source, focused tests, dedicated showcase and route have no post-merge diff. Later shared `_card.scss` changes are PR #690 / Issue #515 CardPreview selectors `.card-preview` and `.card-floating-action`; `.card-footer` remains unchanged. Browser touch emulation is not physical hardware. No native OS contrast, spoken AT, human designer sign-off or pixel-diff certification is claimed.

Detailed review/evidence: `docs/v3/quality/evidence/issue-514/README.md` and `docs/v3/quality/reviews/issue-514.md`. This closes only M90’s contribution to Issue #424; PR #745 remains Draft.
## 2026-12-23 — WizardStep audit (M91)

Issue #521 / PR #684 merged into `bluent-v3` as `5aa1bcac4993c3262e2226a361e8b8c0870ae1b5` (final PR head `227a85203364da4a37ac599b9070f371d3798336`); Issue #521 is closed and Project #5 Status is `Done`. Exact-head hosted CI: **63 success / 4 conditional skip / 0 failure**. Current focused Wizard tests 20/20; historical post-sync full Release solution build 0 warnings/errors and 849/849 tests. Browser evidence 34/34 (Chrome Server 18/18 with WebSocket, WASM 16/16). No post-merge implementation/styles/test/specific-showcase changes in WizardStep; `WizardSteps.razor` addition belongs to PR #743 / Issue #421. Penpot human sign-off/pixel-diff, native Windows contrast and spoken AT remain unclaimed.

Detailed review/evidence: `docs/v3/quality/reviews/issue-521.md` and `docs/v3/quality/evidence/issue-521/README.md`. This closes only M91’s contribution to Issue #424; PR #745 remains Draft.
## 2026-12-23 — ToolbarButton audit (M92)

Issue #522 / PR #686 merged into `bluent-v3` as `0d34d5e706f10a6a0121f5d245b5438385d33298` (final PR head `88ce99fb6b9a445e0407b6b3a66505f89b25e077`); Issue #522 is closed and Project #5 Status is `Done`. Exact-head CI: **62 success / 4 conditional skip / 0 failure**. `ToolbarButton.Size : ButtonSize` (default Medium, forwarded to primary Button only) is the sole additive API. Current focused tests 14/14; historical Release build 13 projects/0 warnings/errors, 853/853 tests; compiled API 31/31 and additive ledger 8/8. Browser proof 112/112 across Chrome/Edge × WASM/production InteractiveServer (27 WASM / 29 Server per cell), SignalR WebSocket 101 and Save callback in both Server sessions. Post-merge CSS belongs to PR #697 / Issue #528; demo changes belong to PRs #687, #703/#529 and #743/#421. `ToolbarButton.cs` and focused tests have no post-merge diff. Penpot AI review is not human sign-off; no spoken AT/native Contrast Themes/physical touch/pixel diff is claimed.

Detailed audit: `docs/v3/quality/reviews/issue-522.md` and `docs/v3/quality/evidence/issue-522/README.md`. This closes only M92's contribution to Issue #424; PR #745 remains Draft.
## 2026-12-23 — CardPreview audit (M93)

Issue #515 / PR #690 merged into `bluent-v3` as `06f0fde2580ddfa9cfce50d19888305c192b06ca` (final PR head `29bac70abe3b1fa588853bea1fb567888ae9eaaa`); Issue #515 is closed and Project #5 Status is `Done`. Final-head checks: **61 success / 4 skipped / 1 cancelled / 0 failures**; the cancelled check is final-head WebKit D2-D5 (run 50067423908). WebKit 35/35 pass is from implementation head `888b41fb461a7ec2d30d4923d8126f7e8245eb94` (run 49905269944/job 154078273799), not final PR head. Current focused tests 12/12; Sass passes; historical full Release build 0 warnings/errors and 869/869 tests. No post-merge source/CSS/tests/demo diff for CardPreview. Human design sign-off/pixel-diff, native OS contrast, physical touch and spoken AT remain unclaimed.

Detailed record: `docs/v3/quality/evidence/issue-515/README.md` and `docs/v3/quality/reviews/issue-515.md`. This closes only M93’s contribution to Issue #424; PR #745 remains Draft.
## 2026-12-23 — ActionCardGroup audit (M94)

Issue #525 / implementation PR #691 merged into `bluent-v3` as `f3078dc6a0a5c73ba26f8272c7b2f9d6411eb184` (final head `c73cf835ec1ead5ab72225ff9c4561f15e7f9a70`); documentation PR #693 merged as `856426939ca264f06a29a2106b499039465bf19` (final head `64e367bafd740ebac974658d10824661efa2160a`). Issue #525 is closed and Project #5 Status is `Done`. CI: #691 **52 success / 4 skipped / 0 failure**; #693 **40 success / 4 skipped / 0 failure**. Current focused tests 4/4; Sass passes. Historical full Release solution build 0 warnings/errors and 888/888 tests. Published Chrome/Edge × WASM/production InteractiveServer browser proof 48/48 with no runtime/network errors, including first/last child focus outlines inside clipped group, HeaderAction callback, child disclosure, RTL and 320px layout. No post-merge diff in component, CSS, test, demo or Server probe. Native Windows contrast, spoken AT, human design sign-off, pixel-diff and WCAG certification remain unclaimed.

Detailed evidence/review: `docs/v3/quality/evidence/issue-525/README.md` and `docs/v3/quality/reviews/issue-525.md`. This closes only M94’s contribution to Issue #424; PR #745 remains Draft.
## 2026-12-23 — Tab audit (M95)

Issue #523 / PR #689 merged into `bluent-v3` as `24cded29cbc7db182905406aeb7330c0d05c545c` (final head `ecd62976617901488e30e8bc13d4ff47b44c341e`); Issue #523 is closed and Project #5 Status is `Done`. Exact-head CI **64 success / 4 conditional skip / 0 failure**. Current focused Tab + TabList tests 15/15; Demo.Pages Release 0 warnings/errors; Sass passes. Historical full Release solution build 0 warnings/errors and 895/895 tests. Chrome browser evidence 34/34 (Server 18/18 with WebSocket, WASM 16/16); parent TabList probe 35/35. No post-merge Tab source/CSS/tests/showcase diff; `TabItems.razor` is PR #743 / Issue #421 route coverage. Human design sign-off, native OS contrast, spoken AT and pixel-diff remain unclaimed.

Detailed review/evidence: `docs/v3/quality/evidence/issue-523/REVIEW.md` and `README.md`. This closes only M95’s contribution to Issue #424; PR #745 remains Draft.
## 2026-12-24 — MenuDivider migration audit (M96)

Issue #526 / PR #694 merged into `bluent-v3` as `a3c6c2cb367b90a7b674308daa4f28a5f21f58ae` from final head `0550087a0c123d8aebef9d126c3425d8e39a4edb` on 2026-12-17; Issue #526 is closed. The current #424 worktree has no post-merge diff in MenuDivider source, focused renderer tests or `_menu-list.scss`. Current focused tests **3/3**. Historical task evidence: full tests **905/905**, Release builds 0 warnings/errors, Sass/docs/Skills/links/inventory checks, and Chrome/Edge × WASM/production InteractiveServer **144/144** (36 per cell). Exact final-head hosted CI: **63 success / 4 skipped / 1 cancelled / 0 failures**; the cancelled job is WebKit/macOS InteractiveServer D2-D5 and is not claimed as passed.

Migration classification: API-preserving / compatible. The component has no direct component parameters; renders a decorative `div[aria-hidden=true]`, filters structural/event attributes, and leaves keyboard traversal to MenuList and named group semantics to MenuItemGroup. Logical CSS uses existing tokens and system CanvasText in forced-colors. Design provenance is Penpot page 118 and three editable boards. Browser emulation is not native Windows Contrast Themes; no spoken AT, human designer sign-off, pixel-diff or WCAG certification is claimed. Detailed review is in `docs/v3/quality/reviews/issue-424.md`. This closes only M96's contribution to #424; PR #745 remains Draft.

## 2026-12-24 — CardFloatingAction migration audit (M97)

Issue #516 / PR #692 merged into `bluent-v3` as `8fae69481a1eabd6e5d18244e4bdaf2330f2ee3c` from task head `93a91a448117e930ba6f04ade3d4160e5bd90bf7` on 2026-12-17; Issue #516 is closed. The current #424 worktree has no post-merge diff in the component source, parent Card CSS or focused renderer tests. Current focused tests **7/7**. Historical task evidence: full Release tests **902/902**, zero-warning Release builds, Sass/docs/Skills/inventory/links checks, and Chrome/Edge × WASM/production InteractiveServer **48/48** (12 per cell), with no runtime/network errors. Exact task-head hosted CI: **52 success / 4 intentional skips / 0 failures**.

Migration classification: API-preserving / compatible. CardFloatingAction retains only `ChildContent : RenderFragment?`; parent Card owns placement and interaction semantics, while caller-native Button/Link owns its role, name, focus, activation and disabled state. The 4px block-start/logical inline-end overlay is parent CSS; RTL mirrors the corner without reordering controls. Design provenance is Penpot page 117 and four editable boards. Browser-emulated forced-colors/reduced-motion is not native OS acceptance; no spoken AT, human designer sign-off, pixel-diff or WCAG certification is claimed. Detailed review is in `docs/v3/quality/reviews/issue-424.md`. This closes only M97's contribution to #424; PR #745 remains Draft.

## 2026-12-24 — Colors automatic Chart.js palette migration audit (M98)

Issue #530 implementation PR #696 merged into `bluent-v3` on 2026-12-18 as `37b5677855b7018157797cb3f046f96927aab435` from head `d76ff320626f161b369d66958424691d3c150783`; documentation/evidence closeout PR #698 merged as `4fd2716dd531568e0ff69fa36c3993a46b21ba41`. Both commits are ancestors of the #424 worktree. Current focused tests: Colors **5/5**, ChartComposition **12/12**. Historical task validation: Colors + Chart composition **11/11**, full Release tests **910/910**, zero-warning build, Charts scripts build, npm audit 0 vulnerabilities, docs/Skills/link/API inventory checks passed. Exact hosted checks: PR #696 **54 success / 4 conditional skips / 0 failures**; PR #698 **39 success / 4 conditional skips / 0 failures**. Historical browser matrix: **108/108** across Chrome/Edge, WASM gallery and production-published InteractiveServer fixtures.

Migration classification: source-compatible opt-in; no direct Colors parameters. `<Colors />` registers a Chart.js plugin. It applies the per-canvas Fluent palette only when opted in and no dataset/chart/element/global explicit border/background colors exist, preserving Chart.js 4.6.3 default `forceOverride=false` chart-wide behavior. Explicit colors are never overwritten; charts without Colors keep the prior path. Standard controllers use opaque border/50%-opacity background per series; Pie/Doughnut use per-item opaque; PolarArea per-item translucent. No global Chart.js defaults mutation. Chart owns canvas accessibility, keyboard/focus, responsive, theme, RTL and motion; Colors owns only plugin registration/disposal. `DefaultColors` and `Gauge.Colors` are separate APIs.

The shared Chart JS/demo files have later changes from Title/Subtitle/XScale/YScale and demo-transition work, but the inspected changes do not alter M98's palette/precedence logic. Penpot provenance is page 119 and three editable boards. No native OS Contrast Themes, spoken AT, human designer sign-off or pixel-diff acceptance is claimed. Detailed AI review is in `docs/v3/quality/reviews/issue-424.md`. This closes only M98's contribution to #424; PR #745 remains Draft.

## 2026-12-24 — ToolbarButtonItem standalone compatibility migration audit (M99)

Issue #528 / PR #697 merged into bluent-v3 as 4e1c3db3a887568ccb65885713193f3b6c87bf99 from head 15f5828176c3e211199f0e59c669667dcffc1bc7 on 2026-12-18. The current #424 worktree has no post-merge diff in component source, tests, shared ToolbarButton CSS or showcase. Current focused tests **10/10**; exact hosted CI **68 success / 4 skipped / 0 failures**. Historical task evidence: solution tests 920/920, warning-free builds, all host builds/routes, public inventory, and **30/30** Chrome Debug WASM + Release InteractiveServer assertions (Edge was not run).

Migration classification: source/API-compatible; exactly six direct parameters remain (Text, MenuLabel, Icon, OnClick, Dropdown, Appearance), with enum values unchanged. This standalone legacy component is not a modern Toolbar/Overflow child. Preserve the three native render modes (simple, dropdown-only Popover, split command + trigger); generic Dropdown is not automatically a menu. Split Id remains only on the trailing trigger while the primary attribute map filters id without mutating the consumer dictionary; disabled state mirrors native Boolean semantics to both buttons. The legacy toolbar-button class is retained alongside bui-toolbar-button for shared styling. Penpot page 113 is an engineering draft; no human sign-off/pixel-diff, native Contrast Themes or spoken AT acceptance is claimed. See detailed review in docs/v3/quality/reviews/issue-424.md. This closes only M99's contribution to #424; PR #745 remains Draft.

## 2026-12-24 — MenuItemGroup named structural grouping migration audit (M100)

Issue #527 / PR #695 merged into bluent-v3 as f63807a59540e612ce706520a317322db0ae3405 from reviewed head bf891a1379353f106ea4cc86896ff8f06f18225a on 2026-12-18. The current #424 worktree has no post-merge diff in source, focused tests, Menus demo or _menu-list.scss. Current focused tests **4/4**; exact hosted CI **63 success / 4 skipped / 0 failures**. Historical task evidence: full Release tests 924/924, warning-free builds/docs/Skills/inventory/links, and Chrome WASM + production InteractiveServer **110/110** (55 per renderer).

Migration classification: source/API-compatible, two direct parameters (Title required, ChildContent optional), one named structural div[role=group] with visible title IDREF. Safe metadata is forwarded; conflicting semantic/focus/event attributes are filtered. MenuList retains keyboard sequence/traversal, MenuItem owns actions, group never gets focus or menuitem semantics, nested submenu stays isolated. Existing CSS/title styles reused; no new JS/token/resource. Penpot page 119 and three editable boards are AI engineering artifacts, not human sign-off/pixel diff. Browser AX tree is not spoken AT; native Windows contrast/spoken AT remain unverified. Shared Popover repositioning after viewport resize was observed as an out-of-scope issue, not claimed fixed by #527. See detailed review in docs/v3/quality/reviews/issue-424.md. This closes only M100's contribution to #424; PR #745 remains Draft.

## 2026-12-24 — Chart Legend configuration-only child migration audit (M101)

Issue #531 / verification-test PR #700 merged into bluent-v3 on 2026-12-18 from head 905ad51e86c5f2c303728701350b8a84fa45d4a5 as merge 31c12bb67d3d26dcc8f23dbecef4a707fbc58d25. PR #700 adds no new Legend runtime implementation. Current #424 worktree tests: Legend **11/11**, Chart composition contract **6/6**, Chart composition renderer **6/6**. Exact PR CI: **41 success / 4 skipped / 0 failures**. Historical task evidence: full Release tests 935/935, warning-free Charts/Demo.Pages/solution builds, compiled API tests 32/32, docs/Skills/links passed, and Edge /components/charts **44/44** assertions.

Migration classification: additive verification/discoverability only; existing Legend API stays exactly Position (Bottom default) and Display (true default), with required cascading Chart parent. One configuration-only Legend per Chart registers the keyed Chart.js legend plugin; parameter changes replace the plugin; disposal unregisters it. Four positions serialize lowercase. Display=false omits nullable Position from JSON. Canvas-drawn legend entries are not DOM list items or independent focus stops; Chart owns keyboard/live region/data alternative/RTL/theme/motion/resize. No new runtime implementation or public API is claimed.

Penpot page 120 has three editable AI engineering boards. The shared Charts demo was later changed by Subtitle/Title/XScale/YScale and transition issues; Legend source/plugin/tests have no post-merge changes. No native OS Contrast Themes, spoken AT, human designer sign-off or pixel-diff certification is claimed. Detailed review is in docs/v3/quality/reviews/issue-424.md. This closes only M101's contribution to #424; PR #745 remains Draft.

## 2026-12-24 — ToolbarDivider inherited-attribute and overflow migration audit (M102)

Issue #529 / PR #703 merged into bluent-v3 on 2026-12-18 from head 0340337c027636a39fdffd17d7c26b109234f319 as merge 83b359784d7803d9b6f06d595b302c4dd3b51b52. Current #424 worktree tests: ToolbarDivider **5/5** and parent Toolbar **14/14**. Exact hosted CI: **63 success / 4 skipped / 0 failures**. Historical task evidence: full Release tests 940/940, warning-free solution/UI/Demo.Pages builds, Sass, compiled inventory, docs/Skills/links and diff checks.

Migration classification: additive inherited-attribute routing and regression coverage; no direct CLR parameters. Primary Toolbar rendering uses role=separator with perpendicular aria-orientation and forwards inherited Id/Class/Style/safe metadata; structural/focus/event attributes are component-owned and filtered. Overflow rendering delegates to the existing MenuDivider, aria-hidden and decorative, and intentionally does not reuse the primary Id. Tooltip registration stays on the primary representation only. Toolbar/Overflow/Popover/MenuList retain their existing responsibilities. Current source/tests/SCSS have no post-merge diff; later Toolbars showcase updates are not part of this component change.

Historical runtime evidence: Chrome Debug WASM and production InteractiveServer, 500px overflow, Light/LTR and Dark/Persian RTL. Native Contrast Themes and spoken AT are unverified; browser forced-colors emulation was not run. Penpot page 121 has three editable AI engineering boards; no human sign-off/pixel diff is claimed. Detailed review is in docs/v3/quality/reviews/issue-424.md. This closes only M102's contribution to #424; PR #745 remains Draft.

## 2026-12-24 — Chart Subtitle secondary hierarchy and in-place plugin migration audit (M103)

Issue #532 / PR #704 merged into bluent-v3 on 2026-12-18 from head `ae9b25db76a5bded4df723c36356cbb60f10183c` as merge `e6d2d16c612c53816d0f7893e3a6db3afc8a9c61`. The current #424 tree contains the merge and no post-merge diff in Subtitle source/plugin/focused tests. Current tests: Subtitle **10/10**, Chart composition contract **6/6**, Chart render semantics **6/6**. Exact hosted CI: **53 success / 4 skipped / 0 failures**.

Migration classification: API-compatible; ten existing direct parameters remain, including required Text and Display=true. Subtitle is configuration-only, internal Chart.js plugin key subtitle, requires Chart cascade, updates one registered plugin in place and disposes null-safely/idempotently. Theme default changes from shared primary foreground to Fluent secondary foreground; Title keeps primary and explicit caller plugin options override. No independent DOM heading/focus/keyboard surface; Chart owns canvas semantics and data alternative. No unsupported RTL/textDirection option is invented.

Historical validation: 950/950 full Release tests, zero-warning solution/Charts/Demo.Pages/SSR builds, Chart TS build, npm audit 0 vulnerabilities, Docs/Skill/links clean; Edge 159 production InteractiveServer probe **10/10**, Chart family **33/33**. Penpot page 122 / board #532 is an AI engineering proposal, not human sign-off/pixel diff. Native Contrast Themes, spoken AT and native reduced-motion remain unverified. Shared ChartJs.ts #535 change is parent Chart keyboard accessibility lifecycle, not Subtitle color/plugin behavior. See detailed AI review in docs/v3/quality/reviews/issue-424.md. This closes only M103's contribution; #424 remains In progress and PR #745 Draft.

## 2026-12-24 — Chart Title primary hierarchy, demo and lifecycle migration audit (M104)

Issue #533 / PR #706 merged into bluent-v3 on 2026-12-19 from head `35c9a891a9a8764fc8f1a16cef56d9b1a4bbc76e` as merge `70cb723b47196e159f5c7330d8ccf7e460478ae1`. The current #424 tree contains the merge and no post-merge diff in Title source/plugin/focused tests. Current tests: Title **10/10**, Chart composition contract **6/6**, Chart render semantics **6/6**. Exact hosted CI: **53 success / 4 skipped / 0 failures**.

Migration classification: API-compatible; ten existing direct parameters and the pre-existing public ChartTitlePlugin CLR/JSON contract are retained. Title is a configuration-only canvas child with required Chart parent; it validates the cascade, registers once, updates the same plugin in place, and has safe/idempotent disposal. It keeps Fluent primary foreground while Subtitle remains secondary; caller plugin options override theme defaults. The demo now binds all ten parameters and synchronizes the Chart accessible name with live title text. Title itself creates no DOM heading or focus/keyboard surface.

Historical validation: full Release tests **968/968**, warning-free solution/Demo.Pages/WASM Debug builds; Edge production InteractiveServer **11/11** and actual WebAssembly Demo gallery **42/42**, including live edits, data table, keyboard, Light/Dark, Persian RTL, 320px layout and browser-emulated Forced Colors/Reduced Motion. Penpot page123/board #533 is AI-authored engineering evidence; no human signoff/pixel diff. Native Contrast Themes/spoken AT remain unverified. The later #535 ChartJs.ts commit changes parent Chart keyboard metadata repair, not Title API/plugin behavior. See detailed AI review in docs/v3/quality/reviews/issue-424.md. This closes only M104's contribution; #424 remains In Progress and PR #745 Draft.

## 2026-12-24 — HierarchyItemBrowser consumer migration audit (M105)

Issue #539 / PR #705 merged into `bluent-v3` on 2026-12-19 as `1392bf3db16df7616f36ef289fe049f92b1d4101` from head `393a8e2719ec5ceb9636e0a703bb85066c4089d0`. Exact hosted CI: **54 success / 4 skipped / 0 failures**. Comparing against pinned `origin/dev` confirms the old component and supporting selection/path/delegate types existed in 2.x. Existing direct parameters/callbacks/provider types/Dialog fallback/RefreshAsync are retained; ten localizable/accessibility strings are additive (Back/Forward/Up/Rename/Delete labels, tree/path/items region names, New/Rename editor labels). No new package/service/model/JS/CSS/global token is introduced.

Behavior: logical paths normalize slash/backslash; Back/Forward stacks are separate from filename selection; breadcrumbs derive from current path; RefreshAsync now dispatches through the renderer. MustExist and create-mode comparisons are both ordinal case-insensitive. Delete invokes only its delete callback. Nested HierarchyTreeBrowser owns location-tree semantics/keyboard; current-path list stays SelectionMode.None with native Button rows; focus and selection remain separate. Accessible region/control names, RTL and polite empty state are retained. Host remains responsible for authorization and persistence.

Current #424 focused tests **8/8**; Utilities and Demo.Pages Release builds **0 warnings / 0 errors**. Historical full suite **948/948** and Edge runtime **33/33 WASM + 35/35 production InteractiveServer**, zero console/exception/network failures. The Server evidence tests worker-thread RefreshAsync. The headless CDP attempt did not produce a trusted Enter event; physical Enter/Space, native Contrast Themes, physical touch and spoken AT remain unverified. Penpot page 123 is AI-authored engineering evidence, not human sign-off/pixel diff. The canonical component reference's stale ledger pointer was corrected from M103 to M105. Detailed AI review is in docs/v3/quality/reviews/issue-424.md. This closes only M105's contribution; #424 remains In progress and PR #745 Draft.

## 2026-12-24 — RedoToolbarButton migration audit (M106)

Issue #542 / PR #707 merged into `bluent-v3` as `6f82d1d5bc78e86e3654133cc60f66f220144673`; exact hosted checks **47 success / 4 skipped / 0 failures**. Public API remains three direct parameters (required CommandManager, optional Text and Tooltip), same Utilities namespace and ArrowRedo icon. v2 subscribed only to CommandExecuted and called StateHasChanged synchronously; v3 also observes SavePointChanged, uses InvokeAsync, switches/unsubscribes managers safely, ignores stale senders and suppresses callbacks after disposal. This matters because Reset clears both stacks and publishes SavePointChanged rather than CommandExecuted, so the old subscription could leave Redo visually enabled. Host retains history/manager lifetime; ToolbarButton/Toolbar own button and keyboard semantics.

Current #424 test **5/5**; Utilities and Demo.Pages Release builds zero warnings/errors. Historical full suite 963/963; Edge 29/29, Chrome manually inspected without numeric count. Penpot page 124 is AI engineering evidence; no native contrast, spoken AT or physical touch certification is claimed. Detailed review: docs/v3/quality/reviews/issue-424.md. Closes only M106's audit slice.

## 2026-12-24 — UndoToolbarButton migration audit (M107)

Issue #543 / PR #709 merged into `bluent-v3` as `604d5b7fe5f3e617c40299442b95b121d338e274`; exact hosted checks **49 success / 4 skipped / 0 failures**. Public API remains three direct parameters (required CommandManager, optional Text and Tooltip), same Utilities namespace and ArrowUndo icon. v3 adds SavePointChanged observation, renderer-dispatched refresh, identity-safe manager replacement, stale sender filtering and disposal guards. Reset clears history and fires SavePointChanged, while SetSavePoint leaves Undo history intact. The host owns history and manager lifetime.

Current #424 focused test **6/6**; Utilities and Demo.Pages Release builds zero warnings/errors. Historical full suite 979/979; Chrome/Edge InteractiveAuto probes each 20/20. These are not separate forced WASM/Server runs. Penpot page 126 is AI engineering evidence; no native contrast or spoken AT certification. Detailed review: docs/v3/quality/reviews/issue-424.md. Closes only M107's audit slice.

## 2026-12-24 — Chart Tooltip migration audit (M108)

Issue #534 / PR #710 merged into bluent-v3 as 4d2a3e804dc51a32fb82b884b8aed4bb69d22821; exact hosted CI **42 success / 5 skipped / 0 failures**. Current #424 tests: Tooltip **11/11**, Chart composition contract **6/6**, Chart renderer **6/6**. The component keeps one direct Enabled: bool = true parameter, requires the Chart cascade, creates no DOM tooltip, and updates/removes the same Chart.js plugin registration. It is distinct from Bluent's general DOM Tooltip. Chart owns canvas semantics, keyboard/live region and data alternative. No expanded native OS/spoken AT claim is made. Details remain in issue #534's source-specific evidence and review.

## 2026-12-24 — MdiTabList order migration audit (M109)

Issue #540 / PR #708 merged into bluent-v3 as 8b3af0ea26de5645192aa306ccf4e75bbee0a131; exact hosted CI **63 success / 5 skipped / 0 failures**. Current #424 tests: MdiTabOrder **3/3**, MdiTab renderer **6/6**. Three additive parameters (Reorderable, controlled TabOrder, TabOrderChanged) use stable TabId. The shipped interaction is Move Earlier/Later buttons, not drag/drop; primary and More registries synchronize while selection is retained. Historical Chrome WASM 28/28 is pre-rebase and Server 28/28 post-rebase; Edge was not run. Penpot Page 101's primary board was inspected, but the state/accessibility boards were not fully reconciled. Native Contrast/spoken AT remain unverified.
## 2026-12-24 — Chart XScale migration audit (M110)

Issue #535 / PR #711 merged into bluent-v3 as 85b7de1457c4b67204077def1e95d41de186bbee; final PR evidence/docs head cfae973cb9d911a81d553a950df5b81a7046979c adds only docs/Skill updates after the code merge. Project #5 status Done; issue closed. Exact final-head CI **55 success / 5 skipped / 0 failures**.

Current #424 tests: XScale **13/13**, YScale regression **12/12**, Chart composition contract **6/6**, Chart renderer **6/6**. Current Charts, Demo.Pages, Demo.SSR Release builds have 0 warnings/errors. TypeScript/Vite and ESM/UMD syntax checks pass. Generated ESM matches shipped static ESM after LF/CRLF normalization; build outputs were restored after verification.

Historical task evidence: full Release tests **1,007/1,007**, full solution build 0 warnings/errors, Chrome/Edge production WASM **12/12 each**, Edge production InteractiveServer **11/11**, 622 Markdown links and inventory tests passed. The parent Chart.js MutationObserver repair re-establishes canvas keyboard metadata/help/status after WASM host-DOM reconciliation, retains selected point state and disconnects on destroy. XScale itself adds no independent DOM/focus surface and keeps exactly inherited Display/Text. Axis changes mutate the same ChartScale/title instances; duplicate x key is rejected; y key coexists. Numeric Scatter source order remains [3, 5, 10, 12, 16].

Penpot Page 128 contains two editable AI-authored engineering boards. No native OS Contrast Themes, spoken AT, independent human designer sign-off or pixel-diff certification is claimed. YScale source docs and regression tests that appear later in this task tree belong to Issue #536 / PR #714 (M113), not M110. Detailed review: docs/v3/quality/reviews/issue-424.md. This closes only M110's contribution; #424 remains In Progress and PR #745 Draft.
## 2026-12-24 — MdiTabToolbarItem accessible naming migration audit (M111)

Issue #541 / PR #713 merged into bluent-v3 as 2c2ad004ef3506863b68bcf45e2af1acbf0e0956 from PR head d5a3ab10d796d8fe189f502d6a296612e7527859. Exact hosted CI **48 success / 6 skipped / 0 failures**; Project #5 Done and issue closed. Existing public API is unchanged: one direct Document parameter and existing DisposeAsync/command/divider contracts. Non-whitespace Text becomes shared ToolbarButton.MenuLabel; otherwise Tooltip supplies both the primary icon-only aria-label and More-menu item Title, while Tooltip is still passed separately to shared Tooltip behavior. Command order, divider, async callback and CanExecute/native disabled are preserved. MDI keeps manager identity tracking, SavePointChanged/CommandExecuted/service notifications, renderer dispatch and idempotent disposal; shared ToolbarButton/Toolbar/Overflow/Popover/MenuList own their established semantics.

Current #424 tests: component **5/5**, MDI lifecycle **6/6**. Utilities and Demo.Pages Release builds are 0 warnings/errors. Historical full Release tests 999/999; production Chrome InteractiveServer probe **16/16**, zero JS/console/HTTP errors. It verifies “Increase Value” in More, manager replacement, command activation, 320px overflow and Escape focus restoration. No Edge, RTL/Light/Dark, native OS contrast or spoken AT acceptance is claimed; inherited #492 close-focus/soak failures are explicitly out of this issue's acceptance scope. Penpot Page 102 has three editable AI-authored boards; no human signoff/pixel-diff certification. Detailed review is in docs/v3/quality/reviews/issue-424.md.
## 2026-12-24 — Containers host migration audit (M112)

Issue #544 / PR #712 merged into bluent-v3 as 91da3514b3c05e709580e0c496612c76ce08e291 from final head afd1e0cefbe725edbe09931bcb1501ff7dc1e174. Issue is Closed; Project #5 Done. Exact hosted PR checks: **63 success / 6 skipped / 0 failures**. The final hosted compatibility run 50502542631 includes the dedicated Containers probe in all four browser/render-mode cells; the job logs name the four retained JSON reports and screenshot artifact paths.

Current #424 focused tests **6/6**; Release builds UI, Demo.Pages, Demo.SSR and Interactive.Client all with zero warnings/errors. Historical full Release solution tests **1,013/1,013**. Local production runtime matrix: Chrome/Edge × InteractiveServer/WASM **4/4, 68/68 assertions**; hosted exact-head matrix also ran 4/4 dedicated cells. Containers API stays parameterless and composition-only with five child hosts; an internal atomic Scoped registry enforces one host per DI scope, and idempotent IDisposable lease release allows a later interactive root to mount. Public AddBluentUI signature/service contracts are unchanged; non-Scoped shared-host configurations are not verified. Portal Lab now owns exactly one route-local host via its hostless route layout.

Penpot Page 127 has three editable AI-authored boards; no human sign-off/pixel diff. Native Windows Contrast Themes and spoken AT, Light/Dark pixel parity, exhaustive Tab/focus-ring checks and physical touch remain unverified. Browser forced-colors is emulation, not native OS contrast. The old issue-specific review/README Pending/Draft/In-progress wording is superseded by the actual merge and Done status. Detailed audit is in docs/v3/quality/reviews/issue-424.md.

## 2026-12-24 — Chart YScale migration audit (M113)

Issue #536 / PR #714 merged into bluent-v3 as fcbe99d94831a6f7374b6ca12440d90ca3e30e25 from final PR head 6804b17b365d7a377ecaab84e69a6b0660c83870. Issue #536 is Closed; Project #5 Status is Done. Exact final-head hosted CI: **56 success / 6 skipped / 0 failures**, including passing YScale Chrome and Edge WebAssembly jobs and the four-mode Component Lab matrix.

Current #424 tests: YScale **12/12**, Chart composition contract **6/6**, Chart renderer **6/6**. Charts, Demo.Pages and Demo.SSR Release builds all have 0 warnings/errors. Historical full Release tests **1,019/1,019**. Local production probes: Edge InteractiveServer **12/12**, Chrome WebAssembly **13/13**, Edge WebAssembly **13/13**. They verify y-scale option updates on the same Chart adapter, title hide/change/restore, Scatter numeric order and pixel direction, RTL, semantic data table, keyboard/ARIA ownership and 320px layout.

YScale preserves the two inherited parameters Display/Text, Chart parent and ChartScale key y; it adds no separate DOM/focus surface. One XScale and one YScale coexist; duplicate y is rejected. RTL does not invert numeric Y or reorder Scatter source points. Penpot Page 129 has two editable AI engineering boards; no human signoff or pixel-diff certification. Native Windows Contrast Themes and spoken AT remain unverified. The earlier pending-PR statement in this README is superseded by merge fcbe99d9 and final hosted checks above. Detailed review is in docs/v3/quality/reviews/issue-424.md.
## 2026-12-24 — Line hit-testing migration audit (M114)

Issue #537 / PR #716 merged into bluent-v3 as 7d3513949b32a49c2c78a435b53e671ffe265d87 from final head bc56e481a3f4381ae64fe4e5398f547c089f2e2a. Issue #537 is Closed and Project #5 Status is Done. Exact hosted PR CI: **54 success / 7 skipped / 0 failures**.

Current #424 tests: Line contract/hit-test **23/23**, Diagram regression **16/16**. Diagrams and Demo.Pages Release builds both 0 warnings/errors. Historical full Release tests **1,057/1,057**. Separate local real-browser matrix: Chrome/Edge x WebAssembly/production InteractiveServer, **4/4 cells, 68/68 assertions**, zero runtime/network failures.

Line keeps exactly seven direct parameters and one owned LineElement. DrawingCanvas uses closest-point projection on the finite segment, endpoint clamping and Euclidean distance with (12px / canvasScale) + half nonnegative stroke width; this avoids diagonal AABB false positives and keeps screen-space tolerance stable at 0.5x/1x/2x. Circle/Rect AABB behavior and selected-first order remain. RTL preserves coordinates/endpoints. Native Windows contrast and spoken AT are unverified. Penpot Page 131 three editable engineering boards were exported/visually inspected, but remain drafts with no human designer approval or pixel-diff. Hosted PR CI and local runtime matrix are distinct evidence. Detailed review is in docs/v3/quality/reviews/issue-424.md.
## 2026-12-24 — DockBar migration audit (M115)

Issue #545 / PR #717 merged into bluent-v3 on 2026-12-20 as b4275527201c6d335804cf0a9a8b42c7f89af754; final PR head 93dce34a59fd2f9d488bd0a6b8395e650164ffa0. Issue #545 is Closed and Project #5 Status is Done. Exact hosted CI: **51 success / 7 skipped / 0 failures**.

Current #424 tests: DockBar/DockPanel renderer **8/8**. Current Bluent.UI and Demo.Pages Release builds have 0 warnings/errors. Historical full Release suite **1,058/1,058**. Historical live-browser matrix: Chrome/Edge x WebAssembly/production InteractiveServer, **4/4 cells and 160/160 assertions**; this is separate runtime evidence from hosted PR CI.

DockBar keeps four direct parameters (DockName, DisplayTitle, Orientation, RotateItems) and subscribes to five IDockService events, detaching them on DisposeAsync. DockName is the service lookup identity; callers still supply an accessible name for the role=group root. DisplayTitle controls visible panel titles; Orientation changes bar flow; RotateItems is forwarded to child buttons. DockService/DockPanel own registration, activation and docking mode; DockBar is only the presentation host. No new JS, package or service is introduced.

Browser coverage includes service lifecycle, orientation, title display, rotation, active/dock-mode changes, focus, Space activation, RTL, light/dark specimens, 390px/320px layout, reduced motion and browser-emulated forced-colors. Enter is not claimed: the headless CDP harness did not create a trusted native click. No spoken AT run was performed. Penpot Page 132 has two editable Engineering Design Draft boards; no fresh human designer sign-off or pixel-diff certification. The shared DockPanels demo's later changes belong to #663/#421, not M115. Hosted PR CI and the local 160/160 browser matrix are distinct evidence sources. Detailed review is in docs/v3/quality/reviews/issue-424.md.
## 2026-12-24 — MasterContainer migration audit (M116)

Issue #548 / PR #718 merged into bluent-v3 on 2026-12-20 at 06:22:28 UTC as merge commit 76595683c71e7902ee41ceed6fdd395f142218aa; final PR head 6848d4a077ceac076b5617e6aeb8a121b9de6c4e. Issue #548 is Closed and Project #5 Done. Hosted PR checks: **63 success / 7 conditional skips / 0 failures / 0 pending** (70 total entries).

MasterContainer retains its public CLR type and exactly seven direct parameters. Its root now forwards inherited Id, Class, Style and AdditionalAttributes; the unused MediaQuery/private breakpoint and OpenDetails mirrors were removed; Drawer close completion now awaits the consumer OnClose Task. The host continues to own the controlled OpenDetails reset, semantic content and compact-screen dismissal path.

Current focused tests: **3/3**. PR evidence records full Release solution tests **1,061/1,061**, build 0 warnings/errors, compiled CLR contract 34/34, public inventory tests 20/20, docs contract 0 findings, Skill contract 8 reviewed / 0 errors, 651 Markdown files checked, Sass and inventory audits passing. Hosted Component Lab Pilot and Real Browser Lab each passed 4/4 cells. Separately, a Chrome production InteractiveServer probe covered Md/Lg behavior, 800/390/320px layouts, LTR/RTL Drawer placement and the async close/control loop.

Do not overstate the browser evidence: no Edge/WASM task-specific probe, native Windows contrast, spoken screen reader, full theme/forced-colors/reduced-motion matrix, pixel-diff or human design sign-off is claimed. Four owned Penpot Page 133 boards are editable AI-authored proposals. The component is integrated into bluent-v3 but remains unreleased. Full scope and boundaries: docs/v3/quality/reviews/issue-424.md and docs/v3/quality/evidence/issue-548/README.md.
## 2026-12-24 — DockContainer consumer API migration audit (M117)

Issue #546 / PR #720 merged into bluent-v3 on 2026-12-20 at 07:00:44 UTC as merge commit 020993dd3995b671562df34bd3e8648cd80a5ada; final PR head 443cdab06d2aa39fc7799efb85fa6c85f4b63739. Issue #546 is Closed and Project #5 Done. Exact hosted checks: **40 success / 7 conditional skips / 0 failures / 0 pending**.

DockContainer's compiled public surface remains unchanged: four direct parameters and eight inherited common parameters. Computed Id, cascading SplitPanel and JS pointer callbacks are explicitly distinguished from new consumer-settable parameters. No component runtime, service, demo, CSS, JS, localization or package change was made. The task adds four compiled-CLR reflection tests and API/ownership documentation only.

Current focused API + family renderer tests: **12/12**. Hosted Release job confirms full solution tests **1,065/1,065**, zero skipped/failed, and Release build/five-package validation passed with zero warnings/errors. The 1,062 figure in the original PR description is stale and contradicted by the recorded hosted job log. Local dedicated runtime evidence is Chrome production InteractiveServer **33/33**. The initial unmodified harness was 32/33 due to an early virtualizer wait; temporary wait-only correction passed 33/33 with both reports retained.

Do not infer fresh DockContainer Edge/WASM acceptance from generic shared checks or historical #482/#545 family tests. Native Windows contrast, spoken assistive technology, human design sign-off and pixel-diff are not claimed. Penpot Page 135 has two editable DRAFT engineering boards. M117 is integrated into bluent-v3 but remains unreleased. See docs/v3/quality/reviews/issue-424.md and docs/v3/quality/evidence/issue-546/README.md.
## 2026-12-24 — Rect resize-origin migration audit (M118)

Issue #538 / PR #719 merged into bluent-v3 on 2026-12-20 at 07:17:11 UTC as merge commit 694653d2ec205ef79b2dc49e4ef66bb1d74365e9; final source head a8a1a77bc48851b1869f7268d84a2dfee01c0030. Issue #538 is Closed and Project #5 Done. Hosted checks: 49 success / 7 expected conditional skips / 0 failures / 0 pending.

Rect's nine direct public parameters and RectElement lifecycle are unchanged. The shared ElementSelection now captures the diagram-space resize origin on pointer-down so the first pointer displacement is not lost; this applies to all IHasUpdatablePoints, not Rect alone. No public API, CSS, JS, token, dependency or 2.x package change occurred.

Current focused resize + diagram renderer tests: **23/23**. Final hosted Release tests: **1,072/1,072**, zero skipped/failed, Release solution build 0 warnings/errors. Production InteractiveServer probes: Edge 13/13 and Chrome 13/13; Debug Edge WebAssembly manual keyboard/pointer/Dark/RTL smoke also retained. Penpot Page 134 has three AI-reviewed boards; no human designer or pixel-diff sign-off. Native contrast and spoken screen-reader sessions remain unverified.

M118 is integrated into bluent-v3 but remains unreleased. Full evidence: docs/v3/quality/reviews/issue-538.md and docs/v3/quality/evidence/issue-538/README.md.
## 2026-12-24 — Dialog per-instance overlay dismissal migration audit (M119)

Issue #657 / PR #732 merged into bluent-v3 on 2026-12-20 at 14:18:49 UTC as 976b2a2b47b838c2f5a729f83d2e818dcc7a5c0f (final head 84dba327331f31940327de61e4d60bf893b1f8c5). Issue #657 is Closed and Project #5 Done. Hosted checks: **62 success / 7 conditional skips / 0 failures / 0 pending**.

Dialog adds DialogConfiguration.CloseOnOverlayClick (init-only, default true) and DialogConfigurator.SetCloseOnOverlayClick(bool enabled = true), with no Dialog component parameter or IDialogService signature change. DialogContainer owns the sibling Overlay and closes only the captured active modal context if that instance allows pointer dismissal. Explicit close, surface clicks, #418 Escape and modeless behavior are unchanged. Custom Overlay hosts must honor the setting.

Current focused DialogContainer tests: **18/18**. Hosted Release tests: **1,089/1,089**; build 0 warnings/errors. Chrome/Edge × WASM/production InteractiveServer pointer probes: **31/31 per cell**, runtimeErrors empty, with retained CI reports/screenshots. InteractiveServer logs include an HTTPS redirect-port diagnostic; see the issue-specific record.

Penpot page 79 is AI-created/AI-reviewed, not independent human designer sign-off. No native OS Contrast Themes, physical input or spoken AT verification is claimed. Detailed review and evidence: docs/v3/quality/reviews/issue-657.md and docs/v3/quality/evidence/issue-657/README.md.
## 2026-12-24 — Calendar selection callback ordering migration evidence (M120)

Issue #478 / PR #641 merged into bluent-v3 as a78edb3f21f9cd4dcfa477e574f3e84d2807c4ed (final head 0e5e2826721afe95f636e10009e78e3e7b6e12fe). Issue Closed; Project #5 Done. Hosted CI: 64 success / 1 unrelated DataPager skip / 0 failures. Hosted Release tests: 671/671; build 0 warnings/errors.

M120 preserves the public API and enforces adjacent-month order: await MonthChanged before SelectedDateChanged; parent parameter updates crossing month await one notification; same-month changes do not duplicate; standalone focus is queued after the parent selection callback. Current focused tests 11/11; retained four-cell local browser matrix 54/54. Details: docs/v3/quality/reviews/issue-478.md.
## 2026-12-24 — Calendar month-view transition timing migration evidence (M121)

M121 shares PR #641's final merged baseline (a78edb3f21f9cd4dcfa477e574f3e84d2807c4ed, final head 0e5e2826721afe95f636e10009e78e3e7b6e12fe): Issue #478 Closed / Project #5 Done; hosted 64 success, 1 unrelated skip, 0 failures; full Release tests 671/671.

ChangeViewDateAsync updates/clamps the visible date and awaits MonthChanged on actual month changes. Month/year navigation, selection and keyboard callers await this common operation before transition direction and subsequent focus are applied. Same-month updates suppress duplicate notifications; no new public API or animation contract is introduced. Current focused tests 11/11; retained Chrome/Edge x WASM/production InteractiveServer matrix 54/54. See docs/v3/quality/reviews/issue-478.md.
## 2026-12-24 — Popover click ARIA ownership migration evidence (M122)

Issue #457 / PR #599 merged into bluent-v3 at 784738166eae915f7dc1a34c0e3f76a914355694 (final head fe618a0116189b5652363e7822183de8bbb61678); Issue Closed / Project #5 Done. Hosted CI 56/56, Release tests 467/467. M122 preserves existing consumer aria-expanded/aria-controls, manages missing values for click disclosure, and excludes ordinary hover/focus Tooltip triggers from generic disclosure state. AccessibleTriggerState remains opt-in for non-click disclosure. JS tests 34/34, foundation compatibility 8/8, current tests 11/11 and browser evidence 394/394. See docs/v3/quality/reviews/issue-457.md.

## 2026-12-24 — Popover child lifetime and sibling isolation migration evidence (M123)

M123 shares merged PR #599. destroyPopover(triggerId) releases only the target child and per-trigger JS resources; shared Escape listeners remain while another Popover is open. Browser evidence 394/394, four Chrome/Edge × WASM/production InteractiveServer runs, cleanup remaining=0. Hosted CI 56/56; Release tests 467/467. See the issue-specific review.

## 2026-12-24 — Popover native Windows and NVDA acceptance migration evidence (M124)

M124 shares merged PR #599. Native Windows High Contrast Black and White were tested with the detached Popover open; OS settings restored. NVDA 2026.3.0.58174 Speech Viewer confirmed trigger disclosure, detached group name, Switch name/state, Space toggle, Escape dismissal and focus return; original NVDA settings restored byte-for-byte. Browser matrix 394/394; hosted CI 56/56; Release tests 467/467. No Narrator/VoiceOver or blanket library WCAG claim. Full native evidence under docs/v3/quality/evidence/issue-457/acceptance-2026-12-06/.
## 2026-12-24 — DateField API and migration acceptance evidence (M125)

Issue #438 / PR #569 merged into bluent-v3 on 2026-11-28 at 07:43:50 UTC (final head faba12095f9339a513996d50779b268e676b3e53, merge 3107b0396c0213319e5ca68957d27de0a3e3dd06). Issue #438 Closed; actual Project #5 Status Done. Exact-head CI 13/13 workflows success; Real Compatibility Browsers 30/30 enumerated jobs success. Hosted Release tests 219/219; build 0 warnings/errors.

DateField retains seven direct parameters and four DateTime/DateOnly nullable/non-nullable value shapes, with inherited InputBase/BluentField binding. No mechanical public API migration is needed. Documented runtime changes: typed text observes inclusive Min/Max; DateClass reaches Calendar through the DateTime/DateOnly adapter; reversed bounds throw ArgumentException. Culture calendar arithmetic includes 13-month leap years. Existing 2.x source/package/docs are unchanged.

Current #424 worktree DateField tests 25/25. Accepted local probes 82/82 across Chrome/WASM and production InteractiveServer; Component Lab 290/290; acceptance guardrails 12/12; browser cleanup 11/0. Native Windows High Contrast Black/White and targeted Narrator/Chrome + UIA evidence are retained. NVDA/VoiceOver not run; no cross-screen-reader or blanket WCAG claim. See docs/v3/quality/reviews/issue-438.md and docs/v3/quality/evidence/issue-438/README.md.
## 2026-12-24 — Calendar bounded grid and keyboard focus lifecycle migration evidence (M126)

M126 shares merged PR #641 (final head 0e5e2826721afe95f636e10009e78e3e7b6e12fe; merge a78edb3f21f9cd4dcfa477e574f3e84d2807c4ed). Issue #478 Closed; Project #5 Done. Hosted 64 success / 1 unrelated skip / 0 failures; Release tests 671/671, build 0 warnings/errors.

The day grid stays at 28–42 whole-week cells; MonthSelect is bounded by the active calendar's maximum 13 months, and YearSelect pages no more than 12 years. Inclusive date bounds, disabled empty periods, gridcell-only selection ARIA, no day aria-pressed and one roving Tab stop are retained. Hebrew 13-month and Persian Saturday-first RTL coverage exist. Original bounded-grid renderer suite 10/10; current Calendar-focused suite 11/11; local browser adjacent-selection/focus matrix 54/54. No native OS contrast or spoken AT is claimed for Calendar #478. See docs/v3/quality/reviews/issue-478.md.

## 2026-12-24 — AppBusyIndicator migration evidence (M127)

Issue #490 / PR #652 merged into bluent-v3 on 2026-12-14 at 11:43:15 UTC (final head `358e237ab1c3bbcf9932889ca9171e2872a2b1a5`, merge `a6e726513df9f2d9801c3b73aa4b3d4e0d47c32a`). Issue #490 Closed; actual Project #5 Status Done. Hosted CI 13/13 workflows; Compatibility Browsers 30/30 jobs; dedicated AppBusyIndicator 22/22 in each Chrome/Edge × WASM/InteractiveServer cell (88/88). Hosted Release tests 726/726; build 0 warnings/errors.

Public compatibility preserves Style, StatusChanged, SetBusy, legacy SetIdeal and event args; adds AriaLabel plus default-interface IsBusy=false. The reference-counted service protects against underflow, serializes FIFO 0↔1 transitions outside the lock, and the component does subscribe-then-snapshot initialization, renderer-dispatched notifications and idempotent disposal. Host owns aria-busy/live announcements; the indicator stays non-modal/non-blocking.

Current focused tests 8/8. Safari passed both render modes at its 336px WebDriver floor; no Safari 320px claim. Native Windows Contrast Themes and spoken AT were not performed. See docs/v3/quality/reviews/issue-490.md and docs/v3/quality/evidence/issue-490/README.md. #421 wider family ledger remains separate and In progress.

## 2026-12-24 — DrawingCanvas FitToViewport migration evidence (M128)

Issue #503 / PR #677 merged into `bluent-v3` on 2026-12-16 at 05:15:12 UTC (final head `08098436694eb3bf77608759117c48e95b0f8062`, merge `fb100dd6810bcbd98de43d40929ccce9d7d51cc7`). Issue #503 Closed; Project #5 Done. Hosted workflows 9/9 success; Compatibility Browsers 27/30 success, 3 unrelated skips, 0 failures. Hosted Release tests 817/817; build 0 warnings/errors.

DrawingCanvas adds `FitToViewportAsync(padding=32): Task<bool>` and `IAsyncDisposable` cleanup. Fit computes bounded scale/pan through the existing inverse transform, including nested/root element bounds, strokes, connector waypoints and markers. ResizeObserver re-fits after successful fit; explicit pan/zoom exits auto-fit; Fit reactivates it. Disposal releases the JS module, observer and DotNet callback.

Current #424 focused tests 6/6. Generic Edge/WASM compatibility job 101/101; dedicated Edge/WASM Fit feature probe 12/12. Only Edge/WASM has a dedicated Fit-specific report; do not claim Chrome/Server Fit-specific acceptance. Penpot Page 97 remains ENGINEERING PROPOSAL. No physical touch, native Windows contrast or spoken AT acceptance is claimed. Full review: `docs/v3/quality/reviews/issue-503.md`.


## 2026-12-24 — source-backed migration crosswalk completion (M19, M20, M23, M31, M84)

The five historical rows previously present only in the GitHub lifecycle crosswalk now have detailed source/API review records in docs/v3/quality/reviews/issue-424.md:

- **M19 Icon (#429 / PR #558):** Icon compiled API is unchanged between pinned baselines; PR adds source-kind 1em viewport styling, caller precedence, showcase and regression evidence. Exact-head CI 7/7; four browser sessions (234/237 assertions per render-mode cell).
- **M20 Label (#430 / PR #560):** one additive InfoButtonAriaLabel parameter; native label association retained and Info action is a sibling Button using shared Popover. Exact-head CI 8/8; browser evidence 72/72 across Chrome/Edge × en-US/fa-IR WebAssembly.
- **M23 Switch (#435 / PR #565):** intentional breaking v3 API: removes inherited Checkbox-only members and changes LabelPosition to SwitchLabelPosition; stable setting name/native switch semantics. Exact-head CI 8/8; browser evidence 108/108 across four Chrome/Edge × WASM/InteractiveServer cells.
- **M31 FileSelect (#444 / PR #581):** API/callback model preserved; aggregate MaxFiles enforcement and ordered async notification semantics corrected. Exact-head CI 11/11; Component Lab 4/4 browser cells plus scoped Windows native picker/High Contrast and NVDA evidence.
- **M84 CardHeader (#512 / PR #676):** no product API/source/CSS change; five existing parameters remain; only demo/docs/tests/Skill/evidence added. Exact-head CI 11/11; browser evidence 90/90 across WASM, production InteractiveServer and InteractiveAuto.

All five PRs are merged into unreleased bluent-v3; none changed stable 2.x or published a package. Native accessibility and visual-parity boundaries remain issue-specific and are stated in the review.


### 2026-12-24 — M129 compiled CSS consumer override revalidation

Edge 159.0.4402.78 loaded a static fixture containing the actual compiled theme and component CSS from this worktree, with theme before components. Browser getComputedStyle() assertions passed **7/7**: baseline Button radius 4px; unlayered consumer override 13px; borderRadiusMedium token override 14px; normal layered proposal loses to unlayered library CSS (4px); layered !important wins (7px); nested dark scope resolves inverted-neutral background rgb(41, 41, 41) and keeps the 4px radius. Exact asset sizes/hashes, raw measurements and limitations: runtime/m129-css-consumer-overrides-edge.json.

This is a focused static CSS fixture with actual compiled package stylesheets, not a Blazor-rendered OrderDesk consumer. It does not close component-wide old/new computed-style parity, screenshot pixel diff, all breakpoints/themes/overlays, static-asset endpoint delivery, native contrast/reduced-motion, physical touch, spoken AT or human design sign-off. The broad #424 CSS/theme parity gate remains open.


## 2026-12-24 — Penpot design reference inspection for M129

The connected Bluent v3 Design System file contains the Issue #424 board on page **03 · Quality & migration** (page id `07c521b9-e441-80bd-8008-c4ad87df93c3`): **#424 · Consumer migration path & evidence gates · DRAFT**, board id `59611a4e-fe50-805d-8009-22c898bce67a`, size 1600×1260. The board defines five stages (baseline/classify/migrate/verify/adopt-rollback) and four audit domains (public C#/Razor, CSS/theme, runtime/interop, packaging/assets), with separate consumer-validation and rollback gates.

This is the correct design reference, but it remains DRAFT. Its 33 text nodes and structure were read from the live Penpot document; the follow-up PNG export/visual-inspection call timed out, so this pass did not perform a fresh visual/pixel comparison. The earlier exported-PNG check recorded above still verifies the stale title/eyebrow correction; neither check is an independent human sign-off or full component parity acceptance. The design board was not modified in this pass.

## 2026-12-24 — paired OrderDesk consumer runtime smoke (M129)

The Before (2.0.0-issue424) and After (3.0.0-issue424) OrderDesk consumers were Release-built without restore: **4/4 builds passed, 0 warnings / 0 errors**. In Edge 159.0.4402.78 at 980×608, both WASM projects rendered Dashboard, Customers and Orders; Customers displayed the same five active records. Both also rendered their migration-specific API snapshot. Dark mode and RTL toggles worked on each WASM version.

The migration page exposes the intended API difference: legacy Switch as role=checkbox, v3 Switch as role=switch, with the same accessible name “Live updates”; both responded to interaction. The paired minimal InteractiveServer hosts each returned HTTP 200 for /migration-compatibility; package CSS/JS/icon assets, Blazor web script, initializers and SignalR negotiate succeeded, websocket upgrade returned 101, with no server-log errors or fresh browser diagnostics. Development hosting was used so package static-web-assets were resolved.

The Server projects intentionally host only MigrationCompatibility.razor; the full Customers/Orders routes are in the WASM apps. Therefore /customers is not a Server acceptance route. This smoke is not exhaustive CRUD/validation, cross-browser, mobile, native AT/contrast, full screenshot parity or human design acceptance. Full matrix and exact assertions are in the runtime JSON.

## 2026-12-24 — M129 DataGrid frozen-header scroll regression (high severity)

A paired Edge 159.0.4402.78 run of the OrderDesk `/orders` page at 390×844 found a real v3 parity defect. With a 120px frozen `Order` column, 2.x keeps the header and first body cell aligned after RTL horizontal scrolling (both x=230). In v3 RTL, the body cell stays at x=230 while its header moves to x=365 (outside the viewport). In v3 LTR, the body cell stays at x=25 while its header moves to x=-110. The defect therefore reproduces in both directions.

The RTL post-scroll pixel comparison changed **44,147/329,160 pixels (13.412%)** at tolerance 8. The v3 sample root also now carries the required consumer accessible name `aria-label="Orders"`; the four Before/After WASM/Server Release projects were rebuilt after that correction with zero warnings/errors.

Exact measurements, source paths, likely source interaction and reproduction limits are in [the runtime JSON](runtime/m129-datagrid-frozen-header-scroll-edge.json). No product fix was applied in this migration audit. This is a high-severity blocker for frozen-column migration parity; it requires a separate DataGrid-scoped fix and browser regression coverage in LTR and RTL.

## 2026-12-24 — DataGrid frozen-header follow-up tracking

The paired consumer regression is now tracked independently as [Issue #746](https://github.com/vrassouli/Bluent/issues/746), related to DataGrid root #474 and DataGridColumn #508. Its actual Project #5 Status is **Backlog**. No implementation has started; the repository workflow requires the issue to satisfy its Ready gate first. The #424 migration remains In progress and frozen-column parity is still an explicit open acceptance gate. Reproduction remains in runtime/m129-datagrid-frozen-header-scroll-edge.json.
## 2026-12-24 — Cross-cutting migration audit refresh (M09/M11/M12)

- **M09 Typography:** compared pinned 2.x and current v3 source blobs: 9/9 typography/token SCSS files, 20/20 emitted theme CSS files and 3/3 existing icon-font assets are identical. The v3 source contract passes 20 combinations × 17 variables; font continuity audit passes; focused tests pass 7/7. Host-rendered Persian glyph fallback still differed (Tahoma WASM vs Segoe UI production InteractiveServer on Dev01); no universal Persian fallback/IME/spoken-AT acceptance is claimed.
- **M11 Responsive:** existing evidence includes ActionCard 64/64, MediaQuery 63/63, Chart 43/43, DrawingCanvas Fit 12/12 and DataGrid #508 80/80. The paired OrderDesk frozen-header regression after horizontal scroll was not caught by that prior matrix and is now tracked as #746; responsive coverage remains per-component, not blanket.
- **M12 Advanced components:** Bluent.UI.Charts and Bluent.UI.Diagrams retain PackageIds and net10.0; Charts project metadata is unchanged and Diagrams has the ASP.NET Core dependency update plus Localization dependency addition described in the AI review. No package publication is involved.

The above is source/lifecycle reconciliation only. Overall migration acceptance remains open for all remaining child-record review, CSS computed-style/pixel parity, complete callback/lifecycle/overlay browser coverage, native AT/contrast and actual design parity.
## 2026-12-24 — M120–M124 current-source cross-check at 387e0e77

- Calendar source cross-check confirms awaited MonthChanged before SelectedDateChanged for adjacent-month selection, one notification on external month changes, duplicate suppression for same-month updates, and awaited month/year navigation. Existing public callback signatures remain unchanged. Current focused Release tests: 11/11; historical browser matrix: 54/54.
- Popover source cross-check confirms author-preserving ARIA ownership, hover/focus Tooltip exclusion from generic disclosure state, replacement-trigger synchronization and per-trigger child teardown. Sibling surfaces retain the shared Escape listener until the last surface closes. Current Release tests: 11/11; JS bundle contract PASS; JS tests 34/34; foundation compatibility 8/8; retained evidence inspector 394/394 across four browser/render-mode cells, 18 valid PNGs, cleanup remaining 0.
- M124 native High Contrast Black/White and NVDA Speech Viewer material remains the historical Windows execution from 2026-12-06. This session verified the retained files and manifests, not a new Windows/NVDA run. Narrator, VoiceOver and blanket WCAG certification are not claimed.
- These records close only the M120–M124 Calendar/Popover contributions; #424 remains In progress and PR #745 remains Draft pending the remaining migration gates, including the DataGrid frozen-header issue #746.
## 2026-12-24 — CSS custom-property override audit

The 12 old names absent from the same-name v3 bundle were individually traced in pinned 2.x and current v3 source. No explicit overrides were found in the pinned first-party Demo, samples or docs. Most properties were nevertheless declared on component roots, so an external consumer could override them. The audit distinguishes undocumented internal override hooks from supported public CSS API claims and records where v3 splits/inherits/reworks the old behavior (notably Tag and Wizard). No same-name aliases or Product source changes are introduced. External apps must search their own styles for these exact names; the detailed table and migration steps are in css-variable-override-audit.md.
## 2026-12-24 — Paired OrderDesk Chrome + Edge parity & hosted CI at 59115873

- **Hosted CI (commit 59115873):** All **6/6** GitHub Actions workflows on PR #745 passed (Bluent v3 Documentation Contract, Bluent v3 Skill Routing Contract, Bluent v3 Token Contract, Bluent v3 Local Package Boundary, Bluent v3 Baseline Quality Gate, and Bluent v3 Real Compatibility Browsers).
- **Paired Chrome (159.0.8154.113) + Edge (159.0.4402.78) OrderDesk runtime & computed-style parity:** Retained in [runtime/m129-consumer-parity-chrome-edge.json](runtime/m129-consumer-parity-chrome-edge.json). Across both browsers, Before (2.0.0-issue424) and After (3.0.0-issue424) WASM hosts loaded all 6 tested routes (/, /customers, /customers/{id}, /customers/new, /orders, /migration-compatibility) with **0** console errors, **0** page exceptions, and **0** failed HTTP requests.
- **Computed-style & interactive parity:** Light/Dark body surfaces (`rgb(250, 250, 250)` ↔ `rgb(31, 31, 31)` with exact Light restoration), topbar button metrics (4px radius, 32px height), and primary Filter orders button (`rgb(18, 103, 180)`, `rgb(255, 255, 255)`, 4px radius, 32px height) matched identically between 2.x and v3. RTL toggled cleanly (`dir=rtl`, nav moved right of main, no horizontal overflow), OrderFilterDrawer opened and dismissed on Escape, and Switch migrated cleanly from `role=checkbox` (2.x) to `role=switch` (v3) with working pointer + Space toggles in WASM and InteractiveServer After hosts.
- **Responsive breakpoints:** At 390×844 (LTR and RTL) and 320×640 (LTR), /, /customers, and /migration-compatibility reported **0** horizontal overflow across both browsers and both versions. Process cleanup verified `remaining=0`.
- **Remaining open gates:** DataGrid frozen-header horizontal scroll regression remains tracked separately as Backlog [Issue #746](https://github.com/vrassouli/Bluent/issues/746) (not masked here); native Windows Contrast Themes, OS reduced-motion, spoken screen-reader output, and Penpot #424 design sign-off remain open.

## 2026-12-24 — DataGrid frozen-header blocker (#746) resolved & merged into `bluent-v3`

- **Fix merged & closed:** [Issue #746](https://github.com/vrassouli/Bluent/issues/746) was fixed and squash-merged into `bluent-v3` via [PR #747](https://github.com/vrassouli/Bluent/pull/747) (commit `206a11cb`), Issue #746 is closed, and Project #5 Status is `Done`. All **56/56** active CI checks passed on PR #747 (0 failed, 7 path-filtered checks skipped).
- **Verified parity:** Retained evidence in [docs/v3/quality/evidence/issue-746/README.md](../issue-746/README.md) confirms `deltaX = 0` on frozen and scrollable columns across real Chrome (`159.0.8154.113`) and Edge (`159.0.4402.78`) in WebAssembly, published InteractiveServer, and paired OrderDesk `/orders` (desktop & 390×844 narrow viewports, LTR and RTL) with 0 console errors and 0 page exceptions.
- **Branch sync:** `v3/issue-424-migration-path` has merged `origin/bluent-v3` (`206a11cb`).
- **Remaining open gates on #424:** Native Windows Contrast Themes, OS reduced-motion, physical touch, and spoken screen-reader checks on OrderDesk; Penpot board `#424` (`DRAFT`, no human designer sign-off); and remaining historical M01–M119 per-record source reconciliation. PR #745 remains Draft and Issue #424 remains In progress.

## 2026-12-24 — Native Windows OS, NVDA 2026.3.2 & Penpot Fluent 2 review (M129)

- **Native Windows Contrast Themes (OrderDesk After WASM `3.0.0-issue424`, headed Edge):**
  - **High Contrast Black:** `forced-colors: active` = `true`, `prefers-contrast: more` = `true`, `prefers-color-scheme: dark` = `true`; body `rgb(32, 32, 32)` / `rgb(255, 255, 255)`, `/orders` DataGrid header border & text `rgb(255, 255, 255)`, `/migration-compatibility` Switch (`role=switch`) border `rgb(255, 255, 255)`, 0 horizontal overflow, 0 console/page errors. Evidence: [orderdesk-hc-black-report.json](runtime/m129-native-windows-os/orderdesk-hc-black-report.json).
  - **High Contrast White:** `forced-colors: active` = `true`, `prefers-contrast: more` = `true`; body `rgb(255, 250, 239)` / `rgb(61, 61, 61)`, `/orders` DataGrid header border & text `rgb(61, 61, 61)`, `/migration-compatibility` Switch border `rgb(32, 32, 32)`, 0 horizontal overflow, 0 console/page errors. Evidence: [orderdesk-hc-white-report.json](runtime/m129-native-windows-os/orderdesk-hc-white-report.json).
- **Native Windows OS Reduced Motion:** Toggled `SPI_SETCLIENTAREAANIMATION = false` (restored cleanly in `finally`); Edge reported `prefers-reduced-motion: reduce` = `true`, Switch `transitionDuration = 0s`, 0 console/page errors. Evidence: [orderdesk-reduced-motion-report.json](runtime/m129-native-windows-os/orderdesk-reduced-motion-report.json).
- **Real NVDA 2026.3.2 + Windows UIA (OrderDesk `/migration-compatibility`, headed Edge):** UIA exposed `Live updates` as `localizedControlType = "switch"`; NVDA Speech Viewer / debug speech log recorded `'main landmark', 'Migrated v3 usage', 'heading', 'level 1'`, `'Live updates', 'switch', 'on'`, and after native Space key `'off'`. Evidence: [orderdesk-nvda-report.json](runtime/m129-native-windows-os/orderdesk-nvda-report.json) and [orderdesk-nvda-speech.txt](runtime/m129-native-windows-os/orderdesk-nvda-speech.txt).
- **Penpot `#424` design review (owner-delegated, Fluent 2 aligned):** Visually inspected and updated board `59611a4e-fe50-805d-8009-22c898bce67a` in `Bluent v3 Design System` Page `03 · Quality & migration` to `#424 · Consumer migration path & evidence gates · AI REVIEWED`, verified via PNG export with zero text clipping or overlap.
- **Explicit environment boundaries (not claimed):** Physical touch hardware gestures, macOS VoiceOver, and Narrator spoken sessions were not executed in this Windows desktop environment and are not claimed.
