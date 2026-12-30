# Issue #701 — Label Info disclosure evidence

Follow-up to Label implementation #430. This issue fixes a missing opt-in to the existing Popover disclosure-state contract; it adds no public Label or Popover API and changes no visual design.

## Source change

`Label.razor` now sets `AccessibleTriggerState="true"` on the Popover that owns the Info button. Popover supplies the persistent `aria-expanded="false"` and `aria-controls` relationship before activation, updates the expanded state while open, and reconciles it on dismissal. The Label component does not write competing ARIA state itself.

The Label source contract now requires that opt-in. A negative mutation test proves that removing/changing it is rejected.

## Design reference

The existing source-owned Bluent v3 Design System Penpot design remains authoritative: file `b64f6665-c9ab-80b5-8008-c4ac99d9d000`, Page 48 (Label anatomy, visual states and Info interaction) and Page 49 (theme, responsive and accessibility coverage). Exact page and board IDs remain in [`docs/v3/components/label.md`](../../../components/label.md#design-provenance). This semantic wiring correction does not change the visual design or public API. The existing boards were reused; they were not re-exported during this follow-up, and no new human designer sign-off or pixel-diff certification is claimed.

## Automated verification

- Label source contract: PASS.
- Label contract mutation suite: 12/12.
- Popover JS bundle/source consistency: PASS.
- Popover JS regression suite: 34/34.
- Focused .NET `PopoverDialogTriggerContractTests`: 1/1.
- Full Release solution build with warnings as errors: 0 warnings, 0 errors.
- Full Release solution tests: 935/935.
- v3 docs contract: 0 findings; v3 Skill contract: 0 errors; Markdown links: 578 files checked.
- `git diff --check`: clean before commit.

## Real-browser runtime evidence

The existing Label runtime probe was made deterministic by waiting 750 ms after the viewport change before reading `scrollWidth`, allowing the responsive reflow to complete.

| Browser | UI culture | Assertions | Result |
| --- | --- | ---: | --- |
| Chrome | en-US | 18/18 | PASS |
| Chrome | fa-IR | 18/18 | PASS |
| Edge | en-US | 18/18 | PASS |
| Edge | fa-IR | 18/18 | PASS |

JSON reports: [`Chrome en-US`](../BLUENT-LABEL-CHROME.json), [`Chrome fa-IR`](../BLUENT-LABEL-CHROME-FA-IR.json), [`Edge en-US`](../BLUENT-LABEL-EDGE.json), [`Edge fa-IR`](../BLUENT-LABEL-EDGE-FA-IR.json).

The probes verify the native label/input association, the Info button as a sibling outside the label, its accessible name, collapsed and expanded ARIA/AX-tree state, Popover surface relationship, pointer/Enter/Space activation, focus placement, Escape restoration, Tab into the Info content, focus-leave and outside-click dismissal, inherited RTL and 390px no-overflow layout.

## Evidence boundaries

Chromium accessibility-tree checks are not spoken screen-reader certification. Native Windows Contrast Themes, Narrator/NVDA/VoiceOver speech, human designer sign-off and pixel-diff certification were not performed in this follow-up. Hosted exact-head GitHub CI remains the final merge gate.