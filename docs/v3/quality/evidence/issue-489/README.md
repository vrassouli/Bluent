# Basic Shapes #489 — evidence log

> **Completed and merged:** PR #671 merged into `bluent-v3` on 2026-12-15 (final head `d2804b2b84b10106819b3c6bb42f7126ac72a3bd`, merge `ef2d92ea31eec46173d81ed0449a2bc65a46b12b`). Issue #489 is closed and Project #5 Status is `Done`. The dated checkpoints below are historical pre/post-merge evidence, not a current in-progress status. This is unreleased v3 integration only.
## Initial pre-merge checkpoint — 2026-12-15

- Repository: vrassouli/Bluent; VHD-PC4; D:\projects\Bluent.
- Branch: v3/issue-489-basic-shapes.
- Initial base: 384a6c9936c4cab7d8a212ad7682d033e054b014; rebased onto bluent-v3 4fc30dee68be412a0d79e9fa99f9554c497ba079 on 2026-12-15.
- Project #5 actual Status: In progress.
- One-issue exception for #489 recorded in #552; wider queue remains paused.
- Foundation dependencies #417/#418/#419/#420/#425 are closed. #421 Component Lab platform prerequisite was accepted/integrated; its wider coverage ledger is not a blocker. #488 merged by PR #650.
- Circle, Line and Rect are declarative SVG primitive wrappers nested in DrawingCanvas. Source-backed direct parameters are recorded in canonical reference/API inventory. No new public API is planned.
- Dynamic parameter synchronization and shared accessibility/focus/keyboard behavior belong to #488 and are not duplicated here.
- Penpot page 102 has three editable boards, all labelled ENGINEERING DESIGN DRAFT pending implementation parity review.

## Verification
Append exact reviewed SHAs and measured focused/solution test, build, browser and visual results here. This initial checkpoint is not acceptance or completion evidence.
## First implementation checkpoint — local validation

- Added the live `/components/basic-shapes` demo with native numeric/color controls for all direct parameters on Circle, Line and Rect, including Line.Fill. The preview uses one persistent DrawingCanvas and parameter updates flow through Blazor to the existing models.
- Focused `DiagramRenderSemanticsTests`: 16/16 passed, including Line/Rect post-initialization geometry/style updates and null Rect origin bounds.
- `Bluent.UI.Demo.Pages` Release build: 0 warnings / 0 errors.
- Full `Bluent.sln` Release build: 0 warnings / 0 errors; full Release suite: 780/780 passed, 0 skipped.
- v3 docs contract: 0 findings; Skill contract: 7 files / 0 errors; Markdown links checked: 475 files; `git diff --check`: pass.
- The local demo host returned HTTP 200 for `/components/basic-shapes`. The VHD-PC4 browser automation endpoint failed to open the page, and the alternate headless-browser attempt did not yield a usable DOM result. Therefore no real-browser interaction, responsive, console/network or screenshot assertion is claimed at this checkpoint. Browser acceptance remains open.
- The Penpot page/boards remain ENGINEERING DESIGN DRAFT; visual parity acceptance remains open.
## Browser and responsive review — 2026-12-15

- Refreshed WebAssembly Debug host on VHD-PC4 and exercised /components/basic-shapes in the dedicated Edge browser (the SSR host is static and is not suitable for verifying Blazor event bindings).
- Confirmed live updates against the actual SVG groups: Circle Cx 70→82 moved its bounding box; Line X2 173→208 changed its width; Rect Width 95→110 changed its width.
- Confirmed desktop 921×920 and mobile 390×844. On mobile, the property editor becomes one column, labels remain paired with their controls, controls are 36px high and the sample shapes stay within the SVG viewport after reducing only the demo's initial geometry.
- Confirmed the app-level Dark theme and RTL switches render correctly together. Shape coordinate order and geometry are unchanged by RTL; the RTL sample remains explicitly hosted in dir="rtl".
- Confirmed keyboard Tab reaches the next native number control and its focus indicator remains visible.
- After a fresh hard reload, Edge browser diagnostics returned zero entries. A single generic 404 was present before the hard reload and did not recur. Common app styles, icons, manifest and Blazor assets returned HTTP 200.
- Added page-scoped styles in BasicShapes.razor.css; this is demo presentation only and adds no package tokens, public API or JavaScript.
- Remaining evidence limits: native Windows Contrast Themes and spoken NVDA/Narrator/VoiceOver testing were not performed. Penpot Page 102 remains an editable engineering draft; no independent designer sign-off or pixel-diff certification is claimed.

## Refreshed local validation — 2026-12-15

- WebAssembly Demo Debug build: 0 warnings / 0 errors.
- WebAssembly Demo Release build: 0 warnings / 0 errors.
- Focused DiagramRenderSemanticsTests: 16/16 passed.
- Full Bluent.sln Release build: 0 warnings / 0 errors.
- Full Bluent.sln Release tests: 780/780 passed, 0 skipped.
- v3 docs contract: 0 findings; v3 Skill contract: 7 files / 0 errors; Markdown links: 475 files checked; git diff --check: pass.
- Rebased task implementation commit: 69beda02; it includes the responsive demo/forced-colors fixes and is based on bluent-v3 4fc30dee68be412a0d79e9fa99f9554c497ba079.

