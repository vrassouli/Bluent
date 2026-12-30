# Issue #490 — AppBusyIndicator v3 migration acceptance review

## Final integration state

- Issue #490: Closed (2026-12-14 11:43:36 UTC); GitHub Project #5 actual Status: Done.
- PR #652 merged into `bluent-v3` on 2026-12-14 11:43:15 UTC.
- Final PR head: `358e237ab1c3bbcf9932889ca9171e2872a2b1a5`; merge commit: `a6e726513df9f2d9801c3b73aa4b3d4e0d47c32a`.
- Exact-final-head hosted CI: 13/13 workflows successful; Real Compatibility Browsers: 30/30 jobs successful, 0 failed / 0 skipped.
- Four dedicated AppBusyIndicator browser cells: Chrome/InteractiveServer 22/22, Chrome/WASM 22/22, Edge/InteractiveServer 22/22, Edge/WASM 22/22 (88/88 total).
- Hosted Release validation: 726/726 tests, 0 failed / 0 skipped; full Release build: 0 warnings / 0 errors.
- Integrated unreleased v3 work only. No Dev/main/stable/2.x change, NuGet publication, stable release, tag or deployment.

## Public API and migration contract

**Classification: additive accessible-name and snapshot API; existing custom IBusyIndicator implementations remain source-compatible.**

- Preserve AppBusyIndicator.Style, IBusyIndicator.StatusChanged, SetBusy(), legacy SetIdeal() spelling and the event-args contract.
- Add AppBusyIndicator.AriaLabel : string? for the nested indeterminate ProgressBar. Missing/whitespace values use localized ApplicationBusy (English fallback and fa-IR).
- Add IBusyIndicator.IsBusy as a default interface property returning false. Existing custom implementations need not add the member; they should override it if they need a correct initial busy-state snapshot.
- Built-in BusyIndicator remains internal and reference-counted. It ignores unmatched releases at zero and emits only aggregate 0→1 / 1→0 transitions. Concurrent/reentrant events are serialized FIFO and delivered outside the counter lock.
- AppBusyIndicator subscribes before reading the IsBusy snapshot, marshals notifications with InvokeAsync, and unsubscribes/ignores late callbacks after disposal.
- The nested ProgressBar remains indeterminate, named and without aria-valuenow. The host owns aria-busy, live announcements, task identity and result/error semantics.
- This is a non-modal, non-blocking top-edge strip; it does not capture focus or pointer input, create a backdrop, lock content, or add a focus trap.
- The default Style now uses logical inset placement rather than physical left/right/top; consumer-supplied Style remains the explicit override.
- No operation id, cancellation, timeout, delay, percentage, fullscreen overlay or task-ownership API was added. Released 2.x source/docs/packages remain unchanged.

## Service, lifecycle and accessibility review

- Counter transitions are atomic; unmatched SetIdeal() does not underflow. Only aggregate idle/busy edges notify subscribers.
- A pending-notification queue serializes concurrent/reentrant transitions. Subscriber callbacks execute outside the lock; one throwing subscriber does not prevent delivery to the remaining subscribers, and the first exception is rethrown after draining.
- Subscribe-then-snapshot prevents a transition being lost between the initial read and event registration. Background events are dispatched through the renderer; disposal is idempotent and detaches the event handler.
- The component does not own host-level aria-busy or application announcements. English/fa-IR accessible-name resources are aligned.

## Design provenance and review

- Owned Penpot file: Bluent v3 Design System, Page 98; three editable boards for shell anatomy, placement/themes/RTL/local-region composition and accessibility/lifecycle.
- All three boards are marked **AI REVIEWED · ENGINEERING ACCEPTED (DELEGATED)**. The shell board was exported and visually inspected; two others were inspected by shape/text/geometry readback because their export endpoint returned blank canvases.
- All 13 progress track/active/highlight shapes were aligned to the existing Large ProgressBar 4px track height.
- This is delegated AI design/source review, not an independent human designer signature, third-party approval or screenshot pixel-diff certification.

## Verification and retained evidence

- Current #424 worktree focused AppBusyIndicatorTests: **8/8** (Release, no restore), including 2,000 concurrent acquire/release pairs.
- Hosted Release solution tests: **726/726**, no skips/failures. Release build with warnings-as-errors: **0 warnings / 0 errors**. Five public library packages were packed/inspected for validation; none was published.
- Exact-final-head hosted workflows: **13/13 success**; Compatibility Browsers: **30/30 successful jobs**.
- Dedicated browser matrix on the final PR head: **88/88** assertions across Chrome/Edge × production InteractiveServer/WebAssembly. Coverage includes initial state, named progressbar/AX tree, focus/pointer pass-through, explicit host aria-busy, overlapping operations, background-thread operations, local composition/logical placement, Persian accessible name, Light/Dark theme, reduced-motion emulation, forced-colors Highlight emulation, 320px overflow and no browser runtime/console errors.
- Safari production smoke passed in both render modes at its 336px minimum viewport. No Safari 320px claim is made.
- The accepted reusable Component Lab platform prerequisite from #421 is integrated through #551/#557. Its wider 66-family coverage ledger remains a separate In-progress workstream, not a blocker to #490 and not changed by this task.
- Browser forced-colors/reduced-motion are emulation. CDP coordinates are not physical mouse input. Native Windows Contrast Themes and spoken Narrator/NVDA/JAWS/VoiceOver acceptance were not performed; no native OS or spoken-screen-reader certification is claimed.
- Full artifacts and raw JSON/PNG references remain indexed in `docs/v3/quality/evidence/issue-490/README.md` and linked GitHub Actions artifacts.

## Acceptance decision

The delegated source/API/service/lifecycle/accessibility/design review found no remaining source-level high-severity issue in the accepted scope. PR #652 is merged; Issue #490 is Closed and Project #5 is Done. The wider #421 coverage ledger remains separate and In progress. This closes M127's AppBusyIndicator contribution to Issue #424; Issue #424 itself remains In progress and PR #745 remains Draft.