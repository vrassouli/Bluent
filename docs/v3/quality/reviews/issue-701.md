# Issue #701 — delegated AI technical and accessibility review

Review type: AI-performed source/API/accessibility/runtime review
Issue: #701 — Label Info trigger omits collapsed Popover ARIA state
Parent implementation: #430 — Label
Task branch: `v3/issue-701-label-info-aria`
Target: `bluent-v3`
Review status: local implementation and acceptance checks complete; exact-head hosted PR CI pending.

## Findings and correction

- [x] Reproduced the exact defect from the hosted browser check: the Info trigger had no initial `aria-expanded` or `aria-controls` relationship.
- [x] Traced the cause to the Label-owned Popover missing the existing opt-in `AccessibleTriggerState` parameter.
- [x] Enabled `AccessibleTriggerState="true"` on that Popover. No public parameter, callback, enum, CSS, JS, localization resource or package dependency was added.
- [x] Preserved the native `<label>` association and kept the Info action as a sibling outside the label.
- [x] Preserved the localized accessible name, required marker semantics, Info content, and RTL logical layout.
- [x] Added a source-contract rule and a mutation test that rejects removing the Popover opt-in.
- [x] Stabilized the existing mobile probe by waiting for responsive reflow before measuring document width.

## Design and Fluent review

- [x] Reused the existing owned Label design references: Bluent v3 Design System Page 48 (anatomy/Info interaction) and Page 49 (theme/responsive/accessibility); exact IDs are recorded in the canonical Label reference.
- [x] Confirmed this is a semantic/lifecycle wiring correction with no intended visible-state or layout change.
- [x] Kept the shared Popover as the sole owner of disclosure ARIA state, Escape, focus restoration, outside dismissal and focus-leave cleanup.
- [x] Did not add a focus trap or duplicate document-level keyboard listener.
- [x] Recorded honestly that the existing boards were not re-exported, and independent human designer approval or pixel-diff parity is not claimed.

## Automated verification

- [x] Label contract source checker passes.
- [x] Label mutation tests: 12/12.
- [x] Popover JS source/shipped-bundle consistency passes.
- [x] Popover JS regression suite: 34/34.
- [x] Focused `PopoverDialogTriggerContractTests`: 1/1.
- [x] Full Release `Bluent.sln` build: 0 warnings / 0 errors.
- [x] Full Release solution tests: 935/935.
- [x] v3 docs contract: 0 findings.
- [x] v3 Skill contract: 7 reviewed files, 0 errors.
- [x] Markdown link checker: 578 files.
- [x] `git diff --check`: clean before commit.

## Runtime/browser verification

Local Edge and Chrome headless browser probes against `/components/labels`:

| Browser / culture | Assertions | Result |
| --- | ---: | --- |
| Chrome / en-US | 18/18 | PASS |
| Chrome / fa-IR | 18/18 | PASS |
| Edge / en-US | 18/18 | PASS |
| Edge / fa-IR | 18/18 | PASS |

The complete per-run reports are retained in [`issue-701 evidence`](../evidence/issue-701/README.md). Verified actual Chromium AX-tree expanded/collapsed state and controls relationship, pointer/keyboard activation, focus movement/restoration, normal Tab sequence, dismissal, RTL and 390px reflow.

## Residual limitations and merge gate

- [ ] Native Windows Contrast Themes were not exercised in this follow-up.
- [ ] Spoken Narrator/NVDA/VoiceOver acceptance was not performed.
- [ ] Human designer sign-off and pixel-diff certification are not claimed.
- [ ] Exact-head hosted GitHub CI must pass before merge.

All locally executable blocking findings within this issue's scope have been addressed. Keep the merge target restricted to `bluent-v3`; do not merge to `Dev`, `main`, or a stable 2.x branch.