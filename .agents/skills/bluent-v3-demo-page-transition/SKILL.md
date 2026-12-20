# Bluent v3 Demo page transition — Issue #667

> Unreleased Demo-host behavior. Task branch `v3/issue-667-page-entrance` targets `bluent-v3`; this is not a consumer-facing Bluent.UI API.

## Sources of truth

- Issue: https://github.com/vrassouli/Bluent/issues/667
- Draft PR: https://github.com/vrassouli/Bluent/pull/731 (base `bluent-v3`).
- Evidence: `docs/v3/quality/evidence/issue-667/README.md` and its `runtime/` artifacts.
- Owned Penpot: **Bluent v3 Design System**, file `b64f6665-c9ab-80b5-8008-c4ac99d9d000`; Page `e775e67c-d9da-804b-8008-cc7c2dd7ecf7`; board `7a328fe9-730b-808a-8008-202623cbfde5`.
- Shared Demo component: `src/Bluent.UI.Demo.Pages/Shared/DemoPageTransition.razor(.css)`.
- Layout consumers: `src/Bluent.UI.Demo.Pages/Layout/MainLayout.razor` and `src/Bluent.UI.Demo.Interactive.Client/Layout/CompatibilityLayout.razor`.
- Route identity regression tests: `tests/RegexSampleGeneratorTest/DemoNavigationRouteTests.cs`.
- Browser acceptance: `scripts/quality/probe_v3_compatibility_runtime.mjs`, called by `.github/workflows/v3-compatibility-browsers.yml`.

## Behavior contract

- Keep the existing `anim-slide-in-end anim-fade-in` pair in one shared Demo wrapper. It is not a new library utility or a public component API.
- `RouteKey` is a normalized path only: strip query and fragment, trim the trailing slash. The shared content host uses `@key="RouteKey"`; state rerenders and query/hash changes therefore do not replay the entrance. A route change replaces only the page subtree.
- **Pass the key as a live Razor expression:** `<DemoPageTransition RouteKey="@_pageTransitionKey">`. Do not use `RouteKey="_pageTransitionKey"`; that is a constant string and prevents the key from changing. The regression test must assert the expression and reject the literal form in both layouts.
- Both MainLayout and CompatibilityLayout subscribe to `Navigation.LocationChanged` and unsubscribe when disposed. MainLayout must retain its pre-existing mobile drawer-close and scroll-to-top behavior on all location changes, even when route identity stays the same.
- Apply `prefers-reduced-motion: reduce` to the inner animated content. Do not add a user setting, component parameter, JS listener or library API.
- `anim-slide-in-end` is already logical/RTL-aware; reuse its existing direction mapping rather than adding physical left/right classes.
- Keep the outer app shell, side rail and shell overlay host outside the animated body. Keep component-local animations on their own elements; never restore page-local entrance classes alongside the shared wrapper.
- Intentional EmptyLayout/isolated render fixtures remain independent unless the issue scope is explicitly expanded.

## Browser probe hosting rules

The compatibility host's root `Routes` is static SSR. Its interactive WebAssembly component is only an island, not a SPA router. Do not use that host to claim WebAssembly navigation between routes through `MainLayout`.

- Server checks use `/compatibility/issue-667-server-route` and full document navigation, testing `CompatibilityLayout` on each load.
- WASM checks publish the standalone `Bluent.UI.Demo` application, serve its static assets from an isolated loopback host, and use the real WebAssembly Router and `MainLayout`.
- WASM entry route: `/compatibility/issue-667-wasm-entry`.
- WASM destination route: `/compatibility/issue-667-wasm-route`.
- Verify initial load, full refresh, query/hash-only no-replay with stable DOM identity, path change with keyed subtree replacement and animation replay, RTL logical direction and reduced-motion suppression. Return to the generic compatibility fixture afterward so shared #425 checks still run.
- The hosted matrix is Chrome/Edge × Server/WASM. Local Chrome on macOS is supplemental evidence, not a replacement for the exact-head Windows matrix.

## Verification

Run from the repository root:

```bash
dotnet test tests/RegexSampleGeneratorTest/RegexSampleGeneratorTest.csproj --configuration Release --no-restore --filter FullyQualifiedName~DemoNavigationRouteTests
dotnet build src/Bluent.UI.Demo.Pages/Bluent.UI.Demo.Pages.csproj --configuration Release --no-restore -warnaserror
dotnet build src/Bluent.UI.Demo.Interactive.Client/Bluent.UI.Demo.Interactive.Client.csproj --configuration Release --no-restore -warnaserror
dotnet build src/Bluent.UI.Demo.SSR/Bluent.UI.Demo.SSR.csproj --configuration Release --no-restore -warnaserror
dotnet build src/Bluent.UI.Demo/Bluent.UI.Demo.csproj --configuration Release --no-restore -warnaserror
dotnet build Bluent.sln --configuration Release --no-restore -warnaserror
dotnet test Bluent.sln --configuration Release --no-build --no-restore
python3 scripts/quality/check_v3_quality_gate_contract.py
python3 -m unittest discover -s scripts/quality -p 'test_v3_quality_gate_contract.py' -v
python3 scripts/quality/check_v3_docs_contract.py
python3 scripts/quality/check_v3_skill_contract.py
python3 scripts/quality/check_markdown_links.py
python3 scripts/quality/audit_v3_public_inventory.py --check
node --check scripts/quality/probe_v3_compatibility_runtime.mjs
git diff --check
```

Local Chrome/macOS runs passed 112/112 on the standalone Demo WASM host and 111/111 on the Interactive Server compatibility host, each with 0 errors. Native site zoom passed 10/10 at both 200% and 400% for both hosting modes, with 0 horizontal overflow. Retained JSON/PNG evidence lives under `docs/v3/quality/evidence/issue-667/runtime/`. This does not substitute for the exact-head hosted Chrome/Edge × Server/WASM results. The native zoom cleanup helper is Windows-specific and reports `supported:false` on macOS; that platform limitation must not be interpreted as a product failure or as a Windows cleanup pass.

## Evidence limits and workflow

The owned Penpot board is an AI-authored engineering draft read structurally; export returned an internal error, so no visual screenshot-diff or human designer sign-off is claimed. Browser-emulated forced-colors/reduced-motion is not native OS accessibility verification. Do not claim spoken AT, native Windows Contrast Themes, human designer sign-off, or pixel parity unless performed.

Keep the issue in **In progress** until exact-head hosted CI and PR checks are green. Do not mark Done until the accepted PR merges into `bluent-v3`; never merge to `Dev`, `main` or stable/2.x, publish NuGet, release or deploy from this task.
