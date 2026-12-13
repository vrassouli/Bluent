# Issue #480 — production browser evidence

Run date: 2026-12-13
Branch: `v3/issue-480-splitpanel`
Target: `bluent-v3`
Mode: production-published ASP.NET Core host, Blazor `InteractiveServer`
Route: `/compatibility/split-panels-server`

## Results

| Browser | Version | Checks | Result | Runtime errors | HTTP failures |
|---|---:|---:|---:|---:|---:|
| Chrome | 158.0.8127.108 | 21 | 21/21 passed | 0 | 0 |
| Edge | 159.0.4402.55 | 21 | 21/21 passed | 0 | 0 |

The probe uses isolated temporary browser profiles and CDP. It validates hydration, all eight named separator controls, four block/four inline orientations, 24px hit targets with 2px visual handles, Fixed mode, RTL logical layout, ARIA values/tab stops, Home/End/Arrow/Shift+Arrow behavior, browser-default prevention, pointer drag and min/max clamping, RTL keyboard behavior, 390px and 320px responsive layouts, dark color-scheme emulation, reduced motion, and browser-emulated forced colors.

The narrow-layout checks reset the RTL Start region to its declared minimum after the preceding End-keyboard test. This avoids carrying the deliberately max-sized test state into the responsive check. The 320px and 390px cases both preserve a visible center and have no page-level horizontal overflow.

## Artifacts

- `chrome-report.json`, `edge-report.json` — machine-readable checks, browser versions, diagnostics and explicit limitations.
- `chrome-initial.png`, `edge-initial.png` — initial eight-region view.
- `chrome-keyboard.png`, `edge-keyboard.png` — keyboard interaction state.
- `chrome-mobile.png`, `edge-mobile.png` — 390px viewport.
- `chrome-narrow-320.png`, `edge-narrow-320.png` — 320px viewport.
- `chrome-forced-colors.png`, `edge-forced-colors.png` — browser-emulated forced-colors state.

## Evidence limits

Forced-colors and dark color scheme are browser-emulated, not native Windows Contrast Themes. No spoken Narrator, NVDA, VoiceOver, or other native screen-reader output was captured. This is an AI-run technical browser check, not human design sign-off. The editable Penpot source is recorded in the AI review file and the SplitPanel Skill.

Re-run from the repository root with:

```powershell
.\scripts\quality\run_v3_splitpanel_server.ps1 -Browser Both
```

## Large-data composition acceptance

The `/components/split-panels` page now demonstrates Blazor `Virtualize` inside the SplitPanel Center region with 10,000 consumer-owned records. The InteractiveServer verifier wraps the same page at `/compatibility/split-panels-virtualized-server` and checks actual browser DOM virtualization:

| Browser | Checks | Result | Initial rows | Rows at end | Runtime errors | HTTP failures |
|---|---:|---:|---:|---:|---:|---:|
| Chrome 158.0.8127.108 | 23 | 23/23 passed | 20 (IDs 1–20) | 20 (IDs 9981–10000) | 0 | 0 |
| Edge 159.0.4402.55 | 23 | 23/23 passed | 20 (IDs 1–20) | 20 (IDs 9981–10000) | 0 | 0 |

The scroll region measured 349px high with a 400,000px logical content height. This demonstrates that the list is virtualized rather than materializing all 10,000 rows in the DOM. SplitPanel exposes no collection or virtualization API; the virtualizer and data remain owned by region content.

Additional artifacts: `chrome-virtualized-demo.png`, `edge-virtualized-demo.png`; machine-readable `chrome-report.json` and `edge-report.json` now also contain `virtualInitial` and `virtualEnd` diagnostics.

Re-run with `scripts/quality/run_v3_splitpanel_server.ps1 -Browser Both`.