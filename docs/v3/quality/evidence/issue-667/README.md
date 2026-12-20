# Issue #667 — Shared Demo page entrance motion

## Identity and scope

- Issue: [#667 — Demo-wide shared entrance animation](https://github.com/vrassouli/Bluent/issues/667)
- Parent/demo shell: [#421](https://github.com/vrassouli/Bluent/issues/421); chart reference: [#486](https://github.com/vrassouli/Bluent/issues/486).
- Task branch: `v3/issue-667-page-entrance`, based on `bluent-v3`; PR base is `bluent-v3` only.
- Project #5 status at this checkpoint: **In progress**.
- Validation date: 2026-12-20.
- Feature implementation commit: `b20d03a1a156df240ffd732dbc51d34488caa542`.
- Browser probe/QA fixture commit: `c31373fcedcb522f9d407279f6904ba572e9189b` (adds the cross-browser entrance-transition probe and QA route targets).
- Subsequent evidence-only synchronization commit: `0463a064dfd4b1f6ee540bcc4fb819e7fd6b5122`. The current PR branch tip is authoritative on GitHub.
- Draft review PR: [#731 — Share Demo page entrance motion](https://github.com/vrassouli/Bluent/pull/731), base `bluent-v3`, head branch `v3/issue-667-page-entrance`; its current tip is shown on the linked PR.
- Demo-host behavior only; no Bluent.UI public component API, package, stable branch, release or deployment is changed.

## Design provenance and decision

- Owned Penpot file: **Bluent v3 Design System**, file `b64f6665-c9ab-80b5-8008-c4ac99d9d000`.
- Page: `Component demo shell · #421`, id `e775e67c-d9da-804b-8008-cc7c2dd7ecf7`.
- Issue board: `#667 · Shared Demo page entrance · design decision & flow`, node `7a328fe9-730b-808a-8008-202623cbfde5`.
- The editable board records one shared content host, route-path identity, the existing `anim-slide-in-end anim-fade-in` utility pair, RTL direction, reduced motion, initial/direct/refresh and internal navigation, and explicit boundaries around shell/overlay and component-owned motion.
- Delegated AI design/engineering decision record; **not** an independent human designer signature or pixel-diff certification. Penpot export was attempted but its export endpoint returned an internal error; the board was read back structurally, not visually exported.

## Implementation decision

One private shared Demo Razor component, `DemoPageTransition`, owns the animated content wrapper and `@key="RouteKey"`. Both `MainLayout` and `CompatibilityLayout` consume it. The route key is the normalized URI path (query and fragment removed), so query/hash changes and ordinary component state renders do not reset the page subtree or replay the animation. Both layouts subscribe to `Navigation.LocationChanged` and unsubscribe during disposal. MainLayout retains its existing scroll-to-top and narrow-viewport menu-close behavior for every location change.

Reduced motion is disabled in the shared component's scoped CSS using `prefers-reduced-motion: reduce`. The existing logical `anim-slide-in-end` implementation already handles RTL; no library animation utility or component API was changed. The transition wrapper's inner animated element is separated from its keyed host; the outer page shell, side navigation and MainLayout-level Containers host are outside the animated content region. Six previous page-local entrance declarations were removed to avoid double application.

## Files changed

- `src/Bluent.UI.Demo.Pages/Shared/DemoPageTransition.razor(.css)` — shared keyed wrapper and reduced-motion behavior.
- `src/Bluent.UI.Demo.Pages/Layout/MainLayout.razor` — route identity and shared host for public Demo pages.
- `src/Bluent.UI.Demo.Interactive.Client/Layout/CompatibilityLayout.razor` — same shared host for compatibility probes/pages.
- `src/Bluent.UI.Demo.Pages/Pages/Components/{Accordions,ActionCards,AudioCaptures,Charts,MasterContainers,SplitPanels}.razor` — removed duplicate page-local entrance classes.
- `tests/RegexSampleGeneratorTest/DemoNavigationRouteTests.cs` — shared ownership, route identity/lifecycle, reduced-motion and duplicate-source regression guard.
- `src/Bluent.UI.Demo.SSR/Components/Pages/Issue667ServerRouteProbe.razor` and `src/Bluent.UI.Demo.Interactive.Client/Pages/Issue667WebAssemblyRouteProbe.razor` — lightweight QA-only route targets sharing `CompatibilityLayout`; no Bluent.UI public API is added.
- `scripts/quality/probe_v3_compatibility_runtime.mjs` — exact-head real-browser assertions for initial/refresh entrance, query/hash no-replay, route replacement, RTL logical direction and reduced-motion behavior in the existing Chrome/Edge × Server/WASM CI matrix.

## Local verification

| Check | Result |
|---|---|
| Release solution build (`dotnet build Bluent.sln --configuration Release --no-restore -warnaserror`) | Passed, 0 warnings / 0 errors. |
| Full Release tests (`dotnet test Bluent.sln --configuration Release --no-build --no-restore`) | Passed, 1,088/1,088; 0 skipped. |
| Demo.Pages Release build | Passed, 0 warnings / 0 errors. |
| Interactive Client Release build | Passed, 0 warnings / 0 errors. |
| Demo.SSR Release build | Passed, 0 warnings / 0 errors. |
| Demo host Release build | Passed, 0 warnings / 0 errors. |
| Focused `DemoNavigationRouteTests` | Passed, 2/2. |
| `node --check scripts/quality/probe_v3_compatibility_runtime.mjs` | Passed. |
| QA-only Server route fixture (`/compatibility/issue-667-server-route`) | HTTP 200; four markup assertions passed. |
| QA-only WebAssembly route fixture (`/compatibility/issue-667-wasm-route`) | HTTP 200; five markup/bootstrap assertions passed. |
| v3 docs contract | Passed, 0 findings. |
| v3 Skills contract | Passed, 8 reviewed files, 0 errors. |
| Markdown local links | Passed, 670 files checked. |
| Public API inventory (`audit_v3_public_inventory.py --check`) | Passed, 140 source candidates / 66 retrieval families. |
| `git diff --check` | Passed. |

## Runtime evidence and limits

- Local SSR Kestrel host started on `http://localhost:5054`. The route `/compatibility/static` returned HTTP 200 and its rendered HTML was inspected directly. Four assertions passed: shared wrapper rendered; both motion classes present; page content rendered; focus target present.
- The SSR host's `/components/charts` route returned 404 because this host contains the compatibility route set only. The WebAssembly main Demo host was not started for browser runtime validation.
- The QA-only Server and WebAssembly route fixtures both returned HTTP 200 with the shared transition wrapper, animation classes and route marker in their prerendered HTML. These are markup/bootstrap checks, not interactive route-change acceptance.
- A local Chrome headless DOM smoke passed 5/5 for the compatibility Popover fixture. A local Chrome/InteractiveServer probe also observed the initial entrance pair, full refresh replay and query-only no-replay; the subsequent internal-route step did not complete in the Mac-hosted harness.
- The full `probe_v3_compatibility_runtime.mjs` is invoked by `.github/workflows/v3-compatibility-browsers.yml` on Windows runners (Chrome/Edge × InteractiveServer/WebAssembly). Its browser launcher is Windows-oriented and failed to bring up the DevTools browser process when invoked locally on macOS, so the complete transition matrix is pending the new exact-head hosted CI run.
- MateMCP's dedicated browser failed internally when asked to open `localhost`; no local browser screenshot, full viewport sweep or runtime console/network sweep is claimed.
- `prefers-reduced-motion` is source-verified and included in the compiled scoped CSS bundle; no OS preference/browser media emulation run is claimed. RTL slide direction is source-verified through the reused logical animation utility, not a visual screenshot assertion.
- No native Windows Contrast Themes, spoken Narrator/NVDA/VoiceOver, human design sign-off or pixel-diff certification is claimed.

## AI review record

Delegated AI review criteria: route identity and duplicate replay; initial path and normalized query/fragment; subscription/disposal; existing scroll/menu behavior; shared and compatibility host coverage; reduced-motion fallback; RTL logical direction; inner transform isolation; removal of duplicate page-local classes; demo-only scope and public API inventory; Release build/test and docs/Skill contracts. The browser probe now installs an animation event listener before first document navigation and verifies the exact `fade-in` + logical slide pair, full refresh, query/hash-only identity retention, route replacement, RTL leftward direction, and zero animation under reduced motion. The two target fixtures are deliberately lightweight and use the same CompatibilityLayout. No unresolved source-level build/test finding remains. The four-cell Windows browser matrix has not yet run on the new commit; the local macOS harness limitation is listed above and is not represented as a passing interactive browser check.

## Workflow

Keep this task in **In progress** while PR #731 is Draft and exact-head hosted CI / remaining browser evidence are pending. Do not mark Done until the accepted PR is merged into `bluent-v3`. No `Dev`, `main`, stable/2.x source, NuGet package, release or deployment changes are part of this issue.
