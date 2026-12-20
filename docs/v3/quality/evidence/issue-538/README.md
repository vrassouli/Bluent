# Issue #538 — Rect evidence

> Evidence for unreleased v3/issue-538-rect. Only checks actually run are marked passed.

- Issue #538; parent #488; family #489; branch v3/issue-538-rect; target bluent-v3.
- Owned Penpot: Bluent v3 Design System, Page 134 b771bf23-01dd-805a-8009-1fbbd52eca5f; boards b771bf23-01dd-805a-8009-1fbbd558f7b2, b771bf23-01dd-805a-8009-1fbc33d79b58, b771bf23-01dd-805a-8009-1fbc3627e86a. Still DRAFT. Geometry board inspected readable; anatomy board duplicate caption; accessibility board lower cards need spacing. No human sign-off or pixel-diff certification.

## Source fix
ElementSelection.HandlePointUpdaterSelect captures pointer-down position in diagram coordinates using Canvas.ScreenToDiagram(e.ToClientPoint()). Previously _startPoint was initialized on first move, dropping movement between pointer-down and first move. Shared IHasUpdatablePoints fix, not Rect-only API.

## Focused tests — passed
Command: dotnet test tests/RegexSampleGeneratorTest/RegexSampleGeneratorTest.csproj --configuration Release --no-restore --filter FullyQualifiedName~RectResizeInteractionTests
Result: **7/7 passed**, 0 failed, 0 skipped. Coverage: four corners, opposite-anchor preservation, positive dimensions, independent axis collapse guard, inclusive bounds/outside points, original pointer-down origin over first and subsequent moves. git diff --check passed at this checkpoint.

## Existing baseline
DiagramRenderSemanticsTests covers exact nine Rect parameters, SVG/model geometry, nullable X/Y and same-instance updates. /components/basic-shapes already covers all nine params, live update, selection, Dark and RTL.

## Remaining gates

- Penpot Page 134 visual cleanup and design-to-source parity review.
- Exact-head hosted CI for PR #719; GitHub currently reports no checks for the draft branch.
- Native OS Contrast Themes and spoken screen-reader sessions; these have not been performed and are not claimed.

The production-published InteractiveServer and 320/390px browser checks are complete for both Edge and Chrome; see the retained reports below. Keep Issue #538 In progress until the remaining design and hosted-CI gates are satisfied.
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

Penpot Page 134 remains an editable engineering draft. Its anatomy board has a duplicate caption and the accessibility/RTL board needs spacing cleanup. During this continuation Penpot stopped accepting the connected session. The authorized Figma fallback was attempted against the existing Bluent v3 Design System file, but the account reached its Figma MCP tool-call limit before metadata/libraries could be loaded; no Figma edit was made. Neither draft boards nor implementation screenshots are treated as designer approval or pixel-diff evidence.

Native OS Contrast Themes and spoken NVDA/JAWS/Narrator/VoiceOver sessions have not been run for #538. Forced-colors and reduced-motion results above are browser emulation only. Keep Issue #538 In progress until design cleanup, final review and exact-head hosted CI complete.
