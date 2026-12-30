# Issue #484 — MediaQuery evidence log

**Branch:** `v3/issue-484-media-query`
**Integration target:** `bluent-v3`
**Issue status:** In progress
**Release:** unreleased v3 task work

## Implementation evidence collected

The Release build/publish pipeline was also corrected: `Bluent.UI.csproj` had copied the current ESM/global Bluent bundles into `wwwroot` only for Debug. The copy target now runs for Release too, so production static web assets include the just-built `MediaQueryObserver` export. Production Chrome verification confirms the published, hashed ESM file contains the observer and that the real InteractiveServer and WebAssembly callbacks run. The JS callback target was kept in a private nested proxy so the public `MediaQuery` CLR component surface remains unchanged.

| Gate | Result | Scope / limit |
|---|---|---|
| Existing API review | Pass | `DomHelper` and `OnChange` retained; enum values unchanged; no new public consumer API intended. |
| Focused HtmlRenderer tests | Pass, 3/3 | Non-visual markup, existing API/enum contract, valid/distinct ordered callback behavior. Not a browser test. |
| JS MatchMediaList probe | Pass | Six queries; 10 boundary checks; duplicate suppression; four rapid transitions; idempotent cleanup; zero listeners after disposal. Uses a deterministic fake browser API. |
| Production Chrome / InteractiveServer | Pass, 32/32 | Real published .NET 10 production host; 17 viewport widths; all six thresholds; callback counts; RTL; dark/forced-colors/reduced-motion emulation; 320px no-overflow; six listener disposals; SignalR WebSocket 101; no console/page errors. JSON and PNG retained under `browser/`. |
| Production Chrome / InteractiveWebAssembly | Pass, 31/31 | Real published .NET 10 production host; same breakpoint, callback, resize, RTL, media preference, mobile overflow, disposal and browser error assertions. JSON and PNG retained under `browser/`. |
| TypeScript ESM/global builds | Pass | Official Bluent script build. |
| Bluent.UI Release build | Pass, 0 warnings / 0 errors | Local task branch. |
| Demo.Pages Release build | Pass, 0 warnings / 0 errors | Local task branch. |
| Existing DataPager renderer baseline | Pass, 20/20 | Unrelated regression baseline, not MediaQuery-specific. |
| Penpot | AI REVIEWED · DESIGN ACCEPTED (DELEGATED) | Editable anatomy/API, breakpoints, lifecycle and applicability board exported, visually inspected and reconciled to source. No human sign-off or pixel-diff certification claimed. |

## Outstanding gates

- Run the production-published Edge × InteractiveServer/WebAssembly matrix through hosted CI; local macOS verification used Chrome. Do not treat local Chrome as Edge evidence.
- Open the `bluent-v3` PR and verify exact-head hosted CI, including the Edge browser compatibility jobs.
- Update this log with the final commit SHA, PR number and hosted check results.
- Browser-emulated forced-colors is not native OS High Contrast. Spoken NVDA/Narrator/VoiceOver has not been tested; no native OS/AT certification is claimed.

## Delegated review

See [AI technical, design and accessibility review](AI-REVIEW.md) for criteria, findings/fixes, evidence and residual limits. The final local review accepted the editable Penpot page/board as a faithful non-visual utility contract.

## Design provenance

Owned Penpot Bluent v3 Design System, file `b64f6665-c9ab-80b5-8008-c4ac99d9d000`, page `1af586cb-2d33-8029-8009-173384a712ae`, board `1af586cb-2d33-8029-8009-173384d852bc`.

## Scope boundaries

No changes to released 2.x docs/packages, stable `Dev`/`main`, NuGet publication or deployments are authorized by this task.

## Merge reconciliation (2026-12-23)

GitHub confirms PR #647 merged into `bluent-v3` on 2026-12-13 as `d0a0d3ff7454f089f4c09c8b98543d81cb03b39f`. Exact final PR head `9267f713b7581222dd6697d4965dedfb4702fe6c` passed the hosted compatibility workflow gates: 67 successful checks, zero failures and one unrelated DataPager skip; the workflow API reports 13/13 successful workflow runs. Chrome/Edge × InteractiveServer/WebAssembly compatibility checks passed, as did the hosted Firefox/WebKit portal checks. Historical local production Chrome evidence remains 32/32 Server and 31/31 WASM. The earlier outstanding-gates list describes the pre-PR checkpoint and is superseded by this reconciliation. Native OS Contrast Themes and spoken Narrator/NVDA/VoiceOver remain unverified; v3 is not a NuGet release.