## Post-rebase verification — 2026-12-15

- Rebasing onto the latest bluent-v3 retained the newly merged AccordionPanel migration entry as M80 and moved the Basic Shapes entry to M82; no ledger entry was dropped. No other merge conflicts occurred.
- Focused DiagramRenderSemanticsTests: 16/16 passed.
- Full Bluent.sln Release build: 0 warnings / 0 errors.
- Full Bluent.sln Release tests: 784/784 passed, 0 failed, 0 skipped. The increase from 780 reflects four tests added by the newer bluent-v3 base.
- v3 documentation contract: 0 findings; Skill contract: 7 files / 0 errors; Markdown links: 480 files checked; git diff --check: pass.
- WebAssembly Demo Debug and Release builds were both re-run after the responsive CSS change and passed with 0 warnings / 0 errors.
- Reviewed implementation commit: 69beda02b7bf30b357099b478a045ae79dac7771; base: 4fc30dee68be412a0d79e9fa99f9554c497ba079. The evidence-only update is committed separately after this implementation commit.
- Residual limits remain explicit: no native Windows Contrast Themes or spoken AT execution; Penpot Page 102 is an engineering draft, with no independent designer sign-off or pixel-diff certification. At this historical pre-merge checkpoint PR #671 was Draft; it was subsequently merged on 2026-12-15 as recorded below.
## Post-sync validation after Chart Dataset #509 integration — 2026-12-15

- Rebased the task branch onto current `bluent-v3` at `2d301902ce10d0020589700a09dfc692c8f0c009` after PR #509 advanced the integration branch. The only content conflict was the migration ledger.
- Preserved AccordionPanel #507 as **M80** and Chart Dataset #509 as **M81**; Basic Shapes #489 is now **M82**. No entry or implementation from #509 was removed or rewritten.
- Local source-validation commit `30466bad697a1ce0c2a9ad1bbe2959d377a35b7c`: focused DiagramRenderSemanticsTests **16/16**; full Release solution build **0 warnings / 0 errors**; full Release solution tests **792/792**, 0 skipped; v3 docs contract **0 findings**; Skills contract **7 reviewed files / 0 errors**; Markdown links checked in **485 files**; `git diff --check` clean.
- The conflict repair changed only migration/evidence documentation; Basic Shapes component/demo/test source remained unchanged. Exact-head hosted CI must run again after the rebased branch is pushed.
## Post-merge status and current #424 revalidation (2026-12-23)

### Accepted integration

- PR [#671](https://github.com/vrassouli/Bluent/pull/671), final head `d2804b2b84b10106819b3c6bb42f7126ac72a3bd`, merged into `bluent-v3` as `ef2d92ea31eec46173d81ed0449a2bc65a46b12b` on 2026-12-15.
- Exact-head GitHub checks: **47 SUCCESS, 3 SKIPPED, 0 failed**. The skipped jobs were unrelated conditional AppBusyIndicator, DataPager and HierarchyTreeBrowser checks.
- Issue #489 closed on 2026-12-15; actual Project #5 Status is `Done`. No stable 2.x branch, stable NuGet package, tag or production deployment was changed by this task.

### Current Issue #424 source revalidation

- Current task head: `65d95fcc2ccc6d18df17d8f18c2668286f6e3a85`.
- Focused `DiagramRenderSemanticsTests`: **16/16**.
- `Bluent.UI.Diagrams` and `Bluent.UI.Demo.Pages` Release builds each passed with warnings as errors (0 warnings / 0 errors).
- Full Release solution build: **0 warnings / 0 errors**. Full Release suite: **1108/1108**, 0 failed / 0 skipped.
- `Circle.cs`, `Line.cs` and `Rect.cs` have no code diff since merge `ef2d92ea...`. The later three-line change to `BasicShapes.razor` was introduced under #537 (Line segment hit-testing) and #538 (Rect initial resize delta), not M82.
- The latest real-browser record for this issue remains the VHD-PC4 Microsoft Edge Debug WebAssembly run on 2026-12-15, documented above: live Circle/Line/Rect parameter updates; desktop 921×920 and mobile 390×844; mobile one-column property editor and 36px controls; Dark and RTL specimens; shape geometry not mirrored by RTL; keyboard Tab focus visible; zero diagnostics after fresh hard reload. One transient generic 404 before hard reload did not recur; it is not silently reclassified as a pass.
- This session revalidated the current Release builds and tests, but did **not** obtain a second current-head Edge run because the temporary local demo ports were occupied by pre-existing local listeners. Native Windows Contrast Themes and spoken Narrator/NVDA/VoiceOver were not performed. Penpot Page 102 remains an editable engineering draft: no independent human designer sign-off or pixel-diff certification is claimed.

### Ownership boundary

The primitive wrappers remain owned by #489. Shared Canvas/Diagram/ElementHost focus, selection and keyboard behavior is owned by #488. Later `BasicShapes.razor` refinements under #537/#538 are not attributed to #489. Keep future work on these distinct issue contracts.

Delegated AI post-merge source/API and ownership review: [AI-REVIEW-2026-12-23.md](AI-REVIEW-2026-12-23.md).
