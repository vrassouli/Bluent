# Bluent v3 Tooltip — AI-performed review (#655)

**Review date:** 2026-12-21
**Reviewed runtime baseline:** `e04ca7a5e37ad38a34ec5cb21d51e1a8428446e5`
**Reviewed PR head:** `040a4a97a3e6e6073f0886a5f378d00df143c435`
**Branch:** `v3/issue-655-tooltip-hover`
**PR target:** `bluent-v3`
**Reviewer:** AI-performed technical, design-contract and browser-accessibility review. No human review or designer sign-off is represented.

## Scope and source of truth

Issue [#655](https://github.com/vrassouli/Bluent/issues/655), parent Epic #416, shared Tooltip contract from [design/API contract #456](../../design/TOOLTIP-DESIGN-AND-API-CONTRACT.md), `BluentUiComponentBase`, shared Popover pointer lifecycle, and the RTL Undo/Redo consumer on `/components/toolbars`.

The existing owned Bluent v3 Figma reference is [Tooltip anatomy, states and interaction — node 184:27](https://www.figma.com/design/JfxkDgSbNr8W0ppUZPQPHc?node-id=184-27). The repository design/API contract is the authoritative behavior specification for this focused regression. The design artifact was not modified for #655: its hover/focus contract already matched the required behavior. No design approval by a human is claimed.

## Review criteria and decisions

| Area | Review | Result |
|---|---|---|
| Root-cause lineage | PR #733 (#656) already corrected placement-aware pointer-entry handling and is merged into `bluent-v3`; the correction is in the reviewed baseline. | Pass |
| Trigger semantics | `BluentUiComponentBase` configures `mouseenter` and `focus` to show, and `mouseleave` and `blur` to hide. Click is not configured as a Tooltip trigger. | Pass |
| Public API and compatibility | #655 requires no parameter, enum, event, service, package or public API change. Existing five inherited Tooltip parameters remain unchanged. | Pass |
| Tooltip semantics | Visible surface uses `role="tooltip"`; trigger receives the surface ID in `aria-describedby`; the Tooltip-owned ID is removed when hidden. | Pass |
| Keyboard | Focus shows; blur hides; Escape dismisses without moving focus away from the active trigger. | Pass |
| RTL consumer | The real Persian Undo/Redo Toolbar section computes to RTL; both icon-only Tooltip triggers display their expected Persian text. | Pass |
| Click isolation | The visible Tooltip-enabled Cut command is hit-tested inside the viewport; hover opens the Tooltip before click; real CDP mouse press/release invokes its host callback; focus/blur lifecycle remains correct. | Pass |
| Browser runtime | Dedicated PR #735 hosted Tooltip matrix [run #5](https://github.com/vrassouli/Bluent/actions/runs/50727314678): Chrome/Edge × WebAssembly/production InteractiveServer, 20/20 per cell (**80/80 total**); all four JSON reports show zero runtime exceptions and zero unexpected network failures. Earlier generic 64/64 and supplemental macOS 20/20 runs remain historical/supporting evidence. | Pass |
| Retained evidence | The four hosted exact-head JSON reports and per-cell screenshots are retained as separate artifacts on [Actions run #5](https://github.com/vrassouli/Bluent/actions/runs/50727314678); earlier committed/local JSON and screenshots remain under `docs/v3/quality/evidence/issue-655/`. | Pass |

## Findings and remediation

1. **Root issue already fixed upstream.** The problem was in shared pointer-entry handling rather than the Toolbar button's API or its intended trigger configuration. PR #733 delivered the shared correction. Repeating that runtime change in #655 would duplicate behavior and increase regression risk.
2. **Regression coverage was missing.** Added `TooltipUsesPointerAndFocusTriggersWithoutClickActivation` to `TooltipSurfaceContractTests`, protecting the source-level trigger contract. Added a reusable CDP probe for the actual RTL Toolbar consumer in both supported render modes and both Chromium browsers.
3. **InteractiveServer readiness.** The production probe waits for the existing `toolbar-server-ready` marker before testing the interactive circuit. This avoids treating static SSR markup as proof of interactive behavior.
4. **Probe fidelity correction.** Independent review found that the earlier click assertion used `HTMLElement.click()` and selected a hidden duplicate of the Cut command (reported at `(0,0)`). The probe now rejects non-rendered/off-viewport/obscured matches, records candidate and bounding-box details, validates `document.elementFromPoint`, and dispatches actual CDP `mousePressed`/`mouseReleased` events against the visible Tooltip-enabled Cut command. It first proves the Tooltip is open from hover before the click callback, then verifies focus persistence after pointer leave and dismissal on blur. The source-contract test guarantees that click is not a Tooltip show trigger.

No blocking Tooltip implementation finding remains in the reviewed scope.

## Verification evidence

- `TooltipSurfaceContractTests`: 10/10 passed locally.
- Dedicated issue-specific hosted matrix [run #5](https://github.com/vrassouli/Bluent/actions/runs/50727314678): Chrome/Edge × WebAssembly/production InteractiveServer, **20/20 per cell (80/80 total)**; all four retained JSON reports show zero runtime exceptions and zero unexpected network failures.
- Exact-head Baseline Quality Gate [run #788](https://github.com/vrassouli/Bluent/actions/runs/50727314815): Release solution build 0 warnings / 0 errors; full solution tests **1,096/1,096 passed**; SSR accessibility smoke and five-package validation passed.
- Docs Contract, Local Package Boundary and issue-specific source-contract jobs passed on the tested PR revision.
- Original pre-hardening hosted matrix: Chrome/Edge × WebAssembly/production InteractiveServer, 16/16 per run (64 total); all four runs reported zero runtime errors and zero unexpected HTTP/network failures.
- Corrected supplemental probe on macOS Chrome/WebAssembly: 20/20 passed, zero runtime errors and zero unexpected HTTP/network failures.
- Demo WebAssembly Debug build with warnings as errors: passed.
- Demo SSR Release build/publish with warnings as errors: passed.
- Full Release solution build: 0 warnings, 0 errors; full Release solution tests: 1,095/1,095 passed.
- JavaScript and Sass builds, docs/Skill contracts, 675-file Markdown-link scan and public API inventory audit: passed.
- See [browser evidence and reproducible commands](../evidence/issue-655/README.md).

The runtime code tested is the exact `bluent-v3` baseline commit `e04ca7a5e37ad38a34ec5cb21d51e1a8428446e5`; the task changes add regression tests, probes and evidence only. Final source/build/solution quality gates and hosted PR checks are recorded separately on the task PR head.

## Residual limitations

- Native Windows Contrast Themes were not tested; no claim is inferred from ordinary browser execution.
- Spoken Narrator, NVDA and VoiceOver output was not captured. DOM/ARIA behavior is tested, not native assistive-technology certification.
- Browser runs are Chromium-based Chrome and Edge; no Firefox or WebKit run is represented.
- The Figma/design comparison is based on the existing design/API contract and referenced board; no new board or human design signature was produced.
- The issue is not marked Done until its PR is accepted and merged into `bluent-v3`. No `Dev`, `main`, stable/v2.x branch, package or deployment is changed.
