# Issue #530 — Colors quality evidence

> **Completed and integrated into unreleased `bluent-v3`.** PR [#696](https://github.com/vrassouli/Bluent/pull/696) was squash-merged as `37b5677855b7018157797cb3f046f96927aab435` from reviewed head `d76ff320626f161b369d66958424691d3c150783`. Issue #530 is closed, Project #5 Status is Done, and the task branch was deleted. No stable 2.x release is implied.

## Scope and design provenance

- Issue: https://github.com/vrassouli/Bluent/issues/530
- Parent / public inventory dependencies: #486 and #494 (both closed; #486 integrated into `bluent-v3`).
- Owned design: Bluent v3 Design System, file `b64f6665-c9ab-80b5-8008-c4ac99d9d000`, page 119 (`a65f3fc3-f6d0-80b7-8009-1cb22a7d6360`).
- Editable boards: anatomy `a65f3fc3-f6d0-80b7-8009-1cb22ab09155`; palette/theme `a65f3fc3-f6d0-80b7-8009-1cb22b38fe17`; precedence/RTL/accessibility `a65f3fc3-f6d0-80b7-8009-1cb22c33d57c`.
- The Penpot work is an AI-authored engineering design proposal, not independent human design sign-off or pixel-diff certification.

## Source findings

- `Colors` is a parameterless child under `Chart`; initialization registers `ChartColorsPlugin(true)` under `colors` and disposal removes it.
- Chart.js 4.6.3's built-in Colors plugin defaults to `forceOverride = false`. It declines automatic coloring if dataset/chart/element/global defaults contain explicit border/background colors. This is chart-wide behavior, not per-dataset fallback.
- The previous Bluent theme bridge intentionally skipped the Bluent palette when `<Colors />` was enabled, leaving Chart.js's fixed seven-color RGB palette. #530 now resolves the same controller-specific automatic behavior from each canvas's Fluent palette without changing global Chart.js defaults.
- Failed parent validation can trigger component disposal after initialization throws. Dispose now tolerates a missing plugin/parent, avoiding a secondary null-reference failure.
- Inspection of #411 found no Colors-specific defect; its Chart findings are separate Legend/Tooltip/Scale/Gauge/Dataset work.

## Implementation record

- `ChartJs.ts`: per-canvas automatic palette for standard, pie/doughnut and polar-area controllers; explicit-color precedence mirrors Chart.js's default plugin contract; system color names retained in Forced Colors; no `Chart.defaults` mutation.
- `Colors.cs`: idempotent-safe disposal after normal or failed initialization.
- Demo: `/components/charts` adds a mixed-series automatic-color sample with an equivalent table and opts the dark and Persian RTL examples into Colors; existing pie, doughnut and polar-area samples remain.
- Public API remains parameterless. No new token, public parameter, service, CSS or localization asset.

## Automated validation

| Check | Result |
|---|---|
| `npm run build --prefix src/Bluent.UI.Charts.Scripts` | Passed; production bundles regenerated |
| `npm audit --prefix src/Bluent.UI.Charts.Scripts` | Passed; 0 vulnerabilities |
| Focused Colors + Chart composition renderer tests | Passed 11/11 |
| Full Release solution build (`-warnaserror`) | Passed; 0 warnings, 0 errors |
| Full Release solution tests | Passed 910/910 |
| v3 docs contract | Passed; 0 findings |
| v3 Skill contract | Passed; 7 files, 0 errors |
| Markdown links | Passed; 564 files |
| Public API inventory | Passed; 66 APIs, check mode |
| `git diff --check` | Passed |

## Hosted pull-request checks

Implementation commit `7971c9274e6a415bf6dead7439e654dbfd5bc687` was tested by the exact-head GitHub Actions run. PR #696 reports **54 passed, 4 skipped by workflow conditions, 0 failed, 0 pending**. The four skipped checks were conditional workflow cases, not failed or waived required Colors checks. PR #696 was squash-merged into `bluent-v3` as `37b5677855b7018157797cb3f046f96927aab435`; Issue #530 closed and Project #5 Status set to Done.

## Browser evidence

The refreshed browser matrix passed **108/108 assertions** across Chrome and Edge:

| Render mode | Edge | Chrome |
|---|---:|---:|
| WebAssembly chart gallery + Colors matrix | 45/45 | 45/45 |
| Published Production InteractiveServer Colors fixture | 9/9 | 9/9 |

The WebAssembly probe covers the real chart gallery and Colors palette, theme scopes, dark/light, Persian RTL, dynamic theme changes, keyboard navigation and live announcements, semantic companion table and sorting, 320px reflow, browser-emulated Forced Colors, reduced motion, and no browser/runtime/network errors. The Production InteractiveServer probe covers the WebSocket/SignalR handshake, canvas accessibility, all three rendered Fluent series colors, server-side button interaction updating data, companion table integrity after update, and no console/HTTP errors.

Machine-readable reports and screenshots are retained under `runtime/`, including `edge-colors-runtime.json`, `chrome-colors-runtime.json`, `edge-colors-server-runtime.json` and `chrome-colors-server-runtime.json`.

The lifecycle regression found during production testing is addressed: Chart memoizes its in-flight first initialization, the interop layer shares one lazily-created JS object per component, the JS runtime registry destroys a previous owner before reusing a canvas, and Chart disposal waits for a pending initialization before releasing JS resources.

## Remaining acceptance boundaries

- Exact-head hosted GitHub Actions passed on reviewed PR head `d76ff320626f161b369d66958424691d3c150783` (54 pass, 4 conditional skips, no failures/pending). The reviewed change was integrated by PR #696 as merge commit `37b5677855b7018157797cb3f046f96927aab435`.
- Browser-emulated Forced Colors is not native Windows Contrast Themes. No native OS contrast-theme session or spoken Narrator/NVDA/VoiceOver test was performed.
- Penpot page 119 and its boards are AI-authored engineering design proposals. No independent human designer sign-off or pixel-diff certification is claimed.
- No stable 2.x package, NuGet publication, tag, deployment, or merge into `Dev`/`main` is part of this task.
