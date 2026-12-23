# Issue #424 — AI-performed migration review

**Review type:** AI-performed technical, documentation and focused browser review
**Reviewed head:** `d5c6a061` (latest API exporter/analyzer); refreshed compiled evidence regenerated on this exact head
**Branch:** `v3/issue-424-migration-path`
**Pull request:** [#745](https://github.com/vrassouli/Bluent/pull/745), draft, targeting `bluent-v3`
**Issue status:** In Progress; this record is not a human approval or acceptance/merge decision.

## Sources and scope reviewed

- Pinned 2.x source baseline: `dde46873cbc5cd388b91e73bfa7ef199267e0136` (`origin/dev`).
- Pinned v3 source baseline: `1b111fd666d3b0e6ed73decfa91a54a8b63ec9b6` (`origin/bluent-v3`).
- Migration guide: `docs/v3/migration/2x-to-3x.md`.
- Migration impact ledger: `docs/v3/design/MIGRATION-IMPACT-LEDGER.md`.
- CSS impact ledger: `docs/v3/architecture/css-migration-impact-ledger.md`.
- Sample: `samples/Bluent.Migration/` (Before/After WASM and InteractiveServer).
- API/static asset evidence: `docs/v3/quality/evidence/issue-424/`.
- Validation scripts: `scripts/quality/run_v3_migration_validation.sh`, `prepare_v3_migration_package_feeds.sh`, API analyzer, asset auditor and regression tests.
- Design proposal: Penpot file **Bluent v3 Design System**, page `03 · Quality & migration`, board `#424 · Consumer migration path & evidence gates` (`59611a4e-fe50-805d-8009-22c898bce67a`), still labelled DRAFT.

## Verification performed

| Area | Result | Evidence / boundary |
| --- | --- | --- |
| Pinned test package feeds | Pass | Five packages built locally from each pinned snapshot; no remote package publication. |
| Consumer compilation | Pass | Before/After WASM and Before/After InteractiveServer Release builds; 0 warnings, 0 errors on the final local run. |
| Public API comparison | Pass for inspected assemblies | Five assemblies; 388 → 399 exported types, 0 removed types, 0 declared public member removals, 11 added types, 91 added effective component parameters, 4 inherited Switch parameters removed, one Switch parameter type change, five assembly version changes. Reflection-row counts overlap the Razor parameter inventory and are not additive. |
| Static asset audit | Pass for sample manifests | 33 → 42 package assets, 105 → 132 endpoints; 10 matching theme CSS hashes unchanged and stylesheet order preserved. JSON identities are package-relative and contain no machine-local roots. |
| Python migration tests | Pass | 32/32 total, including 20/20 API analyzer tests, codemod, asset checks and ledger identity/crosswalk checks. |
| Migration ledger identifiers | Pass | 129 definitions, 129 unique IDs, no numeric gaps M01–M129. Nine later duplicate definitions were renumbered to M120–M128 without deleting historical content; #424 is M129. |
| Quality-gate source contract | Pass | 56/56 regression tests. |
| Docs / Skills / links | Pass | Docs contract 0 findings; Skills contract 8 files/0 errors; 692 Markdown files' local links checked on MacBook (675 on Dev01). |
| Edge WASM smoke | Focused pass | Before checkbox and After switch semantics; v3 pointer activation; Dark mode and RTL controls; 390px no-overflow scan; no diagnostics after restoring fixture `app.css`. |
| Edge published InteractiveServer | Pass for focused pointer smoke | Both post-fix published hosts returned HTTP 200. Edge exposed the named 2.x checkbox and v3 switch; the 2.x checkbox was changed to unchecked and a before/after screenshot confirmed the v3 switch changed from on to off. Diagnostics after the v3 interaction were empty. Chrome consumer execution and broader lifecycle coverage remain open. |
| Hosted CI at the original reviewed head | Historical checkpoint | At `ec036f998f43c0673a0036739f6ebfb503bd77aa`, workflows were still running when this initial review was written. A dated exact-head follow-up for `0b0c6d1e25bea907a320fa72619c0ed5b4bb498e` below supersedes that CI status. |

## Findings and remediation

1. **Fixture stylesheet omission** — the original OrderDesk `app.css` was ignored by a broad repository ignore rule. This caused an asset 404 and exposed the generic `blazor-error-ui` message even though the Blazor runtime remained interactive. The stylesheet was restored byte-for-byte from each pinned baseline and a narrow ignore exception was added. Edge WASM diagnostics were empty on reload after the fix.
2. **Non-reproducible package setup** — earlier local builds depended on a warm NuGet cache. A feed-preparation helper now builds the five packages from pinned detached worktrees; the runner clears only the Issue #424 private package/version cache entries and restores using per-feed NuGet.Config files.
3. **Windows validation differences** — the runner now chooses `py -3` where the Windows Python launcher exists and uses `unittest discover`, avoiding path-as-module issues. The package feed restore also uses a temporary NuGet.Config to avoid Git Bash URL parsing.
4. **Portable asset evidence** — the auditor previously wrote absolute machine paths from manifests into `identity`/`project`. Those values now use logical `package://` identities and Before/After project names; regression tests guard this behavior.
5. **Migration ledger collisions** — duplicate definitions M13–M17, M21, M69, M74 and M83 were preserved but later definitions renumbered to M120–M128. Consumer references for AppBusyIndicator and FitToViewport were corrected; the original historical records remain.
6. **Legacy WASM host advisories** — the Before fixture's ASP.NET Core WebAssembly, DevServer and WebUtilities host dependencies were updated to patched 10.0.16. This changes only sample host/toolchain dependencies; all Bluent 2.x package references remain pinned to the original 2.x package snapshot.

## Open acceptance gates

- The full source-by-source reconciliation of M01–M119 is not complete. Unique IDs are an identifier-integrity result, not proof that each historical entry has been checked against source/history and current GitHub state.
- CSS/Theme reconciliation still needs full source-backed consumer impact analysis, cascade and portal/overlay checks, and computed-style/screenshot parity. Lexical selector counts alone are not compatibility proof.
- The hosted repository component matrix is separate from this OrderDesk migration consumer. Focused Before/After interaction evidence now covers all four browser/render-mode pairings (Edge/Chrome x WASM/production-published InteractiveServer). Chrome WASM also has Space-key v3 activation and a 390x844 Dark+RTL responsive smoke. Exhaustive lifecycle/callback/overlay/keyboard and native accessibility coverage remain open.
- Broader JS/runtime lifecycle/disposal coverage, native Windows Contrast Themes, native reduced-motion settings and spoken screen-reader acceptance have not been performed.
- The owned Penpot migration board remains DRAFT; no independent human designer sign-off or pixel-diff acceptance is claimed.
- Codemod transformations must continue to be assessed for semantic ambiguity; uncertain runtime/behavior changes require explicit manual-review diagnostics rather than speculative rewrites.

## Review decision

**Not accepted / not ready to close.** The current changes provide a reproducible migration baseline, sample compile evidence, API/asset comparison, focused Edge smoke, and unique ledger identifiers. The open gates above remain material to Issue #424's acceptance criteria. Keep PR #745 Draft and Issue #424 In Progress until those gates are closed and exact-head CI is confirmed.


## 2026-12-22 follow-up review

**Follow-up head:** `0b0c6d1e25bea907a320fa72619c0ed5b4bb498e`. This is a follow-up to the original review above; the original reviewed-head field is intentionally retained as historical provenance.

- Re-queried the exact PR-head workflow runs. **Baseline Quality Gate**, **Documentation Contract**, and **Real Compatibility Browsers** all completed successfully. The browser workflow reported 18 successful jobs, 4 skipped jobs and 0 failures. This hosted component matrix is not claimed as the OrderDesk consumer's own cross-browser acceptance matrix.
- Re-published and launched the Before and After InteractiveServer fixtures from this worktree. Both `/migration-compatibility` routes returned HTTP 200. In Edge, the Before `Live updates` checkbox was successfully set to unchecked. The After `Live updates` switch was pointer-activated; a before/after screenshot showed its visible state changing from on to off. The subsequent browser diagnostics were empty.
- This resolves the prior narrow post-fix Edge InteractiveServer interaction gap. It does not certify Chrome execution of the migration consumer, complete callback/event/lifecycle/overlay behavior, CSS computed-style/pixel parity, native Windows Contrast Themes, native reduced-motion settings, spoken assistive technology or full per-record ledger reconciliation.
- The owned Penpot #424 board remains DRAFT. No human designer sign-off, pixel-diff approval or native assistive-technology result is claimed.

**Updated decision: Not accepted / not ready to close.** Exact-head hosted CI and focused post-fix Edge Server interactions now pass, but the remaining acceptance gates above and the full source/history reconciliation of M01–M119 are still material. Keep PR #745 Draft and Issue #424 In Progress.


## Lifecycle follow-up - 2026-12-22

The Ledger now includes a 113-row GitHub lifecycle crosswalk: M01-M08, M10, M13-M82, M84-M105 and M108-M119. This includes the verified merged PRs #554, #562, #564, #565, #498, #575, #558 and #560 for the respective early records. Thirty-six stale lifecycle headings were refreshed against closed issues and merged PR metadata. PR #607 is recorded as superseded by merged #611; #700 is test-only. M83 and M106-M107 are excluded without direct merged-PR evidence. The 16 migration unit tests, including the new crosswalk uniqueness/omission assertions, pass.

This does not substitute for checking each record's original source/defect, API and compatibility classification, actual merged diff, demo, design, or evidence. The original source/history audit remains open. The decision remains **Not accepted / not ready to close**; PR #745 stays Draft and Issue #424 stays In Progress.

## Chrome InteractiveServer follow-up - 2026-12-22

**Verified commit:** `6d273c2d4c32d1e6066bebb44db1bb5359f422d1` (this evidence follow-up is pending a subsequent commit).

- Re-launched the production-published Before/After InteractiveServer fixtures in Chrome. Both routes returned HTTP 200. Before exposed the named `Live updates` checkbox; setting it unchecked succeeded. After exposed the named `Live updates` switch; pointer activation changed the screenshot from on to off. Browser diagnostics after the v3 interaction returned no entries.
- This adds a focused Chrome Server pass to the previous Edge Server evidence. The screenshots were visually inspected in-session; they are not checked in as files or treated as pixel-parity approval.
- The browser matrix for the prior code head showed 44 checks: 4 successful, 7 skipped, 19 in progress and 14 queued, with no failures. On that same head the Documentation Contract passed and Baseline Quality Gate remained in progress. This snapshot is provisional and will be superseded by checks on the next documentation/evidence commit.
- Chrome WASM consumer execution, a complete four-way browser/render-mode matrix, exhaustive lifecycle/callback/overlay/keyboard coverage, pixel parity, native accessibility testing and source/API reconciliation remain open. The review decision remains **Not accepted / not ready to close**.

## WASM consumer browser follow-up - 2026-12-22

**Verified source:** the Release `Before` and `After` WASM fixtures were published from `v3/issue-424-migration-path` to temporary local directories and served as static hosts. Both `/migration-compatibility` routes returned HTTP 200.

- Edge and Chrome both exposed the 2.x `Live updates` control as a checkbox and the v3 control as a switch. The 2.x checkbox was set unchecked and the v3 switch was pointer-activated to off in each browser; Edge diagnostics and Chrome diagnostics after the v3 actions were empty.
- In Chrome, Space-key activation changed the focused v3 switch from off to on; screenshots show the off/on states. Both Before and After were also inspected at 390x844 in Dark+RTL. Snapshot geometry found no visible element outside the viewport (root width 375px alongside the vertical scrollbar).
- Together with the prior Edge + Chrome production-published InteractiveServer smoke, this gives focused interaction evidence for all four browser/render-mode pairings. It is not complete callback/navigation/history/error/lifecycle/overlay/keyboard coverage, pixel parity, native contrast/reduced-motion/assistive-technology acceptance, or Penpot sign-off. Screenshots were inspected in-session but are not stored in the repository.
- The AI review remains **Not accepted / not ready to close** pending the outstanding source-by-source ledger validation, actual design comparison and broader accessibility/runtime acceptance.


## Latest exact-head follow-up — 2026-12-22 (`fddc4037ad5bbad4d7b782084d452189b056d4c8`)

- MacBook was fast-forwarded to the GitHub task-branch head `613d7f91` before integrating the pending local documentation changes. The duplicate-ID notes that had become stale after upstream renumbering were discarded rather than replayed: AudioCapture remains M74, FitToViewport is M128, and Calendar uses M120/M121. The new Issue #424 migration record is M129. No source, package, release, Dev or main branch was modified.
- Commit `fddc4037` adds the Issue #424 migration-ledger record, the compiled CSS/static-asset impact analysis, the v3 README migration entry points and a regression update for the 129 contiguous ledger IDs. Four files changed; the branch was pushed and fast-forwarded into the dedicated Dev01 worktree.
- Dev01 ran `scripts/quality/run_v3_migration_validation.sh` using the pinned local 2.x and v3 feeds. All four PackageReference consumers (Before/After WASM and Before/After InteractiveServer) restored and Release-built successfully with **0 warnings and 0 errors each**. Five-assembly reflection completed with no failures (388 → 399 exported types, 0 type removals, 0 declared public member removals, 91 added effective component parameters, 4 removed inherited Switch parameters and one parameter type change). Asset audit reproduced 33 → 42 package assets and 105 → 132 endpoints with unchanged stylesheet order.
- Dev01 Python migration tests passed **16/16**; the focused Ledger suite passed **3/3**. Docs contract passed with 0 findings; Skills contract passed with 8 files and 0 errors; Markdown links were checked in 675 files. The worktree remained clean after evidence regeneration and `git diff --check`. MacBook independently passed the same 16/16 migration tests, Docs/Skills contracts, and link validation across 692 Markdown files.
- Exact-head GitHub Actions for `fddc4037` were checked: Documentation Contract **success**, Skill Routing Contract **success**, Baseline Quality Gate **in progress**, Real Compatibility Browsers **queued** at the observation time. No all-green claim is made until the latter two finish. The previous `613d7f91` browser workflow had an unrelated Native Zoom browser-cleanup error under #425 after its product assertions passed; the new head's browser workflow must be checked independently.
- **Decision remains Not accepted / not ready to close.** Full source/history/API/compatibility reconciliation of M01–M119; computed CSS/cascade and screenshot parity; broader runtime lifecycle/callback/overlay/keyboard coverage; forced-colors/reduced-motion and native accessibility; and actual parity review of the DRAFT Penpot #424 board remain open. PR #745 stays Draft and Issue #424 stays In Progress.


## 2026-12-22 — expanded lifecycle reconciliation (113 rows)

The first twenty ledger entries were checked against GitHub issue state and actual PR metadata, then added to the lifecycle crosswalk only where a direct merged integration PR was established:

| Ledger rows | Issue(s) | Merged PR(s) | Merge date(s) |
| --- | --- | --- | --- |
| M01-M05, M13-M18 | #428 Button | #554 | 2026-10-30 |
| M06 | #432 TextField | #562 | 2026-11-14 |
| M07 | #434 Checkbox | #564 | 2026-11-18 |
| M08 | #435 Switch | #565 | 2026-11-18 |
| M10 | #417 CSS architecture; #418 token/theme foundation | #498; #575 | 2026-10-11; 2026-11-29 |
| M19 | #429 Icon | #558 | 2026-11-04 |
| M20 | #430 Label | #560 | 2026-11-08 |

The positive crosswalk now has **113 unique rows** covering M01-M08, M10, M13-M82, M84-M105 and M108-M119. M09 (typography), M11 (responsive layout) and M12 (advanced components) remain cross-cutting planning risks without a single direct merged PR mapping. M83 and M106-M107 remain excluded because a matching direct merged-PR record was not established. The existing note that PR #700 is verification/tests only and M50's #607 was superseded by #611 remains unchanged.

This remains a **lifecycle-only** reconciliation. It establishes integration status, not per-record re-verification of source/API/compatibility, merged diff, CSS runtime, design, or accessibility evidence. It does not close the M01-M119 source/history review gate. The review decision remains **Not accepted / not ready to close**.


## Latest compiled consumer and API follow-up — 2026-12-22 (`fabb1bba`)

- Exact source/task head: `fabb1bba` on `v3/issue-424-migration-path`. The new reflection exporter/analyzer and regression tests were built/run on Dev01 from pinned local 2.x and v3 package feeds.
- Before/After WASM and Before/After InteractiveServer PackageReference consumers each restored and Release-built successfully with **0 warnings / 0 errors**. Reflection completed for five assemblies with zero failures; asset audit reproduced 33 → 42 package assets and 105 → 132 endpoints with stylesheet order unchanged.
- API inventory: 388 → 399 exported types; 0 type removals; 0 declared public member removals; 11 added types; 91 added effective component parameters; 4 removed inherited Switch parameters; one Switch parameter-type change; 5 assembly identity version changes. The 375 additional reflected member rows overlap the component-parameter inventory and are not additive findings.
- New API dimensions are now captured and compared: type-level generic constraints, method generic constraints, exact enum names/underlying values and repository-relative consumer output paths. Results: **0 generic-constraint changes**, **0 generic-method constraint changes**, and one enum change (`Bluent.UI.Components.BadgeColor`) with `Severe = 8` added, `Sever = 4` retained and no removals or numeric changes. This is correctly classified as additive.
- MacBook + Dev01 regression suite: **23/23 Migration tests**, including 11 API analyzer cases; focused Ledger **3/3**. Dev01 Docs contract **0 findings**, Skills contract **8 files / 0 errors**, local Markdown links **675 files**; MacBook docs/skills/links also passed (692 links). All three JSON files contain repository-relative paths only; scanning found no checkout-root paths.
- **Decision remains Not accepted / not ready to close.** Full source/history/API/compatibility reconciliation of M01–M119; compiled CSS cascade/computed-style and screenshot parity; exhaustive browser callback/lifecycle/overlay/keyboard and additional responsive coverage; forced-colors/reduced-motion plus native OS/spoken accessibility; and actual parity review of the DRAFT Penpot #424 board remain open. No human designer signoff or native AT result is claimed.


## 2026-12-22 — Published consumer browser follow-up (Dev01 / Chrome)

- Published Before/After InteractiveServer consumers from `0dada7c1ad1a50dd10e37c79fa4e57e2f60546a3` to separate temporary folders and launched them with the published folders as their working directories. Both migration routes and the `app.css`, theme CSS and component CSS endpoints returned HTTP 200 with non-empty payloads. Before/After component CSS measured 117,963 / 215,756 bytes; the default theme CSS was 166,423 bytes in both; app.css was 11,781 bytes in both.
- At 1440px, both pages computed the Fluent/Segoe UI body stack and matched the sample section width/padding. At 320px and 390px, the visible DOM bounds scan found no horizontal overflow in either version.
- The 2.x switch remained a named checkbox (56×36px); the v3 switch was a named switch (56×24px), both “Live updates”. Chrome pointer interaction toggled each off; in-session screenshots showed the changed state. The Avatar root was a generic container in 2.x and had `role=img` in v3. Browser diagnostics after the interactions were empty.
- The screenshots were visually inspected in-session but not saved as repo PNGs; there is no pixel-diff or native OS/AT claim. This remains a focused Chrome/production-published InteractiveServer consumer check, not exhaustive component, lifecycle, keyboard, overlay, callback or computed-CSS acceptance. Local Edge UI could not be opened in this follow-up; earlier retained Edge consumer probes and exact-head hosted CI remain the Edge evidence.


## 2026-12-22 — Component Tag / Razor parameter contract inventory expansion

The reflection exporter now records candidate component tags by package assembly (exported concrete CLR classes implementing `IComponent`, with full type, namespace, CLR name, candidate tag name and generic marker). The analyzer emits per-assembly inventories and counts and detects added/removed candidates. These are not definitive resolved Razor tag names because consumer `_Imports.razor`, `@using`, aliases, collisions and markup usage are not captured by assembly reflection.

The parameter inventory additionally records declaring type, all custom attributes, `DefaultValueAttribute` metadata, `[EditorRequired]`, required-member metadata, public-setter and init-only state, and an `EventCallback` marker (the full property type preserves generic arguments). Public interface additions/removals are compared independently from base type changes. Metadata changes are reported as review candidates even when the property type also changes.

Reflection cannot establish C# initializer/runtime defaults from `DefaultValueAttribute`, nor prove Razor `@bind`, event ordering, JS interop or lifecycle/disposal. Those remain explicit source/consumer/browser acceptance requirements. MacBook validation: **26/26 Migration tests**, including **14/14 API analyzer tests**; MigrationAudit Release build **0 warnings / 0 errors**; Docs contract **0 findings**, Skills contract **8 files / 0 errors**, Markdown links **692 files**, and v3 public inventory contract pass. Dev01 snapshot regeneration is still needed before quoting actual tag and parameter metadata delta counts.


## 2026-12-23 — final reference-nullability, interface and source contract review (`d5c6a061`)

The final analyzer refinement replaces raw nullable-attribute byte comparison with `NullabilityInfoContext` type trees. Only reference-type nodes are compared; nested references under value-type wrappers are retained; value-type-only `Nullable<T>`/numeric properties are excluded. Effective ReadState and WriteState transitions are classified by direction. Interface names embedded in Bluent generic arguments are normalized for assembly version, so version-only identity differences do not masquerade as public interface changes.

**Exact Dev01 result across five pinned assemblies:**

- 388 → 399 exported types; 11 added, 0 removed; 0 declared public member removals.
- 91 effective Razor parameters added, 4 removed inherited Switch parameters, and one parameter type change (`Switch.LabelPosition`).
- 139 candidate concrete `IComponent` tags in each version; 0 additions / removals. This is still a CLR candidate inventory, not resolved consumer Razor imports/aliases.
- 11 added public interface edges across 9 types; 0 removed. All are additive: `Checkbox<TValue>`, `MaskedField`, `MediaQuery`, `NumericField<TValue>`, `PropertyEditor` and `TextField` add `IAsyncDisposable`; `Containers` adds `IDisposable`; `DrawingCanvas` and derived `Diagram` add both. The source implementations dispose the module/listener, host lease, command-manager subscription or viewport interop they own. Direct lifecycle assertions exist for Checkbox, Containers, MediaQuery, DrawingCanvas and Diagram; other cleanup paths were source-inspected, not separately claimed as dedicated disposal tests.
- 5 reference-nullability widenings, 0 narrowings, 0 annotation-only add/remove and 0 mixed. They are `NumericField<TValue>.ParsingErrorMessage`, `MinimumErrorMessage`, `MaximumErrorMessage`, `OverflowErrorMessage`, and the value type of `MdiTab.Parameters` (`object` → `object?`).
- 4 non-nullability metadata records: `Avatar.InitialsSeperator` becomes Obsolete but is retained; `Switch.Label`, `LabelPosition` and `Required` move their declaring type from `Checkbox<bool>` to `Switch`. No `EditorRequired`, `DefaultValueAttribute`, public setter, init-only, or `EventCallback` metadata changed.
- 0 type generic-constraint changes; 0 method generic-constraint changes; `BadgeColor.Severe = 8` is the sole enum addition and is additive, retaining `Sever = 4` and all existing values. Five assembly identity versions change 2.0.0.0 → 3.0.0.0, recorded separately.

### Source-level interpretation of the five nullable widenings

1. Four NumericField error-message properties were non-nullable `string` values with hard-coded English initializers in 2.x. v3 declares them `string?` without an inline initializer and formats validation using `property ?? GetResource(...)`. A non-null consumer override remains supported; null intentionally selects the localized resource. Consumer code that dereferences these public properties should account for nullable annotations.
2. `MdiTab.Parameters` changes from `Dictionary<string, object>?` to `Dictionary<string, object?>?`. The outer dictionary remains optional; the value type now explicitly allows null. v3 clones it into a `Dictionary<string, object?>` before adding the `CommandManager` and forwarding it to the dynamic component. CLR generic identity is unchanged; this is nullable-reference metadata and flow-analysis guidance.

The analyzer now reports these as five read/write nullability widenings rather than breaking CLR signatures. This does not claim that compile-time nullable warnings are irrelevant: consumers compiling with nullable analysis may see new flow warnings when reading the affected properties or dictionary values.

### Exact-head local verification

- Dev01 runner: all four Before/After WASM and InteractiveServer consumers restored and Release-built with **0 warnings / 0 errors each**; five-assembly reflection had zero failures; static asset audit 33 → 42 assets and 105 → 132 endpoints, stylesheet order unchanged.
- Python Migration tests **32/32** (API analyzer **20/20**); focused Ledger tests **3/3**. The API evidence JSON files are portable repository-relative snapshots.
- MacBook quality gates previously passed: Docs contract 0 findings, Skills 8 files / 0 errors, 692 Markdown links, public inventory drift check clean, MigrationAudit Release build 0 warnings / 0 errors. Re-run after documentation edits before the next commit.

**Residual acceptance gates remain:** per-record source/history/compatibility evidence for M01–M119; actual consumer Razor tag/import reconciliation; CSS computed-style/cascade and screenshot pixel parity; exhaustive keyboard/focus/callback/lifecycle/overlay/navigation and more viewport coverage; native forced-colors/reduced-motion/spoken AT; and actual parity review of the DRAFT Penpot #424 board. No human designer sign-off, native AT result or pixel-diff is claimed. Keep PR #745 Draft and Issue #424 In Progress.


## Penpot source/render verification — 2026-12-23

The canonical editable design was inspected in Penpot itself: file `Bluent v3 Design System` (`b64f6665-c9ab-80b5-8009-c4ac99d9d000`), page `03 · Quality & migration` (`07c521b9-e441-80bd-8008-c4ad87df93c3`), board `#424 · Consumer migration path & evidence gates · DRAFT` (`59611a4e-fe50-805d-8009-22c898bce67a`). The board contains five migration phases, classification rules, four audit domains (Public C#/Razor; CSS/Theme; Runtime/Interop; Packaging/Assets), Consumer Validation, Rollback & Safety and the scope boundary.

A genuine Penpot rendering defect was found: the `Eyebrow` and `Title` shape getters returned the intended text, but SVG/PNG exports still contained stale text (`18-family Fluent parity audit`). The two text shapes were re-authored in the Penpot document by writing a temporary suffix, awaiting layout, then restoring the intended wording and awaiting layout again. Final exported board SVG verification now reports **0** stale-title occurrences, **1** `A verifiable 2.x → 3.x consumer migration` title and **1** current Issue #424 eyebrow. The final exported PNG was visually inspected and shows the corrected title/eyebrow while retaining all phase cards and audit/validation/rollback panels.

The board remains explicitly **DRAFT**. This agent-performed source/render correction does not constitute independent human designer approval, implementation pixel-diff acceptance or native accessibility sign-off. The PNG was inspected in-session but is not stored as a repository image artifact.

## 2026-12-23 — Button migration source audit slice (M01–M05, M13–M18)

**Scope and exact source comparison.** This is a source/contract review slice for the Button family, not a completion claim for the full M01–M119 ledger. The pinned 2.x baseline is `dde46873cbc5cd388b91e73bfa7ef199267e0136`; the v3 integration baseline is `1b111fd666d3b0e6ed73decfa91a54a8b63ec9b6`; the task head at review start was `edf7c8314ead72e9651cf027552f6b971b7db206`. The current task-branch Button implementation has no source drift from `origin/bluent-v3` for `Button.razor`, `Button.razor.cs` or `_button.scss`. Compared the v2/v3 Button source, enum declarations, component stylesheet and the relevant render/compatibility test contracts.

### Per-record findings

| Ledger row(s) | Source-level result | Migration classification / residual |
| --- | --- | --- |
| M01 | `ButtonAppearance` retains `Default`, `Primary`, `Danger`, `Outline`, `Subtle`, `Transparent` in the same declaration order. No rename to `Secondary` and no loss of `Danger` is present. | No enum API break found. `Default` remains the public default value; Fluent naming is a design mapping only. |
| M02 | `ButtonSize` retains `Small`, `Medium`, `Large`; `ButtonShape` retains `Rounded`, `Circular`, `Square`; `Compact` remains a direct `bool` parameter. The Button stylesheet diff is limited to focus-visible presentation; size, shape and compact rules are unchanged from the pinned 2.x source. | No size/shape enum or parameter break found. This does not certify target-size adequacy at all zoom levels or touch devices. |
| M03 | Direct `Text`, `Icon`, `SecondaryText`, `TextClass`, `Orientation` and `Rotated` parameters remain declared. The rendered sequence remains icon → primary/secondary text → optional dropdown indicator → badge. v3 adds `aria-hidden` to Button-owned glyphs and `dir="auto"` to the text wrapper. | Content API/sequence retained; additive DOM/AX and localized text-direction behavior. Caller-owned icon-only naming remains required. |
| M04 | `OnClick`, `Href`, `Dropdown`, `DropdownPlacement`, `ShowDropdownIndicator` and split-button composition remain. The v3 disabled-Href path deliberately changes from an anchor-like disabled link to a native disabled `button`; click handling now returns before invoking callbacks when disabled. Managed Button menus add explicit trigger/surface relationships and awaited Popover show behavior. | Documented DOM/interaction migration for disabled links and managed menus. Consumers querying a disabled link as an anchor must update. Current MenuList disabled-item focus semantics are governed by later #462/#517 work, not the historical #428 baseline. |
| M05 | `Toggled`, `ToggledChanged`, `Badge`, `BadgeHorizontalPosition` and `BadgeVerticalPosition` remain direct parameters. `Toggled=null` is ordinary Button behavior; populated `bool` state is component-owned pressed state for native Button actions. Badge wrapper and position classes remain. | No direct API break found; additive `aria-pressed` semantics when the component owns a toggle state. No tri-state ToggleButton claim is made. |
| M13 | A populated `Toggled` emits one component-owned `aria-pressed` value; null leaves caller-provided `aria-pressed` untouched. Enabled navigation anchors are not assigned generated toggle state. | Additive, conditional accessibility state; caller state is preserved when the component does not own it. |
| M14 | Enabled `Href` renders an anchor; disabled `Href` selects a native button and the click handler suppresses callback execution. | Intentional disabled-link markup and activation change; no callback path for disabled control. |
| M15 | Button-managed dropdown triggers expose `aria-haspopup="menu"`, a stable `aria-controls`, and a collapsed SSR value; the interactive Popover runtime owns live expanded-state updates. Caller conflicts for the managed relationship are filtered case-insensitively while unrelated attributes pass through. | Additive menu semantics and managed state ownership. The 2026-10-30 208/208 browser result is historical for the pre-#462 disabled-item traversal behavior and must not be used as evidence for the current disabled-focus contract. Current downstream evidence is #462 (304/304, disabled item remains focusable but cannot activate) plus #517's disabled-leaf non-activation guard. |
| M16 | Both Regular/Filled Button-owned glyphs and generated dropdown indicators are `aria-hidden`; caller `aria-label` is still forwarded for icon-only Buttons. | Additive accessible-name correction. The component intentionally does not infer a label from an icon identifier. |
| M17 | The inner text wrapper now uses `dir="auto"`; host direction continues to govern outer layout and icon mirroring. | Additive localization behavior; text reading direction is separated from host layout direction. |
| M18 | CSS uses `:focus-visible` with a 2px outline and offset; split-button segments use an inset ring; Dark selects the documented brand foreground fallback; forced-colors uses system `Highlight`; disabled controls suppress the ring. | Additive keyboard-focus presentation. Native Windows Contrast Theme was exercised in the #428 handoff, but that is not a screenshot pixel-diff or a spoken screen-reader result for Issue #424. |

### Verification rerun and linked browser evidence

- `python3 scripts/quality/check_v3_button_api_baseline.py`: **0 errors**; all 20 direct parameter names and all three baseline enum sets are present. This guard is a presence check, not by itself a complete binary-compatibility certificate.
- `ButtonToggleSemanticsTests`: **11/11 passed** on MacBook, Release configuration.
- `test_v3_button_fluent_compatibility.py`: **4/4 passed**. It verifies all 30 documented public Button/base members are represented in the Fluent crosswalk, the boolean-only toggle statement, pinned Fluent versions and the explicit brand/AT boundaries.
- Existing Button family browser evidence remains linked from `docs/v3/quality/FLUENT2-BUTTON-COMPATIBILITY.md`, `docs/v3/quality/BUTTON-TOGGLE-ARIA-SLICE.md` and `docs/v3/quality/BUTTON-MENU-KEYBOARD-SLICE.md`: Chrome/Edge Debug WASM focus probes (215/215 each); expanded aria-haspopup probes (211/211 each); and the published Chrome/Edge × InteractiveServer/InteractiveWebAssembly 208/208 menu baseline. The latter predates #462's disabled-item traversal change and is explicitly not treated as current evidence for that behavior. The newer #462 report records 304/304 with disabled-item focus and Enter/Space non-activation; #517 adds the disabled-leaf guard coverage.

### Review decision for this slice

No missing Button parameter, removed enum member, changed size/shape enum, or unrecorded direct API break was found in the rows reviewed. The disabled-Href DOM change and new ARIA/focus/localization behavior are deliberate and evidenced. **M01–M05 and M13–M18 have source-level review coverage now; this does not close their broader visual/design acceptance gates and does not complete the M01–M119 review.** Pixel-level Penpot/runtime comparison, comprehensive zoom/touch target measurement, whole-family CSS cascade parity, and spoken assistive-technology output remain outside this slice. No maintainer/designer sign-off is inferred. Issue #424 remains In progress and PR #745 remains Draft.

## 2026-12-23 — TextField, Checkbox and Switch migration source audit (M06–M08)

**Source pins and scope.** Compared the pinned 2.x `origin/dev` source at `dde46873cbc5cd388b91e73bfa7ef199267e0136` with v3 `origin/bluent-v3` at `1b111fd666d3b0e6ed73decfa91a54a8b63ec9b6`. This review covers the consumer-visible source/API and selected native/runtime behavior for ledger rows M06–M08. It is not a full Penpot pixel-diff or a native spoken AT audit.

### M06 — TextField

- The six direct parameters remain present with the same names/types/defaults: `Rows:int?`, `ResizeTextarea:bool`, `GainFocus:bool`, `DigitOnly:bool`, `AsciiDigits:bool`, `ArabicToPersianConversion:bool`. The framework contract remains `InputBase<string?>` (`Value`, `ValueChanged`, `ValueExpression`, `EditContext`); inherited Start/End addon, Size, BindValueEvent, Class/Style and normal unmatched native attributes remain documented. No new public consumer parameter or enum was found.
- `ValueStringProxy` preserves the old transform order exactly: `DigitOnly` → `AsciiDigits` → Arabic-to-Persian character conversion. The transform pipeline is now isolated in `TextFieldValuePipeline`; caret and selected-range offsets are mapped by normalizing the source prefix in UTF-16 code units, then restored after render. The native input/textarea remains the editing surface (no `contenteditable` substitution).
- `Rows == null` renders a native input; a specified Rows renders native textarea. `BindValueEvent` retains its inherited `onchange` default and accepts `oninput`. `readonly` and `disabled` remain distinct native attributes. EditContext validation adds native `aria-invalid=true`; the readonly/invalid CSS state markers are additive. `GainFocus` remains a first-interactive-render request.
- TextField now implements `IAsyncDisposable` for the selection-tracking ES module. Teardown removes the element listener with `stopTrackingTextSelection`, disposes the module, and tolerates an already disconnected InteractiveServer circuit. This is additive lifecycle behavior, not a new consumer callback.
- Evidence: TextField source/API guard passed; the negative contract suite passed **51/51**; `TextFieldValuePipelineTests` passed within the combined **51/51** focused .NET tests for TextField/Checkbox/Switch. Retained real-browser evidence totals **100/100** across Chrome/Edge × WASM/InteractiveServer (retained report totals 24, 25, 26, 25). Native Windows High Contrast evidence records **21/21 named textboxes** in the Chromium accessibility tree, with native contrast colors mapped to system CanvasText/GrayText/Highlight. The native Persian keyboard/caret record confirms direct Windows-layout keystrokes and selection replacement; composition events were not observed. Composition-based OS IME remains explicitly unverified; Narrator speech was not recorded/listened to, so no spoken screen-reader acceptance is claimed.

### M07 — Checkbox

- The seven direct public parameters remain: `Label`, `UncheckedLabel`, `IndeterminateLabel`, `Required`, `Circular`, `Size:CheckboxSize` (Medium default), and `LabelPosition` (After default). `Checkbox<TValue>` still supports `bool` and `bool?`, keeps `InputBase<TValue>` value binding, and keeps the public `Toggle()` method.
- `bool? == null` now synchronizes the native input's `indeterminate` DOM property via the packaged checkbox JS module. It intentionally does not write `aria-checked="mixed"`; native checkbox semantics expose the Mixed state. Native activation preserves the expected `null → true → false` cycle. Plain `bool` Checkbox does not need the nullable indeterminate interop path.
- Native input identity is stable outside EditForm as well as within a form. Required marker text remains decorative (`aria-hidden`) and is excluded from the accessible name by a generated `aria-labelledby` reference when no caller-supplied accessible name exists. EditContext errors normalize native `aria-invalid=true`; disabled/required/id/type/checked/role/aria-checked attribute ownership is case-insensitive to avoid duplicate conflicting markup.
- Checkbox adds `IAsyncDisposable` for its JS module and tolerates InteractiveServer disconnect during teardown. The direct parameter names, CheckboxSize enum and `Toggle()` source API are retained; the reviewed changes are additive native DOM/AX, validation and lifecycle behavior.
- Evidence: the existing retained Chrome/Edge × WASM/InteractiveServer matrix is **22/22 per cell (88/88 total)**; focused Checkbox/related .NET render tests are included in the combined **51/51** run. The matrix covers native Mixed, pointer/Space activation, required accessible name, EditForm validation, focus/hover/pressed and 320px reflow. Forced-colors/reduced-motion coverage in this matrix is browser emulation, not native OS acceptance. No spoken AT claim is made.

### M08 — Switch

- v2 source declares `Switch` as `@inherits Checkbox<bool>`. Therefore its consumer surface included Checkbox's inherited public parameters `UncheckedLabel`, `IndeterminateLabel`, `Required`, `Circular`, `Size:CheckboxSize`, `LabelPosition:LabelPosition`, its `Toggle()` method, and `InputBase<bool>` binding. The v3 source is now `@inherits BluentInputComponentBase<bool>` with direct `Label`, `Required`, and `LabelPosition:SwitchLabelPosition` (After, Before, Above). The compiled API diff identifies exactly four inherited effective component-parameter removals on Switch: `UncheckedLabel`, `IndeterminateLabel`, `Circular`, and `Size`. It also records the `LabelPosition` parameter type change from `Bluent.UI.Components.LabelPosition` to `Bluent.UI.Components.SwitchLabelPosition`. The source-level base-class comparison identifies the additional inherited public `Toggle()` method no longer available on Switch (the old method was inherited from Checkbox, not declared on Switch itself).
- This is an actual source-consumer break, not only a rendering difference. Consumers must remove Checkbox-only params, change enum references to `SwitchLabelPosition`, keep `Label` stable across On/Off, and replace `switch.Toggle()` with a Boolean update through the bound value/callback. `IndeterminateLabel` was inherited even though Switch's `bool` type did not support Mixed; it is still a removed public component parameter. v3 intentionally defines Switch as a binary setting control, not a Checkbox subclass.
- Semantics also change deliberately: v3 renders native `input[type=checkbox][role=switch]`, uses native `checked` without authored `aria-checked`, uses a stable setting name, and requires a visible `Label` or a non-empty caller `aria-label`/`aria-labelledby`. The dedicated `SwitchLabelPosition.Above` is additive, but the enum type replacement is breaking. The component remains Medium-only (40×20 track) and no longer exposes Checkbox `Circular` or `CheckboxSize` controls. CSS uses logical placement; the Above case has dedicated geometry and a minimum 24×24 hit target.
- Evidence: source/API and design guard passed; negative contract suite passed **20/20** on this audit run; focused Switch render semantics passed within the combined **51/51** .NET test run. Retained Chrome/Edge × WASM/InteractiveServer browser matrix is **27/27 per cell (108/108 total)**, covering native role/name/checked state, pointer/Space, focus, label positions, required/disabled/validation, RTL thumb travel, Light/Dark themes, forwarded attributes, browser-emulated forced-colors/reduced-motion and 320px reflow. Native OS contrast and spoken AT remain unverified.

### Cross-row decision

M06 and M07 retain their reviewed consumer parameters/binding APIs; their principal differences are additive DOM semantics, native-state synchronization, caret behavior and/or asynchronous resource cleanup. M08 is an intentional, source-breaking simplification and needs explicit migration treatment; the earlier M08 ledger row understated this impact. The ledger row is updated with the four removed parameters, enum type change, inherited `Toggle()` loss and stable-label/accessibility requirement. This closes only the M06–M08 source-review slice. Other ledger rows, complete computed CSS/visual parity, full runtime lifecycle coverage, and spoken/native AT acceptance remain open. No designer/maintainer sign-off is inferred here.


## 2026-12-23 — Typography and theme migration audit (M09–M10)

**Source and design baselines.** Compared the pinned consumer source snapshots already recorded for Issue #424 (`origin/dev` 2.x and `origin/bluent-v3` v3). Validated the current typography and theme contracts with the dedicated scripts, the actual ten-brand bundles and retained browser evidence. The authoritative foundation closure record is [Issue #418 completion / PR #575](../../tokens/ISSUE418-COMPLETION-READINESS-2026-11-29.md); the architectural decision is [ADR-0001](../../architecture/ADR-0001-styling-boundaries.md). PR #498 merged 2026-10-11; PR #500 merged 2026-11-25; PR #575 merged 2026-11-29. The dated “draft/not implemented” status paragraphs in the earlier #417 research snapshot are historical and superseded.

### M09 — Typography

- **Current interim decision:** retain the existing Segoe UI-first system stack and do not bundle a new body-text font. The original Penpot multiword family token was repaired to the single quoted `Segoe UI` family. Only the three existing Fluent System Icons font files remain permitted; no new body-text font asset is introduced. Penpot Inter and Noto Sans Arabic specimens are research-only and are not runtime fallback approvals.
- **Source comparison:** all 20 brand/mode CSS sources (10 brands × Light/Dark) contain the same 17 existing typography variables and their values. These include the base/monospace/numeric family stacks, regular/semibold weights, six Base100–Base600 font sizes and six matching line heights. The checked Button pair remains 14px/20px; absence of Base700–Base1000 is not a source defect and is not invented by the audit.
- **Platform limitation:** a retained Persian 50-glyph paragraph sample resolved through Tahoma in the WebAssembly run and Segoe UI in the published InteractiveServer run on Dev01. Equal CSS stacks therefore do not guarantee identical glyph fallback, metrics or optical shaping on each host. The approved interim stack is not final Persian fallback or native IME acceptance.
- **Evidence:** `check_v3_typography_source_contract.py` passes for 20 combinations; `audit_v3_system_font_continuity.py` passes; `test_v3_system_font_continuity.py` passes **7/7**. Existing font inventory is unchanged. No font files were read, copied or redistributed by these checks.
- **Remaining:** target-platform Persian glyph/line metrics, explicit fallback-family decision, OS IME composition, 200%/400% zoom/reflow and spoken assistive technology remain open. No final typography pixel-parity or WCAG sign-off is claimed.

### M10 — Theme, token bridge and detached surfaces

- **Architecture status:** #417 ADR-0001 D1–D5 was explicitly approved 2026-10-11 and merged through PR #498. The #418 token/theme foundation is completed through PR #500 (merged 2026-11-25) and completion PR #575 (merged 2026-11-29). D1–D5 are not merely proposals now; the actual foundation is recorded in `ISSUE418-COMPLETION-READINESS-2026-11-29.md`. This is not a declaration that every component has migrated to v3 aliases or that all consumer CSS is pixel-identical.
- **Ten theme assets:** `static-assets-diff.json` confirms all ten Light/Dark brand CSS bundle outputs in the paired v2/v3 consumers are each 166,423 bytes and have identical SHA-256 values across the pair; stylesheet order is unchanged. These are the ten separate named brand theme bundles, not the shared component stylesheet. The shared minified components CSS grows from 117,963 bytes in the baseline to 215,756 bytes in v3. This growth must not be hidden by the unchanged theme bundle hashes.
- **Opt-in token bridge:** the emitted bridge is scoped under `[data-bui-v3-tokens]` and the appropriate `[data-bui-theme]` selectors. It retains existing `--color*`, `--spacing*`, `--borderRadius*`, `--duration*` and `--fui-*` values; the bridge does not globally replace the legacy variable contract. The checked inventory has 16 source roles, 17 semantic and 13 component aliases (46 logical color roles per combination) across 20 brand/mode combinations. The non-color foundation validates 96 CSS source + 5 design/policy source inputs → 104 semantic + 14 component candidates across those 20 combinations (1,920 source values). The 40 Dark action/link foreground values pass the checked ≥4.6:1 threshold on the opaque `#292929` neutral background; that bounded contrast check is not a full component or WCAG certification.
- **Portal ownership:** `PortalThemeScope` is an immutable snapshot of Mode, Direction, Density, UseV3Tokens and optional Brand. Dialog and Drawer service configurations pass that scope to their detached wrapper without mutating the document/page host. Popover follows its nearest live owner cascade. Existing #457 browser evidence proves Light→Dark→Light updates on the still-open detached Popover in Chrome/Edge WASM while preserving DOM identity. In this audit, a new Dialog wrapper renderer assertion was added alongside the existing Drawer and PortalThemeScope coverage; the combined focused `PortalThemeScopeTests`, `DialogContainerTests` and `DrawerContainerTests` run passes **63/63**.
- **Reduced motion corrected:** the old 2026-10-10 runtime probe recorded a real `.bui-overlay` animation of 0.25s under `prefers-reduced-motion: reduce`. That observation is superseded by Issue #457 runtime evidence: all four retained cells (Chrome/Edge × WASM/production-published InteractiveServer) observe normal `fade-in` at 0.25s, reduced duration and delay at 0s, and restoration to 0.25s after leaving the reduced-motion emulation. The actual Blazor Overlay opens/closes in these scenarios. `test_v3_popover_js_bundle.py` passes **34/34** and rejects stale source, compiled or published CSS that reintroduces 0.25s under reduced motion.
- **Preserved consumer contracts:** the #417 decisions keep the existing unlayered CSS precedence by default, retain the Bootstrap Sass grid/utility/breakpoint pipeline (14 direct imports in the lexical inventory) and do not remove legacy variables. The CSS source audit is lexical evidence only; it reports 127 SCSS files, 90 `!important` declarations, 924 literal dimensions, 692 hex literals and 121 unresolved variable references. The 121 count is not proof of 121 runtime defects; exhaustive computed-style/cascade resolution is still outstanding.
- **Remaining:** comprehensive per-component computed style/cascade and screenshot pixel-diff across all ten brands, nested theme/portal cases beyond current service contracts, downstream consumer CSS overrides, density/zoom/touch and complete native AT acceptance remain open. Human designer approval is not inferred from the Penpot reconciliation or AI review.

### M09–M10 review decision

The interim font source contract and the ten static brand theme bundles are verified. The accepted opt-in token bridge, portal scope contract and reduced-motion behavior are backed by source, renderer and real-browser evidence. The old 0.25s reduced-motion finding is closed at source/compiled/published runtime level, but the wider visual/cascade and platform font gates are not. **M09 and M10 have source/evidence coverage for these bounded contracts only; they do not close the overall Issue #424 CSS/typography migration.**


## 2026-12-23 — Responsive and advanced-component migration audit (M11–M12)

### M11 — responsive layout: measured evidence, not blanket certification

The former M11 note only called out Button geometry at selected widths. It is now expanded using retained real-browser evidence from component issues. Each result below belongs to its named component, host and commit; it is not represented as a single universal v3 responsive matrix.

| Area | Retained evidence | Exact scope / limit |
| --- | --- | --- |
| ActionCard | **64/64** across Chrome/Edge × WebAssembly/production-published InteractiveServer. 320px LTR and RTL, screenshot artifacts and browser errors zero. Native Windows Contrast Themes also **8/8** for its tested route. | Covers ActionCard card/group, disclosure/actions, no page overflow at 320px. Images passed integrity checks, not baseline pixel diff. Native OS test is specific to this route. |
| MediaQuery | **32/32** production Chrome InteractiveServer + **31/31** production Chrome WebAssembly; six thresholds, 17 viewport widths, callback/resize and listener disposal. | Confirms MediaQuery breakpoint contract and 320px no-overflow for that fixture. Does not certify all component breakpoints or the production Edge pair. |
| Chart | **43/43** local Edge/WebAssembly on the Chart showcase. Responsive `bui-chart-container`/canvas, 320px, Persian RTL, Light/Dark, table alternative and chart interactions. Separate #486 compatibility probes cover 200%/400% CSS text scaling and browser site zoom 200%/400% on the WebAssembly compatibility host. | This is local Debug WebAssembly, not a fully green Chrome/Edge × production InteractiveServer matrix; the generic Server fixture's unrelated TextField binding assertion remains explicitly failed in one diagnostic. Chart canvas geometry itself passed. No screenshot pixel-diff or spoken AT claim. |
| DrawingCanvas / Diagram | **12/12** Edge/WebAssembly runtime checks at 1440px, 390px and 320px, no document overflow, RTL viewport containment, fit/pan/resize and touch-emulated toolbar activation. | Edge local Debug WebAssembly only. Chrome/InteractiveServer, physical-device touch, spoken AT and pixel diff are not covered. |
| DataGrid | **80/80** Chrome/Edge × WebAssembly/production InteractiveServer; viewport 320px, RTL navigation, frozen/scrollable cells and synchronized header/body scroll. | Component-specific and includes internal scroll behavior; does not assert every descendant scroll region is overflow-free. |

Additional per-component records exist for SelectField/DateField, ComboBox, RangeSlider/Slider, List, DataList, DockBar, Chart child components and others. For example, SelectField records narrow 320px screenshots in LTR/fa-IR; DateField has 320/390px Light/Dark and RTL captures; ComboBox tests 320px page overflow but explicitly does not certify every internal shell/sidebar scroller. The canonical review links the retained reports rather than treating those individual tests as a global pass.

**M11 decision:** replace the prior Button-only framing with a component-evidence index and explicit scope limits. Existing consumer utilities remain supported; responsive behavior is owned per component/host. Remaining gaps: all component × browser × render-mode combinations, full 200–400% reflow, touch on physical devices, internal-scroll edge cases, comprehensive CSS computed-style comparison and controlled Penpot screenshot/pixel-diff baseline. Therefore M11 has substantial bounded evidence, not blanket completion.

### M12 — advanced components: preserve domain-specific functionality

M12 is a cross-cutting retention rule, not one single component API. Fluent 2 is a design reference; absence of a direct upstream equivalent is not a reason to delete the Chart or Diagram domain packages. The current v3 separation is explicit:

- **Charts:** `Bluent.UI.Charts` provides Chart.js composition and typed child components (`Chart`, `Dataset`, `Title`, `Subtitle`, `Legend`, `Tooltip`, `Scale`/X/Y scales, `Colors`) plus a separate SVG `Gauge`. Composition owns data reconciliation, category ordering, keyboard/accessibility alternative, theme/RTL, responsive canvas and JS disposal. #486's retained Edge/WASM showcase run is **43/43** and includes 13 live canvas surfaces, mixed Bar/Line/Target, the demo-only Dynamic Chart Builder, an HTML data table, 320px, RTL, Light/Dark and browser-emulated media preferences. Chart Title #533 has **11/11** production-published InteractiveServer and **42/42** actual WebAssembly gallery assertions. Chart child APIs have their own migration rows (M81 and M104–M108); do not infer those child rows are closed solely by this umbrella review.
- **Diagrams:** `Bluent.UI.Diagrams` owns SVG DrawingCanvas/Diagram model, node/container/boundary/connector geometry, selection, tools, command operations and viewport. #503's additive `DrawingCanvas.FitToViewportAsync` is the only method addition pinned by the reviewed CLR diff; the feature's focused tests **6/6**, full Release solution tests **817/817** at that base, and browser/runtime **12/12** are retained. The demo tested model fit, center/padding, connector/marker/stroke extents, nested containers, pointer pan/resize, keyboard toolbar and RTL at 320/390/1440px. The broader Diagram package and shapes are separately maintained; no attempt is made to turn the canvas into a semantic DOM grid/tree.
- **Consumer alternatives and boundaries:** Chart canvas does not expose every plotted value as DOM; the semantic companion table/trend summary is required in the demo. DrawingCanvas remains an SVG drawing surface with its own interaction model; it is not a Fluent DataGrid or a generic HTML layout component. Keep package JS and async lifecycle ownership in those packages.

**M12 decision:** the evidence supports retaining these specialized packages and their documented APIs. This review does not certify every Chart type, all child APIs, every diagram tool/geometry case, every browser/render-mode pair, native spoken AT or human design approval. The umbrella M12 ledger is updated to state this preservation rule and direct readers to component-level rows and evidence.

### M11–M12 residual acceptance

The responsive records are heterogeneous, across issue-specific commits and hosts. The exact limitations above remain open; no global responsive parity, 400%-zoom certification, physical touch coverage, universal WCAG result, Penpot pixel-diff or human designer sign-off is claimed. M11–M12 are now documented as evidence-backed bounded domains, not marked complete for the whole library.


## 2026-12-23 — DataGrid / Tree public API and runtime migration audit (M63–M64, M83, M89)

**Compiled baseline:** the comparison is based on the pinned 2.x and v3 snapshots already stored in `docs/v3/quality/evidence/issue-424/public-api-{2x,3x,diff}.json`. This section separates root component APIs from child declarations and internal CLR exports; the aggregate compiled diff alone is not the consumer-facing contract.

### M63 — DataGrid root and M83 — DataGridColumn

- `DataGrid<TItem>` retains its exact direct parameter contract: `ItemsProvider : ItemsProviderDelegate<TItem>?`, `Columns : RenderFragment?`, and `RowSize : int` (default 32); `RefreshAsync()` remains. No DataGrid root parameter was added or removed.
- Compiled comparison records one public root method addition: `HandleGridKeyDownAsync(string, bool, int, bool)`. Source marks this callback for JavaScript dispatch (`[JSInvokable]`); it is an implementation entry point and must not be advertised as an application command or ordinary public consumer extension point.
- The compiled output also records parameter/property additions on `DataGridRow<TItem>` and `DataGridCell<TItem>` beneath the `.DataGridComponent.Internal` namespace. Their CLR visibility and Razor generation make them appear in reflection, but task/API review classifies them as internal-path coordination for the owning DataGrid. Do not add them to the supported consumer component catalog or promise independent stability.
- `DataGridColumn<TItem>` is separately owned by M83/#508. Its compiled delta is four additive direct parameters: `Frozen`, `Sortable`, `SortDirection`, `OnSort`, with additive `DataGridSortDirection` (`None`, `Ascending`, `Descending`). The legacy `Freezed` spelling stays available. PR #673 is merged to `bluent-v3`; this is the column definition contract, not a new DataGrid root/provider API. Sorting is opt-in: the callback requests a direction; consumer/application data provider owns ordering and refresh.
- Source/runtime migration in #474 is substantial despite the stable application-facing root API: one virtualized row stream replaces parallel frozen/main streams; frozen cells become part of the same visual row; logical sticky offsets and a shared header/body scroll are introduced; root `role=grid`, keyboard navigation, active descendant and row/column semantics are added; async provider state/cancellation/latest-wins behavior becomes explicit; prerender interop is guarded and listeners/JS/.NET references are disposed.
- Current Release renderer suite: **13/13** `DataGridRenderSemanticsTests`. Retained #474 post-rebuild Chrome/Edge × WebAssembly/production InteractiveServer matrix: **52/52** (13/cell), with frozen sticky cells computed correctly and no console/uncaught errors. Separate M11 DataGrid evidence records **80/80** responsive/RTL checks; this is a related but distinct report and is not merged into the #474 count. Windows native High Contrast was visually inspected for one production route; no spoken Narrator transcript, quantified contrast ratio or screenshot pixel-diff was captured.
- Consumer guidance: do not target the old private two-rowgroup DOM. Supply `aria-label`/`aria-labelledby` on the grid, keep fixed row CSS aligned to `RowSize`, supply exactly one ItemsProvider path, treat provider refresh as application-owned data work, and do not assume grid-owned filtering, selection, editing or sorting.

### M64 — Tree

- Compiled API diff has **zero** records for `Tree`, `TreeItem` and `TreeCheckboxMode`. Source comparison confirms direct parameter and callback signatures, cascades and enum values are retained; `Items` remains a read-only registered-child view, not a public parameter. No selected-item API, async provider, built-in child loading, density or accessible virtualization is introduced.
- The observable migration is behavioral/DOM: generic wrappers become a named root `role=tree`, nodes become `treeitem`, nested child collections `group`; only branches expose `aria-expanded`; checkbox state is exposed on the treeitem only in checkbox mode; no `aria-selected` is inferred from focus/checked state. One roving Tab stop, locale-aware type-ahead, Home/End, activation, Space-in-checkbox-mode and RTL-aware horizontal keys are added without trapping Tab.
- Source review also confirms native Href/Target link behavior, presentational ItemTemplate contract, self/descendant DnD rejection, awaited callbacks, registration/unsubscription on reparent/dispose and focus restoration to surviving parent/visible node after collapse/removal. Consumers must provide accessible naming at the Tree root; do not make nested ItemTemplate content a competing interactive tree control.
- Current Tree family Release renderer tests: **8/8**. Retained parent four-cell browser matrix: **98/98** (Chrome/Edge × WASM/production InteractiveServer). Browser forced-colors/reduced-motion and Chromium AX checks are emulated/tree diagnostics, not native Windows Contrast or spoken AT. Native OS contrast, spoken Narrator/NVDA/JAWS/VoiceOver, physical touch, DnD gesture exhaustiveness and pixel-diff remain unverified.

### M89 — TreeItem standalone discoverability

- The compiled API diff has **zero** TreeItem CLR delta records. Its 16 direct parameters, cascade members and read-only registered-child `Items` contract remain unchanged. The #520 child page and `/components/tree-items` route do not create an independent child selection/keyboard hierarchy; the Tree root still owns all hierarchy semantics, focus and keyboard management.
- The safe-attribute regression ensures consumer `aria-label` / `data-*` attributes pass while parent-owned role, tabindex, hierarchy and state cannot be overridden. TreeItem family renderer tests: **8/8**; the independent child route browser matrix: **70/70** across Chrome/Edge × WASM/production-published InteractiveServer, including the 320px overflow and native link/OnClick cases. Forced-colors/reduced-motion and Chromium AX are emulated/diagnostic; native contrast, spoken AT, physical touch, exhaustive drag gestures and visual pixel parity remain open.

### Cross-row decision

The API analyzer's DataGrid interop and internal Row/Cell records are explicitly classified so they do not get mistaken for new consumer APIs. DataGrid root and Tree/TreeItem consumer surfaces are retained; the distinct DataGridColumn changes are additive and belong to M83. The larger migrations are DOM semantics, virtualization, keyboard/focus, async lifecycle and provider behavior. The exact evidence and boundaries above have been added to the relevant Migration Ledger rows. This review does not certify human designer approval or complete the remainder of M01–M119.


## 2026-12-23 — API analyzer base-type identity normalization correction

A complete pass over the generated `BaseType` changes found seven false-positive breaking candidates. They were caused solely by the referenced Bluent assembly version embedded inside generic type arguments (one `LexPath` collection, `PopoverContainer`, `TooltipContainer`, and four `Draw*NodeTool` classes), even though the generic definition/argument type identity was unchanged. Interface and ordinary generic-member comparison already applied `normalize_type_identity`; the base-type branch did not.

Corrected `scripts/quality/analyze_v3_migration_api.py` to normalize both before/after base-type identity strings before comparing them. Added `baseTypeChanges` and `breakingCandidates` summary counters so these dimensions are visible rather than requiring readers to infer them from rows. Added a positive/negative regression: Bluent assembly version 2→3 inside a generic base is ignored, but an actual `Demo.GenericBase<T>` → `Demo.OtherBase` change remains a Breaking candidate.

Rebuilt `public-api-diff.json` from the exact pinned five-assembly snapshots. Result: **baseTypeChanges = 1** (Switch only); **breakingCandidates = 6** (Switch base type, four removed inherited parameters and one parameter-type change); the seven false positives are gone. The five assembly identity changes remain separately reported. API analyzer unit suite: **21/21**. This is a report/analyzer correctness fix; it does not change library source or alter the actual Switch migration. The existing per-row Switch guidance remains valid.


## 2026-12-23 — Form controls and value interaction API audit (M21–M22, M24–M30)

**Baseline and method.** Reused the pinned 2.x and v3 compiled inventories in `docs/v3/quality/evidence/issue-424/public-api-{2x,3x,diff}.json`, then checked each component's current source and canonical v3 contract. The review distinguishes component parameters from CLR properties/getter/setter reflection rows and inherited lifecycle methods. The exact current source SHA is `b68c4e429df4cd261fd0503430a8906f7b927989`.

| Ledger row | Compiled source/API result | Consumer-facing impact |
| --- | --- | --- |
| M21 Link | Zero compiled API delta records. | No direct API change. Native anchor for navigation, native button for action/fallback, disabled-navigation semantics and case-insensitive owned-attribute precedence remain the actual migration surface. No new `Disabled` parameter. |
| M22 NumericField | Four parameter metadata nullability widenings (`ParsingErrorMessage`, `MinimumErrorMessage`, `MaximumErrorMessage`, `OverflowErrorMessage`: `string` → `string?`) and one additive `IAsyncDisposable` interface. No direct parameter removal/rename. | Consumers may now pass null to select localized resource fallback; explicit custom messages remain supported. Disposal tears down the stepper/input JS resource. Numeric parsing, culture, stepping, ARIA and DOM semantics remain the behavioral changes. |
| M24 RadioGroup / Radio | Zero compiled API delta records. | Existing generic InputBase binding, option value, group callbacks and parameters remain. The migration is native grouping/role/name/keyboard/focus semantics, not an added CLR event or parameter. |
| M25 SelectField | Zero compiled API delta records. | Existing scalar/array binding and parameters remain. Consumer migration is native select behavior, form serialization and documented event/value handling, not a new public parameter. |
| M26 TimeField | Zero compiled API delta records. | Existing parameters and binding types remain. `BindValueEvent` is forwarded into nested MaskedField by the existing wrapper path; no new TimeField member is implied. Clock-time/duration formatting and invalid-value behavior are the relevant migration surface. |
| M27 MaskedField | One additive `IAsyncDisposable` interface; no direct parameter additions/removals. | Selection/interop resource cleanup is additive. A significant **behavioral** timing change remains: old standalone effective `oninput` becomes shared-base default `onchange`; consumers requiring live input must explicitly set `BindValueEvent="oninput"`. DateField/TimeField forward the selector. |
| M28 OtpField | Zero compiled API delta records. `IAsyncDisposable` and `DisposeAsync` are already present in the 2.x baseline. | Do not describe disposal as a newly introduced consumer API. v3 fixes internal JS teardown and update deduplication, and improves Unicode digit handling, localization/ARIA, pre-populated auto-submit behavior and responsive geometry. |
| M29 Slider | Seven additive direct parameters: `Step`, `Disabled`, `Label`, `ValueText`, `ShowValue`, `Orientation`, `Size`; additive `SliderSize` enum (`Medium`, `Small`). | Existing Min/Max/Value/ValueChanged/ThumbSize remain. A reflected `DisposeAsync` override only cleans Slider-owned JS pointer resources; async disposal itself is inherited. No InputBase/EditContext/form-name integration is added. |
| M30 RangeSlider | Ten additive direct parameters: `Step`, `Disabled`, `Label`, `MinThumbLabel`, `MaxThumbLabel`, `MinValueText`, `MaxValueText`, `ShowValue`, `Orientation`, `Size`. | `ValueRange<TValue>` and existing Min/Max/Value/ValueChanged/ThumbSize remain. A reflected `DisposeAsync` override is resource cleanup over the inherited lifecycle capability. No InputBase/EditContext/form-name integration is added. |

### Exact test and retained evidence checkpoint

- Current-source Release renderer/value-pipeline test selection for Link, NumericField, RadioGroup/Radio, SelectField, TimeField parser/pipeline, MaskedField parser/pipeline, OtpField, Slider and RangeSlider: **182/182** on MacBook and **182/182** on Dev01 at the source baseline under review. The same Dev01 run also executed the migration API analyzer regression suite: **21/21**.
- Additional focused contracts previously rerun on MacBook: NumericField API contract, RadioGroup contract, SelectField contract and Slider high-contrast token candidate guard; each completed successfully. These are separate guard suites, not included in the 182 renderer test count.
- NumericField's canonical record retains its 27/27 value-pipeline, 14/14 mutation guard, 160/160 browser matrix, native Windows High Contrast, Persian keyboard and UIA focus/callback evidence. TimeField retains its 84/84 four-cell browser evidence and a scoped Windows High Contrast/Narrator speech recap. SelectField retains fa-IR/de-DE 320px LTR/RTL evidence, a native Windows High Contrast record and a focused NVDA/Edge/Server report. Slider retains 92/92 Chrome/Edge × WASM/production Server browser assertions; RangeSlider retains 84/84. OtpField retains 84/84. These historical component acceptance suites are not re-counted as runs on the aggregate Issue #424 branch SHA; they remain independently retained issue artifacts.
- Native OS and assistive-technology evidence remains component-specific. Browser forced-colors/Chromium AX is not native OS contrast or spoken AT; only the individual evidence records that contain an actual Windows/Narrator/NVDA session make those narrower claims.

### Review decision

The public API remains stable for Link, RadioGroup/Radio, SelectField, TimeField and OtpField. NumericField and MaskedField gain async resource-disposal capability, with NumericField's four nullable error-message widenings and MaskedField's default binding-event timing change called out explicitly. Slider and RangeSlider add optional parameters without changing the existing value/binding contracts; their DisposeAsync overrides do not create new application-level usage. These findings are now reflected in the per-row Migration Ledger entries. The form-control review slice is source/test-backed, but it does not complete the entire M01–M119 reconciliation, every component's visual CSS parity, all consumer-level form integrations, Penpot pixel-diff, or universal native AT acceptance.


## 2026-12-23 — Badge, Avatar, Tag, Spinner and Skeleton API audit (M32–M36)

**Baseline and method.** Compared the pinned five-assembly API diff (`public-api-{2x,3x,diff}.json`) and current source/contract docs for each component. This section separates enum additions, actual component parameters, compatibility aliases and DOM/CSS behavior; getter/setter reflection rows are not counted as separate consumer APIs.

| Ledger row | Exact compiled CLR result | Consumer-facing impact |
| --- | --- | --- |
| M32 Badge | No Badge parameter delta. `BadgeColor` adds `Severe = 8`; the existing values remain unchanged, including `Sever = 4`. | Additive enum spelling only. Existing `Sever` callers/class remain valid; no counter, click or status API is added. Tooltip focusability and reduced-motion pulse suppression are behavioral/CSS changes. |
| M33 Avatar | Adds `InitialsSeparator : string?`. Keeps `InitialsSeperator : string?` as an Obsolete Blazor parameter; analyzer records a metadata review candidate for that deprecation. | No caller is forced to rename immediately. New spelling wins when non-null; legacy alias is fallback. Other parameters, 14 sizes and two shapes remain. Interactive root now uses a named native button; static/image fallback/AX behavior is a DOM migration, not additional API. |
| M34 Tag | Adds one `DismissButtonAriaLabel : string?` parameter. | Additive localized dismissal-name override. Existing callbacks and Title/dismiss semantics stay. The migration is native action markup (one native button or two sibling buttons), not an implicit collection mutation. |
| M35 Spinner | Zero compiled API delta records. | Existing four parameters and enums retained. Only labeled use has `role=status`; unlabelled ring is decorative. Host owns aria-busy/task lifecycle. Motion/contrast treatment is CSS-only. |
| M36 Skeleton | Adds `Animation : SkeletonAnimation` with enum `Wave`, `Pulse`, `None`; default is Wave. Existing Shape contract is retained. | Additive control for animation/static state. Width/height remain parent/CSS-owned. Root is always decorative; move status/busy semantics to the host region instead of overriding its role/ARIA/tabindex. |

### Focused verification and retained runtime evidence

- Current-source Release HtmlRenderer selection: **Badge 9 + Avatar 15 + Tag 16 + Spinner 6 + Skeleton 5 = 51/51**, both MacBook and Dev01 at the current reviewed source baseline (`28f165200c56a0529021c4053d3e1fffbf91a147`). No failures/skips.
- Retained, component-owned browser matrices (historical issue source/host, not a fresh run on the aggregate #424 SHA): Badge **60/60**; Avatar **80/80**; Tag **112/112**; Spinner **48/48**; Skeleton **64/64**.
- Badge browser tests cover Tooltip focus, decorative icon, dir=auto, reduced motion and 320px. Avatar covers all 14 sizes, broken-image fallback, native button/Popover behavior, RTL and 320px. Tag covers all four semantic/action combinations, localized and explicit dismissal names, keyboard activation, disabled state, Tooltip and 320px. Spinner covers labelled status/unlabelled decorative state, eight sizes, four label positions, reduced-motion and forced-colors. Skeleton covers all six Shape × Animation combinations, reserved ARIA/tabindex filtering, host-owned aria-busy, reduced-motion/forced-colors and RTL/narrow reflow.
- Native OS/accessibility limits are specific and remain open: these reports use browser forced-colors emulation and Chromium AX tree; no native Windows/macOS Contrast Themes or spoken Narrator/NVDA/VoiceOver acceptance is claimed for this slice. No controlled Penpot screenshot pixel-diff or WCAG certification is claimed. Penpot boards are AI-reviewed/approved task proposals, not independent human signatures.

### Review decision

These five rows are now source/API-reviewed against the pinned 2.x contract. Badge’s `Severe` is additive and preserves the `Sever` ordinal; Avatar’s misspelled parameter is deprecated but retained with explicit precedence; Tag adds exactly one optional parameter; Spinner has no CLR/API delta; Skeleton adds its animation parameter/enum while remaining decorative. The changes are reflected in M32–M36 and the evidence index. This closes only this bounded source/API review slice; the rest of M01–M119, full component visual cascade/pixel parity, native OS/AT acceptance where absent and final product/design sign-off remain open.


## 2026-12-23 — ButtonGroup, Card and ProgressBar API/semantics audit (M37–M39)

**Baseline and method.** Compared the pinned five-assembly compiled API snapshots (`public-api-2x.json`, `public-api-3x.json`, `public-api-diff.json`), then checked the component source, task evidence and canonical docs. For Card, raw `NullableContextAttribute` encoding is not treated as a nullable-contract change by itself: effective `NullabilityShape` for each public component parameter was compared.

| Ledger row | Compiled API result | Actual migration surface |
| --- | --- | --- |
| M37 ButtonGroup | Same base type; exactly one direct parameter `ChildContent : RenderFragment?`; member and inherited surface retained. Zero effective component API deltas. | Additive root `role=group`; consumers name the group using `aria-label`/`aria-labelledby`; caller role can override default through unmatched attributes. Children remain native focus targets in DOM order. No group-owned selection, roving focus, arrow-key handling, orientation, size, disabled or callback API. |
| M38 Card | Eight direct parameters, base type, enums, callbacks, members and effective parameter nullability unchanged. `ChildContent` and `Href` are Nullable in both snapshots despite different raw nullable-context encoding. No effective API delta. | Interaction-mode root DOM/AX changes; keyboard activation and disabled semantics; Href now uses `IsNullOrWhiteSpace` instead of `IsNullOrEmpty`, so whitespace-only Href is treated as absent. Href wins over button/checkbox modes. Avoid nested interactive descendants in interactive Card roots; use static/composite Card for independent header/footer actions. |
| M39 ProgressBar | Same six direct parameters, enum members/defaults, base type and member signatures; zero CLR/API delta. Icon type metadata differs only by assembly version inside referenced `IconDefinition`; normalized identity is unchanged. | Progress range/name semantics, determinate clamp and non-finite handling, indeterminate omits numeric value/width, decorative icon, host-owned task/busy/live announcement. Adds RTL logical fill, reduced-motion and browser-emulated forced-colors CSS. No task/cancel/callback API. |

### Exact focused tests and retained runtime evidence

- Current-source Release renderer tests on MacBook: ButtonGroup **3/3**, Card **18/18**, ProgressBar **17/17**; total **38/38**.
- Retained component-owned browser matrices are separate historical issue evidence, not new runs on current aggregate #424 SHA: ButtonGroup **96/96** (Chrome/Edge × WASM/production InteractiveServer); Card **96/96** (same four-cell matrix); ProgressBar **48/48** (same four-cell matrix, 12/cell).
- ButtonGroup matrix includes native child focus/DOM order, grouped corner/seam behavior, RTL and 320px. Card matrix covers root mode roles, Enter/Space/click, selected callbacks, native link and disabled states, tooltip focus, keyboard order, 320px, RTL and browser-emulated forced colors/reduced motion. ProgressBar covers range/name/value, non-finite values, message/icon semantics, determinate/indeterminate layout, RTL, reduced-motion and browser-emulated forced colors.
- Native OS Contrast Themes, spoken Narrator/NVDA/VoiceOver, controlled screenshot pixel-diff and WCAG certification are not claimed for these three rows. Card Figma boards remain AI REVIEWED · V3 PROPOSAL (Roboto preview; Segoe UI typography not approved); ButtonGroup/ProgressBar Penpot boards are delegated AI-reviewed/accepted, not independent human signatures.
- GitHub confirms the independent implementation PRs are merged into `bluent-v3` and their Issues are closed: #589 / #451 (merge `4adc0cccc7c0ece6a6ba47a242230f7dcc715685`), #591 / #452 (merge `09e1a6aa7b0ed58a96209cf49015d4b810084cbf`), #587 / #449 (merge `b946a66c422f557b09ecc751cdb6dc0bfcb23d78`), all on 2026-12-05. Those are unreleased v3 integrations, not stable NuGet releases.

### Review decision

M37–M39 preserve their compiled consumer API. The meaningful Card migration is DOM/keyboard/disabled behavior plus the whitespace-Href edge case; ButtonGroup and ProgressBar change semantics/rendering without adding consumer CLR surface. Canonical ButtonGroup/Card/ProgressBar docs and Card task Skill have had stale pre-merge status corrected. The source/API review slice is bounded; remaining M01–M119 reconciliation, complete cascade/pixel parity, native OS/AT and human/product release decision remain open.


## 2026-12-23 — Spacer and Stack API/layout audit (M40–M41)

**Compiled baseline:** pinned 2.x/v3 five-assembly API inventories (public-api-2x.json, public-api-3x.json, public-api-diff.json) plus source, CSS, component contracts and current-source renderer tests.

| Ledger row | Exact API result | Consumer-facing contract |
| --- | --- | --- |
| M40 Spacer | Zero Spacer-specific component parameter/member/enum/base-type deltas. | Empty div.flex-fill; no child content, event, JS, focus, role/ARIA or state API. Parent flex context owns axis/direction/free space. Inherited Id/Class/Style/unmatched attributes pass to the root. |
| M41 Stack | Exactly **two** additive direct parameters: HorizontalGap : string? and VerticalGap : string?. All eight old direct parameters, inherited common/Tooltip surface, base, enum values and public members remain. Six extra reflection rows are getter/setter/property representations of these two properties. | HorizontalGap maps to column-gap; VerticalGap maps to row-gap. Blank/null emits no style to preserve existing gap utilities. Reverse remains explicit visual order, independent of host RTL. Stack remains generic div and adds no roving focus/role/arrow-key semantics; configured Tooltip makes root focusable unless caller tabindex overrides. |

### Current-source tests and retained runtime evidence

- New Spacer Release renderer tests: **2/2** on MacBook. Before this audit Spacer had no dedicated HtmlRenderer file; the new tests verify the empty flex-fill root, no generated child/role/ARIA/tabindex and inherited Id, Class, Style, dir, and data-* forwarding.
- Stack existing Release renderer tests: **11/11** on the aggregate Issue #424 source. Stack source contract: **6/6**; Spacer source contract: **4/4**.
- Retained, component-owned runtime reports are historical task evidence, not fresh aggregate #424 browser runs. Spacer retains Chrome WASM desktop/mobile (Light/LTR and Dark/RTL) and a production InteractiveServer hydration probe; Stack retains Chrome production InteractiveServer + WebAssembly behavior and 320px no-overflow. Edge, Dark/forced-colors beyond the named retained smoke, native OS contrast, spoken AT and pixel-diff remain unverified.
- GitHub confirms the independent task PRs/issues are integrated/closed: Spacer PR #592 / Issue #454 merged 2026-12-05 as ead497bf2cd15968b3014550d03ae4dea656c923; Stack PR #595 / Issue #455 merged as 7c5c9af3e0f8509ff9df7fe2dd7308fd29620cd7; documentation handoff PR #596 merged as 9145040ade0a29193238de93532103efbf298e98. These remain unreleased bluent-v3 integrations, not stable NuGet releases.

### Review decision

Spacer has no source/API migration and now has direct renderer coverage for its simple contract. Stack adds exactly two nullable axis-gap properties while retaining prior API; its meaningful implementation delta is CSS/flex behavior (bui-stack, explicit flex-row, min-width:0) and conditional Tooltip focusability. Both canonical docs and task Skills now describe the actual merge/release state. Full M01–M119 reconciliation, CSS cascade/visual pixel parity and the remaining native accessibility/design gates remain open.


## 2026-12-23 — ActionCard native action/disclosure migration audit (M42)

- **API compatibility:** ActionCard retains the 2.x direct parameter names and CLR types; `IsExpandedChanged` remains `EventCallback<bool>` and receives the proposed next Boolean state. There is no new `Disabled` parameter. This is a source/API-compatible surface, not proof of identical interaction behavior.
- **Primary action and disclosure:** `Href` takes precedence over `OnClick`. Navigation uses a native anchor; an action uses a native button. When expandable content coexists with an action or link, the disclosure control is a separate sibling button. `HeaderAction` remains an independent sibling control. Consumers relying on the old whole-header click region or exact generated DOM need to migrate their selectors and interaction assumptions.
- **Deferred content:** `DeferredLoading` mounts the child subtree on first expansion and retains it after collapse. This changes the lifecycle for consumers that expected collapse to unmount forms/inputs; child resource disposal must not rely on collapse alone. The `IsExpandedChanged` payload is the next state, not the previous state.
- **Disabled and naming:** disabled primary actions use native disabled-button semantics; unavailable links lose their `href` and sequential focus. Tooltip makes the root keyboard reachable while preserving caller-provided naming and `tabindex` overrides. `ActionCardGroup` exposes `role=group`; it does not introduce a toolbar/selection keyboard model.
- **Current-source validation on Dev01:** Release `ActionCardRenderSemanticsTests` **8/8**; Spacer/Stack renderer selection **13/13** and their source guards **4/4 + 6/6**. The Stack guard was made platform-independent by specifying UTF-8 for all seven text reads; it now passes on Windows `cp1252` without changing the correct UTF-8 middle-dot in the design label.
- **Retained #453 evidence (historical task run, not a fresh #424 browser run):** Chrome/Edge × WebAssembly/production InteractiveServer **64/64** browser assertions, native Windows Contrast Themes **8/8**, 20 integrity-checked PNG captures, and all 13 hosted workflows passed for exact PR head `c7310e0728870470a4a342a7d4760c7eebf02f1c`. PR #594 merged on 2026-12-05 as `1e52484e67b6b9f9ba03d0f5850c81d20dd86726`; Issue #453 closed the same day.
- **Design/evidence limits:** four Penpot boards were accepted under the explicit delegated AI review, not independent human designer signature. PNG checks establish integrity, not pixel parity. Native contrast and Chromium accessibility-tree checks do not establish spoken Narrator/NVDA/VoiceOver acceptance; spoken AT and blanket WCAG certification remain unclaimed. The task Skill and canonical ActionCard record preserve this release boundary.

M42 classification and source evidence are in [the Migration Impact Ledger](../../design/MIGRATION-IMPACT-LEDGER.md#m42--actioncard-native-actiondisclosure-semantics-453-pr-594-merged-into-bluent-v3-on-2026-12-05-unreleased), [ActionCard v3 record](../../components/action-card.md), [design/API contract](../../design/ACTIONCARD-DESIGN-AND-API-CONTRACT.md) and [#453 retained browser/native evidence](../evidence/issue-453/README.md).


## 2026-12-23 — Tooltip lifecycle and pointer-continuity migration audit (M43)

- **API compatibility:** Tooltip remains five inherited `BluentUiComponentBase` parameters (`Tooltip`, `TooltipContent`, `TooltipPlacement`, `TooltipAppearance`, `DisplayTooltipArrow`). The 12 physical/logical `Placement` values and three `PopoverAppearance` values are preserved. No standalone Tooltip wrapper or public delay/size/touch/click-to-pin parameter was added.
- **Registration lifecycle:** `OnParametersSet` synchronizes a value-based registration snapshot. Reconfiguration destroys the old registration before setting the new trigger; removing both text/content unregisters it; `DisposeAsync` destroys the remaining registration. `TooltipService` is a thin `PopoverService` specialization; `PopoverSettings.IsTooltip` is internal and serialized for the shared JS runtime, defaulting false for ordinary Popover.
- **ARIA and keyboard:** the visible surface has `role=tooltip`; the tooltip surface ID is temporarily merged into `aria-describedby`, while caller-owned IDREF tokens are preserved and restored on hide/dispose. Escape dismisses the tooltip without restoring focus. The arrow is `aria-hidden`; interactive surfaces must use Popover instead of Tooltip.
- **Pointer behavior:** trigger `mouseleave` schedules a private **120ms** hide; entering the tooltip surface cancels the pending hide, and leaving the surface schedules it again. Timers, per-trigger handlers and description bookkeeping are cleaned up on hide, replacement and dispose. This changes immediate trigger-leave dismissal into pointer hand-off continuity without exposing a public delay API.
- **Style and placement:** the Tooltip applies its own surface class, 240px max-width and wrapping while retaining shared Popover appearance/theme tokens. Motion only animates opacity/transform; reduced-motion and browser forced-colors fallbacks are component-local. Positioning waits for resolved Floating UI placement before reveal and uses generation/request tracking so stale positioning work cannot reveal a superseded tooltip.
- **Current-source validation on Dev01:** Tooltip surface/serialization contract **10/10**; combined Tooltip + ordinary Popover regressions **17/17**. The combined selection includes dialog-trigger, initialization and surface-accessibility contract suites; the no-tooltip default remains false.
- **Retained #456 evidence (historical task run, not a fresh #424 browser run):** Chrome/Edge × WebAssembly/production InteractiveServer **76/76** browser assertions (19 per cell); focused Tooltip HtmlRenderer/serialization tests **4/4**; Release build 0 warnings / 0 errors; full Release tests **466/466**; TypeScript ESM/Global + Sass builds; 13 hosted workflows / 56 check runs passed on PR head `053e71612d3cc112fd30a2350edc2385e5dcdce7`. PR #598 merged 2026-12-05 as `bb154bb662b3d21fa8136f9e78faa5b8149795cc`; Issue #456 closed.
- **Design/evidence limits:** Tooltip uses the approved Figma fallback because Penpot was unavailable; the artifact received delegated task-level technical review, not independent human design sign-off. The browser forced-colors/reduced-motion and Chromium accessibility-tree checks are not native Windows Contrast or spoken NVDA/Narrator/VoiceOver evidence. No pixel-diff or blanket WCAG certification is claimed.

M43 source and evidence: [Migration Impact Ledger](../../design/MIGRATION-IMPACT-LEDGER.md#m43--tooltip-semantics-pointer-continuity-and-configuration-lifecycle-456-pr-598-merged-into-bluent-v3-on-2026-12-05-unreleased), [Tooltip v3 reference](../../components/tooltip.md), [design/API contract](../../design/TOOLTIP-DESIGN-AND-API-CONTRACT.md), [retained Chrome/WebAssembly capture](../evidence/BLUENT-TOOLTIP-Chrome-WebAssembly-2026-12-05/01-tooltip-open.png).


## 2026-12-23 — Popover detached-surface and ownership migration audit (M44)

- **API compatibility:** Popover retains its source-backed 15 direct parameters, existing `Placement`/`PopoverAppearance` enum members and owner methods `SetTrigger`, `Show`, `Close`, `RefreshSurface` and `Dispose`. `Trigger` and `Surface` remain required RenderFragments; defaults remain Top, Offset 6, Padding 5, DisplayArrow true, KeepSurface false, AccessibleTriggerState false, TriggerEvents `click`, SameWidth false and Appearance Default. No public `Size`, `MaxWidth`, `Delay`, modal, focus-trap or generic menu API was added. The initialization diagnostic now names `IPopoverService` rather than `ITooltipService`.
- **Accessibility semantics:** the detached surface remains unnamed/roleless unless the consumer opts into `SurfaceRole` and a valid, mutually exclusive `SurfaceAriaLabel` or `SurfaceAriaLabelledBy`. `AccessibleTriggerState` is opt-in and preserves caller-owned disclosure attributes. A `dialog` role does not set `aria-modal`, create a focus trap or change the component into Dialog. Consumers continue to supply content-specific semantics.
- **Keyboard/focus ownership:** Escape closes the most-recent visible Popover (LIFO) and restores focus only to a still-connected, enabled trigger. Outside click closes without restoring focus, preserving the clicked destination's focus. Ordinary Popover leaves sequential Tab traversal to descendants and does not add a generic menu arrow-key model; explicit Menu composition has a separate menu-specific path.
- **Position/theme/content:** Floating UI continues to own placement/collision/positioning with all 12 placements, existing Offset/Padding, optional arrow and SameWidth. The component adds no public width/scroll API; inner content width/scroll remains consumer-owned. `PortalThemeScope` flows into detached surfaces and live ThemeScope/role/name/Surface-fragment changes refresh the existing surface instead of requiring a close/reopen cycle.
- **Interop/lifecycle:** the generic Popover container subscribes to the shared service events and drains ordered interop commands from `OnAfterRenderAsync`; circuit disconnect clears the pending command queue. `Popover.Dispose` destroys its registered trigger. Container `DisposeAsync` marks itself disposed, clears commands, disposes JS interop and removes every service event subscription in `finally`, even if JS disposal fails. DOM-only role/name configuration remains in Blazor configuration, not the Floating UI settings payload.
- **Current-source validation on Dev01:** `PopoverDialogTriggerContractTests`, `PopoverInitializationContractTests` and `PopoverSurfaceAccessibilityContractTests` **7/7**. The initialization regression verifies that a missing service diagnostic names `IPopoverService` and does not mention `ITooltipService`; surface tests verify role/name validation, roleless defaults, opt-in trigger behavior and live detached-surface refresh.
- **Retained #457 evidence (historical task run, not a fresh #424 browser run):** Release solution build **0 warnings / 0 errors**; full Release tests **467/467**; focused Popover renderer **9/9**; JS source/bundle gate and 26 bundle regression tests; foundation compatibility **5/5**. Browser matrix: Chrome/Edge × WASM **114/114 each**, Chrome/Edge × production InteractiveServer **83/83 each**, aggregate **394/394**; evidence verifier **394/394** with 18 integrity-checked PNGs, zero runtime errors and cleanup remaining=0. Exact-head PR CI **56/56** passed on `fe618a0116189b5652363e7822183de8bbb61678`.
- **Native accessibility and design:** Windows High Contrast Black/White were tested as actual OS settings with the detached surface open; NVDA 2026.3 Speech Viewer verified group, expanded/collapsed, in-surface Switch name/state, Space activation and Escape dismissal/focus restoration. Native settings and NVDA configuration were restored and verified. Four Penpot Page 76 boards are marked AI REVIEWED · DESIGN ACCEPTED under delegated AI/agent self-review, not independent human sign-off. No separate Narrator/VoiceOver session, pixel-diff or blanket WCAG certification is claimed.
- **Merge/lifecycle:** PR #599 merged to `bluent-v3` on 2026-12-06 as `784738166eae915f7dc1a34c0e3f76a914355694`; Issue #457 is closed as completed. The old Ledger statement that boards remained DRAFT and native contrast/spoken AT/CI were pending was stale; the evidence above supersedes it.

M44 sources: [Migration Impact Ledger](../../design/MIGRATION-IMPACT-LEDGER.md#m44--popover-contextual-surface-457-pr-599-merged-into-bluent-v3-on-2026-12-06-unreleased), [Popover v3 reference](../../components/popover.md), [design/API contract](../../design/POPOVER-DESIGN-AND-API-CONTRACT.md), [native High Contrast and NVDA acceptance report](../evidence/issue-457/acceptance-2026-12-06/README.md).
