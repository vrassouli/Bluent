# Dialog #459 — local browser evidence

## Current run

- Date: 2026-12-06
- Build: Release Blazor WebAssembly publish, after compiling the tracked SCSS source and regenerating the bundled/minified component CSS
- Browser: Chrome (Windows), WebAssembly, dedicated ephemeral Chromium profile
- Probe: `scripts/quality/probe_v3_dialog_issue459.mjs`
- Result: **17/17 local assertions passed**
- Machine-readable report: [`chrome-wasm-issue459-dialog-report.json`](chrome-wasm-issue459-dialog-report.json)

## Captures

- [`chrome-wasm-dialog-390x480-long-content.png`](chrome-wasm-dialog-390x480-long-content.png) — constrained viewport, independently scrollable body, visible header/actions
- [`chrome-wasm-dialog-named-desktop.png`](chrome-wasm-dialog-named-desktop.png) — named opt-in modal
- [`chrome-wasm-dialog-reduced-motion.png`](chrome-wasm-dialog-reduced-motion.png) — reduced-motion emulation

The run covers legacy unnamed modal semantics, Overlay sibling composition, responsive 390×480 bounds, body-only scrolling, nested animation-end isolation, experimental named-modal semantics/Chromium AX-tree exposure, initial focus, Tab and Shift+Tab containment, Escape close, explicit launcher focus restoration, reduced-motion CSS and uncaught browser errors.

## Evidence limits / remaining gates

These are raw, locally generated browser captures and Chromium automation results. They are **not** designer-reviewed Penpot parity, cross-browser certification, InteractiveServer coverage, physical keyboard acceptance, native Windows contrast-theme acceptance, or spoken screen-reader testing. The associated Penpot page and boards remain DRAFT. Exact-head GitHub Actions must pass before moving the issue to Review; designer review and remaining platform/assistive-technology gates must be recorded before Done.

## Reproduction

Run from the repository root on Windows with Node 24, Chrome and the repository's npm dependencies available:

```powershell
npm --prefix src/Bluent.UI ci --no-audit --no-fund
npm --prefix src/Bluent.UI run build:scss
dotnet publish src/Bluent.UI.Demo/Bluent.UI.Demo.csproj --configuration Release --no-restore -warnaserror
$env:CHROME_PATH = 'C:\Program Files\Google\Chrome\Application\chrome.exe'
node scripts/quality/probe_v3_dialog_issue459.mjs http://127.0.0.1:52621/Bluent
```

The probe navigates from the application root into the Dialog route to support a static host without SPA deep-link fallback. Use a fresh loopback port and serve the published `wwwroot` at `/Bluent/`; the sample port above is illustrative and must be confirmed free before starting a host.
