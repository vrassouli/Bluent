# Issue #534 — delegated AI review record

> Review performed by the delegated AI implementation agent. This is not human maintainer approval, independent human designer sign-off or native assistive-technology acceptance. The exact commit and hosted PR CI matrix must be recorded after push.

## Review scope and source of truth

- PR: https://github.com/vrassouli/Bluent/pull/710, targeting `bluent-v3`.
- Rebased implementation commit: `bbaafe96dbccbf4800d7a9812ade5207d871d68f` (includes base update `604d5b7f` / #543).

- PR: https://github.com/vrassouli/Bluent/pull/710, targeting `bluent-v3`.
- Rebased implementation commit: `bbaafe96dbccbf4800d7a9812ade5207d871d68f` (includes base update `604d5b7f` / #543).

- Issue: https://github.com/vrassouli/Bluent/issues/534
- Parent: #486; historical dynamic Tooltip configuration risk: #411.
- Branch: `v3/issue-534-tooltip` → target `bluent-v3`.
- Implementation: `Tooltip.cs`, existing `ChartTooltipPlugin.cs`.
- Parent runtime and ownership: `Chart.cs`, `ChartJs.ts`.
- Design: owned Penpot Page 125 / Board `#534 · Chart.js tooltip anatomy, behavior & accessibility`.
- Canonical component contract: `docs/v3/components/chart-tooltip.md`.
- Evidence: `docs/v3/quality/evidence/issue-534/README.md`.

## Criteria reviewed

| Area | Review finding | Result |
|---|---|---|
| Public CLR surface | Exactly one direct parameter (`Enabled`, bool, true default); required cascading Chart; ComponentBase + IDisposable. | Pass in focused reflection/renderer tests. |
| Compatibility | Existing public `ChartTooltipPlugin` type, getter, constructor, `tooltip` plugin key and JSON payload remain; only setter becomes assembly-internal. | Pass in serialization tests and public inventory audit. |
| Dynamic parameters (#411) | `OnParametersSet` mutates the same registered plugin; the live parent Chart serializes and applies the change to its existing adapter/Chart.js instance. | Pass in focused same-instance tests and Edge WebAssembly runtime test (true→false→true). |
| Lifecycle | Parent validation; idempotent removal; safe pre-registration disposal. | Pass in focused tests. |
| Semantics/accessibility | Tooltip remains painted inside canvas; no separate DOM/role/tabindex/focus/keyboard model. Chart owns canvas naming, active point and live region; consumer must provide semantic data alternative. | Source/contract review and renderer no-markup test pass; spoken AT not tested. |
| RTL/theme/responsive | Existing parent Chart adapter owns per-canvas Fluent, direction and responsive behavior; Tooltip adds no tokens/assets. | Edge gallery verifies Light/Dark theme change, Persian RTL and 320px layout. Native OS contrast/AT not tested. |
| Demo | Reuses actual Charts live Enable/Disable toggle and Dark/Persian RTL samples; no duplicate. | Edge runtime probe targets the live composition chart by its accessible label, not the separate Dynamic Chart Builder. |
| Design artifact | New editable Penpot design in the actual owned Bluent v3 file, dedicated page/board; API, states, dark/light/RTL/accessibility ownership are described. | Board saved and structure read back; AI engineering proposal only, not pixel parity/human sign-off. |
| Documentation/migration/Skill | Component reference, contract, API inventory, parent links, M108 migration entry, task Skill and evidence added. | Docs/Skill/Markdown checks pass. |
| v2 boundary | Task branch from `bluent-v3`; no stable 2.x source/package/release touched. | Git diff and final checks confirm only intended v3 task assets. |

## Findings and remediation

1. **High — stale Tooltip plugin configuration on parameter changes (#411).** The old child removed/re-added plugin configuration in `OnParametersSet`, rather than preserving and updating the registered object. Fixed by retaining a nullable plugin reference and mutating `Enabled` on that object. Focused tests prove identity/count stability and updated serialized options in both toggle directions; the browser runtime probe confirms the values reach the same Chart.js instance.
2. **Medium — cleanup not robust before registration / repeated disposal.** Fixed by null-safe plugin cleanup and clearing the reference after one `Chart.Remove` call. Focused tests cover pre-registration and repeated disposal.
3. **Low — public plugin helper setter accessibility.** An unconditional public setter would expand the existing API. Setter changed to `internal set`; getter, constructor, key and JSON contract remain unchanged.
4. **No scope expansion — demo already contains the required behavior.** Reused the live Charts sample instead of inventing a redundant route or controls.

No blocking issue-specific code/runtime defect remains within this task's scope. The browser probe initially selected the Dynamic Chart Builder canvas, which is not controlled by the live Tooltip toggle. The selector was corrected to the live composition chart's accessible name and the probe now asserts the exact config/runtime transition on the same Chart.js instance.

## Exact commands / results

- `dotnet test tests/RegexSampleGeneratorTest/RegexSampleGeneratorTest.csproj --configuration Release --no-restore --filter FullyQualifiedName~ChartTooltipRenderSemanticsTests` — **11 passed / 0 failed / 0 skipped**.
- `dotnet test tests/RegexSampleGeneratorTest/RegexSampleGeneratorTest.csproj --configuration Release --no-restore --filter FullyQualifiedName~ChartCompositionContractTests` — **6 passed / 0 failed / 0 skipped**.
- `dotnet test tests/RegexSampleGeneratorTest/RegexSampleGeneratorTest.csproj --configuration Release --no-restore --filter FullyQualifiedName~ChartCompositionRenderSemanticsTests` — **6 passed / 0 failed / 0 skipped**.
- Charts and Demo.Pages Release builds with `-warnaserror` — passed; zero warnings/errors.
- TypeScript/Vite production build — passed.
- `dotnet build Bluent.sln --configuration Release --no-restore -warnaserror` — passed; zero warnings/errors.
- `dotnet test Bluent.sln --configuration Release --no-build --no-restore` — **990 passed / 0 failed / 0 skipped**.
- v3 docs contract — passed; Skill contract — 7 Skills passed; Markdown links — 609 files passed; public API inventory — passed; `git diff --check` — passed.
- `powershell -NoProfile -ExecutionPolicy Bypass -File scripts/quality/run_v3_chart_tooltip_gallery.ps1` — **46 passed / 0 failed**. Three direct Tooltip runtime checks assert the actual live module instance: initial `enabled=true`; after disable, incoming and Chart.js runtime `enabled=false`; after re-enable, incoming and runtime `enabled=true`; adapter and Chart.js instance identities remain unchanged. The probe also targets the main composition Chart by its accessible label.
- PR exact-head hosted CI matrix — pending.

## Acceptance / release decision

**Implementation and local automated/browser acceptance are complete; integration is pending.** Open a PR targeting `bluent-v3` and attach the exact evidence. Project #5 may move to Review when the PR and evidence are published. Do not merge into Dev/main. Do not mark the issue Done until the PR is accepted and merged into `bluent-v3`. No stable package release or deployment is authorized by this task.
