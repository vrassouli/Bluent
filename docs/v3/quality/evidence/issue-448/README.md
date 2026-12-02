# Spinner #448 — local browser evidence

Captured on 2026-12-02 from the isolated branch v3/issue-448-spinner. The matrix exercised the shared Blazor showcase in both client WebAssembly and a production-published InteractiveServer host.

## Summary

| Browser | Render mode | Assertions | Failures | Result report |
|---|---|---:|---:|---|
| Chrome | WebAssembly | 12/12 | 0 | [JSON](chrome-webassembly.json) |
| Chrome | Production InteractiveServer | 12/12 | 0 | [JSON](chrome-server.json) |
| Edge | WebAssembly | 12/12 | 0 | [JSON](edge-webassembly.json) |
| Edge | Production InteractiveServer | 12/12 | 0 | [JSON](edge-server.json) |
| **Total** | **Four runtime/browser cells** | **48/48** | **0** | |

Each report retains its capture timestamp, assertion outcomes and runtime error list. Every cell produced five screenshots:

- Desktop gallery (browser-mode-desktop.png)
- Browser-emulated reduced motion (browser-mode-reduced-motion.png)
- Browser-emulated forced colors (browser-mode-forced-colors.png)
- Narrow 320px viewport (browser-mode-mobile-320.png)
- Dark-theme attribute context (browser-mode-dark.png)

Replace browser-mode with chrome-webassembly, chrome-server, edge-webassembly or edge-server.

## Covered assertions

Labelled role=status and its accessible name in the Chromium accessibility tree; decorative/unlabelled state without a tab stop; all eight sizes; all four label positions; Primary and Inverted appearance; reduced-motion static ring; forced-colors system-color ring; RTL flex ordering; 320px horizontal overflow; dark-theme context; and no unexpected JavaScript exceptions, console errors, failed requests or application HTTP errors.

## Reproduction

From the repository root on Windows:

    pwsh -NoProfile -File scripts/quality/run_v3_spinner.ps1 -Browser Chrome -Mode WebAssembly
    pwsh -NoProfile -File scripts/quality/run_v3_spinner.ps1 -Browser Chrome -Mode Server
    pwsh -NoProfile -File scripts/quality/run_v3_spinner.ps1 -Browser Edge -Mode WebAssembly
    pwsh -NoProfile -File scripts/quality/run_v3_spinner.ps1 -Browser Edge -Mode Server

The runner builds the WASM development host or publishes the SSR host with ASPNETCORE_ENVIRONMENT=Production, launches a fresh temporary Chrome/Edge profile, captures the JSON/PNG evidence, then cleans only the profile and processes it owns.

## Evidence boundaries

forced-colors: active is browser emulation. It is not Windows Settings > Contrast Themes / native OS accessibility verification. This matrix does not claim spoken Narrator, NVDA or VoiceOver output. The screenshots are retained captures, not independently reviewed pixel-diff baselines or design approval. The task-specific Penpot design decision is recorded separately as delegated engineering/product review.
