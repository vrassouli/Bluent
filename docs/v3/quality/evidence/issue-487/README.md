# Gauge #487 — evidence log

> Task-branch evidence for the unreleased Bluent v3 Gauge implementation. This record distinguishes source/build/HtmlRenderer evidence from real browser, native OS and assistive-technology evidence.

## Scope

- Issue: https://github.com/vrassouli/Bluent/issues/487
- Branch: `v3/issue-487-gauge`
- Target integration branch: `bluent-v3`
- Package: `Bluent.UI.Charts`
- Demo: `/components/charts` — `DynamicGaugeBuilder.razor`
- Owned Penpot: Bluent v3 Design System, Page 95 (`1af586cb-2d33-8029-8009-177962d58f87`); boards `cc9c0965-9d7a-8047-8009-18b31d71ade7`, `cc9c0965-9d7a-8047-8009-18b3212c08dd`, `cc9c0965-9d7a-8047-8009-18b325cb6e49`
- Design/API contract: [GAUGE-DESIGN-AND-API-CONTRACT.md](../../../design/GAUGE-DESIGN-AND-API-CONTRACT.md)

## Implementation checkpoint

The adapter now rebuilds only its owned SVG subtree when configuration changes, while preserving the host node and its name. Value-only changes reuse the existing instance. Async formatted labels are versioned so older responses cannot overwrite current content. The meter's numeric ARIA attributes are rendered by Blazor, while resolved `FormatValue` output updates `aria-valuetext`. The SVG is decorative to assistive technology.

## Executed local checks

| Check | Result | Evidence class |
| --- | --- | --- |
| `npm run build --prefix src/Bluent.UI.Charts.Scripts` | Passed | TypeScript/Vite bundle build |
| `npm audit --prefix src/Bluent.UI.Charts.Scripts` | 0 vulnerabilities | Dependency audit |
| `dotnet build src/Bluent.UI.Charts/Bluent.UI.Charts.csproj --configuration Release --no-restore -warnaserror` | Passed, 0 warnings / 0 errors | Charts package build |
| `dotnet build src/Bluent.UI.Demo.Pages/Bluent.UI.Demo.Pages.csproj --configuration Release --no-restore -warnaserror` | Passed, 0 warnings / 0 errors | WebAssembly demo compilation |
| `dotnet build src/Bluent.UI.Demo.SSR/Bluent.UI.Demo.SSR.csproj --configuration Release --no-restore -warnaserror` | Passed, 0 warnings / 0 errors | SSR/InteractiveServer demo compilation |
| `dotnet build Bluent.sln --configuration Release --no-restore -warnaserror` | Passed, 0 warnings / 0 errors | Full solution Release build |
| `dotnet test Bluent.sln --configuration Release --no-build --no-restore` | **754/754 passed**, 0 failed / 0 skipped | Full solution test suite |
| Focused `GaugeRenderSemanticsTests` | **11/11 passed** | HtmlRenderer, parameter/API inventory, pathological values, source contract |
| `check_v3_docs_contract.py` | Passed, 0 findings | v3 docs structure/API contract |
| `check_v3_skill_contract.py` | Passed, 7 Skills reviewed, 0 errors | repository skill contract |
| `check_markdown_links.py` | Passed, 456 files | local Markdown links |
| Edge WASM browser probe | **24/24 passed**, 0 console/network/runtime errors | Edge headless Chromium / live Blazor WebAssembly |
| Edge production InteractiveServer probe | **4/4 passed**, 0 console/network/runtime errors | Edge headless Chromium / published SSR circuit |

The focused renderer tests assert named meter semantics, numeric range/current-value output, clamping of `aria-valuenow`, structural attribute ownership, preservation of the existing 15 direct public parameters, absence of consumer events/public nested types, JSInvokable callback inventory, pathological Min/Max/Value/Radius/Colors/angle validation, SVG decoration, theme/lifecycle subscriptions and configuration reinitialization wiring.

## Executed browser evidence — 2026-12-14

The repeatable Edge CDP probe is `scripts/quality/probe_v3_gauge.mjs`. It ran against the Debug Blazor WebAssembly Charts demo at `http://localhost:5016/components/charts` using Microsoft Edge headless Chromium.

- **24/24 assertions passed; 0 failed; 0 JavaScript exceptions, console errors, or application/network errors.**
- Verified named `role=meter` host and finite range/current value; decorative/non-focusable SVG; actual SVG paths; 9-unit track/value stroke and round value-arc cap matching the editable Penpot specimens; live Value update preserving the host node; async `aria-valuetext`; formatter mode changes; configuration rebuild with host identity retained; dynamic Min/Max; clamping on a lowered Max (including SVG, `aria-valuetext`, and visible formatter text); angle/radius rebuild; all SVG classes and ViewBox; threshold-color preset; HideValue; Dark/RTL; 320px no-overflow; Reduced Motion zero-duration transition; Forced Colors system track/value/text; Highlight persistence during value updates and restoration of the caller threshold color after exiting Forced Colors.
- Screenshots: `runtime/edge-initial.png`, `runtime/edge-narrow-320.png`, `runtime/edge-forced-colors-reduced-motion.png`.
- Machine report: `runtime/edge-gauge-runtime.json` (exact timestamps, per-assertion detail and diagnostics).

This is browser-emulated Forced Colors, not native Windows Contrast Themes. The Reduced Motion browser preference was exposed and the source path that bypasses animation is guarded by a focused test; the probe does not claim native OS motion testing.

## Executed production InteractiveServer browser evidence

The production-published SSR host was exercised with Microsoft Edge headless Chromium using `scripts/quality/probe_v3_gauge_server.mjs` against `/compatibility/gauge-server`. **4/4 assertions passed; 0 JavaScript exceptions, console errors, or application/network errors.** The checks established an interactive SignalR circuit, post-hydration SVG creation, named meter semantics and initial `aria-valuetext`, event-driven Value update (42→52) with matching ARIA/formatter/summary text, and navigation away from the component without JS/network errors. Machine report: `runtime/edge-gauge-interactive-server.json`; screenshots: `runtime/edge-server-initial.png` and `runtime/edge-server-updated.png`.

## Remaining acceptance evidence

- Native Windows Contrast Themes, if available.
- Actual spoken Narrator/NVDA/VoiceOver output.
- Full live browser-to-board parity and independent design/maintainer decision. The three editable Penpot exports were inspected and layout clipping corrected; boards remain DRAFT.

No native OS contrast, spoken assistive technology, pixel-diff, independent human designer approval, or blanket WCAG certification is claimed by this checkpoint.
