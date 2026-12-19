## 2026-12-19 RedoToolbarButton #542 — implementation in progress

- GitHub Project #5 Status: **In progress**; isolated task worktree/branch v3/issue-542-redotoolbarbutton is based on bluent-v3 and targets that branch only. The original VHD-PC4 checkout's unrelated #531 local changes remain untouched.
- Owned Penpot Page 124 contains three editable #542 engineering boards covering API/anatomy, CommandManager redo availability and lifecycle, and accessibility/RTL/inherited themes.
- The existing three-parameter RedoToolbarButton API and CommandManager event/activation contract are preserved. Added a standalone v3 reference, design/API contract, API inventory, M105, task Skill, focused renderer regressions, and a dedicated editor-history demo with document-manager switching and Persian RTL icon-only action.
- Focused renderer tests passed 5/5; Release solution build passed with 0 warnings/errors and 963/963 tests. Documentation/Skill contracts, 599 Markdown links, inventory check and diff check passed. Production-published SSR InteractiveAuto browser verification passed in Chrome and Edge; Edge CDP report (13/13), desktop/mobile screenshots, and runtime limitations are retained under docs/v3/quality/evidence/issue-542/runtime/. Exact-head hosted CI remains pending after PR publication; keep Project #5 In Progress until that gate passes. No stable Dev/main/2.x, NuGet, release or deployment changes.
## 2026-12-17 MenuDivider #526 — implementation checkpoint

- GitHub Project #5 Status: **In progress**; task branch `v3/issue-526-menudivider` is based on `bluent-v3` and targets that integration branch only.
- Owned Penpot page 118 contains three editable #526 boards (anatomy/API, visual states/composition, accessibility/keyboard/RTL). The design records a decorative-only divider; logical grouping remains with #527.
- Source emits `aria-hidden="true"` and filters structural/interactive unmatched attributes; logical CSS preserves existing tokens and adds forced-colors `CanvasText`. Focused HtmlRenderer/API tests: 3/3. Full Release suite after Tab #523 and CardFloatingAction #516 base integration: 905/905. Release solution/UI/Demo.Pages builds: 0 warnings, 0 errors. Chrome/Edge × WASM/production InteractiveServer: 36/36 each (144/144).
- Canonical reference, contract, task Skill, M96 migration entry, changelog and evidence are recorded. Browser checks use forced-colors emulation; native OS contrast and spoken AT are not claimed. Keep Status In progress until exact-head hosted CI/PR review are ready.
## 2026-12-09 Shared Popover first-open race — MenuList #462

- Root cause: the initial click on a trigger with no materialized portal surface only requested `renderSurface`; it did not continue into `showSurface`. A Blazor Server interop render request can resolve before its SignalR render batch commits. The trigger therefore exposed `aria-expanded=true` while the surface was still absent.
- Fix: every trigger event now uses the complete `showSurface` lifecycle. `showSurface` awaits `renderSurface`, then a bounded `waitForSurface` (60 × 16ms maximum) before disclosure/positioning. The existing Menu keyboard path and other Popover surfaces retain their existing contract.
- Regression guards require the unified show path and awaited surface discovery; Popover JS bundle contract/tests are **32/32**.
- Local matrix: shared DropdownSelect first-open + placement probe **52/52** in Chrome Server, Chrome WASM, Edge Server and Edge WASM (208/208); MenuList/Button runtime remains 304/304; real consumers 96/96; nested submenu viewport 60/60.
- Release solution build 0 warnings / 0 errors; full tests 498/498; focused Menu 5/5, MenuList 4/4; foundation compatibility 8/8; docs/Skill/inventory/link/diff checks pass.
- Exact-head hosted CI for the new fix commit is pending. Keep PR #611 open and Project #5 In progress; no Done or merge before exact-head CI and maintainer acceptance. Narrator/NVDA/VoiceOver spoken acceptance, independent designer sign-off and pixel-diff certification remain unclaimed.

## 2026-12-07 MenuList #462 — implementation checkpoint

