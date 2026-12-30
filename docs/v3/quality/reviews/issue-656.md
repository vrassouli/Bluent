# Issue #656 — delegated AI review

Issue: [#656](https://github.com/vrassouli/Bluent/issues/656)
Epic: [#416](https://github.com/vrassouli/Bluent/issues/416)
Branch: `v3/issue-656-tooltip-animation` → `bluent-v3`
Review type: delegated AI technical, behavior, accessibility and design-contract review; not a human code-review or designer-signoff claim.
Disposition: no unresolved blocking implementation findings; acceptance evidence is complete and the change is ready for PR review.
Commit: `a25d2ce61378e410d4d5ff131bc5a62115914a0f` (rebased onto `bluent-v3` at `976b2a2b47b838c2f5a729f83d2e818dcc7a5c0f`).`r`nPR: [#733](https://github.com/vrassouli/Bluent/pull/733), `v3/issue-656-tooltip-animation` → `bluent-v3`; branch pushed and PR refreshed.

## Findings and remediation

### High — Tooltip coordinates were animated from the viewport origin — fixed

The Tooltip stylesheet used `transition-property: all`, which allowed Floating UI's asynchronously committed `left/top` values to interpolate from the initial surface origin. The Tooltip was also revealed before the asynchronous positioning promise completed.

**Fix:** Tooltip opening now waits for current Floating UI positioning, commits the winning coordinates, applies the resolved placement class and a placement/alignment-aware `transform-origin`, and only then reveals the surface. The Tooltip stylesheet transitions `opacity, transform` only. Stale positioning results are discarded after a newer request, disconnect, hide or disposal. Non-Tooltip Popover opening keeps its existing lifecycle.

### High — first physical hover could be rejected — fixed

`pointerenter` precedes `pointermove` for the same physical pointer movement. The previous pointer-target guard could reject that first real entry because its target had not yet been recorded by the later `pointermove`.

**Fix:** The shared Popover host records pointer coordinates and handles the preceding `pointerenter` when the coordinates differ from the previous real pointer movement. Stationary layout/scroll-only enters at the same point remain ignored. Listener cleanup occurs on disposal.

## Criteria reviewed

- No public Tooltip API, enum or appearance expansion; the public API inventory remains unchanged.
- All existing 12 requested placements are preserved; resolved physical placement drives the motion direction.
- Start/end alignment maps to the correct transform origin using the trigger's computed direction (LTR/RTL).
- Existing anchor offsets (6/5), appearances and responsive maximum width remain intact.
- Stale `computePosition` promises cannot overwrite a newer placement or a detached/closed surface.
- Ordinary Popover keeps its non-awaited position call path.
- Transition is restricted to opacity/transform; reduced-motion and forced-colors CSS remain present.
- Existing `role=tooltip`, `aria-describedby`, description-token preservation and decorative-arrow semantics are preserved.
- Pointer-enter and focus entry, Escape dismissal, parameter refresh, narrow viewport and RTL are exercised in real browser tests.
- Implementation and contracts are recorded in the owned Penpot design proposal, component reference, design/API contract and task Skill.

## Verification

The four browser runs all passed **31/31 assertions**:

| Browser | Render mode | Result |
| --- | --- | --- |
| Chrome | WebAssembly | 31/31 |
| Chrome | Production Interactive Server | 31/31 |
| Edge | WebAssembly | 31/31 |
| Edge | Production Interactive Server | 31/31 |

Total: **124 passed, 0 failed, 0 runtime errors, 0 failed network requests**. Exact JSON reports and screenshots are retained in [Issue #656 evidence](../evidence/issue-656/README.md).

- Focused Tooltip contract tests: 9/9 passed.
- Full Release solution build with warnings as errors: passed, zero warnings/errors.
- Full solution test run: 1094 passed, zero failed.
- JS and SCSS builds: passed (only existing Sass deprecation notices).
- Docs contract, Skill contract, public API inventory and Markdown link validation: all passed; 673 Markdown files scanned.
- Node syntax validation and `git diff --check`: passed.

## Design provenance

Owned Penpot file: Bluent v3 Design System (`b64f6665-c9ab-80b5-8008-c4ac99d9d000`). Page: `138 · Tooltip placement-aware motion · #656 · DRAFT`. Board: `#656 · Tooltip placement origin & entrance motion · ENGINEERING DRAFT` (node `7a328fe9-730b-808a-8009-2021bbcbc6f7`). The editable board is AI-authored and explicitly remains a draft; no independent human design approval is asserted.

## Residual evidence limits

No claim is made for native Windows Contrast Themes, physical-device behavior, spoken NVDA/Narrator/VoiceOver acceptance or pixel-diff sign-off. Chromium `forced-colors` is an emulation. These are accurately described as residual native/manual validation limits, not blockers to the automated acceptance recorded above.

This task does not authorize release, deployment or merge to stable `Dev`/`main`/v2.x. The only integration target is `bluent-v3`.
