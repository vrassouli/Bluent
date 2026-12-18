# Issue #531 - Chart Legend evidence

Issue: https://github.com/vrassouli/Bluent/issues/531
Task branch: v3/issue-531-legend
Base: bluent-v3 at f63807a59540e612ce706520a317322db0ae3405

## Design source

Owned Penpot file: Bluent v3 Design System
Page 120: 82f1b79f-7e4f-80f1-8009-1d44a7f7d6e1

- Anatomy/API: 82f1b79f-7e4f-80f1-8009-1d452ed1c106
- Placement/lifecycle: 82f1b79f-7e4f-80f1-8009-1d453246715f
- Accessibility/RTL/theme/responsive: 82f1b79f-7e4f-80f1-8009-1d45397db61a

Editable engineering proposals were created in the connected file and visually inspected. They are not independent human design sign-off or pixel-diff certification.

## Automated verification

- Legend-focused tests: 11/11.
- Parent Chart contract tests: 6/6.
- Parent Chart render-semantics tests: 6/6.
- Full Release solution suite: 935/935.
- Bluent.UI.Charts and Bluent.UI.Demo.Pages Release builds: 0 warnings, 0 errors.
- Full Bluent.sln Release build with warnings as errors: 0 warnings, 0 errors.
- Compiled CLR inventory: 140 public candidate types, 106 public exports, 34 review exports, 0 missing/ambiguous/hidden.
- Compiled API contract tests: 32/32.
- v3 docs contract: 0 findings; Skill contract: 7 reviewed files, 0 errors; Markdown links: 564 files checked.
- git diff --check: clean.

## Runtime evidence

Browser: Microsoft Edge headless Chromium.
Route: /components/charts.
Base URL: http://127.0.0.1:5089.
Captured: 2026-12-18T09:12:51Z.

- 44 passed / 0 failed / 0 runtime errors.
- Legend visibility and all position transitions: Bottom -> Top -> Left -> Right -> Bottom.
- Parent Chart keyboard navigation/live announcements, semantic companion data table, RTL naming/direction, dark palette, 320px reflow, browser-emulated Forced Colors and Reduced Motion.
- No unexpected browser exceptions, console errors or failed network requests.

Retained files under runtime/:
- edge-chart-legend-runtime.json
- edge-desktop-initial.png
- edge-desktop-interactions.png
- edge-desktop-themes-rtl.png
- edge-narrow-320.png
- edge-forced-colors.png
- edge-reduced-motion.png

The probe deliberately excludes unrelated Gauge and ancestor-theme repaint assertions owned by the broader parent Chart scope.

## Limitations

Browser-emulated Forced Colors is not native OS Contrast Themes. Chromium AX/DOM checks are not spoken screen-reader testing. No native Narrator/NVDA/VoiceOver, independent human design sign-off or pixel-diff certification is claimed.
