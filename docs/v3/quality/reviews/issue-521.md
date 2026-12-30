# WizardStep #521 — delegated AI review record

> **Review date:** 2026-12-16 · **review type:** delegated AI engineering/design/accessibility review · **PR #684:** merged into `bluent-v3` · **final head:** `227a85203364da4a37ac599b9070f371d3798336` · **merge:** `5aa1bcac4993c3262e2226a361e8b8c0870ae1b5` · **Issue #521 / Project #5:** closed / Done · **exact-head CI:** 63 success, 4 conditional skips, 0 failures.

## Reviewed scope and sources

- Issue #521: independent WizardStep design and implementation.
- Parent Wizard #479 is already implemented in `bluent-v3`; this child task does not reimplement parent progress, keyboard navigation or visual states.
- Related #411 defect inventory was inspected. It has no direct WizardStep entry; general Wizard navigation concerns belong to #479.
- Source reviewed: `WizardStep.razor(.cs)`, `Wizard.razor(.cs)`, `BluentUiComponentBase`, `BluentComponentBase`, `_wizard.scss`, the existing Wizard renderer suite, shared Wizard showcase, and separate InteractiveServer / InteractiveWebAssembly probe routes.
- Design reviewed in owned Penpot file **Bluent v3 Design System**, page 89 (`051a1ecc-751a-80d6-8009-16cbed2a5118`), board `9496bca2-43d8-8054-8009-1ad68e97c17a`.

## Findings and remediation

| Severity | Finding | Decision / remediation | Result |
| --- | --- | --- | --- |
| High | A `WizardStep` outside its required `Wizard` throws during initialization; Blazor cleanup then called `DisposeAsync`, which previously dereferenced the missing parent and obscured the original contract error with a second failure. | Added `_registeredWithWizard`, set before awaiting parent registration, and unregister only after successful/partial registration when the parent still exists. Added tests for missing-parent rejection and real lifecycle unregister. | Fixed; regression covered. |
| Medium | Eager/deferred child mounting and stable panel-shell behavior were only covered indirectly by parent tests. | Added a focused deferred panel test, independent child reference, dedicated Server/WASM composition fixtures and browser assertions for mount/unmount. | Fixed and verified. |
| Medium | Demo validation originally threw from `OnNext` to demonstrate the callback gate; in InteractiveServer this terminates the circuit, preventing the rest of the scenario from running. | Changed the demo to keep `AllowNext` parent-owned from consumer state, and use a non-throwing `OnNext` callback once valid. No new WizardStep validation API was added. | Fixed; both runtime modes pass. |
| Medium | The first Penpot export showed a blank board because child shapes used page coordinates without the board's page offset; the board also contained duplicated lower sections. | Shifted child shapes into the board's absolute page coordinates and removed duplicate section shapes. Re-exported and visually reviewed the actual editable board. Updated state labels so Current/Visited/Upcoming are parent progress markers, not child panel states. | Fixed; board exports visibly with 71 unique shapes. |
| Low | A reusable shared probe component was unused after render-mode isolation required direct local markup in the Server and WASM assemblies. | Removed the unused shared fixture and corrected the inventory to point to the actual render-mode pages. Made the Playwright module path configurable rather than hardcoding a workstation path. | Fixed. |

No public API expansion was approved or needed. The source exposes exactly five direct WizardStep parameters: `Title`, `ChildContent`, `DeferredLoading`, `Index`, and `IndexChanged`. The child inherits Bluent common/Tooltip members. It does not expose `Size`, `Density`, `Appearance`, `Disabled`, `Valid`, `Completed`, `Loading` or error/validation state. The design records this as a deliberate composition boundary rather than fabricating child variants.

## Criteria checked

