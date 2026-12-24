# Issue #510 — DrawingCanvas evidence

> **Completed and merged:** PR #679 merged into `bluent-v3` on 2026-12-16 (final head `fb5fbeaff9ab1b9ab217c1b32ab3c7976d632adb`, merge `a977683bdd739f70815edd193cd18b286afac841`). Issue #510 is closed and Project #5 Status is `Done`. The dated records below preserve the implementation/test checkpoints and limitations; this is unreleased v3 integration only.

## Scope and source

- Component: `Bluent.UI.Diagrams.Components.DrawingCanvas`
- Task branch: `v3/issue-510-drawing-canvas`
- Base branch: `bluent-v3`
- Source: `src/Bluent.UI.Diagrams/Components/DrawingCanvas.razor(.cs)`
- Consumer demo: `/components/drawing-canvases`
- Existing implementation provenance: #488 / PR #650; fit behavior provenance: #503 / PR #677.

## Design evidence

Owned Penpot file: **Bluent v3 Design System**, page 108, ID `9496bca2-43d8-8054-8009-1a980b33a7b6`.

- Anatomy/API: `9496bca2-43d8-8054-8009-1a985091827c`
- Interaction/state: `9496bca2-43d8-8054-8009-1a98543c8a24`
- Responsive/accessibility/RTL/lifecycle: `9496bca2-43d8-8054-8009-1a985a427f3a`
- Visual states/sizing: `9496bca2-43d8-8054-8009-1a995f8b43ad`

