# Issue #664 — GitHub Pages Demo navigation route

## Corrected diagnosis

The public `Bluent-V3-Demo` site is intentionally a static Blazor WebAssembly application hosted by GitHub Pages. It must not be changed into an InteractiveServer application, and it does not need a separate ASP.NET Core deployment.

The defect was in the shared public navigation: `src/Bluent.UI.Demo.Pages/Layout/Side.razor` linked the **App busy indicator** item to `/compatibility/app-busy-indicators-server`. That route belongs to the separate `Bluent.UI.Demo.SSR` QA host and requires an ASP.NET Core server with a live Blazor circuit. It is not a route the static GitHub Pages host can serve.

The intended public route already exists in `src/Bluent.UI.Demo.Pages/Pages/Components/AppBusyIndicators.razor` as `/components/app-busy-indicators`. The WebAssembly host references `Bluent.UI.Demo.Pages` and registers that assembly with its router. The dedicated `AppBusyIndicatorsServerProbe.razor` remains a server-hosted QA fixture and must not be used as the public sidebar destination.

## Design record — authoritative Bluent v3 Penpot

- File: **Bluent v3 Design System** (`b64f6665-c9ab-80b5-8008-c4ac99d9d000`).
- Page: **03 · Quality & migration** (`07c521b9-e441-80bd-8008-c4ad87df93c3`).
- Editable board: **#664 · Public Demo navigation & hosting boundary · AI REVIEWED** (`7a328fe9-730b-808a-8009-20165109b175`).
- Design decision: GitHub Pages publishes the static WebAssembly app only. The shared `Side.razor` navigation points to the existing `Bluent.UI.Demo.Pages` showcase route. The separate `Bluent.UI.Demo.SSR` InteractiveServer route is explicitly confined to local/CI QA and is never linked from the public sidebar.
- The board is an editable system-flow/hosting-boundary record, not a component visual redesign. It was exported and visually inspected. This is a delegated AI review, not a human designer sign-off or pixel-diff certification.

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
| Full PR CI | 43/43 browser compatibility jobs passed; all PR checks passed |
| Documentation / quality gates | Docs contract, Skill contract, Markdown links, package boundary, Firefox, WebKit and component lab workflows passed |
| `git diff --check` | Passed |

## Delegated AI acceptance review — exact head `6d561f6470a2266d2faf47587ff9447f239c7a9c`

- **Scope and source:** reviewed the complete PR diff and the public sidebar, shared showcase route, static WebAssembly host and server QA probe. The only runtime source change is the sidebar Href; there is no public component/API or render-mode change.
- **Routing and hosting:** verified that the destination is the existing page in `Bluent.UI.Demo.Pages`; the server-only route remains a separate `Bluent.UI.Demo.SSR` QA fixture. No InteractiveServer production host or server deployment is introduced.
- **Regression protection:** the test asserts the public sidebar destination, the target page route, and the server probe's InteractiveServer-only boundary.
- **Accessibility / localization / layout:** this is a route-only change to an existing `Tab` item. No DOM structure, accessible name, focus behavior, keyboard contract, responsive layout, RTL behavior, theme, reduced-motion behavior or public API was modified. The destination showcase already contains its interactive examples and RTL section; no new accessibility support claim is made by this PR.
- **Design parity:** the Penpot system-flow board above accurately records the source-level navigation and host boundary and was visually exported and inspected. No visual component delta is claimed.
- **Quality:** focused and full local test/build evidence is listed above. The exact PR head passed all 43 browser compatibility jobs and all required checks.
- **Findings:** no blocking source, routing, regression, API compatibility or documentation finding remains within this issue's scope.
- **Post-merge verification:** completed after the successful Pages deployment and browser test documented in the final delivery section below. The direct URL returns GitHub Pages HTTP 404 while serving the SPA shell; Chromium executed the WASM app and rendered the expected page on both initial navigation and refresh.
- **Review attribution:** AI-performed delegated review; no human reviewer, designer sign-off, native assistive-technology test or pixel-diff certification is claimed.

## Completed final delivery verification — 2026-12-20

| Check | Result |
| --- | --- |
| Source integration | PR [#726](https://github.com/vrassouli/Bluent/pull/726) squash-merged into `bluent-v3` as `610fb25052df4e3682dba70fd80106701bc96d45`. |
| Deploy dispatch | Bluent workflow [#50622867821](https://github.com/vrassouli/Bluent/actions/runs/50622867821) completed successfully for merge commit `610fb25052df4e3682dba70fd80106701bc96d45`. |
| GitHub Pages publish | [Bluent-V3-Demo deploy #50622883718](https://github.com/vrassouli/Bluent-V3-Demo/actions/runs/50622883718) completed successfully: WASM publish, `/Bluent-V3-Demo/` base-path rewrite, SPA fallback, Pages artifact upload and deployment all passed. |
| Public site root | `https://vrassouli.github.io/Bluent-V3-Demo/` returned HTTP 200; base href was `/Bluent-V3-Demo/` and the WebAssembly boot script was present. |
| Public boot asset | `/_framework/blazor.webassembly.js` returned HTTP 200 (60,685 bytes). |
| Direct public route and SPA fallback | `https://vrassouli.github.io/Bluent-V3-Demo/components/app-busy-indicators` returned HTTP 404 because GitHub Pages serves the configured `404.html` fallback for an extensionless client route. The response body was the Blazor app shell with the correct `/Bluent-V3-Demo/` base href and boot-script reference. |
| Real browser client render | Chrome 159 + Playwright opened the exact deep link. After WASM initialization the `App Busy Indicator` heading appeared, the document title became `App Busy Indicator | Bluent UI`, showcase content and RTL section rendered, and the public sidebar anchor resolved to `components/app-busy-indicators`. |
| Deep-link refresh | Reloading the same URL again returned the app shell and rendered the same heading and showcase content. Both initial navigation and reload passed the semantic heading assertion. |
| Browser runtime diagnostics | No JavaScript `pageerror` exceptions. The two HTTP 404 console entries correspond to the expected direct-route/fallback response on initial navigation and reload; they are not app-resource or WASM runtime failures. |

**Final outcome:** the public GitHub Pages Demo remains static WebAssembly-only; the sidebar route works through the SPA fallback and after refresh. The InteractiveServer probe remains QA-only. No production SSR hosting, server deployment or 2.x release was created.
