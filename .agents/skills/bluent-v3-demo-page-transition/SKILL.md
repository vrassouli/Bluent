# Bluent v3 Demo page transition — Issue #667

> Unreleased Demo-host behavior. Task branch `v3/issue-667-page-entrance` targets `bluent-v3`; this is not a consumer-facing Bluent.UI API.

## Sources of truth

- Issue: https://github.com/vrassouli/Bluent/issues/667
- Draft PR: https://github.com/vrassouli/Bluent/pull/731 (base `bluent-v3`); browser probe/QA fixtures are in commit `c31373fcedcb522f9d407279f6904ba572e9189b`
- Evidence: `docs/v3/quality/evidence/issue-667/README.md`
- Owned Penpot: **Bluent v3 Design System**, file `b64f6665-c9ab-80b5-8008-c4ac99d9d000`; Page `e775e67c-d9da-804b-8008-cc7c2dd7ecf7`; board `7a328fe9-730b-808a-8008-202623cbfde5`.
- Shared Demo component: `src/Bluent.UI.Demo.Pages/Shared/DemoPageTransition.razor(.css)`.
- Layout consumers: `src/Bluent.UI.Demo.Pages/Layout/MainLayout.razor` and `src/Bluent.UI.Demo.Interactive.Client/Layout/CompatibilityLayout.razor`.

## Behavior contract

- Keep the existing `anim-slide-in-end anim-fade-in` pair in one shared Demo wrapper. It is not a new library utility or a public component API.
- `RouteKey` is a normalized path only: strip query and fragment, trim the trailing slash. The shared content host uses `@key="RouteKey"`; state rerenders and query/hash changes therefore do not replay the entrance. A route change replaces only the page subtree.
- Both MainLayout and CompatibilityLayout subscribe to `Navigation.LocationChanged` and unsubscribe when disposed. MainLayout must retain its pre-existing mobile drawer-close and scroll-to-top behavior on all location changes, even when route identity stays the same.
- Apply `prefers-reduced-motion: reduce` to the inner animated content. Do not add a user setting, component parameter, JS listener or library API.
- `anim-slide-in-end` is already logical/RTL-aware; reuse its existing direction mapping rather than adding physical left/right classes.
- Keep the outer app shell, side rail and shell overlay host outside the animated body. Keep component-local animations on their own elements; never restore page-local entrance classes alongside the shared wrapper.
- Compatibility probes use their own layout; changing MainLayout alone does not provide complete coverage. Intentional EmptyLayout/isolated render fixtures remain independent unless the issue scope is explicitly expanded.

## Verification

Run the focused navigation test, Release builds for Demo.Pages, Interactive.Client, Demo.SSR and Demo host, then full solution Release build/tests. Re-run docs/Skills/Markdown link/API inventory and `git diff --check`. The Windows-hosted `v3-compatibility-browsers.yml` matrix runs `scripts/quality/probe_v3_compatibility_runtime.mjs` in Chrome/Edge × Server/WASM. The #667 extension installs an animationstart listener before first document navigation and verifies initial load, full refresh, query/hash no-replay and keyed DOM identity, route replacement, RTL direction, and reduced-motion suppression. The probe uses dedicated lightweight `/compatibility/issue-667-server-route` and `/compatibility/issue-667-wasm-route` targets; it is gated by the shared wrapper so older task branches skip this issue-specific block. Browser checks must distinguish the public WebAssembly Demo host from the SSR compatibility host; do not assume public showcase routes exist on the compatibility host. Keep exact-head hosted CI as the source for full interactive acceptance. The probe's Windows-specific Chrome launcher may not run locally on macOS.

## Evidence limits

HtmlRenderer or server-rendered HTML verifies markup, not animation timing or browser navigation. Compiled CSS confirms presence of a media query, not OS preference behavior. Browser forced-colors or reduced-motion emulation is not native OS accessibility verification. Do not claim spoken AT, human designer sign-off, or pixel parity unless performed.
