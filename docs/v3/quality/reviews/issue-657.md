# Issue #657 — Dialog configurable overlay click dismissal

## Final disposition

- Issue: [#657 — Dialog configurable overlay click dismissal](https://github.com/vrassouli/Bluent/issues/657) — **Closed**.
- PR: [#732 — configurable overlay click dismissal](https://github.com/vrassouli/Bluent/pull/732) — **Merged into bluent-v3**.
- Merge time: 2026-12-20 14:18:49 UTC.
- Final PR head: 84dba327331f31940327de61e4d60bf893b1f8c5.
- Merge commit: 976b2a2b47b838c2f5a729f83d2e818dcc7a5c0f.
- Project #5 Status: **Done**.
- This is unreleased v3 work. No Dev, main, stable/2.x branch, NuGet package, release, tag or deployment was changed.

## Migration and API contract

**Classification: additive per-instance configuration with default-compatible behavior; no breaking change.**

- DialogConfiguration.CloseOnOverlayClick is an init-only bool and defaults to true, preserving the existing modal backdrop-dismiss behavior.
- DialogConfigurator.SetCloseOnOverlayClick(bool enabled = true) exposes the same setting for service-created Dialogs, including the standard title overload.
- No parameter was added to the visual Dialog component. No IDialogService overload/signature, enum member, component callback, CSS token or localization resource was added or changed.
- DialogContainer remains the owner of the modal Overlay sibling. OverlayClickHandler closes only when the captured context is modal, its own configuration enables dismissal, and the context is still present in the active _contexts collection. It then closes that captured context's DialogReference; there is no shared/global dismissal target.
- A custom host that renders its own Overlay sibling must explicitly read and honor CloseOnOverlayClick; the built-in DialogContainer owns the built-in behavior.

## Behavior boundaries

- true preserves the previous default: a pointer click on the uncovered Overlay closes that modal instance.
- false suppresses only that instance's Overlay pointer-dismiss path. It does not disable clicks within the Dialog surface, its explicit close button or Dialog.Close, or the independent experimental #418 Escape path.
- Non-modal Dialogs have no Overlay; the option has no effect for them.
- Nested/stacked contexts remain independent: an Overlay click callback retains its own DialogContext and cannot close a different parent/child instance through a global handler.
- When overlay dismissal is disabled, consumers must keep a reachable explicit dismissal path.

## Verification and evidence

- Current #424 worktree focused DialogContainerTests: **18/18 passed** (Release, --no-restore).
- PR #732's recorded focused DialogContainer suite: 17/17 on its original task head.
- Hosted Release solution validation (run 50633795220, job 156238425786): **1,089/1,089 passed**, 0 failed, 0 skipped. Release builds reported 0 warnings / 0 errors.
- Exact-head hosted PR checks: **69 total; 62 success / 7 conditional skips / 0 failures / 0 pending**.
- Dedicated Dialog real-pointer browser matrix: Chrome × WebAssembly, Chrome × production InteractiveServer, Edge × WebAssembly and Edge × production InteractiveServer. Each job's probe report records **31/31 passed** and runtimeErrors empty; the CI logs retain screenshots and JSON reports. Each cell also records the accompanying seven baseline Dialog visual checkpoints.
- The browser probe dispatches CDP mouse pointer events to a real uncovered Overlay hit target; it confirms default dismissal, disabled dismissal, unaffected surface clicks and continued explicit close. It is browser automation, not physical pointer hardware or spoken assistive-technology certification.
- PR verification also records Node syntax check of probe_v3_dialog_issue657.mjs passing, v3 Docs Contract 0 findings, Skill Contract 8 reviewed / 0 errors, Markdown links 670 files, and git diff --check passing.
- A server-side "Failed to determine the https port for redirect" diagnostic appears in the InteractiveServer job logs. The four feature probes nevertheless completed 31/31 with empty browser runtimeErrors; this record does not claim that the server diagnostic was independently remediated.
- The owned Penpot Bluent v3 Design System file, page 79, issue board 7a328fe9-730b-808a-8009-202bc71c4029, records the enabled/disabled backdrop states and the surface/overlay ownership boundary. The board is AI-created/AI-reviewed, not an independent human designer signature or pixel-diff certification.
- Native OS Contrast Themes, a physical keyboard/pointer session, and spoken Narrator/NVDA/VoiceOver verification were not part of this issue's dedicated acceptance.

## AI review decision

No blocking API-compatibility, context-ownership or tested pointer-dismissal issue remains. The default remains backward-compatible; opting out is scoped to one configured modal instance; explicit close remains available. The only integration caveat is that custom hosts owning their own Overlay must honor the new configuration themselves. Issue #657 and Project #5 are complete after PR #732's merge. This closes only M119's contribution to Issue #424; Issue #424 remains In progress and PR #745 remains Draft.