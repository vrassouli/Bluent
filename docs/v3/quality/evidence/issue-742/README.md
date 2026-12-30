# Bluent v3 — Demo route lifecycle regression (#742)

Issue: https://github.com/vrassouli/Bluent/issues/742
Task branch: `v3/issue-742-demo-charts-navigation`
PR target: `bluent-v3` only. No `Dev`, `main`, stable/2.x, package release, or deployment changes are part of this task.

## Confirmed failure and root cause

The published Demo reproduced an unhandled Blazor render exception during side-navigation into Charts:

- `Chart canvas '<id>' was not found`, thrown by `Chart.init` in `bluent.ui.charts.js`.
- Navigating between pages also exposed `Gauge host element '<id>' was not found`.
- Loading `/components/charts` directly and refreshing it succeeded.

The cause was in Demo route-transition ownership, not a defect in Chart.js composition. `MainLayout` updates its `RouteKey` on `Navigation.LocationChanged`. `DemoPageTransition` used that route key as `@key` on the wrapper containing `@Body`. The Router already owns the routed page component identity; keying the wrapper created a second, destructive remount of the complete routed subtree. Chart and Gauge initialization performs asynchronous JS interop after render. When the old subtree was removed before the initialization lookup, the JS host/canvas no longer existed and the interop threw.

## Fix

- Keep `DemoPageTransition` and its wrapper stable across route changes; do not key/remount `@Body` from the animation route key.
- Detect route-key changes in `OnParametersSet` and replay the existing entry animation on the stable wrapper after render through `bluentDemo.playPageTransition`.
- Preserve the existing slide/fade animation and honor `prefers-reduced-motion`.
- Load the shared Demo helper in the SSR app shell too, so the shared transition component has the same JS helper in server-rendered compatibility fixtures.
- Do not change Chart/Gauge public APIs or Chart.js implementation.

## Verification

Focused renderer regression:

```powershell
dotnet test tests/RegexSampleGeneratorTest/RegexSampleGeneratorTest.csproj --configuration Release --no-restore --filter FullyQualifiedName~DemoNavigationRouteTests
```

The focused test suite passed **2/2**. The Demo.Pages Release build, WebAssembly Demo Debug build, and SSR Demo Debug build passed with **0 warnings / 0 errors**.

The repeatable Edge/Chrome WebAssembly browser probe is `scripts/quality/probe_v3_demo_route_navigation.mjs`; it is wired into `.github/workflows/v3-issue-742-demo-navigation.yml` for Chrome and Edge on pull requests targeting `bluent-v3`.

Both local browser runs passed **71/71 assertions** (Edge: `runtime/BLUENT-ISSUE-742-EDGE-WASM.json`; Chrome: `runtime/BLUENT-ISSUE-742-CHROME-WASM.json`):

- Home → Charts, with 16/16 visible initialized canvas elements and a rendered Gauge.
- Five additional public routes opened through the sidebar: **Sliders**, **Trees**, **TreeItem**, **DockPanel**, and **SplitPanel**. Each route rendered its actual showcase markers, retained the same transition-wrapper DOM node, showed no Blazor fatal UI, and raised no unhandled JS/Blazor exception or application network failure.
- Returning from all five pages to Charts preserved the wrapper and reinitialized the full chart gallery.
- Charts → Diagrams → Charts repeated three times; stable wrapper identity and chart/Gauge initialization were retained.
- Direct Charts URL and browser refresh both render all charts.
- Each run produced eight screenshots (Charts entry/repeated/refresh plus one per affected route) and removed its isolated browser profile (`cleanup.profileRemoved = true`).

The local Debug host also requests `.NET`'s optional `/_framework/dotnet-browser-tools/hot-reload-settings.json`, which responds 404 when the hot-reload tooling endpoint is not hosted. Both reports record that exact optional tooling request; it is not a Bluent static asset or application request and is excluded from application network failures. Both reports contain zero JS/Blazor exceptions; no application asset or route request failed.

## Design and evidence provenance

Issue-specific route/lifecycle flow map in the owned Penpot file **Bluent v3 Design System**:

- Page: `140 · Demo route lifecycle & JS ownership · #742` (`59611a4e-fe50-805d-8009-2272da68b79c`)
- Board: `#742 · Internal navigation and JS ownership` (`59611a4e-fe50-805d-8009-2272da940e7c`)

This is an editable engineering flow/decision map. The review and evidence in this file are AI-performed. They are not an independent human designer signature, pixel-diff certification, native Windows Contrast Themes result, or spoken screen-reader test.