- [x] Existing direct API and inherited parameter surface preserved; public inventory unchanged.
- [x] Parent/child ownership recorded; parent Wizard remains sole owner of progress/navigation/focus movement.
- [x] Stable `section[role=group]`, `aria-labelledby`, `tabindex=-1`, inactive `hidden` semantics source-checked and browser-checked.
- [x] Deferred child mount/unmount while panel shell remains registered.
- [x] `Title`, insertion/reindex callback, required parent and unregister disposal lifecycle covered.
- [x] Consumer-owned validation and form state documented and demonstrated without child-specific API.
- [x] Persian RTL child content, inherited direction, logical layout boundaries, 320px overflow behavior, parent theme inheritance, forced-colors CSS intent and reduced-motion CSS intent reviewed.
- [x] Tooltip/common base lifecycle and unmatched `id`/`class`/`style`/data attributes reviewed.
- [x] Light/dark/brand and appearance/size ownership checked against the existing parent `_wizard.scss`; the child intentionally adds no independent style surface.
- [x] v2.x source/package/docs isolation preserved; no JS, npm, runtime dependency or public CLR API change.
- [x] Canonical docs, design/API contract, API/asset inventory, task Skill, migration M91 and evidence README present.
- [x] Actual Penpot board visually exported and corrected; implementation behavior compared with its structural/state/ownership intent.
- [x] Browser runtime: Chrome 159 InteractiveServer **18/18** (SignalR WebSocket connected, including parent reduced-motion and forced-colors CSS checks); InteractiveWebAssembly **16/16** (last successful core matrix); total **34/34**. A later expanded WASM rerun was interrupted by the local Chrome target closing before its first transition; the previous 16/16 WASM report remains the valid evidence. Do not claim the two extra CSS assertions for WASM.
- [x] Focused Wizard renderer tests **20/20**.
- [x] Release solution build **0 warnings / 0 errors**; full test suite **849/849**.
- [x] v3 docs contract 0 findings; Skill contract 0 errors; Markdown links checked in 529 files; public inventory audit 0 findings; `git diff --check` clean at time of run.
- [x] Six hosted GitHub Actions workflows completed successfully on the pre-sync PR head `1c75443334487d58d9e3fefe9b23a30e43ac419e`: Baseline Quality Gate (run 49800488723), Real Compatibility Browsers (49800496069; all 40 jobs completed, 0 failed), Documentation Contract (49800502908), Skill Routing Contract (49800510397), Public Component Census (49800521138), and Local Package Boundary (49800526754). These runs are baseline evidence but are not exact-head evidence for the synced branch.
- [x] Synced the then-current `bluent-v3` head `6ed8b2cb0a091d88eced1147200fb85b858b5532` into the task branch with merge commit `fca906c61dd846ac2e79dfaf969e8114f27af53b`. The base now contains #514 CardFooter (M90); #521 WizardStep is M91, while #520 TreeItem remains M89. Post-sync Release build passed with 0 warnings/errors, Solution tests passed 849/849, focused Wizard tests 20/20, docs/Skill/public-inventory contracts passed, Markdown links passed across 529 files, and staged diff check was clean.
- [x] All 12 hosted workflows passed on the immediately preceding exact head `553975521e51d177cad90208badf0411015d5273` (including Chrome/Edge WebAssembly/InteractiveServer, Firefox, WebKit, interaction contracts, quality gate, package boundary, skills and docs).
- [x] Exact-head hosted PR #684 CI on `227a85203364da4a37ac599b9070f371d3798336`: **63 success / 4 conditional skips / 0 failures**.
- [ ] Native Windows Contrast Themes and spoken screen-reader acceptance. These cannot be claimed from Chrome emulation / browser AX assertions alone.
- [ ] Human designer sign-off or pixel-diff certification. Delegated AI review is not a human sign-off; Penpot board remains DRAFT.

## Remaining limitations / acceptance boundary

Local implementation, source review, design artifact inspection, renderer/build suite and Chrome runtime checks are complete. PR #684 merged into `bluent-v3` on 2026-12-16; Issue #521 is closed and Project #5 Status is `Done`. Exact-head hosted CI on `227a85203364da4a37ac599b9070f371d3798336` completed with **63 successes, 4 conditional skips and 0 failures**. The board remains an engineering proposal aligned to source-owned child semantics; it is not human-approved or pixel-perfect. Native Windows Contrast Themes and spoken AT were not run. A repeat expanded WASM run closed its Chrome target before interaction; retain the earlier successful 16/16 WASM evidence and 18/18 Server evidence separately. No stable `Dev`/main merge or NuGet release is authorized by #521.

## Post-merge reconciliation (2026-12-23)

- PR #684 final head `227a85203364da4a37ac599b9070f371d3798336` merged as `5aa1bcac4993c3262e2226a361e8b8c0870ae1b5`; Issue #521 closed and Project #5 Status `Done`.
- Exact-head hosted CI: **63 successes / 4 conditional skips / 0 failures**. No failed jobs.
- Focused Wizard renderer tests **20/20**; historical post-sync Release solution build **0 warnings / 0 errors**, solution tests **849/849**. Chrome runtime evidence **18/18 InteractiveServer** and **16/16 WebAssembly** (34/34 total); forced-colors/reduced-motion claims are Server-only.
- No post-merge diff in WizardStep implementation, `_wizard.scss`, tests or WizardStep-specific showcase. `WizardSteps.razor` was added later by PR #743 / Issue #421 (Demo route coverage); do not attribute it to #521. Parent Wizard is tracked by #479.
- Penpot remains DRAFT pending human designer sign-off/pixel-diff; native Windows Contrast Themes and spoken AT are not claimed.