[Open editable Penpot page 108](https://design.penpot.app/#/view/b64f6665-c9ab-80b5-8008-c4ac99d9d000?page-id=9496bca2-43d8-8054-8009-1a980b33a7b6).

These are editable AI-authored engineering proposal boards, not human designer sign-off or pixel-diff certification.

## Base synchronization and exact-head verification

- Merged the latest origin/bluent-v3 head 13698bff397a8d49186b78fe78b4a64e76975915 (PR #678 / NavItem #518) into the task branch. The NavItem migration record remains M85; DrawingCanvas is M86. No unresolved conflict remains.
- On the synchronized merge candidate, dotnet build Bluent.sln --configuration Release --no-restore -warnaserror passed with **0 warnings / 0 errors**.
- On the synchronized merge candidate, dotnet test Bluent.sln --configuration Release --no-build --no-restore passed **823/823 tests**.
- Re-ran the dedicated Edge + Debug WebAssembly probe after base synchronization: **9/9 passed, 0 runtime exceptions**, and browser cleanup left 0 owned processes.
## Local verification

| Gate | Command / method | Result |
| --- | --- | --- |
| New consumer Fit signature/default contract | `DrawingCanvasConsumerContractTests` | **1/1 passed** |
| Existing Fit geometry, ResizeObserver and disposal | `DrawingCanvasFitToViewportTests` | **6/6 passed** |
| Existing Diagram / DrawingCanvas renderer regressions | `DiagramRenderSemanticsTests` | **16/16 passed** |
| Full test project | `dotnet test tests/RegexSampleGeneratorTest/RegexSampleGeneratorTest.csproj -c Release --no-restore --no-build` | **818/818 passed** |
| Diagrams package Release build | `dotnet build src/Bluent.UI.Diagrams/Bluent.UI.Diagrams.csproj -c Release --no-restore -warnaserror` | **0 warnings / 0 errors** |
| Demo.Pages Release build | `dotnet build src/Bluent.UI.Demo.Pages/Bluent.UI.Demo.Pages.csproj -c Release --no-restore -warnaserror` | **0 warnings / 0 errors** |
| v3 docs contract | `python scripts/quality/check_v3_docs_contract.py` | **0 findings** |
| v3 Skill contract | `python scripts/quality/check_v3_skill_contract.py` | **0 errors** |
| Markdown links | `python scripts/quality/check_markdown_links.py` | **505 files checked; passed** |
| Browser harness syntax | Node + PowerShell parser | **passed** |

## Live browser evidence

Reproducible runner: `scripts/quality/run_v3_drawingcanvas.ps1 -Browser Edge`; CDP probe: `scripts/quality/probe_v3_drawingcanvas.mjs`.

- Host: local Debug Blazor WebAssembly demo at `/components/drawing-canvases`.
- Browser: Microsoft Edge headless using a real CDP session.
- Result: **9/9 assertions passed; 0 runtime exceptions**.
- Covered: named/focusable SVG group and external Fit button; empty-canvas Fit false-status; real Rectangle-tool pointer drawing; Fit geometry within the 32px viewport inset; ResizeObserver auto-fit after desktop → 768px; mobile 390px and compact 320px layout reflow / no horizontal overflow; RTL drawing-space geometry unchanged; forced-colors and reduced-motion media emulation.
- Evidence files: `runtime/edge-wasm.json` and `runtime/edge-wasm.png`.
- Cleanup: 16 Edge processes associated with the unique test profile were found during teardown; **0 remained**.

## Limits and review boundaries

- Browser coverage is Edge + WebAssembly Debug only. Chrome, the production InteractiveServer path and a full hosted PR matrix are not included in this local run.
- Forced-colors and reduced-motion checks activate browser media emulation; they are not native Windows Contrast Themes or OS-level verification.
- Chromium/Edge accessibility semantics and sequential tab stops are not a spoken Narrator/NVDA/VoiceOver acceptance session.
- Touch input is not certified on a physical device.
- Penpot boards are AI-authored engineering proposals; no independent human design approval or pixel-diff sign-off is claimed.
- FitToViewport engine and JS interop belong to #503; #510 consumes the existing API. No public CLR API additions are planned in #510.
- The synchronized final PR #679 head subsequently passed hosted GitHub Actions (51 successful, 3 conditional skips, 0 failed) and merged into `bluent-v3` on 2026-12-16. Issue #510 is closed and Project #5 Status is `Done`.
## Post-merge disposition and current Issue #424 verification (2026-12-23)

### Accepted integration

- PR [#679](https://github.com/vrassouli/Bluent/pull/679), final head `fb5fbeaff9ab1b9ab217c1b32ab3c7976d632adb`, merged into `bluent-v3` as `a977683bdd739f70815edd193cd18b286afac841` on 2026-12-16.
- Exact-head hosted CI: **51 SUCCESS, 3 SKIPPED, 0 failed**. Issue #510 closed 2026-12-16; Project #5 actual Status is `Done`.

### Current Issue #424 revalidation

- Current task head: `a3f2208c458622a95fcbc4bad583e7fc81a8fae2`.
- Focused `DrawingCanvasConsumerContractTests`, `DrawingCanvasFitToViewportTests`, `DiagramRenderSemanticsTests`: **23/23**.
- Full Release solution build: **0 warnings / 0 errors**; full Release suite: **1108/1108**, 0 failed / 0 skipped, re-run on the same Issue #424 task head a3f2208c458622a95fcbc4bad583e7fc81a8fae2.
- `Bluent.UI.Diagrams` and `Bluent.UI.Demo.Pages` Release builds: **0 warnings / 0 errors**.
- The retained Edge Debug WebAssembly run is **9/9**, zero runtime exceptions; JSON/PNG are retained in `runtime/edge-wasm.json` and `runtime/edge-wasm.png`.
- Later `DrawingCanvas.razor.cs` changes are #537 Line segment hit-testing; later `DrawingCanvases.razor` changes are #421 demo route/API coverage. Neither is attributed to #510.

### Residual verification limits

The Edge probe uses browser viewport/forced-colors/reduced-motion emulation. The design checklist above still leaves Light/Dark parity and visible focus-ring visual evidence unchecked. No native Windows Contrast Themes, spoken Narrator/NVDA/VoiceOver, physical-device touch, independent human designer sign-off or pixel-diff certification is claimed. No stable 2.x/NuGet release or deployment is part of #510.