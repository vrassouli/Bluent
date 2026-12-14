# Issue #491 — HierarchyTreeBrowser evidence

**Status:** implementation in progress · unreleased · task branch `v3/issue-491-hierarchy` targeting `bluent-v3`.

## Design provenance

- AI-performed technical/design/accessibility review and severity/remediation ledger: `AI-REVIEW.md` (reviewed implementation commit `070029d30ee62623e9a8d7bd4d9f1d625eb3283b`).

Owned Penpot file **Bluent v3 Design System**, file `b64f6665-c9ab-80b5-8008-c4ac99d9d000`, page `99 · HierarchyTreeBrowser · #491` (`cc9c0965-9d7a-8047-8009-186647e86c5e`). Three editable boards:

- Anatomy/API: `cc9c0965-9d7a-8047-8009-18674436d54f`.
- RTL/theme/responsive: `cc9c0965-9d7a-8047-8009-18674684d9e6`.
- Keyboard/accessibility/lifecycle: `cc9c0965-9d7a-8047-8009-186748995d11`.

The boards were exported and visually inspected. They are AI-authored engineering design drafts; no independent human designer approval or pixel-diff certification is claimed.

## Source/API review

- Scope is `HierarchyTreeBrowser` and its recursive `HierarchyTreeItem` composition. `HierarchyItemBrowser` is separately routed to #539.
- The original wrapper did not forward `AdditionalAttributes` to the composed `Tree`. This prevented consumers from supplying the `aria-label` / `aria-labelledby` required by Tree's root-name contract. The wrapper now forwards unmatched attributes to Tree; the shared Tree filters structural overrides so its role/focus ownership remains authoritative.
- Child-load requests now use a monotonic request version and disposal guard. Late results from stale, collapsed or disposed nodes are ignored. Recursive refresh iterates snapshots to avoid invalidating enumerators while child components register/unregister.
- The public `HierarchyTreeBrowser` direct parameter and declared-method surface is pinned by focused regression tests. No new public consumer API or CLR signature change is intended.
- `HierarchyTreeItem` remains a public CLR export for compatibility but is documented/classified as a renderer, not an independently consumer-authored component.

## Local verification — 2026-12-14

- `HierarchyTreeBrowserRenderSemanticsTests`: **5/5 passed**. Covers `aria-label` and `aria-labelledby` forwarding, Tree-owned structural attribute protection, branch/leaf semantics, one roving Tab stop, presentational `ItemOptions`, and the existing direct public parameter / declared-method contract.
- Release solution build (`dotnet build Bluent.sln --configuration Release --no-restore -warnaserror`): **0 warnings / 0 errors**.
- Full Release solution tests (`dotnet test Bluent.sln --configuration Release --no-build --no-restore`): **730/730 passed** at the full-suite checkpoint before the final additional labelled-by regression was added. The targeted 5/5 suite is green after that addition; full suite is rerun before commit.
- `Bluent.UI.Utilities`, `Bluent.UI.Demo.Pages` and `Bluent.UI.Demo.SSR` Release builds: **0 warnings / 0 errors**.
- Component Lab contract, docs contract, Skill contract, 447-file Markdown link validation, inventory generator/check, inventory tests and queue generator/check passed at the full quality-gate checkpoint; these are rerun before commit.

## Real-browser acceptance — macOS 27.2.1 / Google Chrome 159.0.8154.58

The repeatable CDP runner is `scripts/quality/probe_v3_hierarchy_treebrowser.mjs`. Each mode ran **17/17 assertions** with zero browser console errors, zero page exceptions and zero failed application responses:

| Mode | Host / route | Assertions | Additional evidence |
| --- | --- | ---: | --- |
| Blazor WebAssembly | Development host, `/components/hierarchy-tree-browsers` | **17/17** | Accessible root name, ARIA structure, roving focus, ArrowUp/Down/Right, nested branch loading, selection/deselection callbacks, path payload, dynamic refresh, 320px layout, RTL, emulated forced-colors and reduced motion. |
| InteractiveServer | Production-published SSR host, `/compatibility/hierarchy-tree-browsers-server` | **17/17** | Same interaction matrix plus real SignalR WebSocket upgrade **101** and server-side provider/callback round-trip. |

Evidence files (JSON report and paired screenshots):

- WASM: `runtime/hierarchy-wasm-chrome.json`, `hierarchy-wasm-chrome-initial.png`, `hierarchy-wasm-chrome-expanded-selection.png`, `hierarchy-wasm-chrome-refreshed.png`, `hierarchy-wasm-chrome-rtl-narrow-forced-colors.png`.
- InteractiveServer: `runtime/hierarchy-server-chrome.json`, `hierarchy-server-chrome-initial.png`, `hierarchy-server-chrome-expanded-selection.png`, `hierarchy-server-chrome-refreshed.png`, `hierarchy-server-chrome-rtl-narrow-forced-colors.png`.

The WASM development host makes one expected request for the optional `/_framework/dotnet-browser-tools/hot-reload-settings.json` endpoint; its 404 is separately recorded as ignored DevServer noise, not an application failure. The production InteractiveServer run records the successful 101 handshake. The published SSR host was launched from its publish output directory so framework static assets are served from the correct content root.

## Remaining evidence boundaries

- This local browser matrix used Chrome, not Edge. The hosted PR CI compatibility matrix is still required.
- Forced-colors and reduced-motion were browser-emulated; native Windows Contrast Themes were not run.
- Narrator, NVDA and VoiceOver spoken output were not run. Chromium DOM/ARIA inspection is not equivalent to native assistive-technology acceptance.
- The Penpot boards are AI-authored engineering design drafts and were exported/visually inspected. No independent human designer approval or pixel-diff certification is claimed.
- Exact-head hosted GitHub Actions and PR integration into `bluent-v3` are still pending.

No stable `Dev`/`main`/2.x source, package, release or deployment is changed.
