# Basic Shapes #489 — evidence log

## Initial checkpoint — 2026-12-15

- Repository: vrassouli/Bluent; VHD-PC4; D:\projects\Bluent.
- Branch: v3/issue-489-basic-shapes.
- Base: 384a6c9936c4cab7d8a212ad7682d033e054b014 (origin/bluent-v3).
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