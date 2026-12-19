# Issue #534 evidence — Chart Tooltip (Bluent v3)

> Unreleased v3 task evidence. Component renderer tests, full solution tests/builds and the WebAssembly browser runtime probe are recorded separately. Browser-emulated preferences are not native OS or spoken assistive-technology acceptance.

## Source and design

- PR: https://github.com/vrassouli/Bluent/pull/710 (base `bluent-v3`).
- Rebased implementation commit: `bbaafe96dbccbf4800d7a9812ade5207d871d68f`; base includes `604d5b7f` (#543).

- PR: https://github.com/vrassouli/Bluent/pull/710 (base `bluent-v3`).
- Rebased implementation commit: `bbaafe96dbccbf4800d7a9812ade5207d871d68f`; base includes `604d5b7f` (#543).

- Issue: https://github.com/vrassouli/Bluent/issues/534
- Parent Chart composition: #486 (closed); historical dynamic-config finding: #411.
- Task branch: `v3/issue-534-tooltip`, based on `bluent-v3`.
- Component: `src/Bluent.UI.Charts/Components/Tooltip.cs`.
- Existing public Chart.js plugin helper: `src/Bluent.UI.Charts/ChartJs/ChartTooltipPlugin.cs`.
- Parent / theme: `src/Bluent.UI.Charts/Components/Chart.cs`, `src/Bluent.UI.Charts.Scripts/src/ChartJs.ts`.
- Demo: `/components/charts`, `src/Bluent.UI.Demo.Pages/Pages/Components/Charts.razor`; includes the live Enable/Disable toggle, a tooltip-disabled chart, Light/Dark and Persian RTL specimens.
- Focused tests: `tests/RegexSampleGeneratorTest/ChartTooltipRenderSemanticsTests.cs`.
- Browser runner/probe: `scripts/quality/run_v3_chart_tooltip_gallery.ps1`, `scripts/quality/probe_v3_chart_tooltip_gallery.mjs`.
- Canonical docs: `docs/v3/components/chart-tooltip.md`, parent `docs/v3/components/chart-composition.md`.
- Design/API contract and API/asset inventory: `docs/v3/design/CHART-TOOLTIP-DESIGN-AND-API-CONTRACT.md`, `docs/v3/design/CHART-TOOLTIP-API-ASSET-INVENTORY.md`.
- Owned Penpot file Bluent v3 Design System (`b64f6665-c9ab-80b5-8008-c4ac99d9d000`), Page 125 (`0d68bf3d-d0b1-80ec-8009-1e887a9792cf`), Board `#534 · Chart.js tooltip anatomy, behavior & accessibility` (`0d68bf3d-d0b1-80ec-8009-1e887ab6a645`), editable 1440 × 1740. [Open Penpot page](https://design.penpot.app/#/view/b64f6665-c9ab-80b5-8008-c4ac99d9d000?page-id=0d68bf3d-d0b1-80ec-8009-1e887a9792cf).
- The Penpot board is an AI-authored engineering design proposal; it is not independent human designer sign-off or pixel-diff certification.

## Contract and implementation summary

- Preserves exactly one direct Blazor parameter: `Enabled : bool = true`; `Chart` remains the required cascading parent.
- Preserves the existing public `ChartTooltipPlugin` CLR helper and serialized options/key. Its setter is assembly-internal (no new public setter) so the component updates the existing registered plugin in place.
- `OnInitialized` validates and registers once; `OnParametersSet` mutates the same plugin for live changes; `Dispose` safely unregisters once and is idempotent, including before successful registration.
- Addresses the stale dynamic Tooltip configuration risk from #411 without changing parent Chart ownership.
- Tooltip output stays inside the canvas. No new DOM, role=tooltip, tabindex, focus, keyboard or ARIA surface. Chart owns accessible naming, keyboard active point, live region, semantic data alternative, per-canvas Fluent theme, RTL and responsive sizing.
- No new CSS/Sass, JS export/module, localization asset, public enum/callback, dependency or package asset.
- Existing Charts showcase supplies the live demo; no duplicate Tooltip page/sample was created.

## Verification results

| Command / check | Result |
|---|---|
| Tooltip focused tests | **11 passed / 0 failed / 0 skipped** |
| Chart parent contract tests | **6 passed / 0 failed / 0 skipped** |
| Chart parent render-semantics tests | **6 passed / 0 failed / 0 skipped** |
| Charts Release build, `-warnaserror` | Passed; 0 warnings / 0 errors |
| Demo.Pages Release build, `-warnaserror` | Passed; 0 warnings / 0 errors |
| TypeScript/Vite production build | Passed |
| Full `Bluent.sln` Release build, `-warnaserror` | Passed; 0 warnings / 0 errors |
| Full `Bluent.sln` Release test suite | **990 passed / 0 failed / 0 skipped** |
| v3 docs contract | Passed |
| v3 Skill contract | Passed; 7 Skills |
| Markdown links | Passed; 614 files checked |
| Public API inventory | Passed; no new public parameter/API |
| `git diff --check` | Passed |
| Edge WebAssembly Chart gallery | **46 passed / 0 failed**, no browser exceptions, console errors or failed network requests |

## WebAssembly runtime evidence

Executed on the current task branch with:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File scripts/quality/run_v3_chart_tooltip_gallery.ps1
```

The runner built the Debug WebAssembly Demo (0 warnings/errors), started the local host and executed the Edge headless CDP probe against the actual Bluent UI Charts ES module.

The probe resolves the exported `ChartJs` module and its runtime instance registry, then selects the canvas by its accessible name:

`Revenue performance. Monthly revenue chart showing actual, forecast and target values in thousands of dollars.`

It reads both the live Chart.js instance (`chart.options.plugins.tooltip.enabled`) and the adapter's current incoming configuration (`adapter._currentConfig.options.plugins.tooltip.enabled`). The exact transition was:

| Stage | Incoming configuration | Live Chart.js option | Instance identity |
|---|---:|---:|---|
| Initial | true | true | Original adapter and Chart |
| After Disable tooltip | false | false | Same adapter and same Chart |
| After Enable tooltip | true | true | Same adapter and same Chart |

The keyboard-selected active point remained present through the toggle. This proves the option reaches the existing Chart.js instance and that toggling Tooltip does not recreate the canvas/Chart instance.

The 46/46 gallery checks also cover initial chart rendering, PropertyEditor edits and collection operations, keyboard navigation and live announcements, companion data table/sorting, Light/Dark and Persian RTL behavior, theme refresh, 320px responsive sizing, and browser-emulated Forced Colors / Reduced Motion. Screenshots and the machine-readable report are retained in `docs/v3/quality/evidence/issue-534/runtime/`:

- `edge-tooltip-gallery-runtime.json`
- `edge-desktop-initial.png`
- `edge-desktop-interactions.png`
- `edge-desktop-themes-rtl.png`
- `edge-narrow-320.png`
- `edge-forced-colors.png`
- `edge-reduced-motion.png`
- `wasm-demo-host.log`, `wasm-demo-host-error.log`

Browser-emulated Forced Colors/Reduced Motion is not native OS validation; DOM/AX inspection is not spoken Narrator/NVDA/VoiceOver acceptance.

## Remaining release boundary

No native Windows/macOS contrast theme result, physical touch check, spoken assistive-technology result, independent human designer approval, pixel-diff certification, accepted/merged PR, stable 2.x package release or deployment is claimed. The production InteractiveServer matrix is separate from this WebAssembly run. All code/docs/tests/evidence remain on `v3/issue-534-tooltip` targeting `bluent-v3`; no existing 2.x consumer or release was changed.
