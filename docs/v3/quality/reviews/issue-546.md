# Issue #546 — DockContainer public API inventory — delegated AI review

**Review type:** AI-performed engineering, design/API, compatibility and acceptance review.
**Task branch:** v3/issue-546-dockcontainer-api
**Integration target:** bluent-v3 only.
**Final status:** PR #720 merged into bluent-v3 on 2026-12-20; Issue #546 is Closed and Project #5 Status is Done. The API inventory task remains unreleased v3 work.
**Design provenance:** Bluent v3 Design System Penpot, Page 135, two editable DRAFT boards.

## Scope and decision

Issue #546 is an API inventory and consumer-compatibility task, not permission to reimplement DockContainer. The review kept the implementation unchanged. The changes add a compiled-CLR regression guard, source-backed API documentation, a dedicated task Skill, migration/evidence records and an editable Penpot API map.

**Decision:** No blocking product/API finding remains in the task's reviewed scope. PR #720 was accepted and merged into bluent-v3. This is not a claim of human maintainer approval, human designer sign-off or completed native assistive-technology certification.

## Criteria reviewed

| Area | Review and evidence | Result |
|---|---|---|
| Public type identity | Reflected the Release assembly: public Bluent.UI.Components.DockContainer in Bluent.UI. Regression test asserts full name and assembly. | PASS |
| Direct parameters | Exactly DockName (EditorRequired), DefaultSize=150, DockMode=Pinned and DockModeChanged=EventCallback<DockMode>. Regression test asserts the complete declared [Parameter] list and types. | PASS |
| Inherited parameters | Eight inherited parameters are retained and documented: AdditionalAttributes, Class, Style, Tooltip, TooltipContent, TooltipPlacement, TooltipAppearance, DisplayTooltipArrow. Test asserts the complete inherited parameter-name set and capture-unmatched behavior. | PASS |
| Non-parameter members | Id is computed via unmatched id or generated; SplitPanel is cascading. Pointer interfaces and JS-invokable callbacks are interop/lifecycle plumbing, not additional consumer parameters. Regression test protects these boundaries. | PASS |
| Ownership | IDockService owns named registration/active/mode state; SplitPanel owns region size/constraints/resize; Button owns native action; Popover/MenuList own More menu interaction. No duplicate state or keyboard model introduced. | PASS |
| Lifecycle/rendering | Existing six service-event subscriptions and idempotent detach remain unchanged. SSR/interactive DOM boundary and same-name scoped-service requirements are recorded. | PASS |
| Semantics/RTL/theme | Existing labelled active role=region, no inactive empty landmark, logical Start/End, theme and reduced-motion/forced-color conventions were reviewed and browser-exercised where feasible. | PASS with documented test limits |
| Fluent 2 alignment | Fluent 2 is treated as composed primitive/interaction reference, not a fictitious one-to-one DockContainer API. | PASS |
| Design provenance | Page 135 contains two editable boards: API surface/anatomy and ownership/state/acceptance. Both remain explicitly DRAFT. No human approval or pixel-diff is claimed. | PASS with DRAFT status |
| Documentation/Skill/migration | Updated canonical reference, full API/asset inventory, design/API contract, M117 migration record, dedicated Skill and retained evidence. Existing family Skill remains separate. | PASS |
| Released compatibility | No source/runtime/CSS/JS/localization/package/demo changes; no 2.x files, stable branches, tags, releases or deployments touched. | PASS |

## Test and build evidence

- DockContainer public API regression tests plus DockPanelRenderSemanticsTests: **12/12 passed**.
- Full Release solution test suite: **1,065/1,065 passed**, 0 failed, 0 skipped.
- Bluent.UI Release build: 0 warnings, 0 errors.
- Demo.Pages Release build: 0 warnings, 0 errors.
- Full Bluent.sln Release build with warnings as errors: 0 warnings, 0 errors.
- v3 docs contract: PASS, 0 findings.
- v3 Skills contract: PASS, 8 reviewed files, 0 errors.
- Markdown local links: 653 files checked.
- Existing public inventory check: PASS, 66 retrieval families / 140 source candidates.
- git diff --check: PASS.
- Local Release Production InteractiveServer + Chrome: **33/33 assertions passed**, 0 runtime errors, 0 HTTP failures, owned browser cleanup remaining=0.

