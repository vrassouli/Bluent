# Bluent v3 Demo Route Navigation — Issue #742

Use this task Skill when changing, reviewing, or testing the Demo's shared route transition wrapper, or investigating navigation-time Blazor/JS failures in Charts, Sliders, Trees, TreeItem, DockPanel or SplitPanel showcases.

## Sources of truth

- Issue: https://github.com/vrassouli/Bluent/issues/742
- Task branch: `v3/issue-742-demo-charts-navigation`; all task PRs target `bluent-v3`.
- Implementation: `src/Bluent.UI.Demo.Pages/Shared/DemoPageTransition.razor`, `src/Bluent.UI.Demo.Pages/wwwroot/demo.js`, `src/Bluent.UI.Demo.Pages/Layout/MainLayout.razor`.
- SSR shared helper reference: `src/Bluent.UI.Demo.SSR/Components/App.razor`.
- Regression: `tests/RegexSampleGeneratorTest/DemoNavigationRouteTests.cs`.
- Browser probe: `scripts/quality/probe_v3_demo_route_navigation.mjs`.
- Evidence: `docs/v3/quality/evidence/issue-742/README.md` and `runtime/`.
- Design: owned Penpot **Bluent v3 Design System**, page `59611a4e-fe50-805d-8009-2272da68b79c`, board `59611a4e-fe50-805d-8009-2272da940e7c`.

## Lifecycle invariant

The Blazor Router owns route component identity. `DemoPageTransition` must not put `@key="RouteKey"` on a wrapper containing `@Body`; doing so remounts the entire routed subtree in addition to the Router's route replacement. Asynchronous Chart/Gauge JS initialization can then outlive its DOM host and fail with “canvas/host element was not found.”

Keep the transition wrapper stable. Detect a changed route key as a parameter update, then replay only the wrapper's existing animation classes after render. Respect reduced motion. Keep JS helper registration available in both the WebAssembly and SSR Demo hosts that use this shared component. Do not solve this Demo shell lifecycle issue by changing Chart/Gauge consumer APIs or inserting arbitrary delays into chart initialization.

## Verification

```powershell
dotnet test tests/RegexSampleGeneratorTest/RegexSampleGeneratorTest.csproj --configuration Release --no-restore --filter FullyQualifiedName~DemoNavigationRouteTests
dotnet build src/Bluent.UI.Demo.Pages/Bluent.UI.Demo.Pages.csproj --configuration Release --no-restore -warnaserror
dotnet build src/Bluent.UI.Demo/Bluent.UI.Demo.csproj --configuration Debug --no-restore -warnaserror
dotnet build src/Bluent.UI.Demo.SSR/Bluent.UI.Demo.SSR.csproj --configuration Debug --no-restore -warnaserror
node --check scripts/quality/probe_v3_demo_route_navigation.mjs
node scripts/quality/probe_v3_demo_route_navigation.mjs http://127.0.0.1:5080
```

The browser probe verifies Home → Charts, then opens Sliders, Trees, TreeItem, DockPanel and SplitPanel through the sidebar. For each page it waits for the real showcase content, verifies that the shared transition wrapper remains the same DOM node, checks the Blazor fatal-error UI, captures JS/Blazor exceptions and application network failures, and then returns to Charts. It also verifies three repeated Charts ↔ Diagrams cycles, stable wrapper identity, chart/Gauge initialization, direct Charts URL and refresh. The recorded local Edge and Chrome WebAssembly runs each passed 71/71 assertions with zero JS/Blazor exceptions and successful browser-profile cleanup. The local Debug host may make an optional .NET hot-reload-settings request that returns 404; retain the exact URL in the evidence rather than misclassifying it as a Bluent asset failure. The separate #667 compatibility probe now asserts that Router replaces route page content while the transition wrapper stays stable; do not restore the former keyed-wrapper-remount expectation.

Keep all v3 changes off `Dev`, `main`, and 2.x/release branches. Do not claim human designer, native contrast, or spoken AT approval unless separately performed.
