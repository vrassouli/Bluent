# Issue #667 — Shared Demo page entrance motion

## Identity and scope

- Issue: [#667 — Demo-wide shared entrance animation](https://github.com/vrassouli/Bluent/issues/667)
- Parent/demo shell: [#421](https://github.com/vrassouli/Bluent/issues/421); chart reference: [#486](https://github.com/vrassouli/Bluent/issues/486).
- Task branch: `v3/issue-667-page-entrance`, based on `bluent-v3`; PR base is `bluent-v3` only.
- Merged PR: [#731 — Share Demo page entrance motion](https://github.com/vrassouli/Bluent/pull/731), squash-merged into `bluent-v3` as `d9b38f1d2a1cb0fab71c7c20f47a20006e66f683`.
- Project #5 status is **Done**; Issue #667 is closed as completed (2026-12-20).
- Validation date: 2026-12-20.
- This is Demo-host behavior only. No Bluent.UI public component API, package, stable branch, release or deployment is changed.

## Design provenance and decision

- Owned Penpot file: **Bluent v3 Design System**, file `b64f6665-c9ab-80b5-8008-c4ac99d9d000`.
- Page: `Component demo shell · #421`, id `e775e67c-d9da-804b-8008-cc7c2dd7ecf7`.
- Issue board: `#667 · Shared Demo page entrance · design decision & flow`, node `7a328fe9-730b-808a-8008-202623cbfde5`.
- The editable board describes one shared content host, route-path identity, the existing `anim-slide-in-end anim-fade-in` utility pair, RTL direction, reduced motion, initial/direct/refresh and internal navigation, and boundaries around shell/overlay and component-owned motion.
- Delegated AI design/engineering decision record; **not** an independent human designer signature or pixel-diff certification. Penpot export was attempted but its export endpoint returned an internal error; the board was read back structurally, not visually exported.

## Implementation decision

One private shared Demo Razor component, `DemoPageTransition`, owns the animated content wrapper and `@key="RouteKey"`. Both `MainLayout` and `CompatibilityLayout` consume it. The route key is the normalized URI path (query and fragment removed), so query/hash changes and ordinary component state renders do not reset the page subtree or replay the animation. Both layouts subscribe to `Navigation.LocationChanged` and unsubscribe during disposal. MainLayout retains its existing scroll-to-top and narrow-viewport menu-close behavior for every location change.

**Important Razor binding correction:** both layout call sites must pass `RouteKey="@_pageTransitionKey"`. The previous `RouteKey="_pageTransitionKey"` passed a constant string, not the current field value. That prevented the keyed content subtree from being replaced when the path changed. `DemoNavigationRouteTests` now asserts the live Razor expression and explicitly rejects the literal-string form. This was the cause of the earlier WASM route-transition timeout; it was a product wiring bug, not just a harness problem.

Reduced motion is disabled in the shared component's scoped CSS using `prefers-reduced-motion: reduce`. The existing logical `anim-slide-in-end` implementation already handles RTL; no library animation utility or component API was changed. The transition wrapper's inner animated element is separated from its keyed host; the outer page shell, side navigation and MainLayout-level Containers host are outside the animated content region. Six previous page-local entrance declarations were removed to avoid double application.

## Browser probe architecture

The existing compatibility host's root `Routes` component is static SSR. Its `InteractiveWebAssembly` route is an interactive island, not a client-side application Router, so it cannot prove SPA route changes through the real Demo `MainLayout`.

The probe now separates the two hosting models deliberately:

- **Interactive Server:** `scripts/quality/probe_v3_compatibility_runtime.mjs` navigates between the dedicated `Issue667ServerRouteProbe` routes with full document navigation and verifies the shared `CompatibilityLayout` transition after each document load.
- **WebAssembly:** the probe publishes the actual standalone `Bluent.UI.Demo` WebAssembly host, serves the published static assets from an isolated loopback HTTP host, and navigates between two lightweight QA-only routes through the real root WebAssembly Router and `MainLayout`. It checks that the keyed body node is replaced on a path change, while query/hash-only navigation retains the same node and does not replay the animation. It then returns to the generic SSR-hosted compatibility fixture so the rest of the existing compatibility checks remain intact.

QA-only WebAssembly routes:
- `/compatibility/issue-667-wasm-entry` — entry route.
- `/compatibility/issue-667-wasm-route` — destination route.

QA-only Server destination route:
- `/compatibility/issue-667-server-route`.

The exact-head hosted Chrome/Edge × Server/WASM acceptance matrix passed in all four cells on the reviewed PR head.

## Local verification

| Check | Result |
|---|---|
| Release solution build (`dotnet build Bluent.sln --configuration Release --no-restore -warnaserror`) | Passed, 0 warnings / 0 errors. |
| Full Release tests (`dotnet test Bluent.sln --configuration Release --no-build --no-restore`) | Passed, 1,088/1,088; 0 skipped. |
| Focused `DemoNavigationRouteTests` | Passed, 2/2, including regression protection for dynamic Razor `RouteKey`. |
| Demo.Pages, standalone Demo WASM host, Demo.SSR Release builds | Passed, 0 warnings / 0 errors. |
| `node --check scripts/quality/probe_v3_compatibility_runtime.mjs` | Passed. |
| v3 quality-gate source contract | Passed. |
| `test_v3_quality_gate_contract.py` | Passed, 56/56. |
| v3 docs contract | Passed, 0 findings. |
| v3 Skills contract | Passed, 8 reviewed files, 0 errors. |
| Markdown local links | Passed, 670 files checked. |
| Public API inventory (`audit_v3_public_inventory.py --check`) | Passed, 140 source candidates / 66 retrieval families. |
| `git diff --check` | Passed. |

## Local real-browser evidence

**Chrome / actual standalone Demo WebAssembly host:** 112/112 checks passed, 0 errors. The #667 transition checks passed for direct load, full refresh, query/hash no-replay, internal SPA route change and keyed content replacement, RTL logical direction and reduced-motion suppression. The same run exercised the shared compatibility checks, accessibility/viewport/tile checks, and native browser site zoom.

Native Chromium per-site zoom (persisted browser profile, not CSS scaling):
- 200%: 10/10 checks; viewport/scroll width 640 CSS px; horizontal overflow 0 px.
- 400%: 10/10 checks; viewport/scroll width 320 CSS px; horizontal overflow 0 px.

The retained JSON and PNG evidence is under `runtime/`:
- `wasm-local-chrome.json` and `native-site-zoom-local-chrome-wasm.json`.
- Light/Dark, LTR/RTL viewport screenshots at 320, 768 and 1280 CSS px.
- Browser-emulated contrast screenshot and native 200%/400% site-zoom screenshots.

These are local Chrome/macOS results only. Native zoom browser cleanup is not supported on macOS; the runner explicitly records that limitation. Do not equate browser emulation with native OS Contrast Themes or spoken assistive technology.

**Chrome / Interactive Server compatibility host:** 111/111 checks passed, 0 errors. The #667 full-document navigation, refresh, query/hash behavior, RTL and reduced-motion checks all passed. Native Chromium per-site zoom also passed 10/10 at 200% and 10/10 at 400%, with 0 px horizontal overflow. Retained output is `runtime/server-local-chrome.json` and `runtime/native-site-zoom-local-chrome-server.json`, with corresponding screenshots.

These two local browser runs are independent: 112/112 on the actual standalone Demo WebAssembly Router/MainLayout, and 111/111 on the Interactive Server compatibility host/CompatibilityLayout. Both use Chrome on macOS. The exact four-cell hosted Chrome/Edge × Server/WASM matrix passed on reviewed PR head `720a7958b635792c9fcef4ba5429a547db8ee3ec`: Chrome/Server 111/111, Chrome/WASM 112/112, Edge/Server 111/111 and Edge/WASM 112/112. Earlier failures on pre-fix head `a92f2a24` exposed the literal Razor binding defect; that defect was fixed and regression-tested before the reviewed head.

## AI review record and limits

Delegated AI review covered route identity and duplicate replay; initial path and normalized query/fragment; subscription/disposal; existing scroll/menu behavior; shared and compatibility host coverage; reduced-motion fallback; RTL logical direction; inner transform isolation; removal of duplicate page-local classes; demo-only scope and public API inventory; Release build/test; docs/Skill contracts; and real browser navigation. The route-key wiring defect found during review was corrected and protected with regression assertions.

No native Windows Contrast Themes, spoken Narrator/NVDA/VoiceOver, independent human design sign-off or pixel-diff certification is claimed. The Penpot board is structurally reviewed but was not exported for visual comparison. Hosted Chrome/Edge × Server/WASM results were checked against the exact reviewed commit.

## Workflow

**Completion:** PR #731 was accepted under delegated AI review and squash-merged into `bluent-v3` as `d9b38f1d2a1cb0fab71c7c20f47a20006e66f683`. Issue #667 is closed as completed and Project #5 Status is Done. Exact-head hosted checks recorded 51 successes, 7 non-applicable skips, 0 failures and 0 pending; all four Chrome/Edge × Server/WASM acceptance cells passed. No `Dev`, `main`, stable/2.x source, NuGet package, release or deployment changes are part of this issue.


## Final acceptance and integration — 2026-12-20

- Reviewed PR head: `720a7958b635792c9fcef4ba5429a547db8ee3ec`; squash merge commit: `d9b38f1d2a1cb0fab71c7c20f47a20006e66f683`.
- Exact-head hosted checks: 58 completed — 51 success, 7 non-applicable skipped, 0 failed, 0 pending. The four Chrome/Edge × Interactive Server/WebAssembly cells passed with 111/111 or 112/112 assertions.
- Local Release solution build: 0 warnings / 0 errors; full tests 1,088/1,088; focused route tests 2/2; v3 quality-gate unit tests 56/56. Local WASM Chrome 112/112 and Server Chrome 111/111; native site zoom 200%/400% passed without horizontal overflow.
- The delegated AI acceptance review and the corrected Razor route-key binding defect are documented in PR #731. Issue #667 is closed as completed; Project #5 Status is Done.
- The task branch was removed automatically after merge. No stable Dev/main/2.x merge, package publication, release or deployment occurred.
