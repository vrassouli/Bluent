# Issue #538 — Rect evidence

> Evidence for unreleased v3/issue-538-rect. Only checks actually run are marked passed.

- Issue #538; parent #488; family #489; branch v3/issue-538-rect; target bluent-v3.
- Owned Penpot: Bluent v3 Design System, Page 134 b771bf23-01dd-805a-8009-1fbbd52eca5f, AI REVIEWED · DESIGN ACCEPTED; boards b771bf23-01dd-805a-8009-1fbbd558f7b2, b771bf23-01dd-805a-8009-1fbc33d79b58, b771bf23-01dd-805a-8009-1fbc3627e86a. All three board names, titles and visible status badges are synchronized after final SVG/PNG inspection. This is delegated AI design review, not human sign-off or pixel-diff certification.

## Source fix
ElementSelection.HandlePointUpdaterSelect captures pointer-down position in diagram coordinates using Canvas.ScreenToDiagram(e.ToClientPoint()). Previously _startPoint was initialized on first move, dropping movement between pointer-down and first move. Shared IHasUpdatablePoints fix, not Rect-only API.

## Focused tests — passed
Command: dotnet test tests/RegexSampleGeneratorTest/RegexSampleGeneratorTest.csproj --configuration Release --no-restore --filter FullyQualifiedName~RectResizeInteractionTests
Result: **7/7 passed**, 0 failed, 0 skipped. Coverage: four corners, opposite-anchor preservation, positive dimensions, independent axis collapse guard, inclusive bounds/outside points, original pointer-down origin over first and subsequent moves. git diff --check passed at this checkpoint.

## Existing baseline
DiagramRenderSemanticsTests covers exact nine Rect parameters, SVG/model geometry, nullable X/Y and same-instance updates. /components/basic-shapes already covers all nine params, live update, selection, Dark and RTL.

## Remaining gates

- Native OS Contrast Themes and spoken screen-reader sessions have not been performed and are not claimed.
- This is AI-performed design/source review, not independent human designer sign-off or pixel-diff certification.
- Native OS Contrast Themes and spoken screen-reader sessions remain unperformed and are not claimed.

The three Penpot boards were visually cleaned and re-exported; the two stale RTL Text nodes were replaced and verified in final SVG/PNG output. The page name, board names, visible board titles and status badges were synchronized to AI REVIEWED · DESIGN ACCEPTED following delegated AI review. All three official GitHub workflows completed successfully on exact head 692e2eb8932a710b1f9626be83a4a2e41640c46b; see the hosted CI section below.
## Live Debug WebAssembly browser evidence — 2026-12-20

Host: Bluent.UI.Demo Debug WebAssembly DevServer at http://127.0.0.1:5081/components/basic-shapes, Edge on Dev01. This is a live Debug WASM browser check, not production deployment or production-published InteractiveServer acceptance.

- The route rendered with actual Bluent styles and CSS assets.
- UI Automation exposed the main rectangle as a named focusable SVG group. Enter selected it and exposed the four shared corner handles.
- A real bottom-right pointer drag moved the pointer by 12×12 desktop logical pixels. The accessible group name changed from Rectangle, x 182, y 38, width 95, height 112, selected to Rectangle, x 182, y 38, width 107, height 124, selected. This verifies that the initial pointer movement is included in the resized geometry; model width and height each increased by 12.
- The Dark theme toggle changed the live page to the dark surface; the Rect remained readable and its caller-supplied light fill / blue stroke remained intact.
- The RTL toggle moved the application chrome to RTL. The main canvas group moved to the opposite side of the shell while the Rect model retained x=182, y=38, width=107, height=124; diagram geometry was not mirrored.
- No runtime error was visible in the checked UIA/render path. This was a targeted manual browser check, not an exhaustive console/network telemetry run.

## Production-published InteractiveServer browser evidence — 2026-12-20

The dedicated run_v3_rect_interactive_server.ps1 runner publishes the SSR host in Production, starts an isolated local host, waits for the real InteractiveServer circuit, runs the CDP probe, then terminates its owned browser processes and deletes its temporary publish/profile directories.

The probe is scoped to this issue and the exact Rect wrapper. It tested host semantics, parameter/SVG output, keyboard focus/Enter selection, all four corner handles, bottom-right drag, first-move delta, opposite-corner anchoring, dynamic parameter update, RTL geometry invariance, desktop viewport, 390px and 320px no-overflow, Dark/RTL companion specimens, forced-colors and reduced-motion browser emulation.

| Browser | Result | Runtime exceptions | Network failures |
| --- | ---: | ---: | ---: |
| Edge — production InteractiveServer | 13/13 passed | 0 | 0 |
| Chrome — production InteractiveServer | 13/13 passed | 0 | 0 |

In both browsers the real bottom-right drag moved the pointer by +12/+8 and changed the Rect model from 95×112 to 107×120. The fixed x/y origin confirmed that the opposite corner stayed anchored. The live width input then updated the same SVG model to 130. Both browser runs confirmed no horizontal overflow at 390px or 320px. Each JSON report includes exact source commit 509fee2a0f37131e91aa0ed069b9d4750af853ed, timestamp, detailed assertions, runtime exceptions, and network failures. Screenshots are retained alongside the reports: [Edge screenshot](runtime/edge-interactive-server.png) · [Chrome screenshot](runtime/chrome-interactive-server.png).

Repeatable commands from repository root:

~~~powershell
powershell -NoProfile -ExecutionPolicy Bypass -File scripts/quality/run_v3_rect_interactive_server.ps1 -Browser Edge
powershell -NoProfile -ExecutionPolicy Bypass -File scripts/quality/run_v3_rect_interactive_server.ps1 -Browser Chrome
~~~

## Remaining design/runtime boundaries

Penpot Page 134 and all three boards received delegated AI design review. Final exports confirm one SVG host caption, readable geometry/resize guidance, clean RTL/Theme/Responsive headings and descriptions, and synchronized AI REVIEWED · DESIGN ACCEPTED page/board titles and badges. The two stale RTL Text nodes were recreated and replaced after SVG export exposed stale serialization. This is AI design acceptance under delegated task review, not human designer sign-off or pixel-diff certification.

Native OS Contrast Themes and spoken NVDA/JAWS/Narrator/VoiceOver sessions have not been run for #538. Forced-colors and reduced-motion results above are browser emulation only. All three official hosted workflows are successful on the exact CI head recorded below. Issue #538 is in Review. Since bluent-v3 advanced after the original acceptance run, merge is held until the post-sync exact-head workflows pass. The successful workflow runs below are bound to commit 692e2eb8932a710b1f9626be83a4a2e41640c46b, not the newly synchronized branch head.

## Exact-head hosted GitHub Actions — 2026-12-20

All official workflow runs below completed successfully on source head 692e2eb8932a710b1f9626be83a4a2e41640c46b:
- Documentation Contract: [run 50589208879](https://github.com/vrassouli/Bluent/actions/runs/50589208879) — success.
- Baseline Quality Gate: [run 50589205856](https://github.com/vrassouli/Bluent/actions/runs/50589205856) — success.
- Real Compatibility Browsers: [run 50589212288](https://github.com/vrassouli/Bluent/actions/runs/50589212288) — 43 jobs completed, 36 success, 7 expected skips, 0 failures.

These hosted runs are distinct from the local build/test results and the Rect-specific Edge/Chrome production InteractiveServer probes above. The compatibility workflow is a repository-wide matrix, not a Rect-only visual acceptance suite.