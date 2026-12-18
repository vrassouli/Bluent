# Issue #532 — Subtitle evidence

Evidence for the isolated Bluent v3 Chart Subtitle task. This folder records exact test/build/browser/design evidence as it is produced; it does not imply human designer sign-off, native OS contrast acceptance or spoken assistive-technology acceptance.

## Scope and design provenance

- Issue: https://github.com/vrassouli/Bluent/issues/532
- Branch: v3/issue-532-subtitle, base/PR target bluent-v3
- Owned Penpot file: Bluent v3 Design System
- Page 122: 0d7c2902-eb0f-8016-8009-1dc12fa71d0f
- Editable board: #532 · Subtitle anatomy, typography & responsive states, 0d7c2902-eb0f-8016-8009-1dc12fbf2029
- Board dimensions: 1440 × 1120
- Design is an AI-authored engineering proposal. Export was successfully produced in Penpot; it is not independent human designer sign-off or pixel-diff certification.

## Source and contract decisions

- Subtitle remains a configuration-only Chart.js child with exactly ten source-defined direct parameters.
- Chart owns canvas DOM/accessibility/focus/keyboard/live-region, RTL direction and responsive lifecycle.
- Theme default: title uses Fluent primary foreground, subtitle uses Fluent secondary foreground. Explicit plugin options retain precedence.
- Subtitle plugin parameters are updated in place and disposal is null-safe/idempotent.
- Chart.js TitleOptions for the subtitle plugin does not expose independent rtl or textDirection settings; none are added.

## Test evidence

- Focused ChartSubtitleRenderSemanticsTests: 10/10 passed (Release, --no-restore, 2026-12-18).
- Chart composition family regression set (Subtitle + parent contract/render + Legend): 33/33 passed (Release, --no-restore, 2026-12-18).
- Full Release solution tests: 950/950 passed, 0 failed, 0 skipped (2026-12-18).
- The focused suite checks public parameter inventory/defaults, serialized plugin options, parameter mutation without duplicate plugin registration, disposal, parent requirement, no independent DOM/focus surface, demo property/theme/RTL coverage and theme override order.

## Build and runtime evidence

- Full solution Release build: dotnet build Bluent.sln --configuration Release --no-restore -warnaserror — succeeded, 0 warnings, 0 errors (2026-12-18).
- Charts library and Demo.Pages Release builds with warnings as errors — both succeeded, 0 warnings, 0 errors.
- Chart TypeScript production build: npm run build --prefix src/Bluent.UI.Charts.Scripts — succeeded; generated ESM/UMD bundles are included.
- npm audit --prefix src/Bluent.UI.Charts.Scripts — 0 vulnerabilities (info/low/moderate/high/critical all zero).
- v3 docs contract — 0 findings; Skill contract — 0 errors; Markdown link check — 590 files checked, no broken local links.
- Production InteractiveServer browser probe: powershell -NoProfile -ExecutionPolicy Bypass -File scripts/quality/run_v3_chart_subtitle_server.ps1 — 10/10 passed on Microsoft Edge 159 headless CDP, real Production SSR host and SignalR circuit. The assertions cover canvas initialization, parent-owned canvas accessible name/focus/keyboard description, six-row semantic data table, initial subtitle state, visibility off/on, live text update, canvas redraw, no duplicate subtitle DOM node, and zero console/exception/HTTP errors. Report: runtime/edge-subtitle-server-runtime.json; screenshots: runtime/edge-subtitle-server-initial.png, runtime/edge-subtitle-server-hidden.png, runtime/edge-subtitle-server-updated.png.
- Production SSR fixture build: dotnet build src/Bluent.UI.Demo.SSR/Bluent.UI.Demo.SSR.csproj --configuration Release --no-restore -warnaserror — succeeded, 0 warnings, 0 errors.

Do not substitute historical parent Chart probes for exact-head Subtitle evidence. Parent Chart owns canvas direction, responsive lifecycle, browser-emulated Forced Colors/Reduced Motion and cross-browser runtime. Native Windows Contrast Themes, spoken assistive-technology acceptance and human/pixel-diff design sign-off are not claimed here.

## Evidence boundaries

- No native Windows Contrast Themes run is claimed here.
- No spoken NVDA/Narrator/JAWS/VoiceOver acceptance is claimed here.
- Browser-emulated Forced Colors and Reduced Motion are not native OS tests.
- Chromium DOM/accessibility tree inspection is not spoken assistive-technology verification.
- Penpot export and AI review are not independent human designer sign-off or pixel-diff certification.