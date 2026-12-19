# YScale #536 — implementation and verification evidence

> Unreleased v3 task branch `v3/issue-536-yscale`, targeting `bluent-v3`. No v2.x, Dev/main, stable package, tag, release or deployment changes are part of this work.

## Scope and decisions

- Maintainer-directed, one-issue exception to the wider post-first-18 component queue pause is recorded on #552 and #536. It does not resume the queue.
- YScale remains a configuration-only child; existing inherited `Display` / `Text`, Chart parent, ChartScale serialization shape and `y` key are preserved. No public feature/API surface is added.
- The shared Scale live-update/disposal fix shipped with XScale #535 is reused. This issue independently verifies its vertical-axis-specific behavior.

## Design

- Owned Penpot file: Bluent v3 Design System, Page 129 (`e930738c-cbbf-8074-8009-1ef234a36f22`).
- Board A `e930738c-cbbf-8074-8009-1ef245231d9f`: API/anatomy, vertical axis, display/title states and parent ownership.
- Board B `e930738c-cbbf-8074-8009-1ef2bb25b19b`: numeric Scatter, vertical value mapping, RTL boundary and accessibility ownership.
- Both editable boards were exported and visually inspected. This is an AI-authored design review, not separate human designer sign-off or pixel-diff certification.

## Automated source/render tests

`tests/RegexSampleGeneratorTest/YScaleRenderSemanticsTests.cs` passes **12/12** focused tests (`dotnet test ... --filter FullyQualifiedName~YScaleRenderSemanticsTests`, Release, no restore). Coverage includes inherited API/defaults, y-key/JSON shape, same-instance updates, Persian title, title removal/restoration, duplicate-y, coexistence with XScale, missing parent, disposal and no independent DOM/focus, plus showcase/editor coverage.

## Production browser evidence

- InteractiveServer: `/compatibility/chart-y-scale-server`, `run_v3_chart_y_scale_server.ps1`, `probe_v3_chart_y_scale_server.mjs` — **Microsoft Edge 12/12 passed**.
- InteractiveWebAssembly: `/compatibility/chart-y-scale-wasm`, `run_v3_chart_y_scale_wasm.ps1`, `probe_v3_chart_y_scale_wasm.mjs` — **Chrome 13/13 and Edge 13/13 passed**.
- Hosted WebAssembly CI matrix: `.github/workflows/v3-compatibility-browsers.yml`, job `yscale-webassembly-536` (exact-head hosted CI pending PR).

The probes verify initial and updated `Chart.js options.scales.y`, stable adapter/chart identity, Display false/restore, Persian title mutation, original numeric Scatter Y sequence, larger-value-to-top pixel mapping, Chart-owned keyboard/ARIA, Persian RTL, the semantic X/Y table, 320px viewport and browser errors. All three local production runs report zero assertion failures and zero browser errors. Retained JSON reports and initial/hidden/updated-title/restored/narrow-320 screenshots are stored alongside this README.

## Build and repository checks

- Full Release solution build: **0 warnings / 0 errors**.
- Full Release solution tests: **1,019/1,019 passed**.
- Focused YScale tests: **12/12 passed**.
- v3 docs contract: **0 findings**.
- Skills contract: **7 reviewed / 0 errors**.
- Markdown link check: **631 files**.
- Public inventory check: **140 candidates / 66 retrieval families**; regenerated the canonical Component Lab family queue so Chart #486 references the new YScale consumer document without changing the 66-family count or acceptance state.
- `git diff --check`: passed.

## Release / accessibility limits

No native OS Contrast Themes or spoken Narrator/NVDA/VoiceOver test is claimed. Browser forced-colors emulation is not native OS contrast-theme acceptance. Chromium accessibility inspection is not spoken screen-reader testing. The chart canvas is not independently certified by this YScale-only issue; Chart parent ownership remains as documented in #486/#535.
