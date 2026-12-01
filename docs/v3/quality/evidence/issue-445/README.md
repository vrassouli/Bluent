# Badge #445 browser evidence — 2026-12-01

This directory contains retained results from the dedicated Bluent Badge runtime probe. The runner exercises the actual shared Badge demo in Chromium, not a static HTML mock.

| Browser | Render mode | Route | Assertions | Artifacts |
|---|---|---|---:|---|
| Chrome | WebAssembly | `/components/badges` | 15/15 | `chrome-webassembly.json`, desktop and 320px PNG |
| Edge | WebAssembly | `/components/badges` | 15/15 | `edge-webassembly.json`, desktop and 320px PNG |
| Chrome | Production-published InteractiveServer | `/compatibility/badges-server` | 15/15 | `chrome-server.json`, desktop and 320px PNG |
| Edge | Production-published InteractiveServer | `/compatibility/badges-server` | 15/15 | `edge-server.json`, desktop and 320px PNG |

**Total: 60/60 assertions, zero browser/runtime errors.** Each run also verified cleanup of its temporary browser profile (zero owned browser processes remained).

The probe covers route/circuit readiness, the live playground and variant galleries, Appearance binding, Tooltip focusability and browser focus, decorative icon semantics, `dir=auto` with Persian RTL text, Button Badge composition and Chromium accessibility-tree naming, drop-shadow animation, `prefers-reduced-motion`, 320px horizontal overflow and uncaught runtime/network/console errors.

PNG captures are retained implementation/runtime evidence. They are not a reference-image pixel comparison or approval of the AI-reviewed Penpot design. Chromium AX-tree inspection is not equivalent to native Windows/macOS accessibility APIs or spoken NVDA, Narrator or VoiceOver verification. No culture-dependent Badge formatting exists; Persian text direction is verified. Native contrast-theme and spoken screen-reader checks were not run.

Reproduce from the repository root on Windows with the supported Chrome/Edge installations:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File scripts/quality/run_v3_badge.ps1 -Mode WebAssembly -Browser Chrome
powershell -NoProfile -ExecutionPolicy Bypass -File scripts/quality/run_v3_badge.ps1 -Mode WebAssembly -Browser Edge
powershell -NoProfile -ExecutionPolicy Bypass -File scripts/quality/run_v3_badge.ps1 -Mode Server -Browser Chrome
powershell -NoProfile -ExecutionPolicy Bypass -File scripts/quality/run_v3_badge.ps1 -Mode Server -Browser Edge
```
