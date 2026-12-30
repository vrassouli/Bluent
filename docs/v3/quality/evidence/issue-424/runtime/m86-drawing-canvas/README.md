# M86 DrawingCanvas — current Issue #424 evidence

- PR #679 final head `fb5fbeaff9ab1b9ab217c1b32ab3c7976d632adb`, merged into `bluent-v3` as `a977683bdd739f70815edd193cd18b286afac841` on 2026-12-16. Issue #510 closed; Project #5 Status Done. Exact-head hosted CI: 51 successful, 3 conditional skips, 0 failed.
- The retained Edge Debug WebAssembly probe is **9/9**, zero runtime exceptions. Its JSON and screenshot are copied from the original Issue #510 runtime folder; original files remain unchanged.
- Current #424 focused DrawingCanvas consumer/Fit/renderer tests: **23/23**; Diagrams and Demo.Pages Release builds: **0 warnings / 0 errors**.
- Full Release solution build: **0 warnings / 0 errors**; full Release solution tests: **1108/1108**, 0 failed / 0 skipped, freshly rerun on the same task head.
- Later `DrawingCanvas.razor.cs` hit-testing work belongs to #537; showcase additions belong to #421. Neither is attributed to #510.
- Design checklist: Fit action/status, responsive viewport emulation, RTL graph-coordinate invariance, named/focusable SVG host and browser forced/reduced-motion checks are recorded. Light/Dark and visible focus-ring visual evidence remain unchecked.
- Native OS contrast, spoken AT, physical-device touch, independent human designer sign-off and pixel-diff are not claimed.

See `m86-validation-manifest.json` for source identities and exact limitations.