- GitHub Project #5 Status remains **In progress**. Task branch `v3/issue-462-menulist` is rebased onto the current `bluent-v3` base; work remains isolated from `Dev`, `main`, stable/v2.x and release/package workflows. Draft PR #607 targets `bluent-v3` only.
- The three owned Penpot boards on page 15 of **Bluent v3 Design System** carry the delegated DESIGN ACCEPTED decision: anatomy/API `6b3b1721-c479-8045-8009-0f0804fbaed7`, visual states `6b3b1721-c479-8045-8009-0f083fe9f268`, keyboard/accessibility/RTL `6b3b1721-c479-8045-8009-0f085ae34f89`. This is not independent third-party human sign-off or pixel-diff certification.
- Implementation retains the single Popover dispatcher and MenuList's sole direct public parameter `ChildContent`; handles live direct-child DOM order, hidden/inert filtering, APG disabled-item focusability (with non-activation owned by #517), NFC/locale-aware typeahead and Persian Yeh/Kaf equivalence under `fa`, scoped portal `lang`, and focus-visible/forced-colors styling. Shared Button disclosure and cross-surface focus races are fixed in the task branch.
- Post-rebase local verification: warning-as-error Release solution build **0 warnings / 0 errors**; full Release suite **491/491**; Menu renderer **5/5**; MenuList renderer **4/4**; Popover JS bundle **26/26**; Popover foundation **7/7**; Published Button/MenuList Chrome compatibility **152/152** (76 per renderer), including default/dark/forced-colors focus-visible ring; docs contract **0 findings**; Skills **7 reviewed / 0 errors**; Markdown links **332 files**; public API inventory check and `git diff --check` pass.
- Fresh Chrome checks: root Menu **40/40** in WASM and **40/40** in InteractiveServer; independent MenuList consumers (Menu, ToolbarButton Dropdown, TabList Overflow, DockContainer, DrawingCanvas LineThickness Dropdown) **24/24** per renderer; the Overflow case waits for all six direct TabList children and exercises the real ResizeObserver recalculation with a measured-root resize before asserting trailing tabs are hidden; shared Popover runtime **124/124 WASM** and **93/93 InteractiveServer**. The reduced-motion case now proves actual focus return: it focuses the surface before Escape and requires focus to return to its registered trigger. Published Button/MenuList compatibility also passes **152/152** on Chrome after regenerating the shipped minified CSS. Consumer, Menu and Popover JSON/PNG evidence is retained under `docs/v3/quality/evidence/issue-462/`.
- Two prior hosted failures were addressed: the Overflow consumer probe now waits for all six direct tabs to register, then exercises the real ResizeObserver path with a width change before validating hidden trailing tabs; the Popover reduced-motion probe closes prior visible surfaces, focuses the exact target trigger, opens its paired surface, transfers focus to that surface, then verifies Escape restores focus to that same trigger; runtime ID pairing and authored `aria-controls` are validated when present. Both probes pass in local Chrome/WASM and InteractiveServer; the published MenuList focus-visible rule was restored in `bluent.ui.components.min.css` via the official Sass + Bluent.UI BundlerMinifier build; the local published-host Button/MenuList probe now passes 152/152. Exact-head Windows CI must confirm Chrome/Edge × WASM/Server.
- The public `/components/menus#menulist-keyboard-showcase` demo now exercises named MenuList, disabled-item focus/non-activation, typeahead, nested-list naming and action callbacks. Chrome 158 / macOS Debug WASM smoke passed at 1200×757 and 390×844: `Home`/`ArrowDown`, `R` typeahead + `Enter`, disabled `Enter` rejection, nested menu open/action and Escape focus return. Demo.Pages Release, SSR Release and WASM Demo Debug builds each passed with 0 warnings / 0 errors. At 390px LTR, root menu fits but nested submenu `Placement.RightStart` extends about 15px beyond the viewport; this remains a #517 / shared Popover placement gap, not claimed as accepted. Full details: `docs/v3/quality/evidence/issue-462/README.md`.
- Migration ledger row is **M50** (#462); Drawer #460 owns M48. Native Windows High Contrast is verified; spoken Narrator/NVDA/VoiceOver acceptance and pixel-diff parity are not claimed. Replacement PR exact-head hosted CI, independent review and spoken AT acceptance remain open; keep Project #5 In progress until accepted merge into `bluent-v3`.

## ButtonGroup #451 — Bluent v3 task addendum (completed 2026-12-05)

- Isolated v3 work on `v3/issue-451-buttongroup` from `bluent-v3`; this did not change Sprint 4's historical Dev / v2 scope.
- Design provenance: owned Penpot page 73, with editable anatomy/API, states/themes and keyboard/RTL boards; delegated AI parity review accepted and recorded, without claiming independent human approval.
- Implementation and evidence: one direct ChildContent parameter, inherited base API, semantic group root, logical seams/corners, native child focus/actions and preserved split Button/Popover; focused renderer 3/3, source/API contract PASS, regression 12/12, full Release solution tests 417/417, build 0 warnings/errors, browser matrix 96/96.
- Exact-head hosted CI passed **56/56** checks, including Compatibility Browser **32/32**.
- [PR #589](https://github.com/vrassouli/Bluent/pull/589) was squash-merged into `bluent-v3` at `4adc0cccc7c0ece6a6ba47a242230f7dcc715685`; Issue #451 is closed and Project #5 Status is **Done**.
- Evidence limits remain explicit: diagnostic captures are not a pixel-diff baseline; forced-colors was browser-emulated; native OS High Contrast and spoken screen-reader/native AT acceptance are not claimed. No stable Dev/main merge, v2.x/NuGet release or deployment.

## Avatar #446 — Bluent v3 task addendum (2026-12-01)

- Isolated branch: v3/issue-446-avatar from bluent-v3; this task does not change Sprint 4's historical Dev / v2 scope.
- Editable design: owned Penpot page 68 with three accepted, editable boards; decisions are recorded in docs/v3/design/AVATAR-DESIGN-AND-API-CONTRACT.md.
- Implementation record: docs/v3/components/avatar.md; migration impact: M33; focused HtmlRenderer suite: 15/15.
- Current-source Chrome/Edge x WebAssembly/production-published InteractiveServer browser matrix: 80/80; JSON and desktop/320px PNG evidence is under docs/v3/quality/evidence/issue-446/.
- Native OS contrast and spoken screen-reader output were not run. #446 stays In progress until a bluent-v3 review PR is ready.
# Sprint 4 — Canonical Examples and AI Readiness

## Tracking

- **Base branch:** `Dev`
- **Completed examples branch:** `codex/issues-391-392`
- **Completed examples pull request:**
  [#395](https://github.com/vrassouli/Bluent/pull/395) — merged
- **Completed example issues:**
  [#391](https://github.com/vrassouli/Bluent/issues/391) and
  [#392](https://github.com/vrassouli/Bluent/issues/392)
- **Active reference-app branch:** `codex/issue-393`
- **Completed reference-app issue:** [#393](https://github.com/vrassouli/Bluent/issues/393)
- **Active reference-app pull request:**
  [#396](https://github.com/vrassouli/Bluent/pull/396) — merged
- **Active benchmark branch:** `codex/issue-394`
- **Active benchmark issue:**
  [#394](https://github.com/vrassouli/Bluent/issues/394)
- **Active naming-collision follow-up branch:** `codex/issue-397`
- **Active naming-collision follow-up issue:**
  [#397](https://github.com/vrassouli/Bluent/issues/397)
- **Status:** Ready for review
- **Started:** 2026-07-26

## Objective

Publish at least ten reusable task-oriented examples, keep their runnable
source behind a durable compiler gate, and compose those patterns in a small
production-oriented reference application.

## Scope

1. Add complete examples for inputs, validation, confirmation, feedback,
   data-grid operations, navigation/layout, drawers/popovers, charts, diagrams,
   themes, dark mode, and RTL.
2. Keep each example in a standalone consumer rather than relying on demo-only
   imports, registration, services, or assets.
3. Link documentation directly to the compiled source rather than maintaining
   divergent Markdown copies.
4. Build the consumer in normal Quality CI.
5. Demonstrate that an intentionally invalid API reference fails with a
   diagnostic identifying the affected source.
6. Document the contributor workflow and update maintained indexes.

## Non-goals

- New Bluent product components or public APIs.
- Redesigning the demo.
- Re-running the AI benchmark in Issue #394.
- Publishing packages, tags, or releases.
- Claiming runtime or visual evidence from compilation alone.

## Workstreams

### Canonical task sources

- [x] Add a clean standalone Blazor WebAssembly consumer.
- [x] Add current project references for `Bluent.UI`,
  `Bluent.UI.Charts`, and `Bluent.UI.Diagrams`.
- [x] Include explicit imports, `AddBluentUI()`, shared containers, and static
  assets.
- [x] Add ten focused task sources with complete Razor/C#.

### Documentation

- [x] Add a predictable task index under `docs/examples/tasks`.
- [x] Document packages, namespaces, registration, assets, expected behavior,
  common mistakes, render-mode notes, and evidence for every task.
- [x] Link each page to its canonical compiled source.
- [x] Update the documentation index, examples index, contributor guide, and
  `llms.txt`.

### Validation

- [x] Add the task consumer to `Bluent.sln`.
- [x] Add a focused validation script that builds with warnings as errors.
- [x] Add an opt-in invalid source as a negative control.
- [x] Integrate task validation into the Quality workflow.
- [x] Run tool restore and solution restore.
- [x] Run the focused task-example validation.
- [x] Run Markdown link validation.
- [x] Run the Release solution build with zero warnings.
- [x] Run all tests without rebuilding.
- [x] Parse workflow YAML and run `git diff --check`.

## Acceptance criteria

- All Issue #391 and #392 acceptance criteria are satisfied independently.
- Every runnable task page links to complete source compiled in normal CI.
- The consumer does not reference demo projects.
- Validation output names the deliberately invalid source.
- Documentation distinguishes source/build evidence from runtime evidence.
- Project tracking and the two issues accurately report completed and skipped
  validation.

## Local validation evidence

Run on 2026-07-26 on macOS 26.5.2, Apple Silicon, with .NET SDK
`10.0.300`:

- `dotnet tool restore` — passed.
- `dotnet restore Bluent.sln` — passed; all projects were up to date.
- `bash scripts/quality/check_task_examples.sh` — passed. The valid consumer
  built with 0 warnings and 0 errors. The negative control failed as required
  with `CS0234` and named
  `Validation/InvalidTaskExample.cs.invalid`.
- `python3 scripts/quality/check_markdown_links.py` — passed across 48
  Markdown files.
- `dotnet build Bluent.sln --configuration Release --no-restore -warnaserror`
  — passed with 0 warnings and 0 errors.
- `dotnet test Bluent.sln --configuration Release --no-build` — passed 19/19.
- `python3 -m unittest -v scripts/release/test_release_tools.py` — passed
  13/13.
- All three workflow YAML files parsed successfully.
- `git diff --check` — passed.

No browser interaction, visual review, deployment, package creation, tag,
release, or external CI run is claimed by this local evidence. Quality and
release-package workflow results remain pending until GitHub Actions completes
for PR #395.

## Reference application workstream

### Scope

- [x] Add a standalone in-memory WebAssembly customer/order application.
- [x] Add responsive layout, navigation, dashboard, and list/detail/create/edit
  workflows.
- [x] Compose DataGrid, form validation, dialog confirmation, toast and
  MessageBar feedback, a filter drawer, chart, and meaningful diagram.
- [x] Add light/dark and LTR/RTL controls.
- [x] Make loading, empty, validation-error, archive, and success states
  reachable.
- [x] Separate application/domain code from Bluent component composition.
- [x] Add the project to the solution and link canonical docs plus `llms.txt`.

### Acceptance criteria

- The application builds from a clean checkout and its run commands are
  maintained.
- The complete customer workflow, validation, confirmation, feedback, overlay,
  chart, theme, and RTL routes are runtime verified.
- Desktop and mobile presentation are visually reviewed.
- A fresh-tab console has no Bluent-related warning or error in the tested
  route.
- The full zero-warning Release build, existing tests, documentation links,
  workflow YAML, and whitespace checks pass.
- Project tracking, Issue #393, and any pull request record exact evidence and
  remaining limitations.

### Current evidence

- `dotnet build samples/Bluent.OrderDesk/Bluent.OrderDesk.csproj
  --configuration Release --no-restore -warnaserror` passed with 0 warnings
  and 0 errors.
- Source review confirmed the application uses current public APIs and has no
  demo-project dependency.
- Browser runtime and visual checks passed for the documented desktop/mobile,
  customer/order, state, theme, direction, overlay, feedback, chart, diagram,
  and clean-console route.
- Tool and solution restore passed. The full Release solution build passed with
  0 warnings and 0 errors; application tests passed 19/19; the canonical
  task-example gate passed; release-tool tests passed 13/13; all 49 maintained
  Markdown files passed link validation; workflow YAML and `git diff --check`
  passed.
- External CI, deployment, package, and non-WebAssembly render-mode evidence
  are pending and are not claimed.

## AI-readiness benchmark workstream

### Scope

- [x] Preserve the 15 existing prompts and five-dimension scoring rubric.
- [x] Add a repeatable run structure under `benchmarks/ai-readiness`.
- [x] Record provider/model exposure, date, context and access modes, exact
  prompts, first responses, package/setup/API review, hallucinations,
  compilation, canonical links, score, and rationale.
- [x] Materialize ten representative generated samples in a standalone
  WebAssembly consumer.
- [x] Compare total, category, compilation, setup, API, hallucination, and
  recurring-failure results with the committed baseline.
- [x] Separate measured facts, interpretation, limitations, and untested
  assistants or modes.
- [x] Convert the actionable generated-code failure into
  [Issue #397](https://github.com/vrassouli/Bluent/issues/397).
- [x] Link the report from canonical documentation indexes and `llms.txt`.

### Current evidence

- One OpenAI Codex repository-context run was executed. The exact model
  identifier was not exposed and was not inferred.
- The rerun scored 139/150 (92.7%), compared with the committed baseline's
  99/150 (66.0%).
- Nine generated samples compiled unchanged. The first-pass drawer sample
  failed with `CS0104` because its application-owned `DrawerContent` name
  collided with `Bluent.UI.Components.DrawerContent`; all ten compiled with
  zero warnings after a documented fully qualified repair.
- No hallucinated Bluent API was recorded. Context-free, link-only,
  `llms.txt`-only, web-only, external-assistant, runtime, and visual modes were
  not tested or claimed.
- The repeatable record passed
  `benchmarks/ai-readiness/scripts/validate_run.py`.

### Remaining

- [x] Run and record the complete Issue #394 repository validation.
- [x] Commit the focused branch with a clean worktree.
- [x] Update Issue #394 with the final local evidence.

### Local validation evidence

Run on 2026-07-26 on macOS 26.5.2, Apple Silicon, with .NET SDK
`10.0.300`:

- Tool restore and full solution restore passed.
- The Release solution build passed with warnings treated as errors: 0
  warnings and 0 errors.
- Application tests passed 19/19.
- The canonical task-example gate passed, including the intentional `CS0234`
  negative control.
- Release-tool tests passed 13/13.
- Markdown links passed across 50 maintained files.
- All three workflow YAML files parsed successfully.
- `git diff --check origin/Dev` passed.
- The benchmark record validator passed all 15 rows.
- The repaired ten-sample Release build passed with 0 warnings and 0 errors.

Runtime, visual, deployment, package, tag, release, external CI, and
external-assistant validation were not run or claimed.

## DrawerContent naming-collision follow-up

### Scope

- [x] Update the canonical Drawer/Popover task guidance with the
  application-owned `DrawerContent` collision risk.
- [x] Recommend the distinctive `OrderFilterDrawer` pattern and document full
  qualification as the fallback for an existing application component.
- [x] Compile the positive pattern in the standalone task consumer.
- [x] Require the focused negative source to fail with `CS0104`.
- [x] Preserve all public APIs and package boundaries.

### Remaining

- [x] Run and record the Issue #397 validation matrix.
- [x] Commit the branch with a clean worktree.

### Local validation evidence

Run on 2026-07-26 on macOS 26.5.2, Apple Silicon, with .NET SDK
`10.0.300`:

- Tool and solution restore passed.
- The Release solution build passed with warnings treated as errors: 0
  warnings and 0 errors.
- Application tests passed 19/19.
- The canonical task consumer built with 0 warnings and 0 errors. The focused
  negative source failed as required with `CS0104`, named
  `DrawerContentCollision.cs.invalid`, and identified both competing
  `DrawerContent` types.
- Markdown links passed across 50 maintained files.
- `git diff --check origin/Dev` passed.

Runtime, visual, deployment, package, tag, release, and external CI validation
were not run or claimed. Packing was not applicable because package content
did not change.

## Popover #457 — completion record (2026-12-06)

- Task branch `v3/issue-457-popover` targeted `bluent-v3`; PR [#599](https://github.com/vrassouli/Bluent/pull/599) was technically reviewed and squash-merged into `bluent-v3` at `784738166eae915f7dc1a34c0e3f76a914355694`. Issue #457 is closed and Project #5 Status is **Done**.
- Preserves the existing API, adds an `IPopoverService` diagnostic regression test, all-12-placement and nested-content showcase cases, canonical v3 docs, four-board Penpot Page 76 proposal, API/event/type/asset inventory, retained reports and task Skill.
- Local checkpoint: focused tests 9/9; Bluent.UI and Demo.Pages Release builds clean with 0 warnings/errors; JS bundle build passed.
- Acceptance follow-up (2026-12-06): all four Penpot boards completed delegated AI/agent self-review and are marked AI REVIEWED · DESIGN ACCEPTED (not an independent human designer signature or pixel-diff certification). Native Windows High Contrast Black/White passed with the detached Popover open and settings restored; NVDA 2026.3.0.58174 Speech Viewer confirmed trigger expanded/collapsed, detached grouping, Switch on/off and Escape focus restoration. Browser evidence: 394/394, 18 validated captures; exact-head hosted CI: 56/56 success. Detailed report: docs/v3/quality/evidence/issue-457/acceptance-2026-12-06/README.md. PR #599 is merged and Issue #457 is closed as completed. No merge to Dev/main/stable, NuGet publication, release or deployment occurred.## Overlay #458 — v3 task addendum (2026-12-06)

- Project #5: **Done**; PR #602 squash-merged into `bluent-v3` as `e207d22d73e1bf8f76d9635eb1d242ee8e0db2ac` from exact head `2c5a873c62d647320eeb75044ef820d5c3d33657`. Issue #458 is closed as completed. #552 authorization remains scoped to #458.
- Preserve the minimal source API (`ChildContent`, `OnClick` + inherited base surface); consume the existing Light/Dark `--colorBackgroundOverlay` token. No new modal, focus, keyboard or positioning API.
- Demo `/components/overlays`; click bubbling and child-owned stop-propagation are explicit. Dialog has opt-in accessible name/description, Escape and focus return; Drawer accessibility/focus/Escape parity is tracked separately in #460. The #458 scope tests its sibling backdrop only.
- Figma fallback board `210:155` / component set `209:170` contains four Light/Dark × Standard/Reduced variants, owner-Dialog examples, editable viewport 320/768/1440, RTL and forced-colors specimens. Extra specimens are schematics rather than pixel-scaled runtime captures. Typography decision: product retains the Segoe UI-first `--fontFamilyBase` stack; Figma uses Roboto only as an editor-preview fallback because Segoe UI is unavailable. The delegated Fluent-aligned design decision is recorded; no separate human typography sign-off gate.
- Evidence: Bluent.UI and Demo.Pages Release builds 0 warnings/errors; focused renderer 3/3; source guard 6/6; docs/Skills contracts clean; Chrome WASM 21/21; evidence retained in `docs/v3/quality/evidence/issue-458/`.
- Targeted native Windows High Contrast Black screenshot and scoped NVDA Dialog name/description announcement are retained. The NVDA transcript is from the previous MessageBox trigger; it does not prove native focus return for the final trigger. Drawer semantics/focus/Escape remain tracked in #460. No blanket WCAG/cross-screenreader claim.

- Completion (2026-12-06): final PR head `2c5a873c62d647320eeb75044ef820d5c3d33657` passed exact-head hosted CI **10/10 workflows**, zero failures/pending. PR #602 squash-merged into `bluent-v3` as `e207d22d73e1bf8f76d9635eb1d242ee8e0db2ac`; Issue #458 closed and Project #5 Done. Figma uses Roboto Regular/SemiBold as an editor-only preview fallback; product runtime retains the Segoe UI-first `--fontFamilyBase`. Delegated Fluent-aligned typography decision recorded; no human design sign-off gate. #460 owns Drawer semantic/focus/Escape follow-up. No v2.x/stable changes.

## Dialog #459 — Done (2026-12-07)

- [x] Dialog implementation, showcase, API/design inventory, migration M47, docs and task Skill merged into bluent-v3 via PR #604; merge commit 832278366c06a4220aa40ce784ace1bd71d48d2a.
- [x] Issue #459 closed as completed; Project #5 Status verified Done; Epic #416 Dialog checklist checked. Epic #416 and separate coverage issue #421 remain open.
- [x] Release tests 476/476; builds 0 warnings/errors; docs 0 findings; Skills 7 files/0 errors; Markdown links 327; inventory 66/66; TypeScript and focused Popover/interaction contracts pass.
- [x] Exact-head hosted CI on 90116ff5b10c5d143cb0efee47b24df1413332ba: 13/13 workflows, 36/36 compatibility jobs, zero failures; Dialog Chrome/Edge × WASM/InteractiveServer 4/4 cells at 31/31 each.
- [x] Native Windows High Contrast Black verified. Six keyboard transitions were injected through DevTools, not physical keyboard hardware. Narrator Speech Recap partial; NVDA, VoiceOver and full continuous reading remain unverified.
- Task branch deleted locally and remotely after merge. Dev01 clean on bluent-v3; no VHD-PC4, Dev, main, 2.x, package, release or deployment changes.
## DropdownSelect #463 — Bluent v3 task addendum (2026-12-07)

- Isolated task branch: `v3/issue-463-dropdownselect` from `bluent-v3`. Maintainer exception for **#463 only**: [#552 decision](https://github.com/vrassouli/Bluent/issues/552#issuecomment-7482400367), 2026-12-07. The #421 Component Lab platform prerequisite was independently accepted on 2026-11-02 ([decision](https://github.com/vrassouli/Bluent/issues/421#issuecomment-6573052748)) and integrated via #551/#557; #421 remains In progress for the wider 66-family ledger, not as a blocker to #463. Foundations #417/#418/#419/#420/#425 are closed. Project #5 Status for #463 is In progress. Exception scope is strictly #463; no authorization for #464 or the wider queue. All #463-specific acceptance and normal Review/Done gates remain.
- Owned Penpot Page 80 contains three editable DRAFT boards; the API boundary, selection/trigger semantics and keyboard/accessibility ownership are recorded in the design/API contract.
- Focused renderer tests 7/7; full Release solution build 0 warnings/errors; full solution tests 494/494; Sass rebuilt (legacy upstream deprecation warnings); docs contract 0 findings; Skill contract 7 files/0 errors; 333 Markdown files link-checked; `git diff --check` clean.
- Chrome/Edge × WebAssembly/production-published InteractiveServer matrix: **108/108** assertions (27/27 in each cell). Covers dropdown/listbox semantics, keyboard and virtualized navigation, Tag dismissal, outside click, TopStart/BottomStart, RTL, 320px no-page-overflow, WASM Light/Dark switch, forced-colors emulation and reduced motion. Native Windows Contrast Themes, spoken AT, exact-head hosted CI, human Penpot sign-off and the complete 12-placement visual reflow matrix remain open. No PR/review transition or stable Dev/main/2.x source/package is changed.

## Bluent v3 additive component work — Menu family (2026-12-09)

This is a v3 workstream on the separate `bluent-v3` integration branch; it does not change Sprint 4’s historical `Dev`/2.x base scope.

- MenuList #462 is complete: PR #611 was squash-merged into `bluent-v3` as `d68c3335449bc3fa793ee9c1ed28f0497bf6fe0f`; exact-head hosted CI passed 14/14 workflows; Project #5 Done.
- MenuItem #517 is **In progress** on `v3/issue-517-menuitem`. The accepted Page 81 design/API contract preserves the current public parameters, Checked visual-only and Data passthrough; implementation, showcase, docs, Skill, M51 migration, 505/505 tests and local browser matrix 108/108 are recorded.
- Hosted exact-head CI and delegated technical review are still required before moving #517 to Review/Done. No Dev/main/stable/2.x changes or package/release/deployment actions are allowed.

## AppBusyIndicator #490 — review-ready checkpoint (2026-12-14)

- Branch `v3/issue-490-appbusyindicator`, PR #652 → `bluent-v3`; exact task head `c1173caa508ae0c62cdd9c10941451f18cbf1a90`; MacBook checkout clean and synchronized with origin.
- Hosted run #49250702331 passed 30/30 jobs; the four production-published AppBusyIndicator browser cells (Chrome/Edge × InteractiveServer/WebAssembly) passed 22/22 each, 88/88 total. JSON/PNG artifact links and exact limitations are in `docs/v3/quality/evidence/issue-490/README.md`.
- Delegated AI source/API/accessibility/design review complete; the three owned Penpot Page 98 boards are AI REVIEWED · ENGINEERING ACCEPTED (DELEGATED). All 13 progress track/active/highlight shapes were aligned to the existing 4px Large ProgressBar. This is not a human designer signature or pixel-diff certification.
- #421 platform acceptance is already complete; its wider 66-family ledger remains a separate In Progress workstream, not a blocker to #490 Review.
- #490 is Review-ready; do not mark Done until PR #652 is accepted and merged into `bluent-v3`. No Dev/main/2.x merge, stable package publication, release or deployment. Native OS Contrast Themes and spoken screen-reader acceptance remain unclaimed.
