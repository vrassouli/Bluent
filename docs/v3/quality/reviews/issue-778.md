# Issue #778 — AI technical review

- Review type: delegated AI technical/design/quality review; no independent human review is represented.
- Reviewed implementation commit: `985643bb8eb8798718b60c69173f51064bd06ada`.
- Pull request: [#780](https://github.com/vrassouli/Bluent/pull/780), target `bluent-v3`.
- Design source: Bluent v3 Design System, Page 76, system-flow board `6d8041ee-a99d-808b-8009-2cb87bad3fe3`.
- Evidence index: [Issue #778 runtime evidence](../evidence/issue-778/README.md).

## Review criteria and findings

| Area | Finding | Severity | Decision |
|---|---|---:|---|
| Event dispatch / WASM interop | Synchronous `HideSurface` acknowledgement could re-enter .NET while Blazor was still dispatching the click that removed the Tooltip trigger. | P1 | Fixed by deferring the acknowledgement to a microtask. |
| Stale close / reopen race | A queued hide acknowledgement must not hide or acknowledge a surface that was reopened in the same turn. | P1 | Guarded by per-trigger request identity and current `show` state; reopen cancels the queued request. |
| Registration lifecycle | Destroy/dispose must invalidate pending acknowledgements and prevent late .NET calls. | P1 | Destroy cancels the trigger request; dispose clears requests and `_disposed` blocks late callbacks. |
| Public API compatibility | The fix must not add consumer parameters, events, types, or package dependencies. | None | No public API or package dependency changes. |
| Bundle parity | ESM/global source bundles and Bluent.UI published assets must match the TypeScript source. | None | Generated assets rebuilt and parity checks pass. |
| Runtime acceptance | The real DockPanel close-button Tooltip must be open during the actual close click in all supported browser/render-mode cells. | None | Chrome/Edge × WebAssembly/InteractiveServer: 478/478 local assertions, zero failures. |
| Accessibility / design | Preserve existing Tooltip and Popover trigger semantics, focus behavior, theme tokens, and RTL behavior. | None | No visual/API changes; source/design flow reviewed in owned Penpot. |

## Verification

- Release solution build: 0 warnings, 0 errors.
- Full solution tests: 1,134/1,134.
- Popover JS regression suite: 36/36.
- Popover foundation compatibility suite: 8/8.
- v3 docs contract: 0 findings.
- v3 Skills contract: 8 reviewed files, 0 errors.
- Markdown links: 725 files checked.
- Public inventory check: passed (141 candidates, 67 retrieval families).
- Real browser matrix: Chrome WASM 135/135; Chrome InteractiveServer 104/104; Edge WASM 135/135; Edge InteractiveServer 104/104.
- All four runtime reports explicitly pass Tooltip-open-before-click, close, Tooltip dismissal, Explorer reopen, no heap-lock exception, and no JS runtime exception.
- Test-owned browser process cleanup: zero remaining.

## Residual limitations

- npm build-tool dependency advisories remain tracked separately in Issue #779; this PR does not clear GA security readiness.
- Browser-emulated contrast is not native Windows Contrast Themes certification.
- No spoken screen-reader session or independent human designer sign-off is claimed.
- Hosted PR checks are tracked on PR #780; this review record must not be interpreted as a claim that pending hosted checks have passed.

## Final assessment

No blocking technical finding remains in the locally executable scope. The runtime regression is reproduced and the fix passes the four-cell real-browser matrix. Keep Issue #778 in Project #5 Review until the exact PR head has all required hosted checks green and is merged into `bluent-v3`.
