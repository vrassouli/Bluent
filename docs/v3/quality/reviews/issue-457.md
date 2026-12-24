# Issue #457 — Popover Fluent-aligned migration acceptance review

## Final integration
- Issue #457: Closed; Project #5 Status: Done.
- PR #599 merged into bluent-v3 on 2026-12-06 at 08:08:20 UTC.
- Final PR head: fe618a0116189b5652363e7822183de8bbb61678.
- Merge commit: 784738166eae915f7dc1a34c0e3f76a914355694.
- Exact-head hosted CI: 56/56 successful, 0 skipped / 0 failed / 0 pending.
- Hosted Release test suite recorded by the task Skill: 467/467.
- Integrated unreleased v3 work only; no Dev/main/stable/2.x, NuGet, release, tag or deployment change.

## M122 — click-trigger disclosure ARIA ownership
Classification: additive, author-preserving disclosure semantics; Tooltip hover/focus excluded.
- AccessibleTriggerState remains an opt-in for non-click disclosure triggers. Ordinary click-trigger disclosure also receives managed state when the respective attributes are absent.
- bindDisclosure owns aria-expanded only if the trigger does not already define it, and owns aria-controls only if absent. Consumer-authored values remain outside the managed registry and are not overwritten or removed on teardown.
- Ordinary click disclosures add the surface ID reference only while open; opted-in persistent KeepSurface and component-owned disclosure cases can retain it while collapsed. Managed state follows the current trigger node so InteractiveServer replacement does not strand aria-expanded=true on a detached node.
- Non-click hover/focus Tooltip triggers do not enter generic disclosure state. Tooltip descriptions use a separate aria-describedby owner; menu and Bluent label-info triggers retain their specific semantics.
- Generic Popover surface role/name remain explicit consumer choices. The generic component does not infer dialog/menu role, accessible name, modal state, focus trap or generic arrow-key navigation.

## M123 — child Popover lifetime and resource isolation
Classification: per-trigger teardown inside a shared Popover manager; sibling instances remain independent.
- Child Popover.Dispose() delegates to PopoverService.Destroy(triggerId). PopoverContainerBase removes only the matching context and queues the matching JS destroy command; it does not dispose the shared container/manager.
- Popover.destroyPopover(triggerId) removes only the target from _openSurfaces, cancels its pending hides/focus-restore intent, removes its tooltip/trigger/outside-click/focus-leave handlers, removes only its owned ARIA, hides its detached surface, and releases its geometry/ResizeObserver/MutationObserver/autoUpdate resources.
- Shared document/menu Escape handlers are removed only when the final open surface is gone. dispose() is separate whole-manager teardown when the shared interop owner is disposed.
- Rebinding/trigger reuse retain per-ID ownership. Destroying one child must not close or erase an unrelated open sibling; the sibling remains available for Escape/focus handling.

## M124 — native accessibility acceptance boundary
Classification: release-evidence qualification, not public API migration. Native Windows contrast and spoken NVDA acceptance were completed for the exercised Popover patterns.
- Real Windows High Contrast Black and White were enabled while the detached Popover remained open in Edge. The surface retained its group role and stable dimensions; native computed colors and four screenshots are recorded. Original OS state was restored/read back exactly (High Contrast disabled, flags 126, High Contrast Black scheme).
- Actual NVDA 2026.3.0.58174 Speech Viewer output was observed on the real Edge-hosted Blazor WebAssembly demo: expanded/collapsed trigger, detached surface grouping name, in-surface Switch name and on/off state. Space toggled the native Switch; Escape dismissed the Popover and returned focus to the trigger. Original nvda.ini restored byte-for-byte and SHA-256 rechecked.
- Chromium AX / browser-emulated forced-colors evidence remains separate from native Windows Contrast Themes.
- Four editable owned Penpot boards on Bluent v3 Design System Page 76 were reviewed against source API, placements, browser behavior, theme, RTL and native contrast. Delegated AI/agent review is recorded as AI REVIEWED · DESIGN ACCEPTED, not independent human designer signature, third-party approval or pixel-diff certification.
- Native acceptance is limited to exercised Popover patterns. No Narrator/VoiceOver session or blanket library-wide WCAG certification is claimed.

## Verification and retained evidence
- Current #424 worktree Popover-filtered tests: 11/11 (Release, no restore).
- Shipped JS bundle check passed; JS bundle tests 34/34; foundation compatibility tests 8/8; fail-closed issue-457 evidence inspector passed.
- Local real-browser matrix: 394/394 assertions across Chrome/Edge × WebAssembly/production InteractiveServer, 18 validated PNG captures, browser cleanup remaining=0. WebAssembly showroom: 114/114 per browser, including 12 placement geometry/Escape checks and live Light/Dark/Light propagation. Production InteractiveServer fixture: 83/83 per browser.
- Evidence inspector verifies four reports, placement/theme assertions, cleanup, screenshot dimensions, PNG integrity, nonblank pixels, distinct SHA-256 digests and totals.
- Native High Contrast Black/White captures and NVDA Speech Viewer/restoration checks are under docs/v3/quality/evidence/issue-457/acceptance-2026-12-06/.
- Hosted PR checks 56/56. Task Skill records full Release tests 467/467. Browser/native/CI counts are separate evidence sets.

## Acceptance decision
No blocking issue remains in trigger ARIA ownership, Tooltip exclusion, child lifetime isolation, detached-surface behavior or native acceptance scope. Consumer-owned role/name and focus boundaries remain explicit. PR #599 is merged; Issue #457 is Closed and Project #5 Done. This closes M122/M123/M124 only; Issue #424 remains In progress and PR #745 remains Draft.