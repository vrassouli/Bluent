# Issue #778 — Deferred Popover hide interop

## Scope

Prevent synchronous JS-to-.NET re-entry while Blazor is still dispatching the DOM event that removes a Tooltip trigger. The browser-side Popover now schedules the HideSurface acknowledgement in a microtask after the current event dispatch completes.

The implementation also invalidates pending acknowledgements when the owning Popover is destroyed, the manager is disposed, or the surface is reopened. The pending callback verifies manager disposal, request identity, and current surface state before invoking .NET. No public Popover API or consumer-facing behavior was changed.

## Design record

- Owned Penpot file: **Bluent v3 Design System**, b64f6665-c9ab-80b5-8008-c4ac99d9d000
- Page 76: cbe18687-07f7-8067-8009-0d38c79abe1d
- Issue system-flow board: 6d8041ee-a99d-808b-8009-2cb87bad3fe3
- Board covers event dispatch, hide, deferred acknowledgement, stale-request validation, .NET invocation, and cancellation on reopen/destroy/dispose.
- Design review is AI-performed. This is not an independent human designer signature or pixel-diff certification.

## Verification

### Full solution

| Check | Result |
|---|---:|
| npm ci (src/Bluent.UI.Scripts) | Passed |
| ESM and global JS build | Passed |
| dotnet build Bluent.sln -c Release --no-restore -warnaserror | 0 warnings, 0 errors |
| dotnet test Bluent.sln -c Release --no-build --no-restore | 1,134 / 1,134 |
| Popover JS bundle contract | Passed |
| Popover JS bundle regression suite | 36 / 36 |
| Popover foundation compatibility suite | 8 / 8 |
| v3 docs contract | 0 findings |
| v3 Skills contract | 8 files reviewed, 0 errors |
| Markdown links | 723 files scanned, no broken local links |
| v3 public inventory | 141 candidates, 67 retrieval families; check passed |
| git diff --check | Passed |

### Real browser matrix

The production-published InteractiveServer compatibility fixture and WebAssembly demo were exercised on Dev01 using Chrome and Edge. The test opens the real DockPanel Explorer, hovers the Close Explorer Tooltip trigger, verifies the Tooltip is visible, dispatches a real browser click while the pointer remains over the trigger, verifies that the panel and Tooltip close, reopens Explorer, and checks for WebAssembly heap-lock and JavaScript runtime exceptions.

| Browser / render mode | Assertions | Failures |
|---|---:|---:|
| Chrome / WebAssembly | 135 / 135 | 0 |
| Chrome / InteractiveServer | 104 / 104 | 0 |
| Edge / WebAssembly | 135 / 135 | 0 |
| Edge / InteractiveServer | 104 / 104 | 0 |
| **Total** | **478 / 478** | **0** |

Each report explicitly passed:
- Real DockPanel Explorer fixture loaded.
- Close Explorer button has a visible pointer hit target.
- Close Explorer Tooltip is visibly open before close.
- Click dispatched while pointer is over the Tooltip trigger.
- Explorer surface closes.
- Tooltip dismisses when its trigger is removed.
- Explorer reopens.
- No WebAssembly heap-lock exception.
- No JavaScript runtime exception.

All four JSON reports have zero recorded errors. The browser runner reported no remaining test-owned browser processes.

### Retained artifacts

- chrome-wasm/ — runtime JSON and PNG captures.
- chrome-server/ — runtime JSON and PNG captures.
- edge-wasm/ — runtime JSON and PNG captures.
- edge-server/ — runtime JSON and PNG captures.

The four sessions retain four JSON reports and 22 PNG captures, including the dedicated DockPanel close/reopen screenshot for each browser/render-mode pair.

## Security follow-up

At the time PR #780 merged, npm audit in src/Bluent.UI.Scripts reported 10 build-tool dependency advisories (1 critical, 4 high, 4 moderate, 1 low), tracked separately by [Issue #779](https://github.com/vrassouli/Bluent/issues/779). The #779 task branch now has a zero-advisory local result after a compatible lockfile-only remediation; its own PR and hosted checks remain separate. Issue #778 did not claim to clear the v3 GA security gate.

## Evidence limits

- Browser-emulated forced-colors/contrast is not native Windows Contrast Themes certification.
- No spoken screen-reader session is claimed for this issue.
- No independent human design sign-off or screenshot pixel-diff certification is claimed.
- This task branch and its changes target bluent-v3 only. No stable 2.x branch, package, or deployment was modified.
- Implementation commit: 985643bb8eb8798718b60c69173f51064bd06ada.
- PR #780 final head: be2bae3171c62bb42c281a2cdd131cf48003bb9a; all hosted checks passed.
- PR #780 squash-merged into bluent-v3 on 2026-12-30 as 6d8b8b2653296d25b0441b72013c8edc193ca711. Issue #778 is closed and Project #5 Status is Done.
