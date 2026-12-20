# Issue #664 — GitHub Pages Demo navigation route

## Corrected diagnosis

The public `Bluent-V3-Demo` site is intentionally a static Blazor WebAssembly application hosted by GitHub Pages. It must not be changed into an InteractiveServer application, and it does not need a separate ASP.NET Core deployment.

The defect was in the shared public navigation: `src/Bluent.UI.Demo.Pages/Layout/Side.razor` linked the **App busy indicator** item to `/compatibility/app-busy-indicators-server`. That route belongs to the separate `Bluent.UI.Demo.SSR` QA host and requires an ASP.NET Core server with a live Blazor circuit. It is not a route the static GitHub Pages host can serve.

The intended public route already exists in `src/Bluent.UI.Demo.Pages/Pages/Components/AppBusyIndicators.razor` as `/components/app-busy-indicators`. The WebAssembly host references `Bluent.UI.Demo.Pages` and registers that assembly with its router. The dedicated `AppBusyIndicatorsServerProbe.razor` and WebAssembly compatibility probe remain test fixtures; neither should be used as the public sidebar destination.

## Change

- Point the shared sidebar item to `components/app-busy-indicators`.
- Add `DemoNavigationRouteTests` to lock the public URL and prove the separate `InteractiveServer` probe remains a QA-only route.
- Keep GitHub Pages static/WASM-only. No Docker image, ASP.NET Core host, reverse-proxy vhost, DNS record, TLS endpoint or server deployment is part of this issue.

## Verification — 2026-12-20

| Check | Result |
| --- | --- |
| Focused regression test `FullyQualifiedName~DemoNavigationRouteTests` | Passed, 1/1 |
| Full RegexSampleGeneratorTest Release suite | Passed, 1,081/1,081 |
| Release build of `src/Bluent.UI.Demo/Bluent.UI.Demo.csproj` with warnings as errors | Passed, 0 warnings / 0 errors |
| Release publish of the WebAssembly Demo | Passed |
| Published artifacts | Include `Bluent.UI.Demo.Pages` as a WebAssembly assembly under `wwwroot/_framework`; do not include `Bluent.UI.Demo.SSR.dll` |
| Published app shell | `wwwroot/index.html` contains the Blazor WebAssembly boot script; local publish base is `/Bluent/` and the Pages deployment workflow rewrites it to `/Bluent-V3-Demo/` |
| Local dev-server request | `/components/app-busy-indicators` returned the WASM app shell (HTTP 200) |
| Pages-style deep-link fallback | `/Bluent-V3-Demo/components/app-busy-indicators` returned the simulated `404.html` app shell (HTTP 404 by design); response retained the `/Bluent-V3-Demo/` base href and the `blazor.webassembly.js` boot reference |
| Pages-style boot asset | `/Bluent-V3-Demo/_framework/blazor.webassembly.js` returned HTTP 200 (60,685 bytes) |
| `git diff --check` | Passed |

The local publish output does not contain `404.html`; the separate `Bluent-V3-Demo` Pages deployment workflow creates the SPA fallback by copying the app shell. Its expected deep-link behavior (including the host's HTTP 404 fallback status while returning the app shell) must be checked after the task PR is merged and the Pages workflow deploys. These checks validate the HTTP fallback and static asset paths; they do not claim a completed browser-side Blazor render. A live post-deploy check is not claimed here.

## Remaining delivery gate

After the PR is merged into `bluent-v3`, confirm the Pages deployment completed for that merge SHA, then verify the public `/Bluent-V3-Demo/components/app-busy-indicators` route and refresh behavior. Do not deploy or link an InteractiveServer endpoint from GitHub Pages.