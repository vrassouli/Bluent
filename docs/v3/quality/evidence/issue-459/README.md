# Dialog #459 — real-browser evidence

## Current local runs — 2026-12-06

- Browser: **Chrome 158.0.8127.108** on macOS, with an isolated headless Chromium profile per run.
- Probe: `scripts/quality/probe_v3_dialog_issue459.mjs` (25 independent assertions per run).
- WebAssembly: **25/25 passed** against the live Debug WebAssembly demo at `/components/dialogs`.
- InteractiveServer: **25/25 passed** against the production-published SSR host at `/compatibility/dialogs-server`. This route hosts the exact shared `Dialogs` showcase and the `Containers` portal, not a mock Dialog.
- Runtime: Node `v26.14.0`; browser protocol `1.3`.
- Machine-readable reports: [Chrome/WASM](chrome-wasm-issue459-dialog-report.json), [Chrome/InteractiveServer](chrome-server-issue459-dialog-report.json).

Both runs verify legacy unnamed behavior, separate Overlay sibling, 390×480 safe viewport bounds, body-only scrolling, nested animation-end isolation, all four documented sizes, named-modal ARIA and Chromium AX tree, initial focus, Tab/Shift+Tab containment, Escape close, launcher focus restoration, modeless behavior, reduced motion and zero uncaught browser errors.

## Size assertions

The probe waits for the entrance transform to settle before measuring geometry, then verifies each official size against the rendered surface. FullWidth is measured against the actual layout viewport client width, not the physical CDP viewport width; this accounts for classic Windows scrollbars while preserving both 16px safe insets:

| Size | Expected / observed width at 1280px viewport |
|---|---:|
| Small | 300px |
| Medium | 600px |
| Large | 900px |
| FullWidth | `documentElement.clientWidth - 32px`; 1248px when the available layout viewport is 1280px, or 1233px when Windows reserves a 15px classic scrollbar |

## Captures

Chrome/WASM:

- [390×480 long content](chrome-wasm-dialog-390x480-long-content.png) — safe viewport gutters, independently scrolling body, reachable header/actions.
- [Named modal](chrome-wasm-dialog-named-desktop.png) — accessible name/description and initial focus.
- [Reduced motion](chrome-wasm-dialog-reduced-motion.png) — `prefers-reduced-motion` emulation.

Chrome/InteractiveServer:

- [390×480 long content](chrome-server-dialog-390x480-long-content.png).
- [Named modal](chrome-server-dialog-named-desktop.png).
- [Reduced motion](chrome-server-dialog-reduced-motion.png).

## Persistent CI coverage

The `dialog-runtime` job in `.github/workflows/v3-compatibility-browsers.yml` runs the same 25-check probe in a four-cell Windows matrix: Chrome/Edge × InteractiveServer/WebAssembly. Each cell retains its own JSON and three screenshots. The first run for the updated workflow is pending until the new PR head completes; a locally passing run is not represented as hosted CI evidence.

## Evidence boundaries and remaining acceptance

The reports and captures are local automated browser evidence. They are not native Windows Contrast Themes, physical keyboard hardware, or spoken Narrator/NVDA/VoiceOver acceptance. They do not constitute a WCAG certification or an independent pixel-diff review. The owned Penpot page and boards carry **AI REVIEWED · V3 PROPOSAL** after source parity and size corrections; no separate designer sign-off is claimed.

An initial Windows InteractiveServer run on the intermediate head exposed the expected FullWidth geometry difference caused by the 15px classic scrollbar. The probe now calculates FullWidth from `document.documentElement.clientWidth`; this is the intended viewport-safe contract, not a platform-specific width exception.

The existing compatibility workflow also had an unrelated Label Info / Chrome / `fa-IR` disclosure assertion failure on an earlier exact head. It is not a Dialog regression and remains outside this component PR; the updated exact-head CI must be checked after push. Keep #459 In progress and PR #604 Draft until the required gates are accepted and the PR is merged into `bluent-v3`.

## Reproduction

The probe accepts these optional environment variables:

- `CHROME_PATH`: exact Chrome or Edge executable.
- `BLUENT_DIALOG_ROUTE`: direct route for an InteractiveServer fixture; leave empty for the normal WebAssembly demo route.
- `BLUENT_DIALOG_RENDER_MODE`: label stored in the report.
- `BLUENT_DIALOG_BROWSER`: browser name stored in the report.
- `BLUENT_DIALOG_EVIDENCE_KEY`: unique filename prefix (`chrome-wasm`, `edge-server`, etc.).
- `BLUENT_DIALOG_SOURCE_SHA`: source commit recorded in the report.

The InteractiveServer fixture is `src/Bluent.UI.Demo.SSR/Components/Pages/DialogsInteractiveServerProbe.razor`. Run that host from its published output directory so its static web assets load from the production manifest; a DLL started from the non-publish build directory is not equivalent evidence.
