# Issue #457 — design and native accessibility acceptance (2026-12-06)

This record supplements the browser matrix in the parent evidence README. It captures the actual Penpot review, native Windows contrast run and spoken NVDA session on the Dev01 desktop.

## Design review — completed as delegated AI/agent self-review

Owned Penpot file: **Bluent v3 Design System** (b64f6665-c9ab-80b5-8008-c4ac99d9d000), Page 76 (cbe18687-07f7-8067-8009-0d38c79abe1d).

All four editable boards were reviewed against the source-backed Popover public API, 12 existing placement values, interaction/focus contract, compiled browser behavior, live Light/Dark/Light theme inheritance, responsive content ownership and RTL semantics. The review found no material API/behavior contradiction. It preserves the documented exclusions: no invented public Size/MaxWidth/Delay API, no modal/focus-trap semantics, and consumer-owned content sizing/overflow.

The four board names and visible status labels now read **AI REVIEWED · DESIGN ACCEPTED**. Page 76 plugin metadata records scope, date, board IDs and evidence reviewed. This is the maintainer-delegated AI/agent self-review requested in this task; it is **not** an independent human designer signature, pixel-diff baseline or third-party visual approval.

Boards:
- Anatomy/API: cbe18687-07f7-8067-8009-0d390c808685
- Placements/appearance: cbe18687-07f7-8067-8009-0d390fc42d59
- Interaction/accessibility: cbe18687-07f7-8067-8009-0d39180c4653
- Theme/responsive/RTL: cbe18687-07f7-8067-8009-0d3fd010649f

## Native Windows Contrast Themes — completed

The real Windows High Contrast setting was enabled through the repository's native helper, not browser emulation. The actual Edge-hosted Bluent Popover was open during both captures.

| Native scheme | Popover state | Role | Surface size | Computed surface colors | Capture |
|---|---|---|---:|---|---|
| High Contrast Black | Open | group | 479.7 × 90.6 px | background rgb(32,32,32); foreground rgb(255,255,255) | native-high-contrast-black-popover-open-edge.png |
| High Contrast White | Open | group | 479.7 × 90.6 px | background rgb(255,250,239); foreground rgb(61,61,61) | native-high-contrast-white-popover-open-edge.png |

The same detached surface remained visible with a stable size and semantic role in both schemes. Two additional page-level baseline captures are retained as native-high-contrast-black-edge.png and native-high-contrast-white-edge.png.

System settings were restored after the run. The initial and final native state matched exactly: High Contrast disabled, flags 126, scheme High Contrast Black. A post-test readback confirmed restoration.

## Spoken screen-reader check — completed with NVDA

- Actual NVDA 2026.3.0.58174 was run against the real Edge-hosted Bluent WebAssembly demo.
- The live Speech Viewer announced the expanded Popover trigger, the detached surface grouping name, the in-surface Switch accessible name and on state.
- Space toggled the focused native Switch; UI Automation read the checked state transition true to false, while Speech Viewer announced off.
- Escape dismissed the Popover; the surface was removed from the accessibility tree, focus returned to the trigger, and Speech Viewer announced the trigger as collapsed.
- A selected, ordered excerpt is retained in nvda-speech-viewer-excerpt.txt. This is observed spoken-output text from the live Speech Viewer document, not a synthetic AX-tree transcript.

Speech Viewer on startup was enabled only for the test. The original user nvda.ini was backed up, then restored byte-for-byte after NVDA was stopped. NVDA was restarted in its original configuration; the restored file hash is C189685BB3977482DC0A89905777DF160371EE2D392DA10DF493B326F081CD88.

## Scope and limits

- This completes the task-scoped native High Contrast Black/White and NVDA spoken-output checks for the Popover patterns exercised above. It is not a blanket WCAG certification of the entire Bluent library or a substitute for testing other assistive technologies.
- Chromium/Windows UI Automation snapshots and the live NVDA transcript both verified names/roles and focus behavior; browser-only forced-colors evidence remains separate from the native OS run.
- The Debug-only Blazor Hot Reload settings request returned 404 during the local debug session; the actual demo route responded HTTP 200 and the shipped Fluent icon font loaded HTTP 200. This is development tooling noise, not a Popover asset failure.
- At the tested 1026px viewport, the detached Popover surface itself had no horizontal overflow; page-content is an internally scrollable shell and the document viewport did not gain a horizontal overflow. No general app-shell CSS change was made as part of this component issue.