The first browser run's unmodified shared probe reported 32/33 because its virtualizer wait returned the initial row window before the asynchronous scroll update. A temporary copy corrected only the wait predicate to await the expected final record; the second run passed 33/33. The checked-in probe and all product runtime code remain unchanged. The first and corrected run reports are both retained.

## Findings and limitations

1. **Harness wait predicate — low severity, mitigated for this run.** The shared DockPanel probe's virtualizer wait predicate may observe the initial row window prematurely. The task did not change the shared probe because this API-inventory issue does not own that script. The behavior was rechecked using a temporary, wait-only correction; 33/33 passed. Recommend correcting the shared probe under the DockPanel quality owner separately.
2. **Browser availability — residual environment limitation.** Chrome was installed and tested. Edge was unavailable on VHD-PC4. Existing #482/#545 Chrome/Edge and InteractiveServer/WebAssembly matrices are historical family evidence, not newly rerun #546 evidence.
3. **Assistive technology / native contrast — not certified.** Browser-emulated forced-colors and semantic browser DOM checks do not substitute for native Windows Contrast Themes or spoken Narrator/NVDA/VoiceOver testing.
4. **Design sign-off — DRAFT.** The issue-specific editable Penpot boards are AI-authored engineering artifacts. No human designer approval, maintainer approval or screenshot pixel-diff is represented.
5. **Hosted CI — completed.** Exact final-head checks are 40 success / 7 conditional skips / 0 failures / 0 pending. The four generic Chrome/Edge × Server/WASM checks passed; the issue-specific browser evidence remains the separately retained Chrome / InteractiveServer 33/33 local run.

## Changes deliberately not made

- No DockContainer runtime behavior, service contract, public property, event, callback or JS interop was added or removed.
- No duplicate demo or competing resize/menu/focus/keyboard implementation was added.
- No negative compile fixture was invented: AdditionalAttributes intentionally accepts unmatched HTML attributes, and the source census found no DockContainer-specific public-name collision.
- No 2.x, Dev, main, stable branch, release, package, tag or deployment change was made.

## Exact commit and hosted checks

- Reviewed task commit: **ef571d3303ea6ed28774ad6222f04457bca345f6** (`docs(v3): inventory DockContainer consumer API (#546)`), based on `bluent-v3` at `b4275527201c6d335804cf0a9a8b42c7f89af754`.
- Local branch: `v3/issue-546-dockcontainer-api`; PR target: `bluent-v3`.
- PR #720: https://github.com/vrassouli/Bluent/pull/720. The source/API implementation commit reviewed is ef571d3303ea6ed28774ad6222f04457bca345f6. The subsequent metadata commit only aligns the migration-ledger sequence after #548 landed on bluent-v3. Final PR head 443cdab06d2aa39fc7799efb85fa6c85f4b63739 was merged on 2026-12-20 at 07:00:44 UTC as 020993dd3995b671562df34bd3e8648cd80a5ada. Exact-head hosted checks: 40 success / 7 conditional skips / 0 failures / 0 pending. Issue #546 is Closed; Project #5 Status is Done.
## Merge closeout

- PR #720 merged into bluent-v3 on 2026-12-20 at 07:00:44 UTC.
- Merge commit: 020993dd3995b671562df34bd3e8648cd80a5ada.
- Final PR head: 443cdab06d2aa39fc7799efb85fa6c85f4b63739.
- Exact-head hosted checks: 47 total; 40 success, 7 conditional skips, 0 failures, 0 pending.
- The hosted Release build/tests job passed and its log confirms the full solution suite 1,065/1,065; the original PR description's 1,062 figure is stale and should not be used.
- Issue #546: Closed. Project #5 Status: Done.
- The change is API inventory/docs/test coverage only and remains unreleased v3 work. No Dev/main/2.x, stable NuGet, stable release or deployment change was made.